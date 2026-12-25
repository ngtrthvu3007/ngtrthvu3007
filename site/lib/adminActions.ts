"use server";
import { redirect } from "next/navigation";
import { endSession, loginPath } from "./auth";

export async function signOut() {
  await endSession();
  redirect(loginPath);
}
