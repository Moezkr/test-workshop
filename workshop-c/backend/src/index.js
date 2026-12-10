import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { cfg } from "./config.js";
import { connectDb, dbState, dbAvailable, dbCall } from "./db.js";
import { User, Project, Task, seedIfEmpty, ensureIndexes } from "./models.js";
import { signToken, authOptional, requireAuth, requireAdmin } from "./auth.js";
import { metricsMiddleware, metricsHandler, tasksTotal, registerHistory } from "./metrics.js";

const app = express();
app.use(express.json());
app.use(metricsMiddleware);
app.use(authOptional);

const startedAt = new Date();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const httpError = (status, message) => Object.assign(new Error(message), { status });

// PLANTED WEAKNESS (experiment 4): a response cache for the project list (it speeds up repeated searches).
// An entry is only used for a few seconds, but expired entries are never removed, so memory keeps growing.
const responseCache = new Map();
registerHistory(() => responseCache.size);
const rememberResponse = (key, data) => {
  responseCache.set(key, { data, at: Date.now(), snapshot: Buffer.alloc(cfg.cacheEntryKb * 1024, 1) });
  if (cfg.boundedHistory) { // FIX 4: keep only the newest entries (10), drop the oldest
    while (responseCache.size > cfg.cacheMaxEntries) responseCache.delete(responseCache.keys().next().value);
  }
};
// after any change, the user's cached lists are marked out of date (they are not removed)
app.use("/api", (req, res, next) => {
  if (req.method !== "GET") res.on("finish", () => { if (req.user) for (const [k, v] of responseCache) if (k.startsWith(`${req.user.id}|`)) v.at = 0; });
  next();
});

// last good answers, used only when STALE_CACHE=true (experiment 3)
const staleCache = new Map();

