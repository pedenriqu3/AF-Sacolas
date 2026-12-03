import type { Role } from "@prisma/client";

export interface AuthPayload {
  userId: number;
  email: string;
  name: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}
