import type { Lang } from "./index";

/* L'offerta «Regalo Open Day» (documenti della scuola del 17/12/2026), che
   riapre l'early bird chiuso il 14/12/2026 con nuove date e un vantaggio in
   più. Record: docs/decisioni/2026-12-17-regalo-open-day.md. Nel codice e
   nell'indirizzo resta il nome «early bird», nei testi no.

   La pagina è il sito principale con un'apertura early bird, la sezione
   delle condizioni e un banner prima delle rette.

   Con PREVIEW true la pagina è un'anteprima: fuori dai motori di ricerca e
   con l'avviso in cima. Pubblica dal 16/11/2026.

   Pre-prenotazione €1.500 confermata dalla scuola il 16/11/2026. Il totale
   di NSAF + iscrizione su cui vale lo sconto non si scrive qui: si calcola
   dalle rette (src/lib/early-bird/vars.ts), così segue il listino. */
export const EARLY_BIRD = {
  PREVIEW: false,
  /** L'INTERRUTTORE dell'offerta. Spento: la pagina dice che l'offerta è
   *  chiusa e la rotta non accetta invii. Si accende solo dopo il CRM e con
   *  l'informativa approvata (passi esatti nel record 2026-12-17). */
  FORM: false as boolean,
  /** Il sito richiama l'offerta (banner e pulsanti in home, riquadro in
   *  registrazione). Acceso il 20/11 su richiesta della scuola, spento il
   *  24/11 su richiesta di Claudia: la pagina early bird si raggiunge solo
   *  dal link nella mail. Resta pubblica e raggiungibile all'indirizzo. */
  SITE_LINKS: false as boolean,
  /** Pre-prenotazione per bambino. */
  prebooking: 1500,
  places: 20,
  /** Doposcuola (documento della scuola del 17/12): valore massimo del primo anno e tariffa oraria. */
  afterSchoolValue: 3600,
  afterSchoolHour: 8,
  /** Fine dell'offerta: il 15 gennaio 2027 compreso, ora di Roma. */
  deadline: "2027-01-15T23:59:59+01:00",
} as const;

/* Il link ai colloqui su Calendly è una funzione di Fase 2: finché la scuola non
   fornisce l'URL vero dell'account (info@cis-colico.com) resta spento e non
   compare in pagina. L'interruttore è OPEN_DAY_GIFT_CALENDLY_URL in
   src/content/legal/open-day-gift.ts, dove è anche l'informativa relativa. */

/** Dove portano tutte le azioni della pagina early bird: la sezione di
 *  prenotazione (il modulo quando è acceso, altrimenti la mail a info@). */
export const EARLY_BIRD_PATH = "/early-bird";
/** Anteprima con password: stessa pagina, modulo che non invia. */
export const PREVIEW_PATH = "/anteprima";
export const BOOKING_ANCHOR = "#prenota";

export const earlyBirdExpired = (now: Date = new Date()) => now.getTime() > new Date(EARLY_BIRD.deadline).getTime();

/** Il sito richiama l'offerta: solo a offerta accesa, con SITE_LINKS e fino
 *  alla scadenza. Decide banner e pulsanti in home e il riquadro in registrazione. */
export function earlyBirdOnSite(now: Date = new Date()): boolean {
  return EARLY_BIRD.FORM && EARLY_BIRD.SITE_LINKS && !earlyBirdExpired(now);
}

/* I segnaposto fra graffe ({prebooking}, {places}) si
   riempiono con gli importi qui sopra, nel formato della lingua. */
