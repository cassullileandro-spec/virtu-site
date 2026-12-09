/* A shallow arc keeps the real photographs readable while they move. */
(() => {
  const gallery = document.querySelector('.stage-gallery');
  if (!gallery) return;
  const viewport = gallery.querySelector('.stage-gallery-window');
  const cards = [...gallery.querySelectorAll('figure')];
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, offset = 0, visible = false, width = 0, cardWidth = 0, step = 0;
  function paint() {
    cards.forEach((card, index) => {
      const x = ((index * step - offset + step) % (cards.length * step) + cards.length * step) % (cards.length * step) - step;
      const distance = (x + cardWidth / 2 - width / 2) / width;
      card.style.transform = `translate3d(${x}px,${Math.min(60, distance * distance * 76)}px,0) rotate(${Math.max(-7, Math.min(7, distance * 8))}deg)`;
    });
  }
  function tick(now) {
    if (last) offset = (offset + Math.min(now - last, 40) * .035) % (cards.length * step);
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const moving = !preference.matches;
    gallery.classList.toggle('is-moving', moving);
    if (!moving) cards.forEach(card => card.style.removeProperty('transform'));
    else if (step) {
      viewport.scrollLeft = 0;
      paint();
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
  }
  new ResizeObserver(() => {
    width = viewport.clientWidth;
    cardWidth = cards[0].offsetWidth;
    step = cardWidth + parseFloat(getComputedStyle(gallery.querySelector('.stage-gallery-track')).gap);
    sync();
  }).observe(viewport);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) gallery.querySelectorAll('img').forEach(image => image.loading = 'eager');
    sync();
  }, { rootMargin: '600px 0px' }).observe(gallery);
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
