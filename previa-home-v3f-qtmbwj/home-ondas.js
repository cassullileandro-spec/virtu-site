/* Ondas suaves na seção "Leve a Veridiana para o seu evento" (CSS/SVG, sem vídeo).
   - só anima quando a seção está na tela e a aba visível (IntersectionObserver + visibilitychange);
   - parallax leve na rolagem (só desktop); celular e prefers-reduced-motion: estático. */
(() => {
  const sec = document.querySelector('.ed-prop');
  const box = sec && sec.querySelector('.ed-ondas');
  if (!box) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  let inView = false, ticking = false;
  const play = () => box.classList.toggle('is-on', inView && !document.hidden && !reduce.matches && !mobile.matches);
  const par = () => {
    ticking = false;
    if (!inView || reduce.matches || mobile.matches) return;
    const r = sec.getBoundingClientRect();
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
    box.style.setProperty('--par', (p * 18).toFixed(1) + 'px');
  };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; play(); par(); }, {rootMargin: '80px'}).observe(sec);
  document.addEventListener('visibilitychange', play);
  reduce.addEventListener('change', play); mobile.addEventListener('change', play);
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, {passive: true});
})();
