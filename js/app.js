import {getLib, open, paint, grigi, vista} from './libreria.js';
import {glyphs, streams} from './testo.js';
import {CATS, find, rects, covered, trovaPersone, fold, alnum, wordRe, propria} from './ricerca.js';
import {build} from './nuovo-pdf.js';
import {t as tr, lingua, traduci, cambia} from './lingua.js';
import {avvia} from './titolo.js';
import {TIPI, IN_PIU, datiDi, accesa, riconosci, regole, regola, dopo} from './tipi.js';
import * as memoria from './memoria.js';
import {daLeggere, lettore} from './scansioni.js';
import {trova, conNumero} from './codici.js';

const $ = i => document.getElementById(i), nuovo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let docs = [], pages = [], occupato = false, pronti = [], attesa;
const skip = new Set, tolte = new Map;   // voci tolte a mano, loro etichetta
const parole = () => [...new Set($('parole').value.split('\n').map(s => s.trim()).filter(Boolean))];
const stato = (t, ms) => { $('stato').textContent = t; clearTimeout(stato.t); if (ms) stato.t = setTimeout(() => $('stato').textContent = '', ms); };

/* ---- Elenco delle categorie ---- */
const righe = {}, mosse = new Set;   // mosse: categorie toccate ora, restano in vista anche se vuote
const presenti = () => TIPI.filter(t => docs.some(d => d.tipo === t));
// Le categorie proprie di un tipo riguardano solo quel tipo, le altre tutti.
const conCategoria = id => presenti().filter(t => !IN_PIU.includes(id) || datiDi(t).some(d => d[0] === id) || memoria.mie(t).some(r => r.c === id));
const spente = t => new Set(memoria.TUTTE.filter(id => !memoria.attiva(t, id)));
const salvato = v => { if (!v) stato(tr('nonsalvo'), 6000); };
for (const id of memoria.TUTTE) {
  const l = nuovo('label', 'riga'), c = nuovo('input'), o = nuovo('output', '', '0'), v = nuovo('div', 'voci');
  c.type = 'checkbox'; c.checked = true; c.onchange = () => { mosse.add(id); salvato(conCategoria(id).map(t => memoria.scegli(t, id, c.checked)).every(Boolean)); aggiorna(); };
  const nome = nuovo('span'); nome.dataset.t = id; l.append(c, nome, o); l.onpointerenter = () => mostra(b => b.cats?.has(id)); l.onpointerleave = () => mostra(() => false);
  $('categorie').append(l, v); righe[id] = { l, o, v, c };
}
const mostra = f => { for (const p of pages) p.box.forEach(b => b.el?.classList.toggle('mostra', !!f(b))); };

