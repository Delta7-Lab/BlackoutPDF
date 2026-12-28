"""Crea esempio.pdf (italiano) ed example.pdf (inglese): bollette inventate, con dati finti."""
import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
c = canvas.Canvas(os.path.join(os.path.dirname(__file__), '..', 'esempio.pdf'), pagesize=A4, invariant=1)
c.setTitle('Bolletta di esempio')
def t(x, y, s, z=11, f='Helvetica'): c.setFont(f, z); c.drawString(x, y, s)
t(56, 770, 'Energia Esempio', 22, 'Helvetica-Bold'); t(56, 750, 'Bolletta inventata, solo per prova', 10)
t(330, 770, 'MARIO ROSSI', 12, 'Helvetica-Bold'); t(330, 753, 'Via Roma 12'); t(330, 737, '40100 Bologna BO')
c.line(56, 710, 539, 710)
t(56, 680, 'Totale da pagare', 13); t(330, 676, '89,30 €', 26, 'Helvetica-Bold'); t(56, 655, 'Scadenza 29.01.2026')
R = [('Intestata a', 'Mario Rossi'), ('Codice fiscale', 'RSSMRA80A01A944X'), ('Codice cliente', '1009988776'), ('POD', 'IT001E00000000'), ('Email', 'mario.rossi@example.com'), ('Telefono', '333 0000000'), ('Addebito presso', 'Banca di Esempio'), ('IBAN', 'IT00 X000 0000 0000 0000 0000 000')]
for i, (a, b) in enumerate(R): t(56, 610 - i * 24, a); t(220, 610 - i * 24, b)
c.line(56, 420, 539, 420)
t(56, 390, 'I tuoi consumi', 14, 'Helvetica-Bold')
for i, r in enumerate([('Periodo', 'Fascia F1', 'Fasce F2 e F3', 'Totale'), ('Novembre 2025', '31 kWh', '58 kWh', '89 kWh'), ('Dicembre 2025', '27 kWh', '61 kWh', '88 kWh')]):
    for x, s in zip((56, 200, 320, 460), r): t(x, 364 - i * 22, s, 11, 'Helvetica-Bold' if i == 0 else 'Helvetica')
t(56, 270, 'Gentile Mario Rossi, la prossima lettura del contatore è prevista a marzo.')
c.showPage(); c.save()

# Versione inglese
c = canvas.Canvas(os.path.join(os.path.dirname(__file__), '..', 'example.pdf'), pagesize=A4, invariant=1)
c.setTitle('Example bill')
def t(x, y, s, z=11, f='Helvetica'): c.setFont(f, z); c.drawString(x, y, s)
t(56, 770, 'Example Energy', 22, 'Helvetica-Bold'); t(56, 750, 'Made-up bill, for testing only', 10)
t(330, 770, 'MARIO ROSSI', 12, 'Helvetica-Bold'); t(330, 753, 'Via Roma 12'); t(330, 737, '40100 Bologna BO')
c.line(56, 710, 539, 710)
t(56, 680, 'Total to pay', 13); t(330, 676, '89,30 €', 26, 'Helvetica-Bold'); t(56, 655, 'Due 29.01.2026')
R = [('Billed to', 'Mario Rossi'), ('Tax code', 'RSSMRA80A01A944X'), ('Customer code', '1009988776'), ('POD', 'IT001E00000000'), ('Email', 'mario.rossi@example.com'), ('Phone', '333 0000000'), ('Direct debit from', 'Banca di Esempio'), ('IBAN', 'IT00 X000 0000 0000 0000 0000 000')]
for i, (a, b) in enumerate(R): t(56, 610 - i * 24, a); t(220, 610 - i * 24, b)
c.line(56, 420, 539, 420)
t(56, 390, 'Your usage', 14, 'Helvetica-Bold')
for i, r in enumerate([('Period', 'Peak', 'Off-peak', 'Total'), ('November 2025', '31 kWh', '58 kWh', '89 kWh'), ('December 2025', '27 kWh', '61 kWh', '88 kWh')]):
    for x, s in zip((56, 200, 320, 460), r): t(x, 364 - i * 22, s, 11, 'Helvetica-Bold' if i == 0 else 'Helvetica')
t(56, 270, 'Dear Mario Rossi, your next meter reading is due in March.')
c.showPage(); c.save()
