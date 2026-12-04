// backend/src/config/db.js
import mongoose from "mongoose";
import { env } from "./env.js";

let storageMode = "memory";

export async function connectDatabase() {
  if (!env.mongoUri) {
    storageMode = "memory";
    return { mode: "memory" };
  }
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  storageMode = "mongodb";
  return { mode: "mongodb" };
}

export function getStorageStatus() {
  return {
    mode: storageMode,
    persistent: storageMode === "mongodb",
    label:
      storageMode === "mongodb"
        ? "MongoDB connected"
        : "Temporary memory (lost on restart)",
  };
}