/* ---- Calcolo dei riquadri ---- */
// p.off: lettera scoperta a mano -> parole già scritte in quel momento. Una parola scritta dopo vince e la ricopre.
const scritte = () => new Set(parole().map(alnum));
function scopriLettere(p, ids) { const s = scritte(); for (const i of ids) { p.off.set(i, new Set(s)); p.on.delete(i); } }
function ricoperte(p) {
  const r = new Set, ora = scritte(); if (!p.off.size) return r;
  for (const s of p.off.values()) for (const k of s) if (!ora.has(k)) s.delete(k);   // tolta dall'elenco: se la riscrivi conta come nuova
  for (const w of parole()) { const k = alnum(w), re = wordRe(w, !!p.scansione); if (re) for (const { f, m } of p.st) for (const x of f.matchAll(re))
    for (let j = x.index; j < x.index + x[0].length; j++) if (p.off.has(m[j]) && !p.off.get(m[j]).has(k)) r.add(m[j]); }
  return r;
}
function elencaVoci(id, v, trovate, spenta) {
  const tutte = new Map(trovate || []); for (const [k, t] of tolte) if (t.id === id) tutte.set(k, t.testo);
  if (!spenta) for (const [k, t] of tutte) { const via = skip.has(k), b = nuovo('button', '', t); b.setAttribute('aria-pressed', !via); b.title = tr(via ? 'ricopri' : 'scopri');
    b.onclick = () => { if (via) { skip.delete(k); tolte.delete(k); } else { skip.add(k); tolte.set(k, { id, testo: t }); } aggiorna(); }; v.append(b); }
}
function aggiorna() {
  const tot = {}, voci = {}, per = Object.fromEntries(presenti().map(t => [t, { off: spente(t), reg: regole(t, memoria.mie(t), c => memoria.attiva(t, c)) }]));
  for (const p of pages) {
    const { off, reg } = per[docs[p.doc].tipo], r = find(p, parole(), off, skip, reg), riprese = ricoperte(p);
    for (const k in r.cnt) tot[k] = (tot[k] || 0) + r.cnt[k];
    for (const k in r.voci) for (const [a, b] of r.voci[k]) (voci[k] ??= new Map).set(a, b);
    for (const i of p.on) r.hit.set(i, 'word');
    const codici = off.has('qr') ? [] : p.codici.filter(b => !b.via); if (codici.length) tot.qr = (tot.qr || 0) + codici.length;
    p.box = [...rects(p, [...r.hit.keys()].filter(i => !p.off.has(i) || riprese.has(i))), ...codici, ...p.man];
    for (const b of p.box) if (b.ids) b.cats = new Set(b.ids.map(i => r.hit.get(i)));
    disegna(p);
  }
  for (const id of memoria.TUTTE) {
    const { l, o, v, c } = righe[id], tt = conCategoria(id), si = tt.filter(t => memoria.attiva(t, id)), mie = tt.flatMap(t => memoria.mie(t).filter(r => r.c === id).map(r => ({ t, r })));
    l.hidden = !tt.length || (id === 'altri' && !mie.length); c.checked = si.length > 0; c.indeterminate = si.length > 0 && si.length < tt.length; o.textContent = tot[id] || 0; l.classList.toggle('zero', !tot[id]); v.textContent = '';
    if (id === 'nomi' || id === 'banche') elencaVoci(id, v, voci[id], !si.length);
    for (const e of new Set(mie.map(x => x.r.e))) { const b = nuovo('button', 'regola', tr('dopo', e)); b.title = tr('togliregola'); b.setAttribute('aria-label', tr('togliregola') + ': ' + e);
      b.onclick = () => { salvato(mie.filter(x => x.r.e === e).map(x => memoria.togli(x.t, x.r)).every(Boolean)); aggiorna(); }; v.append(b); }
  }
  // In vista solo ciò che è stato trovato, è spento o ha regole tue: il resto si apre con un tasto.
  let vuote = 0; for (const id of memoria.TUTTE) { const { l, v, c } = righe[id], x = !l.hidden && !tot[id] && c.checked && !c.indeterminate && !v.childElementCount && !mosse.has(id); l.classList.toggle('vuota', x); vuote += x; }
  const tutte = $('categorie').classList.contains('tutte'); $('vuote').hidden = !vuote; $('vuote').textContent = tutte ? tr('meno') : tr('vuote', vuote); $('vuote').setAttribute('aria-expanded', tutte);
  $('totale').textContent = tr('totale', pages.reduce((n, p) => n + p.box.length, 0));
  $('visto').checked = false; $('salva').disabled = true; $('esito').textContent = ''; $('condividi').hidden = true; pronti = [];
  if ($('ricorda').checked) salvato(memoria.ricorda($('parole').value));
  $('pertipo').textContent = tr('pertipo', presenti().map(nomeTipo).join(', ')); mostraSalvati(); avvisi();
}

$('vuote').onclick = () => { $('categorie').classList.toggle('tutte'); const v = $('visto').checked; aggiorna(); $('visto').checked = v; $('visto').onchange(); };

