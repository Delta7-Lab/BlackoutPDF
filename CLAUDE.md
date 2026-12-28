# BlackoutPDF
App statica in inglese e italiano (niente build, niente framework) che copre per sempre i dati personali nei PDF. GitHub Pages dal ramo `main`.

## Regole che non si toccano
- Nessun dato esce dal dispositivo: niente servizi esterni, statistiche, CDN o font remoti. La CSP in `index.html` lo impone, non allargarla.
- Il nuovo PDF si costruisce da zero (`js/nuovo-pdf.js`), mai modificando l'originale: nell'originale resterebbero tracce.
- Il testo copiabile contiene solo caratteri visibili e non coperti. Dopo la creazione il file viene riletto: se una parola è rimasta, si esclude il testo.
- Mai PDF veri, nomi o codici reali nella repository o nelle prove. `esempio.pdf` ed `example.pdf` sono inventati (`tests/crea_esempio.py`).

## Dove si trova cosa
- `js/testo.js` posizione di ogni carattere, in ordine del file e in ordine visivo (si cerca in entrambi)
- `js/ricerca.js` categorie e riquadri; `js/nomi.js` persone (etichette, elenco nomi, controllo col codice fiscale) e banche
- `js/lingua.js` tutti i testi, in inglese (predefinito) e italiano: aggiungi ogni testo nuovo in entrambe; `js/titolo.js` animazione del titolo
- `js/app.js` interfaccia; `sw.js` uso senza internet
- `vendor/pdfjs` copia di pdfjs-dist 6.2.108

## Prima di ogni modifica pubblicata
- `python3 tests/prova.py` deve finire con TUTTO A POSTO (`FOTO=cartella` salva le schermate)
- Cambi in `vendor/`, `fonts/`, `icons/`: aumenta `VERSIONE` in `sw.js`, altrimenti restano i file vecchi. File nuovi: aggiungili a `BASE`.
- Lavora su un ramo e apri una Pull Request: il Merge lo fa Alessandro. Riepilogo semplice, con il link al sito alla fine.

## Da fare
- [ ] Riconoscere meglio documenti non italiani (indirizzi, IBAN di altri paesi)
- [ ] Riconoscere il testo nelle scansioni (OCR locale)
