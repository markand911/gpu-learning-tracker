"""Connection pool + schema bootstrap.

Deliberately migration-tool free: the schema is four small tables and the app
creates them idempotently on startup. If this ever grows beyond a personal
tracker, swap this for Alembic before it grows habits.
"""

from __future__ import annotations

import os
from typing import Optional

import asyncpg

SCHEMA = """
CREATE TABLE IF NOT EXISTS task_state (
    task_id    text PRIMARY KEY,
    done       boolean     NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS phase_note (
    phase_id   text PRIMARY KEY,
    body       text        NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS session (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    on_date    date        NOT NULL,
    phase_tag  text        NOT NULL,
    minutes    integer     NOT NULL CHECK (minutes BETWEEN 1 AND 720),
    detail     text        NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS session_on_date_idx ON session (on_date DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS meta (
    key   text PRIMARY KEY,
    value text NOT NULL
);
"""

_pool: Optional[asyncpg.Pool] = None


def database_url() -> str:
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL is not set")
    return url


async def connect() -> None:
    global _pool
    _pool = await asyncpg.create_pool(
        dsn=database_url(),
        min_size=1,
        max_size=10,
        command_timeout=10,
    )
    async with _pool.acquire() as conn:
        await conn.execute(SCHEMA)


async def disconnect() -> None:
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


def pool() -> asyncpg.Pool:
    if _pool is None:
        raise RuntimeError("connection pool not initialised")
    return _pool
