import { saveWorkspace, findWorkspaceById } from "../models/Workspace.js";
import { buildFictionalDemoWorkspace } from "../services/demoService.js";

export async function createAutoDemo(req, res) {
  const kind = req.body?.kind === "existing" ? "existing" : "concept";
  const workspace = buildFictionalDemoWorkspace(kind);
  await saveWorkspace(workspace);
  return res.status(201).json({ workspaceId: workspace.id, workspace });
}

export async function getWorkspace(req, res) {
  const ws = await findWorkspaceById(req.params.id);
  if (!ws) return res.status(404).json({ error: "Workspace not found." });
  if (!ws.fictional && !req.user) {
    return res.status(401).json({ error: "Authentication required." });
  }
  return res.json(ws);
}

export async function createWorkspace(req, res) {
  if (!req.body?.id || !Array.isArray(req.body?.products)) {
    return res.status(400).json({ error: "Invalid workspace payload." });
  }
  const saved = await saveWorkspace(req.body);
  return res.status(201).json(saved);
}

export async function updateWorkspace(req, res) {
  if (!req.body || req.params.id !== req.body.id) {
    return res.status(400).json({ error: "Workspace ID mismatch." });
  }
  const saved = await saveWorkspace(req.body);
  return res.json(saved);
}
