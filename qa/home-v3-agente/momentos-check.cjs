// Confere os sete momentos: carrossel do celular (cartão 04), clique nas marcas do desktop e erros de console.
const fs=require('fs'),path=require('path'),http=require('http');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist=path.resolve(__dirname,'../../dist'),out=process.argv[2]||__dirname+'/prints';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(q.url.startsWith('/favicon')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=q.url.startsWith('/favicon')?204:404;return r.end();}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const errs=[];
for(const [w,h] of [[390,844],[1440,900]]){const p=await b.newPage();await p.setViewport({width:w,height:h});p.on('pageerror',e=>errs.push(w+' '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(w+' '+m.text())});
 await p.goto(base+'/index.html',{waitUntil:'networkidle2',timeout:90000});await sleep(4500);
 if(w===390){await p.evaluate(()=>{const s=document.querySelector('#momentos');scrollTo(0,s.getBoundingClientRect().top+scrollY-60);});await sleep(900);
  await p.evaluate(()=>{const l=document.querySelector('.mom-list');l.scrollTo({left:document.querySelectorAll('.ed-mv')[3].offsetLeft-24,behavior:'instant'});});await sleep(700);
  await p.screenshot({path:out+'/390-momentos-cartao04.png'});
  console.log('390 aria-current:',await p.evaluate(()=>[...document.querySelectorAll('.mom-seg button')].map(x=>x.getAttribute('aria-current')).join(',')));}
 else{await p.evaluate(()=>{const s=document.querySelector('.mom-stage');scrollTo(0,s.getBoundingClientRect().top+scrollY-48);});await sleep(1200);
  await p.evaluate(()=>document.querySelectorAll('.mom-marks button')[5].click());await sleep(3000);
  console.log('1440 apos clicar 06 aria-current:',await p.evaluate(()=>[...document.querySelectorAll('.mom-marks button')].map(x=>x.getAttribute('aria-current')).join(',')),'cap atual:',await p.evaluate(()=>document.querySelector('.ed-mv.is-current .ed-n').textContent));
  await p.screenshot({path:out+'/1440-momentos-clique06.png'});
  await p.evaluate(()=>document.querySelectorAll('.mom-marks button')[3].click());await sleep(3000);
  console.log('apos 04:',await p.evaluate(()=>document.querySelector('.ed-momentos .mom-stage').className));}
 await p.close();}
console.log('erros:',errs.length?errs:'nenhum');await b.close();server.close();})();
