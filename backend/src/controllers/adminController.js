import {
  SERVICE_TYPES,
  listPrompts,
  createPromptRecord,
  updatePromptRecord,
  deletePromptRecord,
  resetDefaultPrompts,
} from "../models/Prompt.js";

export async function getAllPrompts(req, res, next) {
  try {
    const items = await listPrompts(req.query?.serviceType || "");
    return res.json({ items, serviceTypes: SERVICE_TYPES });
  } catch (err) {
    return next(err);
  }
}

export async function createPrompt(req, res, next) {
  try {
    const key = String(req.body?.key || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
    const serviceType = String(req.body?.serviceType || "")
      .trim()
      .toLowerCase();
    const title = String(req.body?.title || "").trim();

    if (!key || !serviceType || !title) {
      return res
        .status(400)
        .json({ error: "key, serviceType, and title are required." });
    }

    const item = await createPromptRecord(
      {
        key,
        serviceType,
        title,
        description: req.body?.description,
        promptText: req.body?.promptText ?? "",
        isActive: req.body?.isActive,
      },
      req.user.email,
    );
    return res.status(201).json({ item });
  } catch (err) {
    if (err?.code === 11000) {
      return res
        .status(409)
        .json({ error: "A prompt with this key already exists." });
    }
    return next(err);
  }
}

export async function updatePrompt(req, res, next) {
  try {
    const item = await updatePromptRecord(
      req.params.id,
      req.body || {},
      req.user.email,
    );
    if (!item) return res.status(404).json({ error: "Prompt not found." });
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

export async function deletePrompt(req, res, next) {
  try {
    const deleted = await deletePromptRecord(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Prompt not found." });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
}

export async function resetPrompts(req, res, next) {
  try {
    const items = await resetDefaultPrompts(req.user.email);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}
