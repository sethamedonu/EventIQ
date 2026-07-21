import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const PUBLIC_ROUTES = ["/", "/register", "/auth", "/reset-password"];
const ADMIN_ONLY_ROUTES = ["/staff", "/settings"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isPublic = PUBLIC_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + "/")
  );

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/auth", req.url));
  }

  if (session?.user.role !== "admin") {
    const isAdminOnly = ADMIN_ONLY_ROUTES.some(
      (r) => pathname === r || pathname.startsWith(r + "/")
    );
    if (isAdminOnly) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
