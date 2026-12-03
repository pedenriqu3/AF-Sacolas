import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    order: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    feedback: {
      findMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("../src/db.js", () => ({
  prisma: mockPrisma,
}));

import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";

const app = createApp();

function makeToken(payload: {
  userId: number;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
}) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: "1h" });
}

describe("AF Sacolas API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/health returns service status", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, message: "Backend AF Sacolas online!" });
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/api/unknown-route");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ ok: false, error: "Rota não encontrada." });
  });

  describe("Authentication & Authorization", () => {
    it("POST /api/auth/register creates a CUSTOMER user and returns JWT", async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce(null);
      mockPrisma.user.create.mockResolvedValueOnce({
        id: 1,
        name: "Maria Silva",
        email: "maria@example.com",
        role: "CUSTOMER",
        phone: "11999999999",
        zipCode: null,
        street: null,
        number: null,
        complement: null,
        neighborhood: null,
        city: null,
        state: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Maria Silva",
        email: "Maria@Example.com",
        phone: "11999999999",
        password: "secret123",
      });

      expect(res.status).toBe(201);
      expect(res.body.ok).toBe(true);
      expect(res.body.token).toBeTypeOf("string");
      expect(res.body.user.role).toBe("CUSTOMER");
      expect(mockPrisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: "maria@example.com",
            role: "CUSTOMER",
          }),
        })
      );
    });

    it("POST /api/auth/login validates password and returns token", async () => {
      const passwordHash = await bcrypt.hash("secret123", 10);
      mockPrisma.user.findUnique
        .mockResolvedValueOnce({
          id: 1,
          name: "Maria Silva",
          email: "maria@example.com",
          role: "CUSTOMER",
          passwordHash,
        })
        .mockResolvedValueOnce({
          id: 1,
          name: "Maria Silva",
          email: "maria@example.com",
          role: "CUSTOMER",
        });

      const res = await request(app).post("/api/auth/login").send({
        email: "maria@example.com",
        password: "secret123",
      });

      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.token).toBeTypeOf("string");
    });

    it("GET /api/auth/me returns 401 when token is missing or invalid", async () => {
      const missing = await request(app).get("/api/auth/me");
      expect(missing.status).toBe(401);

      const invalid = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token");
      expect(invalid.status).toBe(401);
      expect(invalid.body.ok).toBe(false);
    });

    it("GET /api/user enforces ADMIN role (403 for CUSTOMER, 200 for ADMIN)", async () => {
      const customerToken = makeToken({
        userId: 1,
        email: "c@example.com",
        name: "Cliente",
        role: "CUSTOMER",
      });
      const adminToken = makeToken({
        userId: 99,
        email: "admin@example.com",
        name: "Admin",
        role: "ADMIN",
      });

      const denied = await request(app)
        .get("/api/user")
        .set("Authorization", `Bearer ${customerToken}`);
      expect(denied.status).toBe(403);

      mockPrisma.user.findMany.mockResolvedValueOnce([]);
      const allowed = await request(app)
        .get("/api/user")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(allowed.status).toBe(200);
      expect(allowed.body.ok).toBe(true);
    });
  });

  describe("Orders CRUD & Server-side Pricing", () => {
    it("POST /api/orders computes authoritative total on server and uses user address fallback", async () => {
      const token = makeToken({
        userId: 7,
        email: "cliente@example.com",
        name: "Cliente",
        role: "CUSTOMER",
      });

      mockPrisma.user.findUnique.mockResolvedValueOnce({
        street: "Rua das Flores",
        number: "120",
        complement: "Loja 2",
        neighborhood: "Centro",
        city: "São Paulo",
        state: "SP",
        zipCode: "01000-000",
      });

      mockPrisma.order.create.mockImplementationOnce(async ({ data }) => ({
        id: 42,
        ...data,
        createdAt: new Date(),
      }));

      const res = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${token}`)
        .send({
          bagType: "sacola-de-papel",
          bagColors: ["Branco"],
          logoColors: ["Preto"],
          handleType: "Gorgurão",
          handleColor: "Preto",
          size: "11,5x9,5x4",
          quantity: 50,
          logoFront: true,
          logoBack: true,
          totalAmount: 1, // Tentativa de adulterar valor no cliente deve ser ignorada
        });

      expect(res.status).toBe(201);
      expect(res.body.ok).toBe(true);
      expect(res.body.order.totalAmount).toBe(125); // 50*1.5 + 50*0.5 + 50*0.5
      expect(res.body.order.shippingAddr).toContain("Rua das Flores");
    });

    it("PATCH /api/orders/:id/status is restricted to ADMIN", async () => {
      const customerToken = makeToken({
        userId: 1,
        email: "c@example.com",
        name: "Cliente",
        role: "CUSTOMER",
      });
      const adminToken = makeToken({
        userId: 99,
        email: "admin@example.com",
        name: "Admin",
        role: "ADMIN",
      });

      const forbidden = await request(app)
        .patch("/api/orders/10/status")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({ status: "Em produção" });
      expect(forbidden.status).toBe(403);

      mockPrisma.order.findUnique.mockResolvedValueOnce({ id: 10, status: "Pendente" });
      mockPrisma.order.update.mockResolvedValueOnce({ id: 10, status: "Em produção" });

      const allowed = await request(app)
        .patch("/api/orders/10/status")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ status: "Em produção" });
      expect(allowed.status).toBe(200);
      expect(allowed.body.order.status).toBe("Em produção");
    });

    it("DELETE /api/orders/:id prevents deleting another customer's order", async () => {
      const token = makeToken({
        userId: 2,
        email: "outro@example.com",
        name: "Outro",
        role: "CUSTOMER",
      });

      mockPrisma.order.findUnique.mockResolvedValueOnce({
        id: 10,
        userId: 1,
        status: "Pendente",
      });

      const res = await request(app)
        .delete("/api/orders/10")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(403);
    });
  });

  describe("Feedbacks", () => {
    it("GET /api/feedbacks lists feedbacks publicly", async () => {
      mockPrisma.feedback.findMany.mockResolvedValueOnce([
        {
          id: 1,
          userId: 5,
          rating: 5,
          message: "Excelente qualidade!",
          createdAt: new Date("2026-01-01T00:00:00Z"),
          user: { name: "Ana" },
        },
      ]);

      const res = await request(app).get("/api/feedbacks");

      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.feedbacks).toHaveLength(1);
      expect(res.body.feedbacks[0].name).toBe("Ana");
    });

    it("POST /api/feedbacks requires authentication", async () => {
      const res = await request(app)
        .post("/api/feedbacks")
        .send({ rating: 5, message: "Muito bom" });

      expect(res.status).toBe(401);
    });
  });
});
