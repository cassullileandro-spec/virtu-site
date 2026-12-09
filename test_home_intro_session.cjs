'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const boot = fs.readFileSync('sources/home-intro-boot.js', 'utf8');
function run({seen=false, reduced=false, hash='', navigation='navigate', blocked=false}={}) {
  let pending=false;
  vm.runInNewContext(boot, {
    sessionStorage:{getItem(){if(blocked) throw Error('unavailable');return seen?'1':null;}},
    matchMedia:()=>({matches:reduced}), location:{hash},
    performance:{getEntriesByType:()=>[{type:navigation}]},
    document:{documentElement:{classList:{add(){pending=true;}}}},
    window:{}, setTimeout:()=>1
  });
  return pending;
}
assert.equal(run(),true);
assert.equal(run({seen:true}),false);
assert.equal(run({reduced:true}),false);
assert.equal(run({hash:'#palestra'}),false);
assert.equal(run({navigation:'back_forward'}),false);
assert.equal(run({blocked:true}),true);
console.log('PASS: intro first visit, session return, reduced motion, anchors, history and unavailable storage.');
