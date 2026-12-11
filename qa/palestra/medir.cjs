// medição do molde PALESTRA: node qa/palestra/medir.cjs <slug>   ex.: palestra-eu | palestra-cinco-dimensoes   (um passo pesado por vez)
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const URL='http://127.0.0.1:8083/'+(process.argv[2]||'palestra-eu')+'.html';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const CONTRASTE=()=>{
  const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  const parse=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(Number);return {c:p.slice(0,3),a:p.length>3?p[3]:1}};
  const bgOf=el=>{for(let e=el;e;e=e.parentElement){const p=parse(getComputedStyle(e).backgroundColor);if(p&&p.a>.5)return p.c;if(e.matches&&e.matches('.pl-hero'))return [15,14,13]}return [243,241,236]};
  const out=[];const seen=new Set();
  document.querySelectorAll('main :is(h1,h2,h3,p,li,a,span,.ed-n)').forEach(el=>{
    if(!el.childNodes.length||el.closest('.pl-hero-in,.pl-cta,.pl-paineis'))return;const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)return;
    const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')return;
    const fg=parse(cs.color);if(!fg)return;const bg=bgOf(el);
    const L1=lum(fg.c),L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
    const px=parseFloat(cs.fontSize),w=+cs.fontWeight,large=px>=24||(px>=18.66&&w>=700);
    const k=[cs.color,bg.join(','),large].join('|');if(seen.has(k))return;seen.add(k);
    out.push({t:el.textContent.trim().slice(0,28),fg:cs.color,bg:'rgb('+bg.join(',')+')',px,r:+r.toFixed(2),min:large?3:4.5,ok:r>=(large?3:4.5)})});
  return out};

