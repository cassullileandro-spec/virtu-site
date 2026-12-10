// medição do molde SOBRE: node qa/sobre/medir.cjs [url]   (um passo pesado por vez)
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const URL=process.argv[2]||'http://127.0.0.1:8083/veridiana.html';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const CONTRASTE=()=>{
  const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  const parse=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(Number);return {c:p.slice(0,3),a:p.length>3?p[3]:1}};
  const bgOf=el=>{for(let e=el;e;e=e.parentElement){const p=parse(getComputedStyle(e).backgroundColor);if(p&&p.a>.5)return p.c;if(e.matches&&e.matches('.sb-hero'))return [0,0,0]}return [243,241,236]};
  const out=[];const seen=new Set();
  document.querySelectorAll('main :is(h1,h2,h3,p,li,a,span,.ed-n)').forEach(el=>{
    if(!el.childNodes.length)return;const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)return;
    const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')return;
    const fg=parse(cs.color);if(!fg)return;const bg=bgOf(el);
    const L1=lum(fg.c),L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
    const px=parseFloat(cs.fontSize),w=+cs.fontWeight,large=px>=24||(px>=18.66&&w>=700);
    const k=[cs.color,bg.join(','),large].join('|');if(seen.has(k))return;seen.add(k);
    out.push({t:el.textContent.trim().slice(0,28),fg:cs.color,bg:'rgb('+bg.join(',')+')',px,r:+r.toFixed(2),min:large?3:4.5,ok:r>=(large?3:4.5)})});
  return out};
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const res={};
for(const w of [1920,1440,768,390]){
  const p=await b.newPage();const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text().slice(0,120))});p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('requestfailed',r=>errs.push('reqfail: '+r.url()));
  p.on('response',r=>{if(r.status()>=400)errs.push('http '+r.status()+' '+r.url())});
  await p.setViewport({width:w,height:w>=1440?900:(w===768?1024:844)});await p.goto(URL,{waitUntil:'networkidle0'});await p.evaluate(()=>document.fonts.ready);await sl(1000);
  const m=await p.evaluate(()=>({h:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,pinned:!!document.querySelector('.is-pinned'),carousel:!!document.querySelector('.is-carousel')}));
  const c=await p.evaluate(CONTRASTE);
  res[w]={altura:m.h,rolagemH:m.sw-m.cw,modo:m.pinned?'slides fixos':(m.carousel?'cartões':'empilhado'),erros:errs,contraste:{testados:c.length,falhas:c.filter(x=>!x.ok),min:Math.min(...c.map(x=>x.r))}};
  await p.close();await sl(500);
}
// movimento reduzido
const p=await b.newPage();await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await p.setViewport({width:1440,height:900});await p.goto(URL,{waitUntil:'networkidle0'});await sl(1200);
res.reduzido=await p.evaluate(()=>{const mv=[...document.querySelectorAll('.sb-pilares .ed-mv')];
  const vis=[...document.querySelectorAll('main :is(h1,h2,h3,p,li,figure,img,[data-rv],.sb-it)')].filter(e=>{const cs=getComputedStyle(e);return parseFloat(cs.opacity)<1||cs.visibility==='hidden'}).length;
  return {fixo:!!document.querySelector('.is-pinned'),slidesEmpilhados:mv.length,posicoes:mv.map(m=>Math.round(m.getBoundingClientRect().top+scrollY)),cores:mv.map(m=>getComputedStyle(m).backgroundColor),ocultos:vis,rolagemH:document.documentElement.scrollWidth-document.documentElement.clientWidth}});
await b.close();console.log(JSON.stringify(res,null,1))})();
