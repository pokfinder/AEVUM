'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const E=require('../src/evidence');
const P=require('../src/policy');
const N=require('../src/notebook');
const Plan=require('../src/plan');
const Desks=require('../src/desks');
const checks=P.run();

test('each source is traceable and every case has ten distinct, ordered desk contributions',()=>{
  assert.equal(E.cases.filter(f=>!f.reference).length,5);
  assert.equal(E.cases.filter(f=>f.reference).length,1);
  assert.equal(new Set(E.roles).size,10);
  assert.equal(new Set(E.cases.map(f=>f.id)).size,E.cases.length);
  for(const file of E.cases){
    assert.ok(file.fact&&file.limit&&file.refs.length&&file.question&&file.boundary);
    for(const r of file.refs) assert.ok(E.references[r][1].startsWith('https://'));
    const s=E.study(file,checks);
    assert.equal(s.stages.length,10);
    assert.deepEqual(s.stages.map(d=>d.index).sort(),[0,1,2,3,4,5,6,7,8,9]);
    for(const [i,d] of s.stages.entries()){
      assert.ok(d.lines.every(v=>typeof v==='string'&&v.length>0));
      assert.equal(d.from,i?s.stages[i-1].index:null);
      assert.ok(Desks.stations[d.index].name);
    }
    assert.ok(s.relevant.length>0);
    assert.equal(s.passed,s.relevant.length);
    assert.ok(s.relevant.every(c=>s.ids.includes(c.control)));
  }
});

test('case annotations separate documented key exposure, reported access misuse and permissions',()=>{
  assert.deepEqual(E.topics(E.cases[0]),['privacy']);
  assert.deepEqual(E.topics(E.cases[1]),['access','funds']);
  assert.deepEqual(E.topics(E.cases.at(-1)),['permissions','intent']);
  const op=E.study(E.cases[1],checks).stages.find(s=>s.role==='Evidence log');
  assert.match(op.lines.join(' '),/Operator access · L02, R04, B05/);
});

test('every proposed safeguard has a source, a positive example and a negative example',()=>{
  assert.equal(checks.length,40);
  assert.ok(checks.every(t=>t.pass));
  assert.deepEqual(P.run(),checks);
  assert.equal(E.guards.length,6);
  for(const g of E.guards){
    assert.ok(g.refs.length&&g.refs.every(id=>E.references[id]));
    assert.ok(g.prevent&&g.build&&g.prove&&g.respond);
    const rows=checks.filter(t=>t.control===g.id);
    assert.ok(rows.some(t=>['kept','allowed'].includes(t.expected)));
    assert.ok(rows.some(t=>['held','discarded'].includes(t.expected)));
  }
});

test('diagnostic events discard unexpected nested information and reject arbitrary result strings',()=>{
  assert.deepEqual(P.diagnostic({event:'cancel',outcome:'ok',extra:{marker:'example'}}),{event:'cancel',outcome:'ok'});
  assert.equal(P.diagnostic({event:'cancel',outcome:'raw error'}),null);
  assert.equal(P.diagnostic({event:'raw',outcome:'ok'}),null);
});

test('missing inputs, duplicate reviewers, unsafe amounts and undisclosed terms are held',()=>{
  for(const fn of [P.independent,P.available,P.listed,P.approved,P.refund,P.release,P.diagnostic]){
    for(const input of [null,undefined,{},[],false,'example']) assert.ok(!fn(input));
  }
  assert.ok(!P.independent({proposer:'author',sale:'A',approvedSale:'A',signers:['north','east','north'],expires:2,now:1,waited:true}));
  const base={sale:'A',vault:'A',request:1,balance:10,refunds:8,spent:3,limit:4,paused:false};
  assert.equal(P.available(base),true);
  for(const request of [2,0,-1,1.25,'1',Number.MAX_SAFE_INTEGER+1,Infinity,NaN]) assert.equal(P.available({...base,request}),false);
  const order={sale:'A',mint:'demo',destination:'pool',debit:10,fee:1,minimum:9};
  for(const patch of [{debit:11},{minimum:0},{extra:true},{sale:'B'}])
    assert.equal(P.approved({reviewed:order,candidate:{...order,...patch}}),false);
});

