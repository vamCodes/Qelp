import { Router } from "express";
import {
  createDiscussion, createReply, deleteDiscussion, deleteReply,
  getDiscussion, listDiscussions, listReplies, updateDiscussion,
} from "../controllers/discussionController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", listDiscussions);
router.post("/", createDiscussion);
router.get("/:id", getDiscussion);
router.patch("/:id", updateDiscussion);
router.delete("/:id", deleteDiscussion);
router.get("/:id/replies", listReplies);
router.post("/:id/replies", createReply);
router.delete("/:id/replies/:replyId", deleteReply);

export default router;