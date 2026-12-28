// Testi dell'interfaccia. L'inglese è la lingua di partenza, l'italiano si sceglie in fondo alla pagina iniziale.
const T = {
  en: {
    descr: 'Permanently black out personal data in your PDFs. Your files stay on your device.',
    h1a: 'Black out', h1b: 'before you send that PDF', h1: 'Black out personal data before you send that PDF', gioco: 'Pause or resume the animation',
    intro: 'Names, addresses and codes are truly gone from the new file. Your PDF never leaves this device.',
    scegli: 'Choose a PDF', prova: 'Try an example', trascina: 'You can also drop files here.', privacy: 'Privacy', aggiorna: 'Update app', altra: 'Italiano',
    cosa: 'What to cover', altro: 'Other PDF', parole: 'Words to cover', aiuto: 'Type the actual data, one item per line, such as the surname, street or town.', trovati: 'Found automatically',
    pagina: 'On the page', mouse: 'Drag to cover QR codes, barcodes and signatures. Click a word to cover it, or a black box to remove it. Drag with the right button to remove every box in an area.', tocco: 'Tap a word to cover it, or a black box to remove it. For QR codes, barcodes and signatures, use “Box”.',
    strato: 'Keep text selectable', strato2: 'On: you can search and copy the text that isn\'t covered. Off: each page is just an image.', aperti: 'Open files', visto: 'I have checked every page', crea: 'Create blacked-out PDF', condividi: 'Save or share',
    pagine: 'PDF pages', strumenti: 'Tools', riquadro: 'Box', esporta: 'Export', rilascia: 'Drop your PDFs here', file: 'Choose PDFs',
    nomi: 'Names', banche: 'Banks', cf: 'Italian tax code', iban: 'Italian IBAN', mail: 'Email', tel: 'Phone numbers', via: 'Italian addresses', cod: 'Customer, contract, POD and PDR codes', num: 'Numbers with 8 or more digits',
    ricopri: 'Cover again', scopri: 'Don\'t cover', togli: 'Remove this box', resta: k => `“${k}” also appears on its own`, copri: 'Cover',
    solopdf: 'Choose at least one PDF file.', leggo: (i, n, f, t) => `Reading page ${i} of ${n}` + (t > 1 ? `, PDF ${f} of ${t}` : ''), titolo: (n, t) => `Page ${n} of ${t}`,
    chiuso: n => `“${n}” is password-protected.`, rotto: n => `“${n}” can't be opened.`, foto: n => n === 1 ? 'One page has no readable text: cover its data by hand.' : `${n} pages have no readable text: cover their data by hand.`,
    vecchio: 'This browser can\'t read PDFs. Update it and try again.', noesempio: 'The example can\'t be opened. Check your connection.', dito: 'Drag your finger over the area to cover. Tap “Box” again to scroll.',
    creo: (a, b) => `Creating page ${a} of ${b}`, nomefile: 'blacked-out', esito: (n, t) => n > 1 ? `${n} PDFs ${t ? 'ready' : 'saved to your downloads'}.` : `PDF ${t ? 'ready' : 'saved to your downloads'}.`,
    senza: ' A word you wanted covered is still visible, so I left out the selectable text. Check the boxes you removed.', errore: 'The PDF couldn\'t be created. Try fewer pages at a time.', cerco: 'Checking for updates' },
  it: {
    descr: 'Copri per sempre i dati personali nei tuoi PDF. I file restano sul tuo dispositivo.',
    h1a: 'Copri i dati di', h1b: 'prima di inviare un PDF', h1: 'Copri i dati personali prima di inviare un PDF', gioco: 'Ferma o riavvia l\'animazione',
    intro: 'Nomi, indirizzi e codici spariscono davvero dal nuovo file. Il PDF non lascia mai questo dispositivo.',
    scegli: 'Scegli un PDF', prova: 'Prova con un esempio', trascina: 'Puoi anche trascinare qui i file.', privacy: 'Privacy', aggiorna: 'Aggiorna app', altra: 'English',
    cosa: 'Cosa coprire', altro: 'Altro PDF', parole: 'Parole da coprire', aiuto: 'Scrivi il dato vero, uno per riga. Per esempio il cognome, la via o il comune.', trovati: 'Trovati in automatico',
    pagina: 'Sulla pagina', mouse: 'Trascina per coprire QR, codici a barre e firme. Clicca una parola per coprirla, un riquadro nero per toglierlo. Trascina con il tasto destro per togliere tutti i riquadri di una zona.', tocco: 'Tocca una parola per coprirla, un riquadro nero per toglierlo. Per QR, codici a barre e firme usa «Riquadro».',
    strato: 'Mantieni il testo selezionabile', strato2: 'Attivo: il testo non coperto si può cercare e copiare. Spento: ogni pagina è solo un\'immagine.', aperti: 'File aperti', visto: 'Ho controllato ogni pagina', crea: 'Crea PDF anonimo', condividi: 'Salva o condividi',
    pagine: 'Pagine del PDF', strumenti: 'Strumenti', riquadro: 'Riquadro', esporta: 'Esporta', rilascia: 'Rilascia i PDF qui', file: 'Scegli i PDF',
    nomi: 'Nomi e cognomi', banche: 'Banche', cf: 'Codice fiscale', iban: 'IBAN', mail: 'Email', tel: 'Telefoni', via: 'Indirizzi e CAP', cod: 'Codici cliente, contratto, POD, PDR', num: 'Numeri di almeno 8 cifre',
    ricopri: 'Copri di nuovo', scopri: 'Non coprire', togli: 'Togli il riquadro', resta: k => `«${k}» compare anche da solo`, copri: 'Copri',
    solopdf: 'Scegli almeno un file PDF.', leggo: (i, n, f, t) => `Leggo la pagina ${i} di ${n}` + (t > 1 ? `, PDF ${f} di ${t}` : ''), titolo: (n, t) => `Pagina ${n} di ${t}`,
    chiuso: n => `«${n}» è protetto da password.`, rotto: n => `«${n}» non si apre.`, foto: n => n === 1 ? 'In una pagina non c\'è testo leggibile: copri i dati a mano.' : `In ${n} pagine non c'è testo leggibile: copri i dati a mano.`,
    vecchio: 'Questo browser non riesce a leggere i PDF. Aggiornalo e riprova.', noesempio: 'Non riesco ad aprire l\'esempio. Controlla la connessione.', dito: 'Trascina il dito sulla parte da coprire. Tocca di nuovo «Riquadro» per scorrere.',
    creo: (a, b) => `Creo la pagina ${a} di ${b}`, nomefile: 'documento-anonimo', esito: (n, t) => n > 1 ? `${n} PDF ${t ? 'pronti' : 'salvati nei download'}.` : `PDF ${t ? 'pronto' : 'salvato nei download'}.`,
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
