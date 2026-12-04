// backend/src/middleware/jobConcurrency.js
import crypto from "node:crypto";
import { getResearchConfig } from "../config/env.js";

const MAX_RUNNING_JOBS = 2;
const JOB_TTL_MS = 60 * 60 * 1000;
const jobs = new Map();

export function pruneExpiredJobs() {
  const now = Date.now();
  for (const [id, job] of jobs.entries()) {
    if (now - job.createdAtMs > JOB_TTL_MS) jobs.delete(id);
  }
}

export function requireResearchConfigured(_req, res, next) {
  const cfg = getResearchConfig();
  if (!cfg.configured) {
    return res.status(503).json({
      error:
        "Live research requires GEMINI_API_KEY and SERPAPI_KEY configured on the server.",
    });
  }
  return next();
}

export function enforceJobLimit(_req, res, next) {
  pruneExpiredJobs();
  const running = [...jobs.values()].filter(
    (j) => j.status === "running",
  ).length;
  if (running >= MAX_RUNNING_JOBS) {
    return res
      .status(429)
      .json({
        error: "Two investigations are already running. Retry shortly.",
      });
  }
  return next();
}

export function createJob() {
  const id = `job_${crypto.randomUUID().slice(0, 10)}`;
  const job = {
    id,
    status: "running",
    stage: "Queued",
    createdAtMs: Date.now(),
    workspaceId: null,
    error: null,
  };
  jobs.set(id, job);
  return job;
}

export function getJob(id) {
  pruneExpiredJobs();
  return jobs.get(id) || null;
}

export const JOB_LIMITS = { MAX_RUNNING_JOBS, JOB_TTL_MS };
