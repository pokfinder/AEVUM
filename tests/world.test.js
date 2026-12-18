'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const A = require('../src/world');
const first = A.hailing+'\n';
const play = (...lines) => A.replay(first + lines.join('\n')).world;
const tick = (w,n=1) => { while(n-->0) A.transmit(w,'WHITE.TURN'); };

test('two receivers, six signs, ten distinct founder stations', () => {
  const w=play();
  assert.deepEqual(A.signs.map(([symbol])=>symbol),['Ø','∞','WHITE','RED','GOLD','GLASS']);
  assert.equal(w.cycle,0);
  assert.equal(w.people.length,10);
  assert.equal(new Set(w.people.map(p=>p.skill)).size,10);
  assert.equal(w.log[0].replies.length,10);
  assert.equal(A.parse(w,'∞, do you copy?').line,A.hailing);
  assert.equal(A.parse(w,'forever do you copy').line,A.hailing);
  assert.equal(A.parse(w,'glass listen').line,'∞ / IRIS / GLASS.LISTEN');
});

test('a single watch issues ten coded orders with measurable consequences', () => {
  const w=play('WHITE.TURN');
  const r=w.log[1];
  assert.equal(r.intent,'∞ / ROOK / STONE.RAISE');
  assert.equal(r.replies.length,10);
  for (const [i,p] of w.people.entries()) {
    const reply=r.replies[i];
    assert.equal(reply.from,p.name);
    assert.equal(reply.line,A.packet(p.name,p.skill));
    assert.equal(p.memory[0].actual,reply.actual);
    assert.equal(p.memory[0].report,reply.text);
  }
  assert.deepEqual(A.metrics(w),{residents:10,rooms:11,glass:90,light:18,food:20,stone:3,
    signals:0,decoded:0,archived:1});
  assert.deepEqual(r.changes[0],{label:'rooms',before:10,after:11});
});

test('priority orders change the world and can be redirected', () => {
  const w=play('∞ / iris / glass.listen');
  assert.equal(w.voices,1);
  assert.equal(w.log.at(-1).replies[4].effect,'+2 signals, −1 light');
  const other=play('pip / light.draw');
  assert.equal(other.people[9].skill,'THREAD.SEND');
  assert.equal(other.people[9].memory[0].actual,'LIGHT.DRAW');
  assert.equal(other.light,30);
});

test('a resident may rest or change course when an order is impossible', () => {
  const w=play();
  w.people[0].energy=0;
  const last=A.transmit(w,'SOL / LIGHT.DRAW');
  assert.equal(last.replies[0].actual,'WHITE.REST');
  assert.match(last.replies[0].text,/Off watch/);
  assert.equal(w.people[0].energy,4);
  const v=play('SOL / GLASS.READ');
  assert.equal(v.people[0].memory[0].actual,'LIGHT.DRAW');
  assert.equal(v.people[0].memory[0].order,'∞ / SOL / GLASS.READ');
});

test('the first admission needs five watches and Echo works on the following turn', () => {
  const w=play();
  tick(w,4);
  assert.equal(w.people.length,10);
  assert.throws(()=>A.transmit(w,'GOLD.CALL'),/Five cycles/);
  tick(w);
  assert.equal(w.log.at(-1).arrival,'Echo');
  assert.equal(w.log.at(-1).replies[9].actual,'THREAD.SEND');
  assert.equal(w.people[10].born,5);
  assert.equal(w.people[10].memory.length,1);
  tick(w);
  assert.equal(w.people[10].work,1);
  assert.equal(w.people[10].memory.length,2);
  assert.equal(A.transmit(w,'ECHO / RED.RECALL').replies.length,1);
});

