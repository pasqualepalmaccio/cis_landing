import { z } from "zod";

import { PRICE_DOWNLOAD_NOTICE_VERSION, PRICE_DOWNLOAD_SOURCE, PRICE_DOWNLOAD_TAG } from "@/content/price-download";
import { UPDATES_TEXT_VERSION } from "@/content/registration";
import { db, recheckSchema } from "@/lib/db";
import { ipHash } from "@/lib/ip";
import { recordOutcome } from "@/lib/preregistration/attempts";
import { sendPriceDownload } from "@/lib/preregistration/crm";

/* Richiesta del PDF rette e pagamenti (record docs/decisioni/2026-11-30-scarica-rette.md).
   1. il tentativo si scrive nel registro PRIMA della chiamata al CRM;
   2. poi si consegna a POST /leads con l'etichetta delle rette;
   3. la risposta dice il vero (201 consegnato, 202 in coda, 502/503 errore),
      ma il PDF la famiglia lo scarica comunque: il CRM misura, non decide. */

export const dynamic = "force-dynamic";

const RATE_WINDOW_MIN = 10;
const RATE_MAX = 5;

const formPayload = z.strictObject({
  person: z.strictObject({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: z.email().max(254),
  }),
  lang: z.enum(["it", "en"]),
  privacyAck: z.literal(true),
  wantsUpdates: z.boolean(),
  /** Campo esca: marca, non scarta. */
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 5_000) return Response.json({ result: "invalid" }, { status: 413 });
  let parsed;
  try {
    parsed = formPayload.safeParse(JSON.parse(raw));
  } catch {
    return Response.json({ result: "invalid" }, { status: 400 });
  }
  if (!parsed.success) {
    // Solo i nomi dei campi nei log, mai i valori.
    console.warn(`[rette] respinta dalla validazione: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
    return Response.json({ result: "invalid" }, { status: 422 });
  }
  const form = parsed.data;
  const id = crypto.randomUUID();
  const hash = ipHash(request);
  const page = new URL(request.headers.get("referer") ?? "https://invalid/").pathname;

  const body = {
    contact: { ...form.person, source: PRICE_DOWNLOAD_SOURCE, tags: [PRICE_DOWNLOAD_TAG] },
    ...(form.wantsUpdates
      ? {
          marketingConsent: {
            source: "landing-rette",
            textVersion: UPDATES_TEXT_VERSION,
            evidence: { attempt: id, page, at: new Date().toISOString(), userAgent: (request.headers.get("user-agent") ?? "").slice(0, 400), ...(hash ? { ipHash: hash } : {}) },
          },
        }
      : {}),
  };

  // 1 · Registro del tentativo. L'antispam marca e non scarta.
  let stored = false;
  try {
    const sql = await db();
    const reasons: string[] = [];
    if (form.website) reasons.push("campo esca compilato");
    if (hash) {
      const [row] = await sql<{ n: number }[]>`
        select count(*)::int as n from preregistration_attempts where ip_hash = ${hash} and received_at > now() - make_interval(mins => ${RATE_WINDOW_MIN})`;
      const n = row?.n ?? 0;
      if (n >= RATE_MAX) reasons.push(`${n + 1} invii in ${RATE_WINDOW_MIN} minuti dalla stessa rete`);
    }
    await sql`
      insert into preregistration_attempts (id, kind, status, suspicious, suspicious_reason, ip_hash, payload)
      values (${id}, 'price-download', 'received', ${reasons.length > 0}, ${reasons.join("; ") || null}, ${hash},
        ${sql.json({ body, lang: form.lang, noticeVersion: PRICE_DOWNLOAD_NOTICE_VERSION } as never)})`;
    stored = true;
  } catch (error) {
    recheckSchema();
    console.error(`[rette] ${id} tentativo non salvato nel registro: ${String(error)}`);
  }

  // 2 · Consegna al CRM. Lingua e versione dell'informativa restano nel
  // registro della landing: al CRM va solo `body`, anche nei ritentativi.
  const outcome = await sendPriceDownload(body);
  if (stored) {
    try {
      await recordOutcome(await db(), id, outcome, "price-download");
    } catch (error) {
      console.error(`[rette] ${id} esito non salvato (${outcome.status}): ${String(error)}`);
    }
  } else {
    console.error(`[rette] ${id} senza registro, esito CRM: ${outcome.status}${outcome.status === "delivered" ? "" : ` ${outcome.error}`}`);
  }

  // 3 · Risposta vera.
  if (outcome.status === "delivered") return Response.json({ result: "delivered" }, { status: 201 });
  if (outcome.status === "rejected") return Response.json({ result: "error" }, { status: 502 });
  if (stored) return Response.json({ result: "queued" }, { status: 202 });
  return Response.json({ result: "error" }, { status: 503 });
}
