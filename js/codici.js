// QR e codici a barre: trova dove sono sulla pagina, guardando solo la forma. Non li legge: per coprirli basta la posizione.
// Lavora su un'immagine in grigi { d, w, h, k }, k = pixel per punto. Restituisce riquadri in punti, con barre = true per i codici a barre.

/** 1 = scuro. Soglia locale, così regge ombre e fogli grigi; ciò che è molto scuro lo è sempre. */
function binaria({ d, w, h, k }) {
  const W = w + 1, S = new Uint32Array(W * (h + 1)), b = new Uint8Array(w * h), r = Math.round(10 * k);
  for (let y = 0; y < h; y++) for (let x = 0, t = 0; x < w; x++) { t += d[y * w + x]; S[(y + 1) * W + x + 1] = S[y * W + x + 1] + t; }
  for (let y = 0; y < h; y++) { const a = Math.max(0, y - r), z = Math.min(h, y + r);
    for (let x = 0; x < w; x++) { const l = Math.max(0, x - r), m = Math.min(w, x + r), v = d[y * w + x]; b[y * w + x] = v < 90 || v * (z - a) * (m - l) < .8 * (S[z * W + m] - S[a * W + m] - S[z * W + l] + S[a * W + l]) ? 1 : 0; } }
  return { b, w, h };
}
const gira = ({ b, w, h }) => { const o = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = b[y * w + x]; return { b: o, w: h, h: w }; };
const quanto = (a, q) => a[Math.min(a.length - 1, a.length * q | 0)], ordina = a => [...a].sort((x, y) => x - y);
/** Scuri e cambi tra chiaro e scuro lungo un segmento. */
function lungo({ b, w, h }, x0, y0, x1, y1) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))); let s = 0, c = 0, p = -1;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), v = x < 0 || y < 0 || x >= w || y >= h ? 0 : b[y * w + x]; s += v; if (p >= 0 && v !== p) c++; p = v; }
  return { scuri: s / (n + 1), cambi: c };
}

/* ---- QR: i tre quadrati agli angoli, con strisce in proporzione 1:1:3:1:1 ---- */
function occhi({ b, w, h }) {
  const o = [], giusti = r => { const m = (r[0] + r[1] + r[2] + r[3] + r[4]) / 7; return m >= 1.2 && Math.abs(r[2] - 3 * m) < 1.3 * m && [0, 1, 3, 4].every(i => Math.abs(r[i] - m) < .75 * m) ? m : 0; };
  const croce = (x, y, dx, dy, m) => {  // stesse proporzioni anche passando dal centro in un'altra direzione
    const v = (t) => { const X = Math.round(x + dx * t), Y = Math.round(y + dy * t); return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : b[Y * w + X]; }, max = m * 6, parte = s => { const r = [0, 0, 0]; let t = s > 0 ? 0 : -1; for (const [i, c] of [[0, 1], [1, 0], [2, 1]]) while (r[i] < max && v(t) === c) { r[i]++; t += s; } return r; };
    const a = parte(-1), z = parte(1), g = giusti([a[2], a[1], a[0] + z[0], z[1], z[2]]); return g && { m: g, sposta: (z[0] - a[0]) / 2 };
  };
  for (let y = 0; y < h; y++) { let r = [0, 0, 0, 0, 0], p = 0, n = 0;
    for (let x = 0; x <= w; x++) { const v = x < w ? b[y * w + x] : 0; if (v === p && x < w) { n++; continue; }
      r = [r[1], r[2], r[3], r[4], n];
      if (p === 1) { const m = giusti(r); if (m) { let X = x - r[4] - r[3] - r[2] / 2; const c = croce(X, y, 0, 1, m);
        if (c && c.m < m * 1.6 && m < c.m * 1.6) { const Y = y + c.sposta, e = croce(X, Y, 1, 0, m); if (e) { X += e.sposta; const q = o.find(q => Math.hypot(q.x - X, q.y - Y) < 2 * m); if (q) { q.x += (X - q.x) / ++q.n; q.y += (Y - q.y) / q.n; q.m += ((m + c.m) / 2 - q.m) / q.n; } else o.push({ x: X, y: Y, m: (m + c.m) / 2, n: 1 }); } } } }
      p = v; n = 1; } }
  // Tutto intorno al centro: prima scuro, poi un anello chiaro. Esclude incroci di righe e disegni.
  const giro = (q, raggio, v) => { let n = 0; for (let i = 0; i < 16; i++) { const X = Math.round(q.x + Math.cos(i * Math.PI / 8) * raggio * q.m), Y = Math.round(q.y + Math.sin(i * Math.PI / 8) * raggio * q.m); if (X >= 0 && Y >= 0 && X < w && Y < h && b[Y * w + X] === v) n++; } return n; };
  return o.filter(q => q.n >= 2 && giro(q, .9, 1) >= 15 && giro(q, 2.25, 0) >= 13).sort((a, b) => b.n - a.n).slice(0, 60);
}
function qr(B) {
  const o = occhi(B), t = [];
  for (const a of o) for (const b of o) for (const c of o) {  // a = angolo retto
    if (b === a || c === a || b === c || o.indexOf(b) > o.indexOf(c)) continue; const m = (a.m + b.m + c.m) / 3; if (Math.max(a.m, b.m, c.m) > 1.6 * Math.min(a.m, b.m, c.m)) continue;
    const u = [b.x - a.x, b.y - a.y], v = [c.x - a.x, c.y - a.y], U = Math.hypot(...u), V = Math.hypot(...v); if (U < 9 * m || U > 190 * m || Math.abs(U - V) > .2 * U || Math.abs(u[0] * v[0] + u[1] * v[1]) > .25 * U * V) continue;
    t.push({ a, b, c, u, v, m, l: U + V });
  }
  const usati = new Set, r = [];
  for (const { a, b, c, u, v, m, l } of t.sort((x, y) => x.l - y.l)) {
    if ([a, b, c].some(q => usati.has(q))) continue;
    // Tra i tre quadrati ci deve essere la trama di un codice: tre loghi rotondi vicini non bastano.
    const p = (i, j) => [a.x + u[0] * i + v[0] * j, a.y + u[1] * i + v[1] * j], linee = [.35, .5, .65].flatMap(i => [lungo(B, ...p(i, 0), ...p(i, 1)), lungo(B, ...p(0, i), ...p(1, i))]); if (linee.filter(x => x.cambi >= 3 && x.scuri > .15 && x.scuri < .85).length < 5) continue;
    [a, b, c].forEach(q => usati.add(q)); const s = 5 * m / (l / 2), q = [p(-s, -s), p(1 + s, -s), p(-s, 1 + s), p(1 + s, 1 + s)], X = q.map(z => z[0]), Y = q.map(z => z[1]);
    r.push({ x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) });
  }
  return r;
}

