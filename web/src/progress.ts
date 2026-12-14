import type { Session } from "./types";

/** Monday 00:00 of the week containing `d`, as a Date. */
export function weekStart(d: Date = new Date()): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

export function minutesThisWeek(sessions: Session[]): number {
  const start = weekStart().getTime();
  return sessions
    .filter((s) => new Date(`${s.date}T00:00:00`).getTime() >= start)
    .reduce((sum, s) => sum + s.minutes, 0);
}

export function totalMinutes(sessions: Session[]): number {
  return sessions.reduce((sum, s) => sum + s.minutes, 0);
}

export function weeksElapsed(started: string): number {
  const start = new Date(`${started}T00:00:00`).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.floor((Date.now() - start) / 604_800_000));
}

/** 90 -> "1.5", 120 -> "2", 0 -> "0". */
export function hours(minutes: number): string {
  const h = minutes / 60;
  return Number.isInteger(h) ? String(h) : h.toFixed(1);
}

export function todayISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
