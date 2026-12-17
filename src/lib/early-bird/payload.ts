import { z } from "zod";

import { TERMS_VERSION } from "@/content/early-bird-terms";

/* Ciò che il modulo early bird manda al server della landing. Volutamente
   permissivo come il contratto del CRM (crm/src/lib/early-bird.ts): un campo
   accessorio scritto in modo insolito passa e il CRM lo marca «da
   controllare». Si respinge solo ciò senza cui non si può proseguire: un
   recapito, almeno un figlio, i termini accettati e l'informativa letta; dal
   17/12 anche telefono e mese e anno di nascita di ogni figlio, obbligatori
   per la scuola. Un invio respinto resta comunque salvato dalla rotta. */

export const MAX_CHILDREN = 6;
const text = (max: number) => z.string().trim().max(max);

/** Mese e anno di nascita, «AAAA-MM». Il giorno non si chiede e non si inventa. */
const birthMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).refine((v) => v <= new Date().toISOString().slice(0, 7));
/** Anni proposti dal modulo: tutte le classi della scuola, con margine. */
export const BIRTH_YEARS = Array.from({ length: 17 }, (_, i) => 2026 - i);

export const earlyBirdForm = z.object({
  /** Generata dal browser quando apre il modulo: un doppio invio non crea due prenotazioni. */
  key: z.uuid(),
  lang: z.enum(["it", "en"]),
  parent: z.object({
    firstName: text(80).min(1),
    lastName: text(80).min(1),
    email: z.email().max(254),
    phone: text(40).min(1),
  }),
  children: z.array(z.object({ firstName: text(80).min(1), lastName: text(80).default(""), birthMonth })).min(1).max(MAX_CHILDREN),
  busInterest: text(20).default(""),
  futureCity: text(100).default(""),
  message: text(1000).default(""),
  /** La versione dei termini mostrata a chi compila: una pagina rimasta aperta
   *  da prima di un cambio non può far risultare accettato il testo nuovo. */
  termsVersion: z.literal(TERMS_VERSION),
  termsAccepted: z.literal(true),
  privacyRead: z.literal(true),
  wantsUpdates: z.boolean().default(false),
  /** Aggiornamenti via WhatsApp: consenso a sé, mai dedotto da quello via email. */
  wantsWhatsapp: z.boolean().default(false),
  /** Campo esca: marca, non scarta. */
  website: text(200).default(""),
});
export type EarlyBirdForm = z.infer<typeof earlyBirdForm>;

/** Dal FormData del browser all'oggetto da inviare. */
export function earlyBirdFromForm(fd: FormData, lang: "it" | "en", key: string, children: number, termsVersion: string): unknown {
  const s = (name: string) => String(fd.get(name) ?? "").trim();
  return {
    key,
    lang,
    parent: { firstName: s("firstName"), lastName: s("lastName"), email: s("email"), phone: s("phone") },
    children: Array.from({ length: children }, (_, i) => ({ firstName: s(`child${i}FirstName`), lastName: s(`child${i}LastName`), birthMonth: [s(`child${i}BirthYear`), s(`child${i}BirthMonth`)].filter(Boolean).join("-") })),
    busInterest: s("busInterest"),
    futureCity: s("futureCity"),
    message: s("message"),
    termsVersion,
    termsAccepted: fd.get("termsAccepted") === "on",
    privacyRead: fd.get("privacyRead") === "on",
    wantsUpdates: fd.get("wantsUpdates") === "on",
    wantsWhatsapp: fd.get("wantsWhatsapp") === "on",
    website: s("website"),
  };
}

/** Un invio non valido si salva per poter ricontattare la famiglia, ma senza
 *  la data di nascita completa che un modulo vecchio può ancora mandare. */
export function withoutBirthDates(value: unknown): unknown {
  const children = (value as { children?: unknown } | null)?.children;
  if (!Array.isArray(children)) return value;
  return { ...(value as object), children: children.map((c) => (c && typeof c === "object" ? { ...c, birthDate: undefined } : c)) };
}

/** Da un invio arrivato a offerta chiusa si tiene solo il recapito. */
export function contactOnly(value: unknown): { lang: string; parent: Record<string, string> } | null {
  const v = value as { lang?: unknown; parent?: Record<string, unknown> } | null;
  const s = (k: string) => (typeof v?.parent?.[k] === "string" ? (v.parent[k] as string).trim().slice(0, 254) : "");
  if (!z.email().safeParse(s("email")).success) return null;
  return { lang: v?.lang === "en" ? "en" : "it", parent: { firstName: s("firstName"), lastName: s("lastName"), email: s("email"), phone: s("phone") } };
}
