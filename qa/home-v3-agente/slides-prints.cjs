// v3f-slides: prints dos 7 slides e sequência de quadros da transição lateral. node slides-prints.cjs <pasta> [ONLYW=1440] [FRAMES=0]
const fs=require('fs'),path=require('path'),http=require('http');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist=path.resolve(__dirname,'../../dist'),out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(q.url.startsWith('/favicon')){r.statusCode=204;return r.end()}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const errors=[];
for(const [w,h,mobile] of [[1920,1080,false],[1440,900,false],[768,1024,true],[390,844,true]]){
 if(process.env.ONLYW&&+process.env.ONLYW!==w)continue;
 const p=await b.newPage();p.on('pageerror',e=>errors.push(w+' '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push(w+' '+m.text())});
 await p.setViewport({width:w,height:h,isMobile:mobile,hasTouch:mobile});
 await p.goto(base+'/index.html',{waitUntil:'networkidle2',timeout:90000});await sleep(4800);
 const carousel=w<768;
 await p.evaluate(c=>{const s=document.querySelector(c?'#momentos':'.mom-stage');scrollTo({top:s.getBoundingClientRect().top+scrollY-(c?60:48),behavior:'instant'})},carousel);await sleep(900);
 for(let k=1;k<=7;k++){
  await p.evaluate((k,c)=>{if(c){const l=document.querySelector('.mom-list'),cd=document.querySelectorAll('.ed-mv')[k-1];l.scrollTo({left:l.scrollLeft+cd.getBoundingClientRect().left-l.getBoundingClientRect().left-24,behavior:'instant'})}else document.querySelectorAll('.mom-marks button')[k-1].click()},k,carousel);
  await sleep(1600);
  await p.screenshot({path:`${out}/${w}-slide-${String(k).padStart(2,'0')}.png`});
 }
 if(!carousel&&process.env.FRAMES!=='0'){
  const cdp=await p.target().createCDPSession();
  for(const [from,to,name] of [[1,2,'01-02-papel-cinza'],[3,4,'03-04-papel-vermelho'],[4,3,'04-03-vermelho-papel-volta']]){
   await p.evaluate(k=>document.querySelectorAll('.mom-marks button')[k-1].click(),from);await sleep(1500);
   // quadros determinísticos: dispara o gesto real, pausa a linha do tempo do GSAP e anda pelo progresso do deslize (0, 12,5 %, ... 100 %)
   await p.mouse.move(w/2,h/2);
   await cdp.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:w/2,y:h/2,deltaX:0,deltaY:(to>from?1:-1)*120});
   await sleep(30);
   await p.evaluate(()=>{window.__tw=gsap.globalTimeline.getChildren(false,true,false).filter(t=>t.isActive()||t.progress()<1);window.__tw.forEach(t=>t.pause())});
   for(let q=0;q<=8;q++){
    await p.evaluate(q=>{window.__tw.forEach(t=>t.time(Math.min(0.7*q/8,t.duration())))},q);await sleep(200);
    await p.screenshot({path:`${out}/${w}-seq-${name}-${q}.png`});
   }
   await p.evaluate(()=>window.__tw.forEach(t=>t.progress(1)));await sleep(900);
  }
 }
 await p.close()}
console.log('erros de console/página:',errors.length,errors.slice(0,5));
await b.close();server.close()})();
