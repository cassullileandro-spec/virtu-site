// Print de UMA seção (recorte do elemento, sem cabeçalho flutuante): node qa/sobre/secao.cjs <pagina-sem-.html> <seletor> <prefixo> <largura:altura>... [--out=/tmp/sobre]
const fs=require('fs');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const args=process.argv.slice(2);const outArg=args.find(a=>a.startsWith('--out='));const out=outArg?outArg.slice(6):'/tmp/sobre';fs.mkdirSync(out,{recursive:true});
const [pag,sel,pre,...sizes]=args.filter(a=>!a.startsWith('--out='));
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
for(const s of sizes){const [w,h]=s.split(':').map(Number);const p=await b.newPage();await p.setViewport({width:w,height:h,isMobile:w<800,hasTouch:w<800});
 await p.goto(`http://127.0.0.1:8083/${pag}.html?x=${Date.now()}`,{waitUntil:'load',timeout:60000});await p.evaluate(()=>document.fonts.ready);await sl(1500);
 await p.evaluate(async()=>{const hh=document.documentElement.scrollHeight;for(let y=0;y<hh;y+=380){scrollTo(0,y);await new Promise(r=>setTimeout(r,200))}scrollTo(0,0)});await sl(1200);
 await p.addStyleTag({content:'.skip-link{display:none!important}.site-header,.menu-toggle{position:absolute!important}.floating-contact,.reading-progress{display:none!important}.site-header:has(.menu-toggle.scrolled){background:transparent!important;box-shadow:none!important;backdrop-filter:none!important}'});
 const box=await p.evaluate(s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,over:document.documentElement.scrollWidth-innerWidth}},sel);
 await p.screenshot({path:`${out}/${pre}-${w}.png`,clip:{x:box.x,y:box.y,width:box.width,height:box.height},captureBeyondViewport:true});
 console.log(w,Math.round(box.height),'rolagemH',box.over);await p.close()}
await b.close()})();
