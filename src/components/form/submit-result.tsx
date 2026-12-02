import type { RegistrationCopy } from "@/content/registration";

import type { SubmitState } from "./use-submit";

/* L'esito dell'invio, sempre con il contatto alternativo: anche un esito
   positivo può lasciare un dubbio, e il genitore deve sapere a chi scrivere. */
/* `extra`: una riga in più SOLO con l'esito registrato (201), ad esempio
   «Ti aspettiamo il 16 dicembre…». Con 202 resta il messaggio di sempre. */
export function SubmitResult({ state, t, extra }: { state: SubmitState; t: RegistrationCopy["result"]; extra?: string }) {
  if (state === "idle" || state === "sending") return null;
  const good = state === "delivered" || state === "queued";
  const [title, body] = {
    delivered: [t.deliveredTitle, t.deliveredBody],
    queued: [t.queuedTitle, t.queuedBody],
    error: [t.errorTitle, t.errorBody],
    invalid: [t.invalidTitle, t.invalidBody],
  }[state];
  return (
    <div role={good ? "status" : "alert"} className={`rounded-2xl border p-5 text-sm ${good ? "border-gold-500 bg-gold-500/10" : "border-bordeaux bg-bordeaux/25"}`}>
      <p className="font-semibold text-gold-300">{title}</p>
      <p className="mt-1 text-cream/90">
        {body} {t.contact}{" "}
        <a href="mailto:info@cis-colico.com" className="font-semibold text-gold-300 underline underline-offset-4">
          info@cis-colico.com
        </a>
        .
      </p>
      {state === "delivered" && extra ? <p className="mt-2 font-semibold text-cream/90">{extra}</p> : null}
    </div>
  );
}
