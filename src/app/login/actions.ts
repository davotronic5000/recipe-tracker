"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, checkPassword, sessionToken } from "@/lib/auth";

const SESSION_MAX_AGE = 60 * 60 * 24 * 180; // 180 days

export async function loginAction(password: string, next: string) {
  if (!(await checkPassword(password))) {
    return { error: "Wrong password." };
  }

  const token = await sessionToken();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect(next && next.startsWith("/") ? next : "/");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/");
}
