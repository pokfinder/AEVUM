'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./src/world');
const wishlist = require('./embodiment/wishlist.json');
test('GOLD.BUILD records ten directives without advancing time or resources',()=>{
  const w=A.replay(A.hailing+'\nWHITE.TURN\nGOLD.EMBODY\n').world;
  const before=A.metrics(w),cycle=w.cycle;
  const r=A.transmit(w,'GOLD.BUILD');
  assert.equal(r.replies.length,10);
  assert.deepEqual(A.metrics(w),before);
  assert.equal(w.cycle,cycle);
  assert.match(w.mission,/no wallet access, purchases, orders, spending/);
  assert.ok(w.people.every(p=>p.directive));
  A.transmit(w,'GOLD.EMBODY');
  assert.match(w.mission,/Wishlist only/);
  assert.throws(()=>A.parse(w,'IRIS / GOLD.BUILD'));
});
test('wishlist is research-only and unknown costs are not invented',()=>{
  assert.equal(wishlist.purchases_enabled,false);
  assert.equal(wishlist.wallet_enabled,false);
  assert.equal(wishlist.hardware_enabled,false);
  assert.equal(wishlist.total,null);
  assert.ok(wishlist.items.every(p=>p.unit_price===null));
});
