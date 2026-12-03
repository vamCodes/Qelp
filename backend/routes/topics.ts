import { Router } from "express";
import { listTopics } from "../controllers/catalogController.js";

const router = Router();

router.get("/", listTopics);

export default router;