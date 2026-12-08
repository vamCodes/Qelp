import { api } from "./client";

export type User = { username: string; email: string; role: string };
type AuthResponse = { token: string; user: User };

export type RegisterInput = {
  username: string;
  email: string;
  password: string;
  fitness_level: string;
};

export function login(email: string, password: string) {
  return api<AuthResponse>("/api/auth/login", { method: "POST", body: { email, password } });
}

// Your backend wants the profile fields inside a "profile" object.
// If register still returns 400 and names a missing field, add it inside profile below
// (and collect it on RegisterScreen). This is the ONLY place the register body is built.
export function register(input: RegisterInput) {
  return api<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: {
      username: input.username,
      email: input.email,
      password: input.password,
      profile: { fitness_level: input.fitness_level },
    },
  });
}

export function me(token: string) {
  return api<{ user: User }>("/api/auth/me", { token });
}
