import type { EarlyBirdCopy } from "@/content/early-bird";
import { BOOKING_ANCHOR, earlyBirdExpired } from "@/content/early-bird";

import { Section } from "../layout/section";
import { SectionHead } from "../section-head";

/* L'offerta non è aperta: non ancora accesa, o scaduta. Nessun comando per
   prenotare, solo la scadenza passata e un recapito. */
export function OfferClosed({ t }: { t: EarlyBirdCopy }) {
  const when = earlyBirdExpired() ? "after" : "before";
  return (
    <Section id={BOOKING_ANCHOR.slice(1)} tone="ivory">
      <SectionHead eyebrow="Colico International School" title={t.closed.title[when]} lead={t.closed.lead[when]} />
      <p className="text-fg-muted">
        {t.closed.contact} <a href="mailto:info@cis-colico.com" className="font-semibold text-bordeaux underline underline-offset-4">info@cis-colico.com</a>.
      </p>
    </Section>
  );
}
