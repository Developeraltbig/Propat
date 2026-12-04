// backend/src/models/Workspace.js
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
