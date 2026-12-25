import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/admin"];
const SESSION_COOKIE_NAME = "rx_session";

export async function middleware(incomingRequest: NextRequest) {
  const { pathname } = incomingRequest.nextUrl;

  // Strip any client-forged tenant/role headers unconditionally
  const requestHeaders = new Headers(incomingRequest.headers);
  requestHeaders.delete("x-tenant-id");
  requestHeaders.delete("x-app-role");
  const request = new NextRequest(incomingRequest, { headers: requestHeaders });

  const needsAuthCheck = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  // Public QR storefront paths (/[branchSlug]), landing (/), API public routes: zero auth wall
  if (!needsAuthCheck) {
    return NextResponse.next({ request });
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionToken || !/^[a-f0-9]{64}$/.test(sessionToken)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
