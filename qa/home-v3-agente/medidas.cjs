// Altura da página, estouro lateral e erros de console, nas 4 larguras, com e sem movimento reduzido: node medidas.cjs <saida.json>
const fs=require('fs'),path=require('path'),http=require('http');
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist=path.resolve(__dirname,'../../dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(q.url.startsWith('/favicon')){r.statusCode=204;return r.end()}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const res=[];
for(const reduced of [false,true])for(const [w,h,mobile] of [[1920,1080,false],[1440,900,false],[768,1024,true],[390,844,true]]){
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 p.on('requestfailed',r=>{if(!/favicon/.test(r.url())&&!/mp4|vtt/.test(r.url()))errs.push('req '+r.url())});
 await p.setViewport({width:w,height:h,isMobile:mobile,hasTouch:mobile});
 if(reduced)await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.goto(base+'/index.html',{waitUntil:'networkidle2',timeout:90000});await sleep(4800);
 const m=await p.evaluate(()=>({altura:document.documentElement.scrollHeight,estouro:document.documentElement.scrollWidth-document.documentElement.clientWidth,
   setorFonte:getComputedStyle(document.querySelector('.ed-sector')).fontSize,setorCor:getComputedStyle(document.querySelector('.ed-sector')).color,
   gapDepo:(()=>{const q=document.querySelector('.ed-quotes'),d=document.querySelector('.ed-dep-2'),v=document.querySelector('.ed-vdepo');const g=e=>{const c=getComputedStyle(e);return c.columnGap+'/'+c.rowGap};return {quotes:g(q),dep2:g(d),vdepo:g(v),vdepoMarginTop:getComputedStyle(v).marginTop,cartoesVerticais:[...v.querySelectorAll('.ed-dv')].map(e=>Math.round(e.getBoundingClientRect().width))}})()}));
 res.push({largura:w,movimentoReduzido:reduced,...m,erros:errs});console.log(JSON.stringify(res[res.length-1]));await p.close()}
fs.writeFileSync(process.argv[2]||'medidas.json',JSON.stringify(res,null,1));await b.close();server.close()})();
