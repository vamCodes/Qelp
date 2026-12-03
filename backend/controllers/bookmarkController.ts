import { Bookmark } from "../models/BookMarks.js";
import { Resource } from "../models/Resource.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { currentUser } from "../utils/currentUser.js";
import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/ids.js";


// GET /api/bookmarks -> my saved resources, newest first
// get my bookmarks 
export const myBookmarks = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const bookmarks = await Bookmark.find({ user_id: user.id }).sort({ saved_at: -1 }).populate("resource_id").lean();
  return res.json({ bookmarks });
});

// POST /api/bookmarks  body: { resource_id }
export const addBookmark = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const resourceId = parseId(req.body?.resource_id, "resource_id");

  if (!(await Resource.exists({ _id: resourceId }))) throw new HttpError(404, "Resource not found");
  if (await Bookmark.exists({ user_id: user.id, resource_id: resourceId })) {
    throw new HttpError(409, "Already bookmarked");
  }
  const bookmark = await Bookmark.create({ user_id: user.id, resource_id: resourceId });
  return res.status(201).json({ bookmark });
});
// DELETE /api/bookmarks/:resourceId
export const removeBookmark = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const result = await Bookmark.deleteOne({ user_id: user.id, resource_id: parseId(req.params.resourceId, "resource id") });
  if (result.deletedCount === 0) throw new HttpError(404, "Bookmark not found");
  return res.status(204).send();
});