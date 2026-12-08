import { api } from "./client";
import type { Activity } from "./types";

export function getActivities(category?: string) {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return api<{ activities: Activity[] }>(`/api/activities${query}`);
}
