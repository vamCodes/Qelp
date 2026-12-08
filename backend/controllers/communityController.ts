// Community = topics -> discussions -> replies. Reads populate the author so the app can show
// their avatar, name and pronouns without a second request.
import { Discussion } from "../models/Discussion.js";
import { Reply } from "../models/Reply.js";
import { Topic } from "../models/Topic.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { currentUser } from "../utils/currentUser.js";
import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/ids.js";

// The models are used loosely (any) so this file compiles whatever your exact schema typing is.
// Mongoose still validates every write at runtime.
const Disc: any = Discussion;
const Rep: any = Reply;
const Top: any = Topic;

const AUTHOR_FIELDS = "username role profile.display_name profile.pronouns profile.avatar profile.ring";

function author(u: any) {
  if (!u || typeof u !== "object") return { _id: null, name: "Someone", pronouns: null, avatar: "orb", ring: "none" };
  const p = u.profile ?? {};
  return {
    _id: u._id,
    name: p.display_name || u.username,
    pronouns: p.pronouns ?? null,
    avatar: p.avatar ?? "orb",
    ring: p.ring ?? "none",
  };
}

const created = (doc: any) => doc.created_at ?? doc.createdAt ?? doc._id.getTimestamp();
const isStaff = (role: string) => role === "moderator" || role === "admin";

// GET /api/community/topics   -> every topic with how many visible discussions it has
export const listTopics = asyncHandler(async (_req, res) => {
  const topics = await Top.find().sort({ name: 1 }).lean();
  const counts = await Disc.aggregate([
    { $match: { status: { $ne: "hidden" } } },
    { $group: { _id: "$topic_id", n: { $sum: 1 } } },
  ]);
  const byTopic = new Map(counts.map((c: any) => [String(c._id), c.n]));
  return res.json({
    topics: topics.map((t: any) => ({ _id: t._id, name: t.name, discussion_count: byTopic.get(String(t._id)) ?? 0 })),
  });
});

// GET /api/community/discussions?topic=<id>&limit=
export const listDiscussions = asyncHandler(async (req, res) => {
  const filter: Record<string, any> = { status: { $ne: "hidden" } };
  if (req.query.topic !== undefined) filter.topic_id = parseId(req.query.topic, "topic");
  const limit = Math.min(Math.max(Number(req.query.limit) || 30, 1), 100);

  const docs = await Disc.find(filter)
    .sort({ _id: -1 }) // newest first
    .limit(limit)
    .populate("author_id", AUTHOR_FIELDS)
    .populate("topic_id", "name")
    .lean();

  const counts = await Rep.aggregate([
    { $match: { discussion_id: { $in: docs.map((d: any) => d._id) } } },
    { $group: { _id: "$discussion_id", n: { $sum: 1 } } },
  ]);
  const byId = new Map(counts.map((c: any) => [String(c._id), c.n]));

  return res.json({
    discussions: docs.map((d: any) => ({
      _id: d._id,
      title: d.title,
      preview: String(d.body).slice(0, 140),
      status: d.status,
      topic: d.topic_id ? { _id: d.topic_id._id, name: d.topic_id.name } : null,
      author: author(d.author_id),
      reply_count: byId.get(String(d._id)) ?? 0,
      created_at: created(d),
    })),
  });
});

// GET /api/community/discussions/:id   -> the discussion plus all its replies, oldest first
export const getDiscussion = asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const id = parseId(req.params.id, "discussion id");
  const d = await Disc.findById(id).populate("author_id", AUTHOR_FIELDS).populate("topic_id", "name").lean();
  if (!d || (d.status === "hidden" && !isStaff(me.role))) throw new HttpError(404, "Discussion not found");

  const replies = await Rep.find({ discussion_id: id }).sort({ reply_no: 1 }).populate("author_id", AUTHOR_FIELDS).lean();

  return res.json({
    discussion: {
      _id: d._id,
      title: d.title,
      body: d.body,
      status: d.status,
      topic: d.topic_id ? { _id: d.topic_id._id, name: d.topic_id.name } : null,
      author: author(d.author_id),
      mine: String(d.author_id?._id) === me.id,
      created_at: created(d),
    },
    replies: replies.map((r: any) => ({
      _id: r._id,
      reply_no: r.reply_no,
      body: r.body,
      author: author(r.author_id),
      created_at: created(r),
    })),
  });
});

// POST /api/community/discussions   { topic_id, title, body }
export const createDiscussion = asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const { topic_id, title, body } = req.body ?? {};
  const topicId = parseId(topic_id, "topic_id");
  if (typeof title !== "string" || title.trim() === "" || title.length > 200) {
    throw new HttpError(400, "title is required (up to 200 characters)");
  }
  if (typeof body !== "string" || body.trim() === "" || body.length > 10000) {
    throw new HttpError(400, "body is required (up to 10000 characters)");
  }
  // MongoDB does not enforce foreign keys, so we check the topic exists.
  if (!(await Top.exists({ _id: topicId }))) throw new HttpError(404, "Topic not found");

  const discussion = await Disc.create({ author_id: me.id, topic_id: topicId, title: title.trim(), body: body.trim() });
  return res.status(201).json({ discussion: { _id: discussion._id } });
});

// POST /api/community/discussions/:id/replies   { body }
export const createReply = asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const id = parseId(req.params.id, "discussion id");
  const { body } = req.body ?? {};
  if (typeof body !== "string" || body.trim() === "" || body.length > 5000) {
    throw new HttpError(400, "body is required (up to 5000 characters)");
  }
  const d = await Disc.findById(id).select("status").lean();
  if (!d || d.status === "hidden") throw new HttpError(404, "Discussion not found");
  if (d.status === "closed") throw new HttpError(403, "This discussion is closed");

  const reply = await Rep.create({ discussion_id: id, author_id: me.id, body: body.trim() });
  return res.status(201).json({ reply: { _id: reply._id, reply_no: reply.reply_no } });
});

// DELETE /api/community/discussions/:id   (the author, or staff). Replies go with it (no FK cascade in MongoDB).
export const deleteDiscussion = asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const id = parseId(req.params.id, "discussion id");
  const d = await Disc.findById(id);
  if (!d) throw new HttpError(404, "Discussion not found");
  if (String(d.author_id) !== me.id && !isStaff(me.role)) throw new HttpError(403, "You can only delete your own discussions");
  await Rep.deleteMany({ discussion_id: id });
  await d.deleteOne();
  return res.status(204).send();
});
