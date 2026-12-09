const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const boot = fs.readFileSync(__dirname + '/sources/home-intro-boot.js', 'utf8');
const script = fs.readFileSync(__dirname + '/dist/home-intro.js', 'utf8');
function setup({reduce=false, hash='', back=false, ready=4, gsap=true, bundle=true}={}) {
  const timers = new Map(), classes = new Set(), calls = [], events = [];
  let timerId = 0, tl;
  const emitter = props => Object.assign({
    handlers: {},
    addEventListener(name, fn) { (this.handlers[name] ||= []).push(fn); },
    removeEventListener(name, fn) { this.handlers[name] = (this.handlers[name] || []).filter(f => f !== fn); },
    emit(name, event) { (this.handlers[name] || []).forEach(fn => fn(event)); }
  }, props);
  const button = emitter({});
  const intro = emitter({open:false, querySelector:()=>button,
    showModal() { this.open = true; }, close() {this.open = false;this.emit('close');}});
  const film = emitter({readyState:ready});
  const motion = emitter({matches:reduce});
  const root = {classList:{add:k=>classes.add(k), remove:k=>classes.delete(k), contains:k=>classes.has(k)}};
  const document = {documentElement:root, dispatchEvent:e=>events.push(e.type), querySelector:s=>s.includes('virtu-intro') ? intro : film};
  const engine = {timeline(options) {
    tl = {options, killed:false, kill() {this.killed=true;}, to(target, props, at) {calls.push({target, props, at});return this;}};
    return tl;
  }};
  const window = emitter({gsap:gsap ? engine : undefined});
  const context = vm.createContext({window, document, gsap:engine, matchMedia:()=>motion, location:{hash},
    performance:{getEntriesByType:()=>[{type:back ? 'back_forward' : 'navigate'}]},
    setTimeout:(fn, ms)=>{timers.set(++timerId,{fn,ms});return timerId;}, clearTimeout:id=>timers.delete(id),
    Event:class {constructor(type) {this.type=type;}}
  });
  vm.runInContext(boot, context);
  if (bundle) vm.runInContext(script, context);
  return {intro, film, button, motion, timers, classes, calls, events, get timeline() {return tl;}};
}
function unlocked(s) {
  assert.equal(s.intro.open,false);
  assert.equal(s.classes.has('intro-pending'),false);
  assert.equal(s.timers.size,0);
  assert.equal(s.events.filter(e=>e==='virtu:intro-complete').length,1);
}
const normal = setup();
assert.equal(normal.intro.open,true);
assert.equal(normal.calls.find(c=>c.target==='.virtu-intro-zoom').props.scale,120);
normal.timeline.options.onComplete();unlocked(normal);
normal.button.emit('click');unlocked(normal); // Cleanup is idempotent.
const skipped=setup();skipped.button.emit('click');unlocked(skipped);assert.equal(skipped.timeline.killed,true);
const escape=setup();let cancelled=false;escape.intro.emit('cancel',{preventDefault(){cancelled=true;}});unlocked(escape);assert.ok(cancelled);
const slow=setup({ready:0});assert.equal(slow.timeline,undefined);
[...slow.timers.values()].find(t=>t.ms===1400).fn();assert.ok(slow.timeline);slow.timeline.options.onComplete();unlocked(slow);
const loaded=setup({ready:0});loaded.film.emit('loadeddata');assert.ok(loaded.timeline);loaded.timeline.options.onComplete();unlocked(loaded);
const changed=setup();changed.motion.emit('change');unlocked(changed);
unlocked(setup({gsap:false}));
const failure=setup({bundle:false});[...failure.timers.values()][0].fn();
assert.equal(failure.classes.has('intro-pending'),false);
assert.ok(failure.events.includes('virtu:intro-complete'));
for (const options of [{reduce:true},{hash:'#palestra'},{back:true}]) {
  const skipped=setup(options);assert.equal(skipped.intro.open,false);assert.equal(skipped.timers.size,0);
}
console.log('PASS: intro completion, skip, Escape, slow/video-ready paths, motion change, missing bundles, deep links and history.');
