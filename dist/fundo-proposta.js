/* Fundo animado da seção "Leve a Veridiana para o seu evento" (#proposta): ondas em WebGL2, atrás do texto e do formulário.
   Baseado em React Bits "Gradient Waves" (MIT + Commons Clause), © David Haz. https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
   Portado para JS puro (sem React, sem bundler) e simplificado para a Virtù: sem mouse, sem clique, sem abertura animada.
   Regras da casa:
   - prefers-reduced-motion: um quadro parado (nada se mexe); se mudar a preferência, liga/desliga na hora;
   - sem botão de pausa; pausa sozinho fora da tela e com a aba oculta;
   - sem WebGL2 (ou se o contexto cair): nenhum canvas, fica o vermelho sólido #990d17 da seção;
   - símbolo da Virtù (assets/simbolo-virtu.svg, extraído do SVG oficial da logo): aparece nas cristas da onda, dentro do próprio shader; parado/sem WebGL2 fica estático e discreto;
   - custo: dpr até 1,5 (1 no celular), menos passos no celular e resolução que baixa sozinha se o aparelho não sustentar ~30 fps. */
(() => {
  const section = document.querySelector('.ed-prop');
  if (!section) return;

  const COLORS = {horizon: '#990d17', wave: '#b3141f', crest: '#d6b477', background: '#990d17'};
  const P = {speed: 0.3, amplitude: 2.5, waveScale: 0.6, waveRatio: 0.9, swell: 35, turbulence: 20, tilt: 64, zoom: 1,
    height: 5.5, fogDepth: 15, relief: 1, lightAngle: 120, sheen: 0, brightness: 1, grain: 0.2};
  const CAMERA_HEIGHT = 30;
  const mobileQuery = matchMedia('(max-width: 700px)');
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');

  const VERTEX = `#version 300 es
in vec2 aPosition;
void main(){gl_Position=vec4(aPosition,0.0,1.0);}`;

  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uClock;
uniform float uAmplitude;
uniform float uWaveScale;
uniform float uWaveRatio;
uniform float uSwell;
uniform float uTurbulence;
uniform float uHeight;
uniform float uTilt;
uniform float uZoom;
uniform float uFogDepth;
uniform float uBrightness;
uniform float uGrain;
uniform vec3 uHorizon;
uniform vec3 uWave;
uniform vec3 uCrest;
uniform vec3 uBackground;
uniform vec3 uSun;
uniform float uRelief;
uniform float uSheen;
uniform float uSteps;
uniform float uStride;
uniform sampler2D uMask;
uniform vec4 uLogo;
uniform float uLogoOn;
uniform float uLogoMin;
out vec4 outColor;
const float FAR = 4000.0;
float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 surface(vec2 xy){
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(uTime / 0.130, uTime / 0.810, uTime / 0.200, uTime / 0.710);
  float a = xy.x + tc.x;
  float swellPhase = (xy.y + a) / 20.0 + tc.y;
  float bend = uSwell * cos(swellPhase) / 20.0;
  float mx = a + uSwell * sin(swellPhase);
  float crossPhase = xy.x / 23.0 + tc.w;
  float my = xy.y - tc.z + uTurbulence * cos(crossPhase);
  float twist = -uTurbulence * sin(crossPhase) / 23.0;
  float cx = cos(mx * freq.x);
  float cy = cos(my * freq.y);
  float h = (sin(mx * freq.x) + sin(my * freq.y)) * uAmplitude + uHeight;
  float dx = uAmplitude * (freq.x * cx * (1.0 + bend) + freq.y * cy * twist);
  float dy = uAmplitude * (freq.x * cx * bend + freq.y * cy);
  return vec3(h, dx, dy);
}
float march(vec3 origin, vec3 dir){
  float dist = 0.0;
  for (int i = 0; i < 128; i++) {
    if (float(i) >= uSteps) break;
    float gap = origin.z + dist * dir.z - surface(origin.xy + dist * dir.xy).x;
    if (abs(gap) < 0.002 * dist + 0.01) break;
    dist += uStride * gap;
    if (!(abs(dist) < FAR)) return FAR;
  }
  return dist;
}
void main(){
  float c; float s;
  float vfov = (3.14159 / 2.3) / max(uZoom, 0.05);
  vec3 cam = vec3(0.0, 0.0, ${CAMERA_HEIGHT.toFixed(1)});
  vec2 uv = gl_FragCoord.xy / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;
  uv.y *= -1.0;
  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot); s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  dir = mat3(nuv.x, -nuv.y, 0.0, nuv.y, nuv.x, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt); s = sin(uTilt);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
  float dist = march(cam, dir);
  vec3 pos = cam + dist * dir;
  vec3 field = surface(pos.xy);
  vec3 view = -dir;
  float crest = clamp((field.x - uHeight) / max(2.0 * uAmplitude, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 body = mix(uWave, uCrest, smoothstep(0.45, 1.0, crest) * 0.5);
  vec3 normal = normalize(vec3(-field.yz * (1.0 + 1.5 * uRelief), 1.0));
  float diffuse = clamp(dot(normal, uSun) * 0.5 + 0.5, 0.0, 1.0);
  float lightness = mix(1.0, diffuse * diffuse * (3.0 - 2.0 * diffuse), uRelief);
  float sheen = pow(clamp(dot(normal, normalize(uSun + view)), 0.0, 1.0), 14.0) * uSheen * (0.4 + 0.6 * uRelief);
  float rim = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);
  float haze = 1.0 - exp(-dist / (uFogDepth * 5.0));
  float alpha = 1.0 - smoothstep(0.35, 1.0, haze);
  vec3 lit = mix(uHorizon * 0.18, body, lightness) + uCrest * sheen;
  lit = mix(lit, uHorizon, rim * 0.15 * uRelief);
  vec3 col = clamp(mix(lit, uHorizon, smoothstep(0.0, 1.0, haze)) * 0.85 * uBrightness, 0.0, 1.0);
  float grain = (hash(gl_FragCoord.xy + fract(uClock) * 64.0) - 0.5) * uGrain;
  alpha = clamp(alpha * (1.0 + grain), 0.0, 1.0);
  vec3 outRgb = mix(uBackground, col, alpha);
  if (uLogoOn > 0.001) {
    // símbolo da logo como máscara: a luz da onda o revela (cristas) e só a luz (cristas) decide o quanto aparece; o contorno fica nítido
    vec2 frag = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
    vec2 luv = (frag - uLogo.xy) / uLogo.zw;
    vec2 gx = dFdx(luv), gy = dFdy(luv); // derivadas fora do if (mipmap correto)
    vec2 wuv = luv; // sem ondulação da máscara: a normal da onda salta nas silhuetas e serrilhava/rasgava o contorno; o símbolo só aparece/some com a luz
    if (luv.x > 0.0 && luv.y > 0.0 && luv.x < 1.0 && luv.y < 1.0) {
      float m = textureGrad(uMask, clamp(wuv, 0.0, 1.0), gx, gy).a;
      float lit2 = smoothstep(0.30, 0.92, crest * 0.55 + lightness * 0.5);
      float k = m * mix(uLogoMin, 0.85, lit2) * uLogoOn; // uLogoOn 0..1: fade de entrada do realce
      vec3 tint = vec3(0.98, 0.90, 0.74);
      outRgb = 1.0 - (1.0 - outRgb) * (1.0 - tint * k); // mescla tipo "screen"
    }
  }
  outColor = vec4(outRgb, 1.0);
}`;

  // símbolo embutido (idêntico a assets/simbolo-virtu.svg): máscara estática e textura não dependem de requisição de rede (que fica atrás das fotos)
  const SYM_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="496" viewBox="96 106 320 248"><style>.cls-1{fill:#fff}</style><g><g><path class="cls-1" d="M387.92,107.58h-83.19c-.44,0-.79.36-.79.79v4.54c0,.44.36.79.79.79h10.05c10.8,0,17.97,11.19,13.45,21l-71.29,154.64c-.22.47-.88.47-1.1,0l-71.29-154.64c-4.52-9.81,2.64-21,13.45-21h9.52c.73,0,1.32-.59,1.32-1.32v-3.48c0-.73-.59-1.32-1.32-1.32h-82.13c-.73,0-1.32.59-1.32,1.32v3.48c0,.73.59,1.32,1.32,1.32h1.23c11.32,0,21.61,6.59,26.35,16.87l88.58,192.15,12.69,27.52c.85,1.83,3.45,1.83,4.3,0l12.69-27.52,88.58-192.14c4.74-10.28,15.03-16.87,26.35-16.87h1.76c.44,0,.79-.36.79-.79v-4.54c0-.44-.36-.79-.79-.79Z"/><path class="cls-1" d="M256.38,205.09c-6.05-52.1-50.85-74.79-50.85-74.79l49.35,107.22c.59,1.28,2.4,1.28,2.99,0l49.36-107.22s-44.8,22.7-50.85,74.79Z"/><circle class="cls-1" cx="256.38" cy="130.29" r="13.72"/></g><g><path class="cls-1" d="M334,254.59h0c32.05-12,67.76,4.25,79.77,36.3h0s0,0,0,0c-32.05,12-67.76-4.25-79.77-36.3h0Z"/><g><path class="cls-1" d="M402.49,185.99h0c-2.67,34.12-32.49,59.62-66.61,56.95h0s0,0,0,0c2.67-34.12,32.49-59.62,66.61-56.95h0Z"/><path class="cls-1" d="M327.27,351.29h0c23.97-24.42,23.61-63.66-.81-87.63h0s0,0,0,0c-23.97,24.42-23.61,63.66.81,87.63h0Z"/></g></g><g><path class="cls-1" d="M177.82,254.59h0c-32.05-12-67.76,4.25-79.77,36.3h0s0,0,0,0c32.05,12,67.76-4.25,79.77-36.3h0Z"/><g><path class="cls-1" d="M109.33,185.99h0c2.67,34.12,32.49,59.62,66.61,56.95h0s0,0,0,0c-2.67-34.12-32.49-59.62-66.61-56.95h0Z"/><path class="cls-1" d="M184.55,351.29h0c-23.97-24.42-23.61-63.66.81-87.63h0s0,0,0,0c23.97,24.42,23.61,63.66-.81,87.63h0Z"/></g></g></g></svg>';
  const SYM_URI = 'data:image/svg+xml,' + encodeURIComponent(SYM_SVG);

  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // contêiner atrás de tudo (o <section> já tem isolation:isolate e o conteúdo fica acima, z-index 1)
  const box = document.createElement('div');
  box.className = 'ed-fundo';
  box.setAttribute('aria-hidden', 'true');
  section.prepend(box);
  const canvas = document.createElement('canvas');
  canvas.className = 'ed-fundo-canvas';
  // símbolo estático (fallback sem WebGL2 e luz parada); no shader ele é desenhado dentro da onda
  const sim = document.createElement('div');
  sim.className = 'ed-simbolo';
  sim.style.webkitMaskImage = sim.style.maskImage = 'url("' + SYM_URI + '")';
  box.append(sim);

  // posição do símbolo: coluna do texto, abaixo do parágrafo (desktop, 2 colunas); no celular, no pé da seção, depois do formulário
  const SYM_AR = 320 / 248, SYM_PAD = 0.12; // SYM_PAD: folga da máscara em volta do símbolo (fração do tamanho)
  const logo = {x: 0, y: 0, w: 0, h: 0, on: false};
  let onBoxResize = null;
  const place = () => {
    const col = section.querySelector('.ed-wrap > div'), form = section.querySelector('form'), p = col && col.querySelector('p');
    if (!col || !form || !p) return;
    const sr = section.getBoundingClientRect(), cr = col.getBoundingClientRect(), fr = form.getBoundingClientRect(), pr = p.getBoundingClientRect();
    const stacked = fr.left < cr.right - 8; // formulário abaixo do texto
    let x, y, w;
    if (stacked) { w = Math.min(cr.width * 0.62, 260); x = cr.left - sr.left; y = fr.bottom - sr.top + 40; }
    else {
      x = cr.left - sr.left; y = pr.bottom - sr.top + 40;
      w = Math.min(cr.width, (sr.height - 48 - y) * SYM_AR, 380);
    }
    const on = w >= 120;
    const h = on ? w / SYM_AR : 0;
    const pad = on && stacked ? Math.round(h + 40 + 8) : 0; // espaço extra no pé da seção só no celular
    if (section.style.getPropertyValue('--ed-simbolo-pad') !== pad + 'px') section.style.setProperty('--ed-simbolo-pad', pad + 'px');
    section.classList.toggle('ed-com-simbolo', on);
    logo.x = x; logo.y = y; logo.w = w; logo.h = h; logo.on = on;
    // propriedade a propriedade (não cssText): a máscara inline (data URI) tem de continuar no elemento
    sim.style.display = on ? '' : 'none';
    if (on) { sim.style.left = x.toFixed(1) + 'px'; sim.style.top = y.toFixed(1) + 'px'; sim.style.width = w.toFixed(1) + 'px'; sim.style.height = h.toFixed(1) + 'px'; }
  };
  new ResizeObserver(() => { place(); if (onBoxResize) onBoxResize(); }).observe(box);
  place();
  const replace = () => { place(); if (onBoxResize) onBoxResize(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(replace);
  addEventListener('load', replace);

  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power'});
  if (!gl) return; // sem WebGL2: vermelho sólido da seção + símbolo estático suave

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX), fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  box.prepend(canvas);

  const u = {};
  ['uResolution', 'uTime', 'uClock', 'uAmplitude', 'uWaveScale', 'uWaveRatio', 'uSwell', 'uTurbulence', 'uHeight', 'uTilt', 'uZoom',
    'uFogDepth', 'uBrightness', 'uGrain', 'uHorizon', 'uWave', 'uCrest', 'uBackground', 'uSun', 'uRelief', 'uSheen', 'uSteps', 'uStride', 'uMask', 'uLogo', 'uLogoOn', 'uLogoMin']
    .forEach(n => { u[n] = gl.getUniformLocation(program, n); });
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);

  // constantes (não mudam entre quadros)
  const tilt = clamp(P.tilt, 10, 85) * Math.PI / 180, angle = P.lightAngle * Math.PI / 180, elevation = 0.52;
  const slope = P.amplitude * ((P.waveScale / 7) * (1 + Math.abs(P.swell) / 20) + ((P.waveScale * P.waveRatio) / 3) * (1 + Math.abs(P.turbulence) / 23));
  gl.uniform1f(u.uAmplitude, P.amplitude);
  gl.uniform1f(u.uWaveScale, P.waveScale);
  gl.uniform1f(u.uWaveRatio, P.waveRatio);
  gl.uniform1f(u.uSwell, P.swell);
  gl.uniform1f(u.uTurbulence, P.turbulence);
  gl.uniform1f(u.uHeight, P.height);
  gl.uniform1f(u.uTilt, tilt);
  gl.uniform1f(u.uZoom, P.zoom);
  gl.uniform1f(u.uFogDepth, P.fogDepth);
  gl.uniform1f(u.uBrightness, P.brightness);
  gl.uniform1f(u.uGrain, P.grain);
  gl.uniform3fv(u.uHorizon, rgb(COLORS.horizon));
  gl.uniform3fv(u.uWave, rgb(COLORS.wave));
  gl.uniform3fv(u.uCrest, rgb(COLORS.crest));
  gl.uniform3fv(u.uBackground, rgb(COLORS.background));
  gl.uniform3f(u.uSun, Math.cos(elevation) * Math.cos(angle), Math.cos(elevation) * Math.sin(angle), Math.sin(elevation));
  gl.uniform1f(u.uRelief, P.relief);
  gl.uniform1f(u.uSheen, P.sheen);
  gl.uniform1f(u.uStride, 0.9 / Math.max(1, slope / 1.5));

  // textura do símbolo: o SVG oficial rasterizado (512 px) vira máscara de alfa
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  gl.uniform1i(u.uMask, 0);
  gl.uniform1f(u.uLogoMin, 0.34);
  gl.uniform1f(u.uLogoOn, 0);
  const symImg = new Image();
  symImg.onload = () => {
    if (st.dead) return;
    // folga de 12% em cada lado (a ondulação desloca a amostra; sem folga o V e os floreios eram recortados na borda da textura)
    const sw = 512, sh = Math.round(512 / SYM_AR), pw = Math.round(sw * SYM_PAD), ph = Math.round(sh * SYM_PAD);
    const c = document.createElement('canvas');
    c.width = sw + 2 * pw; c.height = sh + 2 * ph;
    const cx = c.getContext('2d');
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(symImg, pw, ph, sw, sh);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    st.logoReady = true;
    st.logoFade = reduceQuery.matches ? 1 : 0; // sem movimento: entra direto, sem fade
    box.classList.add('ed-sim-gl'); // o shader soma o realce; o símbolo estático continua como piso visível
    st.drawn = false;
    if (st.cssW && (st.visible || reduceQuery.matches)) draw();
  };
  symImg.src = SYM_URI;

  const st = {w: 0, h: 0, cssW: 0, cssH: 0, time: 0, clock: 0, last: 0, raf: 0, visible: false, scale: 1, slow: 0, frames: 0, dead: false, drawn: false, logoReady: false, logoFade: 0};

  const fit = () => {
    const mobile = mobileQuery.matches;
    const ratio = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5) * st.scale;
    const w = Math.max(1, Math.round(st.cssW * ratio)), h = Math.max(1, Math.round(st.cssH * ratio));
    if (w === st.w && h === st.h) return;
    st.w = w; st.h = h; canvas.width = w; canvas.height = h;
  };
  const draw = () => {
    fit();
    gl.viewport(0, 0, st.w, st.h);
    gl.uniform2f(u.uResolution, st.w, st.h);
    gl.uniform1f(u.uTime, st.time);
    gl.uniform1f(u.uClock, st.clock);
    const r = st.w / Math.max(1, st.cssW);
    gl.uniform1f(u.uLogoOn, st.logoReady && logo.on ? st.logoFade : 0);
    const px = logo.w * SYM_PAD, py = logo.h * SYM_PAD; // a área do shader inclui a folga
    gl.uniform4f(u.uLogo, (logo.x - px) * r, (logo.y - py) * r, (logo.w + 2 * px) * r, (logo.h + 2 * py) * r);
    gl.uniform1f(u.uSteps, mobileQuery.matches ? 56 : 84); // 'low' no celular, 'medium' no desktop
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    st.drawn = true;
  };
  const animating = () => st.visible && !document.hidden && !reduceQuery.matches && !st.dead;

  const tick = now => {
    st.raf = 0;
    if (!animating()) return;
    const rawDt = st.last ? (now - st.last) / 1000 : 0;
    const dt = Math.min(rawDt, 0.1);
    st.last = now;
    st.clock += dt;
    st.time += dt * P.speed;
    if (st.logoReady && st.logoFade < 1) st.logoFade = Math.min(1, st.logoFade + dt / 0.5); // fade curto (0,5 s) do realce do símbolo
    st.raf = requestAnimationFrame(tick);
    draw();
    // qualidade adaptativa: se o aparelho não sustenta ~30 fps (quadro > 36 ms por ~1,5 s), reduz a resolução; no piso, congela
    if (rawDt > 0) {
      st.frames += 1;
      if (st.frames > 20) {
        st.slow = rawDt > 0.036 ? st.slow + 1 : Math.max(0, st.slow - 1);
        if (st.slow > 45) {
          st.slow = 0; st.frames = 0;
          if (st.scale > 0.55) st.scale = Math.max(0.5, st.scale * 0.8);
          else st.dead = true; // não sustenta nem no piso: fica o último quadro parado
        }
      }
    }
  };
  const wake = () => {
    if (reduceQuery.matches || st.dead) { if (st.visible && !st.drawn) { st.cssW && draw(); } return; }
    if (st.raf || !animating()) return;
    st.last = 0;
    st.raf = requestAnimationFrame(tick);
  };
  const measure = () => {
    st.cssW = box.clientWidth; st.cssH = box.clientHeight;
    if (st.cssW && st.cssH) { fit(); if (!animating() || reduceQuery.matches) { st.drawn = false; if (st.visible || reduceQuery.matches) draw(); } wake(); }
  };

  new IntersectionObserver(es => { st.visible = es.some(e => e.isIntersecting); if (st.visible && !st.drawn && st.cssW) draw(); wake(); }, {rootMargin: '120px'}).observe(section);
  onBoxResize = measure;
  document.addEventListener('visibilitychange', wake);
  reduceQuery.addEventListener('change', () => { if (!reduceQuery.matches) { st.dead = false; st.scale = 1; st.frames = 0; } wake(); if (reduceQuery.matches && st.cssW) draw(); });
  mobileQuery.addEventListener('change', () => { st.scale = 1; st.frames = 0; measure(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); st.dead = true; cancelAnimationFrame(st.raf); box.remove(); }); // vermelho sólido
  measure();
})();
