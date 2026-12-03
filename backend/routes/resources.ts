import { Router } from "express";
import { getResource, listResources } from "../controllers/resourceController.js";

const router = Router();
router.get("/", listResources);
router.get("/:id", getResource);

export default router;