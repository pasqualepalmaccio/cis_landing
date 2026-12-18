import type { Lang } from "../index";
import type { Section } from "./it";

/* Integrazione dell'informativa per il Regalo Open Day. DA APPROVARE: finché la
   data è null il testo non compare sul sito e l'offerta non si accende
   (src/lib/early-bird/switch.ts). All'approvazione si scrive qui il giorno
   (AAAA-MM-GG): è anche la nuova data dell'informativa, quella che resta sulla
   prenotazione. La sezione precedente sull'early bird non cambia, perché
   descrive ciò che abbiamo raccolto da chi ha prenotato prima. */
export const OPEN_DAY_GIFT_PRIVACY_APPROVED_ON: string | null = "2026-12-18";

/* ── Funzioni non ancora costruite (Fase 2) ──────────────────────────────────
   L'informativa descrive solo trattamenti che esistono davvero (I6). Due parti
   del testo approvato dalla scuola riguardano funzioni che oggi NON esistono nel
   codice: restano spente, e il paragrafo relativo non compare finché la funzione
   non c'è, anche DOPO l'approvazione dell'informativa. All'attivazione serve il
   consueto giro R3 (il record 2026-12-18-regalo-privacy-fedele.md). */

/** Colloqui su Calendly. L'account della scuola è su info@cis-colico.com, ma il
 *  link vero non è stato ancora fornito (quello usato prima era indovinato).
 *  Finché è null: il sito non mostra il collegamento ai colloqui e l'informativa
 *  non descrive Calendly. All'attivazione si scrive qui l'URL vero dell'account. */
export const OPEN_DAY_GIFT_CALENDLY_URL: string | null = null;

/** Archiviazione del contratto firmato su Google Drive. Finché è false
 *  l'informativa non descrive la cartella Drive: la cartella riservata e gli
 *  accessi dei soci amministratori non sono ancora predisposti. Il contratto si
 *  descrive comunque come conservato dalla scuola; la specifica del Drive compare
 *  solo quando la cartella esiste e gli accessi sono configurati. */
export const OPEN_DAY_GIFT_DRIVE_READY = false;

const when = (on: boolean, ...items: string[]): string[] => (on ? items : []);

