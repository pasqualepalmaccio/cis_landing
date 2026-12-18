# Regalo Open Day: sequenza di rilascio in produzione

Data: 2026-12-18 · Classe: **R3** (produzione + dati di minori) · **Da eseguire dal
coordinatore con l'utente.** Questo documento è una lista di passi preparata, **non eseguita**:
in questa sessione nessun push, nessun deploy, nessuna migrazione applicata, l'anteprima con
password resta.

Record collegati: `2026-12-17-regalo-open-day.md`, `2026-12-18-regalo-privacy-fedele.md`
(landing) e `2026-12-18-regalo-prenotazioni-e-cancellazione.md` (CRM).

## L'invariante da non violare (perché l'ordine conta)

Il marcatore `gift` è il **solo appiglio** della cancellazione del 31/03/2027. Una
pre-prenotazione salvata nel CRM **senza** `isGift = true` non verrà mai cancellata dal job:
sarebbe un dato di minore conservato oltre quanto promesso dall'informativa (violazione I1).

Perciò **prima** di aprire l'offerta al pubblico devono essere **entrambi** già in produzione
e verificati:
1. il CRM che accetta `gift` e salva `isGift` (migrazione applicata + codice online);
2. la landing che manda `gift: true` (commit `501c1fb` sul ramo `cis/regalo-privacy-fedele`).

Se si aprisse l'offerta con una sola delle due parti online, le prenotazioni raccolte in quella
finestra avrebbero `isGift = false` e **sfuggirebbero per sempre** alla cancellazione. L'ordine
sotto rispetta questo vincolo: l'accensione dell'offerta (passo 5) è l'ultimo atto tecnico,
dopo che la catena è stata provata da capo a fondo (passo 4-bis).

## Prerequisiti non tecnici (della scuola), da avere prima del passo 4

- Approvazione scritta dell'informativa del Regalo (per scrivere `OPEN_DAY_GIFT_PRIVACY_APPROVED_ON`).
- **Facoltativi, accendibili anche dopo**: URL Calendly vero (`OPEN_DAY_GIFT_CALENDLY_URL`) e
  cartella/accessi Google Drive (`OPEN_DAY_GIFT_DRIVE_READY`). Finché restano spenti, i
  rispettivi paragrafi non compaiono: il sito pubblica solo ciò che è vero.
- Conferma del titolare sui campi esatti che il job svuota per le non concluse **con** un
  pagamento (giro R3 del CRM, vedi passo 1).

## I passi

### 1 · CRM: giro R3 di attivazione del job, poi merge e deploy del codice

**Cosa fa.** Porta online il contratto che accetta `birthMonth`/`gift`/`whatsappConsent`, la
persistenza di `isGift`, il registro del permesso WhatsApp e il job `scadenze-regalo`. Il job
è già cablato nel worker nel blocco giornaliero (gira ogni 24h) ma **agisce solo dal
31/03/2027**: prima di quella data scrive la riga `JobRun` con conteggio 0 e non tocca nulla.
Mettere online il codice **non** cancella niente oggi.

**Prima del merge** (obbligatori, record CRM «Cosa resta»): `blast-radius-auditor`,
`observability-auditor`, `data-protection-auditor`; e la conferma del titolare sull'elenco dei
campi da svuotare per le non concluse con pagamento (se `paymentReference`/`paidReference`
vadano conservati). Merge `cis/crm-regalo` → `main` del CRM, no-ff.

**Come verificare.** Deploy riuscito del CRM; worker riavviato; nel registro `JobRun` compare
una riga `scadenze-regalo` con `outcome` ok e conteggio 0 al primo giro. L'endpoint
`POST /api/v1/early-bird-bookings` risponde (health del servizio).

**Rollback.** Redeploy dell'immagine precedente del CRM. Reversibile. *(La migrazione è un passo
a parte, qui sotto.)*

### 2 · CRM: applicare la migrazione additiva

