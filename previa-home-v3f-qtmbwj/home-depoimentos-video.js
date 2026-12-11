/* PROTÓTIPO · play central nos vídeos de depoimento. Sem JS: vale o player nativo (atributo controls fica no HTML). */
(() => {
  const videos = [...document.querySelectorAll('.ed-dv video')];
  if (!videos.length) return;
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
  videos.forEach(v => {
    const box = v.parentElement;
    const nome = (v.getAttribute('aria-label') || 'depoimento').replace(/^Depoimento de /, '');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ed-vplay';
    btn.setAttribute('aria-label', 'Reproduzir depoimento de ' + nome);
    btn.innerHTML = ICON;
    box.append(btn);
    v.removeAttribute('controls');
    const mostrar = on => { btn.hidden = !on; v.controls = !on; };
    btn.addEventListener('click', () => { mostrar(false); v.play().catch(() => mostrar(true)); v.focus({preventScroll: true}); });
    v.addEventListener('click', () => { if (btn.hidden === false) btn.click(); });
    v.addEventListener('play', () => {
      mostrar(false);
      videos.forEach(o => { if (o !== v && !o.paused) o.pause(); });
    });
    v.addEventListener('ended', () => mostrar(true));
  });
})();
