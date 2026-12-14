"""Storage service.

Owns the Postgres schema and nothing else. It has no idea what a "phase" or a
"kernel" is — it stores progress facts and hands them back. All curriculum
content lives in the frontend, all policy lives in the Node API.

Endpoints are deliberately un-RESTful-ish and few: this is a private service on
an internal Docker network, reached only by the Node API.
"""

from __future__ import annotations

import datetime as dt
import re
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path, Response
from pydantic import BaseModel, Field, StringConstraints

from . import db

TASK_ID = re.compile(r"^p[0-6]-\d{1,3}$")
PHASE_ID = re.compile(r"^p[0-6]$")
PHASE_TAG = re.compile(r"^P[0-6]$")


@asynccontextmanager
async def lifespan(_: FastAPI):
    await db.connect()
    try:
        yield
    finally:
        await db.disconnect()


app = FastAPI(title="GPU Tracker Store", version="1.0.0", lifespan=lifespan)


# ---------------------------------------------------------------- payloads


class TaskUpdate(BaseModel):
    done: bool


class NoteUpdate(BaseModel):
    body: Annotated[str, StringConstraints(max_length=10_000)]


class SessionCreate(BaseModel):
    on_date: dt.date
    phase_tag: Annotated[str, StringConstraints(pattern=r"^P[0-6]$")]
    minutes: int = Field(ge=1, le=720)
    detail: Annotated[str, StringConstraints(max_length=2_000)] = ""


class MetaUpdate(BaseModel):
    value: Annotated[str, StringConstraints(max_length=200)]


class Session(BaseModel):
    id: str
    date: str
    phase: str
    minutes: int
    detail: str


class State(BaseModel):
    checked: list[str]
    notes: dict[str, str]
    sessions: list[Session]
    started: str


# ---------------------------------------------------------------- helpers


def _check(pattern: re.Pattern[str], value: str, what: str) -> str:
    if not pattern.match(value):
        raise HTTPException(status_code=422, detail=f"invalid {what}: {value!r}")
    return value


# ---------------------------------------------------------------- routes


@app.get("/health")
async def health() -> dict[str, str]:
    async with db.pool().acquire() as conn:
        await conn.fetchval("select 1")
    return {"ok": "true", "db": "up"}


@app.get("/state", response_model=State)
async def get_state() -> State:
    async with db.pool().acquire() as conn:
        tasks = await conn.fetch("select task_id from task_state where done")
        notes = await conn.fetch("select phase_id, body from phase_note")
        sessions = await conn.fetch(
            "select id, on_date, phase_tag, minutes, detail "
            "from session order by on_date desc, created_at desc limit 200"
        )
        started = await conn.fetchval("select value from meta where key = 'started'")

    return State(
        checked=sorted(r["task_id"] for r in tasks),
        notes={r["phase_id"]: r["body"] for r in notes},
        sessions=[
            Session(
                id=str(r["id"]),
                date=r["on_date"].isoformat(),
                phase=r["phase_tag"],
                minutes=r["minutes"],
                detail=r["detail"],
            )
            for r in sessions
        ],
        started=started or dt.date.today().isoformat(),
    )


@app.put("/tasks/{task_id}", status_code=204, response_class=Response)
async def put_task(
    body: TaskUpdate,
    task_id: Annotated[str, Path()],
):
    _check(TASK_ID, task_id, "task id")
    async with db.pool().acquire() as conn:
        await conn.execute(
            """
            insert into task_state (task_id, done, updated_at)
            values ($1, $2, now())
            on conflict (task_id)
            do update set done = excluded.done, updated_at = now()
            """,
            task_id,
            body.done,
        )


@app.put("/notes/{phase_id}", status_code=204, response_class=Response)
async def put_note(
    body: NoteUpdate,
    phase_id: Annotated[str, Path()],
):
    _check(PHASE_ID, phase_id, "phase id")
    async with db.pool().acquire() as conn:
        await conn.execute(
            """
            insert into phase_note (phase_id, body, updated_at)
            values ($1, $2, now())
            on conflict (phase_id)
            do update set body = excluded.body, updated_at = now()
            """,
            phase_id,
            body.body,
        )


@app.post("/sessions", status_code=201, response_model=Session)
async def create_session(body: SessionCreate) -> Session:
    async with db.pool().acquire() as conn:
        row = await conn.fetchrow(
            """
            insert into session (on_date, phase_tag, minutes, detail)
            values ($1, $2, $3, $4)
            returning id, on_date, phase_tag, minutes, detail
            """,
            body.on_date,
            body.phase_tag,
            body.minutes,
            body.detail,
        )
    assert row is not None
    return Session(
        id=str(row["id"]),
        date=row["on_date"].isoformat(),
        phase=row["phase_tag"],
        minutes=row["minutes"],
        detail=row["detail"],
    )


@app.delete("/sessions/{session_id}", status_code=204, response_class=Response)
async def delete_session(session_id: Annotated[str, Path()]):
    try:
        import uuid

        uid = uuid.UUID(session_id)
    except ValueError:
        raise HTTPException(status_code=422, detail="invalid session id")
    async with db.pool().acquire() as conn:
        await conn.execute("delete from session where id = $1", uid)


@app.put("/meta/{key}", status_code=204, response_class=Response)
async def put_meta(key: Annotated[str, Path()], body: MetaUpdate):
    _check(re.compile(r"^[a-z_]{1,40}$"), key, "meta key")
    async with db.pool().acquire() as conn:
        await conn.execute(
            """
            insert into meta (key, value) values ($1, $2)
            on conflict (key) do update set value = excluded.value
            """,
            key,
            body.value,
        )


@app.delete("/state", status_code=204, response_class=Response)
async def reset():
    """Wipe all progress. Kept in the store, not the API, so it is one transaction."""
    async with db.pool().acquire() as conn:
        async with conn.transaction():
            await conn.execute("delete from task_state")
            await conn.execute("delete from phase_note")
            await conn.execute("delete from session")
