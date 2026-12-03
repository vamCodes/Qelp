import { Router } from "express";
import {
  createEntry,
  deleteEntry,
  getEntry,
  listEntries,
  updateEntry,
} from "../controllers/journalController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate); // the journal is private, so every route requires login

router.post("/", createEntry);
router.get("/", listEntries);
router.get("/:id", getEntry);
router.patch("/:id", updateEntry);
router.delete("/:id", deleteEntry);

export default router;