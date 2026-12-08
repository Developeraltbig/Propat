import mongoose from "mongoose";
import crypto from "node:crypto";
import { getStorageStatus } from "../config/db.js";

export const SERVICE_TYPES = ["gemini", "exa", "serpapi", "product_meta"];

export const DEFAULT_PROMPT_RECORDS = [
  {
    key: "gemini_stage1_feature_modeller",
    serviceType: "gemini",
    title: "Stage 1: Feature Modeller & Search Queries",
    description:
      "Builds 3-15 technical features and 3 broad Google Patents queries before search.",
    promptText:
      'You are ProPat Stage 1 (Feature Modeller). Generate 3 to 15 technical features (components, mechanisms, inputs, outputs, relationships) BEFORE patent discovery. Preserve every user focus feature (origin="user") and add supporting architectural mechanisms (origin="generated"). Use basis="documented" ONLY if supported by fetched sources, "declared" for user concept brief, and "inferred" for architectural assumptions. Concepts must set actualLaunchDate=null. Also return 3 BROAD, simple 3-to-5-word Google Patents keyword queries in patentSearchQueries (NO quotes, NO boolean AND/OR operators) covering different core mechanisms so search returns at least 8-10 granted patents.',
    isActive: true,
  },
  {
    key: "gemini_stage3_claim_mapper",
    serviceType: "gemini",
    title: "Stage 3: Claim Limitation Mapper",
    description:
      "Maps patent Claim 1 limitations to Stage 1 features with verbatim quotes and scores.",
    promptText:
      "You are ProPat Claim Limitation Mapper. You MUST return one candidate object in `candidates` for EVERY single patent in `retrievedPatents` (match its exact `patentNumber`, do not skip any patent). For each patent, decompose its `claimText` into 2 to 4 key limitations. Each `element.text` MUST be copied verbatim (>= 20 chars) from that patent's `claimText`. Map each limitation to a Stage 1 `featureId`. Cite a valid `sourceId` from `productSources` with an exact verbatim `quote` (>= 20 chars) present in that source's `excerpt`. Score `productScore` and `featureScore` honestly (0-100). Never fabricate citations.",
    isActive: true,
  },
  {
    key: "exa_search_keywords",
    serviceType: "exa",
    title: "Exa Search Context Keywords",
    description:
      "Extra keywords added to Exa Search query when researching an Existing Product.",
    promptText: "technical specifications features sensors architecture",
    isActive: true,
  },
  {
    key: "exa_product_lookup_prompt",
    serviceType: "exa",
    title: "Existing Product Web Summary Fallback",
    description:
      "Used if URL scrape & Exa return empty. Placeholders: {{product}}, {{url}}",
    promptText:
      'Summarize the verified technical specifications, sensors, hardware components, connectivity, and mechanisms of the existing product "{{product}}" ({{url}}). Write a factual 120-200 word technical summary paragraph.',
    isActive: true,
  },
  {
    key: "serpapi_query_suffix",
    serviceType: "serpapi",
    title: "SerpApi Google Patents Query Suffix",
    description:
      "Optional extra filter/keywords appended to every SerpApi patent query (leave empty or inactive if not needed).",
    promptText: "",
    isActive: false,
  },
  {
    key: "product_meta_name_prompt",
    serviceType: "product_meta",
    title: "URL Auto-Name Extraction Fallback",
    description:
      "Used to extract product name if a site blocks HTML <title>. Placeholder: {{url}}",
    promptText:
      "What is the exact product name for this product URL: {{url}}? Reply with ONLY the short product name (nothing else).",
    isActive: true,
  },
];

const promptSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    serviceType: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    promptText: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: String, default: "system" },
  },
  { timestamps: true },
);

const PromptModel =
  mongoose.models.Prompt || mongoose.model("Prompt", promptSchema);

const memoryPrompts = new Map();
let memorySeeded = false;

