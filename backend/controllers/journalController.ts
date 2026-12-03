import { Types } from "mongoose";
import { Activity } from "../models/Activity.js";
import { JournalEntry, MOODS, type Mood } from "../models/JournalEntry.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { currentUser } from "../utils/currentUser.js";
import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/ids.js";

function isMood(value: unknown): value is Mood {
  return typeof value === "string" && (MOODS as readonly string[]).includes(value);
}

// this function is a date parser that takes a string and returns a date object
function parseDate(value: unknown, label: string): Date {
  const date = typeof value === "string" ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    throw new HttpError(400, `${label} must be a valid date`);
  }
  return date;
}

// Validates the activities array and checks that every activity exists.
async function parseActivities(value: unknown) {
  if (!Array.isArray(value)) {
    throw new HttpError(400, "activities must be an array");
  }
  const parsed: { activity_id: Types.ObjectId; duration_minutes: number }[] = [];
  for (const raw of value) {
    const minutes = raw?.duration_minutes;
    if (typeof minutes !== "number" || minutes < 1 || minutes > 1440) {
      throw new HttpError(400, "duration_minutes must be a number from 1 to 1440");
    }
    parsed.push({ activity_id: parseId(raw?.activity_id, "activity_id"), duration_minutes: minutes });
  }

  const unique = new Set(parsed.map((a) => String(a.activity_id)));
  if (unique.size !== parsed.length) {
    throw new HttpError(400, "An activity can only be logged once per entry");
  }
  // Reference check: MongoDB does not verify foreign keys, so we do.
  const found = await Activity.countDocuments({ _id: { $in: parsed.map((a) => a.activity_id) } });
  if (found !== unique.size) {
    throw new HttpError(404, "One or more activities were not found");
  }
  return parsed;
}
// parse is an array of activties actually.
// Finds an entry only if it belongs to this user. Otherwise: 404.
async function findOwnedEntry(entryId: Types.ObjectId, userId: string) {
  const entry = await JournalEntry.findOne({ _id: entryId, user_id: userId });
  if (!entry) {
    throw new HttpError(404, "Journal entry not found");
  }
  return entry;
}

// creating the journal entry
export const createEntry = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const { entry_date, mood, content, is_private, activities } = req.body ?? {};
if (!isMood(mood)) {
  throw new HttpError(400, `mood must be one of: ${MOODS.join(", ")}`);
}
  const date = parseDate(entry_date, "entry_date");
  if (typeof mood !== "string" || !MOODS.includes(mood)) {
    throw new HttpError(400, `mood must be one of: ${MOODS.join(", ")}`);
  }
  if (typeof content !== "string" || content.trim() === "") {
    throw new HttpError(400, "content is required");
  }
  if (is_private !== undefined && typeof is_private !== "boolean") {
    throw new HttpError(400, "is_private must be true or false");
  }
const entry = await JournalEntry.create({
    user_id: user.id, // the owner always comes from the token
    entry_date: date,
    mood,
    content,
    is_private,
    activities: activities === undefined ? [] : await parseActivities(activities),
  });
  return res.status(201).json({ entry });
});

// GET /api/journal?from=&to=&limit=
// this one gets all the journal entries  for the current user, optionally filtered by date range and limited in number. 
// the limit is capped at 100, and defaults to 50. 
export const listEntries = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const { from, to, limit } = req.query;
  const filter: Record<string, any> = { user_id: user.id };

  if (from !== undefined || to !== undefined) {
    filter.entry_date = {};
    if (from !== undefined) filter.entry_date.$gte = parseDate(from, "from");
    if (to !== undefined) filter.entry_date.$lte = parseDate(to, "to");
  }

  let max = 50;
  if (limit !== undefined) {
    max = Number(limit);
    if (!Number.isInteger(max) || max < 1 || max > 100) {
      throw new HttpError(400, "limit must be a whole number from 1 to 100");
    }
  }

  // Uses the { user_id, entry_date: -1 } index.
  const entries = await JournalEntry.find(filter).sort({ entry_date: -1, entry_no: -1 }).limit(max).lean();
  return res.json({ entries });
});
// GET /api/journal/:id
export const getEntry = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const entryId = parseId(req.params.id, "entry id");

  const entry = await JournalEntry.findOne({ _id: entryId, user_id: user.id })
    .populate("activities.activity_id")
    .lean();
  if (!entry) {
    throw new HttpError(404, "Journal entry not found");
  }
  return res.json({ entry });
});

/// PATCH /api/journal/:id
// the patches are done in place, and the updated_at field is set to the current time. The entry_no is never changed, and the user_id is never changed
export const updateEntry = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const entry = await findOwnedEntry(parseId(req.params.id, "entry id"), user.id);
  const { entry_date, mood, content, is_private, activities } = req.body ?? {};

  if (entry_date !== undefined) {
    entry.entry_date = parseDate(entry_date, "entry_date");
  }
  if (mood !== undefined) {
   if (!isMood(mood)) {
  throw new HttpError(400, `mood must be one of: ${MOODS.join(", ")}`);
}
    entry.mood = mood as (typeof entry)["mood"];
  }
  if (content !== undefined) {
    if (typeof content !== "string" || content.trim() === "") {
      throw new HttpError(400, "content must be a non-empty string");
    }
    entry.content = content;
  }
  if (is_private !== undefined) {
    if (typeof is_private !== "boolean") {
      throw new HttpError(400, "is_private must be true or false");
    }
    entry.is_private = is_private;
  }
  if (activities !== undefined) {
    entry.set("activities", await parseActivities(activities)); // replaces the whole array
  }

  entry.updated_at = new Date();
  await entry.save();
  return res.json({ entry });
});

// DELETE /api/journal/:id
export const deleteEntry = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const entry = await findOwnedEntry(parseId(req.params.id, "entry id"), user.id);
  await entry.deleteOne();
  return res.status(204).send();
});