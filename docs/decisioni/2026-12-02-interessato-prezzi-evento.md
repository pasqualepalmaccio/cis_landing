# «Sono interessato», prezzi indicativi al posto del PDF, Meet & Discover CIS del 16 dicembre

Data: 2026-12-02 · Classe: **R2** (un campo nuovo verso il CRM con contratto stretto: rilasciato nell'ordine sbagliato, le pre-registrazioni con la casella finiscono respinte; testi pubblici sui prezzi)

## Richiesta
Arriva dal cliente tramite il titolare dell'agenzia (2/12/2026): rivedere il flusso di acquisizione.
- Tutti gli inviti diventano «Sono interessato».
- Nella home una sezione per l'evento in presenza del 16 dicembre, e nel modulo una casella di partecipazione, senza una landing in più. Lo scopo è far pre-registrare le famiglie nel CRM e farle venire all'incontro del 16.
- Togliere il blocco del PDF rette con il suo modulo e rimettere al suo posto le schede dei prezzi indicativi (Nursery – Year 2, 3–7 anni; Year 3 – Year 9, 7–14 anni).

Rovescia la decisione del 30/11 (`2026-11-30-scarica-rette.md`, «prezzi solo nel PDF»).

## Le quattro domande
- **Può decidere di non fare qualcosa?** Sì: dopo il 16/12 la sezione e la casella non si mostrano più; con `EVENT.ENABLED` spento non si mostrano mai e il campo non parte.
- **Fallisce in silenzio?** In un caso: landing nuova con CRM vecchio. La famiglia che spunta la casella riceve 202 («li stiamo registrando»), il tentativo resta `rejected` con il payload intero e il job lo segnala come «pre-registrazioni respinte dal CRM da controllare» e non lo ritenta da solo. Non si perde, ma aspetta una persona che lo rimetta in coda (vedi «Ordine di rilascio»).
- **Cosa resta registrato:** il tentativo nel database della landing contiene `eventAttendance` quando la casella è spuntata; nel CRM l'anagrafica prende l'etichetta `evento-2026-12-16`.
- **Assunzioni:** il CRM accetta `eventAttendance: "2026-12-16"` (ramo `evento-16-dicembre` del CRM, commit 404756f, contratto confermato il 2/12). La 201 restituisce in più `eventAttendance`; la landing non lo legge. Stessa `idempotencyKey` con corpo diverso (campo aggiunto o tolto) dà 409: per questo il valore è fissato nel tentativo salvato e il job ritenta quel corpo identico.

## Decisione
- **Rette** (`fees.tsx`): `SHOW_PRICES = true`. Il blocco «Scarica rette e pagamenti» non è cancellato ma spento da un interruttore nuovo, `SHOW_DOWNLOAD = false`, accanto agli altri due. Il sottotitolo torna quello del 24/11 (commit f60063b), it ed en dalla storia. Una nota in fondo dice che gli importi sono indicativi per il 2027/28 (scelta del fornitore, da confermare con il cliente). Il piano delle rate resta spento.
- **Restano in piedi** la rotta `/api/price-download`, il PDF in `public/documenti/` e la sezione dell'informativa sul modulo rette: una pagina aperta prima del rilascio può ancora inviare il modulo. Si tolgono insieme, con una nuova data dell'informativa, quando si decide di spegnere la rotta.
- **Inviti**: barra (desktop e pannello mobile), apertura della home, invito in fondo, chiusura del curricolo e il collegamento di ripiego della pagina Meet & Discover dicono «Sono interessato» / «I'm interested» e portano a `/[lang]/registrazione`. Non toccati: pulsanti di invio dei moduli e inviti early bird.
- **Invito in fondo**: «Le pre-iscrizioni aprono in autunno 2026» era falso dal 6/11; ora «Le pre-iscrizioni sono aperte», il resto della frase è quello di prima parola per parola (commit a parte, si toglie da solo se il cliente non lo vuole).
- **Evento** (`src/content/event.ts`): ricalca il primo Meet & Discover (decisione del titolare): nome, titolo su due righe e testo si leggono da `open-day.ts`, non sono copiati. Data, ora e luogo stanno solo in `EVENT`; ora e luogo sono `null` finché non sono confermati, e al loro posto la sezione dice «Orario e luogo saranno comunicati a breve.». Valorizzati, compaiono nella scheda e nella conferma senza toccare altro. Niente posti, niente «prenota»: non ci sono posti contati. Sezione in home subito dopo l'apertura (`components/sections/event.tsx`), con invito a `/[lang]/registrazione?evento=1`.
- **Date accettate**: la landing accetta in `eventAttendance` tutte le date di `KNOWN_EVENT_DATES` (`event.ts`), specchio di `PREREG_EVENTS` del CRM, che non si accorcia mai: al prossimo cambio di data una pagina aperta prima del rilascio non prende 422. `EVENT.date` deve farne parte, altrimenti non compila.
- **Casella** nel modulo, «Partecipo al Meet & Discover CIS del 16 dicembre»: facoltativa, non spuntata di suo, spuntata se si arriva con `?evento=1` (letto nel browser, la pagina è statica). Il campo `eventAttendance` parte **solo se spuntata**: non spuntata, il corpo verso il CRM è identico a prima (nessun campo, nemmeno `false`), quindi impronta e contratto non cambiano. La conferma aggiunge «Ti aspettiamo al Meet & Discover CIS del 16 dicembre. Orario e luogo te li comunicheremo a breve.» solo con 201; con 202 resta il messaggio di sempre. Il `Lead` di Meta non cambia.
- **Informativa** (`legal/it.ts`, `legal/en.ts`, sezione «Il modulo di pre-registrazione»; rilievo 1 della revisione): un paragrafo nuovo dice che, se si spunta la casella, registriamo l'intenzione di partecipare e usiamo i contatti per comunicare orario e luogo e organizzare la giornata (art. 6.1.b GDPR), e che nel gestionale compare come etichetta sulla scheda. «Nel gestionale li vedono solo segreteria e direzione» diventa «… solo le persone autorizzate dalla scuola», come nelle altre sezioni: l'etichetta sta sull'anagrafica e la vedono anche ruoli diversi da segreteria e direzione. `POLICY_UPDATED` = 2026-12-02 (la stessa costante va come `noticeVersion` nelle pre-prenotazioni early bird nuove: nel CRM è testo libero). La sezione sul modulo rette resta.
- **Dopo il 16/12**: home e registrazione sono statiche e si valutano al build. Senza un rilascio la sezione e la casella restano nell'HTML, ma il browser le nasconde da sole dalla mezzanotte del 17 (ora di Roma) all'idratazione. Il primo rilascio successivo le toglie anche dall'HTML. La rotta continua ad accettare il campo: una pagina aperta prima può ancora mandarlo, e il CRM lo conosce.

## Ordine di rilascio
1. Prima il CRM con `eventAttendance` in `PREREG_EVENTS`.
2. Poi la landing.
Se si sbaglia l'ordine: chi non spunta la casella non rischia niente (corpo identico); chi la spunta finisce `rejected`. Quei tentativi **non si inseriscono a mano**: dopo aver aggiornato il CRM si rimettono in coda e li consegna il job, con la loro chiave e senza doppioni.

```sql
update preregistration_attempts set status = 'failed', next_attempt_at = now()
where kind = 'preregistration' and status = 'rejected' and payload ? 'eventAttendance';
```

Poi `POST /api/pre-registration/retry` (o si aspetta il giro del job). L'inserimento a mano creerebbe un doppione nel CRM e lascerebbe acceso l'allarme dei respinti. Recupero provato in locale dal revisore il 2/12: `delivered` con l'etichetta, nessun doppione.
Per tornare indietro senza rilascio del CRM: `EVENT.ENABLED = false` e rilascio della landing.

## Rischi aperti
- **Prezzi «indicativi» e termini early bird**: i termini (`early-bird-terms.ts`) parlano di «griglia delle rette pubblicata» che il listino congelato mantiene. Il sito ora la chiama indicativa. Da far valutare alla scuola; i termini non si toccano senza di lei.
- **Pagina early bird**: usa lo stesso corpo della home, quindi anche lì tornano le schede dei prezzi e sparisce il pulsante del PDF. La scheda dello sconto del 50% non mostra più il totale di NSAF e iscrizione dal 30/11.
- **Dopo la mezzanotte del 16 a modulo aperto**: chi sta compilando con la casella spuntata la vede sparire al primo ridisegno del modulo (per esempio al primo carattere scritto), e l'invio parte senza il campo. Nessuna perdita: la pre-registrazione arriva, l'evento è passato. Lasciato così (rilievo 4 della revisione).
- **Senza JavaScript** la sezione resta visibile dopo il 16/12 fino al rilascio successivo (il modulo senza JavaScript non si invia comunque).
- **Promessa «hai la precedenza in lista»** (invito in fondo, già presente prima): la pagina /registrazione dice che la pre-registrazione «non garantisce un posto». Le due frasi convivono da prima di questo lavoro.
- **Due strade per lo stesso evento**: se il Meet & Discover del 16 è anche un evento nel modulo eventi del CRM, una famiglia può iscriversi da /meet-and-discover e dire «partecipo» dalla pre-registrazione: due registrazioni diverse. Da chiarire con il cliente.

## Verifica (2/12/2026, in locale)
- `pnpm typecheck`, `pnpm lint`, `pnpm build` puliti.
- Sito in locale su 127.0.0.1 con un database Postgres usa e getta e un CRM finto su 127.0.0.1 (nessuna chiamata al CRM vero):
  - senza casella: corpo verso il CRM con le stesse chiavi di prima, 201;
  - con casella: `eventAttendance: "2026-12-16"` nel corpo e nel tentativo salvato, 201, riga «Ti aspettiamo al Meet & Discover CIS…» nella conferma;
  - `eventAttendance: false` o un'altra data: 422 dalla landing;
  - CRM finto «vecchio» (rifiuta il campo): con casella 202, tentativo `rejected` con il campo nel payload; senza casella 201.
- Browser con l'orologio spostato al 17/12 00:01: sezione e casella assenti, nessun errore in console; al 16/12 23:30 presenti.
- Schermate a 1440×900 e 390×844, it ed en: nessuna barra orizzontale, «Sono interessato» / «I'm interested» su una riga, zero errori in console.
- Non verificato: il rilascio vero, il CRM vero con il campo nuovo, la sezione con ora e luogo valorizzati (oggi sono null).
