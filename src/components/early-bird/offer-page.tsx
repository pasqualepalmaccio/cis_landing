import { Hero } from "@/components/sections/hero";
import { HomeBody } from "@/components/sections/home-body";
import { getDict, type Lang } from "@/content";
import { BOOKING_ANCHOR, EARLY_BIRD, earlyBirdCopy } from "@/content/early-bird";
import { fill } from "@/content/open-day";
import type { FormSwitch } from "@/lib/early-bird/switch";
import { earlyBirdVars } from "@/lib/early-bird/vars";

import { EarlyBirdBanner } from "./banner";
import { BookingByEmail } from "./booking-by-email";
import { BookingSection } from "./booking-section";
import { EarlyBirdConditions } from "./conditions";
import { Countdown } from "./countdown";

/* La pagina a offerta aperta. La usano /early-bird, quando l'interruttore è
   acceso, e /anteprima, che la fa vedere prima con il modulo che non invia. */
export function OfferPage({ lang, form }: { lang: Lang; form: FormSwitch }) {
  const t = getDict(lang);
  const eb = earlyBirdCopy[lang];
  const vars = earlyBirdVars(lang);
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
