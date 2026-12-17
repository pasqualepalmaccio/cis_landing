import { getDict, type Lang } from "@/content";
import { EARLY_BIRD } from "@/content/early-bird";
import { euro } from "@/lib/format";

/** I valori dei segnaposto dei testi early bird, nel formato della lingua.
 *  Nelle pagine niente importi del listino: la scuola li vuole solo nel PDF
 *  rette (30/11/2026). */
export const earlyBirdVars = (lang: Lang) => ({
  prebooking: euro(EARLY_BIRD.prebooking, lang),
  places: EARLY_BIRD.places,
  afterSchoolValue: euro(EARLY_BIRD.afterSchoolValue, lang),
  afterSchoolHour: euro(EARLY_BIRD.afterSchoolHour, lang),
});

/** Per i soli termini contrattuali, che citano il listino (punti 1 e 7): gli
 *  importi vengono dalle rette, se cambia il listino cambiano qui e va alzata
 *  TERMS_VERSION. */
export const termsVars = (lang: Lang) => {
  const [low, high] = getDict(lang).fees.tiers;
  return {
    ...earlyBirdVars(lang),
    nsaf: euro(low!.nsaf, lang),
    registration: euro(low!.registration, lang),
    combined: euro(low!.nsaf + low!.registration, lang),
    tuitionLow: euro(low!.tuition, lang),
    tuitionHigh: euro(high!.tuition, lang),
  };
};
export type EarlyBirdVars = ReturnType<typeof earlyBirdVars>;

/** Riempie i segnaposto fra graffe di un testo early bird. */
export const fillVars = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (whole, k: string) => (k in vars ? String(vars[k]) : whole));
