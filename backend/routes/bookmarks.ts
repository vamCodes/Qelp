import { Router } from "express";
import { addBookmark, myBookmarks, removeBookmark } from "../controllers/bookmarkController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", myBookmarks);
router.post("/", addBookmark);
router.delete("/:resourceId", removeBookmark);

export default router;