// Ciò che resta sul dispositivo tra un uso e l'altro. Niente parte mai verso un server.
// Le regole non contengono dati veri. Le parole sì: si salvano solo se richiesto e solo all'indirizzo riservato a questa app,
// perché in delta7-lab.github.io le altre app dello stesso indirizzo potrebbero leggerle.
import {TIPI, IN_PIU, accesa} from './tipi.js';
import {CATS} from './ricerca.js';
const K = 'blackoutpdf-regole', P = 'blackoutpdf-parole';
export const TUTTE = [...CATS.map(c => c[0]), ...IN_PIU, 'altri'];
export const riservato = ['blackout-pdf.web.app', 'blackout-pdf.firebaseapp.com'].includes(location.hostname);
const prendi = k => { try { return localStorage.getItem(k); } catch { return null; } };
const metti = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
let R;
/** Rilegge le regole tenendo solo ciò che ha la forma giusta: lo spazio può essere condiviso con altre app. */
export function rileggi() {
  R = Object.fromEntries(TIPI.map(t => [t, { cat: {}, mie: [] }])); let d; try { d = JSON.parse(prendi(K)); } catch { }
  for (const t of TIPI) { const x = d?.[t]; if (!x) continue;
    for (const c of TUTTE) if (typeof x.cat?.[c] === 'boolean') R[t].cat[c] = x.cat[c];
    if (Array.isArray(x.mie)) for (const r of x.mie.slice(0, 200)) if (r && TUTTE.includes(r.c) && typeof r.e === 'string' && r.e.length <= 60) R[t].mie.push({ c: r.c, e: r.e }); }
}
rileggi();
const vuoto = () => TIPI.every(t => !R[t].mie.length && !Object.keys(R[t].cat).length);
const scrivi = () => metti(K, vuoto() ? null : JSON.stringify(R));
export const attiva = (t, c) => R[t].cat[c] ?? accesa(c);
export const mie = t => R[t].mie;
export const scegli = (t, c, v) => { if (v === accesa(c)) delete R[t].cat[c]; else R[t].cat[c] = v; return scrivi(); };
export const aggiungi = (t, c, e) => { if (!R[t].mie.some(r => r.c === c && r.e.toLowerCase() === e.toLowerCase())) R[t].mie.push({ c, e }); R[t].cat[c] = true; if (accesa(c)) delete R[t].cat[c]; return scrivi(); };
export const togli = (t, r) => { R[t].mie = R[t].mie.filter(x => x.c !== r.c || x.e !== r.e); return scrivi(); };
export const parole = () => riservato ? prendi(P) : null;
export const ricorda = v => riservato && metti(P, v);
export const qualcosa = () => !vuoto() || parole() !== null;
/** Cancella tutto ciò che l'app ha salvato, tranne la lingua scelta. */
export const svuota = () => { const a = metti(K, null), b = metti(P, null); rileggi(); return a && b; };
export const nostra = k => k === null || k === K || k === P;
