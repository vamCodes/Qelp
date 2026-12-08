import { api } from "./client";
import type { Entry, Mood } from "./types";

export const fetchEntries = (token: string) => api<{ entries: Entry[] }>("/api/journal", { token });

export const fetchEntry = (token: string, id: string) => api<{ entry: Entry }>(`/api/journal/${id}`, { token });

export type NewEntry = {
  entry_date: string; // "YYYY-MM-DD"
  mood: Mood;
  content: string;
  activities: { activity_id: string; duration_minutes: number }[];
};

export const createEntry = (token: string, body: NewEntry) =>
  api<{ entry: Entry }>("/api/journal", { method: "POST", token, body });

export const deleteEntry = (token: string, id: string) => api<null>(`/api/journal/${id}`, { method: "DELETE", token });
