import { Router } from "express";
import { getHealth, getCapabilities } from "../controllers/healthController.js";
import { createAutoDemo } from "../controllers/workspaceController.js";
import { getProductMeta } from "../controllers/productMetaController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import searchRoutes from "./searchRoutes.js";
import workspaceRoutes from "./workspaceRoutes.js";

const router = Router();

router.get("/health", getHealth);
router.get("/search-capabilities", getCapabilities);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);

// Public Fictional Demo (no login required)
router.post("/auto-demo", createAutoDemo);

// Protected ProPat tool routes
router.post("/product-meta", requireAuth, getProductMeta);
router.use("/search", requireAuth, searchRoutes);
router.use("/workspaces", workspaceRoutes);

export default router;
