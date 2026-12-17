import type { Lang } from "./index";

/* Termini e condizioni del Regalo Open Day: testo «Versione 2 del 17 dicembre
   2026» consegnato dalla scuola, alla lettera, con gli importi presi dalla
   fonte unica (EARLY_BIRD e rette) invece che scritti a mano. Ogni modifica
   del testo alza TERMS_VERSION: la versione e l'impronta del testo mostrato
   restano sulla prenotazione come prova dell'accettazione, e dalla versione
   il CRM ricava date, email e contratto. Una versione precedente al
   2026-12-17 per il CRM è la vecchia offerta early bird.

   `precontract` NON è nel documento della scuola: è il testo dei termini
   precedenti con il solo nome dell'offerta aggiornato. Resta perché il punto 5
   rimanda al «modulo tipo qui sotto» (domanda aperta nel record 2026-12-17).

   I termini precedenti (2026-11-27) sono nella cronologia, commit 6bd7dcb. */
export const TERMS_VERSION = "2026-12-17";
/** Ok del cliente in chat il 17/12/2026. Parere del legale: non visto
 *  (docs/decisioni/2026-12-17-regalo-open-day.md, rischi residui). */
export const TERMS_APPROVED: boolean = true;
/** Indirizzo per il recesso: il contatto della scuola già in uso sul sito. */
export const WITHDRAWAL_EMAIL: string | null = "info@cis-colico.com";

/* Segnaposto: {prebooking} {nsaf} {registration} {combined} {tuitionLow}
   {tuitionHigh} {places} {email}. */
