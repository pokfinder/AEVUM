'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../src/command');
const base={schema:1,mode:'model-generated',run_id:'123',source_commit:'a'.repeat(40),generated_at:'2026-12-19T00:00:00Z',captain:{text:'<script>alert(1)</script>'},desks:{Sol:{assignment:'Power',text:'<img src=x onerror=alert(1)>'}},capabilities:{wallet:false}};
test('command archive filters malformed records and deduplicates',()=>{
  assert.equal(C.records([base,base,{...base,run_id:'bad'},{...base,mode:'simulated'}]).length,1);
});
test('command output escapes model text and distinguishes proposals from paid work',()=>{
  const html=C.render({journal:[base],wishlist:{items:[{candidate:'<b>part</b>',unit_price:null}]},roadmap:{phases:[]}});
  assert.match(html,/&lt;script&gt;/);
  assert.doesNotMatch(html,/<script>|<img src=/);
  assert.match(html,/Model proposal/);
  assert.match(html,/No archived reply/);
  assert.match(html,/Not connected/);
  assert.match(html,/Price unverified/);
  assert.match(html,/actions\/runs\/123/);
});
test('empty archive is honest and keeps all ten founding desks',()=>{
  const html=C.render({});
  assert.match(html,/No valid model records/);
  assert.equal((html.match(/No archived reply/g)||[]).length,10);
  assert.match(html,/Unknown/);
});
