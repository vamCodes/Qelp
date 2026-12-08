import { Router } from "express";
import { listArticles, listArticleTopics } from "../controllers/articlesController.js";

const router = Router();
router.get("/topics", listArticleTopics); // before "/" patterns that could shadow it
router.get("/", listArticles);

export default router;
