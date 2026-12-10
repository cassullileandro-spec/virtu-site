// teste funcional dos slides (Chrome headless, eventos de roda reais via CDP): node qa/sobre/slides-teste.cjs [url]
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const URL=process.argv[2]||'http://127.0.0.1:8083/veridiana.html';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const res=[];const ok=(n,c,d)=>{res.push({teste:n,ok:!!c,detalhe:d});};
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
await p.setViewport({width:1440,height:900});await p.goto(URL,{waitUntil:'networkidle0'});await p.evaluate(()=>document.fonts.ready);await sl(1000);
const cur=()=>p.evaluate(()=>{const m=[...document.querySelectorAll('.sb-pilares .ed-mv')];return m.findIndex(x=>x.classList.contains('is-current'))});
const sy=()=>p.evaluate(()=>Math.round(scrollY));
const gesto=async(dir,n=16,ms=480,pico=90)=>{for(let i=0;i<n;i++){const k=Math.max(1,Math.round(pico*Math.pow(1-i/n,1.6)));await p.mouse.wheel({deltaY:dir*k});await sl(ms/n)}};
const y0=await p.evaluate(()=>{const s=document.querySelector('#pilares');return Math.round(s.getBoundingClientRect().top+scrollY)});
for(let k=Math.max(0,y0-1500);k<=y0;k+=300){await p.evaluate(v=>scrollTo(0,v),k);await sl(100)}
await p.evaluate(v=>scrollTo(0,v),y0);await sl(1200);await p.mouse.move(720,450);
ok('1 abre no slide 0 (abertura)',await cur()===0,'índice '+await cur());
const seq=[];for(let i=0;i<4;i++){await gesto(1);await sl(1100);seq.push(await cur())}
ok('2 um gesto = um slide (0→1→2→3→4)',JSON.stringify(seq)==='[1,2,3,4]',JSON.stringify(seq));
const ya=await sy();await gesto(1);await sl(1500);const yb=await sy();
ok('3 último slide não prende: gesto para baixo libera a página',yb>ya+50,'scrollY '+ya+'→'+yb);
// volta ao último slide rolando para cima
await p.evaluate(v=>scrollTo(0,v),y0);await sl(900);
for(let i=0;i<5;i++){await gesto(1);await sl(1100)}
await p.evaluate(v=>scrollTo(0,v),y0);await sl(1800);
const ci=await cur();
const up=[];for(let i=0;i<4;i++){await gesto(-1);await sl(1100);up.push(await cur())}
ok('4 gesto para cima volta um slide por vez',JSON.stringify(up)==='[3,2,1,0]',JSON.stringify(up)+' (início '+ci+')');
const yc=await sy();await gesto(-1);await sl(1500);const yd=await sy();
ok('5 primeiro slide não prende: gesto para cima libera a página',yd<yc-50,'scrollY '+yc+'→'+yd);
await p.evaluate(v=>scrollTo(0,v),y0);await sl(900);
const segs=await p.evaluate(()=>document.querySelectorAll('.sb-pilares .mom-time button').length);
ok('6 linha do tempo com 4 botões',segs===4,'botões '+segs);
await p.evaluate(()=>{const b=document.querySelectorAll('.sb-pilares .mom-time button');b[2].click()});await sl(1200);
ok('7 clique no 03 vai ao slide 3',await cur()===3,'índice '+await cur());
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
const k0=await cur();await p.keyboard.press('ArrowDown');await sl(1100);const k1=await cur();await p.keyboard.press('ArrowUp');await sl(1100);const k2=await cur();
ok('8 teclado: seta baixo avança 1 e seta cima volta 1',k1===k0+1&&k2===k0,'índices '+k0+'→'+k1+'→'+k2);
const lab=await p.evaluate(()=>[...document.querySelectorAll('.sb-pilares .mom-time button')].map(b=>b.getAttribute('aria-label')));
ok('9 botões com nome acessível',lab.every(Boolean),JSON.stringify(lab));
ok('10 sem erros de console',errs.length===0,JSON.stringify(errs));
await b.close();console.log(JSON.stringify(res,null,1));process.exit(res.every(r=>r.ok)?0:1)})();
