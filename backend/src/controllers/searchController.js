import { createJob, getJob } from "../middleware/jobConcurrency.js";
import { runAutomatedInvestigation } from "../services/pipelineService.js";
import { saveWorkspace } from "../models/Workspace.js";

export function startSearch(req, res) {
  const job = createJob();
  const input = req.validatedSearchInput;
  const ownerId = req.user?.id || null;

  (async () => {
    try {
      const workspace = await runAutomatedInvestigation(input, (stage) => {
        job.stage = stage;
      });
      workspace.ownerId = ownerId;
      await saveWorkspace(workspace);
      job.status = "complete";
      job.stage = "Complete";
      job.workspaceId = workspace.id;
    } catch (err) {
      job.status = "failed";
      job.error = err.message || "Investigation failed.";
    }
  })();

  return res
    .status(202)
    .json({ jobId: job.id, status: job.status, stage: job.stage });
}

export function getSearchStatus(req, res) {
  const job = getJob(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found or expired." });
  return res.json({
    id: job.id,
    status: job.status,
    stage: job.stage,
    workspaceId: job.workspaceId,
    error: job.error,
  });
}
