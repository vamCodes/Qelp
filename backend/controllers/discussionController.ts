import { Types } from "mongoose";
import { Discussion } from "../models/Discussion.js";
import { Reply } from "../models/Reply.js";
import { Topic } from "../models/Topic.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { currentUser } from "../utils/currentUser.js";
import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/ids.js";


const STAFF = ["moderator", "admin"];
const STATUSES = ["open", "closed", "hidden"];

const isStaff = (role: string) => STAFF.includes(role);

// Loads a discussion. Hidden ones are invisible to everyone except staff.
// the staff / moderator deals with discussions
async function loadDiscussion(id: Types.ObjectId, role: string) {
  const d = await Discussion.findById(id);
  if (!d || (d.status === "hidden" && !isStaff(role))) {
    throw new HttpError(404, "Discussion not found");
  }
  return d;
}

// GET /api/discussions?topic=<topic id>&limit=
export const listDiscussions = asyncHandler(async (req, res) => {
  currentUser(req);
  const { topic, limit } = req.query;
  const filter: Record<string, any> = { status: { $ne: "hidden" } };
  if (topic !== undefined) filter.topic_id = parseId(topic, "topic");

  let max = 50;
  if (limit !== undefined) {
    max = Number(limit);
    if (!Number.isInteger(max) || max < 1 || max > 100) {
      throw new HttpError(400, "limit must be a whole number from 1 to 100");
    }
  }

  // Uses the { topic_id, created_at: -1 } index.
  const discussions = await Discussion.find(filter)
    .sort({ created_at: -1 })
    .limit(max)
    .populate("author_id", "username")
    .lean();
  return res.json({ discussions });
});

// creating a discussion is not allowed for everyone, only registered users can create discussions. The user must provide a topic_id, title, and body. The topic_id must reference an existing topic. The title and body must be non-empty strings. The discussion is created with the current user's id as the author_id, the provided topic_id, title, and body, and the status defaults to "open".
// POST /api/discussions  body: { topic_id, title, body }
export const createDiscussion = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const { topic_id, title, body } = req.body ?? {};

  const topicId = parseId(topic_id, "topic_id");
  if (typeof title !== "string" || title.trim() === "") throw new HttpError(400, "title is required");
  if (typeof body !== "string" || body.trim() === "") throw new HttpError(400, "body is required");
  if (!(await Topic.exists({ _id: topicId }))) throw new HttpError(404, "Topic not found"); // reference check

  const discussion = await Discussion.create({ author_id: user.id, topic_id: topicId, title, body });
  return res.status(201).json({ discussion });
});
// GET /api/discussions/:id
export const getDiscussion = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const d = await loadDiscussion(parseId(req.params.id, "discussion id"), user.role);
  await d.populate([
    { path: "author_id", select: "username" },
    { path: "topic_id", select: "name" },
  ]);
  const reply_count = await Reply.countDocuments({ discussion_id: d._id });
  return res.json({ discussion: d, reply_count });
});


// PATCH /api/discussions/:id  -> title/body: author only. status: staff only.
export const updateDiscussion = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const d = await loadDiscussion(parseId(req.params.id, "discussion id"), user.role);
  const { title, body, status } = req.body ?? {};

  if ((title !== undefined || body !== undefined) && String(d.author_id) !== user.id) {
    throw new HttpError(403, "You can only edit your own discussion");
  }
  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") throw new HttpError(400, "title must be a non-empty string");
    d.title = title;
  }
  if (body !== undefined) {
    if (typeof body !== "string" || body.trim() === "") throw new HttpError(400, "body must be a non-empty string");
    d.body = body;
  }
  if (status !== undefined) {
    if (!isStaff(user.role)) throw new HttpError(403, "Only moderators can change the status");
    if (typeof status !== "string" || !STATUSES.includes(status)) throw new HttpError(400, "invalid status");
    d.status = status as typeof d.status;
  }

  d.updated_at = new Date();
  await d.save();
  return res.json({ discussion: d });
});

// DELETE /api/discussions/:id  -> author or staff. Also deletes its replies.
export const deleteDiscussion = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const d = await loadDiscussion(parseId(req.params.id, "discussion id"), user.role);
  if (String(d.author_id) !== user.id && !isStaff(user.role)) {
    throw new HttpError(403, "You can only delete your own discussion");
  }
  await Reply.deleteMany({ discussion_id: d._id }); // MongoDB has no cascade, so we do it
  await d.deleteOne();
  return res.status(204).send();
});

// GET /api/discussions/:id/replies
// finding the replies lets go
export const listReplies = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const d = await loadDiscussion(parseId(req.params.id, "discussion id"), user.role);
  const replies = await Reply.find({ discussion_id: d._id }).sort({ reply_no: 1 }).populate("author_id", "username").lean();
  return res.json({ replies });
});


// this creates a reply to a discussion.
// POST /api/discussions/:id/replies  body: { body }
export const createReply = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const d = await loadDiscussion(parseId(req.params.id, "discussion id"), user.role);
  if (d.status !== "open") throw new HttpError(409, "This discussion is closed");

  const { body } = req.body ?? {};
  if (typeof body !== "string" || body.trim() === "") throw new HttpError(400, "body is required");

  const reply = await Reply.create({ discussion_id: d._id, author_id: user.id, body }); // reply_no assigned by the model
  return res.status(201).json({ reply });
});

// DELETE /api/discussions/:id/replies/:replyId  -> author or staff
export const deleteReply = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const d = await loadDiscussion(parseId(req.params.id, "discussion id"), user.role);
  const reply = await Reply.findOne({ _id: parseId(req.params.replyId, "reply id"), discussion_id: d._id });
  if (!reply) throw new HttpError(404, "Reply not found");
  if (String(reply.author_id) !== user.id && !isStaff(user.role)) {
    throw new HttpError(403, "You can only delete your own reply");
  }
  await reply.deleteOne();
  return res.status(204).send();
});