export const openDayGiftPrivacy: Record<Lang, Section> = {
  it: {
    title: "La pre-prenotazione con il Regalo Open Day",
    paragraphs: [
      "Per le pre-prenotazioni con il Regalo Open Day vale quanto scritto nella sezione precedente, con le differenze indicate qui.",
      "Di ogni bambino chiediamo solo il mese e l'anno di nascita, non il giorno. Ci servono per capire in quale classe entrerebbe e per contare gli iscritti di ogni fascia d'età, da cui dipende quali classi apriranno. Nella causale del bonifico compare solo l'anno. Le date di nascita complete indicate da chi ha pre-prenotato prima di questa offerta restano conservate come descritto nella sezione precedente.",
      "Nome, cognome, email e telefono del genitore, e nome, mese e anno di nascita di ogni bambino sono necessari: senza non possiamo gestire la pre-prenotazione. Il telefono ci serve per contattarti sulla pre-prenotazione. Gli altri campi sono facoltativi.",
      `La pre-prenotazione è valida solo con il contratto firmato. Il contratto che ci rimandi via email contiene anche codice fiscale, indirizzo e firma del genitore: lo conserviamo con la pre-prenotazione, per gli stessi scopi (art. 6.1.b GDPR, esecuzione del contratto e misure precontrattuali richieste da te).${OPEN_DAY_GIFT_DRIVE_READY ? " I contratti firmati sono conservati in una cartella riservata del Google Drive della scuola, accessibile solo ai soci amministratori di Athena Education S.r.l." : ""} Non è condiviso con terzi, salvo il commercialista per gli adempimenti fiscali e contabili. È conservato per la durata del rapporto e, successivamente, per 10 anni, come previsto dagli obblighi civilistici e fiscali.`,
      "Se la pre-prenotazione non si conclude (bonifico o contratto firmato non ricevuti entro il 15 gennaio 2027), o se recedi o chiedi il rimborso, cancelliamo i dati della richiesta entro il 31 marzo 2027. Conserviamo solo quanto necessario a documentare un eventuale rimborso, per gli obblighi contabili. Se hai scelto di ricevere aggiornamenti sulla scuola, conserviamo nome ed email per quello scopo, finché non annulli l'iscrizione.",
      "Se ce lo autorizzi con l'apposita casella (facoltativa), possiamo contattarti via WhatsApp, oltre che per telefono ed email, per questioni relative alla pre-prenotazione e alla scuola. È un permesso di contatto, non un servizio di invii automatici o promozionali: puoi revocarlo in qualsiasi momento scrivendo a info@cis-colico.com. WhatsApp è un servizio di WhatsApp Ireland Ltd (gruppo Meta).",
      ...when(
        OPEN_DAY_GIFT_CALENDLY_URL !== null,
        "Se prenoti un colloquio dal collegamento a Calendly, i dati che inserisci lì (nome, email ed eventuali note) sono raccolti da Calendly LLC, fornitore con sede negli Stati Uniti che gestisce per noi gli appuntamenti come responsabile del trattamento, tramite l'account della scuola. Il trasferimento dei dati negli Stati Uniti avviene sulla base della certificazione di Calendly all'EU-US Data Privacy Framework (decisione di adeguatezza della Commissione europea del 10 luglio 2023, art. 45 GDPR) e, in mancanza, delle clausole contrattuali standard approvate dalla Commissione europea (art. 46 GDPR). Il nostro sito non invia a Calendly i dati del modulo di pre-prenotazione. I dati dei colloqui sono conservati per 12 mesi dalla data dell'appuntamento."
      ),
    ],
  },
  en: {
    title: "Pre-booking with the Open Day gift",
    paragraphs: [
      "For pre-bookings with the Open Day gift, the previous section applies, with the differences set out here.",
      "For each child we only ask for the month and year of birth, not the day. We need them to understand which class the child would join and to count enrolments in each age group, which determines which classes open. Only the year appears in the bank transfer reference. Full dates of birth given by families who pre-booked before this offer are kept as described in the previous section.",
      "The parent's first name, last name, email and phone, and each child's first name, month and year of birth are required: without them we cannot handle the pre-booking. We need the phone number to contact you about the pre-booking. The other fields are optional.",
      `The pre-booking is valid only with the signed contract. The contract you return by email also contains the parent's tax code, address and signature: we keep it with the pre-booking, for the same purposes (Art. 6(1)(b) GDPR, performance of the contract and pre-contractual steps at your request).${OPEN_DAY_GIFT_DRIVE_READY ? " Signed contracts are kept in a restricted folder on the school's Google Drive, accessible only to the managing partners of Athena Education S.r.l." : ""} It is not shared with third parties, except our accountant for tax and accounting purposes. It is kept for the duration of the relationship and then for 10 years, as required by civil and tax law.`,
      "If the pre-booking is not completed (transfer or signed contract not received by 15 January 2027), or if you withdraw or ask for a refund, we delete the request data by 31 March 2027. We keep only what is needed to document any refund, for accounting purposes. If you chose to receive updates about the school, we keep your name and email for that purpose until you unsubscribe.",
      "If you authorise it with the dedicated (optional) checkbox, we may contact you via WhatsApp, as well as by phone and email, about matters relating to the pre-booking and the school. This is permission to be contacted, not an automated or promotional messaging service: you can withdraw it at any time by writing to info@cis-colico.com. WhatsApp is a service of WhatsApp Ireland Ltd (Meta group).",
      ...when(
        OPEN_DAY_GIFT_CALENDLY_URL !== null,
        "If you book a meeting through the Calendly link, the details you enter there (name, email and any notes) are collected by Calendly LLC, a US-based provider that manages appointments for us as a data processor, through the school's account. Data is transferred to the United States on the basis of Calendly's certification under the EU-US Data Privacy Framework (European Commission adequacy decision of 10 July 2023, Art. 45 GDPR) and, failing that, the standard contractual clauses approved by the European Commission (Art. 46 GDPR). Our website does not send Calendly the data from the pre-booking form. Meeting data is kept for 12 months from the date of the appointment."
      ),
    ],
  },
};
