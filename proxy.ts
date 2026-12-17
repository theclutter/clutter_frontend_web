import { NextResponse, type NextRequest } from "next/server";

/**
 * Page guard (Next.js 16 "proxy", formerly middleware). Browsing is public; only the pages that
 * belong to a person need a session. The API still checks the token on every request.
 */
const PRIVATE_PREFIXES = ["/account", "/sell", "/saved"];
const GUEST_ONLY = ["/login", "/register", "/forgot-password", "/reset-password"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has("tcw_session");
  const isPrivate = PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) || /^\/listings\/[^/]+\/edit$/.test(pathname);
  if (!signedIn && isPrivate) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  if (signedIn && GUEST_ONLY.includes(pathname)) {
    const next = request.nextUrl.searchParams.get("next");
    const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    return NextResponse.redirect(new URL(target, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|brand|sitemap.xml|robots.txt|favicon.ico).*)"],
};