test('held growth preserves the ten, clock stop blocks work and admissions but allows recall', () => {
  const w=play('GOLD.HOLD');
  tick(w,12);
  assert.equal(w.people.length,10);
  A.transmit(w,'WHITE.STILL');
  A.transmit(w,'GOLD.RISE');
  assert.equal(A.ready(w),false);
  for (const line of ['WHITE.TURN','GOLD.CALL','MIRA / SEED.SOW']) {
    const copy=structuredClone(w);
    assert.throws(()=>A.transmit(w,line),/WHITE.WAKE/);
    assert.deepEqual(w,copy);
  }
  const reply=A.transmit(w,'PIP / RED.RECALL');
  assert.equal(reply.replies[0].text,w.people[9].memory.at(-1).report);
  assert.equal(w.cycle,12);
  A.transmit(w,'WHITE.WAKE');
  assert.equal(A.ready(w),true);
  const before=A.metrics(w);
  A.transmit(w,'GOLD.CALL');
  assert.equal(w.people.length,11);
  assert.equal(w.cycle,12);
  assert.equal(before.light-w.light,4);
  assert.equal(before.food-w.food,4);
  assert.equal(before.archived-w.kept,1);
  assert.throws(()=>A.transmit(w,'GOLD.CALL'),/Five cycles/);
});

test('each gate dependency blocks admission without touching state', () => {
  const base=play('GOLD.HOLD');
  tick(base,8);
  A.transmit(base,'GOLD.RISE');
  assert.ok(A.ready(base));
  for (const field of [{rooms:10},{kept:0},{glass:74},{food:7},{light:7},{growth:false}]) {
    const w=Object.assign(structuredClone(base),field);
    const before=structuredClone(w);
    assert.throws(()=>A.transmit(w,'GOLD.CALL'),/Gate waiting/);
    assert.deepEqual(w,before);
  }
});

test('only one valid public sentence can be processed at a time', () => {
  const w=play();
  for (const raw of ['Ø / INSIDE / WHITE.TURN','∞ / ∞ / WHITE.TURN','NOOR / WHITE.STILL',
    'INSIDE / SEED.SOW','ECHO / RED.RECALL','GOLD.CALL','RED.OPEN','WHITE.REST',
    'WHITE.TURN\nGOLD.HOLD','x'.repeat(121),'__proto__','constructor','<script>',
    'WHITE.TURN; echo test',null,'','/ WHITE.TURN']) {
    const before=structuredClone(w);
    assert.throws(()=>A.transmit(w,raw));
    assert.deepEqual(w,before);
  }
  assert.throws(()=>A.replay('WHITE.TURN'),/first line/);
  assert.throws(()=>A.replay(first+'bad'),/Transmission 2/);
  assert.throws(()=>A.replay(first.repeat(5001)),/5,000/);
  assert.throws(()=>A.replay('x'.repeat(300001)),/300,000/);
});

test('replay is deterministic, even after old memories roll out', () => {
  const log=first+'white turn\r\n∞ / iris / glass.listen\n'+'WHITE.TURN\n'.repeat(40);
  const run=A.replay(log);
  assert.deepEqual(run,A.replay(run.source));
  assert.equal(run.world.log.length,24);
  assert.equal(run.world.people[0].memory.length,6);
  assert.equal(run.world.people[0].memory.at(-1).cycle,42);
});

test('hundreds of cycles respect the housing, stamina and population bounds', () => {
  const w=play();
  let arrival=0;
  for (let i=0;i<400;i++) {
    const r=A.transmit(w,'WHITE.TURN');
    if (r.arrival) {
      assert.ok(w.cycle-arrival>=5);
      arrival=w.cycle;
    }
    assert.ok(w.people.length<=w.rooms && w.rooms<=A.cap);
    assert.ok(w.glass>=0 && w.glass<=100);
    assert.ok(Object.values(A.metrics(w)).every(n=>Number.isInteger(n) && n>=0));
    assert.ok(w.people.every(p=>p.energy>=0 && p.energy<=4 && p.memory.length<=6));
    assert.equal(r.replies.length,w.people.length);
  }
  assert.equal(w.people.length,A.cap);
  assert.equal(new Set(w.people.map(p=>p.name)).size,A.cap);
});
