'use strict';
// Molde PALESTRA (palestra-eu, palestra-cinco-dimensoes): entradas por rolagem, item ativo da lista de temas e rodapé com o nome gigante.
// Tudo respeita prefers-reduced-motion: sem animação, estado final, todos os itens plenos. Constantes no topo para o Design ajustar.
(() => {
  const page = document.querySelector('.palestra-page');
  if (!page) return;
  const MOV = {
    SUBIDA_PX: 24, BLOCO_MS: 600, BLOCO_ENTRA_EM: 'top 85%',
    HERO_FOTO_MS: 1400, HERO_LINHA_MS: 700, HERO_ATRASO_MS: 90,
    ITEM_ATIVO_FAIXA: '-46% 0px -46% 0px'   // faixa central da tela em que um item conta como "ativo" (IntersectionObserver rootMargin)
  };
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  if (hasGsap) {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const ease = 'cubic-bezier(.2,.7,.2,1)';
      const once = (trigger, vars, start = MOV.BLOCO_ENTRA_EM) => { vars.scrollTrigger = {trigger, start, once: true}; return vars; };
      // hero composto: texto entra em sequência (voltar, chamada, título, parágrafos, botão); palavra gigante e figuras surgem em fade; painéis (Cinco) sobem em cascata
      const heroText = ['.pl-hero .pl-voltar', '.pl-hero .pl-eyebrow', '.pl-hero h1', '.pl-hero .pl-lead2', '.pl-hero .pl-p2', '.pl-hero .sb-btn'].map(s => page.querySelector(s)).filter(Boolean);
      const heroCena = [...page.querySelectorAll('.pl-hero .pl-cena .vx-palavra, .pl-hero .pl-cena .vx-figura, .pl-hero .pl-plateia')];
      const paineis = [...page.querySelectorAll('.pl-hero .pl-painel')];
      gsap.set(heroText, {y: MOV.SUBIDA_PX, opacity: 0});
      gsap.set(heroCena, {opacity: 0});
      gsap.set(paineis, {y: MOV.SUBIDA_PX * 1.5, opacity: 0});
      const intro = gsap.timeline({paused: true, defaults: {ease}});
      intro.to(heroCena, {opacity: 1, duration: MOV.HERO_FOTO_MS / 1000, ease: 'power2.out', stagger: .12}, 0);
      heroText.forEach((el, i) => intro.to(el, {y: 0, opacity: 1, duration: MOV.HERO_LINHA_MS / 1000}, .2 + i * MOV.HERO_ATRASO_MS / 1000));
      paineis.forEach((el, i) => intro.to(el, {y: 0, opacity: 1, duration: MOV.HERO_LINHA_MS / 1000}, .7 + i * .12));
      Promise.resolve(document.fonts.ready).then(() => intro.play());
      // blocos de texto e itens: sobem 24 px com fade, uma vez
      const blocks = gsap.utils.toArray('[data-rv]');
      blocks.forEach(el => { gsap.set(el, {y: MOV.SUBIDA_PX, opacity: 0}); gsap.to(el, once(el, {y: 0, opacity: 1, duration: MOV.BLOCO_MS / 1000, ease, onComplete: () => gsap.set(el, {clearProps: 'transform,opacity'})})); });
      const midia = page.querySelector('.pl-midia');
      if (midia) { gsap.set(midia, {y: MOV.SUBIDA_PX, opacity: 0}); gsap.to(midia, once(midia, {y: 0, opacity: 1, duration: MOV.BLOCO_MS / 1000, ease, onComplete: () => gsap.set(midia, {clearProps: 'transform,opacity'})}, 'top 85%')); }
      return () => { intro.kill(); gsap.set([heroText, heroCena, paineis, blocks, midia].flat().filter(Boolean), {clearProps: 'all'}); };
    });
  }

  // lista de temas: o item no meio da tela fica pleno, os outros recuam (só com movimento permitido)
  const temas = page.querySelector('.pl-temas');
  const itens = temas ? [...temas.querySelectorAll('.pl-it')] : [];
  if (temas && itens.length && 'IntersectionObserver' in window) {
    const liga = () => {
      temas.classList.toggle('is-dim', !reduce.matches);
      if (reduce.matches) itens.forEach(i => i.classList.remove('is-on'));
    };
    liga(); reduce.addEventListener && reduce.addEventListener('change', liga);
    const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle('is-on', en.isIntersecting)), {rootMargin: MOV.ITEM_ATIVO_FAIXA, threshold: 0});
    itens.forEach(i => io.observe(i));
    // sem nenhum ativo (ex.: topo/fim da lista) todos ficam plenos, para nada sumir
    const todos = () => temas.classList.toggle('is-dim', !reduce.matches && itens.some(i => i.classList.contains('is-on')));
    new MutationObserver(todos).observe(temas, {subtree: true, attributes: true, attributeFilter: ['class']});
  }

  // rodapé (igual ao da home v3f / Sobre): "Virtù" gigante; letras sobem ao entrar
  const footer = document.querySelector('.footer-v2');
  const footerName = footer && footer.querySelector('.footer-v2-name .fn-word');
  if (footerName && hasGsap) {
    const F = {LETRAS_SOBEM_PCT: 24, LETRAS_DURACAO_S: 1.0, LETRAS_ATRASO_S: .08, NOME_PARALAXE_PCT: 6};
    footerName.replaceChildren(...[...footerName.textContent].map(ch => Object.assign(document.createElement('span'), {className: 'fn-l', textContent: ch})));
    const letters = footerName.querySelectorAll('.fn-l');
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(letters, {yPercent: F.LETRAS_SOBEM_PCT, opacity: 0});
      gsap.to(letters, {yPercent: 0, opacity: 1, duration: F.LETRAS_DURACAO_S, ease: 'power3.out', stagger: F.LETRAS_ATRASO_S, scrollTrigger: {trigger: footer, start: 'top 75%', once: true}});
      gsap.fromTo(footerName, {yPercent: F.NOME_PARALAXE_PCT}, {yPercent: 0, ease: 'none', scrollTrigger: {trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: .6}});
      return () => gsap.set([letters, footerName], {clearProps: 'all'});
    });
  }
})();
