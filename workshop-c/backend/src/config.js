// All "protections" are switched by environment variables.
// Default = fragile on purpose. The files in /fixes turn the protections on.
const bool = (v, d = false) => (v === undefined ? d : String(v).toLowerCase() === "true");
const int = (v, d) => (v === undefined || v === "" ? d : parseInt(v, 10));

export const cfg = {
  port: int(process.env.PORT, 4000),
  mongoUrl: process.env.MONGO_URL || "mongodb://toxiproxy:27018/flowboard",

  // Fix 2: keep checking the database and recover when it comes back
  dbReconnect: bool(process.env.DB_RECONNECT, false),
  // Fix 3: give up on a slow database after N ms (0 = wait forever)
  dbTimeoutMs: int(process.env.DB_TIMEOUT_MS, 0),
  // Fix 3: be patient: wait as long as the database needs (no timeout anywhere)
  dbPatient: bool(process.env.DB_PATIENT, false),
  // (older option) serve the last known answer when the database is slow or down
  staleCache: bool(process.env.STALE_CACHE, false),
  // Fix 4: the response cache keeps at most 10 entries
  boundedHistory: bool(process.env.BOUNDED_HISTORY, false),
  cacheMaxEntries: int(process.env.CACHE_MAX_ENTRIES, 10),
  cacheTtlMs: int(process.env.CACHE_TTL_MS, 10000),
  // size of the rendered snapshot kept with each cached entry (scaled up so the workshop fits in minutes)
  cacheEntryKb: int(process.env.CACHE_ENTRY_KB, 5120),
  // Fix 5: create the index on tasks.projectId when the backend starts
  ensureIndexes: bool(process.env.ENSURE_INDEXES, false),
};
