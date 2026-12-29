// Estrae ogni carattere con la sua posizione esatta e ricompone il testo in due ordini di lettura.
import {getLib, vista} from './libreria.js';
/* ---- testo senza accenti né maiuscole, stessa lunghezza; solo lettere e numeri ---- */
export const fold=s=>Array.from({length:s.length},(_,i)=>(s[i].normalize('NFD')[0]||s[i]).toLowerCase()[0]).join('');
export const alnum=s=>fold(s.normalize('NFKC')).replace(/[^\p{L}\p{N}]/gu,'');
/* ---- posizione esatta di ogni carattere ---- */
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
export async function glyphs(page,giro=0){const {OPS}=await getLib(),vp=vista(page,1,giro),ol=await page.getOperatorList(),out=[],st=[],immagini=[];
  const quadro=()=>{const p=[[0,0],[1,0],[1,1],[0,1]].map(v=>ap(s.m,...v)),c=(v,m)=>Math.max(0,Math.min(m,v)),xs=p.map(v=>c(v[0],vp.width)),ys=p.map(v=>c(v[1],vp.height));immagini.push({x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)})};
  let s={m:vp.transform,tm:[1,0,0,1,0,0],x:0,y:0,lx:0,ly:0,cs:0,ws:0,h:1,ld:0,rise:0,mode:0,font:null,size:0};
  const save=()=>st.push({...s}),rest=()=>{if(st.length)s=st.pop()},move=(x,y)=>{s.x=s.lx+=x;s.y=s.ly+=y};
  const font=async(n,z)=>{const o=n.startsWith('g_')?page.commonObjs:page.objs;s.font=await new Promise(r=>o.has(n)?r(o.get(n)):(o.get(n,r),setTimeout(()=>r(null),3000)));s.size=z};
  for(let i=0;i<ol.fnArray.length;i++){const a=ol.argsArray[i]||[];switch(ol.fnArray[i]){
    case OPS.save:case OPS.beginGroup:save();break;case OPS.restore:case OPS.endGroup:case OPS.paintFormXObjectEnd:case OPS.endAnnotation:rest();break;
    case OPS.transform:s.m=mul(s.m,a);break;case OPS.paintFormXObjectBegin:save();if(a[0])s.m=mul(s.m,a[0]);break;
    case OPS.beginAnnotation:save();s.m=mul(mul(vp.transform,a[2]),a[3]);break;
    case OPS.paintImageXObject:case OPS.paintInlineImageXObject:case OPS.paintImageMaskXObject:quadro();break;
    case OPS.beginText:s.tm=[1,0,0,1,0,0];s.x=s.y=s.lx=s.ly=0;break;
    case OPS.setCharSpacing:s.cs=a[0];break;case OPS.setWordSpacing:s.ws=a[0];break;case OPS.setHScale:s.h=a[0]/100;break;case OPS.setLeading:s.ld=-a[0];break;
    case OPS.setTextRise:s.rise=a[0];break;case OPS.setTextRenderingMode:s.mode=a[0];break;case OPS.setFont:await font(a[0],a[1]);break;
    case OPS.setGState:for(const[k,v]of a[0]||[])if(k==='Font')await font(v[0],v[1]);break;
    case OPS.moveText:move(a[0],a[1]);break;case OPS.setLeadingMoveText:s.ld=a[1];move(a[0],a[1]);break;
    case OPS.setTextMatrix:s.tm=Array.from(a.length===1?a[0]:a);s.x=s.y=s.lx=s.ly=0;break;case OPS.nextLine:move(0,s.ld);break;
    case OPS.showText:{const f=s.font;if(!f)break;const M=mul(s.m,s.tm),z=s.size,fm=(f.fontMatrix||[.001])[0],up=Math.min(1.15,Math.max(.75,f.ascent||.9)),dn=Math.max(-.4,Math.min(-.2,f.descent||-.25));
      for(const g of a[0]){if(typeof g==='number'){if(f.vertical)s.y+=g*z/1000;else s.x-=g*z/1000*s.h;continue}
        const sp=(g.isSpace?s.ws:0)+s.cs;let w=g.width*fm*z,q;
        if(f.vertical){q=[[s.x-z/2,s.y-z],[s.x+z/2,s.y-z],[s.x+z/2,s.y],[s.x-z/2,s.y]];s.y-=z+sp}else{const x1=s.x+(w+Math.max(0,s.cs))*s.h,b=s.y+s.rise;q=[[s.x,b+dn*z],[x1,b+dn*z],[x1,b+up*z],[s.x,b+up*z]]}
        const p=q.map(v=>ap(M,...v)),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),o=ap(M,s.x,s.y+s.rise),e=ap(M,s.x+Math.abs(w*s.h||1),s.y+s.rise),t=ap(M,s.x,s.y+s.rise+z);
        out.push({u:(g.unicode||'').normalize('NFKC'),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),ox:o[0],oy:o[1],w:Math.hypot(e[0]-o[0],e[1]-o[1]),h:Math.hypot(t[0]-o[0],t[1]-o[1])||1,r:Math.atan2(e[1]-o[1],e[0]-o[0]),ink:s.mode!==3&&s.mode!==7});
        if(!f.vertical)s.x+=(w+sp)*s.h}}}}
  const W=vp.width,H=vp.height;return Object.assign(out.filter(g=>g.u&&g.x1>0&&g.y1>0&&g.x0<W&&g.y0<H),{immagini})}
/* ---- due letture del testo: ordine del file e ordine visivo ---- */
export function streams(G){const idx=G.map((_,i)=>i),join=(ord,nl)=>{let s='',m=[],p=null;const sep=c=>{for(const x of c){s+=x;m.push(-1)}};
    for(const i of ord){const g=G[i];if(p){const c=Math.cos(p.r),n=Math.sin(p.r),dx=g.ox-p.ox,dy=g.oy-p.oy,al=dx*c+dy*n-p.w,ac=Math.abs(dy*c-dx*n);if(Math.abs(g.r-p.r)>.05||ac>p.h*.5||al<-p.h*2)sep('\n');else if(al>p.h*1.5)sep('   ');else if(al>p.h*.15&&!/\s$/.test(s)&&g.u.trim())sep(' ')}
      for(let k=0;k<g.u.length;k++){s+=g.u[k];m.push(i)}p=g}return{s,m}};
  const rows=[];for(const i of idx){const g=G[i];if(!g.u.trim()||Math.abs(g.r)>.05)continue;let r=rows.find(r=>Math.abs(r.y-g.oy)<Math.min(r.h,g.h)*.35);if(!r)rows.push(r={y:g.oy,h:g.h,a:[]});r.a.push(i)}
  rows.sort((a,b)=>a.y-b.y);return[join(idx),join(rows.flatMap(r=>r.a.sort((a,b)=>G[a].ox-G[b].ox)))]}
