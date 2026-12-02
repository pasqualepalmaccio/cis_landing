import type { Lang } from "@/content";
import { EVENT_QUERY, eventCopy, eventDate } from "@/content/event";

import { EventGate } from "../event/event-gate";
import { Section } from "../layout/section";
import { Magnetic } from "../motion/magnetic";
import { Reveal } from "../motion/reveal";
import { SectionHead } from "../section-head";
import { ButtonLink } from "../ui/button-link";
import { CARD } from "../ui/card";

/* L'evento in presenza, subito dopo l'apertura (record 2026-12-02): a sinistra
   titolo e testo, a destra la scheda con quando, ora e dove e l'invito, che
   apre il modulo con la casella dell'evento già spuntata. Chi la monta la
   mostra solo se eventOnSite() al build; dopo la data sparisce da sola. */
export function EventSection({ lang }: { lang: Lang }) {
  const t = eventCopy(lang).section;
  const facts = [
    { label: t.facts.date, value: eventDate(lang) },
    { label: t.facts.time, value: t.time },
    { label: t.facts.place, value: t.place },
  ];
  return (
    <EventGate>
      <Section id="evento" tone="ivory">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
          <SectionHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
          <Reveal>
            <div className={`rounded-[20px] border-t-4 border-t-gold-500 p-8 shadow-float ${CARD}`}>
              <dl>
                {facts.map((f) => (
                  <div key={f.label} className="flex items-baseline justify-between gap-4 border-b border-sand py-3 text-[15px]">
                    <dt className="font-label text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">{f.label}</dt>
                    <dd className="text-right font-display text-lg font-semibold text-heading">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-7">
                <Magnetic strength={0.4}>
                  <ButtonLink href={`/${lang}/registrazione?${EVENT_QUERY}=1`} arrow>
                    {t.cta}
                  </ButtonLink>
                </Magnetic>
              </div>
              <p className="mt-4 text-[13px] text-fg-muted">{t.note}</p>
            </div>
          </Reveal>
        </div>
      </Section>
    </EventGate>
  );
}
