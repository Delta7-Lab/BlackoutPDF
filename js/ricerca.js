// Decide quali caratteri coprire e li trasforma in riquadri.
import {persone, parti, BANCHE} from './nomi.js';
import {iban, TEL, VIE, CODICI} from './estero.js';
import {dopo} from './tipi.js';
import {fold, alnum} from './testo.js';
export {fold, alnum};
/* ---- cosa cercare ---- */
// Lettere e cifre che una scansione fa scambiare tra loro: "IT001E" può essere letto "ITO01E".
const SIMILI=['o0qd','il1j!|','s5','z2','b8','g69'],simili=c=>{const s=SIMILI.find(s=>s.includes(c));return s?`[${s}]`:c};
/** Cerca una parola ignorando spazi e segni. scan: accetta gli scambi tipici delle scansioni. */
export function wordRe(w,scan){const k=alnum(w);if(!k)return null;const b=[...k].map(scan===true?simili:c=>c).join('[^\\p{L}\\p{N}]{0,4}');return new RegExp(k.length<5||/^\d+$/.test(k)?`(?<![\\p{L}\\p{N}])${b}(?![\\p{L}\\p{N}])`:b,'gu')}
const LAB='(?:codice|cod\\.?|numero|num\\.?|n[.°]?)[ ]*(?:di[ ]+)?(?:cliente|contratto|fattura|bolletta|utenza|fornitura|servizio|documento|pratica)|matricola(?:[ ]+(?:del[ ]+)?(?:contatore|misuratore))?|PDR|POD';
// Vie col numero nel nome: "Via 4 Novembre 12", "Piazza 1° Maggio 5", "via 2 giugno, 48". Dopo il numero serve un mese o una maiuscola, e un anno non è un civico: "Corso 10 marzo 2026" resta.
const VIA_NUMERO=/(?<![\p{L}])(?:Via|Viale|Piazza|Piazzale|Corso|Largo|Vicolo|Strada|VIA|VIALE|PIAZZA|PIAZZALE|CORSO|LARGO|VICOLO|STRADA|via|viale|piazza)[ ]+\d{1,2}(?:[ ]?[°ºª^]|[oa])?[ ]+(?:(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)(?![\p{L}])|(?!(?:K[Ww][Hh]|S[Mm][Cc]|E[Uu][Rr])(?![\p{L}]))[A-ZÀ-Ý])[^\d\n]{0,40}(?<!\d)(?!(?:19|20)\d\d(?!\d))\d{1,4}(?!\d)(?:[ ]?\/?[A-Za-z](?![\p{L}]))?/gu;
export const CATS=[
 ['nomi',[]],
 ['banche',BANCHE],
 ['cf',[/(?<![A-Z0-9])[A-Z]{6} ?[0-9LMNP-V]{2} ?[A-EHLMPRST] ?[0-9LMNP-V]{2} ?[A-Z] ?[0-9LMNP-V]{3} ?[A-Z](?![A-Z0-9])/gi]],
 ['iban',[/(?<![A-Z0-9])IT ?\d{2} ?[A-Z](?: ?\d){10}(?: ?[0-9A-Z]){12}(?![A-Z0-9])/gi,iban]],
 ['mail',[/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g]],
 ['tel',[/(?:\+39|(?<!\d)0039)[ .\/-]?\d(?:[ .\/-]?\d){7,10}(?!\d)|(?<!\d)3\d{2}[ .\/-]?\d{6,7}(?!\d)/g,...TEL]],
 // La preposizione minuscola è ammessa solo se poi c'è una maiuscola: "Via dei Mille 27" sì, "in via del tutto" no.
 ['via',[/(?<![\p{L}])(?:Via|Viale|Piazza|Piazzale|Corso|Largo|Vicolo|Strada|VIA|VIALE|PIAZZA|PIAZZALE|CORSO|LARGO|VICOLO|STRADA|via|viale|piazza)[ ]+(?=(?:(?:d(?:i|a|al|ei|el|egli|ella|ello|elle)|a[il]?|agli|all[ae]|allo)[ ]+|(?:d|dell|all)['’][ ]?)?[A-ZÀ-Ý])[^\d\n]{2,40}\d{1,4}(?:[ ]?\/?[A-Za-z](?![\p{L}]))?/gu,/(?<![\d.,])\d{5}[ ]+(?!KWH|SMC|EUR)[A-ZÀ-Ý][\p{L}']+(?:[ ][\p{L}']+){0,4}[ ]*\(?[A-Z]{2}\)?(?![\p{L}])/gu,VIA_NUMERO,...VIE]],
 ['cod',[new RegExp('(?<=(?:'+LAB+')[ :n.°]*)(?=[A-Z\\/-]*\\d)[A-Z0-9][A-Z0-9\\/-]{3,}','gi'),/(?<![A-Z0-9])IT ?\d{3} ?E(?: ?[0-9A-Z]){8,9}(?![A-Z0-9])/gi,...CODICI]],
 ['qr',[]],   // non è testo: li trova js/codici.js
 ['num',[/\d{8,}/g]],
 ['nascita',[]],
 ['documento',[]]];
// Codici letti male in una scansione: stessa forma, con lettere al posto di qualche cifra. min = cifre vere necessarie.
const forma=(re,min)=>function*(s){for(const m of s.matchAll(re))if((m[0].match(/\d/g)||[]).length>=min)yield m};
const SCANSIONE={cf:[forma(/(?<![\p{L}\p{N}])(?=(?:\d*\p{L}){5})[\p{L}\p{N}]{15,17}(?![\p{L}\p{N}])/gu,4)],
 iban:[forma(/(?<![A-Z0-9])[I1L|][T7] ?[\dOQILSBZ]{2} ?[A-Z0-9](?: ?[A-Z0-9]){20,23}(?![A-Z0-9])/gi,12)],
 cod:[forma(/(?<![A-Z0-9])[I1L|][T7] ?[\dOQILSBZ]{3} ?[E3F](?: ?[A-Z0-9]){7,9}(?![A-Z0-9])/gi,6)],
 num:[forma(/[\dOQILSBZ|]{8,}/gi,6)],tel:[forma(/(?<![\p{L}\p{N}])[\dOIlSB]{3}[ .\/-]?[\dOIlSB]{6,7}(?![\p{L}\p{N}])/gu,7)]};
/** Prepara l'elenco delle persone di un gruppo di pagine (un documento). */
export const trovaPersone=pp=>persone(pp.flatMap(p=>p.st.map(s=>s.s)));
/** Vero se da i a e c'è una parola intera con la maiuscola: "Weber" sì, "weberei" no. */
export const propria=(s,i,e)=>/\p{Lu}/u.test(s[i]||'')&&!/\p{L}/u.test(s[i-1]||'')&&!/\p{L}/u.test(s[e]||'');
/** Restituisce i caratteri da coprire, quanti per categoria e i testi trovati. off = categorie spente, skip = voci tolte a mano, regole = etichette del tipo di documento. */
export function find(p,parole,off,skip,regole=[]){const hit=new Map,cnt={},voci={};
  const add=(st,m,c)=>{let a=m.index,z=a+m[0].length;const v=m[0].replace(/\s+/g,' ').trim(),k=alnum(v);if(c!=='word'&&skip.has(k))return;let n=0;
    const W=p.scansione;   // nelle scansioni si copre la parola intera: la posizione delle singole lettere è stimata
    if(W?.has(st.m[a]))while(a>0&&W.get(st.m[a-1])===W.get(st.m[a]))a--;if(W?.has(st.m[z-1]))while(z<st.s.length&&W.get(st.m[z])===W.get(st.m[z-1]))z++;
    for(let i=a;i<z;i++){const g=st.m[i];if(g>=0&&!hit.has(g)){hit.set(g,c);n++}}if(n){cnt[c]=(cnt[c]||0)+1;(voci[c]??=new Map).set(k,v)}};
  const scan=!!p.scansione,ws=parole.map(w=>wordRe(w,scan)).filter(Boolean),np=[];
  if(!off.has('nomi')){const vivi=p.persone.filter(x=>!skip.has(alnum(x)));for(const x of vivi)np.push([wordRe(x,scan),x]);for(const y of new Set(vivi.flatMap(parti)))np.push([wordRe(y,scan),null])}
  for(const st of p.st){for(const r of ws)for(const m of st.f.matchAll(r))add(st,m,'word');
    for(const[r,x]of np)for(const m of st.f.matchAll(r)){const v=st.s.slice(m.index,m.index+m[0].length),e=m.index+m[0].length;if(!propria(st.s,m.index,e))continue;m[0]=v;add(st,m,'nomi');if(x)(voci.nomi??=new Map).set(alnum(x),x)}
    for(const r of regole)for(const m of dopo(st,st===p.st[1]?p.L:null,r))add(st,m,r.c);
    for(const[id,rs]of CATS)if(!off.has(id))for(const r of scan&&SCANSIONE[id]?[...rs,...SCANSIONE[id]]:rs)for(const m of typeof r==='function'?r(st.s):st.s.matchAll(r))add(st,m,id)}
  if(voci.nomi)for(const k of[...voci.nomi.keys()])if(!p.persone.some(x=>alnum(x)===k))voci.nomi.delete(k);
  return{hit,cnt,voci}}
export function rects(p,ids){const o=[];ids.sort((a,b)=>p.G[a].y0-p.G[b].y0||p.G[a].x0-p.G[b].x0);const L=[];
  for(const i of ids){const g=p.G[i];let r=L.find(r=>Math.min(r.y1,g.y1)-Math.max(r.y0,g.y0)>.6*Math.min(r.y1-r.y0,g.y1-g.y0));if(!r)L.push(r={y0:g.y0,y1:g.y1,a:[]});r.a.push(i)}
  for(const r of L){r.a.sort((a,b)=>p.G[a].x0-p.G[b].x0);let c=null;for(const i of r.a){const g=p.G[i];if(c&&g.x0-c.x1<g.h*1.2){c.x1=Math.max(c.x1,g.x1);c.y0=Math.min(c.y0,g.y0);c.y1=Math.max(c.y1,g.y1);c.ids.push(i)}else o.push(c={x0:g.x0,x1:g.x1,y0:g.y0,y1:g.y1,ids:[i]})}}
  for(const c of o){const k=p.scansione?2.2:1.2;c.x0-=k;c.x1+=k;c.y0-=k*.5;c.y1+=k*.5}return o}
export const covered=(p,g)=>p.box.some(b=>g.x0<b.x1&&g.x1>b.x0&&g.y0+g.h*.15<b.y1&&g.y1-g.h*.15>b.y0);
