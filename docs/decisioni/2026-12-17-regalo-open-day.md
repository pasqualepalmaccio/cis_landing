# Regalo Open Day: pagina, modulo, termini e informativa

Data: 2026-12-17 · Classe: **R3** · Record completo (fatti sull'approvazione, ordine di rilascio, passi di accensione, rischi): stesso nome di file nel repository del CRM

## Stato
**Offerta pronta, spenta.** Ok del cliente ai Termini versione 2 in chat (17/12, 18:32). Che sia anche del legale lo ha detto l'utente, senza riscontro. **Parere del legale: non visto** (rischio residuo). Manca l'approvazione dell'informativa.

## Decisione
- **Un interruttore**: `EARLY_BIRD.FORM`. L'offerta si apre solo con termini e informativa approvati e prima della scadenza. Nessuna variabile d'ambiente può più accenderla; `off` la ferma (serve un build).
- **Spenta o scaduta** la pagina resta il sito con «l'offerta è terminata» e il recapito, fuori dai motori di ricerca. Si calcola a ogni richiesta: prima la pagina era statica e il modulo non controllava la scadenza.
- **Invio a offerta chiusa** (pagina rimasta aperta): 403, la famiglia legge che non vale come pre-prenotazione, si salva solo il recapito come `invalid` e scatta l'allarme già esistente.
- **Mese e anno di nascita**, due elenchi, obbligatori per ogni figlio; il giorno non si chiede. Telefono obbligatorio. Da un modulo vecchio non valido si salva tutto tranne la data di nascita.
- **Versione dei termini nell'invio**: una pagina aperta prima di un cambio non può far risultare accettato il testo nuovo.
- **Termini v2** estratti dal PDF, importi dalla fonte unica. Versione precedente: commit 6bd7dcb.
- **Informativa**: integrazione in `src/content/legal/open-day-gift.ts`, invisibile finché non c'è la data di approvazione. La sezione early bird non cambia.

## Righe dei documenti non applicate
| Riga | Motivo |
|---|---|
| Pagina 17 (data completa) | sostituita da mese e anno per decisione dell'utente |
| Pagina 19 (stato del bonifico) | nel modulo quel campo non esiste |
| Pagina 1, «stesse condizioni» | non scritto: date e vantaggi cambiano. Resta «per le famiglie degli Open Day» |
| Pagina 6, sulla home e nella tabella delle classi | il documento riguarda questa pagina; applicato a percorso e nota delle classi |
| Email, ordine della causale {cognome} {nome} | il sistema scrive nome e cognome, come deciso il 16/11 |

## Incoerenze da sciogliere con la scuola
1. **Modulo di recesso**: i Termini v2 (punto 5) rimandano al modulo «qui sotto», che nel documento manca. Tenuti modulo e informazioni precontrattuali attuali, con il nuovo nome.
2. **Doposcuola**: il sito dice che è incluso nella retta fino alle 17:30-18:00; il documento lo presenta come vantaggio fino alle 18:30, con tariffa di €8/ora.
3. **Classi**: home e tabella «Età e classi» dicono Year 3 aperta a settembre 2027; il documento dice fino a Year 2.
4. **Pagamento** (punto 9): «conto indicato in questa pagina», ma l'IBAN arriva solo per email.
5. **Dati** (punto 10): uso «esclusivo» e cancellazione «in qualsiasi momento», ma i documenti contabili si conservano 10 anni.
6. **Autorizzazioni**: la condizione è nel punto 8 dei termini, non in pagina né nell'email.
7. **Chi ha diritto**: la pagina parla delle famiglie degli Open Day, i termini non pongono limiti e nessuno controlla.
8. **Righe 9-15** assenti dal documento della pagina; la riga 18 cita €1.550 come testo attuale, sul sito è €1.500.
9. **Voi e tu**: le righe 5 e 8 danno del voi, il resto della pagina del tu. Applicate alla lettera.
10. **Contratto precedente**: cita Year 1/Year 2 come cambio di fascia, i termini accettati online Year 2/Year 3. Riguarda chi ha già firmato.

## Prova
Typecheck e lint puliti. Non ci sono test automatici in questo repository. Pagina guardata a 375, 390, 768 e 1440 px in italiano e inglese. **Non verificato**: invio del modulo; build di produzione (i caratteri si scaricano da Google Fonts, rete negata). Per guardarla: `NEXT_PUBLIC_EARLY_BIRD_FORM=preview pnpm dev`, poi `http://localhost:3050/it/early-bird` e `/en/early-bird`.

## Aggiornamento del 17/12, sera: risposte della scuola
- **Doposcuola**: 18:30 ovunque sul sito. **Classi**: all'apertura da Nursery a Year 2; Year 3 passa a «gradualmente».
- **Informativa**: testo integrale mandato dalla scuola, riportato alla lettera. Resta invisibile finché non si scrive la data in `open-day-gift.ts`, alla pubblicazione.
- **Casella WhatsApp**, facoltativa e non preselezionata: consenso a sé, registrato nel CRM con finalità `whatsapp`, separato dalle email. La segreteria lo vede nella scheda e registra la revoca. **Prima va online il CRM**: quello attuale ignorerebbe il campo.
- **Aperto**: l'informativa promette la cancellazione delle richieste non concluse entro il 31/03/2027. Oggi niente la esegue: serve un job nel CRM, o un responsabile, prima di quella data.
- **Aperto**: il doposcuola risulta incluso nella retta fino alle 18:30 e insieme un vantaggio dell'offerta che vale fino a 3.600 euro.

## Anteprima con password
Per far vedere la pagina alla scuola prima di aprire l'offerta: `/it/anteprima` e `/en/anteprima`, sul sito stesso (scelta dell'utente: nessun sottodominio né applicazione separata). Il modulo non invia, l'interruttore resta spento, la pagina è fuori dai motori di ricerca. Nel codice c'è solo l'impronta della password (`preview-access.ts`). Da togliere quando l'offerta si apre.

## Apertura su telefono
Il sito in linea, in rete mobile simulata, mostrava per circa 3,5 secondi uno schermo scuro senza titolo: il testo aspettava gli script e le animazioni. Sotto i 640 px foto, titolo e pulsante ora sono fermi e visibili dal primo disegno della pagina (`still-on-phone`). Vale anche per la home, che usa la stessa apertura.
