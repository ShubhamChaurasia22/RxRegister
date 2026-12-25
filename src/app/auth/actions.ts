"use server";

import { destroyServerSession } from "@/lib/server-auth";

export async function signOutAction() {
  await destroyServerSession();
}
