import type { Lang } from ".";

/* Modulo per scaricare il PDF rette e pagamenti, sotto le rette.
   Record: docs/decisioni/2026-11-30-scarica-rette.md */

/** Il file è quello approvato dalla scuola il 28/11/2026, solo in italiano. */
export const PRICE_PDF_HREF = "/documenti/CIS-rette-e-pagamenti-2027-28.pdf";

/** Etichetta e origine della scheda nel CRM: la segreteria filtra per queste. */
export const PRICE_DOWNLOAD_TAG = "rette-2027-28";
export const PRICE_DOWNLOAD_SOURCE = "landing-rette";

/** Versione dell'informativa mostrata con il modulo (sezione aggiunta il 30/11/2026). */
export const PRICE_DOWNLOAD_NOTICE_VERSION = "2026-11-30-rette";

const it = {
  open: "Scarica rette e pagamenti (PDF)",
  title: "Rette e pagamenti 2027/28",
  lead: "Il documento completo con rate, scadenze e cosa comprende ogni voce. Lasciaci nome ed email e lo scarichi subito.",
  firstName: "Nome",
  lastName: "Cognome",
  email: "Email",
  privacy: "Ho letto l'",
  privacyLink: "informativa sulla privacy",
  notice: "Usiamo questi dati per darti il documento e per scriverti una volta, dopo, per chiederti se vuoi essere ricontattato. Senza il tuo consenso non ti mandiamo comunicazioni promozionali.",
  submit: "Scarica il PDF",
  sending: "Un attimo…",
  readyTitle: "Ecco il documento.",
  readyBody: "Grazie. Lo apri con il pulsante qui sotto.",
  download: "Apri il PDF",
  invalid: "Controlla i dati: nome, cognome ed email sono necessari e l'email deve essere valida.",
  langNote: "",
};

export type PriceDownloadCopy = typeof it;

const en: PriceDownloadCopy = {
  open: "Download fees and payments (PDF)",
  title: "Fees and payments 2027/28",
  lead: "The full document with instalments, due dates and what each item includes. Leave your name and email and download it straight away.",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  privacy: "I have read the ",
  privacyLink: "privacy notice",
  notice: "We use these details to give you the document and to write to you once, afterwards, to ask whether you'd like us to get in touch. Without your consent we don't send you promotional messages.",
  submit: "Download the PDF",
  sending: "One moment…",
  readyTitle: "Here is the document.",
  readyBody: "Thank you. Open it with the button below.",
  download: "Open the PDF",
  invalid: "Please check your details: first name, last name and email are required, and the email must be valid.",
  langNote: "The document is in Italian.",
};

export const PRICE_DOWNLOAD: Record<Lang, PriceDownloadCopy> = { it, en };
