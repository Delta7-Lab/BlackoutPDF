import {getLib, open, paint} from './libreria.js';
import {glyphs, streams} from './testo.js';
import {CATS, find, rects, covered, trovaPersone, fold, alnum, wordRe, propria} from './ricerca.js';
import {build} from './nuovo-pdf.js';
import {t as tr, lingua, traduci, cambia} from './lingua.js';
import {avvia} from './titolo.js';

const $ = i => document.getElementById(i), nuovo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let docs = [], pages = [], occupato = false, pronti = [], attesa;
const off = new Set, skip = new Set, tolte = new Map;   // categorie spente, voci tolte a mano, loro etichetta
const parole = () => [...new Set($('parole').value.split('\n').map(s => s.trim()).filter(Boolean))];
const stato = (t, ms) => { $('stato').textContent = t; clearTimeout(stato.t); if (ms) stato.t = setTimeout(() => $('stato').textContent = '', ms); };

/* ---- Elenco delle categorie ---- */
const righe = {};
for (const [id] of CATS) {
  const l = nuovo('label', 'riga'), c = nuovo('input'), o = nuovo('output', '', '0'), v = nuovo('div', 'voci');
  c.type = 'checkbox'; c.checked = true; c.onchange = () => { c.checked ? off.delete(id) : off.add(id); aggiorna(); };
  const nome = nuovo('span'); nome.dataset.t = id; l.append(c, nome, o); l.onpointerenter = () => mostra(b => b.cats?.has(id)); l.onpointerleave = () => mostra(() => false);
  $('categorie').append(l, v); righe[id] = { l, o, v };
}
const mostra = f => { for (const p of pages) p.box.forEach(b => b.el?.classList.toggle('mostra', !!f(b))); };

/* ---- Calcolo dei riquadri ---- */
// p.off: lettera scoperta a mano -> parole già scritte in quel momento. Una parola scritta dopo vince e la ricopre.
const scritte = () => new Set(parole().map(alnum));
function scopriLettere(p, ids) { const s = scritte(); for (const i of ids) { p.off.set(i, new Set(s)); p.on.delete(i); } }
function ricoperte(p) {
  const r = new Set, ora = scritte(); if (!p.off.size) return r;
  for (const s of p.off.values()) for (const k of s) if (!ora.has(k)) s.delete(k);   // tolta dall'elenco: se la riscrivi conta come nuova
  for (const w of parole()) { const k = alnum(w), re = wordRe(w); if (re) for (const { f, m } of p.st) for (const x of f.matchAll(re))
    for (let j = x.index; j < x.index + x[0].length; j++) if (p.off.has(m[j]) && !p.off.get(m[j]).has(k)) r.add(m[j]); }
  return r;
}
function aggiorna() {
  const tot = {}, voci = {};
  for (const p of pages) {
    const r = find(p, parole(), off, skip), riprese = ricoperte(p);
    for (const k in r.cnt) tot[k] = (tot[k] || 0) + r.cnt[k];
    for (const k in r.voci) for (const [a, b] of r.voci[k]) (voci[k] ??= new Map).set(a, b);
    for (const i of p.on) r.hit.set(i, 'word');
    p.box = [...rects(p, [...r.hit.keys()].filter(i => !p.off.has(i) || riprese.has(i))), ...p.man];
    for (const b of p.box) if (b.ids) b.cats = new Set(b.ids.map(i => r.hit.get(i)));
    disegna(p);
  }
  for (const [id] of CATS) {
    const { l, o, v } = righe[id]; o.textContent = tot[id] || 0; l.classList.toggle('zero', !tot[id]); v.textContent = '';
    if (id !== 'nomi' && id !== 'banche') continue;
    const tutte = new Map(voci[id] || []); for (const [k, t] of tolte) if (t.id === id) tutte.set(k, t.testo);
    if (!off.has(id)) for (const [k, t] of tutte) { const b = nuovo('button', '', t), via = skip.has(k); b.setAttribute('aria-pressed', !via); b.title = tr(via ? 'ricopri' : 'scopri');
      b.onclick = () => { if (via) { skip.delete(k); tolte.delete(k); } else { skip.add(k); tolte.set(k, { id, testo: t }); } aggiorna(); }; v.append(b); }
  }
  $('visto').checked = false; $('salva').disabled = true; $('esito').textContent = ''; $('condividi').hidden = true; pronti = [];
  avvisi();
}
const STOP = new Set('viale piazza corso largo strada vicolo piazzale della delle dello degli dalla'.split(' '));
function avvisi() {  // "Mario Rossi" nascosto, ma "Rossi" compare ancora da solo
  const resta = new Set;
  for (const w of parole()) { const ks = w.split(/\s+/); if (ks.length > 1) for (const k of ks) { const a = alnum(k); if (a.length < 4 || /^\d+$/.test(a) || STOP.has(a)) continue;
    if (pages.some(p => [...p.st[0].f.matchAll(wordRe(k))].some(m => { const g = p.st[0].m[m.index]; return g >= 0 && !covered(p, p.G[g]); }))) resta.add(k); } }
  $('avvisi').textContent = '';
  for (const k of resta) { const d = nuovo('div', 'avviso', tr('resta', k)), b = nuovo('button', '', tr('copri')); b.onclick = () => { $('parole').value = $('parole').value.trimEnd() + '\n' + k; aggiorna(); }; d.append(b); $('avvisi').append(d); }
}
const posto = (e, p, b) => Object.assign(e.style, { left: b.x0 / p.W * 100 + '%', top: b.y0 / p.H * 100 + '%', width: (b.x1 - b.x0) / p.W * 100 + '%', height: (b.y1 - b.y0) / p.H * 100 + '%' });
let toccata = -1e4;  // sui telefoni il clic che segue il tocco cadrebbe sul riquadro appena creato
function disegna(p) {
  p.el.querySelectorAll('.bx').forEach(e => e.remove());
  for (const b of p.box) { const e = b.el = nuovo('button', 'bx'); e.title = tr('togli'); e.setAttribute('aria-label', tr('togli')); posto(e, p, b);
    e.onclick = () => { if (performance.now() - toccata < 500) return; if (b.ids) scopriLettere(p, b.ids); else p.man = p.man.filter(x => x !== b); aggiorna(); }; p.el.append(e); }
}

