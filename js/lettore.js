// Legge il testo dentro un'immagine con Tesseract, in un processo a parte. Usa solo i file in vendor/ocr, scaricati alla prima scansione.
const V = new URL('../vendor/ocr/', self.location.href).href;
let motore, api, attuale = ''; const pronte = new Set;
async function prendi(nome) {
  const r = await fetch(V + nome + '.gz'); if (!r.ok) throw new Error('scarico'); const b = await r.blob(), t = new Uint8Array(await b.slice(0, 2).arrayBuffer());
  return new Uint8Array(await (t[0] === 0x1f && t[1] === 0x8b ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))) : b).arrayBuffer());   // un server può averlo già aperto
}
async function prepara(lingua) {
  if (!motore) { importScripts(V + 'tesseract-core-simd-lstm.js'); motore = await self.TesseractCore({ wasmBinary: await prendi('tesseract-core-simd-lstm.wasm'), TesseractProgress() { }, print() { }, printErr() { } }); api = new motore.TessBaseAPI(); }
  if (attuale === lingua) return;
  const f = lingua + '.traineddata'; if (!pronte.has(f)) { motore.FS.writeFile(f, await prendi(f)); pronte.add(f); }
  if (api.Init(null, lingua, 1)) throw new Error('avvio'); attuale = lingua;
  api.SetVariable('debug_file', '/dev/null');
}
/** Gira i grigi di 0, 90, 180 o 270 gradi in senso orario. */
function gira({ d, w, h }, a) {
  if (!a) return { d, w, h }; const W = a === 180 ? w : h, H = a === 180 ? h : w, o = new Uint8Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) o[a === 90 ? x * W + W - 1 - y : a === 180 ? w * h - 1 - i : (H - 1 - x) * W + y] = d[i];
  return { d: o, w: W, h: H };
}
/** Toglie ombre e sfondo: ogni punto si confronta con il chiaro che ha intorno. Serve alle foto dei fogli. */
function schiarisci({ d, w, h }, dpi) {
  const s = Math.max(2, Math.round(dpi / 36)), W = Math.ceil(w / s), H = Math.ceil(h / s), a = new Float32Array(W * H), n = new Uint32Array(W * H), o = new Uint8Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const j = (y / s | 0) * W + (x / s | 0); a[j] += d[i]; n[j]++; } for (let j = 0; j < a.length; j++) a[j] /= n[j];
  const passa = (v, r, massimo) => { for (const [A, B, da, db] of [[H, W, W, 1], [W, H, 1, W]]) { const u = v.slice(); for (let q = 0; q < A; q++) for (let p = 0; p < B; p++) { let m = 0, c = 0; for (let e = Math.max(0, p - r); e <= Math.min(B - 1, p + r); e++) { const z = u[q * da + e * db]; if (massimo) m = Math.max(m, z); else m += z; c++; } v[q * da + p * db] = massimo ? m : m / c; } } };
  passa(a, 4, true); passa(a, 5, false);
  for (let y = 0, i = 0; y < h; y++) { const v = Math.min(H - 1, Math.max(0, (y + .5) / s - .5)), r = v | 0, r2 = Math.min(H - 1, r + 1), fy = v - r;
    for (let x = 0; x < w; x++, i++) { const u = Math.min(W - 1, Math.max(0, (x + .5) / s - .5)), c = u | 0, c2 = Math.min(W - 1, c + 1), fx = u - c, b = (a[r * W + c] * (1 - fx) + a[r * W + c2] * fx) * (1 - fy) + (a[r2 * W + c] * (1 - fx) + a[r2 * W + c2] * fx) * fy; o[i] = Math.min(255, d[i] * 255 / Math.max(b, 1)); } }
  return { d: o, w, h };
}
/** Dove lo sfondo è scuro inverte i colori, così le scritte bianche diventano nere. */
function inverti({ d, w, h }, dpi) {
  const s = Math.round(dpi / 6), W = Math.ceil(w / s), a = new Float64Array(W * Math.ceil(h / s)), n = new Uint32Array(a.length), o = new Uint8Array(w * h), giro = f => { for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) f(i, (y / s | 0) * W + (x / s | 0)); };
  giro((i, j) => { a[j] += d[i]; n[j]++; }); giro((i, j) => { o[i] = a[j] / n[j] < 125 ? 255 - d[i] : d[i]; }); return { d: o, w, h };
}
/** Di quanti radianti sono inclinate le righe: è l'angolo in cui i punti scuri si allineano meglio. */
function inclinazione({ d, w, h }) {
  const q = Math.max(1, Math.round(w / 900)), P = []; for (let y = 0; y < h; y += q) for (let x = 0; x < w; x += q) if (d[y * w + x] < 140) P.push(x / q, y / q); if (P.length < 400) return 0;
  const salto = 2 * Math.ceil(P.length / 120000), L = Math.ceil((w + h) / q) * 2, voto = a => { const c = Math.cos(a), n = Math.sin(a), r = new Uint32Array(L); for (let i = 0; i < P.length; i += salto) r[(P[i + 1] * c - P[i] * n + L / 2) | 0]++; let v = 0; for (let i = 1; i < L; i++) v += (r[i] - r[i - 1]) ** 2; return v; };
  const G = Math.PI / 180, cerca = (da, a, passo) => { let m = 0, b = voto(0) * 1.02; for (let g = da; g <= a + 1e-9; g += passo) { const v = voto(g * G); if (v > b) { b = v; m = g; } } return m; };
  const m = cerca(-10, 10, .5); const f = m ? cerca(m - .5, m + .5, .1) || m : cerca(-.5, .5, .1); return Math.abs(f) < .2 ? 0 : f * G;
}
function raddrizza({ d, w, h }, a) {
  if (!a) return { d, w, h }; const c = Math.cos(a), n = Math.sin(a), W = Math.ceil(w * c + h * Math.abs(n)), H = Math.ceil(h * c + w * Math.abs(n)), o = new Uint8Array(W * H).fill(255);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const X = x - W / 2, Y = y - H / 2, u = w / 2 + X * c - Y * n, v = h / 2 + X * n + Y * c, p = u | 0, q = v | 0; if (u < 0 || v < 0 || p >= w - 1 || q >= h - 1) continue;
    const j = q * w + p, fx = u - p, fy = v - q; o[i] = (d[j] * (1 - fx) + d[j + 1] * fx) * (1 - fy) + (d[j + w] * (1 - fx) + d[j + w + 1] * fx) * fy; }
  return { d: o, w: W, h: H };
}
/** Una lettura: parole nell'ordine di Tesseract, con le lettere e le loro posizioni in pixel. */
function leggi({ d, w, h }, dpi, modo) {
  const testa = new TextEncoder().encode(`P5\n${w} ${h}\n255\n`), f = new Uint8Array(testa.length + d.length); f.set(testa); f.set(d, testa.length); motore.FS.writeFile('/input', f);
  api.SetPageSegMode(modo); if (api.SetImageFile(1, 0)) throw new Error('immagine'); api.SetSourceResolution(dpi); motore.FS.unlink('/input'); const parole = []; if (api.Recognize(null)) return parole;
  const it = api.GetIterator(); if (!motore.getPointer(it)) return parole; it.Begin();
  do {
    if (it.Empty(3)) continue; const b = it.getBoundingBox(3), l = it.getBaseline(3), r = it.getRowAttributes(), ch = [], conf = it.Confidence(3);
    do { const t = it.GetUTF8Text(4), s = it.getBoundingBox(4); if (t) ch.push([t, s.x0, s.x1, s.y0]); } while (!it.IsAtFinalElement(3, 4) && it.Next(4));
    if (ch.length) parole.push({ ch, conf, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, base: l.has_baseline ? (l.y0 + l.y1) / 2 : b.y1, riga: r.row_height });
  } while (it.Next(3));
  motore.destroy(it); return parole;
}
/** Fiducia media, pesata sulle lettere: bassa se la pagina è girata o illeggibile. Tesseract legge anche le righe verticali: lì il voto è zero, così vince il verso giusto. */
const fiducia = p => { let n = 0, s = 0; for (const x of p) { n += x.ch.length; if (x.ch.length < 3 || x.x1 - x.x0 > x.y1 - x.y0) s += x.conf * x.ch.length; } return { n, media: n ? s / n : 0, voto: s }; };
self.onmessage = async ({ data: { lingua, foglio, dpi, angolo } }) => {
  try {
    await prepara(lingua); postMessage({ pronto: true });
    const prova = a => { const g = gira(foglio, a), c = schiarisci(g, dpi), t = inclinazione(c), p = leggi(raddrizza(c, t), dpi, 3); return { angolo: a, inclinata: t, w: g.w, h: g.h, parole: p, ...fiducia(p) }; };
    let m = prova(angolo || 0);
    if (!angolo && (m.media < 70 || m.n < 8)) for (const a of [90, 270, 180]) { const x = prova(a); if (x.media > 75 && x.n >= 20 && x.voto > m.voto) { m = x; break; } }   // si gira solo se si legge chiaramente meglio
    // Seconda lettura, in cerca di testo sparso e di scritte chiare su fondo scuro: aggiunge le parole saltate in tabelle e riquadri e sostituisce quelle lette peggio o troppo alte per essere parole.
    const sopra = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > .3 * Math.min(a.x1 - a.x0, b.x1 - b.x0) && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > .3 * Math.min(a.y1 - a.y0, b.y1 - b.y0);
    for (const x of leggi(raddrizza(schiarisci(inverti(gira(foglio, m.angolo), dpi), dpi), m.inclinata), dpi, 11)) { if (x.conf < 30) continue; const y = m.parole.filter(y => sopra(x, y));
      if (y.length && !(x.conf > 60 && y.every(z => z.y1 - z.y0 > 2.5 * (x.y1 - x.y0) || (z.conf < x.conf - 15 && z.x0 > x.x0 - x.riga && z.x1 < x.x1 + x.riga)))) continue; m.parole = m.parole.filter(z => !y.includes(z)); m.parole.push(x); }
    postMessage({ fatto: m });
  } catch (x) { postMessage({ errore: x.message }); }
};
