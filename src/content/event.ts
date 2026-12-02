import { localeOf } from "@/lib/format";

import type { Lang } from "./index";
import { openDayCopy } from "./open-day";

/* Il Meet & Discover CIS del 16 dicembre 2026 (richiesta del cliente, 2/12/2026).
   Una sezione in home, subito dopo l'apertura, e una casella facoltativa nel
   modulo di pre-registrazione: lo scopo è far pre-registrare le famiglie e
   farle venire all'incontro quel giorno. Non usa il modulo eventi del CRM:
   niente turni né posti contati, quindi niente «prenota», solo «Sono
   interessato» e una risposta in più che arriva al CRM.
   Record: docs/decisioni/2026-12-02-interessato-prezzi-evento.md

   I testi ricalcano il primo Meet & Discover (decisione del titolare): nome,
   titolo e testo si leggono da open-day.ts, non sono copiati qui. La data, l'ora
   e il luogo stanno solo qui sotto. */
/** Tutte le date di evento che la landing accetta in `eventAttendance`. È lo
 *  specchio di PREREG_EVENTS del CRM e, come quello, NON si accorcia mai: un
 *  evento passato resta qui. Una pagina aperta prima di un rilascio (o servita
 *  da una cache) può ancora mandare la data vecchia, e un 422 della landing non
 *  salverebbe nemmeno il tentativo. Per un evento nuovo: prima la data in
 *  PREREG_EVENTS del CRM, poi qui in fondo, poi EVENT.date. */
export const KNOWN_EVENT_DATES = ["2026-12-16"] as const;
export type KnownEventDate = (typeof KNOWN_EVENT_DATES)[number];

type EventConfig = { ENABLED: boolean; date: KnownEventDate; until: string; time: string | null; place: string | null };

export const EVENT: EventConfig = {
  /** Interruttore unico: spento, spariscono insieme la sezione in home e la
   *  casella nel modulo, e il modulo non manda più il campo al CRM. */
  ENABLED: true,
  /** Il valore che la casella manda al CRM (`eventAttendance`): deve essere in
   *  KNOWN_EVENT_DATES, altrimenti non compila. */
  date: "2026-12-16",
  /** Fino a quando si propone: tutta la giornata dell'evento, ora di Roma. */
  until: "2026-12-16T23:59:59+01:00",
  /** Ora e luogo non ancora confermati (2/12/2026): finché sono null la sezione
   *  e la conferma dicono che saranno comunicati a breve. Quando arrivano si
   *  scrivono qui, per esempio "09:30" e "Itaka lounge, Via Montecchio Nord 21,
   *  Colico", e compaiono da soli. */
  time: null,
  place: null,
};

/** Il parametro dell'indirizzo con cui la sezione evento apre il modulo con
 *  la casella già spuntata: /it/registrazione?evento=1 */
export const EVENT_QUERY = "evento";

/** Sezione e casella si propongono solo con l'interruttore acceso e fino alla
 *  fine della giornata dell'evento. */
export function eventOnSite(now: Date = new Date()): boolean {
  return EVENT.ENABLED && now.getTime() <= new Date(EVENT.until).getTime();
}

/* A mezzogiorno di Roma, per non cambiare giorno con il fuso. */
const noon = () => new Date(`${EVENT.date}T12:00:00+01:00`);

/** «mercoledì 16 dicembre 2026», «Wednesday, 16 December 2026». */
export function eventDate(lang: Lang): string {
  return new Intl.DateTimeFormat(localeOf(lang), { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(noon());
}

/** «16 dicembre», «16 December»: per le frasi brevi. */
export function eventDay(lang: Lang): string {
  return new Intl.DateTimeFormat(localeOf(lang), { timeZone: "Europe/Rome", day: "numeric", month: "long" }).format(noon());
}

/* {name} è il nome dell'evento (da open-day.ts), {day} il giorno, {time} e
   {place} l'ora e il luogo quando ci sono. */
const it = {
  section: {
    facts: { date: "Quando", time: "Ora", place: "Dove" },
    soon: "Orario e luogo saranno comunicati a breve.",
    cta: "Sono interessato",
    note: "Compila la pre-registrazione: la partecipazione al {name} è già spuntata.",
  },
  form: {
    label: "Partecipo al {name} del {day}",
    sub: "Facoltativo. Ci aiuta a organizzare la giornata.",
  },
  /** Riga in più nella conferma, solo con la pre-registrazione registrata (201). */
  delivered: {
    soon: "Ti aspettiamo al {name} del {day}. Orario e luogo te li comunicheremo a breve.",
    known: "Ti aspettiamo al {name} del {day} alle {time}: {place}.",
  },
};

export type EventCopy = typeof it;

const en: EventCopy = {
  section: {
    facts: { date: "When", time: "Time", place: "Where" },
    soon: "Time and venue will be announced soon.",
    cta: "I'm interested",
    note: "Fill in the pre-registration form: attending {name} is already ticked.",
  },
  form: {
    label: "I'll attend {name} on {day}",
    sub: "Optional. It helps us organise the day.",
  },
  delivered: {
    soon: "We look forward to seeing you at {name} on {day}. We'll let you know the time and venue soon.",
    known: "We look forward to seeing you at {name} on {day} at {time}: {place}.",
  },
};

/** Testi pronti per la pagina: nome, giorno, ora e luogo già inseriti. */
export function eventCopy(lang: Lang) {
  const c = { it, en }[lang];
  const od = openDayCopy[lang];
  const vars: Record<string, string> = { name: od.eyebrow, day: eventDay(lang), time: EVENT.time ?? "", place: EVENT.place ?? "" };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
  const known = EVENT.time !== null && EVENT.place !== null;
  return {
    /** Testata ricalcata dal primo Meet & Discover. */
    head: { eyebrow: od.eyebrow, titleLines: [od.title, od.titleEm], lead: od.lead },
    section: { ...c.section, note: fill(c.section.note) },
    /** Righe della scheda: la data sempre, ora e luogo solo quando ci sono. */
    facts: [
      { label: c.section.facts.date, value: eventDate(lang) },
      ...(EVENT.time !== null ? [{ label: c.section.facts.time, value: EVENT.time }] : []),
      ...(EVENT.place !== null ? [{ label: c.section.facts.place, value: EVENT.place }] : []),
    ],
    /** La frase «a breve», finché manca anche solo uno dei due. */
    soon: known ? null : c.section.soon,
    form: { label: fill(c.form.label), sub: c.form.sub },
    delivered: fill(known ? c.delivered.known : c.delivered.soon),
  };
}
