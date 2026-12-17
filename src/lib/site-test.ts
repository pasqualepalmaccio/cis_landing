/* Versione di prova del sito, per far vedere una modifica prima di pubblicarla
   (record 2026-12-17-regalo-open-day.md). Si accende solo al build, con
   NEXT_PUBLIC_SITE_TEST=1, sull'applicazione di prova. Se finisse per errore
   sul sito vero si vedrebbe subito: la fascia sta su ogni pagina.
   Accesa: offerta visibile con il modulo che non invia, rotte /api spente
   (next.config.ts), informativa nuova visibile, niente motori di ricerca. */
export const SITE_TEST = process.env.NEXT_PUBLIC_SITE_TEST === "1";

export const SITE_TEST_NOTE = {
  it: "Versione di prova: i moduli non inviano nulla",
  en: "Test version: forms do not send anything",
};