export const earlyBirdTerms: Record<Lang, { title: string; clauses: { title: string; body: string }[]; precontract: { title: string; lines: string[] } }> = {
  it: {
    title: "Termini e condizioni Regalo Open Day",
    clauses: [
      { title: "Parti e offerta", body: "I presenti termini regolano il rapporto tra la famiglia e Athena Education S.r.l. («Athena»), gestore di Colico International School («CIS»). Con l'invio del modulo online la famiglia richiede la pre-prenotazione. La pre-prenotazione è valida, e il contratto con Athena si conclude, quando Athena ha ricevuto sia il pagamento sia il contratto di pre-prenotazione compilato e firmato, entrambi entro il 15 gennaio 2027; Athena ne invia conferma per email. Il contratto riguarda la pre-prenotazione e, come indicato sotto, l'iscrizione definitiva. La pre-prenotazione di {prebooking} per bambino/a garantisce: 15% di sconto sulla retta del primo anno scolastico; 50% di sconto su NSAF ({nsaf}) e quota annuale di iscrizione ({registration}), {combined} in totale; listino congelato per i primi cinque anni scolastici; doposcuola fino alle 18:30 gratuito per il primo anno scolastico. Valido solo per l'ingresso a settembre 2027." },
      { title: "Posti limitati", body: "L'offerta è limitata a {places} posti in totale, assegnati in ordine di pagamento della pre-prenotazione ricevuto. I posti sono assegnati in base alla data del pagamento, ma il posto è valido solo dopo il ricevimento anche del contratto firmato. Esauriti i {places} posti, non si accettano altre pre-prenotazioni e ogni bonifico successivo viene restituito." },
      { title: "Natura del versamento", body: "I {prebooking} costituiscono un acconto sulle quote NSAF e iscrizione dovute per il/la bambino/a, e nient'altro. Non sono un deposito cauzionale né una caparra (artt. 1385 e 1386 del Codice Civile). Non producono interessi, sia che restino presso Athena, siano restituiti o siano imputati alle quote, e non è dovuto alcun interesse, penale o indennizzo di alcun genere." },
      { title: "Rimborso", body: "La pre-prenotazione è rimborsabile per intero su richiesta, senza indicarne il motivo, fino al 30 gennaio 2027. Il rimborso avviene tramite bonifico sul conto utilizzato per il pagamento, per l'importo versato, senza interessi." },
      { title: "Diritto di recesso", body: "In qualità di consumatore hai il diritto di recedere da questo contratto entro 14 giorni dalla conclusione del contratto (punto 1), senza indicare il motivo e senza penali (artt. 52 e ss. del Codice del Consumo). Athena estende contrattualmente questo termine al 30 gennaio 2027. Per recedere, invia una dichiarazione chiara (ad esempio il modulo tipo qui sotto) via email a {email}. Athena rimborsa l'intero importo versato, sul conto utilizzato per il pagamento, entro 14 giorni dal ricevimento della richiesta, senza interessi." },
      { title: "Trattenimento e iscrizione definitiva", body: "Se la classe del bambino/a è confermata il 20 gennaio 2027 e non è stato richiesto il rimborso entro il 30 gennaio 2027, dal 31 gennaio 2027 i {prebooking} non sono più rimborsabili. Vengono imputati per intero a NSAF e iscrizione, con lo sconto del 50%, e l'iscrizione del bambino/a diventa automaticamente definitiva, fatto salvo il punto 8." },
      { title: "Griglia delle rette", body: "Il congelamento quinquennale mantiene invariata la griglia pubblicata ({tuitionLow} da Nursery a Year 2; {tuitionHigh} dallo Year 3). Un bambino/a che passa dalla fascia Nursery–Year 2 alla fascia Year 3 paga il prezzo della nuova fascia, ai valori congelati." },
      { title: "Conferma delle classi e nessuna garanzia di posto", body: "Il 20 gennaio 2027 Athena comunica quali classi apriranno a settembre 2027, in base al numero di iscritti per fascia d'età e allo stato delle autorizzazioni. Fino al 30 gennaio 2027 la pre-prenotazione non è un contratto di iscrizione e può essere revocata. I criteri di ammissione sono in corso di definizione e il posto è subordinato ad essi e all'apertura della classe. L'iscrizione definitiva segue automaticamente in base a questo stesso contratto, come descritto al punto 6, senza la conclusione di un nuovo contratto; eventuali ulteriori documenti di iscrizione sono forniti a titolo informativo o firmati di persona. Se la classe del bambino/a non apre, o Athena non offre un posto, la pre-prenotazione viene rimborsata per intero." },
      { title: "Pagamento", body: "Il pagamento avviene tramite bonifico sul conto indicato in questa pagina, con la causale indicata. La pre-prenotazione si considera ricevuta quando i fondi arrivano su tale conto." },
      { title: "Dati personali", body: "I dati forniti in questo modulo sono utilizzati esclusivamente per gestire la pre-prenotazione e contattare la famiglia in merito alla scuola, in conformità al GDPR (Reg. UE 2016/679) e all'informativa privacy. La cancellazione può essere richiesta in qualsiasi momento." },
    ],
    precontract: {
      title: "Informazioni precontrattuali e modulo tipo di recesso",
      lines: [
        "Venditore: Athena Education S.r.l., Via Costituzione 7, 23823 Colico (LC), P.IVA / C.F. 04326810134, email {email}.",
        "Servizio e prezzo: pre-prenotazione Regalo Open Day presso Colico International School, ingresso settembre 2027. Importo dovuto: {prebooking} per bambino/a (acconto su NSAF e iscrizione, {combined} in totale, con sconto del 50%). Non è applicata IVA (servizio educativo). Pagamento con bonifico bancario.",
        "Recesso: vedi la clausola «Diritto di recesso». Reclami: scrivere all'indirizzo email sopra.",
        "Modulo tipo di recesso (da inviare via email solo se desideri recedere): A Athena Education S.r.l., {email}. Con la presente notifico/notifichiamo il recesso dal contratto di pre-prenotazione Regalo Open Day presso Colico International School per il/la bambino/a: [nome e cognome]. Data dell'invio / del versamento: [data]. Importo versato: {prebooking}. Nome del/i consumatore/i: [ ]. Indirizzo: [ ]. Rimborso sul conto IBAN: [ ]. Data: [ ].",
      ],
    },
  },
  en: {
    title: "Open Day gift terms and conditions",
    clauses: [
      { title: "Parties and offer", body: "These terms are between the family and Athena Education S.r.l. (“Athena”), operator of Colico International School (“CIS”). By submitting the online form the family requests the pre-booking. The pre-booking is valid, and the contract with Athena is concluded, when Athena has received both the payment and the completed and signed pre-booking contract, both by 15 January 2027; Athena confirms this by email. The contract covers the pre-booking and, as set out below, the final enrolment. The {prebooking} pre-booking per child secures: 15% off tuition for the child's first school year; 50% off the NSAF ({nsaf}) and the annual registration fee ({registration}), {combined} combined; a price list frozen for the child's first five school years; and free after-school until 18:30 for the first school year. Valid only for entry in September 2027." },
      { title: "Limited places", body: "The offer is limited to {places} places in total, allocated in order of pre-booking payments received. Places are allocated by payment date, but a place is valid only once the signed contract has also been received. Once the {places} places are taken, no further pre-bookings are accepted and any later transfer is returned." },
      { title: "Legal nature of the payment", body: "The {prebooking} is an advance payment (acconto) on the NSAF and registration fee due for the child, and nothing else. It is not a security deposit (deposito cauzionale) and it is not a caparra (Articles 1385 and 1386 of the Italian Civil Code). It does not bear interest, whether it is held by Athena, refunded or applied to the fees, and no interest, penalty or compensation of any kind is due on it." },
      { title: "Refund", body: "The pre-booking is fully refundable on request, without giving any reason, until 30 January 2027. Refunds are made by bank transfer to the account used for payment, for the amount paid, without interest." },
      { title: "Right of withdrawal", body: "As a consumer you have the right to withdraw from this contract within 14 days of the conclusion of the contract (clause 1), without giving a reason and without penalty (Articles 52 ff. of the Italian Consumer Code). Athena extends this period contractually to 30 January 2027. To withdraw, send a clear statement (for example the model form below) by email to {email}. Athena refunds the full amount paid, to the account used for payment, within 14 days of receiving your request, without interest." },
      { title: "Retention and final enrolment", body: "If the child's class is confirmed on 20 January 2027 and no refund has been requested by 30 January 2027, then from 31 January 2027 the {prebooking} is no longer refundable. It is applied in full to the NSAF and registration fee, at the 50% discount, and the child's enrolment automatically becomes final, subject to clause 8." },
      { title: "Tuition grid", body: "The five-year price freeze keeps the published tuition grid unchanged ({tuitionLow} from Nursery to Year 2; {tuitionHigh} from Year 3). A child moving from the Nursery–Year 2 band to the Year 3 band pays the price of the new band, at the frozen rates." },
      { title: "Class confirmation and no guarantee of a place", body: "On 20 January 2027 Athena confirms which classes will open in September 2027, based on the number of children enrolled in each age group and the status of approvals. Until 30 January 2027 the pre-booking is not an enrolment contract and can be withdrawn. Admissions criteria are still being finalised, and the place is subject to them and to the class opening. Final enrolment follows automatically under this same contract, as described in clause 6, without a new contract being concluded; any further enrolment documents are provided for information or signed in person. If the child's class does not open, or Athena does not offer a place, the pre-booking is refunded in full." },
      { title: "Payment", body: "Payment is made by bank transfer to the account indicated on this page, quoting the reference shown. The pre-booking is considered received when the funds reach that account." },
      { title: "Personal data", body: "Data supplied in this form is used only to manage the pre-booking and to contact the family about the school, in line with GDPR (EU Reg. 2016/679) and the privacy notice. Deletion can be requested at any time." },
    ],
    precontract: {
      title: "Pre-contract information and model withdrawal form",
      lines: [
        "Seller: Athena Education S.r.l., Via Costituzione 7, 23823 Colico (LC), VAT no. / Tax code 04326810134, email {email}.",
        "Service and price: Open Day gift pre-booking at Colico International School, September 2027 entry. Amount payable: {prebooking} per child (advance on the NSAF and registration fee, {combined} combined, at 50% off). No VAT is charged (educational service). Payment by bank transfer.",
        "Withdrawal: see the “Right of withdrawal” clause. Complaints: write to the email above.",
        "Model withdrawal form (send by email only if you wish to withdraw): To Athena Education S.r.l., {email}. I/We hereby give notice that I/we withdraw from the contract for the Open Day gift pre-booking at Colico International School for the child: [full name]. Submitted on / paid on: [date]. Amount paid: {prebooking}. Name of consumer(s): [ ]. Address: [ ]. Refund to account IBAN: [ ]. Date: [ ].",
      ],
    },
  },
};