function serialize(doc) {
  return {
    id: String(doc._id || doc.id),
    key: doc.key,
    serviceType: doc.serviceType,
    title: doc.title,
    description: doc.description || "",
    promptText: doc.promptText || "",
    isActive: Boolean(doc.isActive),
    updatedBy: doc.updatedBy || "system",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function ensurePromptsSeeded() {
  if (getStorageStatus().mode === "mongodb") {
    const count = await PromptModel.countDocuments();
    if (count === 0) {
      await PromptModel.insertMany(
        DEFAULT_PROMPT_RECORDS.map((r) => ({ ...r, updatedBy: "system" })),
      );
    }
    return;
  }

  if (!memorySeeded) {
    const now = new Date().toISOString();
    for (const r of DEFAULT_PROMPT_RECORDS) {
      const id = `prm_${crypto.randomUUID().slice(0, 8)}`;
      memoryPrompts.set(id, {
        ...r,
        id,
        updatedBy: "system",
        createdAt: now,
        updatedAt: now,
      });
    }
    memorySeeded = true;
  }
}

// READ ALL (optional serviceType filter)
export async function listPrompts(serviceType = "") {
  await ensurePromptsSeeded();
  const filterType = String(serviceType || "")
    .trim()
    .toLowerCase();

  if (getStorageStatus().mode === "mongodb") {
    const query =
      filterType && filterType !== "all" ? { serviceType: filterType } : {};
    const docs = await PromptModel.find(query)
      .sort({ serviceType: 1, title: 1 })
      .lean();
    return docs.map(serialize);
  }

  return [...memoryPrompts.values()]
    .filter(
      (p) =>
        !filterType || filterType === "all" || p.serviceType === filterType,
    )
    .sort((a, b) => a.serviceType.localeCompare(b.serviceType))
    .map(serialize);
}

// READ DYNAMIC PROMPT FOR SERVICES (falls back safely if missing or inactive)
export async function getPromptText(key, fallback = "") {
  await ensurePromptsSeeded();
  if (getStorageStatus().mode === "mongodb") {
    const doc = await PromptModel.findOne({ key, isActive: true }).lean();
    return doc ? doc.promptText : fallback;
  }
  for (const p of memoryPrompts.values()) {
    if (p.key === key && p.isActive) return p.promptText;
  }
  return fallback;
}

// CREATE
export async function createPromptRecord(payload, updatedBy = "admin") {
  await ensurePromptsSeeded();
  const data = {
    key: String(payload.key || "").trim(),
    serviceType: String(payload.serviceType || "gemini")
      .trim()
      .toLowerCase(),
    title: String(payload.title || "").trim(),
    description: String(payload.description || "").trim(),
    promptText: String(payload.promptText ?? ""),
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
    updatedBy,
  };

  if (getStorageStatus().mode === "mongodb") {
    const doc = await PromptModel.create(data);
    return serialize(doc.toObject());
  }

  for (const p of memoryPrompts.values()) {
    if (p.key === data.key) throw new Error("Prompt key already exists.");
  }
  const now = new Date().toISOString();
  const record = {
    ...data,
    id: `prm_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: now,
    updatedAt: now,
  };
  memoryPrompts.set(record.id, record);
  return serialize(record);
}

// UPDATE
export async function updatePromptRecord(id, payload, updatedBy = "admin") {
  await ensurePromptsSeeded();
  const updates = {
    ...(payload.serviceType !== undefined && {
      serviceType: String(payload.serviceType).trim().toLowerCase(),
    }),
    ...(payload.title !== undefined && { title: String(payload.title).trim() }),
    ...(payload.description !== undefined && {
      description: String(payload.description).trim(),
    }),
    ...(payload.promptText !== undefined && {
      promptText: String(payload.promptText),
    }),
    ...(payload.isActive !== undefined && {
      isActive: Boolean(payload.isActive),
    }),
    updatedBy,
  };

  if (getStorageStatus().mode === "mongodb") {
    const doc = await PromptModel.findByIdAndUpdate(id, updates, {
      new: true,
    }).lean();
    return doc ? serialize(doc) : null;
  }

  const existing = memoryPrompts.get(id);
  if (!existing) return null;
  const updated = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  memoryPrompts.set(id, updated);
  return serialize(updated);
}

// DELETE
export async function deletePromptRecord(id) {
  await ensurePromptsSeeded();
  if (getStorageStatus().mode === "mongodb") {
    const res = await PromptModel.findByIdAndDelete(id).lean();
    return Boolean(res);
  }
  return memoryPrompts.delete(id);
}

// RESET BUILT-IN DEFAULTS
export async function resetDefaultPrompts(updatedBy = "admin") {
  if (getStorageStatus().mode === "mongodb") {
    for (const def of DEFAULT_PROMPT_RECORDS) {
      await PromptModel.findOneAndUpdate(
        { key: def.key },
        { ...def, updatedBy },
        { upsert: true, new: true },
      );
    }
    return listPrompts();
  }
  memoryPrompts.clear();
  memorySeeded = false;
  return listPrompts();
}
