import "dotenv/config";
import mongoose, { type Model } from "mongoose";
import { Resource } from "../models/Resource.js";
import { Topic } from "../models/Topic.js";

// Adds sample resources WITHOUT deleting anything. Safe to run more than once:
// a resource that already exists (same url) is left alone.

type AnyModel = Model<any>;

const RESOURCES = [
  { title: "Tips for better sleep", type: "article", url: "https://www.cdc.gov/sleep/about/index.html", summary: "Plain-language guidance on sleep habits and why they matter.", topics: ["sleep", "recovery"] },
  { title: "Physical activity: what the guidelines say", type: "guide", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity", summary: "How much movement adults and children need each week.", topics: ["strength", "beginners"] },
  { title: "Exercise for beginners", type: "guide", url: "https://www.nhs.uk/live-well/exercise/", summary: "Simple ways to start moving and build a routine.", topics: ["beginners", "mobility"] },
  { title: "Winding down after a stressful day", type: "article", url: "https://example.com/wind-down", summary: "Short breathing and stretching routines to calm the evening. (sample)", topics: ["stress", "sleep"] },
  { title: "Gentle mobility routine", type: "video", url: "https://example.com/mobility", summary: "Ten minutes of joint mobility you can do anywhere. (sample)", topics: ["mobility", "recovery"] },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(uri);
  console.log(`Connected to "${mongoose.connection.name}"`);

  const topics = Topic as unknown as AnyModel;
  const resources = Resource as unknown as AnyModel;

  for (const { topics: names, ...resource } of RESOURCES) {
    // look up the topic ids by name, so each resource points at real topics
    const found = await topics.find({ name: { $in: names } }).select("_id").lean();
    await resources.updateOne(
      { url: resource.url },
      { $setOnInsert: { ...resource, topic_ids: found.map((t: { _id: unknown }) => t._id) } },
      { upsert: true }
    );
  }
  console.log(`Resources: ${await resources.countDocuments()}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());