// Custom hooks: every screen gets its data from here. Built on TanStack Query, which handles
// loading, errors, caching and refetching for us.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getActivities } from "../api/catalog";
import { createEntry, deleteEntry, fetchEntries, fetchEntry, type NewEntry } from "../api/journal";
import { addItem, createList, deleteList, fetchList, fetchLists, removeItem, updateList } from "../api/lists";
import { fetchArticles, fetchArticleTopics } from "../api/articles";
import { fetchDiscussion, fetchDiscussions, fetchTopics, postDiscussion, postReply, removeDiscussion } from "../api/community";
import { fetchProfile, patchProfile, type ProfileChanges } from "../api/profile";
import type { Visibility } from "../api/types";
import { useAuth } from "../auth/AuthContext";

function useToken() {
  const { token } = useAuth();
  return token ?? "";
}

// ---- catalog (public) ----
export const useActivities = (category?: string) =>
  useQuery({ queryKey: ["activities", category ?? "all"], queryFn: () => getActivities(category) });

// ---- lists ----
export function useLists() {
  const token = useToken();
  return useQuery({ queryKey: ["lists"], queryFn: () => fetchLists(token) });
}

export function useList(id: string) {
  const token = useToken();
  return useQuery({ queryKey: ["lists", id], queryFn: () => fetchList(token, id) });
}

export function useCreateList() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { list_name: string; visibility: Visibility }) => createList(token, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lists"] }),
  });
}

export function useUpdateList(id: string) {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { visibility?: Visibility; list_name?: string }) => updateList(token, id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lists"] }),
  });
}

export function useDeleteList() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteList(token, id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: ["lists", id] }); // the list is gone, so don't refetch it
      return qc.invalidateQueries({ queryKey: ["lists"], exact: true });
    },
  });
}

export function useAddItem() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { listId: string; activityId: string }) => addItem(token, v.listId, v.activityId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lists"] }),
  });
}

export function useRemoveItem() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { listId: string; activityId: string }) => removeItem(token, v.listId, v.activityId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lists"] }),
  });
}

// ---- journal ----
export function useEntries() {
  const token = useToken();
  return useQuery({ queryKey: ["journal"], queryFn: () => fetchEntries(token) });
}

export function useEntry(id: string) {
  const token = useToken();
  return useQuery({ queryKey: ["journal", id], queryFn: () => fetchEntry(token, id) });
}

export function useCreateEntry() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: NewEntry) => createEntry(token, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal"] }),
  });
}

export function useDeleteEntry() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEntry(token, id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: ["journal", id] });
      return qc.invalidateQueries({ queryKey: ["journal"], exact: true });
    },
  });
}

// ---- profile ----

export function useProfile() {
  const token = useToken();
  const { user } = useAuth();
  // Keyed by user so that a different person logging in never sees the previous avatar.
  return useQuery({ queryKey: ["profile", user?.email ?? ""], queryFn: () => fetchProfile(token), enabled: !!token });
}

export function useUpdateProfile() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileChanges) => patchProfile(token, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

// ---- community ----
export function useTopics() {
  const token = useToken();
  return useQuery({ queryKey: ["topics"], queryFn: () => fetchTopics(token) });
}

export function useDiscussions(topicId?: string) {
  const token = useToken();
  return useQuery({ queryKey: ["discussions", topicId ?? "all"], queryFn: () => fetchDiscussions(token, topicId) });
}

export function useDiscussion(id: string) {
  const token = useToken();
  return useQuery({ queryKey: ["discussion", id], queryFn: () => fetchDiscussion(token, id) });
}

export function useCreateDiscussion() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { topic_id: string; title: string; body: string }) => postDiscussion(token, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["discussions"] });
      qc.invalidateQueries({ queryKey: ["topics"] });
    },
  });
}

export function useCreateReply(id: string) {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => postReply(token, id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["discussion", id] });
      qc.invalidateQueries({ queryKey: ["discussions"] }); // reply counts on the list
    },
  });
}

export function useDeleteDiscussion() {
  const token = useToken();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeDiscussion(token, id),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: ["discussion", id] });
      qc.invalidateQueries({ queryKey: ["discussions"] });
      qc.invalidateQueries({ queryKey: ["topics"] });
    },
  });
}

// ---- articles (public) ----
export const useArticles = (topicId?: string, q?: string) =>
  useQuery({ queryKey: ["articles", topicId ?? "all", q ?? ""], queryFn: () => fetchArticles(topicId, q) });

export const useArticleTopics = () => useQuery({ queryKey: ["articleTopics"], queryFn: fetchArticleTopics });
