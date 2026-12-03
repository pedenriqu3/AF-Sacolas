import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  createFeedbackForUser,
  deleteFeedbackForAuth,
  listAllFeedbacks,
} from "../services/feedbackService.js";
import { parseIdParam } from "../utils/parseId.js";

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().min(3, "Escreva uma mensagem com pelo menos 3 caracteres."),
});

export async function listFeedbacks(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const feedbacks = await listAllFeedbacks();
    res.json({ ok: true, feedbacks });
  } catch (err) {
    next(err);
  }
}

export async function createFeedback(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = feedbackSchema.parse(req.body);
    const feedback = await createFeedbackForUser(req.auth!.userId, data);
    res.status(201).json({ ok: true, feedback });
  } catch (err) {
    next(err);
  }
}

export async function deleteFeedback(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const feedbackId = parseIdParam(req.params.id, "feedback");
    await deleteFeedbackForAuth(feedbackId, req.auth!);
    res.json({ ok: true, message: "Feedback removido com sucesso." });
  } catch (err) {
    next(err);
  }
}
