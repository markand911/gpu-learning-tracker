import type { Session, TrackerState } from "./types";

class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: init?.body ? { "content-type": "application/json" } : undefined,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = `${res.status} ${text.slice(0, 200)}`;
    try {
      const parsed = JSON.parse(text) as { error?: string };
      if (parsed.error) message = parsed.error;
    } catch {
      /* not JSON, keep raw text */
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  getState: () => request<TrackerState>("/state"),

  setTask: (taskId: string, done: boolean) =>
    request<void>(`/tasks/${encodeURIComponent(taskId)}`, {
      method: "PUT",
      body: JSON.stringify({ done }),
    }),

  setNote: (phaseId: string, body: string) =>
    request<void>(`/notes/${encodeURIComponent(phaseId)}`, {
      method: "PUT",
      body: JSON.stringify({ body }),
    }),

  addSession: (input: Omit<Session, "id">) =>
    request<Session>("/sessions", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  deleteSession: (id: string) =>
    request<void>(`/sessions/${encodeURIComponent(id)}`, { method: "DELETE" }),

  setStarted: (started: string) =>
    request<void>("/started", {
      method: "PUT",
      body: JSON.stringify({ started }),
    }),

  reset: () => request<void>("/reset", { method: "POST" }),
};

export { ApiError };
