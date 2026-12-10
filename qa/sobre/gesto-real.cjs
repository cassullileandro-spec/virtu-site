// Chrome headless, eventos de roda reais (CDP): "gesto médio + cauda 1–5 px" e dois gestos médios com pausas de 240–530 ms.
// node qa/sobre/gesto-real.cjs [url]   (rodar com a máquina livre; registra a carga)
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const os=require('os');const URL=process.argv[2]||'http://127.0.0.1:8083/veridiana.html';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:1440,height:900});await p.goto(URL,{waitUntil:'networkidle0'});await p.evaluate(()=>document.fonts.ready);await sl(1000);
const cur=()=>p.evaluate(()=>[...document.querySelectorAll('.sb-pilares .ed-mv')].findIndex(x=>x.classList.contains('is-current')));
const y0=await p.evaluate(()=>{const s=document.querySelector('#pilares');return Math.round(s.getBoundingClientRect().top+scrollY)});
const reset=async()=>{await p.evaluate(v=>scrollTo(0,v),y0);await sl(900);await p.evaluate(()=>document.querySelectorAll('.sb-pilares .mom-time button')[0].click());await sl(1300);await p.mouse.move(720,450)};
const bell=(n,pk)=>Array.from({length:n},(_,i)=>Math.max(1,Math.round(pk*Math.sin(Math.PI*(i+.5)/n))));
const medio=async()=>{for(const k of bell(15,40)){await p.mouse.wheel({deltaY:k});await sl(250/15)}};
const cauda=async(ms)=>{const t0=Date.now();while(Date.now()-t0<ms){await p.mouse.wheel({deltaY:1+Math.floor(Math.random()*5)});await sl(30)}};
const out={carga:os.loadavg().map(x=>+x.toFixed(2)),medioMaisCauda:[],doisGestos:{}};
for(let i=0;i<8;i++){await reset();const a=await cur();await medio();await cauda(1000);await sl(200);const c=await cur();out.medioMaisCauda.push(c-a)}
for(const gap of [240,300,400,500,530,600]){out.doisGestos[gap]=[];for(let i=0;i<4;i++){await reset();const a=await cur();await medio();await sl(gap);await medio();await sl(1500);out.doisGestos[gap].push((await cur())-a)}}
out.cargaFim=os.loadavg().map(x=>+x.toFixed(2));
await b.close();console.log(JSON.stringify(out))})();
