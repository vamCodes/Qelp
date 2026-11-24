import { Router } from "express";
import {
  login,
  register,
  me
} from "../controllers/authController.js";
import {authenticate} from "../middleware/auth.js";


const authRoutes = Router();

authRoutes.post("/register", register);
authRoutes.post("/login", login);
authRoutes.get("/me", authenticate, me);

export default authRoutes;