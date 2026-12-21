import { NextResponse } from "next/server";
import { handleAuth } from "@workos-inc/authkit-nextjs";

export const GET = handleAuth({
  returnPathname: "/dashboard",
  onError: async ({ error, request }) => {
    console.error("[AuthKit callback error]", error);
    const loginUrl = new URL("/login", request.url);
    const rawMsg =
      error instanceof Error
        ? error.message
        : "Could not complete WorkOS sign-in.";
    loginUrl.searchParams.set("reason", "workos-callback");
    loginUrl.searchParams.set(
      "detail",
      rawMsg.slice(0, 180)
    );
    return NextResponse.redirect(loginUrl);
  },
});
