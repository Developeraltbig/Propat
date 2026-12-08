import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";
import {
  getAllPrompts,
  createPrompt,
  updatePrompt,
  deletePrompt,
  resetPrompts,
} from "../controllers/adminController.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/prompts", getAllPrompts);
router.post("/prompts", createPrompt);
router.put("/prompts/:id", updatePrompt);
router.delete("/prompts/:id", deletePrompt);
router.post("/prompts/reset", resetPrompts);

export default router;
