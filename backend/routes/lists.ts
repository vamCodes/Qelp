import { Router } from "express";
import {
  addItem,
  createList,
  deleteList,
  getList,
  myLists,
  removeItem,
  updateList,
} from "../controllers/listController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate); // every list route requires a logged-in user

router.get("/", myLists);
router.post("/", createList);
router.get("/:id", getList);
router.patch("/:id", updateList);
router.delete("/:id", deleteList);
router.post("/:id/items", addItem);
router.delete("/:id/items/:activityId", removeItem);

export default router;