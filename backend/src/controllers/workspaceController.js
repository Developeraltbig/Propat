import {
  saveWorkspace,
  findWorkspaceById,
  listWorkspacesByOwner,
  deleteWorkspaceById,
} from "../models/Workspace.js";
import { buildFictionalDemoWorkspace } from "../services/demoService.js";

export async function createAutoDemo(req, res) {
  const kind = req.body?.kind === "existing" ? "existing" : "concept";
  const workspace = buildFictionalDemoWorkspace(kind);
  await saveWorkspace(workspace);
  return res.status(201).json({ workspaceId: workspace.id, workspace });
}

export async function listWorkspaces(req, res, next) {
  try {
    const items = await listWorkspacesByOwner(req.user.id);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

export async function getWorkspace(req, res) {
  const ws = await findWorkspaceById(req.params.id);
  if (!ws) return res.status(404).json({ error: "Workspace not found." });
  if (!ws.fictional && !req.user) {
    return res.status(401).json({ error: "Authentication required." });
  }
  if (!ws.fictional && ws.ownerId && ws.ownerId !== req.user?.id) {
    return res.status(403).json({ error: "Access denied." });
  }
  return res.json(ws);
}

export async function createWorkspace(req, res) {
  if (!req.body?.id || !Array.isArray(req.body?.products)) {
    return res.status(400).json({ error: "Invalid workspace payload." });
  }
  const saved = await saveWorkspace({ ...req.body, ownerId: req.user?.id });
  return res.status(201).json(saved);
}

export async function updateWorkspace(req, res) {
  if (!req.body || req.params.id !== req.body.id) {
    return res.status(400).json({ error: "Workspace ID mismatch." });
  }
  const saved = await saveWorkspace({ ...req.body, ownerId: req.user?.id });
  return res.json(saved);
}

export async function deleteWorkspace(req, res, next) {
  try {
    const deleted = await deleteWorkspaceById(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: "Workspace not found." });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
}
