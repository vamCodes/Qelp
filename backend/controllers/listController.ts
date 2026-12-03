import { Types } from "mongoose";
import { Activity } from "../models/Activity.js";
import { ActivityList } from "../models/ActivityList.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { currentUser } from "../utils/currentUser.js";
import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/ids.js";

// Finds a list only if it belongs to this user. Otherwise: 404.
async function findOwnedList(listId: Types.ObjectId, userId: string) {
    // lists are created by users
    // this one gives created by the user and if not found or owned doesnt reurn any lists
  const list = await ActivityList.findOne({ _id: listId, user_id: userId });
  if (!list) {
    throw new HttpError(404, "List not found");
  }
  return list;
}

// GET /api/lists  -> my lists
export const myLists = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const lists = await ActivityList.find({ user_id: user.id }).sort({ created_at: -1 }).lean();
  return res.json({ lists });
});

// POST /api/lists
export const createList = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  // the user is a role and id
  const { list_name, description, visibility } = req.body ?? {};

  if (typeof list_name !== "string" || list_name.trim() === "") {
    throw new HttpError(400, "list_name is required");
  }

  const list = await ActivityList.create({
    user_id: user.id, // the owner always comes from the token, never from the body
    list_name,
    description,
    visibility,
  });
  return res.status(201).json({ list });
});

// GET /api/lists/:id  -> owner, or anyone logged in if the list is public
export const getList = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const listId = parseId(req.params.id, "list id");

  const list = await ActivityList.findById(listId).populate("items.activity_id").lean();
  if (!list || (list.visibility !== "public" && String(list.user_id) !== user.id)) {
    throw new HttpError(404, "List not found");
  }
  return res.json({ list });
});

// PATCH /api/lists/:id  -> owner only
export const updateList = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const list = await findOwnedList(parseId(req.params.id, "list id"), user.id);
  const { list_name, description, visibility } = req.body ?? {};

  if (list_name !== undefined) {
    if (typeof list_name !== "string" || list_name.trim() === "") {
      throw new HttpError(400, "list_name must be a non-empty string");
    }
    list.list_name = list_name;
  }
  if (description !== undefined) {
    if (typeof description !== "string") {
      throw new HttpError(400, "description must be a string");
    }
    list.description = description;
  }
  if (visibility !== undefined) {
    list.visibility = visibility; // the schema's enum rejects bad values when saving
  }

  await list.save();
  return res.json({ list });
});

// DELETE /api/lists/:id  -> owner only
export const deleteList = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const list = await findOwnedList(parseId(req.params.id, "list id"), user.id);
  await list.deleteOne();
  return res.status(204).send();
});

// POST /api/lists/:id/items  body: { activity_id, notes? }
export const addItem = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const list = await findOwnedList(parseId(req.params.id, "list id"), user.id);
    // you add activities to lists.
    
  const { activity_id, notes } = req.body ?? {};
  const activityId = parseId(activity_id, "activity_id");
  if (notes !== undefined && typeof notes !== "string") {
    throw new HttpError(400, "notes must be a string");
  }

  // Reference check: MongoDB does not verify foreign keys, so we do.
  if (!(await Activity.exists({ _id: activityId }))) {
    throw new HttpError(404, "Activity not found");
  }
  if (list.items.some((item) => String(item.activity_id) === String(activityId))) {
    throw new HttpError(409, "Activity is already in this list");
  }

  const nextPosition = list.items.reduce((max, item) => Math.max(max, item.position), -1) + 1;
  const item: { activity_id: Types.ObjectId; position: number; notes?: string } = {
    activity_id: activityId,
    position: nextPosition,
  };
  if (typeof notes === "string") {
    item.notes = notes;
  }

  list.items.push(item);
  await list.save();
  return res.status(201).json({ list });
});

// DELETE /api/lists/:id/items/:activityId
export const removeItem = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const list = await findOwnedList(parseId(req.params.id, "list id"), user.id);
  const activityId = parseId(req.params.activityId, "activity id");

  if (!list.items.some((item) => String(item.activity_id) === String(activityId))) {
    throw new HttpError(404, "Activity is not in this list");
  }

  list.items.pull({ activity_id: activityId });
  await list.save();
  return res.json({ list });
});