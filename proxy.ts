import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decodeSession } from "@/lib/session-token";

// Signed-out visitors can only reach the login page and the sign-in exchange endpoint
export const proxy = (request: NextRequest) => {
  const { pathname } = request.nextUrl;
  const signedIn = Boolean(decodeSession(request.cookies.get(SESSION_COOKIE)?.value));

  if (pathname.startsWith("/api/auth")) return NextResponse.next();

  if (pathname === "/login") {
    return signedIn ? NextResponse.redirect(new URL("/browse", request.url)) : NextResponse.next();
  }

  if (signedIn) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", request.url));
};

export const config = {
  // Skip Next.js internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
