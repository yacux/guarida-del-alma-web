// src/shared/http/getSiteUrl.ts  (solo servidor)
import { headers } from "next/headers";
import { resolveSiteUrl } from "./resolveSiteUrl";

export async function getSiteUrl(): Promise<string | null> {
  const requestHeaders = await headers();
  return resolveSiteUrl((name) => requestHeaders.get(name), {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });
}
