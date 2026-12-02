import { prisma } from "../db.js";
import { AppError } from "../errors/AppError.js";
import type { AuthPayload } from "../types/express.js";
import { calculateOrderPricing } from "./pricingService.js";

export const ORDER_STATUSES = [
  "Pendente",
  "Em produção",
  "Enviado",
  "Entregue",
  "Cancelado",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface CreateOrderInput {
  bagType: string;
  bagColors: string | string[];
  logoColors: string | string[];
  handleType: string;
  handleColor: string;
  size: string;
  quantity: number;
  logoFront?: boolean;
  logoBack?: boolean;
  shippingAddr?: string;
}

function formatUserAddress(user: {
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
} | null): string | null {
  if (!user || !user.street) {
    return null;
  }

  const line1 = [user.street, user.number ? `nº ${user.number}` : null, user.complement]
    .filter(Boolean)
    .join(", ");
  const line2 = [user.neighborhood, user.city && user.state ? `${user.city}/${user.state}` : user.city || user.state]
    .filter(Boolean)
    .join(" - ");
  const cep = user.zipCode ? `CEP ${user.zipCode}` : null;

  return [line1, line2, cep].filter(Boolean).join(" | ") || null;
}

function normalizeColorList(value: string | string[]): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean);
  }
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function createOrderForUser(userId: number, input: CreateOrderInput) {
  const bagColorsList = normalizeColorList(input.bagColors);
  const logoColorsList = normalizeColorList(input.logoColors);

  if (bagColorsList.length === 0 || logoColorsList.length === 0) {
    throw new AppError("Selecione ao menos uma cor da sacola e uma cor da logo.", 400);
  }

  const logoFront = input.logoFront ?? true;
  const logoBack = input.logoBack ?? false;

  const pricing = calculateOrderPricing({
    bagType: input.bagType,
    size: input.size,
    quantity: input.quantity,
    handleType: input.handleType,
    logoColorsCount: logoColorsList.length,
    logoFront,
    logoBack,
  });

  let shippingAddr = input.shippingAddr?.trim() || null;
  if (!shippingAddr) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        street: true,
        number: true,
        complement: true,
        neighborhood: true,
        city: true,
        state: true,
        zipCode: true,
      },
    });
    shippingAddr = formatUserAddress(user);
  }

  return prisma.order.create({
    data: {
      userId,
      bagType: input.bagType,
      bagColors: bagColorsList.join(", "),
      logoColors: logoColorsList.join(", "),
      handleType: input.handleType,
      handleColor: input.handleColor,
      size: input.size,
      quantity: input.quantity,
      logoFront,
      logoBack,
      totalAmount: pricing.totalAmount,
      shippingAddr,
      status: "Pendente",
    },
  });
}

export async function listOrdersForAuth(auth: AuthPayload, statusFilter?: string) {
  const where = {
    ...(auth.role === "ADMIN" ? {} : { userId: auth.userId }),
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  return prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    ...(auth.role === "ADMIN"
      ? {
          include: {
            user: {
              select: { id: true, name: true, email: true, city: true, state: true },
            },
          },
        }
      : {}),
  });
}

export async function getOrderByIdForAuth(orderId: number, auth: AuthPayload) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: {
        select: { id: true, name: true, email: true, city: true, state: true },
      },
    },
  });

  if (!order) {
    throw new AppError("Pedido não encontrado.", 404);
  }

  if (auth.role !== "ADMIN" && order.userId !== auth.userId) {
    throw new AppError("Você não tem permissão para acessar este pedido.", 403);
  }

  return order;
}

export async function updateOrderStatusById(orderId: number, status: OrderStatus) {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) {
    throw new AppError("Pedido não encontrado.", 404);
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
}

export async function deleteOrderForAuth(orderId: number, auth: AuthPayload): Promise<void> {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) {
    throw new AppError("Pedido não encontrado.", 404);
  }

  if (auth.role !== "ADMIN") {
    if (existing.userId !== auth.userId) {
      throw new AppError("Você não tem permissão para excluir este pedido.", 403);
    }

    if (existing.status !== "Pendente") {
      throw new AppError("Apenas pedidos pendentes podem ser cancelados pelo cliente.", 400);
    }
  }

  await prisma.order.delete({ where: { id: orderId } });
}