/* ---- Mouse e tocco sulla pagina ---- */
function collega(p) {
  let s = null, d = null, togli = false;
  const qui = e => { const r = p.el.getBoundingClientRect(), c = (v, m) => Math.max(0, Math.min(m, v)); return [c((e.clientX - r.left) / r.width * p.W, p.W), c((e.clientY - r.top) / r.height * p.H, p.H)]; };
  const area = (a, b) => ({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) });
  const fine = () => { s = null; d?.remove(); d = null; p.box.forEach(b => b.el?.classList.remove('via')); };
  // Tasto destro (o Ctrl+clic su Mac): scopre ciò che sta nel riquadro. Del testo scopre solo le lettere al suo interno.
  const dentro = (b, i) => { const g = p.G[i], x = (g.x0 + g.x1) / 2, y = (g.y0 + g.y1) / 2; return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; };
  const tocca = (r, b) => b.ids ? b.ids.some(i => dentro(r, i)) : r.x0 < b.x1 && r.x1 > b.x0 && r.y0 < b.y1 && r.y1 > b.y0;
  const scopri = r => { for (const b of p.box) if (b.ids) scopriLettere(p, b.ids.filter(i => dentro(r, i))); p.man = p.man.filter(b => !tocca(r, b)); aggiorna(); };
  p.el.oncontextmenu = e => e.preventDefault();
  p.el.onpointerdown = e => { const matita = document.body.classList.contains('disegna'); togli = e.button === 2 || (e.button === 0 && e.ctrlKey);
    if (occupato || s || (e.button && !togli) || !e.isPrimary || (e.target.classList.contains('bx') && !matita && !togli)) return; s = qui(e);
    if (e.pointerType !== 'touch' || matita) { p.el.setPointerCapture(e.pointerId); d = nuovo('div', togli ? 'dr togli' : 'dr'); p.el.append(d); } };
  p.el.onpointermove = e => { if (!s || !d) return; const r = area(s, qui(e)); posto(d, p, r); if (togli) p.box.forEach(b => b.el?.classList.toggle('via', tocca(r, b))); };
  p.el.onpointercancel = fine;
  p.el.onpointerup = e => {
    if (!s) return; const a = s, b = area(s, qui(e)), disegno = !!d, via = togli; fine();
    if (via) { const grande = b.x1 - b.x0 > 4 && b.y1 - b.y0 > 4; if (grande) scopri(b); else p.box.find(x => a[0] >= x.x0 && a[0] <= x.x1 && a[1] >= x.y0 && a[1] <= x.y1)?.el.onclick(); return; }
    if (b.x1 - b.x0 > 4 && b.y1 - b.y0 > 4) { if (disegno) { if (e.pointerType === 'touch') toccata = performance.now(); p.man.push(b); aggiorna(); } return; }
    const i = p.G.findIndex(g => g.u.trim() && a[0] >= g.x0 && a[0] <= g.x1 && a[1] >= g.y0 && a[1] <= g.y1); if (i < 0) return;
    const { s: t, m } = p.st[0], k = m.indexOf(i); let x = k, z = k; while (x > 0 && /\S/.test(t[x - 1])) x--; while (z < t.length - 1 && /\S/.test(t[z + 1])) z++;
    for (let j = x; j <= z; j++) if (m[j] >= 0) { p.off.delete(m[j]); p.on.add(m[j]); }
    if (e.pointerType === 'touch') toccata = performance.now();
    aggiorna();
  };
}
// Disegna solo le pagine vicine allo schermo e libera le altre: serve ai telefoni con poca memoria.
const vicine = new IntersectionObserver(es => { for (const e of es) { const p = pages.find(p => p.el === e.target); if (!p) continue; p.vicina = e.isIntersecting;
  if (p.vicina && !p.tela) { p.tela = true; paint(p.page, Math.min(2, (matchMedia('(max-width:860px)').matches ? 1100 : 1700) / p.W)).then(c => { if (p.vicina) p.el.prepend(c); else { c.width = 0; p.tela = false; } }).catch(() => { p.tela = false; }); }
  else if (!p.vicina && p.tela) { const c = p.el.querySelector('canvas'); if (c) { c.remove(); c.width = 0; p.tela = false; } } } }, { rootMargin: '1200px' });