**Cosa fa.** `20261218120000_regalo_marcatore_e_cancellazione`: `ADD COLUMN isGift BOOLEAN NOT
NULL DEFAULT false`, `ADD COLUMN dataPurgedAt TIMESTAMPTZ(3)` nullable, indice
`(isGift, dataPurgedAt)` su `EarlyBirdBooking`. Solo aggiuntiva.

**Ordine rispetto al passo 1.** La migrazione va applicata **prima** che il codice nuovo del
CRM giri contro il DB (il client Prisma del codice nuovo legge `isGift`/`dataPurgedAt`): se si
usa `prisma migrate deploy` nella pipeline di rilascio, deve precedere l'avvio dell'immagine
nuova. Essendo additiva con default, è compatibile anche col codice vecchio ancora in esecuzione
durante il rollout.

**Come verificare.** Prima su **copia di produzione**: `prisma migrate deploy` senza drift, le
due colonne e l'indice presenti, le prenotazioni esistenti con `isGift = false` e
`dataPurgedAt = null`. Poi in produzione, stessa verifica. `prisma migrate status` pulito.

**Rollback.** Tecnicamente reversibile (`DROP COLUMN`/`DROP INDEX`), **ma** un `DROP COLUMN`
perde i valori `isGift`/`dataPurgedAt` già scritti. Finché non esistono prenotazioni regalo
(cioè prima del passo 5) è innocuo; dopo, un rollback della colonna è una **perdita di dato** e
non va fatto a cuor leggero. La migrazione in sé non rompe nulla del comportamento esistente.
**Semi-reversibile: segnare.**

### 3 · Landing: merge e deploy (l'anello `gift: true`)

**Cosa fa.** Porta online il commit `501c1fb`: la rotta `/api/early-bird` aggiunge `gift: true`
al corpo verso il CRM. È sicuro metterlo online anche a offerta ancora spenta: con
`EARLY_BIRD.FORM = false` la rotta risponde 403 e non invia nulla.

**Come verificare.** Deploy riuscito; `/it/early-bird` e `/en/early-bird` mostrano «offerta
chiusa» (offerta ancora spenta); `/health` ok. Nessun invio possibile ancora.

**Rollback.** Redeploy dell'immagine precedente della landing. Reversibile.

### 4 · Landing: pubblicare l'informativa (e, se pronti, Calendly/Drive)

**Cosa fa.** In `src/content/legal/open-day-gift.ts` si scrive la data di approvazione in
`OPEN_DAY_GIFT_PRIVACY_APPROVED_ON` (oggi `null`). Da quel momento l'informativa del Regalo è
visibile. Se la scuola ha fornito l'URL Calendly vero si imposta `OPEN_DAY_GIFT_CALENDLY_URL`;
se cartella e accessi Drive esistono si mette `OPEN_DAY_GIFT_DRIVE_READY = true`. Richiede un
nuovo build/deploy della landing (sono valori nel codice, con autore e data in cronologia).

**Come verificare.** A deploy fatto, la pagina (ancora senza modulo, offerta spenta) mostra
l'informativa approvata; il paragrafo Calendly e la frase sul Drive compaiono **solo** se i
rispettivi interruttori sono accesi. Nota che scrivere la sola `OPEN_DAY_GIFT_PRIVACY_APPROVED_ON`
toglie «informativa approvata» da `missing` nello `switch`: l'offerta **non** si apre ancora,
perché manca `EARLY_BIRD.FORM = true` (passo 5).

**Rollback.** Rimettere `null`/valori spenti e rideployare. Reversibile **nel codice**; ma una
volta che l'informativa è stata pubblica qualcuno può averla letta: è un testo legale, non un
interruttore interno. Segnare.

### 4-bis · Prova end-to-end PRIMA di aprire al pubblico (non saltare)