/* ---- Codici a barre: molte barre di larghezza diversa che restano uguali per tutta l'altezza ---- */
function barre({ b, w, h }, k) {
  const r = [], passo = Math.max(1, Math.round(1.5 * k)), alto = Math.round(9 * k), largo = 9 * k;
  for (let y = passo; y < h - 1; y += passo) {
    const seg = []; let da = -1, fine = 0;
    for (let x = 0; x < w; x++) if (b[y * w + x]) { if (da < 0) da = x; else if (x - fine > largo) { seg.push([da, fine]); da = x; } fine = x + 1; } if (da >= 0) seg.push([da, fine]);
    for (const [x0, x1] of seg) {
      if (x1 - x0 < 15 * k || r.some(q => y >= q.y0 && y <= q.y1 && x0 >= q.x0 - 2 * k && x1 <= q.x1 + 2 * k)) continue;
      const nere = [], bianche = []; for (let x = x0, n = 0; x < x1; x++) { n++; if (x === x1 - 1 || b[y * w + x + 1] !== b[y * w + x]) { (b[y * w + x] ? nere : bianche).push(n); n = 0; } }
      if (nere.length < 15) continue; const N = ordina(nere), V = ordina(bianche), scuri = nere.reduce((a, c) => a + c, 0) / (x1 - x0);
      if (scuri < .28 || scuri > .75 || quanto(N, .9) > 9 * k || quanto(N, .9) < 1.65 * quanto(N, .1) || quanto(V, .9) < 1.65 * quanto(V, .1) || quanto(N, .9) - quanto(N, .1) < 1.5 || quanto(V, .9) - quanto(V, .1) < 1.5) continue;
      const caso = scuri * scuri + (1 - scuri) * (1 - scuri);   // uguaglianza che verrebbe comunque: in una tabella è quasi tutto bianco
      // Quanto somiglia la riga a distanza dy, spostata di s: le lettere cambiano, le barre no. Prova anche inclinazioni fino a 15 gradi.
      const uguale = (dy, s, salto = 1) => { const Y = y + dy; if (Y < 0 || Y >= h) return 0; let n = 0, t = 0; s = Math.round(s); for (let x = x0; x < x1; x += salto) { const X = x + s; if (X >= 0 && X < w && b[Y * w + X] === b[y * w + x]) n++; t++; } return (n / t - caso) / (1 - caso); };
      let m = 0, piega = 0; for (let s = -.27; s <= .271; s += .5 / alto) { const v = (uguale(alto, s * alto, 3) + uguale(alto / 2 | 0, s * (alto / 2 | 0), 3)) / 2; if (v > m) { m = v; piega = s; } } if (m < .65) continue;
      m = (uguale(alto, piega * alto) + uguale(alto / 2 | 0, piega * (alto / 2 | 0))) / 2; if (m < .74) continue;   // la ricerca guarda un pixel su tre: qui si ricontrolla tutto
      // Segue le barre fino in fondo, un pixel alla volta: un pezzo rimasto fuori basterebbe a leggere il codice.
      const fin = v => { let u = 0, vuote = 0, storto = 0; for (let i = v; Math.abs(i) < h; i += v) { let n = -1, z = 0; for (const e of [0, -1, 1]) { const g = uguale(i, piega * i + storto + e); if (g > n + (e ? .02 : 0)) { n = g; z = e; } } if (n > .4) { u = i; vuote = 0; storto += z * .5; } else if (++vuote > 3 * k) break; } return [u, piega * u + storto]; }, [u0, sa] = fin(-1), [u1, sb] = fin(1);
      if (u1 - u0 < 8 * k) continue;
      // Il numero stampato attaccato alle barre è lo stesso dato, e in una scansione può non essere stato letto: si copre tutto l'inchiostro fino alla prima riga vuota.
      const xm = (x0 + x1) / 2, ai = Math.round(14 * k); let sx = 0, dx = 0;
      const riga = i => { let n = 0, l = 0, m = 0; const s = piega * i; for (let x = x0 - ai; x < x1 + ai; x++) { const X = Math.round(x + s), Y = Math.round(y + i - piega * (x - xm)); if (X < 0 || Y < 0 || X >= w || Y >= h || !b[Y * w + X]) continue; if (x < x0) l = Math.max(l, x0 - x); else if (x >= x1) m = Math.max(m, x - x1 + 1); else n++; } return { n, l, m }; };
      const scritta = (u, v) => { let z = u, vuote = 0, l = 0, m = 0; for (let i = u + v; Math.abs(i - u) < 18 * k; i += v) { const g = riga(i); if (g.n > (x1 - x0) * .008) { z = i; vuote = 0; l = Math.max(l, g.l); m = Math.max(m, g.m); } else if (++vuote > (z === u ? 3 : .7) * k) { sx = Math.max(sx, l); dx = Math.max(dx, m); return z; } } return u; };
      const su = scritta(u0, -1), giu = scritta(u1, 1);
      const X = [x0 + sa, x0 + sb, x1 + sa, x1 + sb], orlo = Math.abs(piega) * (x1 - x0) + 3 * k; r.push({ x0: Math.min(...X) - sx, x1: Math.max(...X) + dx, y0: y + su - orlo, y1: y + giu + 1 + orlo, barre: true });   // se è storto, gli angoli sporgono
    }
  }
  return r;
}

