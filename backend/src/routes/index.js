import { Router } from "express";
import { getHealth, getCapabilities } from "../controllers/healthController.js";
import { createAutoDemo } from "../controllers/workspaceController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import authRoutes from "./authRoutes.js";
import searchRoutes from "./searchRoutes.js";
import workspaceRoutes from "./workspaceRoutes.js";

const router = Router();

router.get("/health", getHealth);
router.get("/search-capabilities", getCapabilities);
router.use("/auth", authRoutes);
router.post("/auto-demo", createAutoDemo);
// Protected ProPat tool routes
// router.post("/auto-demo", requireAuth, createAutoDemo);
router.use("/search", requireAuth, searchRoutes);
router.use("/workspaces", requireAuth, workspaceRoutes);

export default router;
