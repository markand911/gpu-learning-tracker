/**
 * Typed client for the Python storage service.
 *
 * Every call is a single HTTP hop on the internal Docker network. Failures are
 * surfaced as StoreError so the router can map them to a sensible status code
 * instead of leaking a 500 for a 404.
 */

const STORE_URL = process.env.STORE_URL ?? "http://store:8000";
const TIMEOUT_MS = 8_000;

export class StoreError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "StoreError";
  }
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

async function call<T>(
  path: string,
  request?: { method?: string; body?: unknown },
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const init: RequestInit = {
      method: request?.method ?? "GET",
      signal: controller.signal,
    };
    if (request?.body !== undefined) {
      init.headers = { "content-type": "application/json" };
      init.body = JSON.stringify(request.body);
    }

    const res = await fetch(`${STORE_URL}${path}`, init);

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new StoreError(
        `store ${request?.method ?? "GET"} ${path} -> ${res.status} ${detail.slice(0, 200)}`,
        res.status,
      );
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof StoreError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new StoreError(`store ${path} timed out after ${TIMEOUT_MS}ms`, 504);
    }
    throw new StoreError(
      `store ${path} unreachable: ${err instanceof Error ? err.message : String(err)}`,
      502,
    );
  } finally {
    clearTimeout(timer);
  }
}

export const store = {
  health: () => call<{ ok: string; db: string }>("/health"),
  state: () => call<TrackerState>("/state"),

  setTask: (taskId: string, done: boolean) =>
    call<void>(`/tasks/${encodeURIComponent(taskId)}`, {
      method: "PUT",
      body: { done },
    }),

  setNote: (phaseId: string, body: string) =>
    call<void>(`/notes/${encodeURIComponent(phaseId)}`, {
      method: "PUT",
      body: { body },
    }),

  addSession: (input: {
    on_date: string;
    phase_tag: string;
    minutes: number;
    detail: string;
  }) => call<Session>("/sessions", { method: "POST", body: input }),

  deleteSession: (id: string) =>
    call<void>(`/sessions/${encodeURIComponent(id)}`, { method: "DELETE" }),

  setMeta: (key: string, value: string) =>
    call<void>(`/meta/${encodeURIComponent(key)}`, {
      method: "PUT",
      body: { value },
    }),

  reset: () => call<void>("/state", { method: "DELETE" }),
};
