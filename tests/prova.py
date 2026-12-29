"""Prove automatiche. Uso: python3 tests/prova.py  (servono reportlab, playwright, pdftotext)"""
import functools, glob, http.server, os, subprocess, sys, tempfile, threading, time
from reportlab.pdfgen import canvas
from playwright.sync_api import sync_playwright
RADICE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); T = tempfile.mkdtemp(); errori = []
FOTO = os.environ.get('FOTO'); TUTTO = os.environ.get('TUTTO')
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.wasm': 'application/wasm'}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RADICE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'
def ok(nome, v, extra=''):
    if not v or TUTTO: print('ok  ' if v else 'NO  ', nome, str(extra)[:1500] if not v else '')
    if not v: errori.append(nome)
def doc(f):
    c = canvas.Canvas(f); c.setTitle('Bolletta Mario Rossi'); c.setAuthor('Mario Rossi'); c.setFont('Helvetica', 12)
    for i, l in enumerate(['Intestata a Mario Rossi', 'ROSSI MARIO', 'Via Garibaldi 12', '40033 CASALTEST DI PROVA BO', 'Codice fiscale RSSMRA80A01F205X', 'Codice fiscale TRMKWM85A01F205X di Turmani Kwame', 'POD IT001E12345678  Matricola 98A7654', 'IBAN IT60 X054 2811 1010 0000 0123 456', 'anna@example.com  333 1234567', 'Addebito presso UNICREDIT oppure Banca di Bologna', 'Consumi F1  312  298  1305 kWh', 'Totale da pagare 1.234,56', 'in via presuntiva 120 Smc', 'Gentile Cliente, mercato libero', 'Potenza Max Prelevata 3,1 kW']): c.drawString(50, 790 - i * 24, l)
    c.setFont('Helvetica', 9); t = c.beginText(50, 440); t.setCharSpace(3); t.setHorizScale(80); t.textOut('Cliente ROSSI spaziato'); c.drawText(t)
    c.saveState(); c.translate(550, 300); c.rotate(90); c.drawString(0, 0, 'Rossi verticale 777'); c.restoreState()
    c.beginForm('x'); c.drawString(0, 0, 'Modulo Rossi interno'); c.endForm(); c.saveState(); c.translate(200, 380); c.scale(1.5, 1.5); c.doForm('x'); c.restoreState()
    c.setFillColorRGB(1, 1, 1); c.drawString(50, 200, 'SegretoBianco'); c.setFillColorRGB(0, 0, 0)
    t = c.beginText(50, 180); t.setTextRenderMode(3); t.textOut('SegretoInvisibile'); c.drawText(t)
    c.rect(50, 60, 80, 80, fill=1); c.showPage(); c.setPageRotation(90); c.drawString(100, 300, 'Pagina ruotata Rossi fine'); c.showPage(); c.save()
