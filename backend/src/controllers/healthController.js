import { getStorageStatus } from "../config/db.js";
import { getResearchConfig } from "../config/env.js";
import { JOB_LIMITS } from "../middleware/jobConcurrency.js";

export function getHealth(_req, res) {
  res.json({
    ok: true,
    language: "javascript-esm",
    storage: getStorageStatus(),
    research: getResearchConfig(),
  });
}

export function getCapabilities(_req, res) {
  res.json({
    research: getResearchConfig(),
    storage: getStorageStatus(),
    limits: {
      maxFocusFeatures: 6,
      maxCandidates: 8,
      maxSources: 48,
      maxRunningJobs: JOB_LIMITS.MAX_RUNNING_JOBS,
    },
  });
}