/* ---- Dati aggiunti da chi usa l'app e memoria del dispositivo ---- */
const nomeTipo = t => tr('t_' + t);
function scegliCategorie() { const s = $('dove'), era = s.value; s.textContent = ''; for (const id of memoria.TUTTE) if (id !== 'qr' && conCategoria(id).length) s.append(new Option(tr(id), id)); s.value = [...s.options].some(o => o.value === era) ? era : 'cod'; }
// Un'etichetta con dentro un dato non si salva: le regole devono restare senza dati veri.
const sembraDato = e => /\d{3}|@/.test(e) || CATS.some(([, rs]) => rs.some(r => typeof r === 'function' ? !r(e).next().done : e.search(new RegExp(r.source, r.flags)) >= 0)) || pages.some(p => p.persone.some(x => [...fold(e).matchAll(wordRe(x))].length || x.split(' ').some(y => y.length > 3 && alnum(y) === alnum(e))));
$('aggiungi').onsubmit = ev => {
  ev.preventDefault(); const e = $('etichetta').value.replace(/\s+/g, ' ').replace(/[\s:.]+$/, '').trim(), c = $('dove').value, dico = t => $('aggiunta').textContent = t;
  if (alnum(e).length < 2) return dico(tr('corta')); if (sembraDato(e)) return dico(tr('sembra'));
  const r = regola({ c, e }), trovati = new Set, tt = presenti();
  for (const p of pages) for (const st of p.st) for (const m of dopo(st, st === p.st[1] ? p.L : null, r)) { trovati.add(m[0]); for (let i = m.index; i < m.index + m[0].length; i++) p.off.delete(st.m[i]); }   // vince l'ultima azione
  if (!trovati.size) return dico(tr('niente', e));
  const bene = tt.map(t => memoria.aggiungi(t, c, e)).every(Boolean); $('etichetta').value = ''; aggiorna(); dico(tr('aggiunta', [...trovati].slice(0, 3))); salvato(bene);
};
function mostraSalvati() { const c = memoria.qualcosa(); document.querySelectorAll('.cancella').forEach(b => b.hidden = !c); }
document.querySelectorAll('.cancella').forEach(b => b.onclick = () => {
  if (!confirm(tr('sicuro'))) return; const bene = memoria.svuota(); $('ricorda').checked = false; $('parole').value = ''; $('aggiunta').textContent = '';
  if (pages.length) aggiorna(); else mostraSalvati(); stato(tr(bene ? 'cancellato' : 'nonsalvo'), 5000);
});
$('ricorda').onchange = () => { salvato(memoria.ricorda($('ricorda').checked ? $('parole').value : null)); mostraSalvati(); };
addEventListener('storage', e => { if (!memoria.nostra(e.key)) return; memoria.rileggi(); if (memoria.parole() === null) $('ricorda').checked = false; if (pages.length && !occupato) aggiorna(); else mostraSalvati(); });   // cambiato in un'altra scheda
if (memoria.riservato) { $('riga-ricorda').hidden = false; const p = memoria.parole(); if (p !== null) { $('ricorda').checked = true; $('parole').value = p; } }
mostraSalvati();

const STOP = new Set('viale piazza corso largo strada vicolo piazzale della delle dello degli dalla'.split(' '));
function avvisi() {  // "Mario Rossi" nascosto, ma "Rossi" compare ancora da solo
  const resta = new Set;
  for (const w of parole()) { const ks = w.split(/\s+/); if (ks.length > 1) for (const k of ks) { const a = alnum(k); if (a.length < 4 || /^\d+$/.test(a) || STOP.has(a)) continue;
    if (pages.some(p => [...p.st[0].f.matchAll(wordRe(k, !!p.scansione))].some(m => { const g = p.st[0].m[m.index]; return g >= 0 && !covered(p, p.G[g]); }))) resta.add(k); } }
  $('avvisi').textContent = '';
  for (const k of resta) { const d = nuovo('div', 'avviso', tr('resta', k)), b = nuovo('button', '', tr('copri')); b.onclick = () => { $('parole').value = $('parole').value.trimEnd() + '\n' + k; aggiorna(); }; d.append(b); $('avvisi').append(d); }
}
const posto = (e, p, b) => Object.assign(e.style, { left: b.x0 / p.W * 100 + '%', top: b.y0 / p.H * 100 + '%', width: (b.x1 - b.x0) / p.W * 100 + '%', height: (b.y1 - b.y0) / p.H * 100 + '%' });
let toccata = -1e4;  // sui telefoni il clic che segue il tocco cadrebbe sul riquadro appena creato
function togliRiquadro(p, b) { if (b.ids) scopriLettere(p, b.ids); else if (b.codice) b.via = true; else p.man = p.man.filter(x => x !== b); }
function disegna(p) {
  p.el.querySelectorAll('.bx').forEach(e => e.remove());
  for (const b of p.box) { const e = b.el = nuovo('button', b.codice ? 'bx codice' : 'bx'); e.title = tr('togli'); e.setAttribute('aria-label', tr('togli')); posto(e, p, b);
    e.onclick = () => { if (performance.now() - toccata < 500) return; togliRiquadro(p, b); aggiorna(); }; p.el.append(e); }
}

