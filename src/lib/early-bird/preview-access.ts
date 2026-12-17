import { createHash, timingSafeEqual } from "node:crypto";

/* Accesso a /anteprima (record 2026-12-17-regalo-open-day.md). Protegge una
   pagina non ancora pubblicata, non dati: dietro non ce ne sono e il modulo
   non invia. Qui sta solo l'impronta; nel cookie un'impronta intermedia, così
   chi legge il codice non ricava né la password né il cookie. Per cambiare
   password, o togliere l'accesso a tutti, si cambia l'impronta. */
export const PREVIEW_COOKIE = "cis_anteprima";
const EXPECTED = "8775b73acbc7dcf29e8a7cabf82fba4ec3e379890b54bdf8f2b88d9bcb7f0f23";

const sha = (v: string) => createHash("sha256").update(v).digest("hex");
export const previewToken = (password: string) => sha(`cis-anteprima:${password.trim()}`);
export const previewAllowed = (token: string | undefined) => Boolean(token) && timingSafeEqual(Buffer.from(sha(token!)), Buffer.from(EXPECTED));
