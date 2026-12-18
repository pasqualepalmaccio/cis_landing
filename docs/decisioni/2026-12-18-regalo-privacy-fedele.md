# Regalo Open Day: informativa fedele al codice (WhatsApp, Calendly, Google Drive)

Data: 2026-12-18 · Classe: **R3** (produzione + dati personali) · Segue e integra `2026-12-17-regalo-open-day.md`.

## Premessa: l'audit di partenza era su una base vecchia

Il lavoro è stato commissionato partendo da un audit secondo cui la variante «regalo», la
casella WhatsApp e l'informativa non esistevano. In realtà **erano già in produzione**
(`origin/main`, commit `d719bf1` e `3a94299`, sessione del 17/12): modulo con solo mese e
anno di nascita, offerta spenta, casella WhatsApp, informativa integrata dietro flag,
anteprima con password. L'audit era stato fatto sul `main` locale, **indietro di due commit**
rispetto a `origin/main`. Perciò non si è ricostruito nulla da zero: si è lavorato sulla
punta reale di produzione (worktree da `origin/main`), correggendo solo ciò che il testo
legale diceva e il codice non faceva (I6).

## Cosa è costruito in questo intervento (solo landing, dietro flag)

1. **WhatsApp = permesso di contatto, non marketing.** La scuola ha chiarito (18/12) che la
   casella è solo il permesso di essere contattati via WhatsApp, come il già esistente
   `phoneContactOk` sulle iscrizioni all'evento, **non** un canale di invii promozionali.
   - Informativa (`src/content/legal/open-day-gift.ts`): il paragrafo prometteva «aggiornamenti
     e informazioni via WhatsApp» con revoca tramite «STOP». Riscritto in «possiamo
     contattarti via WhatsApp … È un permesso di contatto, non un servizio di invii automatici
     o promozionali», revoca scrivendo a info@. Tolte le promesse (invii, «STOP») che il
     sistema non mantiene. IT ed EN allineati.
   - Etichetta della casella nel modulo (`src/content/early-bird-form.ts`): da «ricevere
     aggiornamenti … via WhatsApp» a «essere contattato/a anche via WhatsApp». IT ed EN.
   - `WHATSAPP_TEXT_VERSION` portato a `2026-12-18`.
   - **Non** sono stati costruiti invii WhatsApp: non esistono e non sono previsti.

2. **Calendly e Google Drive dietro flag propri, spenti.** L'intera sezione gift è già
   invisibile finché l'informativa non è approvata (`OPEN_DAY_GIFT_PRIVACY_APPROVED_ON`). Ma
   Calendly e l'archiviazione su Drive **non esistono come funzioni**: descriverle, anche dopo
   l'approvazione, dichiarerebbe trattamenti inesistenti. Aggiunti due interruttori in
   `open-day-gift.ts`, entrambi spenti:
   - `OPEN_DAY_GIFT_CALENDLY_URL` (null): finché è null il paragrafo Calendly dell'informativa
     non compare **e** il link ai colloqui non compare in pagina. Il link che era cablato
     (`calendly.com/cis-colico-info/30min`) era **indovinato**, non confermato dalla scuola:
     rimosso da `early-bird.ts`; `conditions.tsx` ora mostra il link solo se l'URL vero è
     impostato.
   - `OPEN_DAY_GIFT_DRIVE_READY` (false): finché è false l'informativa dice che il contratto è
     conservato dalla scuola (con commercialista e 10 anni), **senza** affermare la cartella
     riservata del Google Drive, che non è ancora predisposta. La frase sul Drive compare solo
     quando la cartella e gli accessi esistono.

## Le tre promesse della scuola e il loro stato

