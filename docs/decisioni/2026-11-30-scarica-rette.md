# Pulsante «Scarica rette e pagamenti» con modulo verso il CRM

Data: 2026-11-30 · Classe: **R2** (dati personali nuovi dal sito verso il CRM; una perdita non darebbe errore a nessuno)

## Richiesta
Piano funnel concordato con la scuola: il PDF rette e pagamenti 2027/28 si scarica dal sito dopo un modulo (nome, cognome, email, informativa); chi scarica riceve un'etichetta nel CRM. La scuola ha approvato il PDF il 28/11 («tutto sul pdf prevale»). Sulle due scelte di esecuzione lasciate aperte (prezzi sul sito sì o no; scaricamento subito o per email) decide il fornitore: i prezzi restano, il PDF si scarica subito.

## Decisione
- **PDF** in `public/documenti/CIS-rette-e-pagamenti-2027-28.pdf`, copia del file mandato dalla scuola il 28/11. Esiste solo in italiano: la pagina inglese lo offre dichiarandolo.
- **Modulo** sotto le rette (`src/components/sections/fees-download.tsx`): nome, cognome, email, presa visione dell'informativa, aggiornamenti facoltativi (stesso testo e versione della pre-registrazione), campo esca.
- **`POST /api/price-download`:** tentativo salvato prima dell'invio (tipo `price-download`), poi `POST /api/v1/leads` del CRM con `source: "landing-rette"` e `tags: ["rette-2027-28"]`. Successo solo con 201, id del contatto e senza dryRun.
- **Regola cardinale:** il PDF si consegna in ogni caso dopo un modulo valido. Il CRM è il componente che misura: se manca, il tentativo resta in coda e la famiglia scarica lo stesso.

## Assunzioni e limiti dichiarati
- `/leads` **non è idempotente** e crea sempre una scheda nuova. Conseguenze accettate:
  - una famiglia già nel CRM ottiene una seconda scheda, che il CRM segna come possibile doppione della prima (stessa email);
  - un ritentativo dopo un timeout in cui il CRM aveva già scritto produce un doppione, segnato allo stesso modo.
  Nessuna perdita: al massimo doppioni visibili nel pannello.
- **Verifica:** `/leads` non ha una ricerca per chiave e la chiave della landing non ha `contacts:read`. La consegna si considera verificata dal 201 con l'id del contatto (`verified_at` impostato alla consegna); il payload si svuota dopo 30 giorni come per gli altri tipi.
- **Riconciliazione inversa (I7) assente** per questo tipo: il CRM non conta i download della landing. Rimedio previsto: endpoint dedicato e idempotente nel CRM, con by-key, quando si toccherà il CRM.
- Ritardo oltre 60 minuti e rifiuti del CRM fanno fallire il job `/api/pre-registration/retry` (allarme esistente).

## Informativa
Aggiunta la sezione «Il modulo per scaricare rette e pagamenti» (IT/EN), la voce nella base giuridica e nei tempi. Le altre revisioni dell'informativa in sospeso restano in sospeso.

## Verifica (30/11/2026)
- Commit 0566783 live sul container (SOURCE_COMMIT controllato).
- PDF servito: 200, application/pdf, 2.293.474 byte. Pulsante presente in /it, /en e /it/early-bird; sezione nell'informativa presente.
- Modulo non valido: 422, nei log solo i nomi dei campi.
- Invio vero dal browser con un contatto di prova: 201; nel CRM la scheda «Prova Sito Rette» (prova-rette@example.org) è LEAD con etichetta `rette-2027-28`. Nessun errore `[rette]` nei log. La scheda di prova va archiviata dalla segreteria.
- Non verificato: la build locale (l'ambiente di lavoro non apre porte); ha fatto fede la build sul server.

## Revisione (30/11/2026, pomeriggio): prezzi solo nel PDF
La scuola ha ribaltato la scelta sui prezzi: «I prezzi si vedono solo scaricandoli». Commit fe378d4:
- schede con retta, iscrizione e NSAF nascoste (`SHOW_PRICES = false` in `fees.tsx`); i dati restano nel contenuto ma non arrivano alla pagina;
- nella pagina early bird tolto il totale di NSAF e iscrizione dalla scheda dello sconto del 50%.
Restano visibili, per scelta: la pre-prenotazione di €1.500 (è l'importo del bonifico richiesto) e i termini contrattuali early bird, che citano anche il totale di NSAF e iscrizione. I termini non si toccano senza la scuola: cambiarli cambierebbe anche l'impronta registrata sulle prenotazioni.
Verifica live: nessun importo in /it e /en; in /it/early-bird e /en/early-bird solo €1.500 e il totale dentro i termini. Pulsante del PDF presente.
