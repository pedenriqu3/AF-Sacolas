import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import type { AuthPayload } from "../types/express.js";

/**
 * Validates the Bearer JWT and attaches the authenticated payload to req.auth.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AppError("Não autorizado.", 401));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new AppError("Não autorizado.", 401));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as Partial<AuthPayload>;
    if (!decoded || typeof decoded.userId !== "number") {
      next(new AppError("Token inválido ou expirado.", 401));
      return;
    }

    req.auth = {
      userId: decoded.userId,
      email: decoded.email || "",
      name: decoded.name || "",
      role: decoded.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    };
    next();
  } catch {
    next(new AppError("Token inválido ou expirado.", 401));
  }
}

/**
 * Restricts route access to users whose role matches one of the allowed roles.
 */
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new AppError("Não autorizado.", 401));
      return;
    }

    if (!allowedRoles.includes(req.auth.role)) {
      next(new AppError("Acesso negado para o seu perfil.", 403));
      return;
    }

    next();
  };
}
