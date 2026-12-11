/* PROTÓTIPO · reveal discreto das seções com barra de vidro. Sem JS ou com movimento reduzido: tudo visível. */
(() => {
  const root = document.querySelector('.ed-vidro');
  if (!root) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  root.classList.add('vd-js');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), {threshold: .18});
  root.querySelectorAll('.vd-secao').forEach(s => io.observe(s));
})();