test('the refund model consumes a matching claim once without mutating the input',()=>{
  const claim=Object.freeze({sale:'A',vault:'A',buyer:'buyer',payee:'buyer',due:7,request:7,reserve:7,balance:10,claimed:false,eligible:true,paused:true});
  const paid=P.refund(claim);
  assert.deepEqual(paid,{...claim,claimed:true,balance:3,reserve:0});
  assert.equal(P.refund(paid),null);
  assert.ok(P.refund({...claim,paused:false}));
  for(const patch of [{request:6},{request:8},{eligible:false},{buyer:'other'},{sale:'B'},{balance:6},{reserve:6},{reserve:11},{due:0}]){
    assert.equal(P.refund({...claim,...patch}),null);
  }
});

const entry={id:'U1',title:'Example',fact:'A former employee retained access to refund reserves.',url:'https://example.org/news'};
test('keywords surface review topics and do not silently verify new reports or declare safety',()=>{
  const local=N.localFile({...entry,topics:['privacy'],refs:['logs'],kind:'Verified'});
  assert.deepEqual(E.topics(local),['access','funds']);
  assert.deepEqual(local.refs,[]);
  assert.equal(local.date,'Unverified');
  const record=E.study(local,checks,'Review the schedule.');
  assert.match(record.stages[1].lines[0],/former employee/);
  assert.match(record.stages[5].lines.join(' '),/Review the schedule/);
  assert.deepEqual(E.classify('Private keys and altered wallet prompts'),['privacy','intent']);
  const unknown=E.study(N.localFile({...entry,fact:'A public review is still in progress.'}),checks);
  assert.deepEqual(unknown.ids,[]);
  assert.deepEqual(unknown.relevant,[]);
  assert.match(unknown.stages[6].lines[0],/human review/);
  assert.equal(unknown.stages[8].title,'No model coverage');
});

test('notebook restores only supported fields, rejects suspicious text and keeps links inert',()=>{
  const pack=(files,notes={})=>JSON.stringify({files,notes});
  const saved=N.parse(pack([{...entry,local:false,html:'ignored'}],{U1:'Private observation.',W01:'A case note.',other:'Unknown.'}),E);
  assert.deepEqual(saved.notes,{U1:'Private observation.',W01:'A case note.'});
  assert.equal(saved.files[0].local,true);
  assert.ok(!Object.hasOwn(saved.files[0],'html'));
  for(const url of ['javascript:void(0)','http://example.org/','https://user@example.org/','https://example.org/path?x=y','https://example.org/path#hash'])
    assert.throws(()=>N.localFile({...entry,url}));
  for(const bad of ['secret: placeholder','a'.repeat(64),'placeholder '.repeat(12),'person@example.org','\u202etest'])
    assert.throws(()=>N.plain(bad,900));
  for(const invalid of [pack([entry,entry]),pack([entry],[]),pack([{...entry,id:['U1']}]),pack([{...entry,id:'W01'}]),pack([], {W01:'x'.repeat(901)})])
    assert.throws(()=>N.parse(invalid,E));
});

test('public research report is reproducible from the curated sources alone',()=>{
  const report=Plan.markdown(E,checks);
  assert.equal(report,fs.readFileSync(path.resolve(__dirname,'../RESEARCH.md'),'utf8'));
  assert.equal(Plan.make(E,checks).rows.filter(g=>g.files.length>1).length,2);
  for(const f of E.cases) assert.ok(report.includes(f.id+' · '+f.title));
  for(const [,url] of Object.values(E.references)) assert.ok(report.includes(url));
  assert.doesNotMatch(report,/example\.org|Private observation/);
  assert.equal(Plan.make(E,checks.map(t=>({...t,pass:false}))).count,0);
});
