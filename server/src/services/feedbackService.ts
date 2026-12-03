import { prisma } from "../db.js";
import { AppError } from "../errors/AppError.js";
import type { AuthPayload } from "../types/express.js";

function mapFeedbackResponse(feedback: {
  id: number;
  rating: number;
  message: string;
  createdAt: Date;
  userId: number;
  user: { name: string };
}) {
  return {
    id: feedback.id,
    userId: feedback.userId,
    name: feedback.user.name,
    role: "Cliente cadastrado",
    rating: feedback.rating,
    message: feedback.message,
    createdAt: feedback.createdAt,
  };
}

export async function listAllFeedbacks() {
  const feedbacks = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true },
      },
    },
  });

  return feedbacks.map(mapFeedbackResponse);
}

export async function createFeedbackForUser(
  userId: number,
  input: { rating: number; message: string }
) {
  const feedback = await prisma.feedback.create({
    data: {
      userId,
      rating: input.rating,
      message: input.message,
    },
    include: {
      user: {
        select: { name: true },
      },
    },
  });

  return mapFeedbackResponse(feedback);
}

export async function deleteFeedbackForAuth(feedbackId: number, auth: AuthPayload): Promise<void> {
  const existing = await prisma.feedback.findUnique({ where: { id: feedbackId } });
  if (!existing) {
    throw new AppError("Feedback não encontrado.", 404);
  }

  if (auth.role !== "ADMIN" && existing.userId !== auth.userId) {
    throw new AppError("Você não tem permissão para excluir este feedback.", 403);
  }

  await prisma.feedback.delete({ where: { id: feedbackId } });
}
