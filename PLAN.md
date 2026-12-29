# Piano di BlackoutPDF
Una fase per chat. In ogni chat: leggi questo file, fai la prima fase senza spunta, esegui la verifica, spunta la fase nello stesso ramo e apri la Pull Request. L'ordine lo decide Alessandro.

## Fatto (28 dicembre 2026)
- [x] App online, in inglese e italiano, su computer e telefono, anche senza internet
- [x] Ricerca automatica di nomi, banche e codici italiani
- [x] Riquadri a mano, tasto destro per toglierli, nome del file sempre visibile, testo selezionabile attivo da subito
- [x] Il nuovo PDF si chiama come l'originale più «- blacked out», in tutte e due le lingue. Dal nome si tolgono i dati coperti (chiesto da Alessandro, 29 dicembre 2026)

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

## Fase 6: tipi di documento e dati da coprire salvati
- [x] Fatta (29 dicembre 2026)
- Tipi: bolletta, fattura, busta paga, estratto conto, altro. Il menu è accanto al nome del file.
- Una voce aggiunta copre ciò che segue un'etichetta, accanto o nella riga sotto, e vale solo per quel tipo. Le categorie spente si salvano per tipo e l'app lo dice quando apre il file.
- Stipendio e saldi sono nell'elenco ma spenti: spesso sono il motivo per cui si manda il documento.
- Indirizzo riservato: progetto Firebase `blackout-pdf`, cioè `blackout-pdf.web.app`. Solo lì compare «Ricorda queste parole». «Cancella» elimina tutto tranne la lingua.
- Deciso da Alessandro (29 dicembre 2026): resta solo il sito su Firebase, quello su GitHub Pages si chiude. Dentro l'app niente icona e nome.
- Richiesta di Alessandro (29 dicembre 2026): l'app distingue il tipo di documento (per esempio bolletta, fattura, busta paga), propone da sola l'elenco dei dati da coprire per quel tipo e permette di aggiungerne altri alle categorie se non vengono trovati. Le modifiche si salvano.
- Proposta: tipo riconosciuto dalle parole del documento, sempre sul dispositivo, e correggibile con un menu.
- Deciso da Alessandro (29 dicembre 2026): si fa prima della Fase 3. Le regole ("copri ciò che segue Numero cliente") si salvano sempre; i dati veri (un cognome) solo se lo sceglie chi usa l'app, con un tasto per cancellare tutto.
- Attenzione: `delta7-lab.github.io` è condiviso, quindi le altre app dello stesso indirizzo possono leggere ciò che si salva nel browser. Prima di salvare dati veri serve un indirizzo solo per questa app: fino ad allora si salvano solo le regole.
- File: `js/tipi.js` (nuovo), `js/ricerca.js`, `js/app.js`, `js/lingua.js`, `index.html`, `sw.js`, pagine privacy, `tests/prova.py`
- Verifica: un documento inventato per tipo riconosciuto; una voce aggiunta resta dopo la ricarica e copre un secondo documento; "cancella tutto" non lascia niente.

## Fase 3: scansioni
- [x] Fatta (29 dicembre 2026)
- Obiettivo: leggere il testo delle pagine che sono solo immagini, sempre sul dispositivo.
- Deciso da Alessandro (29 dicembre 2026): il motore OCR si scarica dal nostro sito solo quando serve. Circa 2,5 MB la prima volta in italiano, poi resta sul dispositivo e funziona anche senza internet.
- Lingue: italiano, inglese, tedesco, francese, spagnolo. Si legge nella lingua dell'app e, se il documento è in un'altra, si scarica anche quella.
- Pagine storte, girate o in ombra vengono raddrizzate per la lettura. Quelle girate di 90 o 180 gradi escono dritte anche nel nuovo PDF.
- Limite noto: scrittura a mano e foto molto sfocate possono sfuggire. L'app segna le pagine scansionate con «controlla bene».
- File: `vendor/ocr/`, `js/scansioni.js`, `js/lettore.js`, `js/ricerca.js`, `js/testo.js`, `js/app.js`, `sw.js`, `firebase.json`
- Verifica: una pagina scansionata inventata con nome e codice fiscale coperti; nessuna richiesta fuori dal sito.

## Fase 4: QR e codici a barre
- [x] Fatta (29 dicembre 2026)
- L'app li trova dalla forma, senza leggerli: nessuna libreria nuova da scaricare. Categoria «QR e codici a barre», si spegne come le altre; un clic su un riquadro scopre quel codice.
- Trova: QR, Data Matrix, codici a barre dritti o storti fino a 15 gradi, di lato, e quelli a più righe (PDF417). Copre anche il numero stampato accanto alle barre.
- Provato su 142 pagine senza codici: nessun falso allarme. Su 240 codici inventati, stampati male e storti: trovati 235.
- Limite noto: possono sfuggire i codici a barre alti meno di 3 mm, quelli in diagonale e i Data Matrix con quadratini minuscoli.
- File: `js/codici.js` (nuovo), `js/libreria.js`, `js/scansioni.js`, `js/ricerca.js`, `js/app.js`, `js/lingua.js`, `sw.js`, `tests/prova.py`
- Verifica: QR e codice a barre inventati coperti; loghi e grafici no.