/* ---- Nome del file: resta solo sullo schermo, non entra mai nel PDF creato ---- */
function nomeFile(n) {  // accorcia al centro, così si leggono inizio e fine
  const e = nuovo('span', 'nomefile'), k = n.length > 24 ? n.length - 12 : n.length; e.title = n; e.append(nuovo('span', '', n.slice(0, k)), nuovo('span', '', n.slice(k))); return e;
}
function elenca() {
  $('elenco').textContent = ''; $('elenco').classList.toggle('uno', docs.length === 1);
  docs.forEach((d, i) => { const li = nuovo('li'), b = d.voce = nuovo('button'); b.append(nomeFile(d.nome)); li.append(b); $('elenco').append(li);
    b.onclick = () => { $('pannello').classList.remove('su'); $('apri').setAttribute('aria-expanded', false); pages.find(p => p.doc === i).el.scrollIntoView(); }; });
  corrente();
}
function corrente() {  // segna il file della pagina che stai guardando
  if (!pages.length) return; let p = pages[0]; for (const x of pages) if (x.el.getBoundingClientRect().top < innerHeight * .4) p = x;
  docs.forEach((d, i) => d.voce?.setAttribute('aria-current', i === p.doc));
}
addEventListener('scroll', corrente, { passive: true });

/* ---- Apertura dei file ---- */
async function carica(files) {
  files = [...files].filter(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)); if (!files.length) return stato(tr('solopdf'), 5000); if (occupato) return;
  occupato = true; vicine.disconnect(); docs.forEach(d => d.task.destroy()); docs = []; pages = []; skip.clear(); tolte.clear(); $('pagine').textContent = '';
  const male = []; let foto = 0;
  try {
    await getLib();
    for (const [n, f] of files.entries()) try {
      const D = await open(new Uint8Array(await f.arrayBuffer())), mie = [];
      for (let i = 1; i <= D.d.numPages; i++) {
        stato(tr('leggo', i, D.d.numPages, n + 1, files.length));
        const page = await D.d.getPage(i), vp = page.getViewport({ scale: 1 }), G = await glyphs(page), st = streams(G); st.forEach(s => s.f = fold(s.s)); if (G.length < 5) foto++;
        mie.push({ page, W: vp.width, H: vp.height, G, st, on: new Set, off: new Map, man: [], box: [], doc: docs.length, n: i });
      }
      const chi = trovaPersone(mie); D.nome = f.name; docs.push(D);
      for (const p of mie) { p.persone = chi; p.el = nuovo('div', 'pg'); p.el.style.aspectRatio = p.W + '/' + p.H;
        const h = nuovo('p', 'titoletto'); h.append(nomeFile(f.name), nuovo('span', '', tr('titolo', p.n, mie.length))); $('pagine').append(h, p.el); pages.push(p); collega(p); }
    } catch (x) { male.push(tr(x.name === 'PasswordException' ? 'chiuso' : 'rotto', f.name)); }
    if (pages.length) { $('inizio').hidden = true; $('lavoro').hidden = false; scrollTo(0, 0); elenca(); aggiorna(); pages.forEach(p => vicine.observe(p.el)); }
    if (foto) male.push(tr('foto', foto));
    stato(male.join(' '), 9000);
  } catch (x) { console.error(x); stato(tr('vecchio')); }
  if (!pages.length) { $('inizio').hidden = false; $('lavoro').hidden = true; }
  occupato = false; $('files').value = '';
}
document.querySelectorAll('.scegli').forEach(b => b.onclick = () => $('files').click());
$('files').onchange = e => carica(e.target.files);
$('esempio').onclick = async () => { try { const nome = lingua() === 'it' ? 'esempio.pdf' : 'example.pdf', r = await fetch(nome); if (!r.ok) throw 0; await carica([new File([await r.blob()], nome, { type: 'application/pdf' })]); } catch { stato(tr('noesempio'), 5000); } };
let trascina = 0; const conFile = e => e.dataTransfer?.types.includes('Files');
addEventListener('dragenter', e => { if (conFile(e)) { trascina++; $('rilascia').hidden = false; } }); addEventListener('dragleave', e => { if (conFile(e) && --trascina <= 0) { trascina = 0; $('rilascia').hidden = true; } });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); trascina = 0; $('rilascia').hidden = true; if (conFile(e)) carica(e.dataTransfer.files); });
$('parole').oninput = () => { $('visto').checked = false; $('salva').disabled = true; clearTimeout(attesa); attesa = setTimeout(() => { attesa = 0; aggiorna(); }, 250); };
$('apri').onclick = () => { $('apri').setAttribute('aria-expanded', $('pannello').classList.toggle('su')); $('pannello').scrollTop = 0; };
$('vai').onclick = () => { $('pannello').classList.add('su'); $('apri').setAttribute('aria-expanded', true); $('pannello').scrollTop = 1e5; };
$('disegna').onclick = () => { const s = document.body.classList.toggle('disegna'); $('disegna').setAttribute('aria-pressed', s); if (s) { $('pannello').classList.remove('su'); $('apri').setAttribute('aria-expanded', false); stato(tr('dito'), 5000); } };

