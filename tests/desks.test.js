'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../src/world');
const D=require('../src/desks');
const station=require('../radio');
const print=require('../src/print');
const start=()=>A.replay(A.hailing+'\nWHITE.TURN\n').world;
const next=w=>A.transmit(w,'WHITE.TURN');

test('ten desk identities, ten instruments and all ten watches agree',()=>{
  const w=start();
  assert.deepEqual([...D.floor].sort(),[0,1,2,3,4,5,6,7,8,9]);
  assert.equal(new Set(D.stations.map(d=>d.tool)).size,10);
  for (const [index,a] of w.people.entries()) {
    assert.equal(D.number(A,a),index);
    const d=D.station(A,a);
    assert.equal(d.name,a.name);
    assert.ok(D.readout(w,a));
    assert.equal(D.readings(w,a).length,3);
    assert.equal(a.memory[0].actual,a.skill);
    assert.ok(a.memory[0].decision);
    assert.ok(print.inside(w).includes(d.tool));
  }
});

test('cycle one transfers the signal, one name and exactly one unit of care',()=>{
  const w=start();
  const link=(from,to,key,amount)=>({from,to,key,amount});
  assert.deepEqual(D.links(w,'Iris'),{
    received:[link('Sol','Iris','light',1)],sent:[link('Iris','Lyra','voices',1)]
  });
  assert.deepEqual(D.links(w,'Lyra').sent,[link('Lyra','Noor','decoded',1)]);
  assert.deepEqual(D.links(w,'Noor').sent,[link('Noor','Red vault','kept',1)]);
  assert.deepEqual(D.links(w,'Vale').sent,[link('Vale','Sol','energy',1)]);
  assert.deepEqual(D.links(w,'Rook').received,[link('Sol','Rook','light',2),
    link('Vesper','Rook','stone',2),link('Stores','Rook','stone',2)]);
  assert.equal(w.watch.receipts.length,17);
});

test('the actual worker gets credit when Ada redirects a desk',()=>{
  const w=start();
  const watch=A.transmit(w,'Sol / GLASS.LISTEN');
  assert.equal(watch.replies[0].actual,'GLASS.LISTEN');
  assert.equal(D.station(A,w.people[0]).name,'Sol');
  assert.equal(D.links(w,'Lyra').received[0].from,'Sol');
  assert.equal(D.links(w,'Mira').received[0].from,'Stores');
  assert.equal(D.links(w,'Iris').sent[0].to,'Antenna');
  assert.ok(!D.links(w,'Iris').sent.some(r=>r.to==='Lyra'));
});

test('forecast is read-only for every combination of desk and task',()=>{
  const w=start(),before=structuredClone(w);
  for (const a of w.people) for (const task of A.jobs) {
    const raw=A.packet(a.name,task);
    const forecast=D.forecast(A,w,raw);
    const actual=A.transmit(structuredClone(w),raw);
    assert.deepEqual(forecast.entry,actual);
    assert.equal(forecast.lead.from,a.name);
    assert.ok(forecast.lead.decision);
  }
  assert.deepEqual(w,before);
  assert.match(D.forecast(A,w,'SOL / GLASS.READ').lead.decision,/No signal/);
  w.people[0].energy=0;
  assert.equal(D.forecast(A,w,'SOL / LIGHT.DRAW').lead.actual,'WHITE.REST');
});

test('recall, pause, waking and growth instructions preserve the last working handoffs',()=>{
  const w=start();
  const recorded=structuredClone(w.watch);
  A.transmit(w,'WHITE.STILL');
  assert.throws(()=>D.forecast(A,w,'Pip / THREAD.SEND'),/WHITE.WAKE/);
  for(const code of ['GOLD.HOLD','Pip / RED.RECALL',A.hailing,'WHITE.WAKE','GOLD.RISE']) A.transmit(w,code);
  assert.deepEqual(w.watch,recorded);
  next(w);
  assert.equal(w.watch.cycle,2);
  assert.equal(w.watch.serial,w.serial);
});

test('an arrival shares the mentor’s desk and keeps a separate memory',()=>{
  const w=start();
  for(let i=0;i<4;i++) next(w);
  const echo=w.people[10];
  assert.equal(echo.name,'Echo');
  assert.equal(D.station(A,echo).name,'Mira');
  assert.equal(echo.memory.length,1);
  assert.equal(w.people[1].memory.length,5);
  const gate=w.watch.receipts.filter(t=>t.to==='Gate');
  for(const [k,amount] of [['light',4],['food',4],['kept',1]]) {
    assert.equal(gate.filter(t=>t.key===k).reduce((sum,t)=>sum+t.amount,0),amount);
  }
  assert.equal(w.log.at(-1).replies.filter(r=>r.text.includes('letter is under')).length,1);
  const signal=A.transmit(w,'ECHO / SEED.SOW');
  assert.equal(signal.intent,'∞ / ECHO / SEED.SOW');
  assert.ok(D.links(w,'Echo').sent.some(t=>t.key==='food'));
});

test('receipts account for all stock, consumption and overflow across 320 watches',()=>{
  const w=start();
  let over=0;
  for(let cycle=0;cycle<320;cycle++) {
    const before={...w}, mouths=Math.ceil(w.people.length/2);
    next(w);
    const rows=w.watch.receipts;
    over+=rows.filter(t=>t.to==='Overflow').length;
    for(const r of rows) {
      assert.ok(Number.isInteger(r.amount)&&r.amount>0);
      assert.ok(!D.quantity(r.key,r.amount).includes('undefined'));
    }
    for(const k of ['light','stone','food','voices','decoded','kept','rooms']){
      const storage=['Stores','Antenna','Reading tray','Red vault','East stair'];
      const prior=Math.max(0,before[k]-(['light','food'].includes(k)?mouths:0));
      const balance=rows.filter(r=>r.key===k).reduce((sum,r)=>sum+
        (storage.includes(r.to)?r.amount:0)-(storage.includes(r.from)?r.amount:0),prior);
      assert.equal(balance,w[k],k+' at cycle '+w.cycle);
    }
  }
  assert.ok(over>0);
  assert.equal(w.people.length,64);
  assert.equal(new Set(w.people.map(a=>D.station(A,a))).size,10);
});

test('both radio builds keep the same data, with no photo in the default checkout',()=>{
  const html=station().receiver({separatePhoto:true});
  assert.match(html,/class="photo"/);
  assert.match(html,/url\("observatory.png"\)/);
  assert.doesNotMatch(html,/\/\*@[a-z]+\*\//);
  assert.match(html,/Ada Nakamoto’s winged Bitcoin insignia/);
  const artless=station().receiver();
  assert.doesNotMatch(artless,/url\("observatory.png"\)/);
});
