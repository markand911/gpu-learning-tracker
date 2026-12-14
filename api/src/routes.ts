import { Router } from "express";
import { z } from "zod";

import { StoreError, store } from "./store.js";

export const router = Router();

/* ------------------------------------------------------------------ schemas */

const taskId = z.string().regex(/^p[0-6]-\d{1,3}$/, "invalid task id");
const phaseId = z.string().regex(/^p[0-6]$/, "invalid phase id");
const phaseTag = z.string().regex(/^P[0-6]$/, "invalid phase tag");

const TaskBody = z.object({ done: z.boolean() });
const NoteBody = z.object({ body: z.string().max(10_000) });
const SessionBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD"),
  phase: phaseTag,
  minutes: z.number().int().min(1).max(720),
  detail: z.string().max(2_000).default(""),
});
const StartedBody = z.object({
  started: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD"),
});

/* -------------------------------------------------------------------- routes */

router.get("/state", async (_req, res) => {
  res.json(await store.state());
});

router.put("/tasks/:taskId", async (req, res) => {
  const id = taskId.parse(req.params.taskId);
  const { done } = TaskBody.parse(req.body);
  await store.setTask(id, done);
  res.status(204).end();
});

router.put("/notes/:phaseId", async (req, res) => {
  const id = phaseId.parse(req.params.phaseId);
  const { body } = NoteBody.parse(req.body);
  await store.setNote(id, body);
  res.status(204).end();
});

router.post("/sessions", async (req, res) => {
  const input = SessionBody.parse(req.body);
  const created = await store.addSession({
    on_date: input.date,
    phase_tag: input.phase,
    minutes: input.minutes,
    detail: input.detail,
  });
  res.status(201).json(created);
});

router.delete("/sessions/:id", async (req, res) => {
  const id = z.string().uuid().parse(req.params.id);
  await store.deleteSession(id);
  res.status(204).end();
});

router.put("/started", async (req, res) => {
  const { started } = StartedBody.parse(req.body);
  await store.setMeta("started", started);
  res.status(204).end();
});

router.post("/reset", async (_req, res) => {
  await store.reset();
  res.status(204).end();
});

/* Kept last so the StoreError branch does not shadow route-level 404s. */
router.use((_req, res) => {
  res.status(404).json({ error: "not found" });
});

/* Express 5 forwards rejected promises here automatically. */
export function errorHandler(
  err: unknown,
  _req: import("express").Request,
  res: import("express").Response,
  _next: import("express").NextFunction,
): void {
  if (err instanceof z.ZodError) {
    res.status(422).json({ error: "validation failed", issues: err.issues });
    return;
  }
  if (err instanceof StoreError) {
    // Store 422 is a client mistake; anything else is upstream trouble.
    const status = err.status === 422 ? 422 : err.status >= 500 ? 503 : 502;
    res.status(status).json({ error: err.message });
    return;
  }
  console.error("unhandled error", err);
  res.status(500).json({ error: "internal error" });
}
