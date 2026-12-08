import { api } from "./client";
import type { Article } from "./types";

export function fetchArticles(topicId?: string, q?: string) {
  const params: string[] = [];
  if (topicId) params.push(`topic=${encodeURIComponent(topicId)}`);
  if (q && q.trim()) params.push(`q=${encodeURIComponent(q.trim())}`);
  return api<{ articles: Article[] }>(`/api/articles${params.length ? `?${params.join("&")}` : ""}`);
}

export const fetchArticleTopics = () => api<{ topics: { _id: string; name: string }[] }>("/api/articles/topics");