| Promessa | Stato nel codice |
|---|---|
| 1. Colloqui su account Calendly (info@cis-colico.com) | **Sospesa.** Manca l'URL vero. Testo e link dietro `OPEN_DAY_GIFT_CALENDLY_URL` (spento). Nessun dato passa a Calendly dal sito. |
| 2. Contratto firmato su Google Drive, accesso a due persone | **Sospesa.** Mancano cartella e accessi. Specifica del Drive dietro `OPEN_DAY_GIFT_DRIVE_READY` (spento). L'informativa dice comunque il vero (conservato dalla scuola, 10 anni). |
| 3. «Aggiornamenti via WhatsApp» = solo permesso di contatto | **Fatto** (testo). Allineato a `phoneContactOk`. Nessun invio costruito. Il CRM non consuma ancora il campo (vedi sotto). |

## Elementi R3 aperti (non chiusi in questa sessione)

- **Cancellazione delle richieste del Regalo entro il 31/03/2027.** L'informativa la promette;
  **nessun job la esegue.** Non è stato costruito qui, per scelta di sicurezza:
  - è un trattamento di **cancellazione (R3)** e vive nel **CRM** (è lì che finiscono i dati
    della pre-prenotazione), non nella landing;
  - il CRM **non accetta ancora** le prenotazioni «regalo» (il contratto `earlyBirdBody` in
    `crm/src/lib/early-bird.ts` vuole `birthDate` AAAA-MM-GG, non `birthMonth`, e ignora
    `whatsappConsent`): finché non va online il CRM, non esistono record regalo da cancellare;
  - il job richiederebbe una **migrazione Prisma** (un marcatore «regalo» e un campo
    `dataPurgedAt` su `EarlyBirdBooking`) **non applicabile né testabile** in questa sessione
    (DB assente, nessun push/deploy), e non si committa codice di cancellazione mai eseguito.
  - **Specifica per quando si farà** (insieme al CRM online): job giornaliero nel worker
    (`crm/src/worker/index.ts`, blocco `lastPurge`), modellato su `purgeEventData`
    (`crm/src/server/events.ts`): **scrubbing morbido** (svuota i campi personali e segna
    `dataPurgedAt`, la riga resta per i conteggi), sulle prenotazioni regalo **non concluse**
    (`AWAITING_PAYMENT`, oppure pagate senza contratto, o ritirate/rimborsate) con cutoff al
    31/03/2027; conserva solo quanto serve a documentare un rimborso (obblighi contabili).
    Da portare al giro R3 completo (blast-radius, osservabilità, protezione dati) prima di
    attivarlo.
- **Registro dei consensi «6 anni».** `OWNER.consentRetention = 6 anni`
  (`src/content/legal/owner.ts`), ma **nessun job cancella il registro** dopo 6 anni dall'ultima
  scelta. Da decidere con il committente: un job (nel CRM, dov'è il registro) o
  un'accettazione scritta del fatto che oggi non si esegue. Non è urgente (il registro è
  recente), ma è un rischio identificato che non si chiude con un commento nel codice.

## Ordine di pubblicazione (invariato dal record del 17/12)

1. CRM online che accetta le prenotazioni regalo (mese/anno, permesso WhatsApp) e il job di
   cancellazione 31/03/2027.
2. Scuola: URL Calendly vero → si accende `OPEN_DAY_GIFT_CALENDLY_URL`.
3. Scuola: cartella Drive e accessi → si accende `OPEN_DAY_GIFT_DRIVE_READY`.
4. Scuola: approvazione dell'informativa → si scrive `OPEN_DAY_GIFT_PRIVACY_APPROVED_ON`.
5. Si accende l'offerta (`EARLY_BIRD.FORM`) e si toglie l'anteprima con password.

L'approvazione dell'informativa da parte della scuola copre l'intero testo; i paragrafi
Calendly e Drive restano spenti finché le funzioni non esistono, così il sito pubblica solo
ciò che è vero. Quando le funzioni entrano, compaiono gli stessi paragrafi approvati.

## Prova

Typecheck e lint puliti sui file toccati (i soli due errori residui del typecheck riguardano
la rotta `/anteprima`, assente dai tipi generati del checkout principale fermo a `6bd7dcb`:
non dipendono da questa modifica). Build di produzione non eseguita (i caratteri si scaricano
da Google Fonts, rete negata). **Non verificato**: resa a video e invio del modulo (offerta
spenta). Larghezze e struttura non toccate.
