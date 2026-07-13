import { NextRequest, NextResponse } from "next/server";
import { verifySessionTokenEdge } from "@/lib/authEdge";

const PUBLIC_ADMIN_PATHS = ["/admin/login"];

const AB_COOKIE = "ab_bucket";
const LP_PATTERN = /^\/lp\/([^/]+)$/;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 50/50 A/B split for landing pages: bucket sticks via cookie, variant B
  // users are rewritten to the /b route (falls back to variant A content
  // when the page has no variant).
  const lpMatch = pathname.match(LP_PATTERN);
  if (lpMatch) {
    let bucket = request.cookies.get(AB_COOKIE)?.value;
    const needsCookie = bucket !== "a" && bucket !== "b";
    if (needsCookie) bucket = Math.random() < 0.5 ? "a" : "b";

    const response =
      bucket === "b"
        ? NextResponse.rewrite(new URL(`/lp/${lpMatch[1]}/b`, request.url))
        : NextResponse.next();
    if (needsCookie) {
      response.cookies.set(AB_COOKIE, bucket!, {
        path: "/lp",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
      });
    }
    return response;
  }

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api") && !pathname.startsWith("/api/auth");
  if (!isAdminPage && !isAdminApi) return NextResponse.next();
  if (PUBLIC_ADMIN_PATHS.includes(pathname)) return NextResponse.next();

  const token = request.cookies.get("admin_session")?.value;
  if (await verifySessionTokenEdge(token)) return NextResponse.next();

  if (isAdminApi) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*", "/lp/:path*"],
};