app.use((req, res, next) => {
  if (req.path === "/metrics") return next();
  const t = Date.now();
  res.on("finish", () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - t}ms`));
  next();
});

const fail = (res, e) => {
  if (e.status) return res.status(e.status).json({ error: e.message });
  return res.status(cfg.dbTimeoutMs ? 504 : 500).json({ error: e.message });
};

// Read from the database, or from the stale cache if the database is slow / down.
async function cachedRead(req, res, loader, onData) {
  const key = `${req.user?.id || "-"}|${req.originalUrl}`;
  const serveStale = () => {
    if (cfg.staleCache && staleCache.has(key)) {
      res.set("X-Served-From", "stale-cache");
      res.json(staleCache.get(key));
      return true;
    }
    return false;
  };
  if (!dbAvailable()) {
    if (serveStale()) return;
    return res.status(503).json({ error: "database unavailable" });
  }
  try {
    const data = await dbCall(loader);
    staleCache.set(key, data);
    if (onData) onData(data);
    if (staleCache.size > 300) staleCache.delete(staleCache.keys().next().value);
    res.json(data);
  } catch (e) {
    if (serveStale()) return;
    fail(res, e);
  }
}

const needDb = (req, res, next) => (dbAvailable() ? next() : res.status(503).json({ error: "database unavailable" }));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const validId = (req, res, next) => (mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ error: "bad id" }));

// Loads a project and checks that it belongs to the logged-in user.
async function ownProject(req, id = req.params.id) {
  const p = await dbCall(() => Project.findById(id).lean());
  if (!p) throw httpError(404, "project not found");
  if (p.ownerId !== req.user.id && req.user.role !== "admin") throw httpError(403, "this is not your project");
  return p;
}

// ---------- monitoring ----------
app.get("/metrics", metricsHandler);

// Health check used by the monitoring. It really reads the database, like a user request does.
app.get("/api/health", async (req, res) => {
  if (!dbAvailable()) return res.status(503).json({ error: "database unavailable" });
  // A slow database is not a dead one: after 2 s we answer "ok, but slow" instead of making the check wait.
  try {
    const r = await Promise.race([Project.estimatedDocumentCount(), new Promise((ok) => setTimeout(() => ok("slow"), 2000))]);
    res.json(r === "slow" ? { ok: true, slow: true } : { ok: true, projects: r });
  } catch (e) { fail(res, e); }
});

// process status (does NOT touch the database)
app.get("/api/status", (req, res) => {
  res.json({
    pid: process.pid,
    startedAt,
    uptimeSec: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
    cacheEntries: responseCache.size,
    db: { ready: dbState.ready, dead: dbState.dead, lastError: dbState.lastError },
    protections: {
      dbReconnect: cfg.dbReconnect,
      dbTimeoutMs: cfg.dbTimeoutMs,
      staleCache: cfg.staleCache,
      boundedHistory: cfg.boundedHistory,
      ensureIndexes: cfg.ensureIndexes,
    },
  });
});

// ---------- auth ----------
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

app.post("/api/auth/register", needDb, async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || password.length < 6) throw httpError(400, "name, email and a password of 6+ characters are required");
    const mail = String(email).toLowerCase().trim();
    if (await dbCall(() => User.findOne({ email: mail }))) throw httpError(409, "this email is already registered");
    const user = await dbCall(() => User.create({ name, email: mail, passwordHash: bcrypt.hashSync(password, 8) }));
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (e) { fail(res, e); }
});

app.post("/api/auth/login", needDb, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await dbCall(() => User.findOne({ email: String(email || "").toLowerCase().trim() }));
    if (!user || !bcrypt.compareSync(String(password || ""), user.passwordHash)) throw httpError(401, "wrong email or password");
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (e) { fail(res, e); }
});

app.get("/api/auth/me", requireAuth, (req, res) => res.json({ user: req.user }));

// public numbers for the landing page
app.get("/api/stats", (req, res) =>
  cachedRead(req, res, async () => {
    const [projects, tasks, users] = await Promise.all([Project.estimatedDocumentCount(), Task.estimatedDocumentCount(), User.estimatedDocumentCount()]);
    return { projects, tasks, users };
  }));

// ---------- projects ----------
app.get("/api/projects", requireAuth, (req, res) => {
  const { q, status } = req.query;
  const ckey = `${req.user.id}|${req.originalUrl}`;
  const hit = responseCache.get(ckey);
  if (hit && Date.now() - hit.at < cfg.cacheTtlMs) { res.set("X-Served-From", "cache"); return res.json(hit.data); }
  cachedRead(req, res, () => {
    const filter = { ownerId: req.user.id };
    if (q) filter.name = new RegExp(esc(String(q)), "i");
    if (status === "active" || status === "archived") filter.status = status;
    return Project.find(filter).sort({ createdAt: -1 }).lean();
  }, (data) => rememberResponse(ckey, data));
});

app.post("/api/projects", requireAuth, needDb, async (req, res) => {
  try {
    const { name, description, color } = req.body || {};
    if (!name || !String(name).trim()) throw httpError(400, "a project needs a name");
    const p = await dbCall(() => Project.create({ ownerId: req.user.id, name: String(name).trim().slice(0, 80), description: String(description || "").slice(0, 300), color: color || "#22d3ee" }));
    res.status(201).json(p);
  } catch (e) { fail(res, e); }
});

app.get("/api/projects/:id", requireAuth, validId, (req, res) =>
  cachedRead(req, res, async () => {
    const project = await ownProject(req);
    const tasks = await Task.find({ projectId: String(project._id) }).sort({ done: 1, createdAt: -1 }).lean();
    return { project, tasks };
  }));

app.patch("/api/projects/:id", requireAuth, validId, needDb, async (req, res) => {
  try {
    await ownProject(req);
    const set = {};
    for (const k of ["name", "description", "color", "status"]) if (req.body?.[k] !== undefined) set[k] = req.body[k];
    res.json(await dbCall(() => Project.findByIdAndUpdate(req.params.id, { $set: set }, { new: true }).lean()));
  } catch (e) { fail(res, e); }
});

app.delete("/api/projects/:id", requireAuth, validId, needDb, async (req, res) => {
  try {
    await ownProject(req);
    await dbCall(() => Task.deleteMany({ projectId: req.params.id }));
    await dbCall(() => Project.findByIdAndDelete(req.params.id));
    res.json({ ok: true });
  } catch (e) { fail(res, e); }
});

// ---------- tasks ----------
app.post("/api/projects/:id/tasks", requireAuth, validId, needDb, async (req, res) => {
  try {
    await ownProject(req);
    const { title, priority, due } = req.body || {};
    if (!title || !String(title).trim()) throw httpError(400, "a task needs a title");
    const task = await dbCall(() => Task.create({ projectId: req.params.id, title: String(title).trim().slice(0, 140), priority: ["low", "medium", "high"].includes(priority) ? priority : "medium", due: due ? new Date(due) : undefined }));
    await dbCall(() => Project.updateOne({ _id: req.params.id }, { $inc: { taskCount: 1 } }));
    tasksTotal.inc({ result: "success" });
    res.status(201).json(task);
  } catch (e) { tasksTotal.inc({ result: "error" }); fail(res, e); }
});

app.patch("/api/tasks/:id", requireAuth, validId, needDb, async (req, res) => {
  try {
    const task = await dbCall(() => Task.findById(req.params.id).lean());
    if (!task) throw httpError(404, "task not found");
    await ownProject(req, task.projectId);
    const set = {};
    for (const k of ["title", "priority", "done", "due"]) if (req.body?.[k] !== undefined) set[k] = req.body[k];
    const updated = await dbCall(() => Task.findByIdAndUpdate(req.params.id, { $set: set }, { new: true }).lean());
    if (set.done !== undefined && set.done !== task.done) {
      await dbCall(() => Project.updateOne({ _id: task.projectId }, { $inc: { doneCount: set.done ? 1 : -1 } }));
    }
    res.json(updated);
  } catch (e) { fail(res, e); }
});

app.delete("/api/tasks/:id", requireAuth, validId, needDb, async (req, res) => {
  try {
    const task = await dbCall(() => Task.findById(req.params.id).lean());
    if (!task) throw httpError(404, "task not found");
    await ownProject(req, task.projectId);
    await dbCall(() => Task.deleteOne({ _id: task._id }));
    await dbCall(() => Project.updateOne({ _id: task.projectId }, { $inc: { taskCount: -1, doneCount: task.done ? -1 : 0 } }));
    res.json({ ok: true });
  } catch (e) { fail(res, e); }
});

// ---------- admin ----------
app.get("/api/admin/stats", requireAuth, requireAdmin, needDb, async (req, res) => {
  try {
    const [projects, tasks, users, done, recent] = await Promise.all([
      dbCall(() => Project.countDocuments()),
      dbCall(() => Task.countDocuments()),
      dbCall(() => User.countDocuments()),
      dbCall(() => Task.countDocuments({ done: true })),
      dbCall(() => Project.find().sort({ createdAt: -1 }).limit(8).lean()),
    ]);
    res.json({ projects, tasks, users, done, recent });
  } catch (e) { fail(res, e); }
});

// ---------- lab endpoints (used by the lab commands, not by the app) ----------
// Simulates a real crash (the process dies with an error code). Docker treats this as a crash,
// so a restart policy can bring the backend back. (docker kill counts as "stopped by a human".)
app.post("/api/lab/crash", (req, res) => {
  res.json({ crashing: true });
  setTimeout(() => process.exit(1), 50);
});

app.use((req, res) => res.status(404).json({ error: "not found" }));

async function onConnected() {
  await seedIfEmpty();
  if (cfg.ensureIndexes) await ensureIndexes(); // FIX 5
}

app.listen(cfg.port, () => console.log(`[api] listening on ${cfg.port}`, JSON.stringify({ ...cfg, mongoUrl: undefined })));
connectDb(onConnected).catch((e) => console.error(e));
