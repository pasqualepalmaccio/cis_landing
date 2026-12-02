import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EarlyBirdBanner } from "@/components/early-bird/banner";
import { RegistrationForm } from "@/components/form/registration-form";
import { Container } from "@/components/layout/container";
import { PageHead } from "@/components/layout/page-head";
import { Reveal } from "@/components/motion/reveal";
import { isLang } from "@/content";
import { EARLY_BIRD_PATH, earlyBirdCopy, earlyBirdOnSite } from "@/content/early-bird";
import { eventCopy, eventOnSite } from "@/content/event";
import { registrationCopy } from "@/content/registration";
import { earlyBirdVars } from "@/lib/early-bird/vars";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/registrazione">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = registrationCopy[lang].meta;
  return pageMetadata(lang, "/registrazione", t);
}

export default async function RegistrationPage({ params }: PageProps<"/[lang]/registrazione">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = registrationCopy[lang];
  /* La casella dell'evento del 16/12: si valuta al build come l'early bird;
     dopo la data il browser la nasconde da solo (record 2026-12-02). */
  const ev = eventOnSite() ? eventCopy(lang) : null;

  return (
    <>
      <PageHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      {/* Quando il sito richiama l'offerta, chi entra nel 2027 viene
          mandato all'early bird; si valuta al build (vedi la home). */}
      {earlyBirdOnSite() && (
        <div className="mb-10">
          <EarlyBirdBanner t={earlyBirdCopy[lang].registration} vars={earlyBirdVars(lang)} href={`/${lang}${EARLY_BIRD_PATH}`} />
        </div>
      )}
      <Container>
        <Reveal className="mb-8 rounded-3xl border border-line bg-gradient-to-br from-navy-800 to-navy-900 p-8">
          <h2 className="font-display text-2xl text-gold-300">{t.why.title}</h2>
          <ul className="mt-5 space-y-2 text-mist">
            {t.why.items.map((item) => (
              <li key={item} className="relative pl-6">
                <span className="absolute left-0 text-gold-500">✦</span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-line pt-5 text-sm italic text-mist">{t.why.caveat}</p>
        </Reveal>
        <RegistrationForm lang={lang} t={t} event={ev ? { ...ev.form, delivered: ev.delivered } : null} />
      </Container>
    </>
  );
}
