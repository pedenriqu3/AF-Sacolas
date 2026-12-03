import { Router } from "express";
import {
  createOrder,
  deleteOrder,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(authenticate);
router.post("/", createOrder);
router.get("/", getUserOrders);
router.get("/:id", getOrderById);
router.patch("/:id/status", authorize("ADMIN"), updateOrderStatus);
router.delete("/:id", deleteOrder);

export default router;