**Cosa fa.** Verifica che l'anello regga davvero in produzione, con dati **finti** (mai nomi o
date di bambini reali: R3). Due vie, a scelta:
- in staging/anteprima con `NEXT_PUBLIC_EARLY_BIRD_FORM=preview` (solo fuori produzione), invio
  del modulo verso il CRM di staging;
- oppure con una **chiave di prova** del CRM (`dryRun`, risponde 200 senza scrivere) per provare
  il trasporto del campo.

**Come verificare.** Una pre-prenotazione di prova arriva nel CRM con `isGift = true` sulla
scheda, `birthMonth` «AAAA-MM» leggibile, e — se la casella WhatsApp era spuntata — un consenso
con finalità `whatsapp` nel registro consensi (senza email di conferma partita). Solo quando
questo è verde si passa al passo 5.

**Rollback.** N/D (prova). Cancellare i record di prova dallo staging.

### 5 · Landing: accendere l'offerta

**Cosa fa.** In `src/content/early-bird.ts` si mette `EARLY_BIRD.FORM = true` (oggi `false`) e
si rideploya la landing. L'offerta si apre: il modulo accetta invii e il sito dice «aperta».
`EARLY_BIRD.SITE_LINKS` resta come deciso (banner/pulsanti) a parte.

**Come verificare.** `/it/early-bird` e `/en/early-bird` mostrano il modulo; la scadenza non è
passata; `earlyBirdFormSwitch()` → `published: true, enabled: true`. Da qui ogni invio reale va
nel CRM con `isGift = true` (già provato al 4-bis).

**Rollback.** Rimettere `EARLY_BIRD.FORM = false` (o, in emergenza senza build,
`NEXT_PUBLIC_EARLY_BIRD_FORM=off`, che ripiega sulla mail) e rideployare.
**Attenzione: questo è il punto di non ritorno sui dati.** Spegnere ferma i **nuovi** invii, ma
le pre-prenotazioni già raccolte sono **dati di minori già nel CRM**: non si «annullano» con
l'interruttore. La loro cancellazione è e resta quella del job al 31/03/2027. **Irreversibile
sul dato: segnare.**

### 6 · Landing: togliere l'anteprima con password

**Cosa fa.** L'anteprima `/anteprima` (record 17/12) serviva a mostrare la pagina alla scuola
prima dell'apertura. A offerta aperta non serve più: si rimuovono le rotte
`src/app/[lang]/anteprima/` e `src/lib/early-bird/preview-access.ts` (impronta della password),
e il riferimento al cookie `cis_anteprima`. Commit + deploy.

**Come verificare.** `/it/anteprima` e `/en/anteprima` rispondono 404; la pagina pubblica
`/it/early-bird` è intatta.

**Rollback.** Ripristinare i file dal commit precedente e rideployare. Reversibile. Passo a
basso rischio; può anche restare per ultimo o essere rimandato.

## Riepilogo reversibilità

| Passo | Reversibile? |
|---|---|
| 1 · Deploy codice CRM | Sì (redeploy immagine precedente) |
| 2 · Migrazione additiva | Semi: lo schema sì, ma `DROP COLUMN` perde i dati già scritti |
| 3 · Deploy landing (anello) | Sì (redeploy) |
| 4 · Pubblicare informativa | Sì nel codice; ma un testo legale pubblicato può essere già stato letto |
| 4-bis · Prova end-to-end | N/D (prova, dati finti) |
| 5 · Accendere l'offerta | L'interruttore sì; **i dati di minori raccolti no** |
| 6 · Togliere l'anteprima | Sì (ripristino file) |

## Cosa resta aperto dopo il rilascio (non è un passo di questa sequenza)

- UI segreteria per vedere il permesso WhatsApp sulla scheda e registrarne la **revoca**
  (finalità `whatsapp`): non costruita.
- Job di scadenza del **registro consensi** a 6 anni: non esiste; da decidere col titolare.
- Un follow-up **automatico** «dopo l'evento» va costruito (oggi si fa a mano con una campagna
  SERVICE al segmento dei presenti).
