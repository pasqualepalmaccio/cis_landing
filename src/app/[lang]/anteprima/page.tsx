import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { OfferPage } from "@/components/early-bird/offer-page";
import { control, Field } from "@/components/form/field";
import { Container } from "@/components/layout/container";
import { isLang } from "@/content";
import { PREVIEW_COOKIE, previewAllowed } from "@/lib/early-bird/preview-access";

import { openPreview } from "./actions";

/* Anteprima del Regalo Open Day per la scuola, con password. Mostra la pagina
   com'è a offerta aperta, senza aprirla: il modulo non invia nulla e
   l'interruttore non cambia. Fuori dai motori di ricerca e da ogni menu. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anteprima · Colico International School", robots: { index: false, follow: false } };

const COPY = {
  it: { title: "Anteprima riservata", lead: "Inserisci la password che hai ricevuto.", label: "Password", cta: "Entra", wrong: "Password non corretta. Riprova.", note: "Anteprima: il modulo non invia nulla" },
  en: { title: "Private preview", lead: "Enter the password you received.", label: "Password", cta: "Enter", wrong: "Wrong password. Please try again.", note: "Preview: the form does not send anything" },
};

export default async function PreviewPage({ params, searchParams }: PageProps<"/[lang]/anteprima">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = COPY[lang];

  if (previewAllowed((await cookies()).get(PREVIEW_COOKIE)?.value)) {
    return (
      <>
        <OfferPage lang={lang} form={{ published: true, enabled: true, preview: true, missing: [] }} />
        <p role="note" className="fixed inset-x-0 bottom-0 z-40 bg-gold-500 px-4 py-2 text-center text-sm font-semibold text-navy-900">{t.note}</p>
      </>
    );
  }

  const wrong = (await searchParams).errore !== undefined;
  return (
    <section className="tone-navy flex min-h-svh items-center bg-navy-950 py-32">
      <Container>
        <h1 className="font-display text-4xl font-semibold text-white sm:text-5xl">{t.title}</h1>
        <p className="mt-4 text-cream/85">{t.lead}</p>
        <form action={openPreview} className="mt-8 max-w-sm space-y-5">
          <input type="hidden" name="lang" value={lang} />
          <Field label={t.label} htmlFor="password">
            <input id="password" name="password" type="password" required autoComplete="current-password" autoCapitalize="none" aria-describedby={wrong ? "errore" : undefined} className={control} />
          </Field>
          {wrong ? <p id="errore" role="alert" className="text-sm font-semibold text-gold-300">{t.wrong}</p> : null}
          <button type="submit" className="w-full rounded-full bg-cta px-8 py-4 text-lg font-bold text-navy-900 transition-colors hover:bg-cta-hover">{t.cta}</button>
        </form>
      </Container>
    </section>
  );
}
