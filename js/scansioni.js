// Pagine che sono solo immagini: riconoscerle, farle leggere a js/lettore.js e trasformare le parole trovate in caratteri con posizione.
import {paint, vista} from './libreria.js';

/** Vero se la pagina non ha testo, o se una grande immagine non ha testo sopra (per esempio una scansione con solo il numero di pagina aggiunto). */
export function daLeggere(G, W, H) {
  const im = G.immagini, area = im.reduce((a, b) => a + (b.x1 - b.x0) * (b.y1 - b.y0), 0), scritte = G.filter(g => g.u.trim());
  if (scritte.length < 5) return true; if (area < W * H * .3) return false;
  return scritte.filter(g => { const x = (g.x0 + g.x1) / 2, y = (g.y0 + g.y1) / 2; return im.some(b => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1); }).length < 80;
}
/** L'immagine della pagina in grigi, oppure null se è bianca. */
async function foglio(page) {
  const v = vista(page, 1), k = Math.min(300 / 72, Math.sqrt((matchMedia('(max-width:860px)').matches ? 5e6 : 9e6) / (v.width * v.height))), c = await paint(page, k), w = c.width, h = c.height;
  const p = c.getContext('2d').getImageData(0, 0, w, h).data, d = new Uint8Array(w * h); c.width = 0; let scuri = 0;
  for (let i = 0, j = 0; j < d.length; i += 4, j++) { d[j] = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; if (d[j] < 170) scuri++; }
  return scuri < d.length * 2e-5 ? null : { d, w, h, k };
}

/* ---- Lingua del documento: si legge con la lingua dell'app, poi si rilegge se il testo è in un'altra ---- */
const LINGUE = { ita: 'il di che della per del alla con non sono codice totale data via cliente', eng: 'the of and to for your with from date total due number street account name', deu: 'der die das und von für mit den ist zum datum straße nummer betrag herrn', fra: 'le les des du et pour vous est une rue montant numéro votre à facture', spa: 'el los las del y para con una su fecha número calle importe cliente por' };
for (const l in LINGUE) LINGUE[l] = new Set(LINGUE[l].split(' '));
function linguaDi(parole) {
  const v = Object.fromEntries(Object.keys(LINGUE).map(l => [l, 0])); for (const p of parole) { const t = p.ch.map(c => c[0]).join('').toLowerCase().replace(/[^\p{L}]/gu, ''); for (const l in LINGUE) if (LINGUE[l].has(t)) v[l]++; }
  const o = Object.entries(v).sort((a, b) => b[1] - a[1]); return o[0][1] >= 3 && o[0][1] > o[1][1] * 1.3 ? o[0][0] : null;
}

