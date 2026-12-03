import { Router } from "express";
import { listUsers, updateAddress, updateProfile } from "../controllers/userController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(authenticate);
router.get("/", authorize("ADMIN"), listUsers);
router.put("/profile", updateProfile);
router.put("/address", updateAddress);

export default router;
