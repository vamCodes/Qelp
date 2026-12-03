import { Resource } from "../models/Resource.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/ids.js";

const TYPES = ["article", "video", "guide", "podcast", "other"];

// GET /api/resources?topic=&activity=&type=&q=
export const listResources = asyncHandler(async (req, res) => {
  const { topic, activity, type, q } = req.query;
  const filter: Record<string, any> = {};

  if (topic !== undefined) filter.topic_ids = parseId(topic, "topic"); // matches if the array contains it
  if (activity !== undefined) filter.activity_ids = parseId(activity, "activity");
  if (type !== undefined) {
    if (typeof type !== "string" || !TYPES.includes(type)) throw new HttpError(400, "invalid type");
    filter.type = type;
  }
  if (q !== undefined) {
    if (typeof q !== "string" || q.trim() === "") throw new HttpError(400, "q must be a non-empty string");
    filter.$text = { $search: q }; // uses the text index on title + summary
  }

  const resources =
    q === undefined
      ? await Resource.find(filter).sort({ created_at: -1 }).limit(50).lean()
      : await Resource.find(filter, { score: { $meta: "textScore" } })
          .sort({ score: { $meta: "textScore" } }) // best match first
          .limit(50)
          .lean();
  return res.json({ resources });
});

// GET /api/resources/:id
export const getResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(parseId(req.params.id, "resource id"))
    .populate("topic_ids", "name")
    .lean();
  if (!resource) throw new HttpError(404, "Resource not found");
  return res.json({ resource });
});