export const earlyBirdCopy = {
  it: {
    meta: {
      title: "Regalo Open Day · Colico International School",
      description: "15% sulla retta del primo anno, 50% su NSAF e iscrizione, listino bloccato per cinque anni, doposcuola gratuito il primo anno. Per l'ingresso a settembre 2027.",
    },
    preview: "Anteprima: questa pagina non è ancora pubblica.",
    /* Apertura: sostituisce solo questi testi di quella della home. */
    hero: {
      eyebrow: "Regalo Open Day · Solo per i primi {places} posti",
      titleLines: ["Scegli la Colico International School tra i primi", "15% sulla retta del primo anno"],
      sub: "50% su NSAF e iscrizione, listino bloccato per cinque anni, doposcuola gratuito il primo anno. Entro il 15 gennaio 2027.",
      cta: "Prenota il tuo posto",
    },
    countdown: {
      label: "Il Regalo Open Day termina tra",
      units: { days: ["giorno", "giorni"], hours: ["ora", "ore"], minutes: ["minuto", "minuti"], seconds: ["secondo", "secondi"] },
      ended: "Il Regalo Open Day è terminato",
    },
    banner: {
      label: "Regalo Open Day",
      text: "15% sulla retta del primo anno, 50% su NSAF e iscrizione, listino bloccato per cinque anni e doposcuola gratuito il primo anno. Entro il 15 gennaio 2027, solo per i primi {places} posti.",
      link: "Prenota il tuo posto",
    },
    /* Riquadro in cima alla pagina di registrazione (richiesta della scuola,
       20/11): l'offerta vale solo per l'ingresso 2027, gli altri anni
       restano sul modulo di registrazione. */
    registration: {
      label: "Ingresso a settembre 2027?",
      text: "Con il Regalo Open Day hai il 15% sulla retta del primo anno e il 50% su NSAF e iscrizione, solo per i primi {places} posti ed entro il 15 gennaio 2027. Se il tuo bambino entra dal 2028, compila il modulo qui sotto.",
      link: "Prenota con il Regalo Open Day",
    },
    eyebrow: "Regalo Open Day",
    title: "Condizioni del Regalo Open Day",
    lead: "Per le famiglie degli Open Day del 14 novembre e del 16 dicembre, con ingresso a settembre 2027.",
    offers: [
      { value: "15%", title: "di sconto sulla retta", body: "sul primo anno del tuo bambino, per l'ingresso a settembre 2027" },
      { value: "50%", title: "di sconto su NSAF e iscrizione annuale", body: "la metà di NSAF e iscrizione annuale" },
      { value: "5 anni", title: "protezione dall'inflazione", body: "I prezzi di oggi restano fissi: nessun aumento, qualunque sia l'inflazione." },
      { value: "18:30", title: "Doposcuola gratuito fino alle 18:30", body: "gratis per il primo anno, un valore fino a {afterSchoolValue} (tariffa standard {afterSchoolHour}/ora)" },
    ],
    how: {
      eyebrow: "Come assicurarti l'offerta",
      title: "{prebooking} per bambino/a, entro il 15 gennaio 2027",
      points: [
        "**Limitato ai primi {places} posti**, assegnati in ordine di pagamento ricevuto.",
        "Rimborsabile per intero fino al 30 gennaio 2027.",
        "Il 20 gennaio 2027 confermiamo quali classi apriranno, in base al numero di iscritti per fascia d'età. **Se la classe del vostro bambino è confermata, dal 31 gennaio i {prebooking} vengono trattenuti come NSAF e iscrizione e l'iscrizione diventa definitiva.** Se la classe non apre, vi rimborsiamo tutto.",
      ],
    },
    meeting: "Prenotate un colloquio",
    /* Cambia solo ciò che il documento della scuola chiede per questa pagina:
       qui le classi sono ancora da confermare. Anche la home dice Year 2
       (conferma della scuola, 17/12). */
    opening: {
      when: "Settembre 2027",
      title: "Apertura prevista da Nursery a Year 2",
      body: "Le classi vengono confermate il 20 gennaio. Il bus è in servizio e il consiglio dei genitori è attivo.",
      classes: "Apertura prevista a settembre 2027 da Nursery a Year 2; le classi vengono confermate il 20 gennaio. Le altre aprono un po' alla volta.",
    },
    /* Offerta spenta o scaduta. Chi ha già prenotato resta sulle sue condizioni. */
    closed: {
      title: { before: "L'offerta early bird è terminata", after: "Il Regalo Open Day è terminato" },
      lead: {
        before: "Il termine era il 14 dicembre 2026. Se hai già inviato la pre-prenotazione, valgono le condizioni che hai accettato.",
        after: "Il termine era il 15 gennaio 2027. Se hai già inviato la pre-prenotazione, valgono le condizioni che hai accettato.",
      },
      contact: "Per qualsiasi domanda scrivi a",
    },
    /* Se il modulo è fermo per un'emergenza, la prenotazione parte da una mail
       a info@: la scuola risponde con le istruzioni per il bonifico. */
    book: {
      cta: "Prenota il tuo posto",
      title: "Pre-prenota il tuo posto",
      lead: "Scrivici con nome del genitore, telefono, numero, mese e anno di nascita dei bambini. Ti rispondiamo con il contratto di pre-prenotazione, la causale e i dati per il bonifico. Il posto è valido quando abbiamo ricevuto sia il bonifico sia il contratto firmato, entrambi entro il 15 gennaio 2027.",
      emailCta: "Scrivi a info@cis-colico.com",
      note: "Se cliccando non si apre la posta, copia l'indirizzo qui sopra e scrivici dal tuo account email.",
      subject: "Pre-prenotazione Regalo Open Day",
      body: "Buongiorno,\nvorrei pre-prenotare un posto con il Regalo Open Day per l'ingresso a settembre 2027.\n\nNome e cognome del genitore:\nTelefono:\nNumero di bambini:\nMese e anno di nascita dei bambini:\n\nGrazie",
    },
    /* L'invito in fondo alla home finché l'offerta è aperta: l'azione
       principale è l'early bird, questo resta per chi entra più avanti
       (richiesta della scuola, 20/11). */
    interest: {
      eyebrow: "Pre-registrazione",
      title: "Entri dal 2028? Pre-registrati",
      lead: "Il Regalo Open Day vale per l'ingresso a settembre 2027. Se il tuo bambino inizia più avanti, compila la pre-registrazione: ti scriviamo prima degli altri e hai la precedenza in lista.",
      cta: "Compila la pre-registrazione",
      note: "Bastano pochi minuti e non ti impegna a nulla. Non è un'iscrizione.",
    },
  },
  en: {
    meta: {
      title: "Open Day gift · Colico International School",
      description: "15% off first-year tuition, 50% off NSAF and registration, price list frozen for five years, free after-school in the first year. For entry in September 2027.",
    },
    preview: "Preview: this page is not public yet.",
    hero: {
      eyebrow: "Open Day gift · First {places} places only",
      titleLines: ["Be among the first to choose Colico International School", "15% off first-year tuition"],
      sub: "50% off NSAF and registration, price list frozen for five years, free after-school in the first year. By 15 January 2027.",
      cta: "Book your place",
    },
    countdown: {
      label: "The Open Day gift ends in",
      units: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
      ended: "The Open Day gift has ended",
    },
    banner: {
      label: "Open Day gift",
      text: "15% off first-year tuition, 50% off NSAF and registration, a price list frozen for five years and free after-school in the first year. By 15 January 2027, for the first {places} places only.",
      link: "Book your place",
    },
    registration: {
      label: "Starting in September 2027?",
      text: "With the Open Day gift you get 15% off first-year tuition and 50% off NSAF and registration, for the first {places} places only and by 15 January 2027. If your child starts in 2028 or later, fill in the form below.",
      link: "Book with the Open Day gift",
    },
    eyebrow: "Open Day gift",
    title: "Open Day gift conditions",
    lead: "For the families of the 14 November and 16 December Open Days, for entry in September 2027.",
    offers: [
      { value: "15%", title: "off tuition", body: "on your child's first year, for entry in September 2027" },
      { value: "50%", title: "off NSAF and annual registration", body: "half of the NSAF and annual registration" },
      { value: "5 years", title: "inflation protection", body: "Today's prices stay fixed – no increases, whatever inflation does." },
      { value: "18:30", title: "Free after-school until 18:30", body: "free for the first year, worth up to {afterSchoolValue} (standard rate {afterSchoolHour}/hour)" },
    ],
    how: {
      eyebrow: "How to secure it",
      title: "{prebooking} per child, by 15 January 2027",
      points: [
        "**Limited to the first {places} places**, allocated in order of payment received.",
        "Fully refundable until 30 January 2027.",
        "On 20 January 2027 we confirm which classes open, based on enrolments per age group. **If your child's class is confirmed, from 31 January the {prebooking} counts as your NSAF and registration fee and enrolment becomes final.** If the class does not open, everything is refunded.",
      ],
    },
    meeting: "Book a meeting",
    opening: {
      when: "September 2027",
      title: "Opening planned from Nursery to Year 2",
      body: "Classes confirmed on 20 January. The bus is running and the parents' council is up.",
      classes: "Opening planned in September 2027 from Nursery to Year 2; classes confirmed on 20 January. Further year groups open progressively.",
    },
    closed: {
      title: { before: "The early-bird offer has ended", after: "The Open Day gift has ended" },
      lead: {
        before: "The deadline was 14 December 2026. If you have already sent your pre-booking, the conditions you accepted apply.",
        after: "The deadline was 15 January 2027. If you have already sent your pre-booking, the conditions you accepted apply.",
      },
      contact: "For any question write to",
    },
    book: {
      cta: "Book your place",
      title: "Pre-book your place",
      lead: "Write to us with the parent's name, phone number, and the number, month and year of birth of your children. We will reply with the pre-booking contract, your reference and the bank transfer details. Your place is valid once we have received both the transfer and the signed contract, both by 15 January 2027.",
      emailCta: "Write to info@cis-colico.com",
      note: "If clicking does not open your email, copy the address above and write to us from your email account.",
      subject: "Open Day gift pre-booking",
      body: "Hello,\nI would like to pre-book a place with the Open Day gift for entry in September 2027.\n\nParent's full name:\nPhone:\nNumber of children:\nChildren's month and year of birth:\n\nThank you",
    },
    interest: {
      eyebrow: "Pre-registration",
      title: "Starting in 2028 or later? Pre-register",
      lead: "The Open Day gift is for entry in September 2027. If your child starts later, fill in the pre-registration form and we'll write to you before anyone else, with priority on the list.",
      cta: "Complete your pre-registration",
      note: "It takes a few minutes and commits you to nothing. It isn't an enrolment.",
    },
  },
} satisfies Record<Lang, unknown>;

export type EarlyBirdCopy = (typeof earlyBirdCopy)[Lang];
