# GPU Engineer Pathway — Progress Tracker

A four-container app that tracks the 32-week plan in
[`docs/learning-pathway.md`](docs/learning-pathway.md).

```bash
cd C:\exaples\gpu-learning-tracker
cp .env.example .env      # first run only
docker compose up --build -d
```

Then open **<http://localhost:8777>**.

First build takes ~2–3 minutes (image pulls + npm/pip installs). After that,
`docker compose up -d` starts in a few seconds.

---

## Architecture

```
                    :8777
  browser  ───────────────►  web   (React 18 + Vite, served by nginx)
                              │
                              │  /api/*  → proxied
                              ▼
                             api   (Node 22 + TypeScript, Express 5)
                              │
                              │  internal HTTP only
                              ▼
                            store  (Python 3.13 + FastAPI + asyncpg)
                              │
                              │  SQL
                              ▼
                             db    (Postgres 17)

  Only `web` is published to the host. The other three share a Docker
  network and are unreachable from outside.
```

| Container | Image | Role |
|---|---|---|
| `web` | nginx + static build | Serves the SPA; the only published port |
| `api` | `node:22-alpine` | Validates input, owns HTTP semantics, proxies to store |
| `store` | `python:3.13-slim` | Owns the Postgres schema and all SQL |
| `db` | `postgres:17-alpine` | Data, on a named volume |

### Why three services instead of one

You asked for Node + React + Python. The honest split is:

- **Curriculum content lives in the frontend** (`web/src/plan.ts`). Editing the
  plan needs no migration, and a stale browser tab can't write curriculum into
  your database.
- **The store owns the schema and every SQL string.** It has no concept of a
  "phase" — it stores progress facts.
- **The API owns validation and status codes.** Zod schemas there mean the store
  only ever receives ids that match `^p[0-6]-\d{1,3}$`.

The cost is real: a request now crosses three processes. For a personal tracker
that's over-engineering, and it's worth saying out loud. The benefit is that each
layer is independently testable and you get actual practice with the seams —
which is presumably why you asked for this shape.

---

## Data model

Four tables, created idempotently on store startup (`store/app/db.py`):

| Table | Holds |
|---|---|
| `task_state` | `task_id`, `done`, `updated_at` — one row per *ticked* task |
| `phase_note` | `phase_id`, `body` — one row per phase with a note |
| `session` | `id`, `on_date`, `phase_tag`, `minutes`, `detail` |
| `meta` | key/value; currently just `started` |

Unticking a task sets `done = false` rather than deleting the row, so
`updated_at` survives as a record of when you touched it.

## API

Proxied under `/api`. Everything returns JSON except the `204`s.

| Method | Path | Body | Result |
|---|---|---|---|
| `GET` | `/api/state` | — | `{ checked[], notes{}, sessions[], started }` |
| `PUT` | `/api/tasks/:taskId` | `{ done }` | `204` |
| `PUT` | `/api/notes/:phaseId` | `{ body }` | `204` |
| `POST` | `/api/sessions` | `{ date, phase, minutes, detail }` | `201` + session |
| `DELETE` | `/api/sessions/:id` | — | `204` |
| `PUT` | `/api/started` | `{ started }` | `204` |
| `POST` | `/api/reset` | — | `204`, wipes all progress |
| `GET` | `/api/health` | — | `{ ok, store }` |

Bad input returns `422` with Zod issues. Store failures return `502`/`503`, never
a bare `500`.

## The header numbers

| Stat | Meaning |
|---|---|
| Ring / `n/79` | Overall completion |
| Hours logged | Lifetime total from sessions |
| **Hrs this week** | Monday→today. Grey <5, **amber 5–6**, **green 6+** |

The third one is why this exists. The plan assumes **6 hrs/week**; three grey
weeks in a row means the plan is slipping — cut scope, don't move the target.

---

## Backups

The data is in a Docker volume (`gpu-tracker_pgdata`), not in the repo.

```bash
# Dump to a file
docker compose exec -T db pg_dump -U tracker -d gputracker > backup-$(date +%F).sql

# Restore over the top
docker compose exec -T db psql -U tracker -d gputracker < backup-2026-12-14.sql
```

Do this at the end of each phase. `docker compose down -v` deletes the volume.

## Local development (without Docker)

```bash
docker compose up -d db store                  # backend only
cd api && npm install && npm run build && node dist/index.js
cd web && npm install && npm run dev           # http://localhost:5173
```

Vite proxies `/api` to `localhost:3000` (see `web/vite.config.ts`), so the
frontend hot-reloads while talking to the containerised backend.

## Common problems

| Symptom | Cause |
|---|---|
| `dependency failed to start: ... store is unhealthy` | Check `docker compose logs store` — usually a DB connection or schema error |
| Page loads, "Can't reach the API" | `api` container down or `STORE_URL` wrong: `docker compose logs api` |
| Port 8777 already in use | Change `WEB_PORT` in `.env` |
| Progress vanished after `down -v` | The volume was deleted with it — restore from a dump |

## Editing the plan

All content is the `seed` array in `web/src/plan.ts`. Add tasks **at the end of a
phase**: ids are positional (`p3-7` = phase 3, index 7), so reordering re-points
every ticked item after it.

After editing, rebuild just the frontend:

```bash
docker compose up --build -d web
```

## Deliberate omissions

- **No authentication.** Single user, bound to localhost. Do not expose port
  8777 to a network you don't control.
- **No migrations tool.** Four tables, `CREATE TABLE IF NOT EXISTS` on boot. Swap
  in Alembic before this grows habits.
- **No CI, no tests.** If this becomes more than a personal tracker, the store's
  SQL and the API's Zod schemas are where tests would earn their keep first.
