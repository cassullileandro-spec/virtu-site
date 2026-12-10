// Prints de seções (foto da palestra e rodapé), 4 larguras, normal e movimento reduzido: node secoes-prints.cjs <pasta> <tag> [urlBase]
const fs=require('fs'),path=require('path'),http=require('http');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist=path.resolve(__dirname,'../../dist'),out=path.resolve(process.argv[2]),tag=process.argv[3]||'x';fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(q.url.startsWith('/favicon')){r.statusCode=204;return r.end()}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.argv[4]||('http://127.0.0.1:'+server.address().port);
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const only=process.env.ONLY?new RegExp(process.env.ONLY):null;
for(const [w,h,mobile] of [[1920,1080,false],[1440,900,false],[768,1024,true],[390,844,true]]){
 for(const reduced of [false,true]){
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.setViewport({width:w,height:h,isMobile:mobile,hasTouch:mobile});
 if(reduced)await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.goto(base+'/index.html',{waitUntil:'networkidle2',timeout:90000});await sleep(5000);
 const sfx=reduced?'-reduzido':'';
 if(!only||only.test('foto')){
  await p.evaluate(()=>{const r=document.querySelector('.ed-viver-layout').getBoundingClientRect();scrollTo({top:r.top+scrollY-48,behavior:'instant'})});await sleep(2200);
  await p.screenshot({path:`${out}/${w}-foto-palestra-${tag}${sfx}.png`});}
 if(!only||only.test('rodape')){
  await p.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await sleep(3200);
  await p.screenshot({path:`${out}/${w}-rodape-${tag}${sfx}.png`});
  const box=await p.evaluate(()=>{const r=document.querySelector('.site-footer').getBoundingClientRect();return{altura:Math.round(r.height),estouro:document.documentElement.scrollWidth-document.documentElement.clientWidth}});
  console.log(w,sfx||'normal','rodapé',JSON.stringify(box));}
 if(errs.length)console.log(w,reduced,'ERROS',errs);
 await p.close()}}
await b.close();server.close()})();