# Documenti stranieri, tutti inventati. Per ognuno: righe, cosa deve sparire, cosa deve restare.
STRANIERI = {
 'inglese': (['Bill to', 'Oliver Hawthorne', 'Flat 3, 48 Marlowe Street', 'London NW1 6XE', 'Phone: +44 20 7946 0958', 'Mobile 07700 900123', 'IBAN GB82 WEST 1234 5698 7654 32', 'Account number: 55779911', 'Name: Priyanka Thornbury', 'Dear Mr Hawthorne,', 'Contact: Smithers, John', 'Ship to: Emily R. Whitlock, 1200 Maple Avenue, Springfield, IL 62704', 'Invoice date 14 March 2026', 'Peak usage 312 kWh   Off-peak 298 kWh', 'Total due 1,234.56 GBP', 'Customer Service Team', 'Meter reading 12345 on 31 December 2025', 'Payment is due within 30 days', '17 Church Lane', 'Little Wexcombe', 'Wiltshire SN8 3RT', 'Place Your Order', 'Employee: Siobhan Gallagher', 'NO93 8601 1117 947', 'NO93 8601 1117 948'],
   ['Oliver', 'Hawthorne', 'Marlowe', 'London', '6XE', '7946', '900123', 'GB82', 'WEST', '55779911', 'Priyanka', 'Thornbury', 'Smithers', 'Emily', 'Whitlock', 'Maple', 'Springfield', '62704', 'Church', 'Wexcombe', 'Wiltshire', '3RT', 'Siobhan', 'Gallagher', '1117 947'],
   ['14 March 2026', '312 kWh', '298 kWh', '1,234.56', 'Customer Service Team', '12345 on 31 December 2025', 'due within 30 days', 'Place Your Order', '1117 948']),
 'tedesco': (['Rechnung an', 'Herrn', 'Jürgen Müller-Lindqvist', 'Beispielstraße 12a', '10115 Berlin', 'Telefon: 030 12345-67', 'Mobil +49 (0)151 23456789', 'IBAN DE89 3704 0044 0532 0130 00', 'Kundennummer: KD-448812', 'Sehr geehrte Frau Zwetkow,', 'Kontoinhaber: Klaus von Berg', 'Name Ayse Demirtas', 'Am Alten Hafen 7, 20095 Hamburg', 'Rechnungsdatum 14. März 2026', 'Verbrauch 1.305 kWh   Vorjahr 1.298 kWh', 'Gesamtbetrag 1.234,56 EUR', 'Zählerstand 12345 am 31.12.2025', 'Sehr geehrte Damen und Herren', '12500 Kilowattstunden', 'Frau', 'Annegret Schulze-Ohlendorf', 'Tel.: 0221 / 555 01-23', 'Max Leistung 4,5 kW'],
   ['Jürgen', 'Lindqvist', 'Beispielstra', '10115', 'Berlin', '030 1', '23456789', 'DE89', '3704', '448812', 'Zwetkow', 'Klaus', 'Berg', 'Ayse', 'Demirtas', 'Hafen', 'Hamburg', 'Annegret', 'Ohlendorf', '0221', '01-23'],
   ['14. März 2026', '1.305 kWh', '1.298 kWh', '1.234,56', '12345 am 31.12.2025', 'Damen und Herren', '12500 Kilowattstunden', 'Max Leistung 4,5 kW']),
 'francese': (['Facturé à : Jean-Pierre Lefèvre', '12 bis, rue des Lilas', '75011 Paris', 'Tél. 06 12 34 56 78', 'IBAN FR14 2004 1010 0505 0001 3M02 606', 'Numéro de client : 8844221', 'Titulaire : DUBREUIL Camille', 'Madame Kerouanton', 'Date de facture 14 mars 2026', 'Consommation 1 305 kWh', 'Total à payer 1 234,56 EUR', 'Relevé du 31/12/2025', 'Madame, Monsieur'],
   ['Jean', 'Lefèvre', 'Lilas', '75011', 'Paris', '34 56', 'FR14', '3M02', '8844221', 'DUBREUIL', 'Camille', 'Kerouanton'],
   ['14 mars 2026', '1 305 kWh', '1 234,56', '31/12/2025', 'Madame, Monsieur']),
 'spagnolo': (['Titular: Lucía Fernández Arroyo', 'Calle Mayor 15, 3º B', '28013 Madrid', 'Teléfono: 91 234 56 78', 'Móvil +34 612 345 678', 'IBAN ES91 2100 0418 4502 0005 1332', 'Número de cliente: 7733119', 'Estimado Sr. Ibarrola:', 'Javier Ortega Campos', 'Fecha de factura 14 de marzo de 2026', 'Consumo 1.305 kWh', 'Importe total 1.234,56 EUR', 'Lectura 12345 del 31/12/2025', 'Estimado cliente', 'Tfno: 954 010 203', 'DNI: 12345678Z'],
   ['Lucía', 'Fernández', 'Arroyo', 'Calle Mayor', '28013', 'Madrid', '234 56', '612 345', 'ES91', '1332', '7733119', 'Ibarrola', 'Javier', 'Ortega', 'Campos', '010 203', '12345678', '8Z'],
   ['14 de marzo de 2026', '1.305 kWh', '1.234,56', '12345 del 31/12/2025', 'Estimado cliente'])}
def straniero(f, righe):
    c = canvas.Canvas(f); c.setFont('Helvetica', 12)
    for i, l in enumerate(righe): c.drawString(50, 790 - i * 24, l)
    c.save()
def fermo(pg):
    for _ in range(600):
        if pg.evaluate("!document.querySelector('#lavoro').hidden && !document.querySelector('#lavoro').inert && document.querySelectorAll('.pg canvas').length>0"): return
        time.sleep(.05)
    raise SystemExit('Tempo scaduto: ' + pg.inner_text('#stato'))
