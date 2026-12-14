export interface Task {
  /** Stable positional id, e.g. "p3-7". Changing task order re-points progress. */
  id: string;
  label: string;
  /** Portfolio artifact — the things worth finishing when time is short. */
  artifact: boolean;
}

export interface Phase {
  id: string;
  tag: string;
  name: string;
  weeks: string;
  budgetHours: number;
  tasks: Task[];
}

export interface Session {
  id: string;
  date: string;
  phase: string;
  minutes: number;
  detail: string;
}

export interface TrackerState {
  checked: string[];
  notes: Record<string, string>;
  sessions: Session[];
  started: string;
}
