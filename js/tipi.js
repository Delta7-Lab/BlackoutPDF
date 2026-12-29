// Tipi di documento: come si riconoscono e quali dati in più si coprono per ognuno. Tutto sul dispositivo.
import {alnum} from './testo.js';

/* ---- Riconoscimento: ogni gruppo di parole vale una volta sola. Il testo arriva minuscolo e senza accenti ---- */
const SEGNI = {
  bolletta: [[3, /\b(?:bolletta|bollette|(?:energy|electricity|gas|water|utility) bill|stromrechnung|gasrechnung|facture d.(?:electricite|energie|eau)|factura de (?:la )?luz)\b/], [2, /\b(?:kwh|smc)\b/], [2, /\b(?:pod|pdr|mpan|mprn|cups|pdl|zahlerstand|zahlernummer)\b/],
    [1, /\b(?:fornitura|contatore|meter|standing charge|compteur|contador|zahler|linea telefonica|traffico)\b/], [1, /\b(?:consum[io]|consumption|usage|verbrauch|consommation)\b/], [1, /\b(?:luce|energia elettrica|gas naturale|acqua|electricity|strom|electricite|electricidad)\b/]],
  busta: [[4, /\b(?:busta paga|cedolino|pay ?slip|payroll|(?:gehalts|lohn|entgelt)abrechnung|bulletin de (?:paie|salaire)|recibo de (?:salarios|nomina))\b/], [2, /\b(?:retribuzion[ei]|gross pay|net pay|(?:brutto|netto)lohn|salaire brut|salario base)\b/],
    [1, /\b(?:inps|irpef|national insurance|lohnsteuer|sozialversicherung|urssaf|irpf)\b/], [1, /\b(?:trattenute|tfr|ccnl|deductions|abzuge|cotisations|deducciones)\b/], [1, /\b(?:dipendente|employee|mitarbeiter|salarie|trabajador)\b/]],
  conto: [[4, /\b(?:estratto conto|estratto di conto|(?:bank|account) statement|statement of account|kontoauszug|releve de compte|extracto (?:bancario|de cuenta))\b/], [2, /\b(?:saldo (?:iniziale|finale|contabile|disponibile|inicial|final)|(?:opening|closing) balance|kontostand|(?:ancien|nouveau) solde)\b/],
    [1, /\b(?:movimenti|transactions|buchung(?:en)?|operations|movimientos)\b/], [1, /\b(?:valuta|value date|wertstellung|date de valeur|fecha valor)\b/], [1, /\b(?:bonifico|addebito|direct debit|uberweisung|virement|transferencia)\b/]],
  fattura: [[3, /\b(?:fattura|invoice|rechnung|facture|factura)\b/], [2, /\b(?:imponibile|subtotal|nettobetrag|(?:montant|total) ht|base imponible)\b/], [1, /\b(?:partita iva|p\.? ?iva|vat|mwst|tva|iva)\b/], [1, /\b(?:codice destinatario|quantita|quantity|qty|menge|quantite|cantidad)\b/]]
};
export const TIPI = [...Object.keys(SEGNI), 'altro'];
/** Il tipo più probabile, oppure "altro" se gli indizi non bastano. */
export function riconosci(pp) {
  const f = pp.flatMap(p => p.st.map(s => s.f)).join('\n'); let tipo = 'altro', meglio = 2;
  for (const [k, g] of Object.entries(SEGNI)) { const v = g.reduce((a, [n, r]) => a + (r.test(f) ? n : 0), 0); if (v > meglio) { meglio = v; tipo = k; } }
  return tipo;
}

/* ---- Dati in più: si copre ciò che sta dopo queste etichette, o sotto nelle tabelle ----
   modo: "codice" solo la parte con le cifre, "importo" solo le cifre con i decimali, altrimenti tutto il pezzo. */
const E = s => s.split('|');
const COMUNI = [
  ['nascita', '', E("data di nascita|data nascita|luogo di nascita|luogo e data di nascita|comune di nascita|nato a|nata a|nato il|nata il|date of birth|place of birth|born on|geburtsdatum|geburtsort|geboren am|date de naissance|lieu de naissance|né le|née le|fecha de nacimiento|lugar de nacimiento|nacido el|nacida el")],
  ['documento', 'codice', E("carta d'identità|carta di identità|carta identità|patente|passaporto|passport number|passport no|driving licence|driver's license|identity card|ausweisnummer|personalausweis|reisepass|carte d'identité|passeport|pasaporte")]];
