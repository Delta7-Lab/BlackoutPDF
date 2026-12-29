"""Prove automatiche. Uso: python3 tests/prova.py  (servono reportlab, playwright, pdftotext)"""
import functools, http.server, json, math, os, subprocess, sys, tempfile, threading, time
from reportlab.pdfgen import canvas
import reportlab
from reportlab.graphics import renderPDF, renderPM
from reportlab.graphics.barcode import createBarcodeDrawing
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from playwright.sync_api import sync_playwright
RADICE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); T = tempfile.mkdtemp(); errori = []
FOTO = os.environ.get('FOTO'); TUTTO = os.environ.get('TUTTO')
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.wasm': 'application/wasm'}
    def log_message(self, *a): pass
    def end_headers(self):  # come su Firebase: il lettore di scansioni può parlare solo con il sito
        if self.path.startswith('/js/lettore.js'): self.send_header('Content-Security-Policy', CSP)
        super().end_headers()
CSP = next(h['headers'][0]['value'] for h in json.load(open(RADICE + '/firebase.json'))['hosting']['headers'] if h['source'] == '/js/lettore.js')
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
# Documenti stranieri e vie italiane, tutti inventati. Per ognuno: righe, cosa deve sparire, cosa deve restare.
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
 'vie italiane': (['Via dei Mille 27', 'Viale della Repubblica 14/B', "Via dell'Artigianato 3", 'Piazza del Popolo 8', "Corso d'Italia 41", 'Residente in via degli Ulivi 19', 'Via alla Stazione 6', 'Via Garibaldi 12', 'Avviso inviato per via della scadenza 120 giorni', 'Contratto in corso di validità 2026', 'Stima in via del tutto provvisoria 340 Smc'],
   ['Mille', '27', 'Repubblica', '14/B', 'Artigianato', 'Popolo', 'Italia', '41', 'Ulivi', '19', 'Stazione', 'Garibaldi'],
   ['Residente in', 'per via della scadenza 120 giorni', 'in corso di validità 2026', 'in via del tutto provvisoria 340 Smc']),
 'vie con un numero nel nome': (['Via 4 Novembre 12', 'Piazza 1° Maggio 5', 'Viale XXV Aprile 61', 'VIA 25 APRILE 33/A', 'Residente in via 2 giugno, 48', 'Corso 5 Giornate 77', 'Via 24 Maggio n. 86', 'Inviato via 3 canali diversi 120', 'Contratto in corso 4 novembre 2026', 'Corso 10 marzo 2026', 'Ricevuto via 7 Smc 340'],
   ['Novembre 12', 'Maggio', 'XXV', '61', 'APRILE', '33/A', 'giugno', '48', 'Giornate', '77', '86'],
   ['Residente in', 'via 3 canali diversi 120', 'in corso 4 novembre 2026', 'Corso 10 marzo 2026', 'via 7 Smc 340']),
 'spagnolo': (['Titular: Lucía Fernández Arroyo', 'Calle Mayor 15, 3º B', '28013 Madrid', 'Teléfono: 91 234 56 78', 'Móvil +34 612 345 678', 'IBAN ES91 2100 0418 4502 0005 1332', 'Número de cliente: 7733119', 'Estimado Sr. Ibarrola:', 'Javier Ortega Campos', 'Fecha de factura 14 de marzo de 2026', 'Consumo 1.305 kWh', 'Importe total 1.234,56 EUR', 'Lectura 12345 del 31/12/2025', 'Estimado cliente', 'Tfno: 954 010 203', 'DNI: 12345678Z'],
   ['Lucía', 'Fernández', 'Arroyo', 'Calle Mayor', '28013', 'Madrid', '234 56', '612 345', 'ES91', '1332', '7733119', 'Ibarrola', 'Javier', 'Ortega', 'Campos', '010 203', '12345678', '8Z'],
   ['14 de marzo de 2026', '1.305 kWh', '1.234,56', '12345 del 31/12/2025', 'Estimado cliente'])}
def straniero(f, righe):
    c = canvas.Canvas(f); c.setFont('Helvetica', 12)
    for i, l in enumerate(righe): c.drawString(50, 790 - i * 24, l)
    c.save()
# Un documento inventato per tipo: (x, y, testo), cosa deve sparire, cosa deve restare.
def colonna(righe): return [(50, 790 - i * 24, l) for i, l in enumerate(righe)]
DOCUMENTI = {
 'bolletta': (colonna(['Bolletta luce', 'Codice utente: AB 4471', 'Numero presa 55 120', 'Consumi 312 kWh', 'Codice avviso 30 2211', 'Totale 89,30 EUR', 'Codice amico: ZK-77']), ['4471', '55 120', '30 2211'], ['312 kWh', '89,30', 'Codice utente', 'ZK-77']),
 'fattura': (colonna(['Fattura n. 12 del 10/03/2026', 'P. IVA 0123 456', 'Codice destinatario M5UXCR1', 'Numero ordine: PO-2231', 'Quantità 3', 'Imponibile 100,00', 'Totale 122,00', 'Codice amico: ZK-77']), ['0123 456', 'M5UXCR1', 'PO-2231'], ['10/03/2026', '100,00', '122,00', 'Quantità 3']),
 'busta': ([(50, 790, 'Cedolino marzo 2026'), (50, 760, 'Matricola'), (170, 760, 'Cognome e nome'), (330, 760, 'Data di nascita'), (460, 760, 'Livello'), (50, 742, '00 417'), (170, 742, 'Turmani Kwame'), (330, 742, '5 maggio 1985'), (460, 742, '3S'),
   (50, 700, 'Data assunzione'), (200, 700, '1 giugno 2019'), (50, 676, 'Posizione INPS 77 310'), (50, 652, 'Retribuzione base 1.500,00'), (50, 628, 'Netto in busta'), (200, 628, '1.320,55'), (50, 604, 'Reparto'), (200, 604, 'Magazzino nord'), (50, 580, 'IRPEF 210,00')],
   ['00 417', '5 maggio', '1985', '1 giugno 2019', '77 310'], ['Matricola', 'Cognome e nome', 'Livello', '3S', '1.500,00', '1.320,55', '210,00', 'Magazzino nord', 'marzo 2026']),
 'conto': (colonna(['Estratto conto al 31/03/2026', 'Numero conto 4410 22', 'ABI 05 999   CAB 01 600', 'Carta n. **** **** **** 7781', 'Movimenti', 'Data valuta 02/03/2026', 'Saldo finale 2.410,00', 'Bonifico 35,00']), ['4410 22', '05 999', '01 600', '7781'], ['31/03/2026', '02/03/2026', '2.410,00', '35,00', 'Saldo finale']),
 'altro': (colonna(['Verbale di assemblea', 'Nata a Casaltest il 3 aprile 1990', 'Patente n. U1 22B', 'Ordine del giorno: 4 punti']), ['Casaltest', '1990', 'U1 22B'], ['Ordine del giorno: 4 punti'])}
