// Adds real, linked articles and the topics they belong to. Safe to run many times (upserts by url / name).
// Run:  npm run seed:articles
import "dotenv/config";
import mongoose from "mongoose";
import { Resource } from "../models/Resource.js";
import { Topic } from "../models/Topic.js";

const Res: any = Resource;
const Top: any = Topic;

type Seed = { title: string; type: "article" | "guide"; url: string; summary: string; topics: string[] };

// Every link below was found through a web search; summaries are deliberately short and general.
const ARTICLES: Seed[] = [
  {
    title: "Body dysmorphic disorder: symptoms and causes",
    type: "guide",
    url: "https://www.mayoclinic.org/diseases-conditions/body-dysmorphic-disorder/symptoms-causes/syc-20353938",
    summary: "A clinical overview from Mayo Clinic of what body dysmorphic disorder is, common signs, and when to seek help.",
    topics: ["body image", "mental health"],
  },
  {
    title: "Body dysmorphia (NHS)",
    type: "guide",
    url: "https://www.nhs.uk/mental-health/conditions/body-dysmorphia/",
    summary: "The UK National Health Service explains body dysmorphia, how it can affect daily life, and treatment options.",
    topics: ["body image", "mental health"],
  },
  {
    title: "LGBTQ youth and body image (The Advocate)",
    type: "article",
    url: "https://advocate.com/news/trevor-project-lgbtq-youth-body",
    summary: "News coverage connecting Trevor Project research to how LGBTQ young people experience their bodies.",
    topics: ["body image", "queer life"],
  },
  {
    title: "Mental health resources (The Trevor Project)",
    type: "guide",
    url: "https://www.thetrevorproject.org/resources/category/mental-health/",
    summary: "A library of guides on coping, wellness and support for LGBTQ+ young people.",
    topics: ["mental health", "queer life"],
  },
  {
    title: "Coming out resources (Human Rights Campaign)",
    type: "guide",
    url: "https://www.hrc.org/resources/coming-out",
    summary: "Guides and tools for people thinking about coming out, and for the people who support them.",
    topics: ["queer life"],
  },
  {
    title: "Coming out: living authentically as lesbian, gay and bisexual+",
    type: "guide",
    url: "https://hrc.org/resources/coming-out-living-authentically-as-lesbian-gay-and-bisexual",
    summary: "A Human Rights Campaign guide to living openly, at your own pace.",
    topics: ["queer life"],
  },
  {
    title: "Coming out guides (Mental Health America)",
    type: "guide",
    url: "https://mhanational.org/lgbtq/coming-out-guides",
    summary: "Mental Health America's collection of coming-out guides and related support.",
    topics: ["queer life", "mental health"],
  },
  {
    title: "Mapping attacks on LGBTQ rights in U.S. state legislatures in 2026",
    type: "article",
    url: "https://www.aclu.org/legislative-attacks-on-lgbtq-rights-2026",
    summary: "The ACLU tracks bills affecting LGBTQ people across U.S. states this year.",
    topics: ["rights and politics"],
  },
  {
    title: "Where trans advocates are focusing efforts after recent court defeats",
    type: "article",
    url: "https://www.pbs.org/newshour/show/where-trans-advocates-are-focusing-efforts-after-recent-court-defeats",
    summary: "PBS NewsHour looks at the legal and political strategy of trans advocates.",
    topics: ["rights and politics"],
  },
  {
    title: "'Queer gym' empowers LGBTQ+ clients, both physically and mentally",
    type: "article",
    url: "https://www.npr.org/2019/10/15/769023643/queer-gym-empowers-lgbtq-clients-both-physically-and-mentally",
    summary: "NPR visits a gym built to feel safe for LGBTQ+ people.",
    topics: ["queer fitness", "mental health"],
  },
  {
    title: "6 tips for LGBTQIA+ folks to find a gym that feels safe and accepting",
    type: "guide",
    url: "https://livestrong.com/article/13778117-tips-for-finding-lgbtqia-friendly-gym",
    summary: "Practical things to look for when choosing a gym.",
    topics: ["queer fitness"],
  },
  {
    title: "Inclusive gyms on the rise",
    type: "article",
    url: "https://www.healthline.com/health/body/inclusive-gyms-on-the-rise",
    summary: "Healthline on gyms that aim to welcome people of every body, identity and ability.",
    topics: ["queer fitness", "body image"],
  },
  {
    title: "Why LGBTQIA+ friendly fitness spaces matter for mental health",
    type: "article",
    url: "https://www.betterhelp.com/advice/therapy/why-lgbtqia-friendly-fitness-spaces-matter-for-mental-health",
    summary: "On the link between feeling safe where you exercise and wellbeing.",
    topics: ["queer fitness", "mental health"],
  },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI ?? process.env.MONGO_URI ?? "");
  const topicIds = new Map<string, unknown>();
  const names = [...new Set(ARTICLES.flatMap((a) => a.topics))];
  for (const name of names) {
    const t = await Top.findOneAndUpdate({ name }, { $setOnInsert: { name } }, { upsert: true, new: true });
    topicIds.set(name, t._id);
  }
  for (const a of ARTICLES) {
    await Res.findOneAndUpdate(
      { url: a.url },
      { title: a.title, type: a.type, url: a.url, summary: a.summary, topic_ids: a.topics.map((n) => topicIds.get(n)) },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log(`Topics: ${names.length}, articles: ${ARTICLES.length}`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