/* ---- Esportazione ---- */
$('visto').onchange = () => $('salva').disabled = !$('visto').checked || !pages.length || occupato;
$('strato').onchange = () => { $('esito').textContent = ''; $('condividi').hidden = true; };
async function verifica(blob) {  // riapre il file creato e cerca di nuovo le parole e i nomi
  const D = await open(new Uint8Array(await blob.arrayBuffer())), re = a => [...new Set(a)].map(wordRe).filter(Boolean), cerca = re(parole()), chi = re(off.has('nomi') ? [] : pages.flatMap(p => p.persone).filter(x => !skip.has(alnum(x)))); let n = 0;
  for (let i = 1; i <= D.d.numPages; i++) for (const s of streams(await glyphs(await D.d.getPage(i)))) { const f = fold(s.s); for (const r of cerca) n += [...f.matchAll(r)].length; for (const r of chi) n += [...f.matchAll(r)].filter(m => propria(s.s, m.index, m.index + m[0].length)).length; }
  D.task.destroy(); return n;
}
const scarica = f => { const a = nuovo('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
$('salva').onclick = async () => {
  occupato = true; $('lavoro').inert = true; let testo, senza = 0; pronti = []; $('condividi').hidden = true;
  try {
    for (let i = 0; i < docs.length; i++) {
      const ps = pages.filter(p => p.doc === i), vuole = $('strato').checked, av = (a, b) => stato(tr('creo', a, b));
      let b = await build(ps, vuole, av); if (vuole && await verifica(b)) { senza++; b = await build(ps, false, av); }
      pronti.push(new File([b], tr('nomefile') + (docs.length > 1 ? '-' + (i + 1) : '') + '.pdf', { type: 'application/pdf' }));
    }
    const tocco = matchMedia('(hover:none)').matches && navigator.canShare?.({ files: pronti });
    if (tocco) $('condividi').hidden = false; else pronti.forEach(scarica);
    testo = tr('esito', pronti.length, tocco) + (senza ? tr('senza') : '');
  } catch (x) { console.error(x); testo = tr('errore'); }
  $('esito').textContent = testo; stato(''); occupato = false; $('lavoro').inert = false;
};
$('condividi').onclick = async () => { try { await navigator.share({ files: pronti }); } catch (x) { if (x.name !== 'AbortError') pronti.forEach(scarica); } };

/* ---- App installata e aggiornamenti ---- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
document.querySelector('.aggiorna').onclick = async () => { stato(tr('cerco')); try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch { } location.reload(); };
$('lingua').onclick = cambia;
traduci(); avvia(document.querySelector('.barra'), $('inizio'));
