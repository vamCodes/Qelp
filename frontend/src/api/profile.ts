import { api } from "./client";
import type { Profile } from "./types";

export const fetchProfile = (token: string) => api<{ profile: Profile }>("/api/profile", { token });

// Send only the fields you want to change. null or "" clears display_name, pronouns, sexuality.
export type ProfileChanges = Partial<{
  display_name: string | null;
  pronouns: string | null;
  sexuality: string | null;
  avatar: string;
  ring: string;
}>;

export const patchProfile = (token: string, body: ProfileChanges) =>
  api<{ profile: Profile }>("/api/profile", { method: "PATCH", token, body });
