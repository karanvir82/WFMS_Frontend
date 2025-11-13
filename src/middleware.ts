import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
console.log("testtttttttttttttttt")
  console.log("🧭 MIDDLEWARE TRIGGERED FOR:", pathname);

  // ✅ Ignore static assets
  if (/^\/(_next|static|.*\.(css|js|ico|png|jpg|svg|woff2?))$/.test(pathname)) {
    console.log("Skipping static file:", pathname);
    return NextResponse.next();
  }

  // ✅ Public routes
  const publicRoutes = ["/"];
  const token = req.cookies.get("access_token")?.value;
  console.log("🍪 Cookies:", req.cookies.getAll());
  console.log("🔑 Token found:", token ? "YES" : "NO");

  // 🚫 If not logged in
  if (!token) {
    if (publicRoutes.includes(pathname)) {
      console.log("➡️ Public route, allowing access");
      return NextResponse.next(); // allow login
    }
    console.log("🚫 No token, redirecting to /");
    return NextResponse.redirect(new URL("/", req.url));
  }

  // ✅ If logged in and trying to go to login page
  if (token && publicRoutes.includes(pathname)) {
    console.log("✅ Logged in user trying to access login, redirecting to /admin/dashboard");
    return NextResponse.redirect(new URL("/admin/dashboard", req.url));
  }

  console.log("✅ Authenticated, allowing access");
  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
