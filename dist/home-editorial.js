'use strict';
(() => {
  const home = document.querySelector('.editorial-home');
  if (!home) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const heroFilm = home.querySelector('.ed-hero-film');
  const heroToggle = home.querySelector('.ed-video-toggle');
  let userPaused = false, heroVisible = true, reducedPlayback = false;
  const syncHero = () => {
    const paused = (motion.matches && !reducedPlayback) || userPaused || document.hidden || !heroVisible;
    if (paused) heroFilm.pause();
    else heroFilm.play().catch(() => {});
    heroToggle.textContent = paused ? 'Reproduzir vídeo' : 'Pausar vídeo';
    heroToggle.setAttribute('aria-pressed', String(paused));
  };
  heroToggle.addEventListener('click', () => {
    userPaused = !heroFilm.paused;
    reducedPlayback = !userPaused;
    syncHero();
  });
  // Native autoplay can start after the observer has already paused an off-screen film.
  heroFilm.addEventListener('play', syncHero);
  motion.addEventListener('change', () => { reducedPlayback = false; syncHero(); });
  document.addEventListener('visibilitychange', syncHero);
  new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; syncHero(); }).observe(home.querySelector('.ed-opening'));
  syncHero();

  const signature = home.querySelector('.ed-signature');
  const signatureToggle = home.querySelector('.ed-signature-pause');
  let syncSignature = () => {};
  signatureToggle.addEventListener('click', () => {
    const paused = signature.classList.toggle('is-paused');
    signatureToggle.setAttribute('aria-pressed', String(paused));
    signatureToggle.textContent = paused ? 'Reproduzir movimento' : 'Pausar movimento';
    syncSignature();
  });
  new IntersectionObserver(([entry]) => {
    signature.classList.toggle('is-visible', entry.isIntersecting);
    syncSignature();
  }).observe(signature);
  document.addEventListener('visibilitychange', () => {
    signature.classList.toggle('is-hidden', document.hidden);
    syncSignature();
  });

  const film = home.querySelector('.ed-film-frame video');
  const play = home.querySelector('.ed-play');
  let manualFilm = false, previewPlayed = false;
  const syncFilmButton = () => {
    play.hidden = !film.paused && !film.muted;
    play.textContent = film.ended ? 'Assistir novamente ↗' : 'Assistir com som ↗';
  };
  play.addEventListener('click', () => {
    manualFilm = true;
    film.muted = false;
    film.play().catch(() => { syncFilmButton(); film.focus(); });
  });
  ['play', 'pause', 'ended', 'volumechange'].forEach(type => film.addEventListener(type, syncFilmButton));
  ['pointerdown', 'keydown'].forEach(type => film.addEventListener(type, () => { manualFilm = true; }));
  film.addEventListener('volumechange', () => { if (!film.muted && !film.paused) manualFilm = true; });
  film.addEventListener('play', () => { if (!film.muted) manualFilm = true; });
  let previewFilm = () => {};
  const filmVisibility = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) { film.pause(); previewPlayed = false; } else previewFilm(); });
  filmVisibility.observe(film);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { film.pause(); previewPlayed = false; } else previewFilm(); });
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

  home.querySelectorAll('[data-format]').forEach(link => link.addEventListener('click', () => {
    home.querySelector('#formato').value = link.dataset.format;
  }));
  // Trilhos do celular: rotulam a região, entram no teclado só quando rolam de verdade e mostram o progresso.
  const rails = [...home.querySelectorAll('.ed-rail')].map(rail => {
    const bar = document.createElement('div');
    bar.className = 'ed-rail-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.append(document.createElement('i'));
    rail.after(bar);
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth, scrolls = max > 4;
      const thumb = bar.firstChild;
      thumb.style.width = (scrolls ? rail.clientWidth / rail.scrollWidth * 100 : 100) + '%';
      thumb.style.transform = `translateX(${scrolls ? rail.scrollLeft / max * (rail.scrollWidth / rail.clientWidth - 1) * 100 : 0}%)`;
      if (scrolls) { rail.tabIndex = 0; rail.setAttribute('role', 'region'); rail.setAttribute('aria-label', `${rail.dataset.rail} — deslize para ver mais`); }
      else { rail.removeAttribute('tabindex'); rail.removeAttribute('role'); rail.removeAttribute('aria-label'); }
    };
    rail.addEventListener('scroll', update, {passive:true});
    return update;
  });
  const updateRails = () => rails.forEach(update => update());
  addEventListener('resize', updateRails);
  updateRails();
  const moreEvents = home.querySelector('.ed-more-events');
  const eventsGrid = home.querySelector('.ed-gal');
  moreEvents.hidden = false;
  eventsGrid.classList.add('is-collapsed');
  moreEvents.addEventListener('click', () => {
    const expanded = moreEvents.getAttribute('aria-expanded') !== 'true';
    moreEvents.setAttribute('aria-expanded', String(expanded));
    eventsGrid.classList.toggle('is-collapsed', !expanded);
    moreEvents.textContent = expanded ? 'Mostrar menos álbuns' : 'Ver todos os 11 álbuns';
    if (!expanded) home.querySelector('#eventos').scrollIntoView({behavior:'instant'});
    window.ScrollTrigger?.refresh();
  });
  const photoLoop = home.querySelector('.ed-photo-loop');
  let loopVisible = false;
  const syncLoop = () => photoLoop.classList.toggle('is-visible', loopVisible && !document.hidden);
  new IntersectionObserver(([entry]) => { loopVisible = entry.isIntersecting; syncLoop(); }).observe(photoLoop);
  document.addEventListener('visibilitychange', syncLoop);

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
    link.textContent = 'Mensagem preparada — continuar no WhatsApp ↗';
    const status = home.querySelector('#ok');
    status.hidden = false;
    status.replaceChildren(link);
    link.click();
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const entrance = gsap.timeline({paused:document.documentElement.classList.contains('intro-pending'), defaults:{ease:'power3.out'}})
      .from('.ed-hero .ed-label', {opacity:0, y:12, duration:.7}, .1)
      .from('.ed-hero h1 span', {y:24, opacity:0, duration:.85, stagger:.1}, .2)
      .from('.ed-hero .ed-talk, .ed-hero .ed-chamada', {y:20, opacity:0, duration:.9, stagger:.12}, .65)
      .from('.ed-hero .ed-rest', {y:24, opacity:0, duration:.7}, .7);
    document.addEventListener('virtu:intro-complete', () => entrance.play(), {once:true});
    home.querySelectorAll('.home-clients-heading, .ed-fcard').forEach(el => {
      gsap.from(el, {y:24, opacity:0, duration:.65, ease:'power3.out', scrollTrigger:{trigger:el, start:'top 92%', once:true}});
    });
    home.querySelectorAll('.ed-dv, .ed-pcard, .ed-mv, .ed-journeys summary').forEach(frame => {
      gsap.from(frame, {y:20, opacity:0, duration:.65, ease:'power3.out', scrollTrigger:{trigger:frame, start:'top 92%', once:true}});
    });
  });
  const counted = new WeakSet();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const originals = [];
    home.querySelectorAll('.home-numbers dt').forEach(label => {
      if (counted.has(label)) return;
      const original = label.textContent;
      const [, digits, suffix] = original.match(/^([\d.]+)(.*)$/);
      const amount = Number(digits.replaceAll('.', ''));
      const value = {number:0};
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
      originals.push([label, original]);
      gsap.to(value, {number:amount, duration:1.35, ease:'power2.out',
        scrollTrigger:{trigger:label, start:'top 94%', once:true},
        onStart:() => counted.add(label),
        onUpdate:() => { display.textContent = Math.round(value.number).toLocaleString('pt-BR') + suffix; }
      });
    });
    return () => originals.forEach(([label, original]) => {
      label.textContent = original;
      label.removeAttribute('aria-label');
    });
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const track = signature.querySelector('.ed-signature-marquee');
    signature.classList.add('is-scroll-driven');
    const drift = gsap.to(track, {xPercent:-50, duration:40, ease:'none', repeat:-1, paused:true});
    const scroll = ScrollTrigger.create({trigger:signature, start:'top bottom', end:'bottom top'});
    const followScroll = (_, delta) => {
      const target = 1 + Math.min(Math.abs(scroll.getVelocity()) / 1800, 1.8);
      drift.timeScale(drift.timeScale() + (target - drift.timeScale()) * (1 - Math.exp(-delta / 220)));
    };
    syncSignature = () => {
      const active = signature.classList.contains('is-visible') && !signature.classList.contains('is-paused') && !document.hidden;
      drift.paused(!active);
      gsap.ticker.remove(followScroll);
      if (active) gsap.ticker.add(followScroll);
      else drift.timeScale(1);
    };
    syncSignature();
    return () => {
      gsap.ticker.remove(followScroll);
      signature.classList.remove('is-scroll-driven');
      syncSignature = () => {};
    };
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline({scrollTrigger:{trigger:'.ed-hero', start:'top top', end:'bottom top', scrub:.7}})
      .fromTo('.ed-hero-film', {scale:1}, {scale:1.08, ease:'none', duration:1})
      .to('.ed-passage-light', {opacity:1, ease:'none', duration:1}, 0);
    gsap.from('.home-numbers', {y:24, ease:'none', scrollTrigger:{trigger:'.ed-passage', start:'top bottom', end:'top 75%', scrub:.6}});
  });
  mm.add('(min-width: 701px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo('.ed-reading-line i', {scaleY:0}, {scaleY:1, ease:'none', scrollTrigger:{trigger:'.ed-viver-reading', start:'top 40%', end:'bottom 70%', scrub:.5}});
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const originals = [];
    home.querySelectorAll('.ed-wrap h2, .ed-journeys > h2').forEach(heading => {
      originals.push([heading, heading.innerHTML]);
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach(node => {
        const fragment = document.createDocumentFragment();
        // Keep nonbreaking phrases together when creating word entrances.
        node.textContent.split(/([ \t\r\n]+)/).forEach(word => {
          if (!word.trim()) fragment.append(document.createTextNode(word));
          else { const span = document.createElement('span'); span.className = 'ed-word'; span.textContent = word; fragment.append(span); }
        });
        node.replaceWith(fragment);
      });
      const reveal = heading.hasAttribute('data-word-reveal');
      gsap.from(heading.querySelectorAll('.ed-word'), reveal
        ? {opacity:.45, stagger:.08, ease:'none', scrollTrigger:{trigger:heading, start:'top 90%', end:'bottom 70%', scrub:.5}}
        : {opacity:.2, y:12, duration:.65, stagger:{amount:.25}, ease:'power3.out', scrollTrigger:{trigger:heading, start:'top 92%', once:true}});
    });
    let opening;
    previewFilm = () => {
      const bounds = film.getBoundingClientRect();
      if (!previewPlayed && !manualFilm && !document.hidden && opening?.progress() > .92 && bounds.bottom > 0 && bounds.top < innerHeight) {
        previewPlayed = true;
        film.muted = true;
        film.play().catch(() => { play.hidden = false; });
      }
    };
    opening = gsap.timeline({scrollTrigger:{trigger:'.ed-laptop', start:'top 90%', end:'center 55%', scrub:1}, onUpdate:previewFilm})
      .fromTo('.ed-film-frame', {rotationX:24, '--screen-dark':.2}, {rotationX:0, '--screen-dark':0, ease:'none', duration:1})
      .fromTo('.ed-laptop-base', {scaleX:.94}, {scaleX:1, ease:'none', duration:1}, 0);
    return () => { previewFilm = () => {}; originals.forEach(([heading, html]) => { heading.innerHTML = html; }); film.pause(); };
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
