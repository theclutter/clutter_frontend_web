/**
 * Browser API client. Every call goes to this site's own `/api/tc/*` proxy, which attaches the
 * session from HttpOnly cookies. Expired access tokens are refreshed once, transparently.
 */
import type { ListMeta } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
    public retryAfter?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type Query = Record<string, string | number | boolean | undefined | null>;
type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

const CLIENT_HEADER = { "X-TC-Client": "web" } as const;
const OFFLINE = "You're not connected to the internet. Please check your connection and try again.";

export function buildQuery(query?: Query) {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  const text = params.toString();
  return text ? `?${text}` : "";
}

let refreshInFlight: Promise<boolean> | null = null;
async function refreshOnce(): Promise<boolean> {
  const run = async () => (await fetch("/api/session/refresh", { method: "POST", headers: CLIENT_HEADER, credentials: "same-origin" })).ok;
  // Serialise across tabs: two refreshes with the same token would revoke the session.
  if (typeof navigator !== "undefined" && navigator.locks) return navigator.locks.request("theclutter-web-refresh", run);
  return run();
}
export function refreshSession() {
  refreshInFlight ??= refreshOnce().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function send(path: string, method: Method, query: Query | undefined, body: unknown, retried = false): Promise<{ data: unknown; meta?: ListMeta }> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api/tc${path}${buildQuery(query)}`, {
      method,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...(method !== "GET" ? CLIENT_HEADER : {}), ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}) },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", OFFLINE);
  }
  const payload = (await response.json().catch(() => null)) as { success?: boolean; data?: unknown; meta?: ListMeta; error?: { code: string; message: string; details?: unknown } | null } | null;
  if (response.ok && payload?.success) return { data: payload.data, meta: payload.meta };
  const code = payload?.error?.code ?? "UNKNOWN_ERROR";
  if (response.status === 401 && !retried && code === "INVALID_TOKEN") {
    if (await refreshSession()) return send(path, method, query, body, true);
  }
  // A cookie-less 401 on an account route: try a refresh once (the access cookie lasts 15 minutes).
  if (response.status === 401 && !retried && code === "UNAUTHENTICATED") {
    if (await refreshSession()) return send(path, method, query, body, true);
  }
  throw new ApiError(response.status, code, payload?.error?.message ?? "Something went wrong. Please try again.", payload?.error?.details, Number(response.headers.get("retry-after")) || undefined);
}

export const apiGet = async <T>(path: string, query?: Query) => (await send(path, "GET", query, undefined)).data as T;

export async function apiList<T>(path: string, query?: Query) {
  const result = await send(path, "GET", query, undefined);
  const items = (result.data ?? []) as T[];
  return { items, meta: result.meta ?? { page: 1, limit: items.length, total: items.length, totalPages: 1 } };
}

export const apiSend = async <T>(method: "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown) => (await send(path, method, undefined, body)).data as T;

export async function sessionRequest<T>(path: "/api/session/login" | "/api/session/register" | "/api/session/logout", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { method: "POST", credentials: "same-origin", headers: { ...CLIENT_HEADER, "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", OFFLINE);
  }
  const payload = (await response.json().catch(() => null)) as { success?: boolean; data?: T; error?: { code: string; message: string; details?: unknown } } | null;
  if (response.ok && payload?.success) return payload.data as T;
  throw new ApiError(response.status, payload?.error?.code ?? "UNKNOWN_ERROR", payload?.error?.message ?? "Something went wrong. Please try again.", payload?.error?.details);
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

export const isApiError = (error: unknown, code?: string): error is ApiError => error instanceof ApiError && (!code || error.code === code);
