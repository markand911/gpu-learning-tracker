import { useEffect, useRef, useState } from "react";

import type { Phase } from "../types";

interface Props {
  phase: Phase;
  checked: Set<string>;
  note: string;
  hideDone: boolean;
  onToggle: (taskId: string, done: boolean) => void;
  onNote: (phaseId: string, body: string) => void;
}

export function PhaseCard({
  phase,
  checked,
  note,
  hideDone,
  onToggle,
  onNote,
}: Props) {
  const done = phase.tasks.filter((t) => checked.has(t.id)).length;
  const total = phase.tasks.length;
  const allDone = done === total;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  const [open, setOpen] = useState(done > 0 && !allDone);

  // Debounced note persistence: typing shouldn't fire a PUT per keystroke.
  const [draft, setDraft] = useState(note);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraft(note);
  }, [note]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function handleNote(value: string) {
    setDraft(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onNote(phase.id, value), 600);
  }

  const visible = hideDone
    ? phase.tasks.filter((t) => !checked.has(t.id))
    : phase.tasks;

  return (
    <section
      className={`phase ${open ? "open" : ""} ${allDone ? "done" : ""}`}
    >
      <div
        className="phead"
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
      >
        <span className="pid">{phase.tag}</span>
        <div className="pmeta">
          <h2>{phase.name}</h2>
          <div className="sub">
            {phase.weeks} · ~{phase.budgetHours} hrs
          </div>
        </div>
        <div className="pbar">
          <i style={{ width: `${pct}%` }} />
        </div>
        <div className="pcount">
          {done}/{total}
        </div>
        <span className="caret">▶</span>
      </div>

      {open && (
        <div className="pbody">
          <ul className="tasks">
            {visible.length === 0 && (
              <li className="empty">Nothing left in this phase. 🎉</li>
            )}
            {visible.map((task) => {
              const isDone = checked.has(task.id);
              return (
                <li
                  key={task.id}
                  className={`${isDone ? "checked" : ""} ${
                    task.artifact ? "art" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    id={task.id}
                    checked={isDone}
                    onChange={(e) => onToggle(task.id, e.target.checked)}
                  />
                  <label className="lbl" htmlFor={task.id}>
                    {task.label}
                  </label>
                  {task.artifact && <span className="tag">ARTIFACT</span>}
                </li>
              );
            })}
          </ul>
          <div className="notes">
            <label htmlFor={`note-${phase.id}`}>
              Phase notes — what clicked, what didn&apos;t
            </label>
            <textarea
              id={`note-${phase.id}`}
              value={draft}
              placeholder="Anything worth remembering…"
              onChange={(e) => handleNote(e.target.value)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
