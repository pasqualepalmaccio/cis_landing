import { localeOf } from "@/lib/format";

import type { Lang } from "./index";

/* L'evento in presenza del 16 dicembre 2026 (richiesta del cliente, 2/12/2026).
   Una sezione in home, subito dopo l'apertura, e una casella facoltativa nel
   modulo di pre-registrazione: lo scopo è far pre-registrare le famiglie e
   farle venire a Colico quel giorno. Non è un Meet & Discover: niente turni,
   posti o pagina a parte, solo una risposta in più che arriva al CRM.
   Record: docs/decisioni/2026-12-02-interessato-prezzi-evento.md

   I testi fra parentesi quadre sono SEGNAPOSTO: ora, luogo e programma non li
   abbiamo ancora. La data non si scrive nei testi: sta solo qui sotto e i testi
   la ricevono con {date}. */
export const EVENT = {
  /** Interruttore unico: spento, spariscono insieme la sezione in home e la
   *  casella nel modulo, e il modulo non manda più il campo al CRM. */
  ENABLED: true,
  /** Il valore che arriva al CRM (`eventAttendance`): deve essere fra quelli
   *  che il CRM conosce (PREREG_EVENTS), altrimenti risponde 422. */
  date: "2026-12-16",
  /** Fino a quando si propone: tutta la giornata dell'evento, ora di Roma. */
  until: "2026-12-16T23:59:59+01:00",
} as const;

/** Il parametro dell'indirizzo con cui la sezione evento apre il modulo con
 *  la casella già spuntata: /it/registrazione?evento=1 */
export const EVENT_QUERY = "evento";

/** Sezione e casella si propongono solo con l'interruttore acceso e fino alla
 *  fine della giornata dell'evento. */
export function eventOnSite(now: Date = new Date()): boolean {
  return EVENT.ENABLED && now.getTime() <= new Date(EVENT.until).getTime();
}

/** La data dell'evento nel formato della lingua: «mercoledì 16 dicembre 2026»,
 *  «Wednesday, 16 December 2026». A mezzogiorno di Roma, per non cambiare
 *  giorno con il fuso. */
export function eventDate(lang: Lang, weekday = true): string {
  return new Intl.DateTimeFormat(localeOf(lang), {
    timeZone: "Europe/Rome",
    ...(weekday ? { weekday: "long" as const } : {}),
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${EVENT.date}T12:00:00+01:00`));
}

/** «16 dicembre», «16 December»: per le frasi brevi. */
export function eventDay(lang: Lang): string {
  return new Intl.DateTimeFormat(localeOf(lang), { timeZone: "Europe/Rome", day: "numeric", month: "long" }).format(new Date(`${EVENT.date}T12:00:00+01:00`));
}

const it = {
  section: {
    eyebrow: "Evento in presenza",
    title: "Ti aspettiamo a Colico il {day}",
    lead: "[COSA SUCCEDE ALL'EVENTO: DA CONFERMARE]",
    facts: {
      date: "Quando",
      time: "Ora",
      place: "Dove",
    },
    time: "[ORA DA CONFERMARE]",
    place: "[LUOGO DA CONFERMARE]",
    cta: "Sono interessato",
    note: "Compila la pre-registrazione: la partecipazione all'evento è già spuntata.",
  },
  form: {
    label: "Partecipo all'evento del {day} a Colico",
    sub: "Facoltativo. Ci aiuta a organizzare la giornata.",
  },
  /** Riga in più nella conferma, solo con la pre-registrazione registrata (201). */
  delivered: "Ti aspettiamo {date}, [ORA DA CONFERMARE], [LUOGO DA CONFERMARE].",
};

export type EventCopy = typeof it;

const en: EventCopy = {
  section: {
    eyebrow: "In-person event",
    title: "Join us in Colico on {day}",
    lead: "[WHAT HAPPENS AT THE EVENT: TO BE CONFIRMED]",
    facts: {
      date: "When",
      time: "Time",
      place: "Where",
    },
    time: "[TIME TO BE CONFIRMED]",
    place: "[VENUE TO BE CONFIRMED]",
    cta: "I'm interested",
    note: "Fill in the pre-registration form: attending the event is already ticked.",
  },
  form: {
    label: "I'll attend the event in Colico on {day}",
    sub: "Optional. It helps us organise the day.",
  },
  delivered: "We look forward to seeing you on {date}, [TIME TO BE CONFIRMED], [VENUE TO BE CONFIRMED].",
};

/** Testi con {date} e {day} già riempiti dalla costante. */
export function eventCopy(lang: Lang): EventCopy {
  const c = { it, en }[lang];
  const fillDates = (s: string) => s.replaceAll("{date}", eventDate(lang)).replaceAll("{day}", eventDay(lang));
  return {
    section: { ...c.section, title: fillDates(c.section.title) },
    form: { ...c.form, label: fillDates(c.form.label) },
    delivered: fillDates(c.delivered),
  };
}
