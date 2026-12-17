import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OfferClosed } from "@/components/early-bird/offer-closed";
import { OfferPage } from "@/components/early-bird/offer-page";
import { Hero } from "@/components/sections/hero";
import { HomeBody } from "@/components/sections/home-body";
import { getDict, isLang } from "@/content";
import { EARLY_BIRD, earlyBirdCopy, earlyBirdExpired } from "@/content/early-bird";
import { earlyBirdFormSwitch } from "@/lib/early-bird/switch";
import { pageMetadata } from "@/lib/metadata";

/* La pagina early bird è il sito principale con un'apertura che annuncia
   l'offerta, le condizioni subito dopo e un banner prima delle rette. Il
   resto (curricolo, sede, rette, percorso) è lo stesso della home. Ogni
   azione della pagina porta alla sezione di prenotazione (#prenota).
   Finché è un'anteprima è fuori dai motori di ricerca.
   A offerta spenta o scaduta (interruttore) resta il sito, con la sezione che
   dice che l'offerta è chiusa. Si calcola a ogni richiesta: una pagina fatta al
   build mostrerebbe il modulo anche dopo la scadenza. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/early-bird">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const eb = earlyBirdCopy[lang];
  const { published } = earlyBirdFormSwitch();
  const when = earlyBirdExpired() ? "after" : "before";
  const meta = pageMetadata(lang, "/early-bird", published ? eb.meta : { title: `${eb.closed.title[when]} · Colico International School`, description: eb.closed.lead[when] });
  return EARLY_BIRD.PREVIEW || !published ? { ...meta, robots: { index: false, follow: false } } : meta;
}

export default async function EarlyBirdPage({ params }: PageProps<"/[lang]/early-bird">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const eb = earlyBirdCopy[lang];
  const form = earlyBirdFormSwitch();
  if (!form.published) {
    return (
      <>
        <Hero lang={lang} t={t.hero} ica={t.ica} />
        <OfferClosed t={eb} />
        <HomeBody lang={lang} t={t} />
      </>
    );
  }

  return <OfferPage lang={lang} form={form} />;
}
