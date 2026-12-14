import { useCallback, useEffect, useState } from "react";

import { api } from "./api";
import { Header } from "./components/Header";
import { PhaseCard } from "./components/PhaseCard";
import { SessionLog } from "./components/SessionLog";
import { PHASES, TOTAL_TASKS } from "./plan";
import { todayISO } from "./progress";
import type { Session, TrackerState } from "./types";

export function App() {
  const [state, setState] = useState<TrackerState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hideDone, setHideDone] = useState(false);

  /* ------------------------------------------------------------------ load */

  useEffect(() => {
    let alive = true;
    api
      .getState()
      .then((s) => alive && setState(s))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const fail = useCallback((e: unknown) => {
    setError(e instanceof Error ? e.message : String(e));
  }, []);

  /* --------------------------------------------------------------- mutations */

  const toggleTask = useCallback(
    (taskId: string, done: boolean) => {
      // Optimistic: the checkbox must feel instant. Roll back on failure.
      setState((prev) => {
        if (!prev) return prev;
        const next = new Set(prev.checked);
        if (done) next.add(taskId);
        else next.delete(taskId);
        return { ...prev, checked: [...next] };
      });

      api.setTask(taskId, done).catch((e) => {
        setState((prev) => {
          if (!prev) return prev;
          const next = new Set(prev.checked);
          if (done) next.delete(taskId);
          else next.add(taskId);
          return { ...prev, checked: [...next] };
        });
        fail(e);
      });
    },
    [fail],
  );

  const saveNote = useCallback(
    (phaseId: string, body: string) => {
      setState((prev) =>
        prev ? { ...prev, notes: { ...prev.notes, [phaseId]: body } } : prev,
      );
      api.setNote(phaseId, body).catch(fail);
    },
    [fail],
  );

  const addSession = useCallback(
    async (input: Omit<Session, "id">) => {
      try {
        const created = await api.addSession(input);
        setState((prev) =>
          prev ? { ...prev, sessions: [created, ...prev.sessions] } : prev,
        );
      } catch (e) {
        fail(e);
      }
    },
    [fail],
  );

  const deleteSession = useCallback(
    async (id: string) => {
      const before = state?.sessions ?? [];
      setState((prev) =>
        prev
          ? { ...prev, sessions: prev.sessions.filter((s) => s.id !== id) }
          : prev,
      );
      try {
        await api.deleteSession(id);
      } catch (e) {
        setState((prev) => (prev ? { ...prev, sessions: before } : prev));
        fail(e);
      }
    },
    [state, fail],
  );

  async function reset() {
    if (
      !confirm(
        "Delete all progress, notes and sessions?\n\nThe Docker volume keeps the data until you remove it, so this is reversible only by a DB restore.",
      )
    )
      return;
    try {
      await api.reset();
      setState({
        checked: [],
        notes: {},
        sessions: [],
        started: todayISO(),
      });
    } catch (e) {
      fail(e);
    }
  }

  async function setStartDate(value: string) {
    try {
      await api.setStarted(value);
      setState((prev) => (prev ? { ...prev, started: value } : prev));
    } catch (e) {
      fail(e);
    }
  }

  /* ----------------------------------------------------------------- render */

  if (error && !state) {
    return (
      <main>
        <div className="fatal">
          <h2>Can&apos;t reach the API</h2>
          <p className="mono">{error}</p>
          <button className="primary" onClick={() => location.reload()}>
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (!state) {
    return (
      <main>
        <p className="empty">Loading…</p>
      </main>
    );
  }

  const checked = new Set(state.checked);
  const doneCount = checked.size;

  return (
    <>
      <Header
        doneCount={doneCount}
        sessions={state.sessions}
        started={state.started}
      />

      <main>
        {error && (
          <div className="banner" role="alert">
            <span>{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        <div className="toolbar">
          <button
            className={hideDone ? "on" : ""}
            onClick={() => setHideDone((v) => !v)}
          >
            {hideDone ? "Show all" : "Hide completed"}
          </button>
          <label className="started">
            Started
            <input
              type="date"
              value={state.started}
              max={todayISO()}
              onChange={(e) => void setStartDate(e.target.value)}
            />
          </label>
          <span className="spacer" />
          <button className="ghost danger" onClick={() => void reset()}>
            Reset
          </button>
        </div>

        {PHASES.map((phase) => (
          <PhaseCard
            key={phase.id}
            phase={phase}
            checked={checked}
            note={state.notes[phase.id] ?? ""}
            hideDone={hideDone}
            onToggle={toggleTask}
            onNote={saveNote}
          />
        ))}

        <SessionLog
          sessions={state.sessions}
          onAdd={addSession}
          onDelete={deleteSession}
        />
      </main>

      <footer>
        <span>
          {doneCount} of {TOTAL_TASKS} tasks · started {state.started}
        </span>
        <span>·</span>
        <span>Postgres-backed · 4 containers</span>
      </footer>
    </>
  );
}