/* ---- Mouse e tocco sulla pagina ---- */
function collega(p) {
  let s = null, d = null, togli = false, gomma = false;
  const qui = e => { const r = p.el.getBoundingClientRect(), c = (v, m) => Math.max(0, Math.min(m, v)); return [c((e.clientX - r.left) / r.width * p.W, p.W), c((e.clientY - r.top) / r.height * p.H, p.H)]; };
  const area = (a, b) => ({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) });
  const fine = () => { s = null; d?.remove(); d = null; p.box.forEach(b => b.el?.classList.remove('via')); };
  // Tasto destro (o Ctrl+clic su Mac): scopre ciò che sta nel riquadro. Del testo scopre solo le lettere al suo interno.
  const dentro = (b, i) => { const g = p.G[i], x = (g.x0 + g.x1) / 2, y = (g.y0 + g.y1) / 2; return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; };
  const tocca = (r, b) => b.ids ? b.ids.some(i => dentro(r, i)) : r.x0 < b.x1 && r.x1 > b.x0 && r.y0 < b.y1 && r.y1 > b.y0;
  const scopri = r => { for (const b of p.box) if (b.ids) scopriLettere(p, b.ids.filter(i => dentro(r, i))); p.man = p.man.filter(b => !tocca(r, b)); p.codici.forEach(b => { if (tocca(r, b)) b.via = true; }); aggiorna(); };
  // Tasto «Togli»: il dito è poco preciso, quindi toglie per intero ogni riquadro sfiorato; un tocco prende il più vicino.
  const incrocia = (r, b) => r.x0 < b.x1 && r.x1 > b.x0 && r.y0 < b.y1 && r.y1 > b.y0;
  const cancella = r => { const k = p.W / p.el.clientWidth, lungo = Math.max(r.x1 - r.x0, r.y1 - r.y0) > 8 * k, lontano = b => Math.hypot(Math.max(b.x0 - r.x1, r.x0 - b.x1, 0), Math.max(b.y0 - r.y1, r.y0 - b.y1, 0));
    const via = lungo ? p.box.filter(b => incrocia(r, b)) : p.box.filter(b => lontano(b) < 10 * k).sort((a, b) => lontano(a) - lontano(b)).slice(0, 1);
    toccata = performance.now(); if (via.length) { via.forEach(b => togliRiquadro(p, b)); aggiorna(); } };
  p.el.oncontextmenu = e => e.preventDefault();
  p.el.onpointerdown = e => { const matita = document.body.classList.contains('disegna'); gomma = document.body.classList.contains('gomma') && !e.button; togli = gomma || e.button === 2 || (e.button === 0 && e.ctrlKey);
    if (occupato || s || (e.button && !togli) || !e.isPrimary || (e.target.classList.contains('bx') && !matita && !togli)) return; s = qui(e);
    if (e.pointerType !== 'touch' || matita || gomma) { p.el.setPointerCapture(e.pointerId); d = nuovo('div', togli ? 'dr togli' : 'dr'); p.el.append(d); } };
  p.el.onpointermove = e => { if (!s || !d) return; const r = area(s, qui(e)); posto(d, p, r); if (togli) p.box.forEach(b => b.el?.classList.toggle('via', (gomma ? incrocia : tocca)(r, b))); };
  p.el.onpointercancel = fine;
  p.el.onpointerup = e => {
    if (!s) return; const a = s, b = area(s, qui(e)), disegno = !!d, via = togli; fine();
    if (via && gomma) return cancella(b);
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
  if (p.vicina && !p.tela) { p.tela = true; paint(p.page, Math.min(2, (matchMedia('(max-width:860px)').matches ? 1100 : 1700) / p.W), p.giro).then(c => { if (p.vicina) p.el.prepend(c); else { c.width = 0; p.tela = false; } }).catch(() => { p.tela = false; }); }
  else if (!p.vicina && p.tela) { const c = p.el.querySelector('canvas'); if (c) { c.remove(); c.width = 0; p.tela = false; } } } }, { rootMargin: '1200px' });

