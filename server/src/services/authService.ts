import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../db.js";
import { AppError } from "../errors/AppError.js";
import { sendPasswordResetEmail } from "../utils/mailer.js";
import { userSelect } from "../utils/userSelect.js";

function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signAuthToken(user: { id: number; email: string; name: string; role: "CUSTOMER" | "ADMIN" }): string {
  return jwt.sign(
    { userId: user.id, email: user.email, name: user.name, role: user.role },
    env.jwtSecret,
    { expiresIn: "7d" }
  );
}

export async function registerUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AppError("Já existe uma conta cadastrada com este e-mail.", 400);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const created = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone ? input.phone.trim() : null,
      passwordHash,
      role: "CUSTOMER",
    },
    select: userSelect,
  });

  const token = signAuthToken(created);
  return { token, user: created };
}

export async function loginUser(input: { email: string; password: string }) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new AppError("E-mail ou senha inválidos.", 400);
  }

  const validPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!validPassword) {
    throw new AppError("E-mail ou senha inválidos.", 400);
  }

  const token = signAuthToken(user);
  const safeUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: userSelect,
  });

  return { token, user: safeUser };
}

export async function getCurrentUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!user) {
    throw new AppError("Usuário não encontrado.", 404);
  }

  return user;
}

export async function requestPasswordResetLink(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    throw new AppError("Não encontramos esse e-mail cadastrado.", 404);
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenHash = hashResetToken(resetToken);
  const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetTokenHash,
      resetTokenExpiresAt,
    },
  });

  const resetUrl = `${env.appPublicUrl}/#/reset-password?token=${encodeURIComponent(resetToken)}`;
  await sendPasswordResetEmail(user.email, user.name, resetUrl);
}

export async function resetUserPassword(input: { token: string; password: string }): Promise<void> {
  const tokenHash = hashResetToken(input.token);

  const user = await prisma.user.findFirst({
    where: {
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: {
        gt: new Date(),
      },
    },
  });

  if (!user) {
    throw new AppError("Token inválido ou expirado.", 400);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    },
  });
}
