// prints dos estados dos pilares (0 abertura + 4 slides): node qa/sobre/slides.cjs <pasta> [largura] [altura] [url]
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const fs=require('fs');
const out=process.argv[2]||'/tmp/sobre/s',W=+process.argv[3]||1440,H=+process.argv[4]||900,URL=process.argv[5]||'http://127.0.0.1:8083/veridiana.html';
fs.mkdirSync(out,{recursive:true});
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:W,height:H});await p.goto(URL,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await sl(1200);
await p.addStyleTag({content:'.skip-link{display:none!important}'});
const y=await p.evaluate(()=>{const s=document.querySelector('#pilares');return Math.round(s.getBoundingClientRect().top+scrollY)});
// aproxima por etapas para o ScrollTrigger acompanhar
for(let k=Math.max(0,y-1200);k<=y;k+=300){await p.evaluate(v=>scrollTo(0,v),k);await sl(120)}
await p.evaluate(v=>scrollTo(0,v),y);await sl(1200);
const info=[];
for(let i=0;i<5;i++){
  await p.screenshot({path:`${out}/sobre-${W}-slide-0${i}.png`});
  info.push(await p.evaluate(()=>({sy:Math.round(scrollY),cls:document.querySelector('.sb-pilares').className})));
  await p.mouse.move(W/2,H/2);await p.mouse.wheel({deltaY:120});await sl(1500);
}
console.log(JSON.stringify(info));await b.close()})();
