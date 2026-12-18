'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const station = require('../radio');
const A = require('../src/world');

function fixture(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aevum-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  fs.mkdirSync(path.join(dir,'world'));
  fs.writeFileSync(path.join(dir,'README.md'),'# AEVUM\n<!-- inside -->\n<!-- /inside -->\nKeep me.\n');
  const radio=station(dir);
  radio.save(A.replay(A.hailing+'\nWHITE.TURN'));
  return {dir,radio,read:name=>fs.readFileSync(path.join(dir,name),'utf8')};
}

test('the published world is exactly reproducible from its record',()=>{
  const {world,source}=station().check();
  assert.deepEqual(world,A.replay(source).world);
});

test('a send updates all reports in step and preserves surrounding writing',t=>{
  const {radio,read}=fixture(t);
  for(let i=0;i<4;i++) radio.send('white turn');
  const {world}=radio.check();
  assert.equal(world.people[10].name,'Echo');
  assert.match(read('README.md'),/Keep me/);
  assert.match(read('README.md'),/11 residents/);
  assert.match(read('world/inside.md'),/Echo joined the circle/);
  assert.match(read('world/atlas.svg'),/11 residents at cycle 0005/);
  assert.match(read('world/radio.txt'),/∞ \/ INSIDE \/ WHITE\.TURN\n$/);
});

test('invalid and duplicate-line input cannot partially advance a recorded world',t=>{
  const {radio}=fixture(t);
  const start=radio.check();
  for(const raw of ['\nWHITE.TURN','WHITE.TURN\nWHITE.TURN','GOLD.CALL','RED.OPEN','?']) {
    assert.throws(()=>radio.send(raw));
    assert.deepEqual(radio.check(),start);
  }
});

test('changes to generated output are detected before writing',t=>{
  const {radio,dir,read}=fixture(t);
  const original=read('world/radio.txt');
  fs.appendFileSync(path.join(dir,'world/inside.md'),'changed');
  assert.throws(()=>radio.send('WHITE.TURN'),/out of date/);
  assert.equal(read('world/radio.txt'),original);
});

// Exercise the actual offline script and its handlers with a small in-memory view.
// This checks behavior and state persistence without claiming browser layout coverage.
function receiver(memory=new Map(),record) {
  let html=station().receiver();
  if(record) html=html.replace('const seed = '+JSON.stringify(station().load().source),
                               'const seed = '+JSON.stringify(record));
  assert.doesNotMatch(html,/\/\*@(?:world|atlas|seed)\*\//);
  assert.doesNotMatch(html,/<(?:script|link|img)\s+[^>]*(?:src|href)=/);
  const fields=new Map();
  function element(id) {
    if(!fields.has(id)) fields.set(id,{
      value:'',textContent:'',innerHTML:'',focus(){},showModal(){this.open=true;},close(){this.open=false;}
    });
    return fields.get(id);
  }
  const context=vm.createContext({
    document:{getElementById:element, querySelectorAll:()=>[],addEventListener(){}},
    window:{scrollY:0},
    localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
  });
  const run=js=>vm.runInContext(js,context,{timeout:2000});
  run(html.split('<script>')[1].split('</script>')[0]);
  return {element,run};
}

test('offline controls display roles, codebook and memory, validate signals and restore the timeline',()=>{
  const memory=new Map();
  const {run,element}=receiver(memory);
  const initial=run('w.serial');
  assert.match(element('reports').innerHTML,/Iris/);
  assert.match(element('atlas').innerHTML,/Open Pip station/);
  run('person(9)');
  assert.match(element('title').textContent,/Pip/);
  run('book()');
  assert.match(element('sheet').innerHTML,/GOLD.HOLD/);
  run('compose("WHITE.TURN")');
  const input=element('signal');
  input.value='<img>'; input.oninput();
  assert.ok(element('send').disabled);
  input.value='pip / red.recall'; input.oninput();
  assert.equal(element('to').value,'PIP');
  assert.equal(element('order').value,'RED.RECALL');
  assert.ok(!element('send').disabled);
  element('compose').onsubmit({preventDefault(){}});
  assert.equal(run('w.serial'),initial+1);
  assert.equal(receiver(memory).run('w.serial'),initial+1);
  run('commands.undo()');
  assert.equal(run('w.serial'),initial);
  run('commands.gate()');
  assert.match(element('sheet').innerHTML,/Growth allowed/);
  run('commands.history()');
  assert.match(element('sheet').innerHTML,/Save record/);
  run('commands.confirm()');
  assert.equal(run('source'),station().load().source);
});

test('the local receiver reaches Echo with no change to the shared record',()=>{
  const {run,element}=receiver();
  const original=station().load().source;
  run('startOver(A.hailing+"\\nWHITE.TURN\\n")');
  for(let i=0;i<4;i++) run('commands.advance()');
  assert.match(element('live').innerHTML,/Echo has joined/);
  assert.match(element('reports').innerHTML,/Echo/);
  assert.equal(run('w.people.length'),11);
  assert.equal(station().check().source,original);
});

test('every desk, instrument, log and order preview opens without spending a turn',()=>{
  const {run,element}=receiver();
  run('startOver(A.hailing+"\\nWHITE.TURN\\n")');
  const original=run('source');
  assert.equal((element('floor').innerHTML.match(/class="pin /g)||[]).length,10);
  for (const [i,[name,role,task]] of A.founders.entries()) {
    run('commands.desk('+i+')');
    assert.ok(element('desk').innerHTML.includes(name));
    run('commands.instrument()');
    assert.match(element('sheet').innerHTML,/Ada directs/);
    assert.match(element('sheet').innerHTML,/takes priority/);
    run('commands.person('+i+')');
    assert.equal(element('title').textContent,name+' · '+role);
    assert.ok(element('sheet').innerHTML.includes('Handoffs'));
    run('commands.assign()');
    assert.equal(element('signal').value,A.packet(name,task));
    assert.ok(element('preview').innerHTML.includes('If sent'));
    assert.equal(run('source'),original);
  }
  run('commands.ledger()');
  assert.match(element('sheet').innerHTML,/1 decoded name/);
  run('commands.mode()');
  assert.equal(element('floor').hidden,true);
  run('commands.mode()');
  assert.equal(element('atlas').hidden,true);
  run('commands.clock()');
  assert.equal(element('give').disabled,true);
  run('commands.instrument()');
  assert.match(element('sheet').innerHTML,/clock is paused/);
  run('commands.advance()');
  assert.equal(element('give').disabled,false);
  assert.equal(run('w.cycle'),1);
});

test('a changed assignment is sent once, restored and undone with the prior receipts',()=>{
  const seed=A.replay(A.hailing+'\nWHITE.TURN\n').source;
  const storage=new Map(),ui=receiver(storage,seed);
  const history=ui.run('JSON.stringify(w.watch)');
  ui.run('commands.desk(0);commands.assign()');
  ui.element('signal').value='SOL / GLASS.READ';
  ui.element('signal').oninput();
  assert.match(ui.element('preview').innerHTML,/No signal was waiting/);
  ui.element('compose').onsubmit({preventDefault(){}});
  assert.equal(ui.run('w.cycle'),2);
  assert.match(ui.element('desk').innerHTML,/No signal was waiting/);
  const restored=receiver(storage,seed);
  assert.equal(restored.run('w.cycle'),2);
  restored.run('commands.undo()');
  assert.equal(restored.run('JSON.stringify(w.watch)'),history);
});
