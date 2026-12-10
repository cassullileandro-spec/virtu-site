'use strict';
// Home v3 · gestos de movimento da direção do Design (qa/home-v3-agente/DIRECAO-V3.md, seção 9).
// Tudo respeita prefers-reduced-motion: sem animação, estado final.
(() => {
  const home = document.querySelector('.editorial-home');
  if (!home) return;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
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
  const chamada = home.querySelector('.ed-hero .ed-chamada');
  const chamadaText = chamada.textContent.trim();
  const typed = document.createElement('span');
  typed.className = 'ed-typed';
  typed.setAttribute('aria-hidden', 'true');
  typed.textContent = chamadaText;
  const readable = document.createElement('span');
  readable.className = 'ed-sr';
  readable.textContent = chamadaText;
  chamada.replaceChildren(readable, typed);
  const numbers = [...home.querySelectorAll('.home-numbers dt')].map(label => {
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
      gsap.set('.ed-hero .ed-label, .ed-hero .ed-talk', {opacity: 0, y: 14});
      gsap.set('.ed-hero .ed-rest > *', {opacity: 0, y: 18});
      typed.textContent = '';
      gsap.set('.ed-passage', {yPercent: 100});
      numbers.forEach(n => { n.display.textContent = '0' + n.suffix; });
      const state = {typing: 0};
      const type = () => {
        return gsap.to(state, {typing: chamadaText.length, duration: chamadaText.length * .028, ease: 'none',
          onStart: () => typed.classList.add('is-typing'),
          onUpdate: () => { typed.textContent = chamadaText.slice(0, Math.round(state.typing)); },
          onComplete: () => { typed.classList.remove('is-typing'); typed.textContent = chamadaText; }});
      };
      const entrance = gsap.timeline({paused: true, defaults: {ease: 'power3.out'}})
        .to('.ed-hero .ed-label', {opacity: 1, y: 0, duration: .7}, 0)
        .to(lines, {yPercent: 0, duration: .9, ease: 'power4.out', stagger: .12}, 0)
        .to('.ed-hero .ed-talk', {opacity: 1, y: 0, duration: .7}, .45)
        .add(type(), .7)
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
        gsap.set([lines, '.ed-hero .ed-label', '.ed-hero .ed-talk', '.ed-hero .ed-rest > *', '.ed-passage', typed], {clearProps: 'all'});
        typed.textContent = chamadaText; typed.classList.remove('is-typing');
        numbers.forEach(n => { n.display.textContent = (n.amount).toLocaleString('pt-BR') + n.suffix; });
      };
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

  /* ---------- A palestra (v3b): tela dividida, item ativo, painel que abre, push-in ---------- */
  const viver = home.querySelector('.ed-viver');
  if (viver) {
    const portrait = viver.querySelector('.ed-viver-portrait');
    const photo = viver.querySelector('.ed-viver-photo');
    const photoImg = photo.querySelector('img');
    const items = [...viver.querySelectorAll('.ed-pcard, .ed-mv')];
    const wide = matchMedia('(min-width: 1024px)');
    const phone = matchMedia('(max-width: 700px)');
    let queued = false;
    const updateActive = () => {
      queued = false;
      if (!wide.matches || reduceMotion.matches) return;
      const area = viver.getBoundingClientRect();
      if (area.bottom < 0 || area.top > innerHeight) return;
      const mid = innerHeight * .55;
      let best = null, bestDistance = Infinity;
      items.forEach(item => {
        const box = item.getBoundingClientRect();
        const distance = Math.abs(box.top + box.height / 2 - mid);
        if (distance < bestDistance) { bestDistance = distance; best = item; }
      });
      viver.classList.add('is-tracking');
      items.forEach(item => item.classList.toggle('is-active', item === best));
    };
    const clearActive = () => {
      if (wide.matches && !reduceMotion.matches) { updateActive(); return; }
      viver.classList.remove('is-tracking');
      items.forEach(item => item.classList.remove('is-active'));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(updateActive); } }, {passive: true});
    wide.addEventListener('change', clearActive);
    reduceMotion.addEventListener('change', clearActive);
    updateActive();

    const rail = viver.querySelector('.ed-mv-rail');
    const cards = [...viver.querySelectorAll('.ed-mv-rail .ed-mv')];
    const railActive = () => {
      if (!phone.matches || reduceMotion.matches || !rail) { viver.classList.remove('is-tracking-rail'); cards.forEach(c => c.classList.remove('is-active')); return; }
      const start = rail.getBoundingClientRect().left + 24;
      let best = null, bestDistance = Infinity;
      cards.forEach(card => {
        const distance = Math.abs(card.getBoundingClientRect().left - start);
        if (distance < bestDistance) { bestDistance = distance; best = card; }
      });
      viver.classList.add('is-tracking-rail');
      cards.forEach(card => card.classList.toggle('is-active', card === best));
    };
    if (rail) {
      rail.addEventListener('scroll', railActive, {passive: true});
      phone.addEventListener('change', railActive);
      reduceMotion.addEventListener('change', railActive);
      railActive();
    }

    if (hasGsap) {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const open = gsap.timeline({scrollTrigger: {trigger: viver, start: 'top 85%', once: true},
          onComplete: () => gsap.set(portrait, {clearProps: 'clipPath'})});
        open.fromTo(portrait, {clipPath: 'inset(0% 0% 100% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out'}, 0)
          .fromTo(photoImg, {scale: 1.1}, {scale: 1, duration: 1.8, ease: 'power3.out'}, 0);
        gsap.from(viver.querySelector('.ed-vhead > p'), {y: 24, opacity: 0, duration: .8, ease: 'power3.out', delay: .3,
          scrollTrigger: {trigger: viver.querySelector('.ed-vhead > p'), start: 'top 92%', once: true}});
        items.forEach(item => {
          gsap.from(item.querySelectorAll('h3, p, .ed-n'), {y: 16, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out',
            scrollTrigger: {trigger: item, start: 'top 88%', once: true}});
        });
      });
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(photo, {scale: 1}, {scale: 1.07, ease: 'none', scrollTrigger: {trigger: viver, start: 'top top', end: 'bottom bottom', scrub: .8}});
        gsap.fromTo('.ed-read i', {scaleY: 0}, {scaleY: 1, ease: 'none', scrollTrigger: {trigger: viver, start: 'top top', end: 'bottom bottom', scrub: .5}});
      });
    }
  }
  const names = home.querySelector('.ed-names');
  if (names && !names.classList.contains('is-marquee')) {
    const group = document.createElement('div');
    group.append(...[...names.children]);
    const track = document.createElement('div');
    track.className = 'ed-names-track';
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(group, copy);
    names.append(track);
    names.classList.add('is-marquee');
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
