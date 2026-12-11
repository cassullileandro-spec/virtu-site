/* PROTÓTIPO · "Liderança transformada em" + setores digitados, um por vez. Sem JS ou com movimento reduzido: lista estática (o <p> com os 5 setores). */
(() => {
  const head = document.querySelector('.home-clients-heading');
  if (!head) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;
  const items = [...head.querySelectorAll('.ed-sector')].map(s => s.textContent.trim()).filter(Boolean);
  if (items.length < 2) return;
  const TYPE = 80, HOLD = 1800, ERASE = 40, GAP = 350;
  const typed = document.createElement('span');
  typed.className = 'ed-typed';
  typed.setAttribute('aria-hidden', 'true');
  // desktop: uma linha só; o sizer (todas as palavras, invisíveis) reserva a largura da maior palavra, então o texto fixo não anda.
  // celular: "Liderança transformada" numa linha e "em <palavra>" na de baixo (o "em" visual vem de .ed-typed-em; o do h2 fica só para leitor de tela).
  const h2 = head.querySelector('h2');
  const tail = h2.textContent.match(/^(.*?)[\s\u00a0]+em$/);
  if (tail) {
    h2.textContent = tail[1];
    const hem = document.createElement('span');
    hem.className = 'ed-h-em';
    hem.textContent = '\u00a0em';
    h2.append(hem);
  }
  const emVisual = document.createElement('span');
  emVisual.className = 'ed-typed-em';
  emVisual.textContent = 'em\u00a0';
  const sizer = document.createElement('span');
  sizer.className = 'ed-typed-sz';
  items.forEach(t => { const x = document.createElement('span'); x.textContent = t; sizer.append(x); });
  // a palavra inteira reserva a largura (parte ainda não digitada fica invisível): sem tremer, e a linha tem altura fixa
  const live = document.createElement('span');
  live.className = 'ed-typed-live';
  const done = document.createElement('span');
  done.className = 'ed-typed-done';
  const rest = document.createElement('span');
  rest.className = 'ed-typed-rest';
  live.append(done, rest);
  typed.append(emVisual, sizer, live);
  const show = () => { done.textContent = items[i].slice(0, n); rest.textContent = items[i].slice(n); };
  h2.after(typed);
  head.classList.add('is-typing');
  let i = 0, n = items[0].length, mode = 'hold', timer = 0, visible = true, inView = true;
  show();
  const run = () => (visible && inView && !reduce.matches);
  const schedule = ms => { clearTimeout(timer); timer = setTimeout(step, ms); };
  function step() {
    if (!run()) return;
    if (mode === 'hold') { mode = 'erase'; schedule(0); return; }
    if (mode === 'erase') {
      n -= 1; show();
      if (n <= 0) { i = (i + 1) % items.length; mode = 'type'; schedule(GAP); } else schedule(ERASE);
      return;
    }
    n += 1; show();
    if (n >= items[i].length) { mode = 'hold'; schedule(HOLD); } else schedule(TYPE);
  }
  const resume = () => { if (run()) schedule(mode === 'hold' ? HOLD : TYPE); else clearTimeout(timer); };
  document.addEventListener('visibilitychange', () => { visible = document.visibilityState === 'visible'; resume(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; resume(); }).observe(head);
  reduce.addEventListener?.('change', () => {
    if (reduce.matches) { clearTimeout(timer); head.classList.remove('is-typing'); typed.remove(); }
  });
  schedule(HOLD);
})();