/* ---- Data Matrix, Aztec, PDF417: un blocco compatto, fitto in ogni riga e in ogni colonna ---- */
function trame(B, f) {
  const { b, w, h } = B, { k } = f, r = [];
  for (const lato of [1.2, 2.4, 4.8]) {
    const c = Math.max(2, Math.round(lato * k)), W = Math.ceil(w / c), H = Math.ceil(h / c), g = new Uint8Array(W * H); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y * w + x]) g[(y / c | 0) * W + (x / c | 0)] = 1;
    for (let i = 0; i < g.length; i++) { if (g[i] !== 1) continue; const pila = [i]; g[i] = 2; let x0 = W, x1 = 0, y0 = H, y1 = 0;
      while (pila.length) { const j = pila.pop(), x = j % W, y = j / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (let Y = Math.max(0, y - 1); Y <= Math.min(H - 1, y + 1); Y++) for (let X = Math.max(0, x - 1); X <= Math.min(W - 1, x + 1); X++) if (g[Y * W + X] === 1) { g[Y * W + X] = 2; pila.push(Y * W + X); } }
      const q = { x0: x0 * c, x1: Math.min(w, (x1 + 1) * c), y0: y0 * c, y1: Math.min(h, (y1 + 1) * c) }, l = q.x1 - q.x0, a = q.y1 - q.y0; if (Math.min(l, a) < 14 * k || Math.max(l, a) > 320 * k || Math.max(l, a) > 6 * Math.min(l, a)) continue;
      const righe = [], colonne = []; for (let t = .12; t < .89; t += .02) { righe.push(lungo(B, q.x0, q.y0 + a * t, q.x1, q.y0 + a * t)); colonne.push(lungo(B, q.x0 + l * t, q.y0, q.x0 + l * t, q.y1)); }
      const fitte = v => { const n = ordina(v.map(x => x.cambi)); return quanto(n, .5) >= 8 && quanto(n, .1) >= 5; }, scure = v => { const n = ordina(v.map(x => x.scuri)); return quanto(n, .5) > .33 && quanto(n, .5) < .67 && quanto(n, .1) > .2 && quanto(n, .9) < .82; };
      const impilate = (u, v) => quanto(ordina(u.map(x => x.cambi)), .1) >= 36 && quanto(ordina(v.map(x => x.cambi)), .5) >= 5 && Math.min(l, a) > 18 * k;   // PDF417: file basse di barre
      if ((fitte(righe) && fitte(colonne) || impilate(righe, colonne) || impilate(colonne, righe)) && scure(righe) && scure(colonne) && moduli(B, q) && netto(f, q)) r.push(q); }
  }
  return r;
}
/** Vero se i tratti hanno poche larghezze possibili, multiple di un modulo: in una foto o in un disegno sono tutte diverse. */
function moduli({ b, w }, q) {
  const n = []; for (let y = q.y0 + 2 | 0; y < q.y1 - 2; y += 2) for (let x = q.x0 | 0, t = 0; x < q.x1; x++) { t++; if (b[y * w + x] !== b[y * w + x + 1]) { n.push(t); t = 0; } }
  const o = ordina(n), m = quanto(o, .3); return quanto(o, .97) <= m * 7 && quanto(o, .5) <= m * 2.4;
}