/* ---- Nome del file: si riusa per il nuovo PDF senza i dati coperti; dentro il PDF non entra mai ---- */
function nomeNuovo(d, ps, usati) {
  const base = d.nome.replace(/\.pdf$/i, ''), s = base.replace(/_/g, ' ').replace(/(?<!\p{L})\p{Ll}/gu, c => c.toUpperCase().length === 1 ? c.toUpperCase() : c), st = { s, f: fold(s), m: [...s.split('').keys()] };   // stessa lunghezza, con le maiuscole che servono alla ricerca dei nomi
  const persone = [...new Set([...ps[0].persone, ...trovaPersone([{ st: [{ s: base.replace(/_/g, ' ') }] }])])], via = find({ st: [st], persone }, parole(), spente(d.tipo), skip).hit;
  const n = base.split('').map((c, i) => via.has(i) ? '\0' : c).join('').replace(/[\s_-]*\0[\0\s_-]*/g, x => x.match(/[\s_-]/)?.[0] || '').replace(/\(\s*\)|\[\s*\]/g, '').replace(/\s+(?=\.)/g, '').replace(/^[\s_.-]+|[\s_.-]+$/g, '') || tr('documento0');
  let x = `${n} - blacked out`; for (let i = 2; usati.has(x); i++) x = `${n} - blacked out ${i}`; usati.add(x); return x + '.pdf';
}
function nomeFile(n) {  // accorcia al centro, così si leggono inizio e fine
  const e = nuovo('span', 'nomefile'), k = n.length > 24 ? n.length - 12 : n.length; e.title = n; e.append(nuovo('span', '', n.slice(0, k)), nuovo('span', '', n.slice(k))); return e;
}
function elenca() {
  $('elenco').textContent = ''; $('elenco').classList.toggle('uno', docs.length === 1);
  docs.forEach((d, i) => { const li = nuovo('li'), b = d.voce = nuovo('button'); b.append(nomeFile(d.nome));
    const t = nuovo('label', 'tipo'), s = nuovo('select'); s.setAttribute('aria-label', tr('tipodi', d.nome)); for (const x of TIPI) s.append(new Option(nomeTipo(x), x)); s.value = d.tipo;
    s.onchange = () => { d.tipo = s.value; $('aggiunta').textContent = ''; scegliCategorie(); aggiorna(); avvisaSpente(); }; t.append(nuovo('span', '', tr('tipo')), s); li.append(b, t); $('elenco').append(li);
    b.onclick = () => { foglio(''); pages.find(p => p.doc === i).el.scrollIntoView(); }; });
  corrente(); scegliCategorie();
}
// Una scelta fatta tempo fa lascia dati scoperti: va detto quando si apre il file.
function avvisaSpente() { const n = memoria.TUTTE.filter(id => conCategoria(id).some(t => accesa(id) && !memoria.attiva(t, id))); const m = n.length ? tr('spente', n.map(id => tr(id)).join(', ')) : ''; if (m) stato(m, 9000); return m; }
function corrente() {  // segna il file della pagina che stai guardando
  if (!pages.length) return; let p = pages[0]; for (const x of pages) if (x.el.getBoundingClientRect().top < innerHeight * .4) p = x;
  docs.forEach((d, i) => d.voce?.setAttribute('aria-current', i === p.doc));
}
addEventListener('scroll', corrente, { passive: true });

