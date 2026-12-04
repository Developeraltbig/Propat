import { Router } from "express";
import {
  getWorkspace,
  createWorkspace,
  updateWorkspace,
} from "../controllers/workspaceController.js";
import { exportWorkspace } from "../controllers/exportController.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", createWorkspace);
router.get("/:id", getWorkspace);
router.put("/:id", updateWorkspace);
router.get("/:id/export", optionalAuth, exportWorkspace);

export default router;