/** Aggiunge le parole lette a G, dove stanno sulla pagina, e a L, come se il foglio fosse dritto: L serve a leggere le righe. Ogni lettera va dalla sua posizione a quella dopo, e la parola intera è coperta da bordo a bordo: le posizioni delle singole lettere sono stimate. */
function aggiungi(G, L, { parole, inclinata: t, w, h: alto }, k) {
  const c = Math.cos(t), s = Math.sin(t), W = Math.ceil(w * c + alto * Math.abs(s)) / k, H = Math.ceil(alto * c + w * Math.abs(s)) / k, su = (x, y) => t ? [w / k / 2 + (x - W / 2) * c - (y - H / 2) * s, alto / k / 2 + (x - W / 2) * s + (y - H / 2) * c] : [x, y];
  const quadro = g => { const p = [su(g.x0, g.y0), su(g.x1, g.y0), su(g.x1, g.y1), su(g.x0, g.y1)], X = p.map(v => v[0]), Y = p.map(v => v[1]); return { x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) }; };
  const metti = g => { const [ox, oy] = su(g.ox, g.oy); L.push(g); G.push({ ...g, ...quadro(g), ox, oy, r: g.r + t }); };
  const vere = G.filter(g => g.ink && g.u.trim()), di = new Map; let n = 0, prima = null;
  for (const p of parole) {
    const x0 = p.x0 / k, x1 = p.x1 / k, y0 = p.y0 / k, y1 = p.y1 / k, h = Math.max(p.riga / k, 4), oy = p.base / k, m = p.ch.length, q = quadro({ x0, x1, y0, y1 });
    if (vere.some(g => Math.min(g.x1, q.x1) - Math.max(g.x0, q.x0) > (g.x1 - g.x0) / 2 && Math.min(g.y1, q.y1) - Math.max(g.y0, q.y0) > (g.y1 - g.y0) / 2)) continue;   // già scritta nel PDF
    const alta = m > 2 && y1 - y0 > x1 - x0, sale = p.ch[0][3] > p.ch[m - 1][3], base = { y0, y1, h, ink: true };
    if (prima && !alta && prima.oy - oy < h * .4 && oy - prima.oy < h * .4 && x0 > prima.x1 && x0 - prima.x1 < h * .6) metti({ ...base, u: ' ', x0: prima.x1, x1: x0, ox: prima.x1, oy, w: x0 - prima.x1, r: 0 });
    // Inizio di ogni lettera. Nelle foto sfocate arrivano in disordine e le parole si rimescolerebbero: allora le lettere si dividono la parola in parti uguali.
    let da = p.ch.map((c, i) => i ? c[1] / k : x0); if (da.some((v, i) => i && (v <= da[i - 1] || v >= x1))) da = da.map((_, i) => x0 + (x1 - x0) * i / m); da.push(x1);
    p.ch.forEach(([u], i) => {
      let g; if (alta) { const w = (y1 - y0) / m; g = { x0, x1, y0: sale ? y1 - w * (i + 1) : y0 + w * i, y1: sale ? y1 - w * i : y0 + w * (i + 1), ox: sale ? x1 : x0, oy: sale ? y1 - w * i : y0 + w * i, w, h: x1 - x0, r: sale ? -Math.PI / 2 : Math.PI / 2, ink: true }; }
      else g = { ...base, x0: da[i], x1: da[i + 1], ox: da[i], oy, w: da[i + 1] - da[i], r: 0 };
      di.set(G.length, n); metti({ ...g, u: u.normalize('NFKC') });
    });
    n++; prima = alta ? null : { x1, oy };
  }
  return di;
}

/** Prepara un lettore da usare per più pagine. avviso(pronto) viene chiamato prima di scaricare il motore e quando inizia a leggere. Alla fine chiama chiudi(). */
export function lettore(inizio, avviso) {
  let w, lingua = { it: 'ita', en: 'eng' }[inizio], rifiuta, fermo = false;
  const chiedi = (f, l, angolo) => new Promise((si, no) => {
    if (fermo) return no(new Error('fermo'));   // interrotta mentre si preparava l'immagine
    rifiuta = no; if (!w) { avviso(false); w = new Worker(new URL('./lettore.js', import.meta.url)); }
    w.onmessage = ({ data }) => { if (data.pronto) avviso(true); else if (data.fatto) si(data.fatto); else if (data.errore) no(new Error(data.errore)); }; w.onerror = e => { e.preventDefault?.(); no(new Error('lettore')); };
    w.postMessage({ lingua: l, foglio: { d: f.d, w: f.w, h: f.h }, dpi: Math.round(f.k * 72), angolo });
  });
  return {
    /** Restituisce null se la pagina è bianca, altrimenti il giro della pagina e una funzione che aggiunge le parole ai caratteri (G) e alla lettura (L). */
    async leggi(page) {
      const f = await foglio(page); if (!f) return null;
      let r = await chiedi(f, lingua, 0); const altra = linguaDi(r.parole); if (altra && altra !== lingua) { r = await chiedi(f, altra, r.angolo); lingua = altra; }
      return { giro: r.angolo, unisci: (G, L) => aggiungi(G, L, r, f.k) };
    },
    chiudi() { fermo = true; w?.terminate(); w = null; rifiuta?.(new Error('fermo')); }
  };
}
