// Prints antes/depois dos ajustes v3e (assinatura, depoimentos, linha de setores): node ajustes-prints.cjs <pasta> <tag>
const fs=require('fs'),path=require('path'),http=require('http');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist=path.resolve(__dirname,'../../dist'),out=path.resolve(process.argv[2]),tag=process.argv[3]||'x';fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(q.url.startsWith('/favicon')){r.statusCode=204;return r.end()}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const only=process.env.ONLY?new RegExp(process.env.ONLY):null;
for(const [w,h,mobile] of [[1920,1080,false],[1440,900,false],[768,1024,true],[390,844,true]]){
 const p=await b.newPage();await p.setViewport({width:w,height:h,isMobile:mobile,hasTouch:mobile});
 if(process.env.REDUCED)await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.goto(base+'/index.html',{waitUntil:'networkidle2',timeout:90000});await sleep(4500);
 const shot=async(name)=>{await sleep(700);await p.screenshot({path:`${out}/${w}-${name}-${tag}.png`})};
 // assinatura: dois pontos da rolagem dentro da seção
 if(!only||only.test('assinatura'))for(const [k,f] of [['a',.15],['b',.85]]){
  await p.evaluate(f=>{const s=document.querySelector('.ed-signature'),r=s.getBoundingClientRect(),top=r.top+scrollY,range=Math.max(0,s.offsetHeight-innerHeight);scrollTo({top:top+range*f,behavior:'instant'})},f);
  await shot('assinatura-'+k);
 }
 await p.addStyleTag({content:'header,.skip-link,.site-header,.ed-header,[class*="skip"],.floating-contact,.reading-progress{visibility:hidden!important}'});
 const goto=async(sel,off)=>{await p.evaluate((sel,off)=>{const r=document.querySelector(sel).getBoundingClientRect();scrollTo({top:r.top+scrollY-off,behavior:'instant'})},sel,off);await sleep(1200)};
 const clipOf=async(sel,pad=0)=>p.evaluate((sel,pad)=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:0,y:Math.max(0,r.y-pad)+scrollY,width:innerWidth,height:r.height+2*pad}},sel,pad);
 // depoimentos: seção inteira
 if(!only||only.test('depoimentos')){
  await p.evaluate(()=>document.querySelectorAll('.ed-depo video').forEach(v=>v.removeAttribute('controls')));
  await goto('#depoimentos',0);
  const box=await clipOf('#depoimentos');await p.screenshot({path:`${out}/${w}-depoimentos-${tag}.png`,clip:box,captureBeyondViewport:true});}
 // setores
 if(!only||only.test('setores')){
  await goto('.home-clients',20);
  const box=await clipOf('.home-clients');await p.screenshot({path:`${out}/${w}-setores-${tag}.png`,clip:box});}
 await p.close()}
await b.close();server.close()})();
