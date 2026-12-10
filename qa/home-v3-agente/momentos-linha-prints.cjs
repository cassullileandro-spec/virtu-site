// Prints da linha do tempo dos sete momentos (papel e 04 vermelho; 07 e 01 ativos): node momentos-linha-prints.cjs <pasta> <tag>
const fs=require('fs'),path=require('path'),http=require('http');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist=path.resolve(__dirname,'../../dist'),out=path.resolve(process.argv[2]),tag=process.argv[3]||'x';fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(q.url.startsWith('/favicon')){r.statusCode=204;return r.end()}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
for(const [w,h,mobile] of [[1440,900,false],[768,1024,true],[390,844,true]]){
 if(process.env.ONLYW&&+process.env.ONLYW!==w)continue;
 const p=await b.newPage();await p.setViewport({width:w,height:h,isMobile:mobile,hasTouch:mobile});
 await p.goto(base+'/index.html',{waitUntil:'networkidle2',timeout:90000});await sleep(4800);
 const carousel=w<768;
 await p.evaluate(c=>{const s=document.querySelector(c?'#momentos':'.mom-stage');scrollTo({top:s.getBoundingClientRect().top+scrollY-(c?60:48),behavior:'instant'})},carousel);await sleep(900);
 for(const k of [1,2,4,6,7]){
  await p.evaluate((k,c)=>{if(c){const l=document.querySelector('.mom-list'),cd=document.querySelectorAll('.ed-mv')[k-1];l.scrollTo({left:l.scrollLeft+cd.getBoundingClientRect().left-l.getBoundingClientRect().left-24,behavior:'instant'})}else document.querySelectorAll('.mom-marks button')[k-1].click()},k,carousel);
  await sleep(2200);
  await p.screenshot({path:`${out}/${w}-linha-${tag}-${String(k).padStart(2,'0')}.png`});
  const sel=carousel?'.mom-seg':'.mom-time';const box=await p.evaluate((s,mobile)=>{const r=document.querySelector(s).getBoundingClientRect();return {x:Math.max(0,r.x-24)+scrollX,y:Math.max(0,r.y-26)+scrollY,width:Math.min(innerWidth,r.width+48),height:r.height+52,scale:mobile?1:2}},sel,mobile);
  await p.screenshot({path:`${out}/${w}-linha-${tag}-${String(k).padStart(2,'0')}-zoom.png`,clip:box,captureBeyondViewport:false});
 }
 await p.close()}
await b.close();server.close()})();
