import { useState } from "react";

import { PHASES, WEEKLY_TARGET_HOURS } from "../plan";
import { todayISO } from "../progress";
import type { Session } from "../types";

interface Props {
  sessions: Session[];
  onAdd: (input: Omit<Session, "id">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function SessionLog({ sessions, onAdd, onDelete }: Props) {
  const [date, setDate] = useState(todayISO());
  const [phase, setPhase] = useState(PHASES[0]?.tag ?? "P0");
  const [mins, setMins] = useState("");
  const [what, setWhat] = useState("");
  const [busy, setBusy] = useState(false);

  const recent = sessions.slice(0, 12);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const minutes = Number.parseInt(mins, 10);
    if (!Number.isFinite(minutes) || minutes < 1) return;

    setBusy(true);
    try {
      await onAdd({ date, phase, minutes: Math.min(minutes, 720), detail: what.trim() });
      setMins("");
      setWhat("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="log">
      <h3>Session log</h3>
      <p className="hint">
        Log what you actually did. Target is{" "}
        <strong>{WEEKLY_TARGET_HOURS} hrs/week</strong> — the header turns amber
        below 5 hrs and green at {WEEKLY_TARGET_HOURS}+. Consistency beats
        volume.
      </p>

      <form className="logform" onSubmit={submit}>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          aria-label="Session date"
        />
        <select
          value={phase}
          onChange={(e) => setPhase(e.target.value)}
          aria-label="Phase"
        >
          {PHASES.map((p) => (
            <option key={p.id} value={p.tag}>
              {p.tag} — {p.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={720}
          placeholder="mins"
          value={mins}
          onChange={(e) => setMins(e.target.value)}
          required
          aria-label="Minutes"
        />
        <button type="submit" className="primary" disabled={busy}>
          {busy ? "…" : "Log"}
        </button>
        <input
          type="text"
          name="what"
          className="what"
          placeholder="What did you cover? e.g. shared-memory tiling, 12.4 GFLOPS"
          value={what}
          onChange={(e) => setWhat(e.target.value)}
          aria-label="What you covered"
        />
      </form>

      {recent.length === 0 ? (
        <p className="empty">
          No sessions logged yet. Log your first block after Phase 0.
        </p>
      ) : (
        <table className="sessions">
          <thead>
            <tr>
              <th>Date</th>
              <th>Phase</th>
              <th>Hrs</th>
              <th>What</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {recent.map((s) => (
              <tr key={s.id}>
                <td className="mono">{s.date}</td>
                <td className="mono">{s.phase}</td>
                <td className="mono">{(s.minutes / 60).toFixed(1)}</td>
                <td className="whatCell">{s.detail}</td>
                <td>
                  <button
                    className="del"
                    title="Delete session"
                    aria-label={`Delete session from ${s.date}`}
                    onClick={() => void onDelete(s.id)}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
