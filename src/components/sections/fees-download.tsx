"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";

import type { Lang } from "@/content";
import { PRICE_DOWNLOAD, PRICE_PDF_HREF } from "@/content/price-download";
import { registrationCopy } from "@/content/registration";

import { control, Field } from "../form/field";

type State = "idle" | "open" | "sending" | "ready" | "invalid";
const noop = () => () => {};

/* Pulsante «Scarica rette e pagamenti» con il modulo che lo sblocca.
   Record: docs/decisioni/2026-11-30-scarica-rette.md
   Il PDF si consegna dopo ogni modulo valido, anche se il CRM non ha ancora
   ricevuto il contatto: il server tiene il tentativo e lo ritenta. Solo un
   modulo respinto dalla validazione (422/400) chiede di correggere. */
export function FeesDownload({ lang }: { lang: Lang }) {
  const t = PRICE_DOWNLOAD[lang];
  const updatesText = registrationCopy[lang].updates;
  const [state, setState] = useState<State>("idle");
  // Senza JavaScript il pulsante resta disattivato: un POST nativo andrebbe perso.
  const ready = useSyncExternalStore(noop, () => true, () => false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const fd = new FormData(e.currentTarget);
    const s = (k: string) => String(fd.get(k) ?? "").trim();
    const payload = {
      person: { firstName: s("first_name"), lastName: s("last_name"), email: s("email") },
      lang,
      privacyAck: fd.get("privacy_ack") === "on",
      wantsUpdates: fd.get("updates") === "on",
      ...(s("website") ? { website: s("website") } : {}),
    };
    setState("sending");
    let status = 0;
    try {
      const res = await fetch("/api/price-download", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      status = res.status;
    } catch (error) {
      console.warn("[rette] invio non riuscito", error);
    }
    if (status === 422 || status === 400 || status === 413) return setState("invalid");
    // Niente apertura automatica: dopo un await il browser la blocca come popup.
    setState("ready");
  }

  if (state === "idle") {
    return (
      <button type="button" disabled={!ready} onClick={() => setState("open")} className="inline-flex items-center gap-2 rounded-full bg-cta px-6 py-3.5 font-bold text-navy-900 transition-colors hover:bg-cta-hover disabled:opacity-60">
        {t.open}
      </button>
    );
  }

  if (state === "ready") {
    return (
      <div role="status" className="rounded-2xl border border-gold-500 bg-gold-500/10 p-6">
        <p className="font-display text-2xl text-gold-300">{t.readyTitle}</p>
        <p className="mt-2 text-cream/90">{t.readyBody}</p>
        <a href={PRICE_PDF_HREF} target="_blank" rel="noopener" className="mt-5 inline-flex rounded-full bg-cta px-6 py-3 font-bold text-navy-900 transition-colors hover:bg-cta-hover">
          {t.download}
        </a>
        {t.langNote && <p className="mt-3 text-sm text-mist">{t.langNote}</p>}
      </div>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="relative space-y-5 rounded-2xl border border-line p-6 sm:p-8">
      <div>
        <h3 className="font-display text-2xl text-gold-300">{t.title}</h3>
        <p className="mt-2 text-[15px] text-mist">{t.lead}</p>
        {t.langNote && <p className="mt-1 text-sm text-mist">{t.langNote}</p>}
      </div>
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.firstName} htmlFor="pd_first" required><input id="pd_first" name="first_name" autoComplete="given-name" required maxLength={100} className={control} /></Field>
        <Field label={t.lastName} htmlFor="pd_last" required><input id="pd_last" name="last_name" autoComplete="family-name" required maxLength={100} className={control} /></Field>
      </div>
      <Field label={t.email} htmlFor="pd_email" required><input id="pd_email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} className={control} /></Field>
      <label className="flex cursor-pointer items-start gap-4">
        <input type="checkbox" name="privacy_ack" required className="mt-1 size-5 shrink-0 accent-gold-500" />
        <span className="text-sm leading-relaxed text-mist">
          {t.privacy}<Link href={`/${lang}/privacy`} target="_blank" className="font-semibold text-gold-300 underline underline-offset-4">{t.privacyLink}</Link>
        </span>
      </label>
      <label className="flex cursor-pointer items-start gap-4">
        <input type="checkbox" name="updates" className="mt-1 size-5 shrink-0 accent-gold-500" />
        <span className="text-sm leading-relaxed text-mist">{updatesText}</span>
      </label>
      <p className="text-[13px] leading-relaxed text-mist">{t.notice}</p>
      {state === "invalid" && (
        <p role="alert" className="rounded-xl border border-bordeaux bg-bordeaux/25 p-4 text-sm text-cream">{t.invalid}</p>
      )}
      <button type="submit" disabled={!ready || state === "sending"} className="w-full rounded-full bg-cta px-6 py-3.5 font-bold text-navy-900 transition-colors hover:bg-cta-hover disabled:opacity-60 sm:w-auto">
        {state === "sending" ? t.sending : t.submit}
      </button>
    </form>
  );
}
