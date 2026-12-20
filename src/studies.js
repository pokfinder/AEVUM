// Research and radio have independent state and distinct controls.
const Studies=(()=>{
  const E=Evidence,N=Notebook;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paragraph=s=>'<p>'+esc(s)+'</p>';
  const roleName=i=>D.stations[i].name;
  let chosen=E.cases[0],agent=E.route[0],checks=Policy.run(),data={files:[],notes:{}};
  let writable=true,locked=false;
  const all=()=>E.cases.concat(data.files);
  const deskRecord=()=>E.study(chosen,checks,data.notes[chosen.id]);
  function remember(){
    try{
      if(locked) throw Error();
      localStorage.setItem(N.key,JSON.stringify(data));
      writable=true;
    }catch{writable=false}
    footer();
  }
  function footer(){
    $('privacyLine').textContent=locked?'Saved notebook could not be read. Changes stay in this session.':
      writable?'Rule-based research · Notes stay in this browser.':'Session only · Save files before closing.';
  }
  function start(){
    let prev;
    try{prev=localStorage.getItem(N.key)}catch{writable=false}
    if(prev) try{data=N.parse(prev,E)}catch{locked=true;writable=false}
    buildFloor(true);
    $('casePicker').onchange=()=>pick($('casePicker').value);
    section('cases');
    section('command');
  }
  function section(value){
    for(const id of ['command','radio','cases','plan']){
      $(id).hidden=id!==value;
      $(id+'Tab').setAttribute?.('aria-pressed',String(id===value));
    }
    $('radioFooter').hidden=value!=='radio';
    $('studyFooter').hidden=value==='radio'||value==='command';
    if(value==='command') CommandCenter.show();
    if(value==='plan') renderPlan();
    if(value==='cases') renderCases();
    if(modal.open) modal.close();
    window.scrollTo?.(0,0);
  }
  function pick(id){
    const found=all().find(f=>f.id===id);
    if(!found) return;
    chosen=found; agent=E.route[0];section('cases');
  }
  const refLink=id=>{
    const [name,url]=E.references[id];
    return `<a class="researchRef" target="_blank" rel="noopener noreferrer" href="${url}">${esc(name)}</a>`;
  };
  function sources(file){
    return file.local?'<span class="unverified">User-supplied reference · '+esc(file.url)+'</span>':file.refs.map(refLink).join(' ');
  }
  function renderCases(){
    $('casePicker').innerHTML=all().map(f=>`<option value="${f.id}">${f.id} · ${esc(f.title)}</option>`).join('');
    $('casePicker').value=chosen.id;
    $('objective').textContent=chosen.task;
    footer();showAgent(agent);
    const record=deskRecord();
    $('researchLog').innerHTML=record.stages.map((step,k)=>button('stage',
      `<span class="entryHead">${emblem(step.index)}<span><b>${roleName(step.index)}</b><span class="micro">${step.role}</span></span></span>
       <span class="entryBody">${esc(step.lines[0])}</span>`,'researchEntry',step.index)).join('');
  }
  function showAgent(i){
    agent=Number(i);
    const {file,stages,risk}=deskRecord();
    const idx=stages.findIndex(o=>o.index===agent),s=stages[idx],next=stages[idx+1];
    const tip=agent===4||agent===6?sources(file):'';
    const controls=next?button('step','Next · '+roleName(next.index),'solid',next.index):button('section','Launchpad plan','solid','plan');
    for(const el of document.querySelectorAll('#researchFloor .pin'))
      el.setAttribute('aria-pressed',String(Number(el.dataset.value)===agent));
    $('researchDesk').innerHTML=`<div class="deskline"><span class="label">Desk ${deskNo(agent)} &nbsp; / &nbsp; ${s.role}</span>
      <span class="micro">${idx+1} of 10</span></div>
      <div class="profile">${portrait(w.people[agent])}<div><h2 id="agentTitle" tabindex="-1">${roleName(agent)}</h2>
      <span>${s.from===null?'Briefed by Ada':'From '+roleName(s.from)}</span></div>
      ${button('caseFile','Case file','loglink')}</div>
      <div class="brief">
        <div class="micro">${file.id} &nbsp; · &nbsp; ${esc(file.date)}</div>
        <h3>${esc(s.title)}</h3>
        ${s.lines.map((x,j)=>j===0?paragraph(x):'<p class="secondary">'+esc(x)+'</p>').join('')}
        ${tip?'<div class="sources">'+tip+'</div>':''}
        ${agent===8?button('tests','See model checks','textlink'):''}
        ${agent===6?button('note','Edit private note','textlink'):''}
        ${agent===9?button('exportCase','Save case file','textlink'):''}
      </div>
      <div class="actions researchActions">${controls}${button('safeguards',risk.length?'Safeguards':'Review status')}</div>`;
  }
  function step(i){
    showAgent(i);
    if(window.scrollY>140) $('researchDesk').scrollIntoView?.({block:'nearest'});
  }
  function stage(i){
    if(modal.open) modal.close();
    showAgent(i);
    $('agentTitle').focus?.({preventScroll:true});
    $('researchDesk').scrollIntoView?.({block:'center'});
  }
  function caseFile(){
    const {file,stages,ids}=deskRecord();
    panel(file.title,`<div class="label">${file.id} · ${file.kind} · ${file.date}</div>
      <h3>${file.local?'Unverified account':file.reference?'Documented behavior':'Reported facts'}</h3>${paragraph(file.fact)}
      <h3>Evidence limits</h3>${paragraph(file.limit)}<div class="sources">${sources(file)}</div>
      <h3>Proposed protections</h3>${ids.map(id=>button('guard',E.byId(id).name,'row',id)).join('')||'Awaiting classification.'}
      <h3>Private note</h3>${paragraph(data.notes[file.id]||'No note saved.')}
      <div class="actions">${button('note','Edit note','solid')}${button('exportCase','Save file')}</div>
      <h3>All ten desks</h3>${stages.map(s=>button('stage',roleName(s.index)+' · '+s.role,'row',s.index)).join('')}
      ${file.local?button('confirmRemoval','Remove local report','textlink'):''}`);
  }
  function addStudy(){
    panel('Study a public report',`<p>Enter a short, redacted summary of a published incident. Keep secrets, addresses and personal information out.</p>
      <p class="muted">The desks look for keywords in your summary. The link is saved for reference. Nothing is fetched or published.</p>
      <form id="addForm" autocomplete="off">
        <label>Report title<input id="studyTitle" maxlength="72" required></label>
        <label>Public source URL<input type="url" id="studyURL" maxlength="300" placeholder="https://example.org/report" required></label>
        <label>Public summary<textarea id="studyFact" rows="5" minlength="20" maxlength="750" required></textarea></label>
        <p role="alert" class="warning" id="noteWarning"></p>
        <button class="solid" type="submit">Study locally</button></form>`);
    $('addForm').onsubmit=e=>{
      e.preventDefault();
      try{
        if(data.files.length>=60) throw Error('Save and remove an older local report to add another.');
        const id='U'+(1+Math.max(0,...data.files.map(f=>Number(f.id.slice(1)))));
        const entry=N.localFile({id,title:$('studyTitle').value,url:$('studyURL').value,fact:$('studyFact').value});
        if(data.files.some(f=>f.url===entry.url)) throw Error('This source already has a local study.');
        data.files.push(entry);remember();pick(entry.id);
      }catch(error){$('noteWarning').textContent=error.message}
    };
  }
  function note(){
    panel('Noor’s notebook',`<div class="label">${chosen.id} · ${esc(chosen.title)}</div>
      <p>Record a source, what you observed or a safeguard to review. Leave out all sensitive details.</p>
      <form id="noteForm" autocomplete="off">
      <label>Private note<textarea id="noteText" maxlength="900" rows="6"></textarea></label>
      <small>${writable?'Stored in this browser.':'Session only.'} Included in an exported case file. Clear the field and save to remove it.</small>
      <p id="noteWarning" role="alert" class="warning"></p><button class="solid" type="submit">Save note</button></form>`);
    $('noteText').value=data.notes[chosen.id]||'';
    $('noteForm').onsubmit=e=>{
      e.preventDefault();
      try{
        const value=N.plain($('noteText').value,900);
        if(value)data.notes[chosen.id]=value;
        else delete data.notes[chosen.id];
        remember();modal.close();agent=6;renderCases();
        $('researchDesk').scrollIntoView?.({block:'nearest'});
      }catch(error){$('noteWarning').textContent=error.message}
    };
  }
  function confirmRemoval(){
    if(!chosen.local)return;
    panel('Remove this report?',`<p>Remove ${esc(chosen.title)} and its note from this browser?</p>
      <div class="actions">${button('close','Cancel')}${button('removeStudy','Remove report','solid')}</div>`);
  }
  function removeStudy(){
    if(!chosen.local)return;
    data.files=data.files.filter(f=>f.id!==chosen.id);
    delete data.notes[chosen.id];remember();pick(E.cases[0].id);
  }
  function download(name,value){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));
    a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }
  function caseText(){
    const {file,stages,ids,relevant}=deskRecord();
    return ['AEVUM · '+file.id+' · '+file.title,file.kind+' · '+file.date,'',
      ...(file.local?[file.url]:file.refs.map(id=>E.references[id].join(' · '))),
      '','Ada Nakamoto',file.task,'',
      ...stages.flatMap(s=>[roleName(s.index)+' · '+s.role,s.title,...s.lines,'']),
      'Related references',...E.distinct(ids.flatMap(id=>E.byId(id).refs)).map(id=>E.references[id].join(' · ')),
      '','Model checks',...relevant.map(t=>t.test+' · Expected '+t.expected+' · Observed '+t.actual),
      '','Research only. The examples use synthetic inputs. No live service was tested.'].join('\n');
  }
  function testRows(rows){
    return rows.map(t=>`<div class="testRow"><span>${t.test}<small>Expected ${t.expected} · Observed ${t.actual}</small></span>
        <span class="${t.pass?'ok':'warning'}">${t.pass?'Pass':'Review'}</span></div>`).join('');
  }
  function tests(){
    checks=Policy.run();
    const {relevant}=deskRecord();
    panel('Vale’s model checks','<p>These examples use invented records. They do not test any named platform.</p>'+
      (testRows(relevant)||'<p>No matching examples. Ask a reviewer to classify this report.</p>')+
      '<div class="actions">'+button('section','Full launchpad plan','solid','plan')+'</div>');
  }
  function guard(id){
    const g=E.byId(id),matches=E.cases.filter(f=>E.topics(f).includes(id));
    panel(g.name,`<span class="label">Proposed control · ${g.area}</span>
      <p>${g.prevent}</p><h3>Design</h3><p>${g.build}</p><h3>What to prove</h3><p>${g.prove}</p>
      ${testRows(checks.filter(t=>t.control===id))}
      <h3>Response</h3><p>${g.respond}</p><h3>Evidence</h3>
      ${matches.map(f=>button('pick',f.id+' · '+f.title,'row',f.id)).join('')}
      <div class="sources">${g.refs.map(refLink).join(' ')}</div>`);
  }
  function safeguards(){
    const {file,ids}=deskRecord();
    panel('Proposed safeguards',`<p>${esc(file.title)} · ${file.local?'Unverified summary':file.kind}</p>
      ${ids.map(id=>button('guard','<strong>'+E.byId(id).name+'</strong><small>'+E.byId(id).prevent+'</small>','row',id)).join('')||
      '<p>The local rules found no supported topics. This does not establish safety. Keep the report open for human review.</p>'}
      <div class="actions">${button('section','Launchpad plan','solid','plan')}${button('note','Add note')}</div>`);
  }
  function renderPlan(){
    const p=Plan.make(E,checks);
    const local=data.files.filter(f=>E.topics(f).length);
    $('plan').innerHTML=`<div class="mast"><h1>Launchpad plan</h1>${button('savePlan','Save plan')}</div>
      <div class="planIntro"><div class="source"><span class="infinity">∞</span> Ada Nakamoto · Proposed Solana pilot</div>
        <h2>One sale, one set of terms.</h2>
        <p>Buyers review the exact deal in their wallet. The settlement program checks those terms again before funds can move. Each sale keeps its own refund reserve.</p>
        <p class="secondary">${p.priority}</p>
      </div>
      <div class="planBody"><section><h2>Build sequence</h2>
      ${p.phases.map(([name,desc],k)=>`<details class="phase" ${k===0?'open':''}><summary>${k+1}. ${name}</summary><p>${desc}</p></details>`).join('')}
      </section><section>
      <div class="between"><h2>Design checks</h2>${button('rerun','Run checks','lined')}</div>
      <div id="outcome" role="status"><strong>${p.count} / ${p.total} passed</strong> · Synthetic examples</div>
      <p class="secondary">Open each safeguard to see the evidence and test results. No real funds, wallets or live services are involved.</p>
      ${p.rows.map(({guard:g,files})=>{
        const rows=checks.filter(t=>t.control===g.id);
        return button('guard',`<span>${g.name}<small>${files.length?files.map(f=>f.title).join(' · '):'Solana reference'}</small></span><code>${rows.filter(t=>t.pass).length}/${rows.length}</code>`,'guardRow',g.id)
      }).join('')}
      </section></div>
      ${local.length?'<h3>Unverified suggestions</h3><p class="secondary">Your local reports are separate from the public evidence and priorities.</p>'+local.map(f=>
        button('pick',esc(f.title)+' · '+E.topics(f).map(id=>E.byId(id).area).join(', '),'guardRow',f.id)).join(''):''}
      <p class="limits">Design only. No production launchpad has been audited or deployed. A model check cannot certify a token or protect real funds.</p>`;
  }
  function rerun(){
    checks=Policy.run();renderPlan();
    $('outcome').textContent+=' · Just checked';
    $('plan').querySelector?.('[data-action="rerun"]')?.focus({preventScroll:true});
  }
  function scope(){
    panel('Research scope',`<p>Ada coordinates ten rule-based desks. Iris starts with a public report. The team follows the evidence through prevention, design, testing and response.</p>
      <p>The library starts with five historical reports and a separate Solana reference. The team does not search the web or inspect live systems. Select a file or bring a redacted public summary with New report.</p>
      <p>Imported summaries use keyword matching and remain unverified. The saved plan uses only the curated sources. Private notes stay in this browser unless you export a case file.</p>
      <p>The original radio simulation has its own clock and history. Studying a report leaves both unchanged.</p>`);
  }
  Object.assign(commands,{section,pick,agent:showAgent,stage,step,caseFile,addStudy,note,confirmRemoval,removeStudy,guard,tests,rerun,safeguards,scope,
    exportCase:()=>download('AEVUM-'+chosen.id+'.txt',caseText()),
    savePlan:()=>download('AEVUM-Launchpad-Plan.md',Plan.markdown(E,checks))});
  return {start,caseText};
})();
