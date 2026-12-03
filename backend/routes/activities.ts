import { Router } from "express";
import { getActivity, listActivities } from "../controllers/catalogController.js";

const router = Router();

router.get("/", listActivities);
router.get("/:id", getActivity);

export default router;