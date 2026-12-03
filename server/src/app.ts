import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorMiddleware.js";

export function createApp() {
  const app = express();

  const corsOrigin = env.corsOrigins.includes("*") ? "*" : env.corsOrigins;

  app.use(
    cors({
      origin: corsOrigin,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json());

  app.use("/api/auth", authRoutes);
  app.use("/api/user", userRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/feedbacks", feedbackRoutes);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, message: "Backend AF Sacolas online!" });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
