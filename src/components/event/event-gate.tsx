"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { eventOnSite } from "@/content/event";

const noop = () => () => {};

/** Ancora prima della fine dell'evento, secondo l'orologio del browser.
 *  Le pagine che lo usano sono statiche: la parte dell'evento c'è se al build
 *  l'evento non era passato (chi lo usa lo controlla con eventOnSite() lato
 *  server). Dopo la data il browser la nasconde da solo, senza rilascio; il
 *  primo rilascio successivo la toglie anche dall'HTML. Lato server vale
 *  sempre true, così l'idratazione combacia con l'HTML del build. */
export function useEventStillOpen(): boolean {
  return useSyncExternalStore(noop, () => eventOnSite(), () => true);
}

/** Mostra il contenuto solo finché l'evento non è passato (vedi sopra). */
export function EventGate({ children }: { children: ReactNode }) {
  return useEventStillOpen() ? children : null;
}
