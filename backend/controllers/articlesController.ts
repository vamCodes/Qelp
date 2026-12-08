// Read-only library of articles and guides. Public (no login needed), like activities.
import { Resource } from "../models/Resource.js";
import { Topic } from "../models/Topic.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { parseId } from "../utils/ids.js";

const Res: any = Resource;
const Top: any = Topic;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/articles?type=&topic=<id>&q=&limit=
export const listArticles = asyncHandler(async (req, res) => {
  const { type, topic, q } = req.query;
  const filter: Record<string, any> = {};
  if (typeof type === "string" && type) filter.type = type;
  if (topic !== undefined) filter.topic_ids = parseId(topic, "topic");
  if (typeof q === "string" && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [{ title: rx }, { summary: rx }];
  }
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);

  const docs = await Res.find(filter).sort({ _id: -1 }).limit(limit).populate("topic_ids", "name").lean();
  return res.json({
    articles: docs.map((r: any) => ({
      _id: r._id,
      title: r.title,
      type: r.type,
      url: r.url,
      summary: r.summary,
      topics: (r.topic_ids ?? []).map((t: any) => ({ _id: t._id, name: t.name })),
    })),
  });
});

// GET /api/articles/topics   -> only topics that have at least one article (for the filter chips)
export const listArticleTopics = asyncHandler(async (_req, res) => {
  const used = await Res.distinct("topic_ids");
  const topics = await Top.find({ _id: { $in: used } }).sort({ name: 1 }).lean();
  return res.json({ topics: topics.map((t: any) => ({ _id: t._id, name: t.name })) });
});
