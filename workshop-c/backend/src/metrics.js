import client from "prom-client";
import { dbAvailable } from "./db.js";

client.collectDefaultMetrics(); // memory, cpu, event loop lag, process start time ...

const httpHist = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests",
  labelNames: ["method", "route", "status"],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 20, 30, 60, 120, 300],
});

export const tasksTotal = new client.Counter({
  name: "app_tasks_created_total",
  help: "Task creation results",
  labelNames: ["result"],
});

let historyLen = () => 0;
export const registerHistory = (fn) => { historyLen = fn; };

new client.Gauge({ name: "app_db_up", help: "1 if the database is usable", collect() { this.set(dbAvailable() ? 1 : 0); } });
new client.Gauge({ name: "app_history_entries", help: "Responses kept in the cache", collect() { this.set(historyLen()); } });

export function metricsMiddleware(req, res, next) {
  const end = httpHist.startTimer();
  res.on("finish", () => {
    const route = req.route ? (req.baseUrl || "") + req.route.path : "unmatched";
    end({ method: req.method, route, status: res.statusCode });
  });
  next();
}

export async function metricsHandler(req, res) {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
}
