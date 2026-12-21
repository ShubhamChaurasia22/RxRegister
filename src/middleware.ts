import { createServerClient } from "@supabase/ssr";
import { authkit, handleAuthkitProxy } from "@workos-inc/authkit-nextjs";
import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/admin"];

export async function middleware(incomingRequest: NextRequest) {
  const { pathname } = incomingRequest.nextUrl;

  // Strip any client-forged tenant headers unconditionally
  const requestHeaders = new Headers(incomingRequest.headers);
  requestHeaders.delete("x-tenant-id");
  requestHeaders.delete("x-app-role");
  const request = new NextRequest(incomingRequest, { headers: requestHeaders });

  // WorkOS AuthKit session (refreshes tokens, forwards headers so withAuth() works downstream)
  const { session, headers: authkitHeaders } = await authkit(request);

  const needsAuthCheck = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  // Public QR storefront paths (/[branchSlug]), landing (/), API public routes: zero auth wall!
  if (!needsAuthCheck) {
    return handleAuthkitProxy(request, authkitHeaders);
  }

  // If authenticated via WorkOS AuthKit, allow access immediately
  if (session?.user) {
    return handleAuthkitProxy(request, authkitHeaders);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return handleAuthkitProxy(request, authkitHeaders, {
      redirect: "/login?reason=config",
    });
  }

  let response = handleAuthkitProxy(request, authkitHeaders);

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = handleAuthkitProxy(request, authkitHeaders);
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return handleAuthkitProxy(request, authkitHeaders, { redirect: loginUrl });
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
