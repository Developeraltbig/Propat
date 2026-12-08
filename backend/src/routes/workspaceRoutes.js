import { Router } from "express";
import {
  listWorkspaces,
  getWorkspace,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
} from "../controllers/workspaceController.js";
import { exportWorkspace } from "../controllers/exportController.js";
import { requireAuth, optionalAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", requireAuth, listWorkspaces);
router.post("/", requireAuth, createWorkspace);
router.get("/:id", optionalAuth, getWorkspace);
router.put("/:id", requireAuth, updateWorkspace);
router.delete("/:id", requireAuth, deleteWorkspace);
router.get("/:id/export", optionalAuth, exportWorkspace);

export default router;
