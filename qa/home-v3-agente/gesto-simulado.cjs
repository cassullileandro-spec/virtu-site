#!/usr/bin/env node
// Replay DETERMINISTICO (tempo virtual) do código de roda/trackpad de dist/home-v3.js: extrai o trecho "gesto de roda / trackpad"
// e o executa com eventos sintéticos (timeStamp virtual), sem navegador, imune à carga da máquina.
// Uso: node gesto-simulado.cjs [home-v3.js] [--json saida.json]   (padrão: ../../dist/home-v3.js)
const fs = require('fs'), path = require('path');
const file = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '../../dist/home-v3.js');
const code = fs.readFileSync(file, 'utf8');
const a = code.indexOf('// --- gesto de roda / trackpad ---'), b = code.indexOf('// --- teclado ---');
const M = new Function(code.slice(code.indexOf('const MOMENTOS = {'), code.indexOf('};', code.indexOf('const MOMENTOS = {')) + 2) + '; return MOMENTOS;')();
const mk = () => new Function('MOMENTOS', `
  const innerHeight = 1000; let engaged = true, hijacking = false, busy = false, index = 3; const LAST = 6; const state = {swaps: [], exits: 0, lockUntil: 0, now: 0};
  const release = () => { state.exits++; };
  const step = dir => { state.swaps.push([state.now, dir]); busy = true; state.lockUntil = state.now + MOMENTOS.TRAVA_TROCA_MS; };
  ${code.slice(a, b)}
  return {state, wheel: (t, dy) => { state.now = t; if (busy && t >= state.lockUntil) busy = false; onWheel({ctrlKey: false, deltaX: 0, deltaY: dy, deltaMode: 0, timeStamp: t, preventDefault() {}}); }};
`)(M);
// ---- gerador de perfis (mesmos do teste em Chrome) ----
let seed = 12345; const rand = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; const rnd = (x, y) => Math.round(x + rand() * (y - x));
const bell = (n, peak, ms, at = 0) => Array.from({length: n}, (_, i) => [at + i * ms / Math.max(1, n - 1), Math.max(1, Math.round(peak * Math.sin(Math.PI * (i + .5) / n)))]);
const decay = (n, from, ms, at = 0, noise = 0) => Array.from({length: n}, (_, i) => [at + i * ms / (n - 1), Math.max(1, Math.round(from * Math.pow(1 - i / n, 1.6) * (1 + noise * (rand() * 2 - 1))))]);
const ramp = (n, peak, ms, at = 0) => Array.from({length: n}, (_, i) => { const x = i / (n - 1), k = x < .1 ? x / .1 : Math.pow(1 - (x - .1) / .9, 1.6); return [at + x * ms, Math.max(1, Math.round(peak * k * (1 + .15 * (rand() * 2 - 1))))]; });
const tail = (n, ms, at, lo = 1, hi = 5) => Array.from({length: n}, (_, i) => [at + i * ms / (n - 1), rnd(lo, hi)]);
const gapAt = (evs, frac, ms) => { const i = Math.floor(evs.length * frac); return evs.map(([t, d], k) => [k >= i ? t + ms : t, d]); };
const jitter = (evs, lo, hi, stalls) => { let t = 0; const out = evs.map(([, d]) => { t += rnd(lo, hi); return [t, d]; }); for (const [frac, ms] of stalls) { const i = Math.floor(out.length * frac); for (let k = i; k < out.length; k++) out[k][0] += ms; } return out; };
const run = (evs, dir = 1) => { const g = mk(); for (const [t, d] of evs) g.wheel(1000 + t, dir * d); return g.state.swaps.length; };
const rows = []; const REP = 40;
const test = (name, gen, expect, reps = REP) => { const res = []; for (const dir of [1, -1]) for (let r = 0; r < reps; r++) res.push(run(gen(), dir)); const ok = res.every(x => x === expect); const dist = {}; res.forEach(x => dist[x] = (dist[x] || 0) + 1); rows.push({name, expect, runs: res.length, ok, dist}); };
// leve / médio
for (const [nm, f] of [['8 ev pico 25 / 150 ms', () => bell(8, 25, 150)], ['10 ev pico 12 / 200 ms', () => bell(10, 12, 200)], ['12 ev pico 6 / 250 ms', () => bell(12, 6, 250)], ['15 ev pico 4 / 220 ms', () => bell(15, 4, 220)], ['9 ev pico 8 / 180 ms', () => bell(9, 8, 180)]]) test('LEVE ' + nm, f, 1);
test('MÉDIO 25 ev pico 60 / 300 ms', () => bell(25, 60, 300), 1);
test('MÉDIO 40 ev subida+queda pico 90 / 600 ms', () => ramp(40, 90, 600), 1);
// roda de mouse
test('roda: 1 clique 100', () => [[0, 100]], 1);
test('roda: 10 cliques a 30 ms', () => Array.from({length: 10}, (_, i) => [i * 30, 100]), 1);
test('roda: 10 cliques a 100 ms', () => Array.from({length: 10}, (_, i) => [i * 100, 100]), 1);
test('roda: 2 cliques separados por 700 ms', () => [[0, 100], [700, 100]], 2);
test('roda: 2 rajadas de 5 cliques (30 ms), pausa 500 ms', () => [...Array.from({length: 5}, (_, i) => [i * 30, 100]), ...Array.from({length: 5}, (_, i) => [120 + 500 + i * 30, 100])], 2);
test('roda: 2 rajadas de 5 cliques (30 ms), pausa 800 ms', () => [...Array.from({length: 5}, (_, i) => [i * 30, 100]), ...Array.from({length: 5}, (_, i) => [120 + 800 + i * 30, 100])], 2);
test('roda: 2 rajadas de 8 cliques (40 ms), pausa 600 ms', () => [...Array.from({length: 8}, (_, i) => [i * 40, 120]), ...Array.from({length: 8}, (_, i) => [280 + 600 + i * 40, 120])], 2);
// forte
test('FORTE 60 ev 120→1 / 1,2 s', () => decay(75, 120, 1200), 1);
test('FORTE 120 ev 200→1 / 2,4 s', () => decay(120, 200, 2400), 1);
test('FORTE 200 ev pico 250 / 3,2 s', () => ramp(200, 250, 3200), 1);
test('FORTE cauda 300 ev 400→1 / 5 s ruído ±25%', () => decay(300, 400, 5000, 0, .25), 1);
test('FORTE arremesso 12 ev de 300 + cauda 2 s', () => [...bell(12, 300, 100), ...decay(120, 120, 2000, 140)], 1);
// engasgos no meio da cauda
for (const [nm, mk2] of [['200 ev/3,2 s', () => ramp(200, 250, 3200)], ['cauda 300 ev/5 s', () => decay(300, 400, 5000, 0, .25)]]) {
  for (const X of [400, 600, 800, 1000]) for (const P of [.02, .05, .1, .25, .4, .55, .7, .85]) test(`ENGASGO ${nm}: ${X} ms em ${Math.round(P * 100)}%`, () => gapAt(mk2(), P, X), 1, 10);
  test(`ALEATÓRIO ${nm}: intervalos 5–40 ms + 2 engasgos 400–800 ms`, () => jitter(mk2(), 5, 40, [[.05 + rand() * .3, rnd(400, 800)], [.4 + rand() * .45, rnd(400, 800)]]), 1, 100);
  test(`ALEATÓRIO ${nm}: intervalos 5–40 ms, 3 engasgos 300–1200 ms`, () => jitter(mk2(), 5, 40, [[.05 + rand() * .2, rnd(300, 1200)], [.3 + rand() * .2, rnd(300, 1200)], [.6 + rand() * .3, rnd(300, 1200)]]), 1, 100);
}
// resto de inércia
test('RESTO: gesto médio + cauda 1–5 px por 1 s', () => [...bell(20, 90, 300), ...tail(60, 1000, 320)], 1);
test('RESTO: gesto forte + cauda 1–5 px por 1,5 s', () => [...decay(60, 120, 900), ...tail(40, 1500, 940)], 1);
test('RESTO: só toque residual (6 ev de 1–2 px)', () => tail(6, 120, 0, 1, 2), 0);
test('RESTO: só cauda 1–3 px por 1 s', () => tail(60, 1000, 0, 1, 3), 0);
test('RESTO: 2 toques soltos de 5 px a 300 ms', () => [[0, 5], [300, 5]], 0);
// dois gestos com pausa natural
for (const P of [400, 500, 600]) test(`DOIS gestos médios, pausa ${P} ms`, () => [...bell(15, 40, 250), ...bell(15, 40, 250, 250 + P)], 2);
test('DOIS gestos fortes c/ inércia 700 ms, pausa 500 ms', () => [...ramp(60, 150, 700), ...ramp(60, 150, 700, 1200)], 2);
test('DOIS gestos leves (10 ev pico 12 / 200 ms), pausa 500 ms', () => [...bell(10, 12, 200), ...bell(10, 12, 200, 700)], 2);
test('DOIS gestos fortes (inércia que zera), pausa 600 ms', () => [...decay(80, 150, 1000), ...decay(80, 150, 1000, 1600)], 2);
// inversão de sentido
test('inversão: forte ↓ e, 600 ms depois, forte ↑ (conta como 2)', () => { const g = mk(); for (const [t, d] of ramp(60, 150, 700)) g.wheel(1000 + t, d); for (const [t, d] of ramp(60, 150, 700, 1300)) g.wheel(1000 + t, -d); return {length: 0, swaps: g.state.swaps}; }, 2, 0);
// menor pausa entre dois gestos médios que rende 2 trocas
const minGap = []; for (const P of [50, 100, 150, 200, 250, 300, 350, 400, 450, 500]) minGap.push([P, run([...bell(15, 40, 250), ...bell(15, 40, 250, 250 + P)])]);
const out = {arquivo: file, constantes: M, linhas: rows, menorPausa: minGap};
const bad = rows.filter(r => !r.ok);
for (const r of rows) console.log(`${r.ok ? 'OK ' : 'XX '} ${r.name.padEnd(66)} esperado ${r.expect}  rodadas ${String(r.runs).padStart(3)}  distribuição ${JSON.stringify(r.dist)}`);
console.log('pausa entre gestos médios (250 ms) → trocas:', JSON.stringify(minGap));
console.log(`\n${rows.length - bad.length}/${rows.length} perfis OK (${rows.reduce((s, r) => s + r.runs, 0)} rodadas) — ${file}`);
const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(out, null, 1));
