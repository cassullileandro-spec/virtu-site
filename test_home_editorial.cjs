// Exercise the shipped handlers without opening WhatsApp or playing real media.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const nodes = new Map();
const element = key => {
  if (!nodes.has(key)) nodes.set(key, {
    handlers: {}, attributes: {}, paused: true, textContent: '{}', hidden: true,
    addEventListener(type, fn) { this.handlers[type] = fn; },
    querySelector: element, querySelectorAll: () => [],
    setAttribute(key, value) { this.attributes[key] = value; },
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; },
    replaceChildren(...children) { this.children = children; },
    click() { this.clicked = true; }
  });
  return nodes.get(key);
};
const motion = {matches: false, addEventListener() {}};
const document = {querySelector: element, addEventListener() {}, hidden: false, createElement: () => element('created-link')};
vm.runInNewContext(fs.readFileSync(__dirname + '/dist/home-editorial.js', 'utf8'), {
  document, matchMedia: () => motion, window: {},
  FormData: class { constructor(form) { this.values = form.values; } get(key) { return this.values[key]; } }
});
const hero = element('.ed-hero-film');
const toggle = element('.ed-video-toggle');
assert.equal(hero.paused, false);
toggle.handlers.click();
assert.equal(hero.paused, true);
assert.equal(toggle.attributes['aria-pressed'], 'true');
toggle.handlers.click();
assert.equal(hero.paused, false);
motion.matches = true;
hero.pause();
toggle.handlers.click();
assert.equal(hero.paused, false, 'Reduced motion still permits deliberate playback');
toggle.handlers.click();
assert.equal(hero.paused, true);
const film = element('.ed-film-frame video');
element('.ed-play').handlers.click();
assert.equal(film.paused, false);
film.handlers.play();
assert.equal(element('.ed-play').hidden, true);
film.handlers.ended();
assert.equal(element('.ed-play').hidden, false);
const form = element('#proposal-form');
form.reportValidity = () => false;
form.handlers.submit({preventDefault() {}, currentTarget: form});
assert.equal(nodes.has('created-link'), false, 'Invalid form must not open an external page');
form.reportValidity = () => true;
form.values = {nome: 'Teste & revisão', empresa: '<Empresa>', email: 'teste@example.com', tel: '000', formato: 'Online'};
form.handlers.submit({preventDefault() {}, currentTarget: form});
const link = element('created-link');
const url = new URL(link.href);
assert.equal(url.origin + url.pathname, 'https://wa.me/5566996982504');
assert.ok(url.searchParams.get('text').includes('Nome: Teste & revisão'));
assert.ok(url.searchParams.get('text').includes('Empresa: <Empresa>'));
assert.ok(url.searchParams.get('text').includes('Participantes: A definir'));
assert.equal(link.rel, 'noopener noreferrer');
assert.equal(link.clicked, true);
assert.equal(element('#ok').children[0], link);
console.log('PASS: hero pause/reduced motion, film controls, invalid form, encoded proposal and safe external link.');
