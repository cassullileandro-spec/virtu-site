'use strict';
// GERADO por qa/sobre/gerar-sobre-pilares.py a partir de dist/home-v3.js + este molde. Não editar dist/sobre-pilares.js à mão.
// Molde SOBRE (página veridiana): quatro pilares como slides laterais (mesma mecânica e mesmas constantes dos "sete momentos" da home v3f),
// entradas por rolagem das demais seções e rodapé com o nome gigante. Tudo respeita prefers-reduced-motion: sem animação, estado final.
(() => {
  const page = document.querySelector('.sobre-page');
  if (!page) return;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /*@@MOMENTOS@@*/
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Entradas (hero, trajetória, citação, listas, antifraca, anos) — só com movimento permitido ---------- */
  const MOVIMENTO = {
    SUBIDA_PX: 24,           // quanto os blocos sobem ao entrar
    HERO_LINHA_MS: 700, HERO_ATRASO_MS: 90, HERO_FOTO_MS: 1400, HERO_FOTO_ESCALA: .06, HERO_PALAVRA_MS: 900, HERO_FUNDO_ROLAGEM_PCT: 2.5,
    COMP_MS: 800, COMP_ENTRA_EM: 'top 75%',            // composições B, F, D: palavra, figuras e textos entram uma vez
    BLOCO_MS: 600, BLOCO_ENTRA_EM: 'top 85%',       // 15 % do bloco já na tela
    CORTINA_MS: 900, PLACA_PX: 32,                  // trajetória: foto abre de baixo para cima e a placa vermelha desliza
    CITACAO_SUBIDA_PX: 16,
    ITEM_ATRASO_MS: 80,
    ANOS_LINHA_MS: 900,
    LIVRO_MS: 700
  };
  if (hasGsap) {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const wide = matchMedia('(min-width: 1001px)').matches;
      const s = MOVIMENTO, ease = 'cubic-bezier(.2,.7,.2,1)';
      const ctxs = [];
      const once = (trigger, vars, start = s.BLOCO_ENTRA_EM) => { vars.scrollTrigger = {trigger, start, once: true}; return vars; };
      // hero (composição A): fundo assenta (escala +0,06 → 1,06), palavra gigante e figura sobem com fade, título e bloco do botão entram em sequência; ao rolar, só o fundo desliza devagar (a figura tem o corpo cortado no pé: não se desloca)
      const heroText = [page.querySelector('.sb-hero h1'), page.querySelector('.sb-hero-side')];
      const heroBg = page.querySelector('.sb-hero .vx-foto-fundo'), heroWord = page.querySelector('.sb-palavra'), heroFig = page.querySelector('.sb-figura');
      const bgEscala = gsap.getProperty(heroBg, 'scaleX');
      gsap.set(heroText, {y: s.SUBIDA_PX, opacity: 0});
      gsap.set(heroBg, {scale: bgEscala + s.HERO_FOTO_ESCALA});
      gsap.set(heroWord, wide ? {y: s.SUBIDA_PX, opacity: 0} : {opacity: 0});   // no celular a palavra é girada por CSS: só opacidade
      gsap.set(heroFig, {y: s.SUBIDA_PX, opacity: 0});
      const intro = gsap.timeline({paused: true, defaults: {ease}});
      intro.to(heroBg, {scale: bgEscala, duration: s.HERO_FOTO_MS / 1000, ease: 'power2.out'}, 0)
        .to(heroWord, wide ? {y: 0, opacity: 1, duration: s.HERO_PALAVRA_MS / 1000} : {opacity: 1, duration: s.HERO_PALAVRA_MS / 1000}, .1)   // celular: sem y (o GSAP trocaria a origem da rotação por CSS)
        .to(heroFig, {y: 0, opacity: 1, duration: s.HERO_PALAVRA_MS / 1000}, .3)
        .to(heroText[0], {y: 0, opacity: 1, duration: s.HERO_LINHA_MS / 1000}, .45)
        .to(heroText[1], {y: 0, opacity: 1, duration: s.HERO_LINHA_MS / 1000}, .45 + s.HERO_ATRASO_MS / 1000);
      Promise.resolve(document.fonts.ready).then(() => intro.play());
      if (wide) ctxs.push(gsap.to(heroBg, {yPercent: s.HERO_FUNDO_ROLAGEM_PCT, ease: 'none', scrollTrigger: {trigger: '.sb-hero', start: 'top top', end: 'bottom top', scrub: .6}}));
      // trajetória: cortina de baixo para cima e placa deslizando
      const clip = page.querySelector('.sb-traj-clip'), slab = page.querySelector('.sb-traj-slab');
      gsap.set(clip, {clipPath: 'inset(100% 0 0 0)'});
      gsap.set(slab, {x: -s.PLACA_PX, y: -s.PLACA_PX});
      gsap.to(clip, once('.sb-traj-foto', {clipPath: 'inset(0% 0 0 0)', duration: s.CORTINA_MS / 1000, ease: 'power3.inOut', onComplete: () => gsap.set(clip, {clearProps: 'clipPath'})}, 'top 80%'));
      gsap.to(slab, once('.sb-traj-foto', {x: 0, y: 0, duration: s.CORTINA_MS / 1000, ease: 'power3.out', onComplete: () => gsap.set(slab, {clearProps: 'transform'})}, 'top 80%'));
      // blocos de texto: sobem 24 px com fade, uma vez; listas em sequência
      const blocks = gsap.utils.toArray('[data-rv]:not(.sb-it)');
      blocks.forEach(el => { gsap.set(el, {y: s.SUBIDA_PX, opacity: 0}); gsap.to(el, once(el, {y: 0, opacity: 1, duration: s.BLOCO_MS / 1000, ease, onComplete: () => gsap.set(el, {clearProps: 'transform,opacity'})})); });
      const its = gsap.utils.toArray('.sb-it');
      its.forEach((el, k) => { gsap.set(el, {y: s.SUBIDA_PX, opacity: 0}); gsap.to(el, once(el, {y: 0, opacity: 1, duration: s.BLOCO_MS / 1000, ease, delay: 0, onComplete: () => gsap.set(el, {clearProps: 'transform,opacity'})}, 'top 90%')); });
      // composições (F citação, B palco, D convite): a palavra/nome gigante e as figuras sobem com fade, uma vez; textos entram em seguida
      const compIn = (root, parts) => parts.forEach(([sel, vars, at]) => {
        const els = gsap.utils.toArray(root + ' ' + sel); if (!els.length) return;
        gsap.set(els, vars.from);
        gsap.to(els, once(root, Object.assign({duration: s.COMP_MS / 1000, ease, delay: at, onComplete: () => gsap.set(els, {clearProps: 'transform,opacity'})}, vars.to), s.COMP_ENTRA_EM));
      });
      const up = (px = s.SUBIDA_PX) => ({from: {y: px, opacity: 0}, to: {y: 0, opacity: 1}}), fade = {from: {opacity: 0}, to: {opacity: 1}};
      compIn('.sb-cit', [['.sb-f-fig', up(), 0], ['.sb-f-nome', up(), .12], ['.sb-f-cargo', up(s.CITACAO_SUBIDA_PX), .3], ['.sb-f-quote', up(s.CITACAO_SUBIDA_PX), .42]]);
      const fioF = page.querySelector('.sb-f-fio');
      if (fioF) { gsap.set(fioF, {scaleY: 0, transformOrigin: 'top'}); gsap.to(fioF, once('.sb-cit', {scaleY: 1, duration: s.COMP_MS / 1000, ease, delay: .3, onComplete: () => gsap.set(fioF, {clearProps: 'transform'})}, s.COMP_ENTRA_EM)); }
      compIn('.sb-palco--comp', [['.sb-b-palavra', up(), 0], ['.sb-b-f1, .sb-b-f2', up(), .15], ['.sb-b-f3', fade, .25], ['.sb-b-vidro', up(s.CITACAO_SUBIDA_PX), .4]]);
      compIn('.sb-ctt', [['.sb-ctt-palavra', wide ? up() : fade, 0], ['.sb-ctt-fig', up(), .15], ['.sb-ctt h2', up(s.CITACAO_SUBIDA_PX), .3]]);
      // estudo e prática: a linha entre os anos se desenha da esquerda
      const fio = page.querySelector('.sb-anos-linha');
      gsap.set(fio, {clipPath: 'inset(0 100% 0 0)'});
      gsap.to(fio, once(fio, {clipPath: 'inset(0 0% 0 0)', duration: s.ANOS_LINHA_MS / 1000, ease: 'power2.inOut', onComplete: () => gsap.set(fio, {clearProps: 'clipPath'})}, 'top 85%'));
      // antifraca: livro sobe 24 px com fade
      const livro = page.querySelector('.sb-livro');
      gsap.set(livro, {y: s.SUBIDA_PX, opacity: 0});
      gsap.to(livro, once(livro, {y: 0, opacity: 1, duration: s.LIVRO_MS / 1000, ease, onComplete: () => gsap.set(livro, {clearProps: 'transform,opacity'})}, 'top 80%'));
      return () => {
        intro.kill(); ctxs.forEach(t => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); });
        gsap.set([heroText, heroBg, heroWord, heroFig, clip, slab, blocks, its, fio, fioF, livro, '.sb-f-fig,.sb-f-nome,.sb-f-cargo,.sb-f-quote,.sb-b-palavra,.sb-b-f1,.sb-b-f2,.sb-b-f3,.sb-b-vidro,.sb-ctt-palavra,.sb-ctt-fig,.sb-ctt h2'], {clearProps: 'all'});
      };
    });
  }

  /* ---------- Rodapé (igual ao da home v3f): "Virtù" gigante; letras sobem ao entrar ---------- */
  /*@@FOOTER@@*/

  /* ---------- Quatro pilares ---------- */
  const momentos = page.querySelector('.sb-pilares');
  if (momentos && hasGsap) {
    const stage = momentos.querySelector('.mom-stage');
    const list = momentos.querySelector('.mom-list');
    const chapters = [...list.querySelectorAll('.ed-mv')];     // 0 = abertura (sem número); 1–4 = pilares
    const intro = chapters[0];
    const OFF = 1;                                              // slides antes do primeiro número da linha do tempo
    const marked = chapters.slice(OFF);
    const numberOf = c => c.querySelector('.ed-n').textContent.trim();
    const label = c => `${numberOf(c)}: ${c.querySelector('h3').textContent.trim()}`;
    const buildButtons = (container, items) => items.map(chapter => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label(chapter));
      button.textContent = numberOf(chapter);
      container.append(button);
      return button;
    });
    const mm = gsap.matchMedia();
    const TOP = 48; // altura do cabeçalho fixo: o palco encosta logo abaixo dele
    const LAST = chapters.length - 1;
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      // Palco sem pino: a seção tem a altura de uma tela. Quando o palco está alinhado, cada gesto
      // (roda, trackpad, teclas, toque) troca UM slide; nas pontas o gesto sai para a página, sem prender.
      momentos.classList.add('is-pinned');
      const time = document.createElement('div');
      time.className = 'mom-time';
      const marks = Object.assign(document.createElement('div'), {className: 'mom-marks'});
      time.append(marks);
      stage.append(time);
      const buttons = buildButtons(marks, marked);
      // linha só ENTRE os números: um trecho por intervalo, que enche proporcionalmente
      const segs = buttons.slice(0, -1).map(button => {
        const seg = document.createElement('i');
        seg.className = 'mom-seg-line'; seg.setAttribute('aria-hidden', 'true');
        seg.append(document.createElement('i'));
        button.after(seg);
        return seg;
      });
      const progress = {p: 0};
      const paint = () => segs.forEach((seg, k) => { seg.firstChild.style.transform = `scaleX(${clamp(progress.p - k, 0, 1)})`; });
      const moveProgress = (i, instant) => {
        const target = Math.max(0, i - OFF);
        gsap.killTweensOf(progress);
        if (instant) { progress.p = target; paint(); return; }
        gsap.to(progress, {p: target, duration: MOMENTOS.DURACAO_LINHA_MS / 1000, ease: 'power2.inOut', onUpdate: paint});
      };
      let index = 0, engaged = false, busy = false, hijacking = false, busyTimer = 0, alignTween = null;
      let lastY = scrollY;
      const mark = i => buttons.forEach((b, k) => { b.setAttribute('aria-current', String(k === i - OFF)); b.classList.toggle('is-past', k < i - OFF); });
      const tones = chapters.map(c => c.dataset.tone);
      const slideW = () => stage.clientWidth;
      // a linha do tempo fica parada; a cor dela é a do slide que está passando por baixo do centro
      const fixedEls = [time];
      let centers = [0];
      const measure = () => { const base = stage.getBoundingClientRect().left; centers = fixedEls.map(el => { const r = el.getBoundingClientRect(); return r.left - base + r.width / 2; }); };
      const paintTones = () => {
        const x = -(gsap.getProperty(list, 'xPercent') || 0) / 100 * list.offsetWidth; // quanto a esteira já andou para a esquerda (px)
        fixedEls.forEach((el, k) => { const at = clamp(Math.floor((centers[k] + x) / slideW()), 0, LAST); if (el.dataset.tone !== tones[at]) el.dataset.tone = tones[at]; });
      };
      const sync = i => { mark(i); };
      const parts = c => [c.querySelector('.ed-n'), c.querySelector('h2, h3'), c.querySelector('p')];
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
      /*@@S1@@*/
      /*@@S2@@*/
      const goTo = k => {
        const i = k + OFF;
        if (hijacking || i === index) return;
        if (Math.abs(stageTop() - TOP) > 6) { align(i); return; }
        show(i, i > index ? 1 : -1);
      };
      buttons.forEach((button, k) => button.addEventListener('click', () => goTo(k)));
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
        time.remove();
        momentos.classList.remove('is-pinned');
        removeEventListener('resize', onResize);
        chapters.forEach(c => c.classList.remove('is-current', 'is-leaving'));
        gsap.set(chapters.flatMap(parts), {clearProps: 'all'}); gsap.set(list, {clearProps: 'all'});
      };
    });

    mm.add('(max-width: 767px)', () => {
      // Celular: a abertura vira o cabeçalho da seção e os quatro pilares viram cartões que deslizam, com snap (rolagem do próprio usuário).
      const still = reduceMotion.matches;
      momentos.classList.add('is-carousel');
      momentos.prepend(intro);
      list.setAttribute('role', 'group');
      list.setAttribute('aria-labelledby', 'pilares-title');
      list.tabIndex = 0;
      const seg = Object.assign(document.createElement('div'), {className: 'mom-seg'});
      stage.append(seg);
      const buttons = buildButtons(seg, marked);
      const cards = marked;
      const LASTC = cards.length - 1;
      const mark = index => buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === index)));
      const nearest = () => {
        const start = list.getBoundingClientRect().left + 24;
        let best = 0, bestDistance = Infinity;
        cards.forEach((chapter, i) => {
          const distance = Math.abs(chapter.getBoundingClientRect().left - start);
          if (distance < bestDistance) { bestDistance = distance; best = i; }
        });
        return best;
      };
      const onScroll = () => mark(nearest());
      list.addEventListener('scroll', onScroll, {passive: true});
      const leftOf = i => list.scrollLeft + cards[i].getBoundingClientRect().left - list.getBoundingClientRect().left - 24;
      buttons.forEach((button, i) => button.addEventListener('click', () => list.scrollTo({left: leftOf(i), behavior: still ? 'auto' : 'smooth'})));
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
        list.scrollTo({left: leftOf(clamp(target, 0, LASTC)), behavior: still ? 'auto' : 'smooth'});
      };
      list.addEventListener('touchstart', onTouchStart, {passive: true});
      list.addEventListener('touchend', onTouchEnd, {passive: true});
      mark(0);
      const entry = still ? null : gsap.from(cards[0], {x: 24, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: {trigger: list, start: 'top 88%', once: true}});
      return () => {
        list.removeEventListener('scroll', onScroll);
        list.removeEventListener('touchstart', onTouchStart); list.removeEventListener('touchend', onTouchEnd);
        if (entry) { entry.scrollTrigger && entry.scrollTrigger.kill(); entry.kill(); }
        gsap.set(cards[0], {clearProps: 'all'});
        seg.remove();
        list.prepend(intro);
        list.removeAttribute('role'); list.removeAttribute('aria-labelledby'); list.removeAttribute('tabindex');
        momentos.classList.remove('is-carousel');
      };
    });
  }
})();
