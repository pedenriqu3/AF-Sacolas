import { prisma } from "../db.js";
import { AppError } from "../errors/AppError.js";
import { userSelect } from "../utils/userSelect.js";

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  phone?: string;
  zipCode?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export async function updateUserProfileById(userId: number, input: UpdateProfileInput) {
  let normalizedEmail: string | undefined;

  if (input.email) {
    normalizedEmail = input.email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser && existingUser.id !== userId) {
      throw new AppError("Já existe uma conta cadastrada com este e-mail.", 400);
    }
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name ? { name: input.name.trim() } : {}),
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
      zipCode: input.zipCode?.trim() || null,
      street: input.street?.trim() || null,
      number: input.number?.trim() || null,
      complement: input.complement?.trim() || null,
      neighborhood: input.neighborhood?.trim() || null,
      city: input.city?.trim() || null,
      state: input.state?.trim().toUpperCase() || null,
    },
    select: userSelect,
  });
}

export async function listAllUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: userSelect,
  });
}
