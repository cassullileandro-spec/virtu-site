// Reveal the page even if the animation bundle cannot load.
let introSeen = false;
try { introSeen = sessionStorage.getItem('virtu:intro-seen') === '1'; } catch {}
if (!introSeen && !matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
  document.documentElement.classList.add('intro-pending');
  window.virtuIntroTimeout = setTimeout(() => {
    document.querySelector('.virtu-intro[open]')?.close();
    document.documentElement.classList.remove('intro-pending');
    document.dispatchEvent(new Event('virtu:intro-complete'));
  }, 8000);
}
