// prova em rolagem real (roda do mouse) nas fronteiras de seção do molde PALESTRA: node qa/palestra/fronteira.cjs <slug> <pasta-de-saida>
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const slug=process.argv[2]||'palestra-eu',out=process.argv[3]||'/tmp/sobre';
const SEC=['.pl-hero','.pl-tese','.pl-temas','.pl-cont','.pl-cta','.site-footer'];
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const res=[];
for(const [w,h] of [[1440,900],[390,844]]){const p=await b.newPage();await p.setViewport({width:w,height:h});await p.goto(`http://127.0.0.1:8083/${slug}.html?x=${Date.now()}`,{waitUntil:'networkidle0'});await p.evaluate(()=>document.fonts.ready);await sl(1500);
await p.addStyleTag({content:'.skip-link{display:none!important}.floating-contact,.reading-progress{display:none!important}.site-header:has(.menu-toggle.scrolled){background:transparent!important;box-shadow:none!important;backdrop-filter:none!important}'});
const tops=await p.evaluate(S=>S.map(s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top+scrollY):null}),SEC);
await p.mouse.move(w/2,h/2);
for(let k=1;k<SEC.length;k++){
  const target=Math.max(0,tops[k]-Math.round(h*.45));
  for(let i=0;i<80;i++){const sy=await p.evaluate(()=>scrollY);if(Math.abs(sy-target)<6)break;const d=target-sy;await p.mouse.wheel({deltaY:Math.max(-500,Math.min(500,d))});await sl(110)}
  await sl(1100);
  const st=await p.evaluate((S,k)=>{const a=document.querySelector(S[k-1]).getBoundingClientRect(),c=document.querySelector(S[k]).getBoundingClientRect();return {sy:Math.round(scrollY),antesBottom:+a.bottom.toFixed(2),depoisTop:+c.top.toFixed(2),emenda:+(c.top-a.bottom).toFixed(2)}},SEC,k);
  const f=`${out}/fronteira-${slug.replace('palestra-','')}-${w}-${String(k).padStart(2,'0')}-${SEC[k-1].replace('.','')}_${SEC[k].replace('.','')}.png`;
  await p.screenshot({path:f});res.push({w,de:SEC[k-1],para:SEC[k],...st,ok:Math.abs(st.emenda)<=1});
}
await p.close()}
await b.close();console.log(JSON.stringify(res,null,0).replace(/\},\{/g,'},\n{'))})();
