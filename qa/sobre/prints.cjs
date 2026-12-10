// Prints da página (molde SOBRE): node prints.cjs <pasta> [largura,largura] [url-base]
const fs=require('fs'),path=require('path');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const out=path.resolve(process.argv[2]||'/tmp/sobre/p');fs.mkdirSync(out,{recursive:true});
const widths=(process.argv[3]||'1440').split(',').map(Number);const base=process.argv[4]||'http://127.0.0.1:8083/veridiana.html';
const H={1920:1080,1440:900,768:1024,390:844};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const errs=[];
for(const w of widths){const p=await b.newPage();p.on('pageerror',e=>errs.push(w+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|favicon|Failed to load/.test(m.text()))errs.push(w+' '+m.text())});
 await p.setViewport({width:w,height:H[w]||900,isMobile:w<800,hasTouch:w<800,deviceScaleFactor:1});
 await p.goto(base,{waitUntil:'load',timeout:60000});await sleep(1800);
 // percorre a página (dispara entradas por rolagem) sem acionar a troca de slides: rolagem programática
 await p.evaluate(async()=>{const hh=document.documentElement.scrollHeight;for(let y=0;y<hh;y+=380){scrollTo(0,y);await new Promise(r=>setTimeout(r,450))}scrollTo(0,0)});await sleep(1500);
 const info=await p.evaluate(()=>({h:document.documentElement.scrollHeight,over:document.documentElement.scrollWidth-innerWidth}));
 console.log(w,JSON.stringify(info));
 // cabeçalho fixo vira absoluto (aparece só no topo da página, onde ele está de verdade) e o resto do cromo flutuante some: sem artefato no meio da página/seções
 await p.addStyleTag({content:'.skip-link{display:none!important}.site-header,.menu-toggle{position:absolute!important}.floating-contact,.reading-progress{display:none!important}.site-header:has(.menu-toggle.scrolled){background:transparent!important;min-height:0!important;padding-top:35px!important;padding-bottom:35px!important}@media(max-width:700px){.site-header:has(.menu-toggle.scrolled){padding-top:25px!important;padding-bottom:25px!important}}'});await sleep(300);await p.screenshot({path:`${out}/sobre-${w}.png`,fullPage:true});
 if(process.env.SECOES){for(const [n,sel] of [['01-hero','.sb-hero'],['02-trajetoria','.sb-traj'],['03-forma','.sb-forma'],['04-citacao','.sb-cit'],['05-pilares','.sb-pilares'],['06-palco','.sb-palco'],['07-estudo','.sb-est'],['08-antifraca','.sb-anti'],['09-contextos','.sb-ctx'],['10-convite','.sb-ctt'],['11-rodape','.site-footer']]){
  const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height}},sel);
  if(box&&box.height>1)await p.screenshot({path:`${out}/sobre-${w}-${n}.png`,clip:box,captureBeyondViewport:true})}}
 await p.close()}
console.log('erros',errs.length,errs.slice(0,5));await b.close()})();
