import mongoose from "mongoose";
import { cfg } from "./config.js";

export const dbState = {
  ready: false,   // last ping worked
  dead: false,    // PLANTED WEAKNESS: sticky flag, never cleared unless DB_RECONNECT=true
  lastError: null,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function withTimeout(promise, ms) {
  if (!ms || ms <= 0) return promise; // fragile: wait forever
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`database timeout after ${ms} ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function ping() {
  await withTimeout(mongoose.connection.db.admin().ping(), cfg.dbPatient ? 10 * 60 * 1000 : (cfg.dbTimeoutMs || 5000));
}

async function healthLoop(onRecovered) {
  let wasReady = true;
  for (;;) {
    try {
      await ping();
      dbState.ready = true;
      dbState.lastError = null;
      if (cfg.dbReconnect) dbState.dead = false; // FIX 2: recover automatically
      if (!wasReady && cfg.dbReconnect && onRecovered) await onRecovered().catch(() => {}); // re-seed if the DB came back empty
      wasReady = true;
    } catch (e) {
      wasReady = false;
      dbState.ready = false;
      dbState.lastError = e.message;
      // PLANTED WEAKNESS: after the first error the app decides the database is
      // gone for good and never trusts it again (until the process restarts).
      if (!cfg.dbReconnect) dbState.dead = true;
    }
    await sleep(1000);
  }
}

export async function connectDb(onConnected) {
  for (;;) {
    try {
      await mongoose.connect(cfg.mongoUrl, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 5,
      });
      break;
    } catch (e) {
      console.log("[db] cannot connect yet, retrying in 2 s:", e.message);
      await sleep(2000);
    }
  }
  dbState.ready = true;
  console.log("[db] connected");
  if (onConnected) await onConnected();
  healthLoop(onConnected);
}

// Every route that needs the database goes through this guard.
export function dbAvailable() {
  return !dbState.dead && dbState.ready;
}

// Run a database operation with the configured timeout.
export function dbCall(fn) {
  return withTimeout(Promise.resolve().then(fn), cfg.dbTimeoutMs);
}