def disponi(f, righe):
    c = canvas.Canvas(f); c.setFont('Helvetica', 11)
    for x, y, l in righe: c.drawString(x, y, l)
    c.save()
# Scansioni inventate: il testo diventa un'immagine un po' sfocata e con rumore. sopra = testo vero aggiunto al PDF.
SCANSIONE = [(50, 790, 'Bolletta luce'), (320, 790, 'MARIO ROSSI'), (320, 774, 'Via Garibaldi 12'), (320, 758, '40033 CASALTEST BO'), (50, 700, 'Intestata a'), (220, 700, 'Mario Rossi'), (50, 676, 'Codice fiscale'), (220, 676, 'RSSMRA80A01F205X'), (50, 652, 'POD'), (220, 652, 'IT001E12345678'), (50, 628, 'IBAN'), (220, 628, 'IT60 X054 2811 1010 0000 0123 456'), (50, 604, 'Email'), (220, 604, 'anna@example.com'),
  (50, 540, 'Consumi F1'), (220, 540, '312 kWh'), (50, 516, 'Totale da pagare 1.234,56 EUR del 10/03/2026'), (50, 492, 'Gentile Cliente, mercato libero')]
INGLESE = [(50, 790, 'Your electricity bill'), (50, 760, 'Bill to'), (50, 744, 'Oliver Hawthorne'), (50, 728, '48 Marlowe Street'), (50, 712, 'London NW1 6XE'), (50, 680, 'Account number: 55779911'), (50, 650, 'Total due 123.45 GBP on 14 March 2026'), (50, 620, 'Thank you for your payment, the next date is in the letter')]
def scansione(f, pagine, sopra=None):
    c = canvas.Canvas(f); font = ImageFont.truetype(os.path.join(os.path.dirname(reportlab.__file__), 'fonts', 'Vera.ttf'), 30); k = 200 / 72
    for n, (righe, gira) in enumerate(pagine):
        im = Image.new('L', (1654, 2339), 248); d = ImageDraw.Draw(im)
        for x, y, l in righe: d.text((x * k, (842 - y) * k), l, font=font, fill=30, anchor='ls')
        im = Image.blend(im.filter(ImageFilter.GaussianBlur(.7)), Image.effect_noise(im.size, 40), .08 if righe else 0).rotate(gira, expand=True)
        w, h = im.width / k, im.height / k; c.setPageSize((w, h)); c.drawInlineImage(im, 0, 0, w, h)
        if sopra: c.drawString(250, 20, sopra)
        c.showPage()
    c.save()
def foto(f, righe):  # foglio fotografato: storto, in ombra, sfocato, con una fascia scura e il testo bianco
    k = 150 / 72; im = Image.new('L', (1240, 1754), 250); d = ImageDraw.Draw(im); font = lambda z: ImageFont.truetype(os.path.join(os.path.dirname(reportlab.__file__), 'fonts', 'Vera.ttf'), z)
    for x, y, l in righe: d.text((x * k, (842 - y) * k + 120), l, font=font(23), fill=30, anchor='ls')
    d.rectangle((0, 0, 1240, 110), fill=55); d.text((700, 60), 'Cliente: GIULIA FERRARI', font=font(25), fill=250, anchor='ls')
    im = im.rotate(2.2, resample=Image.BICUBIC, fillcolor=190, expand=True).filter(ImageFilter.GaussianBlur(1.1)); im = Image.composite(im, im.point(lambda v: int(v * .72)), Image.linear_gradient('L').resize(im.size)); im.save(T + '/foto.jpg', quality=40)
    w, h = im.width / k, im.height / k; c = canvas.Canvas(f, pagesize=(w, h)); c.drawImage(T + '/foto.jpg', 0, 0, w, h); c.save()
# Codici inventati: (tipo, dato, x, y, larghezza, altezza, gradi). x e y in punti dal basso, prima di girare.
CODICI = [('QR', 'BOLLETTA|12345|89,30', 50, 640, 100, 100, 0), ('QR', 'https://example.com/paga?avviso=302211&importo=8930&ente=esempio&causale=prova', 230, 650, 60, 60, 0), ('QR', 'storto', 400, 640, 80, 80, 8),
  ('ECC200DataMatrix', 'IT99CODICEDIPROVA0123456789', 495, 640, 60, 60, 0), ('Code128', 'ZK-77-4410', 50, 520, 200, 50, 0), ('EAN13', '800123456789', 300, 520, 110, 60, 0), ('I2of5', '12345678901234', 50, 420, 180, 40, 0), ('Standard39', 'PROVA7', 270, 420, 200, 40, 0), ('Code128', 'VERTICALE9', 540, 380, 170, 40, 90)]
def codice(tipo, dato, w, h):
    piu = {} if tipo in ('QR', 'ECC200DataMatrix') else {'barHeight': h}; piu.update({'humanReadable': False} if tipo in ('Code128', 'I2of5', 'Standard39') else {})
    return createBarcodeDrawing(tipo, value=dato, width=w, height=h, **piu)
def codici(f):
    c = canvas.Canvas(f); c.setFont('Helvetica', 11); c.drawString(50, 790, 'Bolletta luce con codici'); c.drawString(50, 770, 'Consumi 312 kWh'); c.drawString(50, 380, 'Totale 89,30 EUR')
    for t, d, x, y, w, h, g in CODICI: c.saveState(); c.translate(x, y); c.rotate(g); renderPDF.draw(codice(t, d, w, h), c, 0, 0); c.restoreState()
    c.setFont('Helvetica', 9); c.drawString(110, 510, 'ZK 77 4410'); c.showPage(); innocui(c); c.showPage(); c.save()
