// Dati dei documenti stranieri: IBAN di tutti i paesi, telefoni, indirizzi e codici in inglese, tedesco, francese e spagnolo.
/* ---- IBAN: lunghezza per paese (registro SWIFT) e cifre di controllo ---- */
const LUNGO = {}; for (const x of 'AD24 AE23 AL28 AT20 AZ28 BA20 BE16 BG22 BH22 BI27 BR29 BY28 CH21 CR22 CY28 CZ24 DE22 DJ27 DK18 DO28 EE20 EG29 ES24 FI18 FK18 FO18 FR27 GB22 GE22 GI23 GL18 GR27 GT28 HN28 HR21 HU28 IE22 IL23 IQ23 IS26 IT27 JO30 KW30 KZ20 LB28 LC32 LI21 LT20 LU20 LV21 LY25 MC27 MD24 ME22 MK19 MN20 MR27 MT31 MU30 NI28 NL18 NO15 OM23 PK24 PL28 PS29 PT25 QA29 RO24 RS22 RU33 SA24 SC31 SD18 SE24 SI19 SK24 SM27 SO23 ST25 SV28 TL23 TN24 TR26 UA29 VA22 VG24 XK20 YE30'.split(' ')) LUNGO[x.slice(0, 2)] = +x.slice(2);
export const giusto = c => { let r = 0; for (const x of c.slice(4) + c.slice(0, 4)) for (const d of String(parseInt(x, 36))) r = (r * 10 + +d) % 97; return r === 1; };
export function* iban(s) {
  for (const m of s.matchAll(/(?<![A-Z0-9])([A-Z]{2}) ?\d{2}(?=[ .-]{0,3}[A-Z0-9])/gi)) {
    const L = LUNGO[m[1].toUpperCase()]; if (!L) continue; let c = '', i = m.index;
    for (; i < s.length && c.length < L; i++) if (/[A-Z0-9]/i.test(s[i])) c += s[i].toUpperCase(); else if (!/[ .-]/.test(s[i])) break;
    if (c.length === L && !/[A-Z0-9]/i.test(s[i] || '') && giusto(c)) yield Object.assign([s.slice(m.index, i)], { index: m.index });
  }
  // Dopo la parola "IBAN" si copre anche se le cifre non tornano: un errore di battitura resta un dato personale.
  yield* s.matchAll(/(?<=IBAN[ :.]*)[A-Z]{2} ?\d{2} ?[A-Z0-9]{4}(?: ?\d[A-Z0-9]{0,3}){2,7}/g);
}

