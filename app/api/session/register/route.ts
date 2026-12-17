import { NextResponse, type NextRequest } from "next/server";
import { backendJson, errorBody, forbidden, isTrustedMutation, setSessionCookies } from "@/lib/server/session";

/** Creates an account and signs it in on this browser. The API validates every field. */
export async function POST(request: NextRequest) {
  if (!isTrustedMutation(request)) return NextResponse.json(forbidden(), { status: 403 });
  const input = (await request.json().catch(() => null)) as { name?: unknown; email?: unknown; password?: unknown } | null;
  if (typeof input?.name !== "string" || typeof input?.email !== "string" || typeof input?.password !== "string") {
    return NextResponse.json(errorBody("VALIDATION_ERROR", "Enter your name, email and a password"), { status: 400 });
  }
  const result = await backendJson("/auth/register", { method: "POST", body: { name: input.name, email: input.email.trim().toLowerCase(), password: input.password } });
  if (result.status !== 201 || !result.body.success) return NextResponse.json(result.body, { status: result.status });
  const { accessToken, refreshToken, sessionExpiresAt, user } = result.body.data;
  const response = NextResponse.json({ success: true, data: { user }, error: null }, { status: 201 });
  setSessionCookies(response, { accessToken, refreshToken, sessionExpiresAt });
  return response;
}
