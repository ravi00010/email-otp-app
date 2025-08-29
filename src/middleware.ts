import { NextRequest, NextResponse } from "next/server";
import { verifySession, COOKIE_NAME } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  
  if (pathname !== "/" && !pathname.startsWith("/hello")) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  console.log("[DEBUG] Middleware - Path:", pathname, "Token:", token ? "exists" : "none");
  
  const session = token ? await verifySession(token) : null;
  console.log("[DEBUG] Middleware - Session:", session ? `valid for ${session.email}` : "none");

 
  if (pathname === "/" && session) {
    console.log("[DEBUG] Middleware - Redirecting authenticated user to /hello");
    const url = req.nextUrl.clone();
    url.pathname = "/hello";
    return NextResponse.redirect(url);
  }

  
  if (pathname.startsWith("/hello") && !session) {
    console.log("[DEBUG] Middleware - Redirecting unauthenticated user to /");
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  console.log("[DEBUG] Middleware - Allowing request to continue");
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
