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
  // Eventos de roda REAIS via CDP, disparados sem esperar a resposta de cada um (esperar deixa ~50–130 ms entre eventos no
  // Chrome sem janela, bem mais lento que um trackpad de verdade); o espaçamento medido na página fica em ~17 ms.
  const fire = async (c, evs, dir) => { const t0 = Date.now(), ps = []; for (const [t, dy] of evs) { const w = t - (Date.now() - t0); if (w > 0) await sleep(w); ps.push(c.send('Input.dispatchMouseEvent', {type: 'mouseWheel', x: 700, y: 450, deltaX: 0, deltaY: dir * dy})); } await Promise.all(ps); };
  const swipe = (c, dir, n = 60, ms = 1200) => fire(c, Array.from({length: n}, (_, i) => [i * ms / (n - 1), Math.max(1, Math.round(120 * (1 - i / (n - 1))))]), dir);
  const clicks = (c, dir, n, gap) => fire(c, Array.from({length: n}, (_, i) => [i * gap, 100]), dir);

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
  // ---- v3e: perfis simulados de trackpad (eventos reais via CDP, ~17 ms entre eventos) ----
  await p.evaluate(() => { window.__t0 = 0; window.__swapAt = null; window.__ts = []; addEventListener('wheel', e => window.__ts.push(e.timeStamp), {capture: true, passive: true}); new MutationObserver(() => { window.__swapAt = window.__swapAt || performance.now(); }).observe(document.querySelector('.mom-list'), {subtree: true, attributes: true, attributeFilter: ['class']}); });
  const rnd = (a, b) => Math.round(a + Math.random() * (b - a));
  const bell = (n, peak, ms, at = 0) => Array.from({length: n}, (_, i) => [at + i * ms / Math.max(1, n - 1), Math.max(1, Math.round(peak * Math.sin(Math.PI * (i + .5) / n)))]);
  const decay = (n, from, ms, at = 0, noise = 0) => Array.from({length: n}, (_, i) => [at + i * ms / (n - 1), Math.max(1, Math.round(from * Math.pow(1 - i / n, 1.6) * (1 + noise * (Math.random() * 2 - 1))))]);
  const ramp = (n, peak, ms, at = 0) => Array.from({length: n}, (_, i) => { const x = i / (n - 1), k = x < .1 ? x / .1 : Math.pow(1 - (x - .1) / .9, 1.6); return [at + x * ms, Math.max(1, Math.round(peak * k * (1 + .15 * (Math.random() * 2 - 1))))]; });
  const tail = (n, ms, at, lo = 1, hi = 5) => Array.from({length: n}, (_, i) => [at + i * ms / (n - 1), rnd(lo, hi)]);
  const synth = async (evs, dir) => { await p.evaluate(() => { window.__t0 = performance.now(); window.__swapAt = null; window.__ts = []; }); await fire(c, evs, dir); };
  const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
  const strace = async (name, dirs, ks, evsFn, expect = 1, wait = 1800) => {
    if (ONLY && !ONLY.test(name)) return;
    for (let rep = 0; rep < +(process.env.REP || 1); rep++) for (const dir of dirs) for (const k of ks) {
      if ((dir > 0 && k === 7) || (dir < 0 && k === 1)) continue;
      await setChapter(p, k); const before = await cur(p); await synth(evsFn(), dir); await sleep(wait); const after = await cur(p);
      const lat = await p.evaluate(() => window.__swapAt ? Math.round(window.__swapAt - window.__t0) : -1);
      const mg = await p.evaluate(() => Math.round(Math.max(0, ...window.__ts.slice(1).map((v, i) => v - window.__ts[i]))));
      log(name, before, dir, Math.abs(after - before), expect, `(${expect ? 'troca ' + lat + ' ms após o 1º evento; ' : ''}maior intervalo entre eventos ${mg} ms)`);
    }
  };
  const K = [2, 4, 6];
  // (1) leve e curto
  for (const [nm, fn] of [['8 ev, pico 25, 150 ms', () => bell(8, 25, 150)], ['10 ev, pico 12, 200 ms', () => bell(10, 12, 200)], ['12 ev, pico 6, 250 ms', () => bell(12, 6, 250)], ['15 ev, pico 4, 220 ms', () => bell(15, 4, 220)], ['9 ev, pico 8, 180 ms', () => bell(9, 8, 180)]]) await strace('LEVE ' + nm, [1, -1], K, fn);
  // (2) médio
  await strace('MÉDIO 25 ev, pico 60, 300 ms', [1, -1], K, () => bell(25, 60, 300));
  await strace('MÉDIO 40 ev subida+queda, pico 90, 600 ms', [1, -1], K, () => ramp(40, 90, 600));
  // (3) forte com inércia longa
  await strace('FORTE 200 ev, pico 250, 3,2 s (inércia longa)', [1, -1], K, () => ramp(200, 250, 3200), 1, 3600);
  await strace('FORTE 60 ev 120→1 em 1,2 s', [1, -1], K, () => decay(75, 120, 1200));
  await strace('FORTE cauda 300 ev 400→1 em 5 s, ruído ±25%', [1, -1], [2, 5], () => decay(300, 400, 5000, 0, .25), 1, 3600);
  await strace('FORTE arremesso 12 ev de 300 + cauda 2 s', [1, -1], [2, 5], () => [...bell(12, 300, 100), ...decay(120, 120, 2000, 140)], 1, 3600);
  // (3b) v3e2: engasgos no MEIO da cauda de inércia (onde falhou): pausa X ms inserida em P% do gesto; e intervalos aleatórios
  const gapAt = (evs, frac, ms) => { const i = Math.floor(evs.length * frac); return evs.map(([t, d], k) => [k >= i ? t + ms : t, d]); };
  const jitter = (evs, lo, hi, stalls) => { let t = 0; const out = evs.map(([, d]) => { t += rnd(lo, hi); return [t, d]; }); for (const [frac, ms] of stalls) { const i = Math.floor(out.length * frac); for (let k = i; k < out.length; k++) out[k][0] += ms; } return out; };
  for (const [nm, mk, n] of [['200 ev/3,2 s', () => ramp(200, 250, 3200), 200], ['cauda 300 ev/5 s', () => decay(300, 400, 5000, 0, .25), 300]]) {
    for (const X of [400, 600, 800]) for (const P of [.1, .4, .7]) await strace(`ENGASGO ${nm}: ${X} ms em ${P * 100}%`, [1, -1], [3], () => gapAt(mk(), P, X), 1, 3600);
    await strace(`ALEATÓRIO ${nm}: intervalos 5–40 ms + 2 engasgos 400–800 ms`, [1, -1], [3], () => jitter(mk(), 5, 40, [[.15 + Math.random() * .2, rnd(400, 800)], [.5 + Math.random() * .3, rnd(400, 800)]]), 1, 3800);
  }
  // (4) resto de inércia depois da troca: cauda de eventos pequenos (1–5 px) por ~1 s e toques residuais
  await strace('RESTO: gesto médio + cauda 1–5 px por 1 s', [1, -1], K, () => [...bell(20, 90, 300), ...tail(60, 1000, 320)], 1, 2400);
  await strace('RESTO: gesto forte + cauda 1–5 px por 1,5 s (esparsa, 40 ms)', [1, -1], K, () => [...decay(60, 120, 900), ...tail(40, 1500, 940)], 1, 2800);
  await strace('RESTO: só toque residual (6 ev de 1–2 px)', [1, -1], K, () => tail(6, 120, 0, 1, 2), 0);
  await strace('RESTO: 2 toques soltos de 5 px a 300 ms', [1, -1], K, () => [[0, 5], [300, 5]], 0);
  // (5) dois gestos com pausa natural (pausa = depois do fim do 1º gesto)
  for (const P of [400, 500, 600]) await strace(`DOIS gestos médios, pausa ${P} ms`, [1, -1], [3], () => [...bell(15, 40, 250), ...bell(15, 40, 250, 250 + P)], 2, 2200);
  await strace('DOIS gestos fortes c/ inércia 700 ms, pausa 500 ms', [1, -1], [3], () => [...ramp(60, 150, 700), ...ramp(60, 150, 700, 1200)], 2, 2400);
  // tempo mínimo entre duas trocas: gesto médio (250 ms), pausa P, gesto médio
  const minGap = {};
  for (const dir of ONLY ? [] : [1, -1]) for (const P of [100, 200, 250, 300, 350, 400, 450, 500]) {
    await setChapter(p, 4); const before = await cur(p);
    await synth([...bell(15, 40, 250), ...bell(15, 40, 250, 250 + P)], dir); await sleep(1800);
    const key = dir > 0 ? '↓' : '↑'; (minGap[key] = minGap[key] || []).push([P, Math.abs(await cur(p) - before)]);
  }
  console.log('Pausa entre gestos médios (250 ms cada) → capítulos avançados:', JSON.stringify(minGap));
  if (!ONLY) for (const key of Object.keys(minGap)) { const first = minGap[key].find(([, d]) => d === 2); rows.push({g: 'menor pausa entre dois gestos que ainda rende 2 trocas ' + key, from: 4, dir: key === '↓' ? 1 : -1, got: first ? first[0] : 'nenhuma', expect: '≤ 400 ms', ok: !!first && first[0] <= 400, extra: JSON.stringify(minGap[key])}); }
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
  await rec({prefix: '1440-entrada-por-cima', run: async () => { await fire(c, [...decay(60, 120, 1200), ...tail(60, 1000, 1230)], 1); await sleep(1500); }}); // rolagem com inércia + cauda de 1–5 px por 1 s, sem pausa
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