/** Vero se dentro ci sono solo due tinte ben distinte, come inchiostro e carta. */
function netto({ d, w }, q) {
  const v = []; for (let y = q.y0 | 0; y < q.y1; y += 2) for (let x = q.x0 | 0; x < q.x1; x += 2) v.push(d[y * w + x]);
  const o = ordina(v), a = quanto(o, .15), z = quanto(o, .85); return z - a > 90 && v.filter(x => x > a + (z - a) * .3 && x < z - (z - a) * .3).length < v.length * .33;
}

/** Il numero stampato accanto alle barre è lo stesso dato: allarga il riquadro fino a comprenderlo. G = caratteri della pagina. */
export function conNumero(q, G) {
  if (!q.barre) return q; const alto = q.y1 - q.y0 > q.x1 - q.x0, [a, z, s, t] = alto ? ['y0', 'y1', 'x0', 'x1'] : ['x0', 'x1', 'y0', 'y1'], file = [];   // a-z lungo le barre, s-t di lato
  for (const g of G) { if (!g.ink || !g.u.trim()) continue; const c = (g[a] + g[z]) / 2, m = (g[s] + g[t]) / 2; if (c < q[a] - 14 || c > q[z] + 14 || g[s] > q[t] + 6 || g[t] < q[s] - 6) continue;
    const r = file.find(r => Math.abs(r.m - m) < g.h * .4); if (r) r.g.push(g); else file.push({ m, g: [g] }); }
  const o = { ...q };
  for (const { g } of file) { const u = g.sort((x, y) => x[a] - y[a]).map(x => x.u).join(''), cifre = (u.match(/\d/g) || []).length; if (cifre < 3 || cifre < u.length / 2 || /\d[.,]\d\d(?!\d)/.test(u)) continue;
    for (const x of g) { o.x0 = Math.min(o.x0, x.x0 - 1); o.x1 = Math.max(o.x1, x.x1 + 1); o.y0 = Math.min(o.y0, x.y0 - 1); o.y1 = Math.max(o.y1, x.y1 + 1); } }
  return o;
}

/** Tutti i codici della pagina, uniti se si sovrappongono. */
export function trova(f) {
  const k = f.k, B = binaria(f), T = gira(B), N = { ...B, b: new Uint8Array(B.b.length) }; for (let i = 0; i < N.b.length; i++) N.b[i] = 1 - B.b[i];
  const o = [], r = [...qr(B), ...qr(N), ...barre(B, k), ...barre(T, k).map(q => ({ x0: q.y0, x1: q.y1, y0: q.x0, y1: q.x1, barre: true })), ...trame(B, f)];
  for (let q of r) { for (let i; (i = o.findIndex(z => Math.min(z.x1, q.x1) > Math.max(z.x0, q.x0) && Math.min(z.y1, q.y1) > Math.max(z.y0, q.y0))) >= 0;) { const z = o.splice(i, 1)[0]; q = { x0: Math.min(z.x0, q.x0), x1: Math.max(z.x1, q.x1), y0: Math.min(z.y0, q.y0), y1: Math.max(z.y1, q.y1), barre: z.barre && q.barre }; } o.push(q); }
  return o.map(q => ({ x0: Math.max(0, q.x0 / k - 1.5), x1: Math.min(f.w / k, q.x1 / k + 1.5), y0: Math.max(0, q.y0 / k - 1.5), y1: Math.min(f.h / k, q.y1 / k + 1.5), barre: !!q.barre }));
}
