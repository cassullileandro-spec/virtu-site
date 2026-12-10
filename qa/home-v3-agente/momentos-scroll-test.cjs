#!/usr/bin/env node
// Mede o comportamento de rolagem dos "Sete momentos" em Chrome sem janela: gesto -> quantos capítulos avançaram.
// Uso: node qa/home-v3-agente/momentos-scroll-test.cjs [pasta-de-prints] [--frames]
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core');
const dist = path.resolve(__dirname, '../../dist');
const out = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, 'prints'));
fs.mkdirSync(out, {recursive: true});
const frames = process.argv.includes('--frames');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2'};
const server = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (q.url.startsWith('/favicon')) { r.statusCode = 204; return r.end(); }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
  const size = fs.statSync(f).size, range = q.headers.range, type = types[path.extname(f)] || 'application/octet-stream';
  if (range) { const [a, b] = range.replace('bytes=', '').split('-'), s = +a, e = b ? +b : size - 1; r.writeHead(206, {'Content-Type': type, 'Content-Range': `bytes ${s}-${e}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1}); return fs.createReadStream(f, {start: s, end: e}).pipe(r); }
  r.writeHead(200, {'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes'}); fs.createReadStream(f).pipe(r);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rows = [];
// grava quadros sem travar a página (screencast), para a sequência de entrada/saída
const record = async (page, prefix, action, keep = 9) => {
  const cdpS = await page.createCDPSession(); const got = [];
  cdpS.on('Page.screencastFrame', async f => { got.push(Buffer.from(f.data, 'base64')); cdpS.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {}); });
  await cdpS.send('Page.startScreencast', {format: 'jpeg', quality: 70, everyNthFrame: 3});
  await action();
  await cdpS.send('Page.stopScreencast'); await cdpS.detach();
  const n = got.length, picks = [...new Set(Array.from({length: keep}, (_, i) => Math.round(i * (n - 1) / (keep - 1))))];
  picks.forEach((k, i) => fs.writeFileSync(`${out}/${prefix}-${String(i + 1).padStart(2, '0')}.jpg`, got[k]));
  return n;
};
const log = (g, from, dir, got, expect, extra = '') => { const ok = got === expect; rows.push({g, from, dir, got, expect, ok, extra}); console.log(`${ok ? 'OK ' : 'XX '} ${g.padEnd(44)} de ${from} ${dir > 0 ? '↓' : '↑'} → ${got}${extra ? ' ' + extra : ''}`); };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await puppeteer.launch({executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox']});
  const errors = [];
  const open = async (opts) => {
    const p = await browser.newPage();
    await p.setViewport(opts);
    p.on('pageerror', e => errors.push(opts.width + ' ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(opts.width + ' ' + m.text()); });
    await p.goto(base + '/index.html', {waitUntil: 'networkidle2', timeout: 90000});
    await sleep(4800);
    return p;
  };
  const cur = p => p.evaluate(() => { const c = document.querySelector('.ed-mv.is-current .ed-n'); return c ? +c.textContent : -1; });
  const geo = p => p.evaluate(() => { const s = document.querySelector('.mom-stage').getBoundingClientRect(); return {y: Math.round(scrollY), top: Math.round(s.top), bottom: Math.round(s.bottom), h: innerHeight}; });
  const alignTop = async p => { await p.evaluate(() => { const s = document.querySelector('.mom-stage'); window.scrollTo({top: s.getBoundingClientRect().top + scrollY - 48, behavior: 'instant'}); }); await sleep(600); };
  const setChapter = async (p, k) => { await alignTop(p); await p.evaluate(k => document.querySelectorAll('.mom-marks button')[k - 1].click(), k); await sleep(1700); };
  const cdp = async p => p.createCDPSession();
  const wheel = (c, dy) => c.send('Input.dispatchMouseEvent', {type: 'mouseWheel', x: 700, y: 450, deltaX: 0, deltaY: dy});
  const swipe = async (c, dir, n = 60, ms = 1200) => { for (let i = 0; i < n; i++) { await wheel(c, dir * Math.max(1, Math.round(120 * (1 - i / (n - 1))))); await sleep(ms / n); } };
  const clicks = async (c, dir, n, gap) => { for (let i = 0; i < n; i++) { await wheel(c, dir * 100); await sleep(gap); } };

  // ---------------- desktop 1440 ----------------
  const p = await open({width: 1440, height: 900});
  const c = await cdp(p);
  await p.mouse.move(700, 450);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log('1440: altura', total, 'estouro lateral', overflow);
  const trials = async (name, dirs, starts, fn, wait = 1800) => {
    for (const dir of dirs) for (const k of starts) {
      if ((dir > 0 && k === 7) || (dir < 0 && k === 1)) continue; // pontas testadas à parte
      await setChapter(p, k); const before = await cur(p); await fn(dir); await sleep(wait); const after = await cur(p);
      log(name, before, dir, Math.abs(after - before), 1);
    }
  };
  const starts = [1, 3, 4, 6, 7];
  await trials('roda: 1 clique (deltaY 100)', [1, -1], starts, d => clicks(c, d, 1, 0));
  await trials('roda: 10 cliques seguidos (30 ms)', [1, -1], starts, d => clicks(c, d, 10, 30));
  await trials('roda: 10 cliques lentos (100 ms)', [1, -1], [2, 5], d => clicks(c, d, 10, 100));
  await trials('trackpad inércia: 60 eventos 120→1 em 1,2 s', [1, -1], starts, d => swipe(c, d));
  await trials('trackpad inércia forte: 120 eventos 200→1 em 2,4 s', [1, -1], [2, 5], d => swipe(c, d, 120, 2400), 3000);
  { await setChapter(p, 1); await swipe(c, 1); await sleep(700); await swipe(c, 1); await sleep(1800);
    log('trackpad: 2 gestos separados (pausa 700 ms)', 1, 1, await cur(p) - 1, 2); }
  for (const [name, key] of [['PageDown/PageUp', null], ['Seta ↓/↑', null], ['Espaço / Shift+Espaço', null]]) {
    for (const dir of [1, -1]) for (const k of [2, 5]) {
      await setChapter(p, k); const before = await cur(p);
      if (name.startsWith('Page')) await p.keyboard.press(dir > 0 ? 'PageDown' : 'PageUp');
      else if (name.startsWith('Seta')) await p.keyboard.press(dir > 0 ? 'ArrowDown' : 'ArrowUp');
      else { if (dir < 0) await p.keyboard.down('Shift'); await p.keyboard.press('Space'); if (dir < 0) await p.keyboard.up('Shift'); }
      await sleep(1800); log('teclado: ' + name, before, dir, Math.abs((await cur(p)) - before), 1);
    }
  }
  for (const dir of [1, -1]) { // tecla segurada (repetição)
    await setChapter(p, 3); const before = await cur(p);
    for (let i = 0; i < 12; i++) { await p.keyboard.down(dir > 0 ? 'ArrowDown' : 'ArrowUp'); await sleep(35); }
    await p.keyboard.up(dir > 0 ? 'ArrowDown' : 'ArrowUp'); await sleep(1800);
    log('teclado: seta segurada (12 repetições)', before, dir, Math.abs((await cur(p)) - before), 1);
  }
  // clique na linha do tempo
  for (const [from, to] of [[1, 6], [6, 2], [3, 4]]) {
    await setChapter(p, from); await p.evaluate(k => document.querySelectorAll('.mom-marks button')[k - 1].click(), to); await sleep(1700);
    log(`linha do tempo: clicar ${String(to).padStart(2, '0')}`, from, to > from ? 1 : -1, await cur(p), to);
  }
  // pontas: sair sem prender
  await setChapter(p, 7); await swipe(c, 1); await sleep(1500);
  let g = await geo(p); const exitedDown = g.top < 48 - 20;
  log('saída pelo 7º (↓): rolou para a página', 7, 1, exitedDown ? 'saiu' : 'preso', 'saiu', `(topo do palco ${g.top}px)`);
  await clicks(c, 1, 5, 120); await sleep(900); const g2 = await geo(p);
  log('  gesto seguinte continua rolando (sem grudar)', 7, 1, g2.y > g.y + 200 ? 'rolou' : 'grudou', 'rolou', `(y ${g.y}→${g2.y})`);
  await setChapter(p, 1); await clicks(c, -1, 3, 0); await sleep(1200);
  g = await geo(p);
  log('saída pelo 1º (↑): rolou para a página', 1, -1, g.top > 48 + 20 ? 'saiu' : 'preso', 'saiu', `(topo do palco ${g.top}px)`);
  await clicks(c, -1, 5, 120); await sleep(900); const g3 = await geo(p);
  log('  gesto seguinte continua rolando (sem grudar)', 1, -1, g3.y < g.y - 200 ? 'rolou' : 'grudou', 'rolou', `(y ${g.y}→${g3.y})`);
  // entrada por cima (rolando para baixo) e por baixo
  const stageAbs = await p.evaluate(() => document.querySelector('.mom-stage').getBoundingClientRect().top + scrollY);
  await p.evaluate(y => window.scrollTo({top: y, behavior: 'instant'}), stageAbs - 1100); await sleep(700);
  const rec = fn => frames ? record(p, fn.prefix, fn.run) : fn.run();
  await rec({prefix: '1440-entrada-por-cima', run: async () => { await swipe(c, 1, 60, 1200); await sleep(1500); }});
  g = await geo(p); const cc = await cur(p);
  log('entrada por cima (↓): palco alinha no cap. 01', 0, 1, cc === 1 && Math.abs(g.top - 48) <= 2 ? 'alinhado' : 'errado', 'alinhado', `(capítulo ${cc}, topo ${g.top}px)`);
  // desce até o 7º, sai, e volta por baixo
  for (let k = 0; k < 6; k++) { await swipe(c, 1, 30, 400); await sleep(1100); }
  const at7 = await cur(p);
  await rec({prefix: '1440-saida-pelo-07', run: async () => { await swipe(c, 1, 40, 800); await sleep(900); }});
  g = await geo(p);
  log('seis gestos levam ao 07; o sétimo sai da seção', at7, 1, at7 === 7 && g.top < 28 ? 'ok' : 'errado', 'ok', `(topo do palco ${g.top}px)`);
  await p.evaluate(() => window.scrollTo({top: scrollY + 600, behavior: 'instant'})); await sleep(500);
  await rec({prefix: '1440-volta-por-baixo', run: async () => { await swipe(c, -1, 60, 1200); await sleep(1500); }});
  g = await geo(p); const c2 = await cur(p);
  log('entrada por baixo (↑): palco alinha no cap. 07', 7, -1, c2 === 7 && Math.abs(g.top - 48) <= 2 ? 'alinhado' : 'errado', 'alinhado', `(capítulo ${c2}, topo ${g.top}px)`);
  // troca 03 → 04 → 05 (papel → vermelho → papel) em quadros
  if (frames) {
    await setChapter(p, 3);
    await record(p, '1440-troca-03-04', async () => { await clicks(c, 1, 1, 0); await sleep(1300); }, 8);
    await record(p, '1440-troca-04-05', async () => { await clicks(c, 1, 1, 0); await sleep(1300); }, 8);
  }
  await p.close();

  // ---------------- tablet 768 (toque) ----------------
  const t = await open({width: 768, height: 1024, hasTouch: true, isMobile: true});
  const ct = await cdp(t);
  const tcur = () => cur(t);
  const tAlign = async () => { await t.evaluate(() => { const s = document.querySelector('.mom-stage'); window.scrollTo({top: s.getBoundingClientRect().top + scrollY - 48, behavior: 'instant'}); }); await sleep(600); };
  const tSet = async k => { await tAlign(); await t.evaluate(k => document.querySelectorAll('.mom-marks button')[k - 1].click(), k); await sleep(1700); };
  const touchSwipe = async (dir, dist, speed) => ct.send('Input.synthesizeScrollGesture', {x: 384, y: 600, yDistance: -dir * dist, speed, gestureSourceType: 'touch'});
  for (const dir of [1, -1]) for (const k of [2, 4, 6]) {
    await tSet(k); const before = await tcur(); await touchSwipe(dir, 500, 3000); await sleep(1800);
    log('toque 768: swipe forte (500 px, 3000 px/s)', before, dir, Math.abs((await tcur()) - before), 1);
  }
  await t.close();

  // ---------------- celular 390 (carrossel) ----------------
  const m = await open({width: 390, height: 844, hasTouch: true, isMobile: true});
  const cm = await cdp(m);
  const mcur = () => m.evaluate(() => [...document.querySelectorAll('.mom-seg button')].findIndex(b => b.getAttribute('aria-current') === 'true') + 1);
  await m.evaluate(() => { const s = document.querySelector('#momentos'); window.scrollTo({top: s.getBoundingClientRect().top + scrollY - 60, behavior: 'instant'}); }); await sleep(900);
  const lstart = async k => { await m.evaluate(k => { const l = document.querySelector('.mom-list'); l.scrollTo({left: document.querySelectorAll('.ed-mv')[k - 1].offsetLeft - 24, behavior: 'instant'}); }, k); await sleep(800); };
  const hswipe = async (dir, dist, speed) => cm.send('Input.synthesizeScrollGesture', {x: 260, y: 400, xDistance: -dir * dist, speed, gestureSourceType: 'touch'});
  for (const dir of [1, -1]) for (const k of [2, 4, 6]) {
    await lstart(k); const before = await mcur(); await hswipe(dir, 700, 3500); await sleep(1500);
    log('celular 390: swipe forte (700 px, 3500 px/s)', before, dir, Math.abs((await mcur()) - before), 1);
  }
  for (const dir of [1, -1]) { await lstart(3); const before = await mcur(); await hswipe(dir, 120, 400); await sleep(1500); log('celular 390: swipe curto e lento', before, dir, Math.abs((await mcur()) - before), 1); }
  const mo = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log('390: estouro lateral', mo, 'altura', await m.evaluate(() => document.documentElement.scrollHeight));
  await m.close();
  console.log('\nERROS DE CONSOLE:', errors.length ? errors : 'nenhum');
  const bad = rows.filter(r => !r.ok);
  console.log(`\n${rows.length - bad.length}/${rows.length} ok`, bad.length ? 'FALHAS: ' + bad.map(r => r.g + ' de ' + r.from).join(' | ') : '');
  fs.writeFileSync(path.join(out, 'resultado-rolagem.json'), JSON.stringify({rows, errors, altura1440: total, estouro1440: overflow}, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