const PAGAMENTO = ['pagamento', 'codice', E('codice avviso|numero avviso|codice cbill|cbill|iuv|codice mandato|id mandato|mandato sdd|riferimento mandato|rif mandato|codice debitore|mandate reference|mandate id|payment reference|mandatsreferenz|référence du mandat|référence mandat|referencia del mandato')];
const DATI = {
  bolletta: [['servizio', 'codice', E('codice utente|numero utente|codice servizio|codice migrazione|codice anagrafico|codice rete|numero presa|codice pin|supply number|customer reference')], PAGAMENTO],
  fattura: [['fisco', 'codice', E('partita iva|p iva|codice destinatario|codice univoco|codice sdi|vat number|vat no|vat reg no|vat id|tax id|ust idnr|ust id|umsatzsteuer id|numéro de tva|n° tva|tva intracommunautaire|siret|siren|nif|cif')],
    ['ordine', 'codice', E("numero ordine|ordine n|ordine nr|rif ordine|vostro ordine|vs ordine|cig|cup|ddt n|order number|order no|po number|purchase order|bestellnummer|bestell nr|numéro de commande|commande n|número de pedido|pedido n")], PAGAMENTO],
  busta: [['matricola', 'codice', E('matricola|codice dipendente|numero dipendente|badge|employee number|employee id|employee no|payroll number|personalnummer|personal nr|matricule|número de empleado')],
    ['rapporto', '', E("data assunzione|data di assunzione|data cessazione|data di cessazione|data inizio rapporto|hire date|start date|date of joining|eintrittsdatum|date d'embauche|date d'entrée|fecha de antigüedad")],
    ['previdenza', 'codice', E('posizione inps|matricola inps|posizione inail|pat inail|national insurance number|ni number|social security number|ssn|sozialversicherungsnummer|sv nummer|numéro de sécurité sociale|n° de sécurité sociale|número de afiliación')],
    ['netto', 'importo', E('netto in busta|netto a pagare|netto da pagare|netto del mese|totale netto|totale lordo|retribuzione lorda|net pay|gross pay|auszahlungsbetrag|nettolohn|bruttolohn|net à payer|salaire brut|líquido a percibir')]],
  conto: [['conto', 'codice', E('numero conto|numero di conto|numero del conto|conto corrente n|conto corrente numero|conto n|c/c n|rapporto n|abi|cab|cin|account number|account no|sort code|kontonummer|numéro de compte|número de cuenta')],
    ['carta', 'codice', E('numero carta|numero della carta|carta n|carta di credito|carta di debito|card number|card no|card ending|kartennummer|numéro de carte|número de tarjeta')],
    ['saldo', 'importo', E('saldo iniziale|saldo finale|saldo contabile|saldo disponibile|opening balance|closing balance|available balance|alter kontostand|neuer kontostand|kontostand|ancien solde|nouveau solde|saldo inicial|saldo final')]],
  altro: []
};
const SPENTE = new Set(['netto', 'saldo']);  // elencate ma da accendere: spesso sono il motivo per cui il documento si manda
export const accesa = id => !SPENTE.has(id);
export const datiDi = t => [...COMUNI, ...DATI[t]];
/** Categorie proprie dei tipi, senza ripetizioni e nell'ordine in cui si mostrano. */
export const IN_PIU = [...new Set(TIPI.flatMap(t => DATI[t].map(d => d[0])))];
const CORTI = new Set(['cf', 'cod', 'num', ...[...COMUNI, ...Object.values(DATI).flat()].filter(d => d[1] === 'codice').map(d => d[0])]);

const etiRe = es => { const k = es.map(alnum).filter(Boolean).sort((a, b) => b.length - a.length).map(k => [...k].join('[^\\p{L}\\p{N}\\n]{0,3}\\n?')); return new RegExp(`(?<![\\p{L}\\p{N}])(?:${k.join('|')})(?![\\p{L}\\p{N}])`, 'gu'); };
const FATTE = {}; for (const t of TIPI) FATTE[t] = datiDi(t).map(([c, modo, es]) => ({ c, modo, re: etiRe(es), cifre: modo === 'codice' }));
/** Regole attive per un tipo: quelle dell'app più quelle aggiunte ([{c, e}]). */
export const regole = (t, mie, attiva) => [...FATTE[t], ...mie.map(regola)].filter(r => attiva(r.c));
export const regola = ({ c, e }) => ({ c, modo: ['netto', 'saldo'].includes(c) ? 'importo' : CORTI.has(c) ? 'codice' : '', re: etiRe([e]), cifre: false });

