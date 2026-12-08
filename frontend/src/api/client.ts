// The ONLY place that talks HTTP. Every screen goes through api().
// Set EXPO_PUBLIC_API_URL in frontend/.env (see the notes). Phones cannot use "localhost".
export const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Options = { method?: string; body?: unknown; token?: string | null };

export async function api<T>(path: string, { method = "GET", body, token }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // Server off, wrong IP, or phone and laptop on different Wi-Fi.
    throw new ApiError(0, "Can't reach the server. Check that it is running and the API address is right.");
  }

  const data: unknown = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    // Your errorHandler sends { error: { message } }. We also accept { message } or { error: "text" }.
    const shape = (data ?? {}) as { message?: unknown; error?: unknown };
    const inner = (shape.error ?? {}) as { message?: unknown };
    const text =
      typeof inner.message === "string"
        ? inner.message
        : typeof shape.message === "string"
          ? shape.message
          : typeof shape.error === "string"
            ? shape.error
            : null;
    throw new ApiError(res.status, text ?? `Request failed (${res.status})`);
  }
  return data as T;
}
