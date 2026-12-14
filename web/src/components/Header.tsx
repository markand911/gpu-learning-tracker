import { TOTAL_TASKS, TOTAL_WEEKS, WEEKLY_TARGET_HOURS } from "../plan";
import { hours, minutesThisWeek, totalMinutes, weeksElapsed } from "../progress";
import type { Session } from "../types";

interface Props {
  doneCount: number;
  sessions: Session[];
  started: string;
}

export function Header({ doneCount, sessions, started }: Props) {
  const pct = Math.round((doneCount / TOTAL_TASKS) * 100);
  const week = Math.min(weeksElapsed(started) + 1, TOTAL_WEEKS);
  const lifetime = totalMinutes(sessions);
  const thisWeek = minutesThisWeek(sessions) / 60;

  const weekTone =
    thisWeek >= WEEKLY_TARGET_HOURS ? "good" : thisWeek >= 5 ? "warn" : "";

  return (
    <header>
      <div className="hwrap">
        <div
          className="ring"
          style={{ ["--p" as string]: pct }}
          data-label={`${pct}%`}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall completion"
        />
        <div className="title">
          <h1>GPU Engineer Pathway</h1>
          <p>
            target: this specific role · {TOTAL_WEEKS} wks · 5–7 hrs/wk · week{" "}
            {week}/{TOTAL_WEEKS}
          </p>
        </div>
        <div className="stats">
          <div className="stat">
            <b>
              {doneCount}/{TOTAL_TASKS}
            </b>
            <span>Tasks</span>
          </div>
          <div className={lifetime > 0 ? "stat good" : "stat"}>
            <b>{hours(lifetime)}</b>
            <span>Hours logged</span>
          </div>
          <div className={`stat ${weekTone}`}>
            <b>{thisWeek === 0 ? "0" : thisWeek.toFixed(1)}</b>
            <span>Hrs this week</span>
          </div>
        </div>
      </div>
    </header>
  );
}
