import { Router } from "express";
import {
  startSearch,
  getSearchStatus,
} from "../controllers/searchController.js";
import {
  requireResearchConfigured,
  enforceJobLimit,
} from "../middleware/jobConcurrency.js";
import { validateSearchMiddleware } from "../middleware/validateSearch.js";

const router = Router();

router.post(
  "/",
  requireResearchConfigured,
  enforceJobLimit,
  validateSearchMiddleware,
  startSearch,
);
router.get("/:id", getSearchStatus);

export default router;
