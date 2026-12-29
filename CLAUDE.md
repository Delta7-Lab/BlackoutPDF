# BlackoutPDF
App statica in inglese e italiano (niente build, niente framework) che copre per sempre i dati personali nei PDF. Sito: https://blackout-pdf.web.app, su Firebase Hosting (progetto `blackout-pdf`). A ogni Merge su `main` lo pubblica `.github/workflows/pubblica.yml`.

## Regole che non si toccano
- Nessun dato esce dal dispositivo: niente servizi esterni, statistiche, CDN o font remoti. La CSP in `index.html` lo impone, non allargarla.
- Il nuovo PDF si costruisce da zero (`js/nuovo-pdf.js`), mai modificando l'originale: nell'originale resterebbero tracce.
- Il testo copiabile contiene solo caratteri visibili e non coperti. Dopo la creazione il file viene riletto: se una parola è rimasta, si esclude il testo.
- Si salvano solo regole (etichette). Dati veri solo se lo chiede chi usa l'app e solo su `blackout-pdf.web.app`, indirizzo usato da questa app sola (`js/memoria.js`).
- Mai PDF veri, nomi o codici reali nella repository o nelle prove. `esempio.pdf` ed `example.pdf` sono inventati (`tests/crea_esempio.py`).

## Dove si trova cosa
- `js/testo.js` posizione di ogni carattere, in ordine del file e in ordine visivo (si cerca in entrambi)
- `js/ricerca.js` categorie e riquadri; `js/nomi.js` persone (etichette, elenco nomi, controllo col codice fiscale) e banche; `js/estero.js` IBAN, telefoni, indirizzi e codici stranieri
- `js/tipi.js` tipi di documento, etichette per tipo e ricerca di ciò che le segue; `js/memoria.js` regole e parole salvate sul dispositivo
- `js/lingua.js` tutti i testi, in inglese (predefinito) e italiano: aggiungi ogni testo nuovo in entrambe; `js/titolo.js` animazione del titolo
- `js/scansioni.js` pagine che sono immagini: quali leggere e come diventano caratteri; `js/lettore.js` motore OCR in un processo a parte (sfondo, raddrizzamento, doppia lettura)
- `js/codici.js` posizione di QR e codici a barre, trovati dalla forma e mai letti
- `js/app.js` interfaccia; `sw.js` uso senza internet
- `vendor/pdfjs` copia di pdfjs-dist 6.2.108; `vendor/ocr` motore e lingue di Tesseract, origine in `LEGGIMI.txt`: si scaricano solo alla prima scansione, mai in `BASE`

## Prima di ogni modifica pubblicata
- `python3 tests/prova.py` deve finire con TUTTO A POSTO (mostra solo gli errori; `TUTTO=1` le mostra tutte, `FOTO=cartella` salva le schermate)
- Cambi in `vendor/`, `fonts/`, `icons/`: aumenta `VERSIONE` in `sw.js`, altrimenti restano i file vecchi. File nuovi: aggiungili a `BASE`.
- Lavora su un ramo e apri una Pull Request: il Merge lo fa Alessandro. Riepilogo semplice, con il link al sito alla fine.

## Come si lavora
- Cosa resta da fare e in che ordine: `PLAN.md`. Una fase per chat, le decisioni importanti si scrivono lì.
- Per un errore: prima riproducilo con una prova che fallisce, poi correggi solo la causa confermata.
- "Fatto" vuol dire prova passata, e schermata guardata se cambia l'aspetto.
- Per la grafica usa la skill taste (design-taste-frontend). Giallo evidenziatore, nero pennarello, bianco carta.
- Non leggere `vendor/` né i file `.woff`: sono grandi e non si modificano.

## Trappole già incontrate
- Sul telefono il clic che segue il tocco cade sul riquadro appena creato: c'è `toccata` in `js/app.js`.
- Lo schermo del telefono arrotonda i riquadri: `.bx` ha un filo nero attorno (`box-shadow`), non toglierlo o spuntano le code delle lettere.
- Nelle prove, il primo tocco subito dopo uno scorrimento o un trascinamento va perso: aspetta 600 ms prima di toccare un tasto.
- Il vecchio indirizzo `delta7-lab.github.io/BlackoutPDF/` è chiuso: il rimando al nuovo sta nella repository della vetrina, cartella `BlackoutPDF`.
- Il testo dei PDF può avere lettere spaziate, ruotate o doppie: si cerca sempre in entrambi gli ordini di lettura.
- Una parola comune in `NOMI` o `ESTERI` copre testo normale ("Potenza Max Prelevata"): i nomi ambigui vanno in `INCERTI` o `COMUNI`, le parole che non sono cognomi in `NO`.
- Nelle scansioni la posizione delle singole lettere è stimata e può arrivare in disordine: si copre sempre la parola intera (`p.scansione`). `p.G` è la posizione sulla pagina, `p.L` la stessa come se il foglio fosse dritto e serve solo a leggere le righe.
- Una scansione scambia lettere e cifre (0 e O, 1 e I): le ricerche tolleranti sono in `SCANSIONE` e `SIMILI` in `js/ricerca.js`.
- Un pezzo di codice a barre rimasto fuori dal riquadro si legge ancora: la prova controlla i pixel del nuovo PDF, non il numero di riquadri.
- La CSP di `js/lettore.js` sta in `firebase.json`: un processo a parte non eredita quella di `index.html`.
- Una modifica unita dopo il Merge della Pull Request non arriva al sito: controlla che sia ancora aperta prima di aggiungere altro.

## Compact instructions
Conserva: fase in corso, ramo e Pull Request aperti, prove fallite, decisioni di Alessandro.
