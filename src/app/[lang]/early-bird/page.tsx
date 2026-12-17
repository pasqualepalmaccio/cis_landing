import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { earlyBirdVars } from "@/lib/early-bird/vars";
import { EarlyBirdBanner } from "@/components/early-bird/banner";
import { BookingByEmail } from "@/components/early-bird/booking-by-email";
import { BookingSection } from "@/components/early-bird/booking-section";
import { EarlyBirdConditions } from "@/components/early-bird/conditions";
import { Countdown } from "@/components/early-bird/countdown";
import { OfferClosed } from "@/components/early-bird/offer-closed";
import { Hero } from "@/components/sections/hero";
import { HomeBody } from "@/components/sections/home-body";
import { getDict, isLang } from "@/content";
import { BOOKING_ANCHOR, EARLY_BIRD, earlyBirdCopy, earlyBirdExpired } from "@/content/early-bird";
import { fill } from "@/content/open-day";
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
  const vars = earlyBirdVars(lang);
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

  const opening = eb.opening;
  const body = {
    ...t,
    curriculum: { ...t.curriculum, compare: { ...t.curriculum.compare, opening: opening.classes } },
    timeline: { ...t.timeline, steps: t.timeline.steps.map((s) => (s.when === opening.when ? { ...s, title: opening.title, body: opening.body } : s)) },
  };
  const hero = { ...t.hero, ...eb.hero, eyebrow: fill(eb.hero.eyebrow, vars), titleLines: [...eb.hero.titleLines] };

  return (
    <>
      <Hero lang={lang} t={hero} ica={t.ica} ctaHref={BOOKING_ANCHOR} top={<Countdown deadline={EARLY_BIRD.deadline} t={eb.countdown} />} />
      <EarlyBirdConditions t={eb} vars={vars} />
      {form.enabled ? <BookingSection lang={lang} form={form} /> : <BookingByEmail t={eb.book} eyebrow={eb.eyebrow} />}
      <HomeBody lang={lang} t={body} beforeFees={<EarlyBirdBanner t={eb.banner} vars={vars} />} cta={{ href: BOOKING_ANCHOR, label: eb.book.cta }} />
    </>
  );
}
