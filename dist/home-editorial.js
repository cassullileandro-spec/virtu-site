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
  home.querySelectorAll('[data-gallery-step]').forEach(button => button.addEventListener('click', () => {
    gallery.scrollBy({left: Number(button.dataset.galleryStep) * gallery.clientWidth * .8, behavior: motion.matches ? 'instant' : 'smooth'});
  }));
  const film = home.querySelector('.ed-film-frame video');
  const play = home.querySelector('.ed-play');
  play.addEventListener('click', () => film.play().catch(() => { film.focus(); }));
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

  home.querySelectorAll('.ed-mv').forEach(item => item.addEventListener('toggle', () => {
    if (item.open && window.gsap && !motion.matches) {
      gsap.fromTo(item.querySelector('p'), {opacity:0, y:10}, {opacity:1, y:0, duration:.35});
    }
    window.ScrollTrigger?.refresh();
  }));
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const entrance = gsap.timeline({paused:document.documentElement.classList.contains('intro-pending'), defaults:{ease:'power3.out'}})
      .from('.ed-hero .ed-label', {opacity:0, y:12, duration:.7}, .1)
      .from('.ed-hero h1 span', {y:70, opacity:0, duration:1.3, stagger:.14}, .2)
      .from('.ed-hero .ed-talk, .ed-hero .ed-chamada', {y:20, opacity:0, duration:.9, stagger:.12}, .65)
      .from('.ed-hero .ed-rest', {y:24, opacity:0, duration:1}, .9);
    document.addEventListener('virtu:intro-complete', () => entrance.play(), {once:true});
    home.querySelectorAll('.ed-wrap h2, .home-clients-heading, .home-numbers dl>div, .ed-manchetes blockquote, .ed-esc, .ed-fcard').forEach(el => {
      gsap.from(el, {y:40, opacity:0, duration:1, ease:'power3.out', scrollTrigger:{trigger:el, start:'top 92%', once:true}});
    });
    gsap.from('.ed-citacao', {y:50, opacity:0, duration:1.2, ease:'power3.out', scrollTrigger:{trigger:'.ed-dep-max', start:'top 78%', once:true}});
    home.querySelectorAll('.ed-film-frame, .ed-dv, .ed-foto').forEach(frame => {
      gsap.from(frame, {y:50, opacity:0, duration:1.1, ease:'power3.out', scrollTrigger:{trigger:frame, start:'top 92%', once:true}});
    });
  });
  mm.add('(min-width: 1101px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.to('.ed-hero-film', {yPercent:12, ease:'none', scrollTrigger:{trigger:'.ed-hero', start:'top top', end:'bottom top', scrub:1}});
    home.querySelectorAll('.ed-pcard').forEach((card,i) => {
      if (i < 2) gsap.to(card, {scale:.95, ease:'none', transformOrigin:'center top', scrollTrigger:{trigger:card.nextElementSibling, start:'top 70%', end:'top 160px', scrub:1}});
    });
    gsap.fromTo('.ed-foto img', {yPercent:-4, scale:1.08}, {yPercent:4, ease:'none', scrollTrigger:{trigger:'.ed-about', start:'top bottom', end:'bottom top', scrub:1}});
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
