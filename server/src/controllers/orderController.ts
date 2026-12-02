import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  createOrderForUser,
  deleteOrderForAuth,
  getOrderByIdForAuth,
  listOrdersForAuth,
  ORDER_STATUSES,
  updateOrderStatusById,
} from "../services/orderService.js";
import { parseIdParam } from "../utils/parseId.js";

const createOrderSchema = z.object({
  bagType: z.string().min(1, "Informe o tipo de sacola"),
  bagColors: z.union([z.string(), z.array(z.string())]),
  logoColors: z.union([z.string(), z.array(z.string())]),
  handleType: z.string().min(1, "Informe o tipo de alça"),
  handleColor: z.string().min(1, "Informe a cor da alça"),
  size: z.string().min(1, "Informe o tamanho"),
  quantity: z.number().int().positive("Quantidade deve ser positiva"),
  logoFront: z.boolean().optional(),
  logoBack: z.boolean().optional(),
  totalAmount: z.number().nonnegative().optional(),
  shippingAddr: z.string().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, {
    errorMap: () => ({ message: "Status de pedido inválido." }),
  }),
});

export async function createOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = createOrderSchema.parse(req.body);
    const order = await createOrderForUser(req.auth!.userId, data);
    res.status(201).json({ ok: true, order });
  } catch (err) {
    next(err);
  }
}

export async function getUserOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const statusFilter = typeof req.query.status === "string" ? req.query.status : undefined;
    const orders = await listOrdersForAuth(req.auth!, statusFilter);
    res.json({ ok: true, orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orderId = parseIdParam(req.params.id, "pedido");
    const order = await getOrderByIdForAuth(orderId, req.auth!);
    res.json({ ok: true, order });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orderId = parseIdParam(req.params.id, "pedido");
    const { status } = updateStatusSchema.parse(req.body);
    const order = await updateOrderStatusById(orderId, status);
    res.json({ ok: true, order });
  } catch (err) {
    next(err);
  }
}

export async function deleteOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orderId = parseIdParam(req.params.id, "pedido");
    await deleteOrderForAuth(orderId, req.auth!);
    res.json({ ok: true, message: "Pedido removido com sucesso." });
  } catch (err) {
    next(err);
  }
}