## Fase 5: telefono
- [x] Fatta (29 dicembre 2026). Provata da Alessandro sul suo iPhone: funziona.
- Tasto «Togli» nella barra: trascinando il dito si tolgono per intero tutti i riquadri sfiorati, che prima diventano rossi; un tocco toglie il più vicino. Un solo strumento acceso alla volta.
- Obiettivo: togliere più riquadri insieme anche col dito, e prova su un iPhone vero.
- Scansione aperta sull'iPhone di Alessandro (Fase 3): ha funzionato tutto (29 dicembre 2026).
- File: `index.html`, `js/app.js`, `js/lingua.js`, `stile.css`, `tests/prova.py`
- Verifica: prova automatica sul telefono simulato, poi conferma di Alessandro sul suo iPhone.

## Fase 8: pagina di lavoro più semplice e bella
- [x] Fatta (29 dicembre 2026)
- Chiesta da Alessandro il 29 dicembre 2026: versione semplice, intuitiva e bella della pagina dove si coprono i dati, con la skill taste.
- In alto quanti riquadri neri ci sono; poi solo i dati trovati (gli altri si aprono con un tasto), poi «Manca qualcosa?». Una categoria spenta resta sempre in vista.
- «Copri» e «Togli» sopra il foglio, con una riga che spiega cosa fa lo strumento acceso. Ci sono su computer, tablet e telefono. «Riquadro» ora si chiama «Copri».
- Sul telefono «Dati» ed «Esporta» sono due fogli separati; si chiudono toccando fuori.
- Giallo solo per il passo finale. «Mantieni il testo selezionabile» è in «Opzioni», acceso.
- File: `index.html`, `stile.css`, `js/app.js`, `js/lingua.js`, `tests/prova.py`
- Verifica: tutte le prove, schermate guardate su computer, tablet e telefono, chiaro e scuro.

## Fase 7: beta pubblica
- [x] Fatta (29 dicembre 2026)
- Deciso da Alessandro (29 dicembre 2026): scritta «Beta», tutto gratis e senza limiti, più «Pro in arrivo» senza pulsante né prezzo. Rilascio definitivo in primavera 2027.
- La scritta sta in fondo alla pagina iniziale, sopra Privacy. Dice anche che ricerca automatica e cancellazione definitiva resteranno gratuite: è una promessa pubblica, la Pro deve rispettarla.
- La beta non raccoglie nessun dato in più: le pagine privacy non cambiano.
- File: `index.html`, `stile.css`, `js/lingua.js`, `README.md`, `tests/prova.py`
- Verifica: prove automatiche passate, schermate guardate su computer e telefono. La pagina iniziale è gialla sia in chiaro sia in scuro.

## Fase 9: versione Pro
- [ ] Fatta. Non iniziare finché le «Decisioni aperte» non sono chiuse.
- Deciso da Alessandro (29 dicembre 2026):
  - Gratuita: 2 PDF aperti insieme. Pro: illimitati, più un solo ZIP con tutti i file creati.
  - Al terzo PDF una schermata spiega la Pro; i primi due restano aperti. Prima di scrivere codice si fa vedere il disegno.
  - Pagamento con PayPal o Satispay, con invio automatico dei codici di attivazione.
- Decisioni aperte:
  1. Prezzo, e se pagamento unico o abbonamento. Consiglio dato: 9,99 € una volta sola.
  2. PayPal, Satispay o tutti e due. Consiglio: solo PayPal all'inizio.
  3. Chi manda i codici: serve un piccolo server (per esempio Firebase Functions, che chiede il piano a consumo con una carta collegata) e un servizio per le email.
  4. IVA e fatture restano ad Alessandro: da chiedere a un commercialista, anche per le vendite in altri paesi.
- Proposta per l'automazione: PayPal avvisa il server, il server controlla che il pagamento sia vero, crea un codice firmato e lo manda per email. L'app controlla la firma sul dispositivo, senza collegarsi a niente. Rimborsi, codici persi e codici passati ad altri sono da decidere.
- «Nessun dato esce dal dispositivo» vale anche per la Pro: la CSP di `index.html` non si allarga. Pagamento su una pagina separata, meglio se su un altro indirizzo, perché le parole salvate dall'app si leggono da tutto `blackout-pdf.web.app`.
- Il codice è pubblico e gira nel browser: il limite si può aggirare.
- Il riquadro Pro della pagina iniziale è già disegnato: il link al mockup lo dà Alessandro in chat. Sostituisce «Pro in arrivo» quando la Pro esiste.
- Le pagine privacy vanno aggiornate: per la Pro si trattano email e pagamento.
- Verifica: prove automatiche passate, un pagamento di prova dall'inizio alla fine, schermate guardate su computer e telefono, chiaro e scuro, e nessuna richiesta fuori dal sito dalla pagina dei PDF.

## Errori noti, da correggere
- Nessuno.

## Idee non decise
- Annulla e ripeti
