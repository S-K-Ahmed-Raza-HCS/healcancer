'use server';

import { signOut } from "@/auth";

export async function logout(redirectTo: string = "/doctor/login") {
  await signOut({ redirectTo });
}
