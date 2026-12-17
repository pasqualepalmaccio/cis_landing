import { EARLY_BIRD, earlyBirdExpired } from "@/content/early-bird";
import { TERMS_APPROVED, WITHDRAWAL_EMAIL } from "@/content/early-bird-terms";
import { OPEN_DAY_GIFT_PRIVACY_APPROVED_ON } from "@/content/legal/open-day-gift";
import { SITE_TEST } from "@/lib/site-test";

/* L'interruttore dell'offerta (record 2026-12-17-regalo-open-day.md). Non è un
   banner: lo leggono la pagina e la rotta d'invio, che rifiuta con 403.
   - `published`: l'offerta è aperta. Serve EARLY_BIRD.FORM (nel codice, quindi
     con autore e data nella cronologia), niente in `missing`, e la scadenza
     non passata. Altrimenti la pagina dice che l'offerta è chiusa.
   - `enabled`: il modulo accetta invii. NEXT_PUBLIC_EARLY_BIRD_FORM=off lo
     ferma in emergenza (serve un nuovo build) e la pagina ripiega sulla mail;
     =preview, solo in sviluppo, mostra tutto anche senza requisiti.
   Nessuna variabile d'ambiente può accendere l'offerta: la versione di prova
   (SITE_TEST) la mostra, ma il modulo non invia e le rotte sono spente. */

export type FormSwitch = { published: boolean; enabled: boolean; preview: boolean; missing: string[] };

export function earlyBirdFormSwitch(now: Date = new Date()): FormSwitch {
  const env = process.env.NEXT_PUBLIC_EARLY_BIRD_FORM;
  const missing = [
    ...(TERMS_APPROVED ? [] : ["termini approvati"]),
    ...(WITHDRAWAL_EMAIL ? [] : ["email per il recesso"]),
    ...(OPEN_DAY_GIFT_PRIVACY_APPROVED_ON ? [] : ["informativa approvata"]),
  ];
  const preview = SITE_TEST || (env === "preview" && process.env.NODE_ENV !== "production");
  const published = preview || (EARLY_BIRD.FORM && missing.length === 0 && !earlyBirdExpired(now));
  return { published, enabled: published && env !== "off", preview, missing };
}
