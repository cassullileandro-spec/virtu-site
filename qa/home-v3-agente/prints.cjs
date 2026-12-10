#!/usr/bin/env node
// Prints da home em navegador SEM janela (não usa o Chrome do Leandro).
// Uso: node qa/home-v3-agente/prints.cjs <pasta-de-saida> [--widths 1440,1920,390,768] [--reduced] [--intro]
//        [--steps 14] [--page index.html] [--only 1440] [--tag nome]
// Sobe um servidor local de `dist/` (com Range, para o vídeo tocar), percorre a página em passos de rolagem
// e salva um PNG por passo, mais metrics.json (altura total, estouro lateral, erros do console).
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require(process.env.PUPPETEER_MODULE || '/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');

const args = process.argv.slice(2);
const out = path.resolve(args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--widths' && args[args.indexOf(a) - 1] !== '--steps' && args[args.indexOf(a) - 1] !== '--page' && args[args.indexOf(a) - 1] !== '--only' && args[args.indexOf(a) - 1] !== '--tag' && args[args.indexOf(a) - 1] !== '--at' && args[args.indexOf(a) - 1] !== '--sec' && args[args.indexOf(a) - 1] !== '--secn' && args[args.indexOf(a) - 1] !== '--wait') || 'qa/home-v3-agente/prints');
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const reduced = args.includes('--reduced'), intro = args.includes('--intro');
const widths = (opt('only') || opt('widths', '1440,1920,390,768')).split(',').map(Number);
const stepsWanted = Number(opt('steps', 14));
const atList = opt('at') ? opt('at').split(',').map(Number) : null; // posições de rolagem explícitas (px), ex.: --at 0,300,600
const page = opt('page', 'index.html');
const tag = opt('tag', '');
const dist = path.resolve(process.env.DIST || path.join(__dirname, '../../dist'));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.woff2':'font/woff2','.json':'application/json'};

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/favicon.ico')) { res.statusCode = 204; return res.end(); }
  const file = path.join(dist, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end(); }
  const size = fs.statSync(file).size, type = types[path.extname(file)] || 'application/octet-stream', range = req.headers.range;
  if (range) {
    const [a, b] = range.replace('bytes=', '').split('-'), start = Number(a), end = b ? Number(b) : size - 1;
    res.writeHead(206, {'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1});
    return fs.createReadStream(file, {start, end}).pipe(res);
  }
  res.writeHead(200, {'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes'});
  fs.createReadStream(file).pipe(res);
});

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  fs.mkdirSync(out, {recursive: true});
  const browser = await puppeteer.launch({headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--autoplay-policy=no-user-gesture-required']});
  const metrics = [];
  try {
    for (const width of widths) {
      const mobile = width <= 820, height = width >= 1440 ? (width >= 1920 ? 1080 : 900) : (width === 390 ? 844 : 1024);
      const p = await browser.newPage();
      const errors = [];
      p.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ' ' + r.url().replace(/^https?:\/\/[^\/]+/, '')); });
      p.on('pageerror', e => errors.push('pageerror: ' + e.message));
      p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push('console: ' + m.text().slice(0, 200)); });
      await p.setViewport({width, height, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile});
      if (reduced) await p.emulateMediaFeatures([{name: 'prefers-reduced-motion', value: 'reduce'}]);
      if (!intro) await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem('virtu:intro-seen', '1'); } catch {} });
      await p.goto(`${base}/${page}`, {waitUntil: 'networkidle2', timeout: 90000});
      await p.evaluate(() => document.fonts.ready);
      await sleep(intro ? 600 : (reduced ? 900 : 4800)); // espera a entrada da hero terminar
      const name = `${width}${reduced ? '-reduzido' : ''}${tag ? '-' + tag : ''}`;
      if (intro) { // quadros da abertura
        for (const t of [0, 700, 1500, 2300, 3200, 4200]) { await sleep(t ? 0 : 0); await p.screenshot({path: path.join(out, `${name}-abertura-${String(t).padStart(4, '0')}.png`)}); await sleep(800); }
        await p.waitForFunction(() => !document.documentElement.classList.contains('intro-pending'), {timeout: 15000}).catch(() => {});
        await sleep(800);
      }
      const total = await p.evaluate(() => document.documentElement.scrollHeight);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const sections = await p.evaluate(() => [...document.querySelectorAll('main section, .ed-opening')].map(s => ({id: s.id || s.className.split(' ')[0], top: Math.round(s.getBoundingClientRect().top + scrollY), h: Math.round(s.getBoundingClientRect().height)})));
      // pontos de rolagem: uniformes, mais o início de cada seção principal
      const stops = new Set();
      const secId = opt('sec');
      if (secId) { // só uma seção, N pontos de rolagem entre o topo dela e o fim
        const sec = sections.find(x => x.id === secId) || {top: 0, h: total}, n2 = Number(opt('secn', 6));
        for (let i = 0; i < n2; i++) stops.add(Math.max(0, Math.min(Math.round(sec.top - 60 + (sec.h - height + 60) * i / (n2 - 1)), total - height)));
      } else if (atList) atList.forEach(v => stops.add(Math.min(v, total - height)));
      else for (let i = 0; i < stepsWanted; i++) stops.add(Math.round((total - height) * i / (stepsWanted - 1)));
      let n = 0;
      for (const y of [...stops].sort((a, b) => a - b)) {
        // rola aos poucos para o movimento por rolagem (scrub) acompanhar
        const cur = await p.evaluate(() => scrollY), steps = Math.max(1, Math.ceil(Math.abs(y - cur) / 300));
        for (let s = 1; s <= steps; s++) { await p.evaluate(v => scrollTo(0, v), Math.round(cur + (y - cur) * s / steps)); await sleep(40); }
        await sleep(reduced ? 350 : Number(opt('wait', 900)));
        console.log("  parada", y); await p.screenshot({path: path.join(out, `${name}-${String(++n).padStart(2, '0')}-y${y}.png`)});
      }
      const imgs = await p.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth && i.getBoundingClientRect().width > 0).map(i => ({src: i.currentSrc.split('/').slice(-2).join('/'), nat: i.naturalWidth, shown: Math.round(i.getBoundingClientRect().width * devicePixelRatio)})).filter(i => i.shown > i.nat * 1.15).slice(0, 10));
      metrics.push({width, height, reduced, altura: total, estouroLateral: overflow, secoes: sections, imagensPequenasDemais: imgs, erros: errors});
      console.log(`${name}: altura ${total}px (${(total / height).toFixed(1)} telas), estouro lateral ${overflow}px, erros ${errors.length}, imagens ampliadas ${imgs.length}`);
      await p.close();
    }
  } finally { await browser.close(); server.close(); }
  fs.writeFileSync(path.join(out, `metrics${reduced ? '-reduzido' : ''}${tag ? '-' + tag : ''}.json`), JSON.stringify(metrics, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
