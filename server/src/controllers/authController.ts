import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  requestPasswordResetLink,
  resetUserPassword,
} from "../services/authService.js";

const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Formato de e-mail inválido"),
  phone: z.string().optional(),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

const loginSchema = z.object({
  email: z.string().email("Formato de e-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Formato de e-mail inválido"),
});

const resetPasswordSchema = z.object({
  token: z.string().min(16, "Token inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = registerSchema.parse(req.body);
    const result = await registerUser(data);
    res.status(201).json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginUser(data);
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await getCurrentUser(req.auth!.userId);
    res.json({ ok: true, user });
  } catch (err) {
    next(err);
  }
}

export async function requestPasswordReset(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    await requestPasswordResetLink(email);
    res.json({ ok: true, message: "Enviamos o link de redefinição para o e-mail informado." });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = resetPasswordSchema.parse(req.body);
    await resetUserPassword(data);
    res.json({ ok: true, message: "Senha redefinida com sucesso." });
  } catch (err) {
    next(err);
  }
}
