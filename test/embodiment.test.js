'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../src/world');
const D=require('../src/desks');
const signal='∞ / INSIDE / GOLD.EMBODY';
const seed=A.hailing+'\n∞ / INSIDE / WHITE.TURN\n';
test('embodiment broadcasts to all ten desks without advancing the world',()=>{
  const {world:w}=A.replay(seed);
  const before=A.metrics(w),cycle=w.cycle,watch=structuredClone(w.watch);
  const preview=D.forecast(A,w,signal);
  assert.equal(preview.entry.replies.length,10);
  assert.equal(w.mission,undefined);
  const entry=A.transmit(w,signal);
  assert.equal(entry.replies.length,10);
  assert.equal(new Set(entry.replies.map(r=>r.from)).size,10);
  assert.deepEqual(entry.changes,[]);
  assert.deepEqual(A.metrics(w),before);
  assert.equal(w.cycle,cycle);
  assert.deepEqual(w.watch,watch);
  for(const a of w.people){
    assert.ok(a.directive);
    assert.equal(a.memory.at(-1).actual,'GOLD.EMBODY');
  }
  assert.deepEqual(A.replay(seed+signal+'\n').world,w);
});
test('mission persists after ordinary watches and is inherited by newcomers',()=>{
  const {world:w}=A.replay(seed+signal+'\n');
  const mission=w.mission;
  for(let i=0;i<8;i++) A.transmit(w,'WHITE.TURN');
  assert.equal(w.mission,mission);
  assert.ok(w.people.every(a=>a.directive));
  // Explicitly exercise admission with safe synthetic conditions.
  w.cycle=w.lastArrival+5; w.rooms=w.people.length+1; w.kept=1;
  w.glass=90; w.light=20; w.food=20; w.growth=true; w.still=false;
  const arrival=A.transmit(w,'GOLD.CALL');
  assert.ok(arrival.arrival);
  assert.ok(w.people.at(-1).directive);
});
test('circle-only command works while paused, with no resource changes',()=>{
  const {world:w}=A.replay(seed);
  assert.throws(()=>A.transmit(w,'∞ / IRIS / GOLD.EMBODY'),/INSIDE/);
  A.transmit(w,'WHITE.STILL');
  const before=A.metrics(w);
  A.transmit(w,signal);
  assert.equal(w.still,true);
  assert.deepEqual(A.metrics(w),before);
});
