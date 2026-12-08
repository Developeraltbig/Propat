import mongoose from "mongoose";
import { getStorageStatus } from "../config/db.js";

const workspaceSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

const WorkspaceModel =
  mongoose.models.Workspace || mongoose.model("Workspace", workspaceSchema);
const memoryStore = new Map();

function toSummary(ws) {
  const product = ws.products?.[0];
  return {
    id: ws.id,
    label: ws.label || product?.name || "Untitled Investigation",
    productName: product?.name || ws.label || "Untitled",
    productKind:
      product?.kind || ws.automation?.input?.productKind || "concept",
    createdAt: ws.createdAt || new Date().toISOString(),
    featureCount: product?.features?.length || 0,
    candidateCount: ws.candidates?.length || 0,
  };
}

export async function saveWorkspace(workspace) {
  if (getStorageStatus().mode === "mongodb") {
    await WorkspaceModel.findOneAndUpdate(
      { key: workspace.id },
      { key: workspace.id, data: workspace },
      { upsert: true, new: true },
    );
    return workspace;
  }
  memoryStore.set(workspace.id, structuredClone(workspace));
  return workspace;
}

export async function findWorkspaceById(id) {
  if (getStorageStatus().mode === "mongodb") {
    const doc = await WorkspaceModel.findOne({ key: id }).lean();
    return doc ? doc.data : null;
  }
  return memoryStore.get(id) ? structuredClone(memoryStore.get(id)) : null;
}

export async function listWorkspacesByOwner(ownerId) {
  if (!ownerId) return [];

  if (getStorageStatus().mode === "mongodb") {
    const docs = await WorkspaceModel.find({
      "data.ownerId": ownerId,
      "data.fictional": { $ne: true },
    })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();
    return docs.map((d) => toSummary(d.data));
  }

  return [...memoryStore.values()]
    .filter((ws) => ws.ownerId === ownerId && !ws.fictional)
    .sort((a, b) =>
      String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
    )
    .slice(0, 50)
    .map(toSummary);
}

export async function deleteWorkspaceById(id, ownerId) {
  const existing = await findWorkspaceById(id);
  if (!existing) return false;
  if (existing.ownerId && existing.ownerId !== ownerId) return false;

  if (getStorageStatus().mode === "mongodb") {
    await WorkspaceModel.deleteOne({ key: id });
    return true;
  }
  return memoryStore.delete(id);
}