/* ---- Telefoni ---- */
export const TEL = [
  /(?<![\d+])\+ ?[1-9]\d{0,2}(?:(?! {3})[ .\/()-]{0,3}\d){6,12}(?!\d|[.,]\d)/g,
  /(?<![\d.,-])00[1-9]\d{0,2}[ .\/-](?:(?! {3})[ .\/()-]{0,3}\d){6,12}(?!\d|[.,]\d)/g,
  /(?<=(?<![\p{L}])(?:tel|tél|telefon|telefono|teléfono|tfno|telf|tlf|telephone|téléphone|phone|mobile|mobil|móvil|portable|handy|cell|cellulare|contacto|fax)(?: ?(?:number|no|nummer|n[°o]))?[ .:]*)\(?\d(?:(?! {3})[ .\/()-]{0,3}\d){5,13}(?!\d|[.,]\d)/giu,
  /(?<![\d.,])0[1-9](?:([ .-])\d{2})(?:\1\d{2}){3}(?![\d]|[.,]\d)/g,             // Francia: 06 12 34 56 78
  /(?<![\d.,])0(?:7\d{3} ?\d{3} ?\d{3}|\d{2} \d{4} \d{4}|\d{3} \d{3} \d{4})(?!\d|[.,]\d)/g,           // Regno Unito: 07700 900123, 020 7946 0958
  /(?<![\d.,])(?:\(\d{3}\) ?|\d{3}-)\d{3}-\d{4}(?!\d)/g];                            // Stati Uniti: (555) 010-1234

/* ---- Indirizzi ---- */
const P = "\\p{Lu}[\\p{L}'’.-]*", FINE = '(?![\\p{L}\\p{N}])';
const TIPO = 'Street|Str?|Road|Rd|Avenue|Ave|Lane|Ln|Drive|Dr|Court|Ct|Square|Sq|Place|Pl|Boulevard|Blvd|Way|Close|Crescent|Terrace|Gardens|Grove|Hill|Row|Mews|Walk|Park|Parade|Highway|Hwy|Parkway|Pkwy|Quay|Wharf|Circle|Cir|Trail';
const STATI = 'AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC';
const LEGA = "(?:de la|de los|de las|de l['’]|de|du|des|del|la|le|les|los|las|et|y|d['’]|l['’])";
// Dopo il CAP: parole che non sono città, così "12345 Zählerstand" o "12500 Punkte" restano.
const NONCITTA = /^(?:kwh|smc|eur|euros?|gbp|usd|chf|kilo\p{L}*|kubik\p{L}*|liter|litres?|litri|litros|punkte|points?|punti|puntos|stück|zähler\p{L}*|verbrauch\p{L}*|consum\p{L}*|consomm\p{L}*|usage|reading|units?|lettur\p{L}*|lectur\p{L}*|relevé|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|total\p{L}*|gesamt\p{L}*|importe?|import[oi]|betrag|montant|iva|vat|mwst|tva)(?![\p{L}])/iu;
const CITTA = `(?<c>${P}(?: (?:(?:am|an der|im|in der|sur|sous|en|les|lès|${LEGA}) ?)?(?:${P}|\\d{2}(?!\\d)))*)`;
const conCitta = r => function* (s) { for (const m of s.matchAll(r)) if (!NONCITTA.test(m.groups.c)) yield m; };
const VIA_EN = `(?<![\\d.,])\\d{1,5}[A-Za-z]?,? (?:(?:${P}|\\d{1,3}(?:st|nd|rd|th)) ){1,4}(?:${TIPO}|${TIPO.toUpperCase()})${FINE}`, CAP_UK = `[A-Z]{1,2}\\d[A-Z\\d]? ?\\d[ABD-HJLNP-UW-Z]{2}${FINE}`;
const VIA_FR = `(?: ${LEGA})*(?: |(?<=['’]))${P}(?: (?:${LEGA} ?)?${P})*`;
export const VIE = [
  // 48 Marlowe Street, Flat 3, 5th Avenue
  new RegExp(`(?:(?<![\\p{L}])(?:Flat|Apt\\.?|Apartment|Unit|Suite|FLAT|APT|UNIT) ?\\w{1,5},? +)?${VIA_EN}\\.?(?:,? (?:Flat|Apt\\.?|Apartment|Unit|Suite|#) ?\\w{1,5})?`, 'gu'),
  // le righe di paese e contea tra la via e il codice postale
  new RegExp(`${VIA_EN}(?:(?:,? ?\\n|, )${P}(?: ${P}){0,3}){1,4}[, \\n]{1,2}${CAP_UK}`, 'gu'),
  new RegExp(`(?<![\\d.,])\\d{1,5} \\d{1,3}(?:st|nd|rd|th) (?:${TIPO})${FINE}`, 'gu'),
  // London NW1 6XE, anche con la città nella riga sopra
  new RegExp(`(?:(?<=^|\\n|, ?| {3})${P}(?: ${P}){0,2}(?:,? |,?\\n))?(?<![\\p{L}\\p{N}])${CAP_UK}`, 'gu'),
  // Springfield, IL 62704
  new RegExp(`${P}(?: ${P}){0,3},? (?:${STATI}) \\d{5}(?:-\\d{4})?(?!\\d)`, 'gu'),
  // Beispielstraße 12a, Berliner Allee 5
  new RegExp(`(?:${P} ){0,2}(?!Monitoring|Engineering|Metering|Clearing|Sharing)[\\p{Lu}][\\p{L}.-]*(?:stra(?:ß|ss)e|str\\.|weg|platz|allee|gasse|ring|ufer|damm|chaussee|steig|STRASSE|STRAßE|WEG|PLATZ|ALLEE|GASSE) ?\\d{1,4} ?(?:[a-zA-Z](?![\\p{L}]))?(?:-\\d{1,4})?(?!\\d|[.,]\\d)`, 'gu'),
  new RegExp(`(?:${P} ){1,3}(?:Straße|Strasse|Str\\.|Weg|Platz|Allee|Gasse|Ring|Ufer|Damm|Chaussee|Steig) \\d{1,4} ?(?:[a-zA-Z](?![\\p{L}]))?(?!\\d|[.,]\\d)`, 'gu'),
  // Qualsiasi "Am Alten Hafen 7" seguito da CAP e città
  conCitta(new RegExp(`(?<=^|\\n| {3}|[:,] ?)${P}(?: (?:${P}|den|der|dem|de|la)){0,4} \\d{1,4} ?[a-zA-Z]?,?[ \\n]{1,2}(?:(?:D|A|CH|DE|AT)-)?\\d{4,5} ${CITTA}`, 'gu')),
  // 12 bis, rue des Lilas
  new RegExp(`(?<![\\d.,])\\d{1,4} ?(?:bis|ter|[A-Z](?![\\p{L}]))?,? (?:[Rr]ue|RUE|[Aa]venue|AVENUE|[Aa]v\\.|[Bb]oulevard|BOULEVARD|[Bb]d\\.?|[Cc]hemin|[Ii]mpasse|[Qq]uai|[Aa]llée|[Pp]lace|[Rr]oute|[Ff]aubourg)${VIA_FR}`, 'gu'),
  new RegExp(`(?<![\\p{L}])(?:[Rr]ue|RUE|[Bb]oulevard|BOULEVARD|[Ii]mpasse)${VIA_FR}`, 'gu'),
  // Calle Mayor 15, 3o B
  new RegExp(`(?<![\\p{L}])(?:Calle|CALLE|C\\/|Avenida|AVENIDA|Avda\\.?|Plaza|PLAZA|Pza\\.?|Paseo|PASEO|Camino|Carretera|Ronda|Travesía) ?(?:${LEGA} )*${P}(?: (?:${LEGA} ?)*${P})*(?:,? (?:n[o°.º]{0,2} ?)?\\d{1,4}(?!\\d))?(?:,? \\d{1,2} ?[oaºª°](?: ?(?:[A-Z]|izq|dcha|izda)(?![\\p{L}]))?)?`, 'gu'),
  // 10115 Berlin, 75011 Paris, 28013 Madrid (Madrid)
  conCitta(new RegExp(`(?<=^|\\n| {3}|[,;:-] ?)(?:(?:D|A|F|E|CH|DE|FR|ES|AT)-)?\\d{5} ${CITTA}(?: \\([\\p{L} ]+\\))?(?=\\s*(?:$|\\n|[,;.]| {3}))`, 'gu')),
  conCitta(new RegExp(`(?<![\\p{L}\\p{N}])(?:A|CH|AT|L|LU|B|BE)-\\d{4} ${CITTA}`, 'gu'))];

/* ---- Codici cliente e contratto ---- */
const CHI = '(?:customer|client|account|contract|invoice|policy|meter|member|employee|supply|reference|order)', NUM = '(?:number|num|no|id|ref|reference)';
const ETI = [`${CHI}[ ]?${NUM}`, 'sort code', 'MPAN', 'MPRN', 'CUPS', 'DNI', 'NIF', 'NIE', 'CIF', 'factur[ea] n[°o]', 'rechnung nr',
  '(?:kunden|vertrags?|rechnungs|zähler|konto|auftrags|versicherungs|mitglieds|steuer)[ -]?(?:nummer|nr|konto|id)', 'marktlokation', 'zählpunkt',
  '(?:num[ée]ro|n[°o]|référence|réf)[ .]*(?:de |du |d[\'’])?(?:client|contrat|compte|facture|compteur|dossier|abonné)', 'référence client', 'PDL', 'PRM',
  '(?:n[úu]mero|n[°o]|referencia|ref)[ .]*(?:de |del )?(?:cliente|contrato|cuenta|factura|contador|póliza|referencia)'].join('|');
export const CODICI = [new RegExp(`(?<=(?<![\\p{L}])(?:${ETI})[ :.#°]*)(?=[A-Z\\/ -]{0,6}\\d)[A-Z0-9][A-Z0-9\\/-]{3,}`, 'giu')];