def innocui(c):  # loghi, grafici, tabelle e testo fitto: niente di tutto questo è un codice
    c.setFont('Helvetica', 10); c.drawString(50, 800, 'Consumi degli ultimi mesi')
    for i in range(24): c.rect(50 + i * 9, 680, 6, 30 + (i * 37 % 60), fill=1, stroke=0)
    for i in range(12): c.rect(300 + i * 18, 680, 7, 25 + (i * 23 % 50), fill=1, stroke=0); c.rect(307 + i * 18, 680, 5, 20 + (i * 31 % 50), fill=1, stroke=0)
    for i in range(9): c.line(50, 540 + i * 14, 290, 540 + i * 14)
    for i in range(13): c.line(50 + i * 20, 540, 50 + i * 20, 652)
    c.setFont('Helvetica', 7); [c.drawString(53 + i * 20, 544 + j * 14, str((i * 7 + j * 13) % 90 + 10)) for i in range(12) for j in range(8)]
    for r in (40, 30, 20, 10): c.setFillGray(0 if r % 20 == 0 else 1); c.circle(350, 600, r, fill=1, stroke=0)
    c.setFillGray(0); [c.rect(420, 560 + i * 9, 90, 5, fill=1, stroke=0) for i in range(9)]                              # logo a strisce
    [c.rect(50 + i * 5, 470, 2.5, 40, fill=1, stroke=0) for i in range(40)]; [c.line(300 + i * 4, 470, 330 + i * 4, 510) for i in range(40)]   # tratteggi
    [c.rect(500 + (i % 4) * 10, 470 + (i // 4) * 10, 10, 10, fill=1, stroke=0) for i in range(16) if (i + i // 4) % 2]      # logo a scacchi
    c.setFont('Helvetica-Bold', 40); c.drawString(50, 420, 'ILLIMITATA 1111'); c.setFont('Helvetica-Bold', 6)
    for i in range(16): c.drawString(50, 400 - i * 6.2, 'Condizioni generali di fornitura: il cliente prende atto che le tariffe sono indicative e soggette a modifica ' * 1)
    for i, q in enumerate((90, 60, 120, 90)): c.setFillGray(i * .22); c.wedge(400, 300, 500, 400, sum((90, 60, 120, 90)[:i]), q, fill=1)
    im = Image.effect_noise((60, 60), 90).filter(ImageFilter.GaussianBlur(3)).resize((480, 360), Image.BICUBIC); im = im.point(lambda v: max(0, min(255, int((v - 128) * 6 + 128)))); c.drawInlineImage(im, 50, 100, 240, 180); c.setFillGray(0)
def codici_scansione(f):  # la stessa pagina stampata e scansionata: storta di un grado e mezzo, sfocata, con rumore
    codici(T + '/c-base.pdf'); subprocess.run(['pdftoppm', '-r', '200', '-gray', T + '/c-base.pdf', T + '/c-pag'], check=True); c = canvas.Canvas(f)
    for n in (1, 2):
        im = Image.open(f'{T}/c-pag-{n}.pgm').rotate(1.5, resample=Image.BICUBIC, fillcolor=250).filter(ImageFilter.GaussianBlur(.9)); im = Image.blend(im, Image.effect_noise(im.size, 40), .1); c.setPageSize((595.28, 841.89)); c.drawInlineImage(im, 0, 0, 595.28, 841.89); c.showPage()
    c.save()
def nero(f, n, x0, y0, x1, y1):
    """Quota di pixel neri in una zona della pagina n, in punti dal basso: controlla l'immagine, non il testo."""
    subprocess.run(['pdftoppm', '-r', '100', '-f', str(n), '-l', str(n), '-gray', '-singlefile', f, T + '/px'], check=True); im = Image.open(T + '/px.pgm'); k = 100 / 72
    p = list(im.crop((int(x0 * k), int(im.height - y1 * k), int(x1 * k), int(im.height - y0 * k))).tobytes()); return sum(v < 60 for v in p) / len(p)
def testo(f): return ' '.join(subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout.split())
def fermo(pg):
    for _ in range(600):
        if pg.evaluate("!document.querySelector('#lavoro').hidden && !document.querySelector('#lavoro').inert && document.querySelectorAll('.pg canvas').length>0"): return
        time.sleep(.05)
    raise SystemExit('Tempo scaduto: ' + pg.inner_text('#stato'))
def esporta(pg, dest, testo):
    if not pg.is_visible('#strato'): pg.click('#opzioni summary')
    pg.set_checked('#strato', testo); pg.check('#visto')
    with pg.expect_download() as d: pg.click('#salva')
    d.value.save_as(dest); fermo(pg)
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1360, 'height': 860}); pg = cx.new_page(); log, rete = [], []
    cx.on('request', lambda r: rete.append(r.url)); pg.on('console', lambda m: log.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: log.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(3500)
    if FOTO: pg.screenshot(path=FOTO + '/1-inizio.png')
    beta = pg.locator('#beta'); ok('beta: scritta, tutto gratis e Pro in arrivo', beta.count() == 1 and all(x in beta.inner_text() for x in ('Beta', 'Everything is free', 'Pro is coming')))
    ok('beta: niente pulsanti, link o prezzi per la Pro', beta.locator('a,button').count() == 0 and not any(x in pg.inner_text('#inizio') for x in '€$'))
    pg.click('#lingua'); ok('beta: anche in italiano', beta.count() == 1 and all(x in beta.inner_text() for x in ('Beta', 'Tutto è gratis', 'Pro in arrivo')))
    if FOTO: pg.screenshot(path=FOTO + '/20-beta-it.png')
    pg.click('#lingua')
    nomi = set(); larghezze = []
    for _ in range(150):
        nomi.add(pg.evaluate("(b=>b.classList.length===1?b.firstElementChild.textContent:'')(document.querySelector('.barra'))")); pg.wait_for_timeout(60)
    nomi.discard(''); TUTTO and print('    nomi nel titolo:', sorted(nomi)); ok('il nome nel titolo cambia', len(nomi) >= 2); ok('nel titolo ci sono anche numeri', pg.evaluate("/^[\\d ]{9}$/.test(document.querySelector('.barra').lastElementChild.textContent)"))
    fuori = pg.evaluate("""async()=>{const b=document.querySelector('.barra'),r=document.createRange(),fine=performance.now()+13000;let n=0,da=0;
      while(performance.now()<fine){await new Promise(requestAnimationFrame);if(!b.classList.contains('coperto')){da=0;continue}da||=performance.now();if(performance.now()-da<470)continue;
        for(const e of b.children){r.selectNodeContents(e);if(r.getBoundingClientRect().right>e.getBoundingClientRect().right+6&&getComputedStyle(e).color!=='rgba(0, 0, 0, 0)')n++}}return n}""")
    ok('titolo: niente spunta dalle barre', not fuori, fuori)
    pg.wait_for_function("() => document.querySelector('.barra').classList.contains('coperto')"); pg.evaluate("document.querySelector('.barra').click()"); pg.wait_for_timeout(4500)
    leggi = lambda: pg.evaluate("(b=>[b.className,b.textContent])(document.querySelector('.barra'))"); x = leggi(); pg.wait_for_timeout(2500); ok('titolo: la pausa non lascia la barra nera fissa', x[0] == 'barra' and x == leggi(), x)
    pg.evaluate("document.querySelector('.barra').click()"); pg.wait_for_timeout(5000); ok('titolo: un altro clic lo fa ripartire', leggi()[1] != x[1])
    for w in (1024, 1360, 1920):
        pg.set_viewport_size({'width': w, 'height': 860}); ok(f'titolo: prima riga intera a {w}', pg.evaluate("(e=>e.offsetHeight<1.5*parseFloat(getComputedStyle(e).fontSize)&&document.documentElement.scrollWidth<=innerWidth)(document.querySelector('h1>span'))"))
    pg.set_viewport_size({'width': 1360, 'height': 860})
    ok('testo selezionabile già attivo', pg.is_checked('#strato'))
    ok('inglese come lingua di partenza', pg.inner_text('.scegli >> nth=0') == 'Choose a PDF'); pg.click('#lingua'); ok('si passa in italiano', pg.inner_text('.scegli >> nth=0') == 'Scegli un PDF' and pg.evaluate('document.documentElement.lang') == 'it')
    ok('nessun testo mancante', pg.evaluate("[...document.querySelectorAll('[data-t]')].every(e=>e.textContent&&e.textContent!=='undefined')")); pg.click('#lingua')
    pg.click('#esempio'); fermo(pg); pg.wait_for_timeout(300)
    if FOTO: pg.screenshot(path=FOTO + '/2-esempio.png')
    ok('elenco corto: solo i dati trovati', pg.locator('#categorie .riga:visible').count() == pg.locator('#categorie .riga:not(.zero):visible').count() and pg.is_visible('#vuote')); n = pg.locator('#categorie .riga:visible').count(); pg.click('#vuote'); ok('elenco corto: un tasto mostra gli altri', pg.locator('#categorie .riga:visible').count() > n); pg.click('#vuote')
    ok('il tasto destro è spiegato sopra il foglio', 'right mouse button' in pg.inner_text('#consiglio') and pg.is_visible('#consiglio'))
    ok('il totale conta i riquadri', pg.inner_text('#totale').startswith(str(pg.locator('.bx').count()) + ' '), pg.inner_text('#totale'))
    n = pg.locator('.bx').count(); pg.click('#gomma'); r = pg.locator('.bx').first.bounding_box(); pg.mouse.move(r['x'] - 5, r['y'] - 5); pg.mouse.down(); pg.mouse.move(r['x'] + 9, r['y'] + 9, steps=4); pg.mouse.up(); ok('mouse: «Remove» toglie trascinando', pg.locator('.bx').count() == n - 1); pg.click('#disegna'); ok('mouse: «Cover» torna acceso', pg.get_attribute('#disegna', 'aria-pressed') == 'true' and not pg.evaluate("document.body.className")); pg.reload(); pg.click('#esempio'); fermo(pg); pg.wait_for_timeout(300)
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
    # Tipi di documento
    def apri(pg, *f): pg.set_input_files('#files', [T + '/' + x for x in f]); pg.wait_for_timeout(1000); fermo(pg)
    def casella(pg, nome): return pg.locator('#categorie .riga', has=pg.get_by_text(nome, exact=True)).locator('input')
    def aggiungi(pg, e, c='cod'):
        if not pg.is_visible('#etichetta'): pg.click('.scorre summary')
        pg.fill('#etichetta', e); pg.select_option('#dove', c); pg.click('#aggiungi button'); pg.wait_for_timeout(150); return pg.inner_text('#aggiunta')
    salvato = lambda pg: pg.evaluate("Object.keys(localStorage).filter(k=>k!=='blackoutpdf-lingua')")
    for tipo, (righe, via, resta) in DOCUMENTI.items():
        disponi(f'{T}/{tipo}.pdf', righe); apri(pg, tipo + '.pdf'); ok(f'tipo {tipo}: riconosciuto', pg.input_value('.tipo select') == tipo, pg.input_value('.tipo select'))
        if FOTO: pg.screenshot(path=f'{FOTO}/10-{tipo}.png')
        esporta(pg, T + '/t.pdf', True); y = testo(T + '/t.pdf'); ok(f'tipo {tipo}: dati coperti', y and not any(w in y for w in via), [w for w in via if w in y]); ok(f'tipo {tipo}: il resto rimane', all(w in y for w in resta), [w for w in resta if w not in y] + [y])
    ok('aprire documenti non salva niente', salvato(pg) == [], salvato(pg))
    # Regole aggiunte: restano dopo la ricarica e coprono un secondo documento dello stesso tipo
    disponi(T + '/bolletta2.pdf', colonna(['Bolletta gas', 'Consumi 40 Smc', 'Codice amico', 'Totale 12,00 EUR']) + [(200, 742, 'QW-90')])
    apri(pg, 'bolletta.pdf'); ok('regola: un dato vero è rifiutato', 'the data itself' in aggiungi(pg, 'ZK-77 123456') and salvato(pg) == []); ok('regola: etichetta assente rifiutata', 'Nothing found' in aggiungi(pg, 'Codice assente') and salvato(pg) == [])
    ok('regola: copre subito', 'ZK-77' in aggiungi(pg, 'Codice amico')); esporta(pg, T + '/t.pdf', True); ok('regola: dato assente dal PDF', 'ZK-77' not in testo(T + '/t.pdf'))
    if FOTO: pg.locator('#aggiunta').scroll_into_view_if_needed(); pg.screenshot(path=FOTO + '/11-regola.png')
    ok('regola: si salva l\'etichetta, mai il dato', 'Codice amico' in pg.evaluate("localStorage['blackoutpdf-regole']") and 'ZK' not in pg.evaluate('JSON.stringify(localStorage)'))
    ok('fuori dal suo indirizzo non si salvano parole', not pg.is_visible('#ricorda'))
    pg.reload(); apri(pg, 'bolletta2.pdf'); esporta(pg, T + '/t.pdf', True); y = testo(T + '/t.pdf'); ok('regola: dopo la ricarica copre un secondo documento', 'QW-90' not in y and '12,00' in y, y)
    apri(pg, 'fattura.pdf'); esporta(pg, T + '/t.pdf', True); ok('regola: vale solo per il suo tipo', 'ZK-77' in testo(T + '/t.pdf'))
    pg.select_option('.tipo select', 'bolletta'); esporta(pg, T + '/t.pdf', True); ok('tipo corretto a mano: cambiano i dati coperti', 'ZK-77' not in testo(T + '/t.pdf'))
    # Categorie accese e spente, salvate per tipo e dette all'apertura
    apri(pg, 'busta.pdf'); casella(pg, 'Gross and net pay').check(); casella(pg, 'Employee number').uncheck(); pg.reload(); apri(pg, 'busta.pdf')
    ok('scelta salvata: detta all\'apertura', 'Employee number' in pg.inner_text('#stato'), pg.inner_text('#stato')); esporta(pg, T + '/t.pdf', True); y = testo(T + '/t.pdf'); ok('scelta salvata: applicata', '00 417' in y and '1.320,55' not in y and '1.500,00' in y, y)
    apri(pg, 'bolletta.pdf', 'fattura.pdf'); ok('due tipi insieme', pg.locator('.tipo select').count() == 2 and pg.locator('.bx').count() > 5)
    pg.click('.regola'); ok('una regola si toglie', pg.locator('.regola').count() == 0)
    # Cancella tutto
    apri(pg, 'bolletta.pdf'); aggiungi(pg, 'Codice amico'); pg.once('dialog', lambda d: d.accept()); pg.click('#lavoro .cancella'); pg.wait_for_timeout(100)
    ok('cancella tutto: non resta niente', salvato(pg) == [] and pg.locator('.regola').count() == 0 and not pg.is_visible('#lavoro .cancella'), salvato(pg)); pg.reload(); apri(pg, 'busta.pdf'); ok('cancella tutto: scelte iniziali', casella(pg, 'Employee number').is_checked() and not casella(pg, 'Gross and net pay').is_checked())
    pg.evaluate("localStorage.setItem('blackoutpdf-regole','{\"bolletta\":{\"cat\":{\"nomi\":5},\"mie\":[null,{\"c\":\"x\",\"e\":3}]}}')"); pg.reload(); apri(pg, 'bolletta.pdf'); ok('memoria rovinata: l\'app parte lo stesso', casella(pg, 'Names').is_checked()); pg.evaluate("localStorage.removeItem('blackoutpdf-regole')")
    # Le parole vere si salvano solo all'indirizzo riservato e solo se richiesto
    cx2 = b.new_context(viewport={'width': 1360, 'height': 860}, service_workers='block'); CASA = 'https://blackout-pdf.web.app/'
    def servi(r):
        f = os.path.join(RADICE, r.request.url[len(CASA):].split('?')[0] or 'index.html'); e = os.path.splitext(f)[1]
        r.fulfill(path=f, content_type=H.extensions_map.get(e) or {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml'}.get(e, 'application/octet-stream')) if os.path.isfile(f) else r.fulfill(status=404)
    cx2.route('**/*', servi); p2 = cx2.new_page(); p2.goto(CASA); apri(p2, 'bolletta.pdf'); p2.fill('#parole', 'Pallino'); p2.wait_for_timeout(500); ok('parole: di partenza non si salvano', salvato(p2) == [])
    p2.check('#ricorda'); p2.fill('#parole', 'Pallino\nFuffi'); p2.wait_for_timeout(500); p2.reload(); ok('parole: restano se richiesto', p2.input_value('#parole') == 'Pallino\nFuffi')
    if FOTO: apri(p2, 'bolletta.pdf'); p2.screenshot(path=FOTO + '/12-parole.png'); p2.reload()
    apri(p2, 'bolletta.pdf'); p2.uncheck('#ricorda'); ok('parole: tolta la spunta spariscono', salvato(p2) == []); p2.check('#ricorda'); p2.reload(); p2.once('dialog', lambda d: d.accept()); p2.click('#inizio .cancella'); ok('parole: cancella tutto anche dalla pagina iniziale', salvato(p2) == [] and p2.input_value('#parole') == ''); cx2.close()
    # Scansioni
    motore = lambda: [u.rsplit('/', 1)[1] for u in rete if '/vendor/ocr/' in u]
    ok('scansioni: il lettore non si scarica finché non serve', motore() == [], motore())
    scansione(T + '/bianca.pdf', [([], 0)]); apri(pg, 'bianca.pdf'); ok('pagina bianca: nessun avviso e nessun lettore', pg.inner_text('#stato') == '' and motore() == [], pg.inner_text('#stato'))
    VIA = ['Mario', 'Rossi', 'Garibaldi', 'CASALTEST', '40033', 'RSSMRA', '12345678', 'IT60', '2811', '0123', 'anna', 'example']; RESTA = ['312 kWh', '1.234,56', '10/03/2026', 'Codice fiscale', 'mercato libero']
    scansione(T + '/scan.pdf', [(SCANSIONE, 0), (SCANSIONE, 90), (SCANSIONE, 180)]); pg.set_input_files('#files', T + '/scan.pdf'); pg.wait_for_timeout(150); ok('scansione: durante la lettura non si può creare il PDF', pg.is_disabled('#salva') and pg.evaluate("document.querySelector('#lavoro').inert")); fermo(pg)
    ok('scansione: lo dice', '3 pages are scans' in pg.inner_text('#stato') and pg.locator('.titoletto', has_text='scan, check').count() == 3 and not pg.is_visible('#ferma'), pg.inner_text('#stato'))
    ok('scansione: tipo riconosciuto', pg.input_value('.tipo select') == 'bolletta')
    if FOTO: pg.wait_for_timeout(500); pg.screenshot(path=FOTO + '/14-scansione.png')
    esporta(pg, T + '/t.pdf', True)
    for n in (1, 2, 3):
        x = ' '.join(subprocess.run(['pdftotext', '-layout', '-f', str(n), '-l', str(n), T + '/t.pdf', '-'], capture_output=True, text=True).stdout.split())
        ok(f'scansione, pagina {n}: dati coperti', x and not any(w.lower() in x.lower() for w in VIA), x); ok(f'scansione, pagina {n}: il resto si legge', all(w in x for w in RESTA), [w for w in RESTA if w not in x] + [x])
        zone = [nero(T + '/t.pdf', n, *z) for z in ((321, 790, 395, 798), (221, 700, 275, 708), (221, 676, 325, 684), (221, 652, 300, 660), (221, 628, 400, 636))]; ok(f'scansione, pagina {n}: neri i pixel di nome e codici', min(zone) > .97, zone); ok(f'scansione, pagina {n}: consumi visibili', nero(T + '/t.pdf', n, 220, 538, 270, 552) < .5)
    ok('scansione: letta con i file del sito, in italiano', any('ita.' in u for u in motore()) and any('.wasm' in u for u in motore()), motore())
    scansione(T + '/numero.pdf', [(SCANSIONE, 0)], 'Pagina 1 di 1'); apri(pg, 'numero.pdf'); esporta(pg, T + '/t.pdf', True); x = testo(T + '/t.pdf'); ok('scansione con il numero di pagina aggiunto', 'Pagina 1 di 1' in x and '312 kWh' in x and not any(w.lower() in x.lower() for w in VIA), x)
    foto(T + '/foto.pdf', SCANSIONE); apri(pg, 'foto.pdf')
    if FOTO: pg.screenshot(path=FOTO + '/16-foto.png')
    esporta(pg, T + '/t.pdf', True); x = testo(T + '/t.pdf'); ok('foto storta e in ombra: dati coperti', not any(w.lower() in x.lower() for w in VIA + ['Giulia', 'Ferrari']), x); ok('foto storta e in ombra: il resto si legge', all(w in x for w in ('312', '1.234,56', 'Cliente:', 'Codice fiscale')), x)
    scansione(T + '/inglese.pdf', [(INGLESE, 0)]); apri(pg, 'inglese.pdf'); esporta(pg, T + '/t.pdf', True); x = testo(T + '/t.pdf'); ok('scansione in inglese', all(w in x for w in ('123.45', '14 March 2026')) and not any(w in x for w in ('Oliver', 'Hawthorne', 'Marlowe', 'London', '55779911')), x)
    male = pg.evaluate("""async()=>{const {find}=await import('./js/ricerca.js'),{fold}=await import('./js/testo.js'),o={};
      for(const [t,w] of [['ITO01E12345678'],['RSSMRA8OAO1F2O5X'],['IT6O XO54 2811 1O10 0000 0123 456'],['1OO9988776'],['R0ssi','Rossi'],['it is a letter from the bank to all of you']]){const m=[...t].map((_,i)=>i),st={s:t,f:fold(t),m};
        o[t]=find({st:[st,st],G:m.map(i=>({x0:i,x1:i+1,y0:0,y1:1,oy:0,h:1})),persone:[],scansione:new Map(m.map(i=>[i,0]))},w?[w]:[],new Set,new Set).hit.size===t.length}return o}""")
    ok('scansione: codici letti con una O al posto dello zero', list(male.values()) == [True] * 5 + [False], male)
    # QR e codici a barre
    def visibili(prima, dopo, storto=0):
        """Per ogni codice, quota di pixel non neri tra la prima e l'ultima barra di ogni riga: 0 = non resta niente da leggere."""
        o = {}; k = 100 / 72; A, B = [(subprocess.run(['pdftoppm', '-r', '100', '-f', '1', '-l', '1', '-gray', '-singlefile', f, T + '/px'], check=True), Image.open(T + '/px.pgm').copy())[1] for f in (prima, dopo)]
        gira = lambda x, y, g, cx, cy: (cx + (x - cx) * math.cos(g) - (y - cy) * math.sin(g), cy + (x - cx) * math.sin(g) + (y - cy) * math.cos(g))
        for t, d, x, y, w, h, g in CODICI:
            p = [gira(*gira(x + i * w, y + j * h, math.radians(g), x, y), math.radians(storto), 297.64, 420.94) for i in (0, 1) for j in (0, 1)]; X = [v[0] * k for v in p]; Y = [A.height - v[1] * k for v in p]; n = v = 0
            for yy in range(int(min(Y)), int(max(Y)) + 1):
                scuri = [xx for xx in range(int(min(X)), int(max(X)) + 1) if A.getpixel((xx, yy)) < 110]
                if scuri: n += scuri[-1] - scuri[0] + 1; v += sum(B.getpixel((xx, yy)) > 60 for xx in range(scuri[0], scuri[-1] + 1))
            o[t + ' ' + d[:9]] = round(v / max(n, 1), 4) if n > 200 else 1
        return o
    for nome, crea, storto in (('codici', codici, 0), ('codici scansionati', codici_scansione, 1.5)):
        crea(T + '/codici.pdf'); apri(pg, 'codici.pdf')
        if FOTO: pg.wait_for_timeout(500); [pg.locator('.pg').nth(i).screenshot(path=f'{FOTO}/18-{nome}-{i + 1}.png') for i in (0, 1)]
        ok(nome + ': contati', pg.locator('#categorie .riga', has=pg.get_by_text('QR codes and barcodes', exact=True)).locator('output').all_inner_texts() == [str(len(CODICI))])
        conta = pg.evaluate("[...document.querySelectorAll('.pg')].map(e=>e.querySelectorAll('.codice').length)"); ok(nome + ': loghi, grafici e tabelle restano', conta[1] == 0, conta)
        esporta(pg, T + '/t.pdf', True); x = visibili(T + '/codici.pdf', T + '/t.pdf', storto); ok(nome + ': tutti neri nel nuovo PDF', max(x.values()) < .001, x)
        x = testo(T + '/t.pdf'); ok(nome + ': il numero scritto sotto le barre è coperto', not any(w in x for w in ('4410', '001234', '567897')) and '312 kWh' in x and '89,30' in x, x)
    codici(T + '/codici.pdf'); apri(pg, 'codici.pdf'); n = pg.locator('.codice').count()
    if n:
        pg.locator('.codice').first.click(); ok('codice: un clic lo scopre', pg.locator('.codice').count() == n - 1); pg.fill('#parole', 'Pallino'); pg.wait_for_timeout(500); ok('codice scoperto: resta scoperto', pg.locator('.codice').count() == n - 1); pg.fill('#parole', '')
        casella(pg, 'QR codes and barcodes').uncheck(); ok('codici: la categoria si spegne', pg.locator('.codice').count() == 0); casella(pg, 'QR codes and barcodes').check(); ok('codici: e si riaccende', pg.locator('.codice').count() == n - 1)
    p3 = cx.browser.new_context(service_workers='block').new_page(); p3.route('**/vendor/ocr/**', lambda r: r.abort()); p3.goto(URL); apri(p3, 'scan.pdf'); ok('lettore non disponibile: lo dice e si copre a mano', "didn't load" in p3.inner_text('#stato') and "3 scanned pages weren't read" in p3.inner_text('#stato') and p3.locator('.pg').count() == 3, p3.inner_text('#stato')); p3.unroute_all(behavior='ignoreErrors'); p3.context.close()
    p3 = cx.browser.new_context(service_workers='block').new_page(); p3.route('**/vendor/ocr/ita*', lambda r: None); p3.route('**/vendor/ocr/eng*', lambda r: None); p3.goto(URL); p3.set_input_files('#files', T + '/scan.pdf'); p3.wait_for_selector('#ferma', state='visible')
    if FOTO: p3.screenshot(path=FOTO + '/15-lettura.png')
    p3.click('#ferma'); fermo(p3); ok('la lettura si può interrompere', "3 scanned pages weren't read" in p3.inner_text('#stato') and not p3.is_visible('#ferma'), p3.inner_text('#stato')); p3.unroute_all(behavior='ignoreErrors'); p3.wait_for_timeout(200); p3.context.close()
    fermata = pg.evaluate("""async()=>{const {lettore}=await import('./js/scansioni.js'),{open}=await import('./js/libreria.js'),D=await open(new Uint8Array(await (await fetch('esempio.pdf')).arrayBuffer())),l=lettore('it',()=>{}),r=l.leggi(await D.d.getPage(1)).then(()=>'letta',e=>e.message);l.chiudi();return await Promise.race([r,new Promise(k=>setTimeout(()=>k('bloccata'),4000))])}""")
    ok('interrompere subito non blocca l\'app', fermata == 'fermo', fermata)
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
    ok('due PDF, con il nome originale e «blacked out»', [d.suggested_filename for d in fatti] == ['in - blacked out.pdf', 'bolletta luce e gas di casa gennaio-febbraio 2026 - blacked out.pdf'], [d.suggested_filename for d in fatti]); ok('il nome del file non entra nel PDF', not any(b'gennaio' in open(d.path(), 'rb').read() for d in fatti))
    apri(pg, 'in.pdf', 'scan.pdf', os.path.basename(lungo)); ok('beta: più di due PDF insieme', pg.locator('#elenco li').count() == 3)
    def nomi_creati(*f):
        apri(pg, *f); pg.check('#visto'); n = len(fatti); pg.click('#salva'); pg.wait_for_timeout(300); fermo(pg); pg.wait_for_timeout(800); return [d.suggested_filename for d in fatti[n:]]
    for prima, dopo in (('Bolletta Mario Rossi marzo.pdf', 'Bolletta marzo - blacked out.pdf'), ('bolletta_kwame_turmani_2026.PDF', 'bolletta_2026 - blacked out.pdf'), ('Rossi.pdf', 'document - blacked out.pdf'), ('RSSMRA80A01F205X luce.pdf', 'luce - blacked out.pdf'), ('Contratto Pallino.v2.pdf', 'Contratto.v2 - blacked out.pdf'), ('luce (Laura Bianchi).pdf', 'luce - blacked out.pdf')):
        doc(T + '/' + prima); pg.fill('#parole', 'Pallino'); x = nomi_creati(prima); ok('nome del nuovo file: ' + prima, x == [dopo], x)
    doc(T + '/luce Mario Rossi.pdf'); doc(T + '/luce Rossi.pdf'); x = nomi_creati('luce Mario Rossi.pdf', 'luce Rossi.pdf'); ok('due nomi uguali: si distinguono', x == ['luce - blacked out.pdf', 'luce - blacked out 2.pdf'], x); pg.fill('#parole', '')
    ok('solo indirizzi dell\'app', all(u.startswith((URL, 'blob:', 'data:')) for u in rete), [u for u in rete if not u.startswith((URL, 'blob:', 'data:'))]); ok('nessun errore', not log, log)
    cx.set_offline(True); srv.shutdown(); srv.server_close(); pg.goto(URL); pg.click('#esempio'); fermo(pg); ok('funziona senza internet', pg.locator('.bx').count() > 8); apri(pg, 'scan.pdf'); ok('legge le scansioni senza internet, dopo la prima volta', '3 pages are scans' in pg.inner_text('#stato'), pg.inner_text('#stato')); cx.close()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', srv.server_port), functools.partial(H, directory=RADICE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    cx = b.new_context(**{**p.devices['iPhone 13'], 'color_scheme': 'dark'}, service_workers='block'); pg = cx.new_page(); pg.goto(URL); pg.wait_for_timeout(3000)
    if FOTO: pg.screenshot(path=FOTO + '/3-tel.png', full_page=True)
    ok('telefono: la scritta Beta si vede intera e i tasti stanno nella prima schermata', pg.evaluate("(()=>{const b=document.querySelector('#beta')?.getBoundingClientRect(),e=document.querySelector('#esempio').getBoundingClientRect();return !!b&&b.left>=0&&b.right<=innerWidth&&e.bottom<=innerHeight})()"))
    ok('telefono: ogni nome sta nello schermo', pg.evaluate("(async()=>{const s=await(await fetch('js/titolo.js')).text(),[n,c]=[...s.matchAll(/= '([^']+)'\\.split/g)].map(m=>m[1].split(' ')),b=document.querySelector('.barra').cloneNode(true);b.className='barra';document.querySelector('h1').append(b);let m=0;for(const x of n)for(const y of c)if((x+' '+y).length<=12){b.firstElementChild.textContent=x+' '+y;m=Math.max(m,b.firstElementChild.getBoundingClientRect().right,b.lastElementChild.getBoundingClientRect().right)}b.remove();return m})()") <= 384)
    pg.tap('#esempio'); fermo(pg); pg.wait_for_timeout(400); ok('telefono: niente scorrimento laterale', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    if FOTO: pg.screenshot(path=FOTO + '/4-tel.png')
    pg.tap('#apri'); pg.wait_for_timeout(400)
    if FOTO: pg.screenshot(path=FOTO + '/5-tel.png')
    pg.tap('.scorre summary'); pg.wait_for_timeout(200); ok('telefono: il modulo sta nello schermo', pg.evaluate('document.documentElement.scrollWidth<=innerWidth') and pg.evaluate("document.querySelector('#pannello').scrollWidth<=innerWidth"))
    if FOTO: pg.locator('#pertipo').scroll_into_view_if_needed(); pg.screenshot(path=FOTO + '/13-tel.png')
    pg.tap('#vai'); pg.wait_for_timeout(300)
    if FOTO: pg.screenshot(path=FOTO + '/7-tel.png')
    ok('telefono: «Esporta» mostra solo l\'esportazione', pg.is_visible('#salva') and not pg.is_visible('#parole')); pg.tap('#apri'); pg.wait_for_timeout(300); ok('telefono: «Dati» mostra solo i dati', pg.is_visible('#parole') and not pg.is_visible('#salva'))
    pg.touchscreen.tap(200, 80); pg.wait_for_timeout(400); ok('telefono: un tocco fuori chiude il foglio', not pg.is_visible('#parole')); n = pg.locator('.bx').count(); r = pg.query_selector('.pg').bounding_box(); k = r['width'] / 595.28; pg.touchscreen.tap(r['x'] + 90 * k, r['y'] + 66 * k); pg.wait_for_timeout(200); ok('telefono: tocco su una parola', pg.locator('.bx').count() == n + 1)
    # Togliere più riquadri col dito: tocchi veri, mandati al browser come farebbe lo schermo
    cdp = cx.new_cdp_session(pg); bx = lambda: pg.locator('.bx').count(); premuto = lambda i: pg.get_attribute(i, 'aria-pressed') == 'true'
    def dito(x0, y0, x1, y1, meta=None):
        r = pg.query_selector('.pg').bounding_box(); k = r['width'] / 595.28; q = lambda t: [{'x': r['x'] + (x0 + (x1 - x0) * t) * k, 'y': r['y'] + (y0 + (y1 - y0) * t) * k}]
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': q(0)})
        for i in range(1, 9): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': q(i / 8)})
        if meta: meta()
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(150)
    straniero(T + '/dito.pdf', ['Mario Rossi', 'Consumi 312 kWh', 'anna@example.com', 'Via Garibaldi 12', 'Totale 89,30 EUR', 'luca@example.com']); pg.set_input_files('#files', T + '/dito.pdf'); pg.wait_for_timeout(1000); fermo(pg)   # righe a 52, 76, 100... punti dall'alto
    n = bx(); ok('dito: documento di prova', n == 4, n); dito(40, 40, 300, 60); ok('dito: senza tasto non toglie niente', bx() == n)
    pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(700); pg.tap('#disegna'); pg.wait_for_timeout(400); ok('dito: «Cover» si accende', premuto('#disegna')); dito(320, 60, 420, 110); dito(320, 130, 420, 180); ok('dito: «Cover» disegna ancora', bx() == n + 2, bx())
    pg.wait_for_timeout(600); pg.tap('#gomma'); ok('dito: un solo strumento alla volta', premuto('#gomma') and not premuto('#disegna'))
    rossi = []; dito(330, 50, 400, 190, lambda: (rossi.append(pg.locator('.bx.via').count()), FOTO and pg.screenshot(path=FOTO + '/18-tel-togli.png'))); ok('dito: si vede prima cosa si toglie', rossi == [2], rossi); ok('dito: toglie più riquadri insieme', bx() == n, bx())
    dito(60, 98, 61, 99); pg.wait_for_timeout(600); ok('dito: un tocco toglie un riquadro', bx() == n - 1, bx()); dito(60, 176, 60, 176); ok('dito: un tocco appena fuori prende il riquadro vicino', bx() == n - 2, bx()); dito(300, 300, 300, 300); dito(60, 74, 60, 74); ok('dito: un tocco lontano non cambia niente', bx() == n - 2, bx())
    dito(45, 48, 52, 126); ok('dito: basta sfiorare un riquadro per toglierlo tutto', bx() == 0, bx())
    pg.wait_for_timeout(600); pg.tap('#gomma'); ok('dito: tasto spento, la pagina torna a scorrere', not premuto('#gomma') and pg.evaluate("getComputedStyle(document.querySelector('.pg')).touchAction") != 'none')
    for w in (390, 320):
        pg.set_viewport_size({'width': w, 'height': 664})
        for _ in 'it', 'en':
            pg.evaluate("document.querySelector('#lingua').click()"); pg.wait_for_timeout(100); x = pg.evaluate("[...document.querySelectorAll('#barra button')].map(e=>[e.scrollWidth<=e.clientWidth,e.getBoundingClientRect().right<=innerWidth,e.offsetHeight])"); ok(f'telefono: la barra sta in {w}', all(a and b and h <= 64 for a, b, h in x), x)
            if FOTO: pg.screenshot(path=f"{FOTO}/19-barra-{w}-{pg.evaluate('document.documentElement.lang')}.png")
    pg.set_viewport_size({'width': 390, 'height': 664})
    pg.route('**/vendor/ocr/*.traineddata.gz', lambda r: None); pg.goto(URL); pg.set_input_files('#files', T + '/scan.pdf'); pg.wait_for_selector('#ferma', state='visible'); pg.wait_for_function('() => /scan/.test(document.querySelector("#stato").textContent)'); r = pg.query_selector('#avviso').bounding_box(); ok('telefono: l\'avviso di lettura sta nello schermo', r['x'] >= 0 and r['x'] + r['width'] <= 390 and r['y'] + r['height'] <= 664, r)
    if FOTO: pg.screenshot(path=FOTO + '/17-tel-lettura.png')
    # Le code di g, p e @ non devono spuntare: ogni riquadro, coi pixel attorno, è un rettangolo pieno
    def spuntano(righe):  # righe: pixel scuri di ogni riga dell'immagine. Conta quelle con inchiostro ma senza riquadro
        n = 0; gruppo = []
        for r in righe + [0]:
            if r: gruppo.append(r)
            elif gruppo: n += sum(x < max(gruppo) * .97 for x in gruppo); gruppo = []
        return n
    straniero(T + '/code.pdf', [f'gjpqybdf{i}@example.com' for i in range(20)]); pg.unroute_all(behavior='ignoreErrors'); pg.goto(URL); pg.set_input_files('#files', T + '/code.pdf'); pg.wait_for_timeout(1000); fermo(pg); pg.wait_for_timeout(500); r = pg.query_selector('.pg').bounding_box()
    pg.screenshot(path=T + '/code.png', clip={'x': r['x'], 'y': r['y'], 'width': r['width'], 'height': 330}); im = Image.open(T + '/code.png').convert('L'); d = im.tobytes(); x = spuntano([sum(v < 140 for v in d[y * im.width:(y + 1) * im.width]) for y in range(im.height)]); ok('telefono: le code delle lettere restano sotto il riquadro', pg.locator('.bx').count() == 20 and not x, x)
    cx3 = b.new_context(viewport={'width': 1180, 'height': 820}, has_touch=True, is_mobile=True, service_workers='block'); p3 = cx3.new_page(); p3.goto(URL); p3.tap('#esempio'); fermo(p3); p3.wait_for_timeout(300); n = p3.locator('.bx').count(); p3.tap('#gomma'); r = p3.locator('.bx').first.bounding_box(); p3.touchscreen.tap(r['x'] + 5, r['y'] + 5); p3.wait_for_timeout(200)
    ok('tablet: «Cover» e «Remove» ci sono e funzionano', p3.is_visible('#disegna') and p3.locator('.bx').count() == n - 1); cx3.close()
    pg.unroute_all(behavior='ignoreErrors'); pg.goto(URL + 'privacy.html')
    if FOTO: pg.screenshot(path=FOTO + '/6-privacy.png')
    b.close()
print('TUTTO A POSTO' if not errori else f'{len(errori)} PROBLEMI'); sys.exit(bool(errori))
