import { findWorkspaceById } from "../models/Workspace.js";
import { generateExport } from "../services/exportService.js";

export async function exportWorkspace(req, res, next) {
  try {
    const ws = await findWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: "Workspace not found." });
    if (!ws.fictional && !req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const file = await generateExport(ws, req.query);
    res.setHeader("Content-Type", file.contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.filename}"`,
    );
    return res.send(file.buffer);
  } catch (err) {
    return next(err);
  }
}
