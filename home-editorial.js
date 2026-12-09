'use strict';
(() => {
  const home = document.querySelector('.editorial-home');
  if (!home) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const heroFilm = home.querySelector('.ed-hero-film');
  const heroToggle = home.querySelector('.ed-video-toggle');
  let userPaused = false;
  const syncHero = () => {
    const paused = motion.matches || userPaused || document.hidden;
    if (paused) heroFilm.pause();
    else heroFilm.play().catch(() => {});
    heroToggle.textContent = paused ? 'Reproduzir vídeo' : 'Pausar vídeo';
    heroToggle.setAttribute('aria-pressed', String(paused));
  };
  heroToggle.addEventListener('click', () => {
    userPaused = !heroFilm.paused;
    if (heroFilm.paused && motion.matches) {
      heroFilm.play().catch(() => {});
      heroToggle.textContent = 'Pausar vídeo';
      heroToggle.setAttribute('aria-pressed', 'false');
    } else syncHero();
  });
  motion.addEventListener('change', syncHero);
  document.addEventListener('visibilitychange', syncHero);
  syncHero();

  const gallery = home.querySelector('.ed-gallery-track');
  const galleryToggle = home.querySelector('.ed-gallery-pause');
  let galleryPaused = false, galleryVisible = false, galleryHover = false, galleryFocus = false;
  let orbitStep = null;
  const moveGallery = step => {
    if (orbitStep) { orbitStep(step); return; }
    const last = gallery.scrollWidth - gallery.clientWidth;
    const next = gallery.scrollLeft + step * gallery.clientWidth;
    gallery.scrollTo({left: next > last + 2 ? 0 : next < -2 ? last : next, behavior: motion.matches ? 'instant' : 'smooth'});
  };
  home.querySelectorAll('[data-gallery-step]').forEach(button => button.addEventListener('click', () => moveGallery(Number(button.dataset.galleryStep))));
  galleryToggle.addEventListener('click', () => {
    galleryPaused = !galleryPaused;
    galleryToggle.textContent = galleryPaused ? 'Reproduzir fotos' : 'Pausar fotos';
    galleryToggle.setAttribute('aria-pressed', String(galleryPaused));
  });
  const gallerySection = home.querySelector('.ed-gallery');
  gallerySection.addEventListener('pointerenter', () => { galleryHover = true; });
  gallerySection.addEventListener('pointerleave', () => { galleryHover = false; });
  gallerySection.addEventListener('focusin', event => { galleryFocus = gallery.contains(event.target); });
  gallerySection.addEventListener('focusout', event => { galleryFocus = gallery.contains(event.relatedTarget); });
  new IntersectionObserver(([entry]) => { galleryVisible = entry.isIntersecting; }).observe(gallery);
  setInterval(() => {
    if (!orbitStep && galleryVisible && !galleryPaused && !galleryHover && !galleryFocus && !motion.matches && !document.hidden) moveGallery(1);
  }, 5000);
  gallery.addEventListener('keydown', event => {
    if (orbitStep && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault(); moveGallery(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  const signature = home.querySelector('.ed-signature');
  const signatureToggle = home.querySelector('.ed-signature-pause');
  signatureToggle.addEventListener('click', () => {
    const paused = signature.classList.toggle('is-paused');
    signatureToggle.setAttribute('aria-pressed', String(paused));
    signatureToggle.textContent = paused ? 'Reproduzir movimento' : 'Pausar movimento';
  });
  new IntersectionObserver(([entry]) => {
    signature.classList.toggle('is-visible', entry.isIntersecting);
  }).observe(signature);

  const film = home.querySelector('.ed-film-frame video');
  const play = home.querySelector('.ed-play');
  play.addEventListener('click', () => { film.muted = false; film.play().catch(() => { film.focus(); }); });
  film.addEventListener('play', () => { play.hidden = true; });
  film.addEventListener('ended', () => { play.hidden = false; });
  const videos = [...home.querySelectorAll('video:not(.ed-hero-film)')];
  videos.forEach(video => video.addEventListener('play', () => {
    videos.forEach(other => { if (other !== video) other.pause(); });
  }));

  const albums = JSON.parse(home.querySelector('#home-album-data').textContent);
  const dialog = home.querySelector('#home-album');
  const strip = dialog.querySelector('.ed-faixa');
  const count = dialog.querySelector('.ed-cont');
  let total = 0;
  const index = () => Math.round(strip.scrollLeft / strip.clientWidth);
  const updateCount = () => { count.textContent = `${Math.min(total, index() + 1)} / ${total}`; };
  home.querySelectorAll('[data-album]').forEach(button => button.addEventListener('click', () => {
    const photos = albums[button.dataset.album];
    if (!photos?.length) return;
    dialog.querySelector('#album-title').textContent = button.dataset.nome;
    total = photos.length;
    strip.replaceChildren(...photos.map((src, i) => {
      const image = document.createElement('img');
      image.src = src;
      image.alt = `${button.dataset.nome} — foto ${i + 1}`;
      image.loading = i > 1 ? 'lazy' : 'eager';
      return image;
    }));
    openDialog(dialog, button);
    strip.scrollLeft = 0;
    updateCount();
  }));
  const move = step => strip.scrollTo({left: (index() + step) * strip.clientWidth, behavior: motion.matches ? 'instant' : 'smooth'});
  dialog.querySelector('.ed-ant').addEventListener('click', () => move(-1));
  dialog.querySelector('.ed-seg').addEventListener('click', () => move(1));
  strip.addEventListener('scroll', updateCount, {passive:true});
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  home.querySelector('#proposal-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = `Olá! Quero solicitar uma proposta para uma palestra da Veridiana Cavalheri.\n\nNome: ${data.get('nome')}\nEmpresa: ${data.get('empresa')}\nE-mail: ${data.get('email')}\nWhatsApp: ${data.get('tel')}\nFormato: ${data.get('formato')}\nParticipantes: ${data.get('pessoas') || 'A definir'}\nData e cidade: ${data.get('data') || 'A definir'}`;
    const link = document.createElement('a');
    link.href = 'https://wa.me/5566996982504?text=' + encodeURIComponent(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Abrir proposta no WhatsApp ↗';
    const status = home.querySelector('#ok');
    status.hidden = false;
    status.replaceChildren(link);
    link.click();
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    const frames = [...gallery.querySelectorAll('.ed-gallery-frame')];
    frames.forEach((frame, i) => {
      const row = Math.floor(i / 9) - 1;
      frame.style.setProperty('--angle', `${(i % 9) * 40 + row * 18}deg`);
      frame.style.setProperty('--row', row);
    });
    gallerySection.classList.add('is-orbit');
    gallery.scrollLeft = 0;
    const turn = {angle:0, scroll:0};
    const render = () => gsap.set(gallery, {rotationY:turn.angle + turn.scroll});
    let navigation = null, navigating = false;
    orbitStep = step => {
      navigation?.kill(); navigating = true;
      navigation = gsap.to(turn, {angle:turn.angle - step * 40, duration:.8, ease:'power2.inOut', onUpdate:render, onComplete:() => {navigating = false;}});
    };
    gsap.to(turn, {scroll:110, ease:'none', scrollTrigger:{trigger:gallerySection, start:'top bottom', end:'bottom top', scrub:1}});
    const spin = (time, delta) => {
      if (galleryVisible && !galleryPaused && !galleryFocus && !navigating && !document.hidden) {
        turn.angle -= Math.min(delta, 64) * .003;
        render();
      }
    };
    gsap.ticker.add(spin);
    return () => {
      gsap.ticker.remove(spin);
      navigation?.kill();
      orbitStep = null;
      gallerySection.classList.remove('is-orbit');
      frames.forEach(frame => { frame.style.removeProperty('--angle'); frame.style.removeProperty('--row'); });
      gsap.set(gallery, {clearProps:'transform'});
    };
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const entrance = gsap.timeline({paused:document.documentElement.classList.contains('intro-pending'), defaults:{ease:'power3.out'}})
      .from('.ed-hero .ed-label', {opacity:0, y:12, duration:.7}, .1)
      .from('.ed-hero h1 span', {y:70, opacity:0, duration:1.3, stagger:.14}, .2)
      .from('.ed-hero .ed-talk, .ed-hero .ed-chamada', {y:20, opacity:0, duration:.9, stagger:.12}, .65)
      .from('.ed-hero .ed-rest', {y:24, opacity:0, duration:1}, .9);
    document.addEventListener('virtu:intro-complete', () => entrance.play(), {once:true});
    home.querySelectorAll('.ed-wrap h2:not([data-word-reveal]), .home-clients-heading, .home-numbers dl>div, .ed-manchetes blockquote, .ed-esc, .ed-fcard').forEach(el => {
      gsap.from(el, {y:40, opacity:0, duration:1, ease:'power3.out', scrollTrigger:{trigger:el, start:'top 92%', once:true}});
    });
    gsap.from('.ed-citacao', {y:50, opacity:0, duration:1.2, ease:'power3.out', scrollTrigger:{trigger:'.ed-dep-max', start:'top 78%', once:true}});
    home.querySelectorAll('.ed-dv, .ed-pcard, .ed-mv, .ed-journeys summary').forEach(frame => {
      gsap.from(frame, {y:50, opacity:0, duration:1.1, ease:'power3.out', scrollTrigger:{trigger:frame, start:'top 92%', once:true}});
    });
  });
  mm.add('(min-width: 1101px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.to('.ed-hero-film', {yPercent:12, ease:'none', scrollTrigger:{trigger:'.ed-hero', start:'top top', end:'bottom top', scrub:1}});
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const originals = [];
    home.querySelectorAll('[data-word-reveal]').forEach(heading => {
      originals.push([heading, heading.innerHTML]);
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach(node => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(word => {
          if (!word.trim()) fragment.append(document.createTextNode(word));
          else { const span = document.createElement('span'); span.className = 'ed-word'; span.textContent = word; fragment.append(span); }
        });
        node.replaceWith(fragment);
      });
      gsap.from(heading.querySelectorAll('.ed-word'), {opacity:.15, y:16, stagger:.08, ease:'none', scrollTrigger:{trigger:heading, start:'top 88%', end:'bottom 45%', scrub:1}});
    });
    let played = false;
    const opening = gsap.timeline({scrollTrigger:{trigger:'.ed-laptop', start:'top 90%', end:'center 55%', scrub:1, onLeaveBack:() => film.pause()}, onUpdate:() => {
      const bounds = film.getBoundingClientRect();
      if (!played && opening.progress() > .92 && bounds.bottom > 0 && bounds.top < innerHeight) {
        played = true;
        film.muted = true;
        film.play().catch(() => { play.hidden = false; });
      }
    }})
      .fromTo('.ed-film-frame', {rotationX:72, '--screen-dark':1}, {rotationX:0, '--screen-dark':0, ease:'none', duration:1})
      .fromTo('.ed-laptop-base', {scaleX:.94}, {scaleX:1, ease:'none', duration:1}, 0);
    const filmVisibility = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) film.pause(); });
    filmVisibility.observe(film);
    return () => { filmVisibility.disconnect(); originals.forEach(([heading, html]) => { heading.innerHTML = html; }); film.pause(); };
  });
  const initialHash = location.hash;
  let navigated = false;
  const noteNavigation = () => { navigated = true; };
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  if (initialHash) inputs.forEach(type => window.addEventListener(type, noteNavigation, {once:true, passive:true}));
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, {once:true}));
  Promise.all([document.fonts.ready, loaded]).then(() => {
    ScrollTrigger.refresh();
    // Font metrics can move a deep-linked section after the browser's initial jump.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (initialHash && !navigated && location.hash === initialHash) document.getElementById(initialHash.slice(1))?.scrollIntoView({behavior:'instant', block:'start'});
      inputs.forEach(type => window.removeEventListener(type, noteNavigation));
    }));
  });
})();
