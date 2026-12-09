'use strict';
(() => {
  const root = document.documentElement;
  const intro = document.querySelector('.virtu-intro');
  if (!intro || !root.classList.contains('intro-pending')) return;
  const film = document.querySelector('.ed-hero-film');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timeline, wait, finished = false, started = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(wait);
    clearTimeout(window.virtuIntroTimeout);
    timeline?.kill();
    film.removeEventListener('loadeddata', start);
    motion.removeEventListener('change', finish);
    window.removeEventListener('pagehide', finish);
    if (intro.open) intro.close();
    root.classList.remove('intro-pending');
    document.dispatchEvent(new Event('virtu:intro-complete'));
  };
  const start = () => {
    if (started || finished) return;
    started = true;
    clearTimeout(wait);
    timeline = gsap.timeline({onComplete:finish, defaults:{ease:'power3.inOut'}})
      .to('.virtu-intro-word', {opacity:0, duration:.4}, .65)
      .to('.virtu-intro-white', {opacity:0, duration:.55}, .9)
      .to('.virtu-intro-cutout', {opacity:1, duration:.55}, .9)
      // Zoom through the solid lower stroke of the original V, so its aperture fills every corner.
      .to('.virtu-intro-zoom', {scale:120, svgOrigin:'0 56.64', duration:2, ease:'power3.in'}, 1.65)
      .to('.virtu-intro-skip', {opacity:0, duration:.2}, 3.35);
  };
  intro.querySelector('button').addEventListener('click', finish);
  intro.addEventListener('cancel', event => {event.preventDefault();finish();});
  intro.addEventListener('close', finish);
  motion.addEventListener('change', finish);
  window.addEventListener('pagehide', finish);
  if (!window.gsap || motion.matches) {finish();return;}
  try {
    intro.showModal();
    if (film.readyState >= 2) start();
    else {
      film.addEventListener('loadeddata', start, {once:true});
      // The hero poster is the fallback on slow connections; never wait indefinitely for video.
      wait = setTimeout(start, 1400);
    }
  } catch {finish();}
})();
