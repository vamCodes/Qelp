// Shapes of what the backend returns. Keep them in one place.

export type Activity = {
  _id: string;
  name: string;
  category: string;
  difficulty_level: string;
  description: string;
  equipment: string[];
};

export type Visibility = "public" | "private";

// GET /api/lists  (items hold only the activity id)
export type ListSummary = {
  _id: string;
  list_name: string;
  description?: string;
  visibility: Visibility;
  items: { activity_id: string; position: number }[];
};

// GET /api/lists/:id  (items hold the whole activity, filled in by populate)
export type ListFull = {
  _id: string;
  list_name: string;
  description?: string;
  visibility: Visibility;
  items: { activity_id: Activity; position: number; notes?: string }[];
};

export const MOOD_GROUPS = [
  { title: "Uplifted & energized", moods: ["inspired", "joyful", "excited", "confident", "grateful", "hopeful", "playful", "motivated"] },
  { title: "Calm & neutral", moods: ["okay", "calm", "content", "focused", "relaxed", "reflective", "nostalgic"] },
  { title: "Low & heavy", moods: ["sad", "drained", "bored", "lesser", "lonely", "numb", "unmotivated", "melancholic"] },
  { title: "Tense & overwhelmed", moods: ["anxious", "stressed", "overwhelmed", "frustrated", "irritable", "restless"] },
] as const;

export type Mood = (typeof MOOD_GROUPS)[number]["moods"][number];

// activity_id is a plain id in the list, and a whole Activity in the single-entry view.
export type Entry = {
  _id: string;
  entry_no: number;
  entry_date: string;
  mood: Mood;
  content: string;
  is_private: boolean;
  activities: { activity_id: string | Activity; duration_minutes: number }[];
};

// ---- profile ----
export const PRONOUNS = ["she/her", "he/him", "they/them", "she/they", "he/they", "any pronouns"] as const;
export const SEXUALITIES = ["lesbian", "gay", "bisexual", "pansexual", "asexual", "queer", "straight", "questioning"] as const;
export type Sexuality = (typeof SEXUALITIES)[number];

export type Profile = {
  display_name: string | null;
  pronouns: string | null;
  sexuality: Sexuality | null;
  avatar: string;
  ring: string;
};

// ---- community ----
export type Author = { _id: string | null; name: string; pronouns: string | null; avatar: string; ring: string };
export type Topic = { _id: string; name: string; discussion_count?: number };

export type DiscussionSummary = {
  _id: string;
  title: string;
  preview: string;
  status: "open" | "closed" | "hidden";
  topic: { _id: string; name: string } | null;
  author: Author;
  reply_count: number;
  created_at: string;
};

export type DiscussionFull = {
  _id: string;
  title: string;
  body: string;
  status: "open" | "closed" | "hidden";
  topic: { _id: string; name: string } | null;
  author: Author;
  mine: boolean;
  created_at: string;
};

export type ReplyItem = { _id: string; reply_no: number; body: string; author: Author; created_at: string };

// ---- articles ----
export type Article = {
  _id: string;
  title: string;
  type: string;
  url: string;
  summary: string;
  topics: { _id: string; name: string }[];
};
