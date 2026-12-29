// Costruisce il PDF anonimo da zero: ogni pagina diventa un'immagine con i riquadri neri dentro.
// Il testo copiabile, se richiesto, contiene solo caratteri visibili e non coperti.
import {paint} from './libreria.js';
import {covered} from './ricerca.js';
const CP={'€':128,'‚':130,'„':132,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'™':153,'œ':156};const F=n=>(+n.toFixed(3)).toString();const mc=document.createElement('canvas').getContext('2d');mc.font='100px Helvetica,Arial';
async function layerOf(p,c,k){const x=c.getContext('2d'),runs=[];let r=null,q=null;const D=x.getImageData(0,0,c.width,c.height).data;
  const seen=g=>{let lo=255,hi=0;const x0=Math.max(0,Math.floor(g.x0*k)),x1=Math.min(c.width,Math.ceil(g.x1*k)),y0=Math.max(0,Math.floor(g.y0*k)),y1=Math.min(c.height,Math.ceil(g.y1*k));for(let y=y0;y<y1;y++)for(let i=x0;i<x1;i++){const o=(y*c.width+i)*4,v=(D[o]+D[o+1]+D[o+2])/3;if(v<lo)lo=v;if(v>hi)hi=v}return hi-lo>24};
  for(const g of p.G){if(!g.ink||!g.u.trim()||covered(p,g)||!seen(g)){r=null;continue}
    const al=q?(g.ox-q.ox)*Math.cos(q.r)+(g.oy-q.oy)*Math.sin(q.r)-q.w:9;if(!r||Math.abs(g.r-r.g.r)>.05||Math.abs((g.oy-r.g.oy)*Math.cos(r.g.r)-(g.ox-r.g.ox)*Math.sin(r.g.r))>g.h*.3||Math.abs(al)>g.h*.15)runs.push(r={g,s:'',w:0});r.s+=g.u;r.w=Math.hypot(g.ox-r.g.ox,g.oy-r.g.oy)+g.w;q=g}
  let o='BT 3 Tr\n';for(const{g,s,w}of runs){let hex='';for(const ch of s){const n=ch.charCodeAt(0),v=CP[ch]||(n<256?n:63);hex+=v.toString(16).padStart(2,'0')}const nat=mc.measureText(s).width/100*g.h||1,co=Math.cos(g.r),si=Math.sin(g.r);
    o+=`/F1 ${F(g.h)} Tf ${F(w/nat*100)} Tz ${F(co)} ${F(-si)} ${F(si)} ${F(co)} ${F(g.ox)} ${F(p.H-g.oy)} Tm <${hex}> Tj\n`}return o+'ET\n'}
export async function build(ps,text,avanza){const enc=new TextEncoder,parts=[],offs=[];let len=0;const put=b=>{b=typeof b==='string'?enc.encode(b):b;parts.push(b);len+=b.length},obj=(n,...b)=>{offs[n]=len;put(n+' 0 obj\n');b.forEach(put);put('\nendobj\n')};
  put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${ps.length}/Kids[${ps.map((_,i)=>4+i*3+' 0 R').join(' ')}]>>`);obj(3,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
  for(const[i,p]of ps.entries()){avanza(i+1,ps.length);const k=Math.min(200/72,5000/Math.max(p.W,p.H)),c=await paint(p.page,k,p.giro),t=text?await layerOf(p,c,c.width/p.W):'',x=c.getContext('2d'),sx=c.width/p.W,sy=c.height/p.H;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#000';
    for(const b of p.box){const X=Math.floor(b.x0*sx),Y=Math.floor(b.y0*sy);x.fillRect(X,Y,Math.ceil(b.x1*sx)-X,Math.ceil(b.y1*sy)-Y)}
    const j=new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/jpeg',.88))).arrayBuffer()),n=4+i*3,cs=enc.encode(`q ${F(p.W)} 0 0 ${F(p.H)} 0 0 cm /I Do Q\n${t}`);
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${F(p.W)} ${F(p.H)}]/Resources<</XObject<</I ${n+1} 0 R>>/Font<</F1 3 0 R>>>>/Contents ${n+2} 0 R>>`);
    obj(n+1,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`,j,'\nendstream');obj(n+2,`<</Length ${cs.length}>>stream\n`,cs,'\nendstream');c.width=0}
  const xr=len;put(`xref\n0 ${offs.length}\n0000000000 65535 f \n`);for(let i=1;i<offs.length;i++)put(String(offs[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${offs.length}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'})}
