import { getSignInUrl } from "@workos-inc/authkit-nextjs";
import { redirect } from "next/navigation";

// Initiate login URI for WorkOS AuthKit (e.g. http://localhost:3000/sign-in)
export async function GET() {
  return redirect(await getSignInUrl());
}
