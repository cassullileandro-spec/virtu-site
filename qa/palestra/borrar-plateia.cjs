// Gera a plateia JÁ DESFOCADA (o original tem rostos e crachás nítidos de terceiros e nunca vai para o repositório/site):
// node qa/palestra/borrar-plateia.cjs <entrada.jpg> <saida.png> [largura=1600] [blur-px=6]
const puppeteer=require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const fs=require('fs');
const [inp,out,W='1600',B='6']=process.argv.slice(2);
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.goto('about:blank');
const data='data:image/jpeg;base64,'+fs.readFileSync(inp).toString('base64');
const png=await p.evaluate(async(d,W,B)=>{const i=new Image();i.src=d;await i.decode();const w=+W,h=Math.round(i.height*w/i.width);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,w,h);x.filter=`blur(${B}px)`;x.drawImage(i,-20,-20,w+40,h+40);return c.toDataURL('image/png').split(',')[1]},data,W,B);
fs.writeFileSync(out,Buffer.from(png,'base64'));await b.close();console.log('ok',out)})();
