import { Activity } from "../models/Activity.js";
import { Topic } from "../models/Topic.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

const CATEGORIES= ["strength", "stretching", "yoga", "walking", "cardio", "mobility", "other"];
const LEVELS = ["beginner", "intermediate", "advanced"];

export const listActivities = asyncHandler(async (req, res) => {
  const { category, difficulty, equipment } = req.query;
  const filter: Record<string, any> = {};

  if (category !== undefined) {
    if (typeof category !== "string" || !CATEGORIES.includes(category)) {
      throw new HttpError(400, "invalid category");
    }
    filter.category = category;
  }
  if (difficulty !== undefined) {
    if (typeof difficulty !== "string" || !LEVELS.includes(difficulty)) {
      throw new HttpError(400, "invalid difficulty");
    }
    filter.difficulty_level = difficulty;
  }
  if (equipment !== undefined) {
    if (typeof equipment !== "string") {
      throw new HttpError(400, "invalid equipment");
    }
    filter.equipment = equipment;
  }

  const activities = await Activity.find(filter).sort({ name: 1 }).lean();
  return res.json({ activities });
});
// GET /api/activities/:id
export const getActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id).lean();
  if (!activity) {
    throw new HttpError(404, "Activity not found");
  }
  return res.json({ activity });
});
// GET /api/topics
export const listTopics = asyncHandler(async (_req, res) => {
  const topics = await Topic.find().sort({ name: 1 }).lean();
  return res.json({ topics });
});