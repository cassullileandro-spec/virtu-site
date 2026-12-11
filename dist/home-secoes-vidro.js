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

/* PROTÓTIPO · comparar a capa de Palestras: ?palestras=b troca a foto provisória (a) pela capa nova do Design (b, no método Codex). Sem o parâmetro: opção (a). */
(() => {
  if (new URLSearchParams(location.search).get('palestras') !== 'b') return;
  const sec = document.getElementById('jornada-0');
  if (!sec) return;
  const base = 'assets/home-v3/palestras-b/capa-palestras-cand-v2-16x9-';
  const img = sec.querySelector('.vd-capa img');
  img.sizes = '(min-width:1024px) 85vw, 100vw';
  img.srcset = [480, 780, 960, 1440, 1672].map(w => `${base}${w}.webp ${w}w`).join(', ');
  img.src = `${base}1440.webp`;
  img.alt = 'Capa de Palestras (opção b, candidata do Design): Veridiana Cavalheri palestrando, com o microfone na mão.';
  sec.querySelector('.vd-fundo').src = `${base}480.webp`;
  sec.dataset.provisorio = 'b';
})();
