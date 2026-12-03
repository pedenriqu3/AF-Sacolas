import { Router } from "express";
import {
  createFeedback,
  deleteFeedback,
  listFeedbacks,
} from "../controllers/feedbackController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", listFeedbacks);
router.post("/", authenticate, createFeedback);
router.delete("/:id", authenticate, deleteFeedback);

export default router;
