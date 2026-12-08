import { api } from "./client";
import type { DiscussionFull, DiscussionSummary, ReplyItem, Topic } from "./types";

export const fetchTopics = (token: string) => api<{ topics: Topic[] }>("/api/community/topics", { token });

export const fetchDiscussions = (token: string, topicId?: string) =>
  api<{ discussions: DiscussionSummary[] }>(
    `/api/community/discussions${topicId ? `?topic=${encodeURIComponent(topicId)}` : ""}`,
    { token }
  );

export const fetchDiscussion = (token: string, id: string) =>
  api<{ discussion: DiscussionFull; replies: ReplyItem[] }>(`/api/community/discussions/${id}`, { token });

export const postDiscussion = (token: string, body: { topic_id: string; title: string; body: string }) =>
  api<{ discussion: { _id: string } }>("/api/community/discussions", { method: "POST", token, body });

export const postReply = (token: string, id: string, body: string) =>
  api<{ reply: { _id: string } }>(`/api/community/discussions/${id}/replies`, { method: "POST", token, body: { body } });

export const removeDiscussion = (token: string, id: string) =>
  api<null>(`/api/community/discussions/${id}`, { method: "DELETE", token });