// contraste do texto SOBRE FOTO/COMPOSIÇÃO: esconde o texto, fotografa o fundo atrás dele e usa o pior pixel (percentil 95 do claro para texto claro; 5 do escuro para texto escuro)
const FOTO_SEL=['.pl-hero .pl-voltar','.pl-hero .pl-eyebrow','.pl-hero h1','.pl-hero .pl-lead2','.pl-hero .pl-p2','.pl-hero .sb-btn span','.pl-painel:nth-child(1) h3','.pl-painel:nth-child(1) p:not(.pl-pil)','.pl-painel:nth-child(3) p:not(.pl-pil)','.pl-painel:nth-child(5) h3','.pl-painel:nth-child(5) p:not(.pl-pil)','.pl-cta h2','.pl-cta p','.pl-cta .sb-btn span'];
async function contrasteFoto(p){
  const out=[];
  for(const sel of FOTO_SEL){
    const el=await p.$(sel);if(!el){continue}
    await el.evaluate(e=>e.scrollIntoView({block:'center'}));await sl(700);
    const info=await el.evaluate(e=>{const cs=getComputedStyle(e);const tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let L=1e9,T=1e9,R=-1e9,B=-1e9;for(let n;n=tw.nextNode();){if(!n.textContent.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);for(const q of rg.getClientRects()){L=Math.min(L,q.left);T=Math.min(T,q.top);R=Math.max(R,q.right);B=Math.max(B,q.bottom)}}const r={left:L,top:T,width:R-L,height:B-T};return {color:cs.color,px:parseFloat(cs.fontSize),w:+cs.fontWeight,x:r.left+scrollX,y:r.top+scrollY,sy:scrollY,width:r.width,height:r.height}});
    if(info.width<2||info.height<2)continue;
    if(sel.endsWith('mark')){ // fundo opaco próprio: texto x cor de fundo do elemento (o retângulo multilinha pegaria a foto ao lado)
      const r=await el.evaluate(e=>{const cs=getComputedStyle(e);const pr=s=>s.match(/\d+(\.\d+)?/g).map(Number);const lin=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const L=m=>.2126*lin(m[0])+.7152*lin(m[1])+.0722*lin(m[2]);const a=L(pr(cs.color)),b=L(pr(cs.backgroundColor));return +((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)});
      const large=info.px>=24||(info.px>=18.66&&info.w>=700);out.push({sel,px:info.px,pior:r,min:large?3:4.5,ok:r>=(large?3:4.5)});continue}
    await el.evaluate(e=>{e.__c=e.style.color;[e,...e.querySelectorAll('*')].forEach(m=>{m.style.setProperty('color','transparent','important');m.style.setProperty('-webkit-text-fill-color','transparent','important');if(e.matches('.sb-f-quote p')&&m.tagName==='MARK')m.style.setProperty('background','transparent','important')})});
    await sl(150);
    const png=await p.screenshot({clip:{x:Math.max(0,info.x),y:info.y,width:info.width,height:info.height},encoding:'base64'});
    await el.evaluate(e=>{[e,...e.querySelectorAll('*')].forEach(m=>{m.style.removeProperty('color');m.style.removeProperty('-webkit-text-fill-color');m.style.removeProperty('background')})});
    const r=await p.evaluate(async(b64,col)=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
      const lin=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const L=[];for(let k=0;k<d.length;k+=4)L.push(.2126*lin(d[k])+.7152*lin(d[k+1])+.0722*lin(d[k+2]));L.sort((a,b)=>a-b);
      const m=col.match(/\d+(\.\d+)?/g).map(Number);const Lt=.2126*lin(m[0])+.7152*lin(m[1])+.0722*lin(m[2]);const light=Lt>.4;
      const Lb=light?L[Math.floor(L.length*.95)]:L[Math.floor(L.length*.05)];const ratio=(Math.max(Lt,Lb)+.05)/(Math.min(Lt,Lb)+.05);return {ratio:+ratio.toFixed(2),light}},png,info.color);
    const large=info.px>=24||(info.px>=18.66&&info.w>=700);const min=large?3:4.5;
    out.push({sel,px:info.px,pior:r.ratio,min,ok:r.ratio>=min});
  }
  return out;
}
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const res={};
for(const w of [1920,1440,768,390]){
  const p=await b.newPage();const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text().slice(0,120))});p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('requestfailed',r=>errs.push('reqfail: '+r.url()));
  p.on('response',r=>{if(r.status()>=400)errs.push('http '+r.status()+' '+r.url())});
  await p.setViewport({width:w,height:w>=1440?900:(w===768?1024:844)});await p.goto(URL,{waitUntil:'networkidle0'});await p.evaluate(()=>document.fonts.ready);await sl(1000);
  const m=await p.evaluate(()=>({h:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,pinned:false,carousel:false}));
  const c=await p.evaluate(CONTRASTE);
  const cf=await contrasteFoto(p);
  res[w]={altura:m.h,rolagemH:m.sw-m.cw,modo:m.pinned?'slides fixos':(m.carousel?'cartões':'empilhado'),erros:errs,contraste:{testados:c.length,falhas:c.filter(x=>!x.ok),min:Math.min(...c.map(x=>x.r))},sobreFoto:{testados:cf.length,falhas:cf.filter(x=>!x.ok),min:cf.length?Math.min(...cf.map(x=>x.pior)):null,itens:cf}};
  await p.close();await sl(500);
}
// movimento reduzido
const p=await b.newPage();await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await p.setViewport({width:1440,height:900});await p.goto(URL,{waitUntil:'networkidle0'});await sl(1200);
res.reduzido=await p.evaluate(()=>{
  const vis=[...document.querySelectorAll('main :is(h1,h2,h3,p,li,figure,img,[data-rv],.pl-it,.pl-midia)')].filter(e=>{const cs=getComputedStyle(e);return parseFloat(cs.opacity)<1||cs.visibility==='hidden'}).length;
  const its=[...document.querySelectorAll('.pl-it')].map(e=>parseFloat(getComputedStyle(e).opacity));
  return {ocultosOuTransparentes:vis,itensOpacidade:its,dim:document.querySelector('.pl-temas').classList.contains('is-dim'),rolagemH:document.documentElement.scrollWidth-document.documentElement.clientWidth}});
await b.close();console.log(JSON.stringify(res,null,1))})();
