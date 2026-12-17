import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, callBackend, errorBody, forbidden, isTrustedMutation, retryAfterSeconds, unexpectedResponse } from "@/lib/server/session";

/**
 * Forwards browser requests to the theclutter API, adding the access token from the HttpOnly
 * cookie when there is one. Public routes work signed out; the API decides what needs an account.
 * Only routes the website uses are reachable (never /admin or /internal).
 */
const ID = "[a-f\\d]{24}";
const rule = (methods: string[], pattern: string) => ({ methods, pattern: new RegExp(`^${pattern}$`, "i") });
const ALLOWED = [
  rule(["GET"], "meta"),
  rule(["POST"], "auth/(forgot-password|reset-password)"),
  rule(["GET", "PATCH", "DELETE"], "me"),
  rule(["POST", "DELETE"], "me/avatar"),
  rule(["POST"], "me/phone/(request-code|verify)"),
  rule(["POST"], "me/password"),
  rule(["PATCH"], "me/notification-preferences"),
  rule(["GET"], "me/listings(/summary)?"),
  rule(["GET"], "me/saved"),
  rule(["GET", "POST"], "listings"),
  rule(["GET", "PATCH", "DELETE"], `listings/${ID}`),
  rule(["GET"], `listings/${ID}/similar`),
  rule(["POST"], `listings/${ID}/(publish|confirm|sold|contact)`),
  rule(["PUT", "DELETE"], `listings/${ID}/save`),
  rule(["POST"], "uploads/listing-image"),
  rule(["GET"], `users/${ID}(/listings)?`),
  rule(["POST"], "reports"),
  rule(["GET"], "notifications(/unread-count)?"),
  rule(["POST"], "notifications/read-all"),
  rule(["PATCH"], `notifications/${ID}/read`),
];

/** Photos are limited to 8 MB by the API; allow headroom for multipart overhead. */
const MAX_UPLOAD_BYTES = 9 * 1024 * 1024;
const MAX_JSON_BYTES = 256 * 1024;

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, context: Context) {
  const path = (await context.params).path.join("/");
  const method = request.method;
  if (!ALLOWED.some((entry) => entry.methods.includes(method) && entry.pattern.test(path))) {
    return NextResponse.json(errorBody("NOT_FOUND", "This page or action is not available."), { status: 404 });
  }
  if (method !== "GET" && !isTrustedMutation(request)) return NextResponse.json(forbidden(), { status: 403 });

  const headers: Record<string, string> = { Accept: "application/json" };
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (token) headers.Authorization = `Bearer ${token}`;
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) headers["X-Forwarded-For"] = forwardedFor;

  let body: ArrayBuffer | undefined;
  if (method !== "GET") {
    const contentType = request.headers.get("content-type") ?? "";
    const limit = contentType.startsWith("multipart/form-data") ? MAX_UPLOAD_BYTES : MAX_JSON_BYTES;
    if (Number(request.headers.get("content-length") ?? 0) > limit) return NextResponse.json(errorBody("PAYLOAD_TOO_LARGE", "That file is too large. Photos can be up to 8 MB."), { status: 413 });
    body = await request.arrayBuffer();
    if (body.byteLength > limit) return NextResponse.json(errorBody("PAYLOAD_TOO_LARGE", "That file is too large. Photos can be up to 8 MB."), { status: 413 });
    if (contentType) headers["Content-Type"] = contentType;
  }

  const call = await callBackend(`/${path}${request.nextUrl.search}`, { method, headers, body: body && body.byteLength ? body : undefined, timeoutMs: 60_000 });
  if (!call.ok) return NextResponse.json(call.result.body, { status: call.result.status });
  const upstream = call.response;
  const type = upstream.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) {
    const failure = unexpectedResponse(upstream.status);
    return NextResponse.json(failure.body, { status: failure.status });
  }
  const retryAfter = upstream.status === 429 ? retryAfterSeconds(upstream) : undefined;
  return new NextResponse(await upstream.text(), {
    status: upstream.status,
    headers: { "Content-Type": type, "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });
}

export { forward as GET, forward as POST, forward as PATCH, forward as PUT, forward as DELETE };
