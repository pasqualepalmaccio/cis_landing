import { db } from "@/lib/db";
import { jobAuthorized } from "@/lib/ip";
import { pendingCounts, retryDue } from "@/lib/preregistration/attempts";
import { crmLastReconciliation, existsInCrm, type AttemptKind } from "@/lib/preregistration/crm";

/* Job pianificato (Coolify, ogni 10 minuti). Fa tre cose e risponde 500 se
   qualcosa richiede una persona, così il task fallisce e scatta la notifica:
   1. ritenta i tentativi non terminali;
   2. verifica nel CRM i consegnati e cancella il payload solo dei verificati
      da più di 30 giorni; un consegnato che il CRM non ha più torna «failed»;
   3. controlla che il CRM stia ancora riconciliando (controllo reciproco). */

export const dynamic = "force-dynamic";

const HOUR = 3600_000;

export async function POST(request: Request) {
  if (!jobAuthorized(request)) return new Response(null, { status: 401 });
  const sql = await db();
  const figures: Record<string, number | string> = {};

  Object.assign(figures, await retryDue(sql));

  const toVerify = await sql<{ id: string; kind: AttemptKind }[]>`
    select id, kind from preregistration_attempts where status = 'delivered' and verified_at is null and delivered_at < now() - interval '10 minutes' order by delivered_at limit 50`;
  let verified = 0;
  let lost = 0;
  let unknown = 0;
  for (const { id, kind } of toVerify) {
    const exists = await existsInCrm(id, kind);
    if (exists === true) {
      await sql`update preregistration_attempts set verified_at = now() where id = ${id}`;
      verified++;
    } else if (exists === false) {
      // Consegnato ma assente nel CRM (ripristino, cancellazione): si rimanda.
      await sql`update preregistration_attempts set status = 'failed', last_error = 'consegnato ma assente nel CRM', next_attempt_at = now() where id = ${id}`;
      console.error(`[preregistrazione] ${id} risultava consegnato ma il CRM non lo ha: rimesso in coda`);
      lost++;
    } else unknown++;
  }
  Object.assign(figures, { verificati: verified, persiNelCrm: lost, verificaNonRiuscita: unknown });

  const purged = await sql`
    update preregistration_attempts set payload = null, payload_purged_at = now()
    where status = 'delivered' and verified_at is not null and delivered_at < now() - interval '30 days' and payload is not null`;
  figures.payloadCancellati = purged.count;

  const { overdue, rejected } = await pendingCounts(sql);
  figures.inRitardo = overdue;
  figures.respinti = rejected;
  const openDay = await pendingCounts(sql, "open-day");
  figures.openDayInRitardo = openDay.overdue;
  figures.openDayRespinte = openDay.rejected;
  const earlyBird = await pendingCounts(sql, "early-bird");
  figures.earlyBirdInRitardo = earlyBird.overdue;
  figures.earlyBirdRespinte = earlyBird.rejected;
  figures.earlyBirdNonValide = earlyBird.invalid;
  const checkIn = await pendingCounts(sql, "check-in");
  figures.presenzeInRitardo = checkIn.overdue;
  figures.presenzeRespinte = checkIn.rejected;
  const prices = await pendingCounts(sql, "price-download");
  figures.retteInRitardo = prices.overdue;
  figures.retteRespinte = prices.rejected;

  const last = await crmLastReconciliation();
  const crmStale = !last || Date.now() - last.getTime() > 2 * HOUR;
  figures.ultimaRiconciliazioneCrm = last?.toISOString() ?? "mai";

  const problems = [
    overdue > 0 && `${overdue} pre-registrazioni non consegnate da più di un'ora`,
    rejected > 0 && `${rejected} pre-registrazioni respinte dal CRM da controllare`,
    lost > 0 && `${lost} pre-registrazioni sparite dal CRM e rimesse in coda`,
    crmStale && "il CRM non riconcilia le pre-registrazioni da più di 2 ore",
    openDay.overdue > 0 && `${openDay.overdue} iscrizioni all'Open Day non consegnate da più di 15 minuti`,
    openDay.rejected > 0 && `${openDay.rejected} iscrizioni all'Open Day respinte dal CRM (evento chiuso o dati non validi): le famiglie vanno contattate`,
    earlyBird.overdue > 0 && `${earlyBird.overdue} pre-prenotazioni early bird non consegnate da più di 15 minuti`,
    earlyBird.rejected > 0 && `${earlyBird.rejected} pre-prenotazioni early bird respinte dal CRM: le famiglie vanno contattate`,
    earlyBird.invalid > 0 && `${earlyBird.invalid} invii early bird non validi salvati: controlla i campi e contatta le famiglie`,
    checkIn.overdue > 0 && `${checkIn.overdue} presenze all'ingresso non consegnate da più di 5 minuti`,
    prices.overdue > 0 && `${prices.overdue} richieste del PDF rette non consegnate al CRM da più di un'ora`,
    prices.rejected > 0 && `${prices.rejected} richieste del PDF rette respinte dal CRM: i contatti vanno inseriti a mano`,
    checkIn.rejected > 0 && `${checkIn.rejected} presenze all'ingresso respinte dal CRM (evento non pubblicato o dati non validi): quelle persone vanno registrate a mano`,
  ].filter(Boolean);
  if (problems.length) console.error(`[preregistrazione] job: ${problems.join("; ")}`);
  return Response.json({ ok: problems.length === 0, problems, figures }, { status: problems.length ? 500 : 200 });
}
