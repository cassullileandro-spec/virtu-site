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
  const sizer = document.createElement('span');
  sizer.className = 'ed-typed-sz';
  items.forEach(t => { const s = document.createElement('span'); s.textContent = t; sizer.append(s); });
  const live = document.createElement('span');
  live.className = 'ed-typed-live';
  typed.append(sizer, live);
  head.querySelector('h2').after(typed);
  head.classList.add('is-typing');
  let i = 0, n = items[0].length, mode = 'hold', timer = 0, visible = true, inView = true;
  live.textContent = items[0];
  const run = () => (visible && inView && !reduce.matches);
  const schedule = ms => { clearTimeout(timer); timer = setTimeout(step, ms); };
  function step() {
    if (!run()) return;
    if (mode === 'hold') { mode = 'erase'; schedule(0); return; }
    if (mode === 'erase') {
      n -= 1; live.textContent = items[i].slice(0, n);
      if (n <= 0) { i = (i + 1) % items.length; mode = 'type'; schedule(GAP); } else schedule(ERASE);
      return;
    }
    n += 1; live.textContent = items[i].slice(0, n);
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
