// Testi dell'interfaccia. L'inglese è la lingua di partenza, l'italiano si sceglie in fondo alla pagina iniziale.
const T = {
  en: {
    descr: 'Permanently black out personal data in your PDFs. Your files stay on your device.',
    h1a: 'Black out your sensitive data', h1b: 'before you send that PDF', h1: 'Black out your sensitive data before you send that PDF', gioco: 'Pause or resume the animation',
    intro: 'Names, addresses and codes are truly gone from the new file. Your PDF never leaves this device.',
    scegli: 'Choose a PDF', prova: 'Try an example', trascina: 'You can also drop files here.', privacy: 'Privacy', aggiorna: 'Update app', altra: 'Italiano',
    beta: 'Beta', beta1: 'Everything is free, with no limit on PDFs.', beta2: 'Pro is coming: automatic search and permanent removal will stay free.',
    cosa: 'What to cover', altro: 'Other PDF', dati: 'Data', parole: 'Words to cover', aiuto: 'Type the real data, one per line: a surname, a street, a town.', trovati: 'Found automatically',
    totale: n => n ? n === 1 ? '1 black box' : `${n} black boxes` : 'Nothing covered', vuote: n => `Show ${n} not found`, meno: 'Hide those not found', opzioni: 'Options',
    copri1: 'Drag to cover an area, or click a word. To remove: click a black box, or drag with the right mouse button over several.', togli1: 'Drag over the boxes to remove, or click one. With the right mouse button you can do this at any time.', copri2: 'Tap a word to cover it, or a black box to remove it.',
    strato: 'Keep text selectable', strato2: 'On: you can search and copy the text that isn\'t covered. Off: each page is just an image.', aperti: 'Open files', visto: 'I have checked every page', crea: 'Create blacked-out PDF', condividi: 'Save or share',
    pagine: 'PDF pages', strumenti: 'Tools', riquadro: 'Cover', gomma: 'Remove', esporta: 'Export', rilascia: 'Drop your PDFs here', file: 'Choose PDFs',
    nomi: 'Names', banche: 'Banks', cf: 'Italian tax code', iban: 'IBAN', mail: 'Email', tel: 'Phone numbers', via: 'Addresses', cod: 'Customer, contract, POD and PDR codes', qr: 'QR codes and barcodes', num: 'Numbers with 8 or more digits',
    nascita: 'Date and place of birth', documento: 'ID card, licence and passport', servizio: 'User and service codes', pagamento: 'Payment and mandate codes', fisco: 'VAT and tax numbers', ordine: 'Order references',
    matricola: 'Employee number', rapporto: 'Employment dates', previdenza: 'Social security numbers', netto: 'Gross and net pay', conto: 'Account and branch numbers', carta: 'Card numbers', saldo: 'Balances', altri: 'Other data',
    tipo: 'Type', tipodi: n => `Document type of ${n}`, t_bolletta: 'Utility bill', t_fattura: 'Invoice', t_busta: 'Payslip', t_conto: 'Bank statement', t_altro: 'Other document',
    manca: 'Something missing?', regola: 'Cover what follows a label', etichetta: 'Label printed before the data', etichetta2: 'For example “Customer number”. Write the label, not the data itself.', dove: 'Category', agg: 'Add', pertipo: t => `Saved on this device for: ${t}.`,
    dopo: e => `after “${e}”`, togliregola: 'Delete this rule', corta: 'Write the label first.', sembra: 'This looks like the data itself. Write the label printed before it, or use “Words to cover”.',
    niente: e => `Nothing found after “${e}”. Check how it\'s written in the PDF.`, aggiunta: v => `Now covered: ${v.join(', ')}`, spente: n => `Not covered, as you chose before: ${n}.`,
    ricorda: 'Remember these words', ricorda2: 'They stay in this browser. Avoid it on a shared computer.', cancella: 'Delete saved rules and words', sicuro: 'Delete all the rules and words saved on this device? This can\'t be undone.', cancellato: 'Deleted. Nothing is saved any more.', nonsalvo: 'This browser isn\'t letting the app save or delete data.',
    ricopri: 'Cover again', scopri: 'Don\'t cover', togli: 'Remove this box', resta: k => `“${k}” also appears on its own`, copri: 'Cover',
    solopdf: 'Choose at least one PDF file.', leggo: (i, n, f, t) => `Reading page ${i} of ${n}` + (t > 1 ? `, PDF ${f} of ${t}` : ''), titolo: (n, t) => `Page ${n} of ${t}`,
    chiuso: n => `“${n}” is password-protected.`, rotto: n => `“${n}” can't be opened.`, foto: n => n === 1 ? 'One page has no readable text: cover its data by hand.' : `${n} pages have no readable text: cover their data by hand.`,
    scarico: 'Getting the scan reader ready. The first time it downloads a few MB.', ferma: 'Stop reading', leggoscan: (i, n) => `Page ${i} of ${n} is a scan. Reading it on this device`, saltate: n => n === 1 ? 'One scanned page wasn\'t read: cover its data by hand.' : `${n} scanned pages weren't read: cover their data by hand.`, scansione: 'scan, check carefully',
    lette: n => (n === 1 ? 'One page is a scan: I read it on this device.' : `${n} pages are scans: I read them on this device.`) + ' Reading can go wrong, so check every box.', nolettore: 'The scan reader didn\'t load. Check your connection and open the file again.',
    vecchio: 'This browser can\'t read PDFs. Update it and try again.', noesempio: 'The example can\'t be opened. Check your connection.', dito: 'Drag your finger over the area to cover. Tap “Cover” again to scroll.', dito2: 'Drag your finger over the boxes to remove. Tap “Remove” again to scroll.',
    creo: (a, b) => `Creating page ${a} of ${b}`, documento0: 'document', esito: (n, t) => n > 1 ? `${n} PDFs ${t ? 'ready' : 'saved to your downloads'}.` : `PDF ${t ? 'ready' : 'saved to your downloads'}.`,
    senza: ' A word you wanted covered is still visible, so I left out the selectable text. Check the boxes you removed.', errore: 'The PDF couldn\'t be created. Try fewer pages at a time.', cerco: 'Checking for updates' },
  it: {
    descr: 'Copri per sempre i dati personali nei tuoi PDF. I file restano sul tuo dispositivo.',
    h1a: 'Copri i tuoi dati sensibili', h1b: 'prima di inviare un PDF', h1: 'Copri i tuoi dati sensibili prima di inviare un PDF', gioco: 'Ferma o riavvia l\'animazione',
    intro: 'Nomi, indirizzi e codici spariscono davvero dal nuovo file. Il PDF non lascia mai questo dispositivo.',
    scegli: 'Scegli un PDF', prova: 'Prova con un esempio', trascina: 'Puoi anche trascinare qui i file.', privacy: 'Privacy', aggiorna: 'Aggiorna app', altra: 'English',
    beta: 'Beta', beta1: 'Tutto è gratis, senza limiti di PDF.', beta2: 'Pro in arrivo: la ricerca automatica e la cancellazione definitiva resteranno gratuite.',
    cosa: 'Cosa coprire', altro: 'Altro PDF', dati: 'Dati', parole: 'Parole da coprire', aiuto: 'Scrivi il dato vero, uno per riga: un cognome, una via, un comune.', trovati: 'Trovati in automatico',
    totale: n => n ? n === 1 ? '1 riquadro nero' : `${n} riquadri neri` : 'Niente è coperto', vuote: n => n === 1 ? 'Mostra 1 dato non trovato' : `Mostra ${n} dati non trovati`, meno: 'Nascondi quelli non trovati', opzioni: 'Opzioni',
    copri1: 'Trascina per coprire una zona, o clicca una parola. Per togliere: clicca un riquadro nero, o trascina col tasto destro del mouse su più riquadri.', togli1: 'Trascina sui riquadri da togliere, o cliccane uno. Col tasto destro del mouse puoi farlo in ogni momento.', copri2: 'Tocca una parola per coprirla, un riquadro nero per toglierlo.',
    strato: 'Mantieni il testo selezionabile', strato2: 'Attivo: il testo non coperto si può cercare e copiare. Spento: ogni pagina è solo un\'immagine.', aperti: 'File aperti', visto: 'Ho controllato ogni pagina', crea: 'Crea PDF anonimo', condividi: 'Salva o condividi',
    pagine: 'Pagine del PDF', strumenti: 'Strumenti', riquadro: 'Copri', gomma: 'Togli', esporta: 'Esporta', rilascia: 'Rilascia i PDF qui', file: 'Scegli i PDF',
    nomi: 'Nomi e cognomi', banche: 'Banche', cf: 'Codice fiscale', iban: 'IBAN', mail: 'Email', tel: 'Telefoni', via: 'Indirizzi e CAP', cod: 'Codici cliente, contratto, POD, PDR', qr: 'QR e codici a barre', num: 'Numeri di almeno 8 cifre',
    nascita: 'Data e luogo di nascita', documento: 'Carta d\'identità, patente, passaporto', servizio: 'Codici utente e servizio', pagamento: 'Codici di pagamento e mandato', fisco: 'Partita IVA e codici fiscali esteri', ordine: 'Riferimenti dell\'ordine',
    matricola: 'Matricola', rapporto: 'Date di assunzione e cessazione', previdenza: 'Posizioni INPS e INAIL', netto: 'Stipendio lordo e netto', conto: 'Numero di conto, ABI, CAB', carta: 'Numeri di carta', saldo: 'Saldi', altri: 'Altri dati',
    tipo: 'Tipo', tipodi: n => `Tipo di documento di ${n}`, t_bolletta: 'Bolletta', t_fattura: 'Fattura', t_busta: 'Busta paga', t_conto: 'Estratto conto', t_altro: 'Altro documento',
    manca: 'Manca qualcosa?', regola: 'Copri ciò che segue un\'etichetta', etichetta: 'Etichetta scritta prima del dato', etichetta2: 'Per esempio «Numero cliente». Scrivi l\'etichetta, non il dato.', dove: 'Categoria', agg: 'Aggiungi', pertipo: t => `Si salva su questo dispositivo per: ${t}.`,
    dopo: e => `dopo «${e}»`, togliregola: 'Elimina la regola', corta: 'Scrivi prima l\'etichetta.', sembra: 'Questo sembra il dato vero. Scrivi l\'etichetta che lo precede, oppure usa «Parole da coprire».',
    niente: e => `Non trovo niente dopo «${e}». Controlla com'è scritto nel PDF.`, aggiunta: v => `Ora coperto: ${v.join(', ')}`, spente: n => `Non coperti, per una tua scelta salvata: ${n}.`,
    ricorda: 'Ricorda queste parole', ricorda2: 'Restano in questo browser. Meglio di no su un computer condiviso.', cancella: 'Cancella regole e parole salvate', sicuro: 'Cancello tutte le regole e le parole salvate su questo dispositivo? Non si può annullare.', cancellato: 'Cancellato. Non resta salvato niente.', nonsalvo: 'Questo browser non permette all\'app di salvare o cancellare i dati.',
    ricopri: 'Copri di nuovo', scopri: 'Non coprire', togli: 'Togli il riquadro', resta: k => `«${k}» compare anche da solo`, copri: 'Copri',
    solopdf: 'Scegli almeno un file PDF.', leggo: (i, n, f, t) => `Leggo la pagina ${i} di ${n}` + (t > 1 ? `, PDF ${f} di ${t}` : ''), titolo: (n, t) => `Pagina ${n} di ${t}`,
    chiuso: n => `«${n}» è protetto da password.`, rotto: n => `«${n}» non si apre.`, foto: n => n === 1 ? 'In una pagina non c\'è testo leggibile: copri i dati a mano.' : `In ${n} pagine non c'è testo leggibile: copri i dati a mano.`,
    scarico: 'Preparo il lettore di scansioni. La prima volta scarica qualche MB.', ferma: 'Interrompi la lettura', leggoscan: (i, n) => `La pagina ${i} di ${n} è una scansione. La leggo su questo dispositivo`, saltate: n => n === 1 ? 'Una pagina scansionata non è stata letta: copri i dati a mano.' : `${n} pagine scansionate non sono state lette: copri i dati a mano.`, scansione: 'scansione, controlla bene',
    lette: n => (n === 1 ? 'Una pagina è una scansione: l\'ho letta su questo dispositivo.' : `${n} pagine sono scansioni: le ho lette su questo dispositivo.`) + ' La lettura può sbagliare, controlla ogni riquadro.', nolettore: 'Il lettore di scansioni non si è caricato. Controlla la connessione e riapri il file.',
    vecchio: 'Questo browser non riesce a leggere i PDF. Aggiornalo e riprova.', noesempio: 'Non riesco ad aprire l\'esempio. Controlla la connessione.', dito: 'Trascina il dito sulla parte da coprire. Ritocca «Copri» per scorrere.', dito2: 'Trascina il dito sui riquadri da togliere. Ritocca «Togli» per scorrere.',
    creo: (a, b) => `Creo la pagina ${a} di ${b}`, documento0: 'documento', esito: (n, t) => n > 1 ? `${n} PDF ${t ? 'pronti' : 'salvati nei download'}.` : `PDF ${t ? 'pronto' : 'salvato nei download'}.`,
    senza: ' Una parola da coprire è ancora visibile, quindi ho escluso il testo copiabile. Controlla i riquadri che hai tolto.', errore: 'Non riesco a creare il PDF. Prova con meno pagine alla volta.', cerco: 'Cerco aggiornamenti' } };
let l = 'en'; try { if (localStorage.getItem('blackoutpdf-lingua') === 'it') l = 'it'; } catch { }
export const lingua = () => l;
export const t = (k, ...a) => typeof T[l][k] === 'function' ? T[l][k](...a) : T[l][k];
export function traduci() {
  document.documentElement.lang = l; document.querySelector('meta[name=description]').content = t('descr');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-label', t(e.dataset.a)));
  document.querySelector('#privacy').href = l === 'it' ? 'privacy-it.html' : 'privacy.html';
}
export function cambia() { l = l === 'en' ? 'it' : 'en'; try { localStorage.setItem('blackoutpdf-lingua', l); } catch { } traduci(); }
