import express from "express";

import { errorHandler, router } from "./routes.js";
import { store } from "./store.js";

const PORT = Number(process.env.PORT ?? 3000);

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));

app.get("/health", async (_req, res) => {
  try {
    await store.health();
    res.json({ ok: true, store: "up" });
  } catch {
    res.status(503).json({ ok: false, store: "down" });
  }
});

// nginx forwards the /api prefix verbatim, so the same handler has to answer
// under both paths: /health for container-internal checks, /api/health externally.
app.get("/api/health", async (_req, res) => {
  try {
    await store.health();
    res.json({ ok: true, store: "up" });
  } catch {
    res.status(503).json({ ok: false, store: "down" });
  }
});

app.use("/api", router);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`api listening on :${PORT} -> ${process.env.STORE_URL ?? "http://store:8000"}`);
});

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    console.log(`${signal} received, closing`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5_000).unref();
  });
}
