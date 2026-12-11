'use strict';
// Home v3 · gestos de movimento da direção do Design (qa/home-v3-agente/DIRECAO-V3.md, seção 9).
// Tudo respeita prefers-reduced-motion: sem animação, estado final.
(() => {
  const home = document.querySelector('.editorial-home');
  if (!home) return;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // ======================================================================================
  // AJUSTE FINO DA ROLAGEM DOS "SETE MOMENTOS" — é só mexer nestes números (tempos em ms, distâncias em px).
  // Mais "duro": suba LIMIAR_INTENCAO_PX e TRAVA_TROCA_MS. Mais "solto": desça os dois.
  // ======================================================================================
  const MOMENTOS = {
    // --- o que conta como um gesto de verdade ---
    LIMIAR_INTENCAO_PX: 16,      // quanto o dedo/roda precisa andar (soma de deltaY dentro da janela) para trocar UM momento. Menor = mais sensível
    JANELA_INTENCAO_MS: 300,     // essa soma só vale se acontecer dentro deste tempo (gesto com velocidade; gotejar devagar não troca)
    LIMITE_GESTO_FRACO_PX: 4,    // o gesto precisa ter pelo menos um evento deste tamanho; só eventos de 1–3 px é toque/cauda residual e não troca
    PAUSA_FIM_GESTO_MS: 140,     // silêncio da roda/trackpad que encerra o gesto: o próximo evento já é um gesto novo (só se a inércia já zerou)
    PAUSA_MAX_CAUDA_MS: 1500,    // mesmo com a inércia ainda alta, silêncio maior que isso encerra o gesto (engasgo do navegador x gesto novo)
    INERCIA_MIN_EVENTOS: 4,      // só um gesto com pelo menos tantos eventos tem "inércia" que atravessa pausas; roda de mouse (poucos eventos, ou todos do mesmo tamanho) encerra na pausa
    SALTO_RETOMADA: 1.8,         // depois de uma pausa, delta que sobe tantas vezes acima da cauda é gesto novo, não inércia    // --- depois da troca ---
    TRAVA_TROCA_MS: 500,         // tempo mínimo entre duas trocas; tudo o que chega nesse tempo é descartado (recomendado 500–700)
    LIMITE_CAUDA_INERCIA_PX: 4,  // delta igual ou abaixo disso é cauda de inércia: nunca troca e libera a retomada
    RETOMADA_MIN_PX: 12,         // só um delta deste tamanho, depois que a inércia caiu, começa gesto novo sem pausa
    REVERSAO_MIN_PX: 12,         // inversão de sentido com delta deste tamanho (ou mais) começa gesto novo sem pausa
    // --- animação da troca ---
    DURACAO_DESLIZE_MS: 700,     // v3f-slides: tempo do slide lateral de um momento para o outro (cada slide traz o próprio fundo)
    DESLOC_NUMERO_PCT: 22,       // parallax: o número gigante chega deslocado tanto (% da largura dele) e assenta; o texto vai mais devagar
    DESLOC_TEXTO_PX: 90,         // parallax: o texto chega deslocado tantos px e assenta
    DESLOC_SAIDA_PCT: 14,        // parallax: o número que sai anda tanto para trás (% da largura dele)
    DURACAO_TROCA_MS: 420,       // (reserva da v3e) número/texto que entra
    DURACAO_SAIDA_MS: 280,       // (reserva da v3e) número/texto que sai
    ATRASO_ENTRADA_MS: 140,      // (reserva da v3e) o novo entra este tempo depois do antigo começar a sair
    DURACAO_FUNDO_MS: 500,       // (reserva da v3e) fundo papel <-> vermelho
    DURACAO_LINHA_MS: 550,       // preenchimento da linha do tempo
    // --- toque (tablet) e alinhamento ---
    TOQUE_MIN_PX: 30,            // deslocamento mínimo de um toque para trocar um momento
    ALINHAR_MIN_MS: 350, ALINHAR_MAX_MS: 800  // rolagem suave que encaixa o palco ao entrar
  };
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Hero: linhas em máscara, subtítulo digitado, faixa de números ---------- */
  const h1 = home.querySelector('.ed-hero h1');
  h1.querySelectorAll(':scope > span').forEach(line => {
    const inner = document.createElement('span');
    inner.className = 'ed-line-in';
    inner.append(...line.childNodes);
    line.classList.add('ed-line');
    line.append(inner);
  });
  const numbers = [...home.querySelectorAll('.home-numbers:not(.vd-vidro) dt')].map(label => {
    const original = label.textContent;
    const [, digits, suffix] = original.match(/^([\d.]+)(.*)$/);
    const measure = document.createElement('span');
    const display = document.createElement('span');
    measure.className = 'ed-count-measure';
    measure.textContent = original;
    display.className = 'ed-count-display';
    display.textContent = original;
    measure.setAttribute('aria-hidden', 'true');
    display.setAttribute('aria-hidden', 'true');
    label.setAttribute('aria-label', original);
    label.replaceChildren(measure, display);
    return {display, suffix, amount: Number(digits.replaceAll('.', ''))};
  });

  if (hasGsap) {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = home.querySelectorAll('.ed-line-in');
      const mobile = matchMedia('(max-width: 700px)').matches;
      gsap.set(lines, {yPercent: 105});
      gsap.set('.ed-hero .ed-label', {opacity: 0, y: 14});
      gsap.set('.ed-hero .ed-rest > *', {opacity: 0, y: 18});
      gsap.set('.ed-passage', {yPercent: 100});
      numbers.forEach(n => { n.display.textContent = '0' + n.suffix; });
      const entrance = gsap.timeline({paused: true, defaults: {ease: 'power3.out'}})
        .to('.ed-hero .ed-label', {opacity: 1, y: 0, duration: .7}, 0)
        .to(lines, {yPercent: 0, duration: .9, ease: 'power4.out', stagger: .12}, 0)
        .to('.ed-hero .ed-rest > *', {opacity: 1, y: 0, duration: .8, stagger: .2}, .9)
        .to('.ed-passage', {yPercent: 0, duration: .9, ease: 'expo.out'}, 1);
      numbers.forEach(n => {
        const value = {v: 0};
        entrance.to(value, {v: n.amount, duration: 1.8, ease: 'power2.out',
          onUpdate: () => { n.display.textContent = Math.round(value.v).toLocaleString('pt-BR') + n.suffix; }}, 1.2);
      });
      const start = () => entrance.play();
      if (document.documentElement.classList.contains('intro-pending')) document.addEventListener('virtu:intro-complete', start, {once: true});
      else Promise.resolve(document.fonts.ready).then(start);
      if (!mobile) {
        // rolagem: vídeo cresce e desce um pouco, texto sobe e some; a faixa sai junto com a hero
        gsap.timeline({scrollTrigger: {trigger: '.ed-hero', start: 'top top', end: 'bottom top', scrub: .7}})
          .fromTo('.ed-hero-film', {scale: 1, y: 0}, {scale: 1.1, y: '6vh', ease: 'none', duration: 1}, 0)
          .to('.ed-hero .ed-wrap', {y: '-10vh', ease: 'none', duration: .65}, 0)
          .to('.ed-hero .ed-wrap', {opacity: 0, ease: 'none', duration: .65}, 0)
          .to('.ed-opening-shade', {opacity: 1.15, ease: 'none', duration: 1}, 0)
          .to('.ed-passage', {'--band-blur': '40px', ease: 'none', duration: 1}, 0);
      }
      return () => {
        entrance.kill();
        gsap.set([lines, '.ed-hero .ed-label', '.ed-hero .ed-rest > *', '.ed-passage'], {clearProps: 'all'});
        numbers.forEach(n => { n.display.textContent = (n.amount).toLocaleString('pt-BR') + n.suffix; });
      };
    });
  }

  /* ---------- Rodapé (v3e): "Virtù" gigante; letras sobem ao entrar, nome sobe um pouco com a rolagem ---------- */
  const footer = document.querySelector('.footer-v2');
  const footerName = footer && footer.querySelector('.footer-v2-name .fn-word');
  if (footerName && hasGsap) {
    const FOOTER = {
      LETRAS_SOBEM_PCT: 24,     // quanto as letras sobem ao entrar (% da altura da letra)
      LETRAS_DURACAO_S: 1.0,    // duração da subida de cada letra
      LETRAS_ATRASO_S: .08,     // atraso entre uma letra e a seguinte
      NOME_PARALAXE_PCT: 6      // quanto o nome sobe, ligado à rolagem (% da altura)
    };
    const text = footerName.textContent;
    footerName.replaceChildren(...[...text].map(ch => Object.assign(document.createElement('span'), {className: 'fn-l', textContent: ch})));
    const letters = footerName.querySelectorAll('.fn-l');
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(letters, {yPercent: FOOTER.LETRAS_SOBEM_PCT, opacity: 0});
      gsap.to(letters, {yPercent: 0, opacity: 1, duration: FOOTER.LETRAS_DURACAO_S, ease: 'power3.out', stagger: FOOTER.LETRAS_ATRASO_S,
        scrollTrigger: {trigger: footer, start: 'top 75%', once: true}});
      gsap.fromTo(footerName, {yPercent: FOOTER.NOME_PARALAXE_PCT}, {yPercent: 0, ease: 'none',
        scrollTrigger: {trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: .6}});
      return () => gsap.set([letters, footerName], {clearProps: 'all'});
    });
  }

  /* ---------- Faixa de fotos contínua, acoplada à velocidade da rolagem ---------- */
  const strip = home.querySelector('.ed-strip');
  const rowOne = strip.querySelector('.ed-strip-row');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMatch = matchMedia('(max-width: 700px)');
  const rows = [];
  const buildRow = (row, dir) => {
    const track = row.querySelector('.ed-strip-track');
    const group = track.querySelector('.ed-strip-group');
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
    return {row, track, group, x: 0, dir};
  };
  const buildStrip = () => {
    // celular: segunda linha em sentido oposto, com as mesmas fotos começando em outro ponto
    const second = rowOne.cloneNode(true);
    second.classList.add('ed-strip-row-2');
    const cards = [...second.querySelectorAll('.ed-strip-card')];
    second.querySelector('.ed-strip-group').replaceChildren(...cards.slice(5), ...cards.slice(0, 5));
    second.querySelectorAll('img').forEach(img => { img.loading = 'lazy'; });
    rowOne.after(second);
    rows.push(buildRow(rowOne, 1), buildRow(second, -1));
  };
  buildStrip();
  let stripVisible = false, smoothDir = 1, lastY = scrollY, speedBoost = 0;
  new IntersectionObserver(([e]) => { stripVisible = e.isIntersecting; }, {rootMargin: '200px'}).observe(strip);
  const tick = (time, delta) => {
    const dt = Math.min(delta, 64) / 1000;
    const y = scrollY, v = (y - lastY) / Math.max(dt, .001);
    lastY = y;
    if (!stripVisible || reduceMotion.matches) return;
    speedBoost += (clamp(Math.abs(v) / 900, 0, 2.5) - speedBoost) * (1 - Math.exp(-dt / .12));
    const want = Math.abs(v) > 40 ? Math.sign(v) : 1;
    smoothDir += (want - smoothDir) * (1 - Math.exp(-dt / .12));
    const pxPerSecond = 60 * (1 + speedBoost);
    rows.forEach(r => {
      if (r.row.classList.contains('ed-strip-row-2') && !mobileMatch.matches) return;
      const loop = r.group.getBoundingClientRect().width || r.group.offsetWidth;
      r.x = (r.x + (-r.dir) * smoothDir * pxPerSecond * dt) % loop;
      r.track.style.transform = `translate3d(${r.x - (r.x > 0 ? loop : 0)}px,0,0)`;
    });
  };
  if (hasGsap) gsap.ticker.add(tick);
  else {
    let last = performance.now();
    const loop = now => { tick(now, now - last); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) rows.forEach(r => { r.track.style.transform = ''; r.x = 0; }); });

  /* ---------- A palestra (v3c): painel que abre, push-in leve, pilares desenham a linha ---------- */
  const viver = home.querySelector('.ed-viver');
  if (viver && hasGsap) {
    const portrait = viver.querySelector('.ed-viver-portrait');
    const photo = viver.querySelector('.ed-viver-photo');
    const photoImg = photo.querySelector('img');
    const pillars = [...viver.querySelectorAll('.ed-pcard')];
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const open = gsap.timeline({scrollTrigger: {trigger: viver, start: 'top 85%', once: true},
        onComplete: () => gsap.set(portrait, {clearProps: 'clipPath'})});
      open.fromTo(portrait, {clipPath: 'inset(0% 0% 100% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out'}, 0)
        .fromTo(photoImg, {scale: 1.1}, {scale: 1, duration: 1.8, ease: 'power3.out'}, 0);
      gsap.from(viver.querySelector('.ed-vhead > p'), {y: 24, opacity: 0, duration: .8, ease: 'power3.out', delay: .3,
        scrollTrigger: {trigger: viver.querySelector('.ed-vhead > p'), start: 'top 92%', once: true}});
      pillars.forEach(pillar => {
        gsap.from(pillar.querySelectorAll('h3, p'), {y: 16, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out',
          scrollTrigger: {trigger: pillar, start: 'top 88%', once: true, onEnter: () => pillar.classList.add('is-active')}});
      });
      return () => pillars.forEach(pillar => pillar.classList.remove('is-active'));
    });
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(photo, {scale: 1}, {scale: 1.06, ease: 'none', scrollTrigger: {trigger: viver, start: 'top bottom', end: 'bottom top', scrub: .8}});
    });
  }

  /* ---------- Sete momentos (v3c): palco fixo conduzido pela rolagem; carrossel no celular ---------- */
  const momentos = home.querySelector('.ed-momentos');
  if (momentos && hasGsap) {
    const stage = momentos.querySelector('.mom-stage');
    const list = momentos.querySelector('.mom-list');
    const chapters = [...list.querySelectorAll('.ed-mv')];
    const label = i => `Momento ${chapters[i].querySelector('.ed-n').textContent.trim()}: ${chapters[i].querySelector('h3').textContent.trim()}`;
    const buildButtons = (container) => chapters.map((chapter, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label(i));
      button.textContent = container.classList.contains('mom-marks') ? chapter.querySelector('.ed-n').textContent.trim() : '';
      container.append(button);
      return button;
    });
    const mm = gsap.matchMedia();
    const TOP = 48; // altura do cabeçalho fixo: o palco encosta logo abaixo dele
    const LAST = chapters.length - 1;
    // PARTE 2 (pedido do Leandro): o palco fixo conduzido pela rolagem foi DESATIVADO; "Sete momentos" é um carrossel simples em todos os tamanhos (bloco abaixo).
    // O código do palco fica aqui, sem efeito ('not all' nunca casa), para voltar atrás trocando só esta consulta.
    mm.add('not all', () => {
      // Palco sem pino: a seção tem a altura de uma tela. Quando o palco está alinhado, cada gesto
      // (roda, trackpad, teclas, toque) troca UM momento; nas pontas o gesto sai para a página, sem prender.
      momentos.classList.add('is-pinned');
      const time = document.createElement('div');
      time.className = 'mom-time';
      const title = stage.querySelector('.ed-mom-title');
      const marks = Object.assign(document.createElement('div'), {className: 'mom-marks'});
      time.append(marks);
      stage.append(time);
      const buttons = buildButtons(marks);
      // linha só ENTRE os números: um trecho por intervalo, que enche proporcionalmente
      const segs = buttons.slice(0, -1).map((button, k) => {
        const seg = document.createElement('i');
        seg.className = 'mom-seg-line'; seg.setAttribute('aria-hidden', 'true');
        seg.append(document.createElement('i'));
        button.after(seg);
        return seg;
      });
      const progress = {p: 0};
      const paint = () => segs.forEach((seg, k) => { seg.firstChild.style.transform = `scaleX(${clamp(progress.p - k, 0, 1)})`; });
      const moveProgress = (i, instant) => {
        gsap.killTweensOf(progress);
        if (instant) { progress.p = i; paint(); return; }
        gsap.to(progress, {p: i, duration: MOMENTOS.DURACAO_LINHA_MS / 1000, ease: 'power2.inOut', onUpdate: paint});
      };
      let index = 0, engaged = false, busy = false, hijacking = false, busyTimer = 0, alignTween = null;
      let lastY = scrollY;
      const mark = i => buttons.forEach((b, k) => { b.setAttribute('aria-current', String(k === i)); b.classList.toggle('is-past', k < i); });
      const tones = chapters.map(c => c.dataset.tone);
      const slideW = () => stage.clientWidth;
      // título e linha do tempo ficam parados; a cor deles é a do slide que está passando por baixo do centro de cada um
      const fixedEls = [title, time];
      let centers = [0, 0];
      const measure = () => { const base = stage.getBoundingClientRect().left; centers = fixedEls.map(el => { const r = el.getBoundingClientRect(); return r.left - base + r.width / 2; }); };
      const paintTones = () => {
        const x = -(gsap.getProperty(list, 'xPercent') || 0) / 100 * list.offsetWidth; // quanto a esteira já andou para a esquerda (px)
        fixedEls.forEach((el, k) => { const at = clamp(Math.floor((centers[k] + x) / slideW()), 0, LAST); if (el.dataset.tone !== tones[at]) el.dataset.tone = tones[at]; });
      };
      const sync = i => { mark(i); };
      const parts = c => [c.querySelector('.ed-n'), c.querySelector('h3'), c.querySelector('p')];
      const trackPct = i => -100 / chapters.length * i;
      const showInstant = i => {
        gsap.killTweensOf(chapters.flatMap(parts)); gsap.killTweensOf(list);
        chapters.forEach(c => c.classList.remove('is-current', 'is-leaving'));
        gsap.set(chapters.flatMap(parts), {clearProps: 'all'});
        gsap.set(list, {xPercent: trackPct(i)});
        chapters[i].classList.add('is-current');
        moveProgress(i, true);
        index = i; sync(i); measure(); paintTones();
      };
      const show = (i, dir) => {
        if (i === index) return;
        const previous = chapters[index], upcoming = chapters[i];
        chapters.forEach(c => { if (c !== previous) c.classList.remove('is-leaving'); });
        previous.classList.remove('is-current'); previous.classList.add('is-leaving');
        upcoming.classList.remove('is-leaving'); upcoming.classList.add('is-current');
        const [outN, outH, outP] = parts(previous), [inN, inH, inP] = parts(upcoming);
        const dur = MOMENTOS.DURACAO_DESLIZE_MS / 1000;
        measure();
        // a esteira desliza de lado; número e texto do slide que chega assentam em velocidades diferentes (parallax)
        gsap.to(list, {xPercent: trackPct(i), duration: dur, ease: 'power3.inOut', overwrite: true, onUpdate: paintTones, onComplete: paintTones});
        gsap.to(outN, {xPercent: -MOMENTOS.DESLOC_SAIDA_PCT * dir, duration: dur, ease: 'power3.inOut', overwrite: true,
          onComplete: () => { previous.classList.remove('is-leaving'); gsap.set([outN, outH, outP], {clearProps: 'all'}); }});
        gsap.to([outH, outP], {x: -MOMENTOS.DESLOC_TEXTO_PX * .4 * dir, duration: dur, ease: 'power3.inOut', overwrite: true});
        gsap.fromTo(inN, {xPercent: MOMENTOS.DESLOC_NUMERO_PCT * dir}, {xPercent: 0, duration: dur, ease: 'power3.out', overwrite: true});
        gsap.fromTo([inH, inP], {x: MOMENTOS.DESLOC_TEXTO_PX * dir}, {x: 0, duration: dur, ease: 'power3.out', overwrite: true, stagger: .04});
        moveProgress(i);
        index = i; sync(i);
        busy = true; clearTimeout(busyTimer); busyTimer = setTimeout(() => { busy = false; }, MOMENTOS.TRAVA_TROCA_MS);
      };
      const step = dir => show(clamp(index + dir, 0, LAST), dir);
      const stageTop = () => stage.getBoundingClientRect().top;
      const release = () => { engaged = false; };
      // leva o palco até o alinhamento (logo abaixo do cabeçalho) com rolagem suave e trava os gestos nesse tempo
      const align = (entryIndex) => {
        if (hijacking) return;
        const distance = stageTop() - TOP;
        if (entryIndex !== undefined && entryIndex !== index) showInstant(entryIndex);
        hijacking = true; engaged = false; consume();
        const y0 = scrollY, state = {v: 0};
        alignTween = gsap.to(state, {v: 1, duration: clamp(Math.abs(distance) / 900, MOMENTOS.ALINHAR_MIN_MS / 1000, MOMENTOS.ALINHAR_MAX_MS / 1000), ease: 'power2.inOut',
          onUpdate: () => window.scrollTo({top: y0 + distance * state.v, behavior: 'instant'}),
          onComplete: () => { hijacking = false; engaged = true; lastY = scrollY; }});
      };
      const onScroll = () => {
        const y = scrollY, down = y > lastY, up = y < lastY; lastY = y;
        if (hijacking) return;
        const top = stageTop(), bottom = stage.getBoundingClientRect().bottom;
        if (engaged) { if (!busy && Math.abs(top - TOP) > 6) engaged = false; return; }
        if (Math.abs(top - TOP) <= 2) { engaged = true; return; }
        if (busy) return;
        if (down && top > TOP + 2 && top < innerHeight * .65) align(0);          // entrando por baixo, rolando para baixo
        else if (up && top < TOP - 2 && bottom > TOP + (innerHeight - TOP) * .4) align(LAST); // voltando por baixo, rolando para cima
      };
      // --- gesto de roda / trackpad ---
      // Máquina de estados: "ocioso" (esperando um gesto) -> troca UM momento -> "cauda" (o resto do mesmo gesto, a inércia
      // do trackpad, é ignorado). A cauda só acaba quando: (a) a inércia zerou (um evento <= LIMITE_CAUDA_INERCIA_PX) e a
      // roda silenciou (PAUSA_FIM_GESTO_MS) ou voltou a subir (RETOMADA_MIN_PX); (b) o sentido inverteu com delta forte;
      // (c) a pausa passou de PAUSA_MAX_CAUDA_MS; ou (d) o delta saltou claramente (SALTO_RETOMADA x) acima da cauda.
      // Pausa de tempo sozinha NÃO encerra uma inércia ainda alta (um engasgo do navegador/mouse no meio da cauda não vira gesto novo).
      const gesture = {t: 0, tail: false, sign: 0, settled: false, recent: [], mags: [], n: 0};
      const resetGesture = () => { gesture.tail = false; gesture.settled = false; gesture.recent = []; gesture.mags = []; gesture.n = 0; };
      const note = abs => { // lembra os últimos tamanhos de delta e quantos eventos o gesto já teve
        gesture.n++; gesture.mags.push(abs); if (gesture.mags.length > 5) gesture.mags.shift();
        if (abs <= MOMENTOS.LIMITE_CAUDA_INERCIA_PX) gesture.settled = true;
      };
      const consume = sign => { gesture.tail = true; gesture.sign = sign || gesture.sign; gesture.settled = false; gesture.recent = []; };
      // roda de mouse: deltas todos iguais e grandes (100, 100, 100...), sem decaimento: a pausa encerra o gesto normalmente
      const wheelLike = () => gesture.mags.length >= 3 && gesture.mags.every(m => m === gesture.mags[0]) && gesture.mags[0] >= 20;
      const tailAlive = (pause, abs, sign) => !gesture.settled && !wheelLike() && gesture.n >= MOMENTOS.INERCIA_MIN_EVENTOS && pause <= MOMENTOS.PAUSA_MAX_CAUDA_MS &&
        sign === gesture.sign && abs <= Math.max(...gesture.mags) * MOMENTOS.SALTO_RETOMADA;
      // devolve a direção (+1/-1) quando o gesto passou do limiar de intenção; 0 caso contrário
      const feed = (t, dy) => {
        const abs = Math.abs(dy), sign = Math.sign(dy);
        if (!abs) return 0;
        const pause = t - gesture.t;
        if (pause > MOMENTOS.PAUSA_FIM_GESTO_MS && !(gesture.tail && tailAlive(pause, abs, sign))) resetGesture();
        gesture.t = t;
        if (gesture.tail) {
          note(abs);
          const reversed = sign !== gesture.sign && abs >= MOMENTOS.REVERSAO_MIN_PX;
          const resumed = gesture.settled && abs >= MOMENTOS.RETOMADA_MIN_PX;
          if (!reversed && !resumed) return 0;
          resetGesture(); note(abs);
        } else note(abs);
        if (gesture.recent.length && Math.sign(gesture.recent[gesture.recent.length - 1].dy) !== sign) gesture.recent = [];
        gesture.recent.push({t, dy});
        while (gesture.recent[0].t < t - MOMENTOS.JANELA_INTENCAO_MS) gesture.recent.shift();
        const sum = gesture.recent.reduce((a, r) => a + r.dy, 0);
        const peak = Math.max(...gesture.recent.map(r => Math.abs(r.dy)));
        return Math.abs(sum) >= MOMENTOS.LIMIAR_INTENCAO_PX && peak >= MOMENTOS.LIMITE_GESTO_FRACO_PX ? sign : 0;
      };
      // evento descartado (animação, rolagem anterior): vira cauda, sem trocar
      const swallow = (t, dy) => {
        const pause = t - gesture.t;
        if (pause > MOMENTOS.PAUSA_FIM_GESTO_MS && !(gesture.tail && tailAlive(pause, Math.abs(dy), Math.sign(dy)))) resetGesture();
        gesture.t = t; note(Math.abs(dy)); consume(Math.sign(dy));
        if (Math.abs(dy) <= MOMENTOS.LIMITE_CAUDA_INERCIA_PX) gesture.settled = true;
      };
      const onWheel = e => {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        if (!engaged && !hijacking) { swallow(e.timeStamp, dy); return; } // rolagem anterior (e a inércia dela) não vira troca
        if (hijacking || busy) { swallow(e.timeStamp, dy); e.preventDefault(); return; } // animação em curso: descarta
        const dir = feed(e.timeStamp, dy);
        if (!dir) { e.preventDefault(); return; }
        consume(dir);
        if ((dir > 0 && index === LAST) || (dir < 0 && index === 0)) { release(); return; } // sai para a página
        e.preventDefault(); step(dir);
      };
      // --- teclado ---
      const keyDir = e => {
        if (e.key === 'ArrowDown' || e.key === 'PageDown') return 1;
        if (e.key === 'ArrowUp' || e.key === 'PageUp') return -1;
        if (e.key === ' ') return e.shiftKey ? -1 : 1;
        return 0;
      };
      const onKey = e => {
        if (!engaged && !hijacking) return;
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'Home' || e.key === 'End') { release(); return; }
        const dir = keyDir(e);
        if (!dir) return;
        const el = e.target;
        if (el && el.closest && el.closest('input, select, textarea, [contenteditable="true"]')) return;
        if (e.key === ' ' && el && el.closest && el.closest('button, a, summary')) return;
        if (hijacking || busy || e.repeat) { e.preventDefault(); return; }
        if ((dir > 0 && index === LAST) || (dir < 0 && index === 0)) { release(); return; }
        e.preventDefault(); step(dir);
      };
      // --- toque (tablet) ---
      let touch = null;
      const onTouchStart = e => { touch = (engaged || hijacking) && e.touches.length === 1 ? {y: e.touches[0].clientY, dir: 0, exit: false} : null; };
      const onTouchMove = e => {
        if (!touch) return;
        const dy = touch.y - e.touches[0].clientY;
        if (!touch.dir && Math.abs(dy) > 8) {
          touch.dir = Math.sign(dy);
          if (!hijacking && !busy && ((touch.dir > 0 && index === LAST) || (touch.dir < 0 && index === 0))) { touch.exit = true; release(); }
        }
        if (touch.exit) return;
        if (e.cancelable) e.preventDefault();
        touch.last = dy;
      };
      const onTouchEnd = () => {
        if (touch && !touch.exit && touch.dir && Math.abs(touch.last || 0) >= MOMENTOS.TOQUE_MIN_PX && !busy && !hijacking) step(touch.dir);
        touch = null;
      };
      const goTo = i => {
        if (hijacking || i === index) return;
        if (Math.abs(stageTop() - TOP) > 6) { align(i); return; }
        show(i, i > index ? 1 : -1);
      };
      buttons.forEach((button, i) => button.addEventListener('click', () => goTo(i)));
      addEventListener('scroll', onScroll, {passive: true});
      addEventListener('wheel', onWheel, {passive: false});
      addEventListener('keydown', onKey);
      addEventListener('touchstart', onTouchStart, {passive: true});
      addEventListener('touchmove', onTouchMove, {passive: false});
      addEventListener('touchend', onTouchEnd, {passive: true});
      const onResize = () => { gsap.killTweensOf(list); gsap.set(list, {xPercent: trackPct(index)}); measure(); paintTones(); };
      addEventListener('resize', onResize);
      showInstant(0);
      onScroll();
      return () => {
        removeEventListener('scroll', onScroll); removeEventListener('wheel', onWheel); removeEventListener('keydown', onKey);
        removeEventListener('touchstart', onTouchStart); removeEventListener('touchmove', onTouchMove); removeEventListener('touchend', onTouchEnd);
        clearTimeout(busyTimer); if (alignTween) alignTween.kill();
        gsap.killTweensOf(progress); gsap.killTweensOf(list);
        time.remove(); title.removeAttribute('data-tone');
        momentos.classList.remove('is-pinned');
        removeEventListener('resize', onResize);
        chapters.forEach(c => c.classList.remove('is-current', 'is-leaving'));
        gsap.set(chapters.flatMap(parts), {clearProps: 'all'}); gsap.set(list, {clearProps: 'all'});
      };
    });

    mm.add('all', () => {
      // Carrossel (todos os tamanhos): o carrossel é rolagem do próprio usuário, não animação; no movimento reduzido só some a entrada e o suave.
      const still = reduceMotion.matches;
      momentos.classList.add('is-carousel');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', 'Sete momentos da experiência');
      list.tabIndex = 0;
      const seg = Object.assign(document.createElement('div'), {className: 'mom-seg'});
      stage.append(seg);
      const buttons = buildButtons(seg);
      stage.setAttribute('aria-roledescription', 'carrossel');
      const arrows = Object.assign(document.createElement('div'), {className: 'mom-arrows'});
      const arrow = dir => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'mom-arrow';
        b.setAttribute('aria-label', dir < 0 ? 'Momento anterior' : 'Próximo momento');
        b.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
        return b;
      };
      const prevB = arrow(-1), nextB = arrow(1);
      arrows.append(prevB, nextB); stage.append(arrows);
      const mark = index => {
        buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === index)));
        prevB.setAttribute('aria-disabled', String(index === 0)); nextB.setAttribute('aria-disabled', String(index === LAST));
      };
      const pad = () => parseFloat(getComputedStyle(list).scrollPaddingLeft) || 24;
      const nearest = () => {
        const start = list.getBoundingClientRect().left + pad();
        let best = 0, bestDistance = Infinity;
        chapters.forEach((chapter, i) => {
          const distance = Math.abs(chapter.getBoundingClientRect().left - start);
          if (distance < bestDistance) { bestDistance = distance; best = i; }
        });
        return best;
      };
      const onScroll = () => mark(nearest());
      list.addEventListener('scroll', onScroll, {passive: true});
      const leftOf = i => list.scrollLeft + chapters[i].getBoundingClientRect().left - list.getBoundingClientRect().left - pad();
      buttons.forEach((button, i) => button.addEventListener('click', () => list.scrollTo({left: leftOf(i), behavior: still ? 'auto' : 'smooth'})));
      const go = i => list.scrollTo({left: leftOf(clamp(i, 0, LAST)), behavior: still ? 'auto' : 'smooth'});
      const onPrev = () => go(nearest() - 1), onNext = () => go(nearest() + 1);
      prevB.addEventListener('click', onPrev); nextB.addEventListener('click', onNext);
      const onKey = e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); onNext(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); onPrev(); }
        else if (e.key === 'Home') { e.preventDefault(); go(0); }
        else if (e.key === 'End') { e.preventDefault(); go(LAST); }
      };
      list.addEventListener('keydown', onKey);
      // arrastar com o mouse (toque já é nativo): só o gesto horizontal; a roda vertical segue para a página
      let drag = null;
      const onDown = e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = {x: e.clientX, left: list.scrollLeft, from: nearest(), moved: false}; };
      const onMove = e => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 5) return;
        drag.moved = true; list.classList.add('is-dragging'); list.scrollLeft = drag.left - dx;
      };
      const onUp = e => {
        if (!drag) return;
        const d = drag, dx = e.clientX - d.x; drag = null; list.classList.remove('is-dragging');
        if (d.moved) go(dx < -60 ? d.from + 1 : dx > 60 ? d.from - 1 : d.from);
      };
      list.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
      const onDragStart = e => e.preventDefault();
      list.addEventListener('dragstart', onDragStart);
      // um gesto = um cartão: o toque decide o cartão seguinte (ou anterior) e a rolagem vai só até ele
      let t0 = null;
      const onTouchStart = e => { t0 = e.touches.length === 1 ? {x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, i: nearest()} : null; };
      const onTouchEnd = e => {
        if (!t0) return;
        const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, v = dx / Math.max(1, e.timeStamp - t0.t), from = t0.i;
        t0 = null;
        if (Math.abs(dx) < Math.abs(dy) || Math.abs(dx) < 12) return;
        let target = from;
        if (dx < -30 || v < -.3) target = from + 1; else if (dx > 30 || v > .3) target = from - 1;
        list.scrollTo({left: leftOf(clamp(target, 0, LAST)), behavior: still ? 'auto' : 'smooth'});
      };
      list.addEventListener('touchstart', onTouchStart, {passive: true});
      list.addEventListener('touchend', onTouchEnd, {passive: true});
      mark(0);
      const entry = still ? null : gsap.from(chapters[0], {x: 24, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: {trigger: list, start: 'top 88%', once: true}});
      return () => {
        list.removeEventListener('scroll', onScroll);
        list.removeEventListener('touchstart', onTouchStart); list.removeEventListener('touchend', onTouchEnd);
        list.removeEventListener('keydown', onKey); list.removeEventListener('pointerdown', onDown); list.removeEventListener('dragstart', onDragStart);
        removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
        arrows.remove(); stage.removeAttribute('aria-roledescription');
        if (entry) { entry.scrollTrigger && entry.scrollTrigger.kill(); entry.kill(); }
        gsap.set(chapters[0], {clearProps: 'all'});
        seg.remove();
        list.removeAttribute('role'); list.removeAttribute('aria-label'); list.removeAttribute('tabindex');
        momentos.classList.remove('is-carousel');
      };
    });
  }

  /* ---------- Assinatura: legenda digitada (gesto 3) ---------- */
  const captionBox = home.querySelector('.ed-signature-caption');
  const captionEl = captionBox && captionBox.querySelector(':scope > span');
  if (captionEl) {
    const captionText = captionEl.textContent.trim();
    const readableCaption = document.createElement('span');
    readableCaption.className = 'ed-sr';
    readableCaption.textContent = captionText;
    const typedCaption = document.createElement('span');
    typedCaption.setAttribute('aria-hidden', 'true');
    typedCaption.textContent = captionText;
    captionEl.replaceChildren(readableCaption, typedCaption);
    if (hasGsap) {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const state = {n: captionText.length};
        let done = false;
        typedCaption.textContent = '';
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting) || done) return;
          done = true;
          io.disconnect();
          state.n = 0;
          captionBox.classList.add('is-typing');
          gsap.to(state, {n: captionText.length, duration: captionText.length * .036, ease: 'none',
            onUpdate: () => { typedCaption.textContent = captionText.slice(0, Math.round(state.n)); },
            onComplete: () => { typedCaption.textContent = captionText; captionBox.classList.remove('is-typing'); }});
        }, {threshold: .5});
        io.observe(captionBox.closest('.ed-signature-stage'));
        return () => { io.disconnect(); typedCaption.textContent = captionText; captionBox.classList.remove('is-typing'); };
      });
    }
  }

  /* ---------- Bio: primeiro parágrafo acende com a rolagem (gesto 2) ---------- */
  const bioP = home.querySelector('.ed-about .ed-txt p');
  if (bioP && hasGsap) {
    const words = [];
    const wrap = node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span');
          w.className = 'ed-lit';
          w.textContent = part;
          words.push(w);
          frag.append(w);
        });
        node.replaceWith(frag);
      } else if (node.childNodes) [...node.childNodes].forEach(wrap);
    };
    [...bioP.childNodes].forEach(wrap);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const tween = gsap.fromTo(words, {opacity: .25}, {opacity: 1, ease: 'none', stagger: .08,
        scrollTrigger: {trigger: bioP, start: 'top 85%', end: 'bottom 60%', scrub: .5}});
      return () => { tween.scrollTrigger && tween.scrollTrigger.kill(); tween.kill(); gsap.set(words, {clearProps: 'opacity'}); };
    });
  }

  /* ---------- Fotos que se revelam (gesto 4): capas dos álbuns e cards de formato ---------- */
  if (hasGsap) {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const frames = [...home.querySelectorAll('.ed-ev .ed-abre, .ed-fcard > img')];
      const tweens = frames.map(frame => {
        const img = frame.tagName === 'IMG' ? frame : frame.querySelector('img');
        const timeline = gsap.timeline({paused: true, onComplete: () => gsap.set([frame, img], {clearProps: 'clipPath,transform'})})
          .fromTo(frame, {clipPath: 'inset(100% 0% 0% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out'}, 0);
        if (img !== frame) timeline.fromTo(img, {scale: 1.12}, {scale: 1, duration: 1.1, ease: 'expo.out'}, 0);
        const trigger = ScrollTrigger.create({trigger: frame, start: 'top 90%', once: true, onEnter: () => timeline.play()});
        gsap.set(frame, {clipPath: 'inset(100% 0% 0% 0%)'});
        return {timeline, trigger};
      });
      return () => tweens.forEach(({timeline, trigger}) => { trigger.kill(); timeline.kill(); });
    });
  }
})();
