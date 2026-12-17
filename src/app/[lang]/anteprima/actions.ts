"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PREVIEW_COOKIE, previewAllowed, previewToken } from "@/lib/early-bird/preview-access";

export async function openPreview(formData: FormData): Promise<void> {
  const path = formData.get("lang") === "en" ? "/en/anteprima" : "/it/anteprima";
  const token = previewToken(String(formData.get("password") ?? "").slice(0, 200));
  if (!previewAllowed(token)) redirect(`${path}?errore=1`);
  // Path "/": passando da italiano a inglese non si richiede la password.
  (await cookies()).set(PREVIEW_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 86_400 });
  redirect(path);
}
