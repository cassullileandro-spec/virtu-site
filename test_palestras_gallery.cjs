const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const callbacks = {};
const cards = Array.from({length:6}, () => ({offsetWidth:446,style:{removeProperty(key){delete this[key];}}}));
const images = cards.map(() => ({loading:'lazy'}));
const viewport = {clientWidth:1440};
const gallery = {
  classList:{toggle(_,value){this.moving=value;}},
  querySelector: selector => selector.includes('window') ? viewport : {},
  querySelectorAll: selector => selector === 'figure' ? cards : images
};
const preference = {matches:false,addEventListener(_,fn){callbacks.preference=fn;}};
const document = {hidden:false,querySelector:()=>gallery,addEventListener(_,fn){callbacks.visibility=fn;}};
let next = 0;
const frames = new Map();
vm.runInNewContext(fs.readFileSync('dist/palestras-gallery.js','utf8'), {
  document,matchMedia:()=>preference,getComputedStyle:()=>({gap:'29'}),
  requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},
  cancelAnimationFrame:id=>frames.delete(id),
  ResizeObserver:class{constructor(fn){callbacks.resize=fn;}observe(){}},
  IntersectionObserver:class{constructor(fn){callbacks.intersection=fn;}observe(){}}
});
function tick(time){const [id,fn]=frames.entries().next().value;frames.delete(id);fn(time);}
callbacks.resize(); callbacks.intersection([{isIntersecting:true}]);
assert(images.every(i=>i.loading==='eager'));
assert.equal(frames.size,1);
tick(100); const start = cards[0].style.transform; tick(140);
assert.notEqual(cards[0].style.transform,start);
for(let i=2;i<2100;i++) tick(100+i*40);
const positions=cards.map(c=>Number(c.style.transform.match(/translate3d\(([-.\d]+)/)[1])).sort((a,b)=>a-b);
assert(positions[0]<=0 && positions[0]>=-475);
for(let i=1;i<6;i++) assert(Math.abs(positions[i]-positions[i-1]-475)<.001);
preference.matches=true;callbacks.preference();
assert.equal(frames.size,0);assert(cards.every(c=>!c.style.transform));
preference.matches=false;callbacks.preference();assert.equal(frames.size,1);
callbacks.intersection([{isIntersecting:false}]);assert.equal(frames.size,0);
console.log('Gallery: continuous spacing, preload, reduced motion and offscreen pause passed.');
