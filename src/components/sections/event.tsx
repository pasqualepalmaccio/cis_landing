import type { Lang } from "@/content";
import { EVENT_QUERY, eventCopy } from "@/content/event";

import { EventGate } from "../event/event-gate";
import { Section } from "../layout/section";
import { Magnetic } from "../motion/magnetic";
import { Reveal } from "../motion/reveal";
import { SectionHead } from "../section-head";
import { ButtonLink } from "../ui/button-link";
import { CARD } from "../ui/card";

/* Il Meet & Discover CIS del 16 dicembre, subito dopo l'apertura (record
   2026-12-02): a sinistra la testata ricalcata dal primo Meet & Discover, a
   destra la scheda con la data, ora e luogo (o la frase «a breve» finché non
   ci sono) e l'invito, che apre il modulo con la casella già spuntata. Chi la
   monta la mostra solo se eventOnSite() al build; dopo la data sparisce da sola. */
export function EventSection({ lang }: { lang: Lang }) {
  const t = eventCopy(lang);
  return (
    <EventGate>
      <Section id="evento" tone="ivory">
        <div className="grid items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-x-16">
          <SectionHead eyebrow={t.head.eyebrow} title={t.head.titleLines} lead={t.head.lead} />
          <Reveal>
            <div className={`rounded-[20px] border-t-4 border-t-gold-500 p-8 shadow-float ${CARD}`}>
              <dl>
                {t.facts.map((f) => (
                  <div key={f.label} className="flex items-baseline justify-between gap-4 border-b border-sand py-3 text-[15px]">
                    <dt className="font-label text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">{f.label}</dt>
                    <dd className="text-right font-display text-lg font-semibold text-heading">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {t.soon && <p className="border-b border-sand py-3 text-[15px] text-fg-muted">{t.soon}</p>}
              <div className="mt-7">
                <Magnetic strength={0.4}>
                  <ButtonLink href={`/${lang}/registrazione?${EVENT_QUERY}=1`} arrow>
                    {t.section.cta}
                  </ButtonLink>
                </Magnetic>
              </div>
              <p className="mt-4 text-[13px] text-fg-muted">{t.section.note}</p>
            </div>
          </Reveal>
        </div>
      </Section>
    </EventGate>
  );
}
