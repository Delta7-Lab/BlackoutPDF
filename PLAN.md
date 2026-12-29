# Piano di BlackoutPDF
Una fase per chat. In ogni chat: leggi questo file, fai la prima fase senza spunta, esegui la verifica, spunta la fase nello stesso ramo e apri la Pull Request. L'ordine lo decide Alessandro.

## Fatto (28 dicembre 2026)
- [x] App online, in inglese e italiano, su computer e telefono, anche senza internet
- [x] Ricerca automatica di nomi, banche e codici italiani
- [x] Riquadri a mano, tasto destro per toglierli, nome del file sempre visibile, testo selezionabile attivo da subito

## Fase 1: una parola scritta va sempre coperta
- [x] Fatta (29 dicembre 2026)
- Regola: vince l'ultima azione. Una parola scritta copre anche ciò che era stato scoperto prima; un clic fatto dopo la scopre di nuovo. Tolta dall'elenco e riscritta, conta come nuova.
- Problema, riprodotto il 29 dicembre 2026: scopri "Rossi" con un clic, poi scrivi "Rossi" tra le parole da coprire. Resta visibile.
- Causa: `p.off` in `js/app.js` vince anche sulle parole scritte dopo.
- File: `js/app.js`, `tests/prova.py`
- Verifica: una prova nuova che oggi fallisce. Scoprire una parola dopo averla scritta deve continuare a funzionare.

## Fase 2: documenti stranieri
- [x] Fatta (29 dicembre 2026)
- Coperti anche indirizzi francesi e spagnoli, codici cliente stranieri e banche estere più note.
- Un IBAN con cifre sbagliate si copre solo se ha vicino la parola "IBAN".
- Limite noto: un nome fuori elenco e senza etichetta vicino non viene trovato.
- Problema, riprodotto: in un documento con dati tedeschi e inglesi non viene coperto niente (nomi, indirizzi, IBAN DE e GB, telefono +44).
- Obiettivo: IBAN di tutti i paesi con controllo delle cifre, telefoni con prefisso internazionale, etichette "Bill to", "Name", "Rechnung an", nomi comuni inglesi, tedeschi, francesi e spagnoli, indirizzi inglesi e tedeschi.
- File: `js/nomi.js`, `js/ricerca.js`, `js/lingua.js`, `tests/prova.py`
- Verifica: un documento inventato per lingua, tutto coperto; consumi, date e importi restano visibili.

## Fase 3: scansioni
- [ ] Fatta
- Obiettivo: leggere il testo delle pagine che sono solo immagini, sempre sul dispositivo.
- Da decidere prima con Alessandro: il motore OCR pesa diversi MB. Proposta: scaricarlo dal nostro sito solo quando serve.
- File: `vendor/`, `js/testo.js`, `js/app.js`, `sw.js`
- Verifica: una pagina scansionata inventata con nome e codice fiscale coperti; nessuna richiesta fuori dal sito.

## Fase 4: QR e codici a barre
- [ ] Fatta
- Obiettivo: trovarli e coprirli da soli. Oggi si coprono a mano.
- Verifica: QR e codice a barre inventati coperti; loghi e grafici no.

## Fase 5: telefono
- [ ] Fatta
- Obiettivo: togliere più riquadri insieme anche col dito, e prova su un iPhone vero.
- File: `index.html`, `js/app.js`, `js/lingua.js`
- Verifica: prova automatica sul telefono simulato, poi conferma di Alessandro sul suo iPhone.

## Idee non decise
- Annulla e ripeti
- Ricordare le parole da coprire tra un file e l'altro: oggi si dimenticano per scelta
