import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  createDiscussion, createReply, deleteDiscussion, getDiscussion, listDiscussions, listTopics,
} from "../controllers/communityController.js";

const router = Router();
router.use(authenticate);
router.get("/topics", listTopics);
router.get("/discussions", listDiscussions);
router.post("/discussions", createDiscussion);
router.get("/discussions/:id", getDiscussion);
router.delete("/discussions/:id", deleteDiscussion);
router.post("/discussions/:id/replies", createReply);

export default router;