/* ---- Apertura dei file ---- */
async function cercaCodici(page, giro, vp, G) {
  const f = await grigi(page, Math.min(200 / 72, Math.sqrt(5e6 / (vp.width * vp.height))), giro);
  return trova(f).map(q => ({ ...conNumero(q, G), codice: true, cats: new Set(['qr']) }));
}
async function carica(files) {
  files = [...files].filter(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)); if (!files.length) return stato(tr('solopdf'), 5000); if (occupato) return;
  occupato = true; $('visto').checked = false; $('salva').disabled = true; $('lavoro').inert = true; vicine.disconnect(); docs.forEach(d => d.task.destroy()); docs = []; pages = []; skip.clear(); tolte.clear(); mosse.clear(); $('pagine').textContent = ''; $('aggiunta').textContent = '';
  const male = []; let foto = 0, lette = 0, saltate = 0, perche = '', ocr = null, fase;
  $('ferma').onclick = () => { perche = 'fermata'; ocr?.chiudi(); };
  try {
    await getLib();
    for (const [n, f] of files.entries()) try {
      const D = await open(new Uint8Array(await f.arrayBuffer())), mie = [];
      for (let i = 1; i <= D.d.numPages; i++) {
        stato(tr('leggo', i, D.d.numPages, n + 1, files.length));
        const page = await D.d.getPage(i); let G = await glyphs(page), L = G, giro = 0, scansione = null, vp = vista(page, 1);
        if (daLeggere(G, vp.width, vp.height)) {
          let r; if (!perche) try {
            fase = () => stato(tr('leggoscan', i, D.d.numPages)); ocr ??= lettore(lingua(), pronto => pronto ? fase() : stato(tr('scarico'))); $('ferma').hidden = false; r = await ocr.leggi(page);
            if (r) { giro = r.giro; if (giro) { G = await glyphs(page, giro); vp = vista(page, 1, giro); } L = [...G]; const di = r.unisci(G, L); if (di.size) { scansione = di; lette++; } else if (G.length < 5) foto++; }
          } catch (x) { if (!perche) { console.warn(x.message); perche = 'nolettore'; } }
          if (r === undefined) saltate++;   // null invece è una pagina bianca: niente da coprire
        }
        const codici = await cercaCodici(page, giro, vp, G), st = streams(L); st.forEach(s => s.f = fold(s.s));
        mie.push({ page, giro, scansione, W: vp.width, H: vp.height, G, L, st, on: new Set, off: new Map, man: [], box: [], codici, doc: docs.length, n: i });
      }
      const chi = trovaPersone(mie); D.nome = f.name; D.tipo = riconosci(mie); docs.push(D);
      for (const p of mie) { p.persone = chi; p.el = nuovo('div', 'pg'); p.el.style.aspectRatio = p.W + '/' + p.H;
        const h = nuovo('p', 'titoletto'); h.append(nomeFile(f.name), nuovo('span', '', tr('titolo', p.n, mie.length) + (p.scansione ? ' · ' + tr('scansione') : ''))); $('pagine').append(h, p.el); pages.push(p); collega(p); }
    } catch (x) { male.push(tr(x.name === 'PasswordException' ? 'chiuso' : 'rotto', f.name)); }
    if (pages.length) { $('inizio').hidden = true; $('lavoro').hidden = false; scrollTo(0, 0); foglio(''); consiglia(); elenca(); aggiorna(); pages.forEach(p => vicine.observe(p.el)); }
    if (lette) male.push(tr('lette', lette)); if (saltate) male.push((perche === 'nolettore' ? tr(perche) + ' ' : '') + tr('saltate', saltate)); if (foto) male.push(tr('foto', foto));
    if (pages.length) { const s = avvisaSpente(); if (s) male.push(s); }
    stato(male.join(' '), 9000);
  } catch (x) { console.error(x); stato(tr('vecchio')); }
  if (!pages.length) { $('inizio').hidden = false; $('lavoro').hidden = true; }
  ocr?.chiudi(); $('ferma').hidden = true; $('lavoro').inert = false; occupato = false; $('files').value = '';
}
document.querySelectorAll('.scegli').forEach(b => b.onclick = () => $('files').click());
$('files').onchange = e => carica(e.target.files);
$('esempio').onclick = async () => { try { const nome = lingua() === 'it' ? 'esempio.pdf' : 'example.pdf', r = await fetch(nome); if (!r.ok) throw 0; await carica([new File([await r.blob()], nome, { type: 'application/pdf' })]); } catch { stato(tr('noesempio'), 5000); } };
let trascina = 0; const conFile = e => e.dataTransfer?.types.includes('Files');
addEventListener('dragenter', e => { if (conFile(e)) { trascina++; $('rilascia').hidden = false; } }); addEventListener('dragleave', e => { if (conFile(e) && --trascina <= 0) { trascina = 0; $('rilascia').hidden = true; } });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); trascina = 0; $('rilascia').hidden = true; if (conFile(e)) carica(e.dataTransfer.files); });
$('parole').oninput = () => { $('visto').checked = false; $('salva').disabled = true; clearTimeout(attesa); attesa = setTimeout(() => { attesa = 0; aggiorna(); }, 250); };
// Sul telefono il pannello è un foglio che sale dal basso, con i dati oppure con l'esportazione.
function foglio(quale) { const c = $('pannello').classList; c.toggle('su', !!quale); c.toggle('fine', quale === 'vai'); for (const x of ['apri', 'vai']) $(x).setAttribute('aria-expanded', x === quale); $('pannello').scrollTop = 0; }
for (const x of ['apri', 'vai']) $(x).onclick = () => foglio($(x).getAttribute('aria-expanded') === 'true' ? '' : x);
$('velo').onclick = () => foglio(''); addEventListener('keydown', e => { if (e.key === 'Escape') foglio(''); });
// Un dito solo può scorrere, coprire o togliere: gli strumenti si escludono. Col mouse trascinare copre già, quindi «Copri» è acceso quando «Togli» è spento.
const dito = matchMedia('(hover:none)');
function consiglia() { const c = document.body.classList, copri = c.contains('disegna'), togli = c.contains('gomma'); $('gomma').setAttribute('aria-pressed', togli); $('disegna').setAttribute('aria-pressed', dito.matches ? copri : !togli);
  $('consiglio').textContent = tr(dito.matches ? togli ? 'dito2' : copri ? 'dito' : 'copri2' : togli ? 'togli1' : 'copri1'); }
