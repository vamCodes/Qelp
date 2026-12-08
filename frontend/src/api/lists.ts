import { api } from "./client";
import type { ListFull, ListSummary, Visibility } from "./types";

export const fetchLists = (token: string) => api<{ lists: ListSummary[] }>("/api/lists", { token });

export const fetchList = (token: string, id: string) => api<{ list: ListFull }>(`/api/lists/${id}`, { token });

export const createList = (token: string, body: { list_name: string; visibility: Visibility }) =>
  api<{ list: ListSummary }>("/api/lists", { method: "POST", token, body });

export const updateList = (token: string, id: string, body: { visibility?: Visibility; list_name?: string }) =>
  api<{ list: ListSummary }>(`/api/lists/${id}`, { method: "PATCH", token, body });

export const deleteList = (token: string, id: string) => api<null>(`/api/lists/${id}`, { method: "DELETE", token });

export const addItem = (token: string, listId: string, activityId: string) =>
  api<{ list: ListSummary }>(`/api/lists/${listId}/items`, { method: "POST", token, body: { activity_id: activityId } });

export const removeItem = (token: string, listId: string, activityId: string) =>
  api<{ list: ListSummary }>(`/api/lists/${listId}/items/${activityId}`, { method: "DELETE", token });