def esporta(pg, dest, testo):
    pg.set_checked('#strato', testo); pg.check('#visto')
    with pg.expect_download() as d: pg.click('#salva')
    d.value.save_as(dest); fermo(pg)
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1360, 'height': 860}); pg = cx.new_page(); log, rete = [], []
    cx.on('request', lambda r: rete.append(r.url)); pg.on('console', lambda m: log.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: log.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(3500)
    if FOTO: pg.screenshot(path=FOTO + '/1-inizio.png')
    nomi = set(); larghezze = []
    for _ in range(150):
        nomi.add(pg.evaluate("(b=>b.classList.length===1?b.textContent:'')(document.querySelector('.barra'))")); pg.wait_for_timeout(60)
    nomi.discard(''); TUTTO and print('    nomi nel titolo:', sorted(nomi)); ok('il nome nel titolo cambia', len(nomi) >= 2)
    ok('testo selezionabile già attivo', pg.is_checked('#strato'))
    ok('inglese come lingua di partenza', pg.inner_text('.scegli >> nth=0') == 'Choose a PDF'); pg.click('#lingua'); ok('si passa in italiano', pg.inner_text('.scegli >> nth=0') == 'Scegli un PDF' and pg.evaluate('document.documentElement.lang') == 'it')
    ok('nessun testo mancante', pg.evaluate("[...document.querySelectorAll('[data-t]')].every(e=>e.textContent&&e.textContent!=='undefined')")); pg.click('#lingua')
    pg.click('#esempio'); fermo(pg); pg.wait_for_timeout(300)
    if FOTO: pg.screenshot(path=FOTO + '/2-esempio.png')
    esporta(pg, T + '/es.pdf', True); x = subprocess.run(['pdftotext', T + '/es.pdf', '-'], capture_output=True, text=True).stdout
    ok('esempio: dati coperti senza scrivere nulla', not any(w in x for w in ('Rossi', 'ROSSI', 'Mario', 'MARIO', 'Roma', '40100', 'RSSMRA', '1009988776', 'IT001E', '@', '333', 'Banca')), x)
    ok('esempio: consumi leggibili', all(w in x for w in ('89,30', '31 kWh', 'December')), x)
    doc(T + '/in.pdf'); pg.set_input_files('#files', T + '/in.pdf'); pg.wait_for_timeout(1500); fermo(pg)
    voci = pg.eval_on_selector_all('.voci button', 'e=>e.map(x=>x.textContent)'); TUTTO and print('    trovati:', voci)
    ok('nome fuori elenco riconosciuto dal codice fiscale', 'Turmani Kwame' in voci)
    r = pg.query_selector('.pg').bounding_box(); k = r['width'] / 595.28
    pg.evaluate('scrollTo(0,600)'); r = pg.query_selector('.pg').bounding_box(); n = pg.locator('.bx').count()
    pg.mouse.move(r['x'] + 45 * k, r['y'] + 700 * k); pg.mouse.down(); pg.mouse.move(r['x'] + 135 * k, r['y'] + 790 * k); pg.mouse.up(); ok('riquadro a mano', pg.locator('.bx').count() == n + 1)
    def destro(x0, y0, x1, y1):
        pg.mouse.move(r['x'] + x0 * k, r['y'] + y0 * k); pg.mouse.down(button='right'); pg.mouse.move(r['x'] + x1 * k, r['y'] + y1 * k); pg.mouse.up(button='right')
    prima = pg.locator('.bx').count(); pg.mouse.move(r['x'] + 200 * k, r['y'] + 620 * k); pg.mouse.down(); pg.mouse.move(r['x'] + 260 * k, r['y'] + 660 * k); pg.mouse.up(); pg.mouse.move(r['x'] + 300 * k, r['y'] + 620 * k); pg.mouse.down(); pg.mouse.move(r['x'] + 360 * k, r['y'] + 660 * k); pg.mouse.up()
    ok('due riquadri in più', pg.locator('.bx').count() == prima + 2); destro(370, 670, 190, 610); ok('tasto destro: toglie i riquadri della zona', pg.locator('.bx').count() == prima)
    pg.mouse.move(r['x'] + 200 * k, r['y'] + 620 * k); pg.mouse.down(); pg.mouse.move(r['x'] + 260 * k, r['y'] + 660 * k); pg.mouse.up(); destro(230, 640, 231, 641); ok('clic destro: toglie un riquadro', pg.locator('.bx').count() == prima)
    esporta(pg, T + '/a.pdf', True); x = subprocess.run(['pdftotext', '-layout', T + '/a.pdf', '-'], capture_output=True, text=True).stdout; raw = open(T + '/a.pdf', 'rb').read()
    ok('tutti i dati coperti', not any(w.lower() in x.lower() for w in ('Rossi', 'Mario', 'Turmani', 'Kwame', 'Garibaldi', 'CASALTEST', 'RSSMRA', 'TRMKWM', 'IT001E', '98A7654', 'IT60', 'anna@', '1234567', 'unicredit', 'Bologna')), x)
    ok('testo invisibile escluso', 'Segreto' not in x); ok('niente dati nel file grezzo', b'Rossi' not in raw and b'Mario' not in raw)
    ok('il resto rimane', all(w in x for w in ('312', '1305 kWh', '1.234,56', 'in via presuntiva 120', 'Gentile Cliente', 'Max Prelevata', 'verticale', 'ruotata', 'interno')), x)
    esporta(pg, T + '/b.pdf', False); ok('senza testo copiabile', not subprocess.run(['pdftotext', T + '/b.pdf', '-'], capture_output=True, text=True).stdout.strip())
    ok('nome del file sopra la pagina', pg.inner_text('.titoletto >> nth=0').replace('\n', '').startswith('in.pdf'))
    pg.evaluate('scrollTo(0,0)'); r = pg.query_selector('.pg').bounding_box(); n = pg.locator('.bx').count(); destro(45, 70, 300, 105); ok('tasto destro: scopre il testo', pg.locator('.bx').count() == n - 2, f"{n} {pg.locator('.bx').count()}")
    for lingua, (righe, via, resta) in STRANIERI.items():
        straniero(T + '/s.pdf', righe); pg.set_input_files('#files', T + '/s.pdf'); pg.wait_for_timeout(1200); fermo(pg)
        if FOTO: pg.screenshot(path=f'{FOTO}/9-{lingua}.png')
        esporta(pg, T + '/s-fuori.pdf', True); x = subprocess.run(['pdftotext', '-layout', T + '/s-fuori.pdf', '-'], capture_output=True, text=True).stdout; y = ' '.join(x.split())
        TUTTO and print(f'    {lingua}:', pg.eval_on_selector_all('.voci button', 'e=>e.map(x=>x.textContent)'))
        ok(lingua + ': tutti i dati coperti', y and not any(w.lower() in y.lower() for w in via), [w for w in via if w.lower() in y.lower()])
        ok(lingua + ': consumi, date e importi restano', all(w in y for w in resta), [w for w in resta if w not in y])
    # Una parola scritta vince su ciò che era stato scoperto prima, non su ciò che si scopre dopo
    pg.set_input_files('#files', T + '/in.pdf'); pg.wait_for_timeout(1500); fermo(pg)
    def sopra(x, y): return pg.evaluate("([x,y])=>{const p=document.querySelector('.pg').getBoundingClientRect(),k=p.width/595.28;return [...document.querySelectorAll('.pg')[0].querySelectorAll('.bx')].findIndex(e=>{const r=e.getBoundingClientRect(),a=p.x+x*k,b=p.y+y*k;return a>=r.left&&a<=r.right&&b>=r.top&&b<=r.bottom})}", [x, y])
    def scrivi(t): pg.fill('#parole', t); pg.wait_for_timeout(500)
    R = (65, 72)  # "ROSSI" nella seconda riga
    def scopri(): pg.locator('.pg >> nth=0').locator('.bx').nth(sopra(*R)).click(); pg.wait_for_timeout(100)
    ok('parola: coperta in partenza', sopra(*R) >= 0); scopri(); ok('parola: un clic la scopre', sopra(*R) < 0)
    scrivi('Rossi'); ok('parola scritta dopo averla scoperta: coperta', sopra(*R) >= 0)
    esporta(pg, T + '/c.pdf', True); x = subprocess.run(['pdftotext', T + '/c.pdf', '-'], capture_output=True, text=True).stdout; ok('parola scritta dopo: assente dal PDF creato', 'rossi' not in x.lower() and 'MARIO' in x, x)
    if sopra(*R) >= 0: scopri()
    ok('parola scoperta dopo averla scritta: resta visibile', sopra(*R) < 0)
    scrivi('Rossi\nKwame'); ok('scrivere altro non la ricopre', sopra(*R) < 0)
    scrivi('Kwame'); scrivi('Kwame\nRossi'); ok('parola tolta e riscritta: coperta', sopra(*R) >= 0)
    if sopra(*R) >= 0: scopri()
    scrivi('Kwame\nRossi\nRossi Mar'); ok('parola a metà: per ora copre', sopra(*R) >= 0); scrivi('Kwame\nRossi\nRossi Marta'); ok('una parola scritta a metà non lascia tracce', sopra(*R) < 0)
    scrivi('')
    pg.set_input_files('#files', T + '/in.pdf'); pg.wait_for_timeout(1500); fermo(pg)
    pg.click('.voci button >> text="Mario Rossi"') if pg.locator('.voci button >> text="Mario Rossi"').count() else None
    ok('una voce si può togliere', pg.locator('.voci [aria-pressed=false]').count() == 1)
    lungo = T + '/bolletta luce e gas di casa gennaio-febbraio 2026.pdf'; doc(lungo); pg.set_input_files('#files', [T + '/in.pdf', lungo]); pg.wait_for_timeout(2500); fermo(pg)
    ok('elenco di due file', pg.locator('#elenco li').count() == 2 and pg.locator('[aria-current=true]').inner_text() == 'in.pdf')
    pg.click('#elenco button >> nth=1'); pg.wait_for_timeout(500); ok('il file corrente segue la pagina', 'gennaio' in pg.locator('[aria-current=true]').text_content())
    if FOTO: pg.screenshot(path=FOTO + '/8-due.png')
    pg.check('#visto'); fatti = []; pg.on('download', lambda d: fatti.append(d)); pg.click('#salva'); pg.wait_for_timeout(300); fermo(pg); pg.wait_for_timeout(800)
    ok('due PDF, senza il nome originale', len(fatti) == 2 and not any(b'gennaio' in open(d.path(), 'rb').read() or 'gennaio' in d.suggested_filename for d in fatti))
    ok('solo indirizzi dell\'app', all(u.startswith((URL, 'blob:', 'data:')) for u in rete), [u for u in rete if not u.startswith((URL, 'blob:', 'data:'))]); ok('nessun errore', not log, log)
    cx.set_offline(True); srv.shutdown(); srv.server_close(); pg.goto(URL); pg.click('#esempio'); fermo(pg); ok('funziona senza internet', pg.locator('.bx').count() > 8); cx.close()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', srv.server_port), functools.partial(H, directory=RADICE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    cx = b.new_context(**{**p.devices['iPhone 13'], 'color_scheme': 'dark'}, service_workers='block'); pg = cx.new_page(); pg.goto(URL); pg.wait_for_timeout(3000)
    if FOTO: pg.screenshot(path=FOTO + '/3-tel.png')
    ok('telefono: ogni nome sta nello schermo', pg.evaluate("(async()=>{const s=await(await fetch('js/titolo.js')).text(),[n,c]=[...s.matchAll(/= '([^']+)'\\.split/g)].map(m=>m[1].split(' ')),b=document.querySelector('.barra').cloneNode(true);b.className='barra';document.querySelector('h1').append(b);let m=0;for(const x of n)for(const y of c)if((x+' '+y).length<=12){b.firstElementChild.textContent=x+' '+y;m=Math.max(m,b.getBoundingClientRect().right)}b.remove();return m})()") <= 384)
    pg.tap('#esempio'); fermo(pg); pg.wait_for_timeout(400); ok('telefono: niente scorrimento laterale', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    if FOTO: pg.screenshot(path=FOTO + '/4-tel.png')
    pg.tap('#apri'); pg.wait_for_timeout(400)
    if FOTO: pg.screenshot(path=FOTO + '/5-tel.png')
    pg.tap('#vai'); pg.wait_for_timeout(300)
    if FOTO: pg.screenshot(path=FOTO + '/7-tel.png')
    pg.tap('#apri'); pg.wait_for_timeout(400); n = pg.locator('.bx').count(); r = pg.query_selector('.pg').bounding_box(); k = r['width'] / 595.28; pg.touchscreen.tap(r['x'] + 90 * k, r['y'] + 66 * k); pg.wait_for_timeout(200); ok('telefono: tocco su una parola', pg.locator('.bx').count() == n + 1)
    pg.goto(URL + 'privacy.html'); 
    if FOTO: pg.screenshot(path=FOTO + '/6-privacy.png')
    b.close()
print('TUTTO A POSTO' if not errori else f'{len(errori)} PROBLEMI'); sys.exit(bool(errori))