const strumento = id => $(id).onclick = () => { const s = dito.matches ? !document.body.classList.contains(id) : id === 'gomma'; for (const x of ['disegna', 'gomma']) document.body.classList.toggle(x, s && x === id); foglio(''); consiglia(); };
dito.onchange = () => { document.body.classList.remove('disegna', 'gomma'); consiglia(); };
strumento('disegna'); strumento('gomma');

/* ---- Esportazione ---- */
$('visto').onchange = () => $('salva').disabled = !$('visto').checked || !pages.length || occupato;
$('strato').onchange = () => { $('esito').textContent = ''; $('condividi').hidden = true; };
async function verifica(blob, ps) {  // riapre il file creato e cerca di nuovo le parole e i nomi
  const D = await open(new Uint8Array(await blob.arrayBuffer())), re = a => [...new Set(a)].map(wordRe).filter(Boolean), cerca = re(parole()), chi = re(!memoria.attiva(docs[ps[0].doc].tipo, 'nomi') ? [] : ps.flatMap(p => p.persone).filter(x => !skip.has(alnum(x)))); let n = 0;
  for (let i = 1; i <= D.d.numPages; i++) for (const s of streams(await glyphs(await D.d.getPage(i)))) { const f = fold(s.s); for (const r of cerca) n += [...f.matchAll(r)].length; for (const r of chi) n += [...f.matchAll(r)].filter(m => propria(s.s, m.index, m.index + m[0].length)).length; }
  D.task.destroy(); return n;
}
const scarica = f => { const a = nuovo('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
$('salva').onclick = async () => {
  occupato = true; $('lavoro').inert = true; let testo, senza = 0; const usati = new Set; pronti = []; $('condividi').hidden = true;
  try {
    for (let i = 0; i < docs.length; i++) {
      const ps = pages.filter(p => p.doc === i), vuole = $('strato').checked, av = (a, b) => stato(tr('creo', a, b));
      let b = await build(ps, vuole, av); if (vuole && await verifica(b, ps)) { senza++; b = await build(ps, false, av); }
      pronti.push(new File([b], nomeNuovo(docs[i], ps, usati), { type: 'application/pdf' }));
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
