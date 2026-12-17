import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { NOINDEX_HOST } from "@/lib/seo";
import { SITE_TEST } from "@/lib/site-test";

/* Sull'anteprima (landing.cis-colico.com) nessun crawler; altrove tutto aperto. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host")?.split(":")[0];
  return { rules: { userAgent: "*", ...(SITE_TEST || host === NOINDEX_HOST ? { disallow: "/" } : { allow: "/" }) } };
}
