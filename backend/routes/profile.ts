import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { getProfile, updateProfile } from "../controllers/profileController.js";

const router = Router();
router.use(authenticate);
router.get("/", getProfile);
router.patch("/", updateProfile);

export default router;