/* ---- Cosa c'è dopo un'etichetta ---- */
const IMPORTO = /(?<![\d.,])\d[\d.,'’]*[.,]\d{2}(?![.,]?\d)/g, CODICE = /^(?:[*•xX]{2,8}[ -]?)*(?:[^\d\s]{1,8} ){0,2}[^\s\d]*\d\S*(?: \S*\d\S*)*(?: [A-Z]{1,2}(?![\p{L}]))?/u, SIGLA = /^[A-Z0-9]{6,}(?![\p{L}])/u;
// Intestazioni di tabella: "Matricola   Cognome e nome" ha i valori nella riga sotto, non accanto.
const TITOLO = /^\s*(?:cognome|nome|nominativo|dipendente|codice|cod\.|numero|n\.|data|luogo|qualifica|livello|reparto|mansione|periodo|mese|scadenza|importo|totale|causale|descrizione|valuta|name|surname|first|last|employee|date|place|number|code|department|role|period|due|amount|total|description|tax|vorname|nachname|datum|nummer|nom|prénom|fecha|número|nombre|apellidos?)(?![\p{L}])/iu;
const pezzi = (s, da, a) => { const o = []; for (const m of s.slice(da, a).matchAll(/\S+(?: {1,2}\S+)*/g)) o.push({ i: da + m.index, v: m[0] }); return o; };
/** Restituisce le parti di testo da coprire, con la stessa forma di matchAll. G serve solo per la lettura in ordine visivo. */
export function* dopo(st, G, r) {
  const { s, f, m } = st, numero = /\d/;
  const taglia = function* (z) {
    if (r.modo === 'importo') { for (const x of z.v.matchAll(IMPORTO)) yield Object.assign([x[0]], { index: z.i + x.index }); return; }
    const x = r.modo === 'codice' && (z.v.match(CODICE) || z.v.match(SIGLA)); if (r.cifre && !x) return;
    yield Object.assign([x ? x[0] : z.v], { index: z.i });
  };
  const largo = (i, n) => { let x0 = 1e9, x1 = -1e9, y = null, h = 1; for (let j = i; j < i + n; j++) if (m[j] >= 0) { const g = G[m[j]]; x0 = Math.min(x0, g.x0); x1 = Math.max(x1, g.x1); y = g.oy; h = g.h; } return { x0, x1, y, h }; };
  const sotto = (q, fine) => {  // il pezzo nella stessa colonna, una delle righe subito sotto
    for (let k = 0, a = fine + 1; k < 3 && a < s.length; k++) { let b = s.indexOf('\n', a); if (b < 0) b = s.length;
      for (const z of pezzi(s, a, b)) { const w = largo(z.i, z.v.length); if (w.y === null) continue; if (w.y - q.y > q.h * 3.5 || w.y <= q.y) return null; if (w.x0 < q.x1 + q.h && w.x1 > q.x0 - q.h) return z; }
      a = b + 1; }
    return null;
  };
  for (const e of f.matchAll(r.re)) {
    let a = e.index + e[0].length, fine = s.indexOf('\n', a); if (fine < 0) fine = s.length;
    a += s.slice(a, fine).match(/^ ?(?:(?:n|nr|no|num)(?:[.°º:]+|(?= \d))|n°)?[ ]?[:.°º#–-]*/iu)[0].length;
    const riga = pezzi(s, a, fine), attaccato = riga.length && !/ {3}/.test(s.slice(e.index + e[0].length, riga[0].i));
    if (r.modo === 'importo') { const v = riga.flatMap(z => [...taglia(z)]); if (v.length) { yield* v; continue; } }
    else if (attaccato && !(riga.length > 1 && !numero.test(riga[0].v) && /^[\p{Ll} .:']+$/u.test(riga[0].v))) { yield* taglia(riga[0]); continue; }
    else if (attaccato) riga.shift();                                                     // "Matricola dipendente   00123": continua l'etichetta
    const R = r.modo === 'importo' ? null : riga[0];
    if (!G || (R && numero.test(R.v))) { if (R && !TITOLO.test(R.v)) yield* taglia(R); continue; }
    const q = largo(e.index, e[0].length), B = q.y === null ? null : sotto(q, fine);
    if (!R) { if (B) yield* taglia(B); continue; }
    const S = largo(R.i, R.v.length), T = S.y === null ? null : sotto(S, fine), tabella = B && (TITOLO.test(R.v) || (numero.test(B.v) && T && T.i !== B.i && numero.test(T.v)));
    if (!tabella) yield* taglia(R); if (tabella || (B && numero.test(B.v))) yield* taglia(B);
  }
}
