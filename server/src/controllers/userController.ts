import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { listAllUsers, updateUserProfileById } from "../services/userService.js";

const addressSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").optional(),
  email: z.string().email("E-mail inválido").optional(),
  phone: z.string().optional(),
  zipCode: z.string().optional(),
  street: z.string().optional(),
  number: z.string().optional(),
  complement: z.string().optional(),
  neighborhood: z.string().optional(),
  city: z.string().optional(),
  state: z.string().max(2, "UF deve ter 2 letras").optional(),
});

async function handleProfileUpdate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = addressSchema.parse(req.body);
    const updatedUser = await updateUserProfileById(req.auth!.userId, data);
    res.json({ ok: true, user: updatedUser });
  } catch (err) {
    next(err);
  }
}

export async function updateAddress(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  await handleProfileUpdate(req, res, next);
}

export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  await handleProfileUpdate(req, res, next);
}

export async function listUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const users = await listAllUsers();
    res.json({ ok: true, users });
  } catch (err) {
    next(err);
  }
}
