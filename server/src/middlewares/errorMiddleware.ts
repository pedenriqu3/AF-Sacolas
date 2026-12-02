import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ ok: false, error: "Rota não encontrada." });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ ok: false, error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const firstError = err.errors[0]?.message || "Dados inválidos.";
    res.status(400).json({ ok: false, error: firstError });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ ok: false, error: "JSON inválido no corpo da requisição." });
    return;
  }

  console.error("Erro interno não tratado:", err);
  res.status(500).json({ ok: false, error: "Erro interno no servidor." });
}
