// Desk controls are a view of the radio state. Selecting a desk, opening a log
// and previewing an order must never add a signal to the record.
const D=Desks;
let selection=initialDesk(), view='floor';
function initialDesk() {
  if(w.cycle===1 && w.serial===2) return 4;
  const last=w.log.at(-1);
  const who=last.replies.find(r=>r.line===last.intent)?.from ||
            (last.replies.length===1?last.replies[0].from:last.arrival);
  return Math.max(0,w.people.findIndex(a=>a.name===who));
}
function follow(entry) {
  const who=entry.replies.find(r=>r.line===entry.intent)?.from ||
            (entry.replies.length===1?entry.replies[0].from:entry.arrival);
  if(who) selection=w.people.findIndex(a=>a.name===who);
}
function emblem(i) {
  const icons=[
    // Sun, new growth, survey compass, joint in the Glass.
    '<circle cx="20" cy="20" r="8"/>'+Array.from({length:16},(_,j)=>
      '<path d="M20 9V'+(j%2?6:3)+'" transform="rotate('+j*22.5+' 20 20)"/>').join(''),
    '<path d="M19 34C20 26 17 16 28 10M19 27Q13 18 6 18M20 21C16 12 22 6 34 5Q34 22 20 21ZM18 28Q6 29 3 16Q16 13 18 28ZM12 35Q19 31 27 35"/>',
    '<circle cx="20" cy="20" r="14"/><path d="M20 2V8M20 32V38M2 20H8M32 20H38M12 29L17 17L28 11L23 23ZM17 17L23 23"/>',
    '<path d="M20 3L34 11V28L20 37L6 28V11ZM20 3V15L6 22M20 15L34 23M20 37V24L26 19M11 14L15 17M25 8L29 10"/>',
    // Aerial, prism, ledger, architectural section.
    '<path d="M14 35L20 15L26 35M16 29H24M12 35H28M11 6Q2 15 11 24M29 6Q38 15 29 24M15 10Q10 15 15 20M25 10Q30 15 25 20"/><circle cx="20" cy="15" r="2"/>',
    '<path d="M2 19H14L24 16L38 11M24 16L38 17M24 16L38 23M20 6L33 32H7ZM14 23L24 16"/>',
    '<path d="M20 12Q12 7 4 9V31Q12 29 20 34Q28 29 36 31V9Q28 7 20 12V34M9 15L15 16M9 20L15 21M25 16L31 15M25 21L31 20M25 26L31 25"/>',
    '<path d="M3 34H37M5 30H35M8 30V15H32V30M4 15L20 5L36 15M15 30V23A5 5 0 0 1 25 23V30M11 17V27M29 17V27"/>',
    // Pulse, letter.
    '<path d="M5 17V8H14M26 8H35V17M5 25V32H14M26 32H35V25M2 21H12L16 14L21 28L25 19L28 21H38"/>',
    '<path d="M5 10H35V31H5ZM5 10L20 22L35 10M5 31L16 19M35 31L24 19M12 6H28M15 35H25"/>'
  ];
  return '<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">'+icons[i]+'</svg>';
}
const pct=n=>(n*100).toFixed(3)+'%';
const deskNo=i=>String(i+1).padStart(2,'0');
function portrait(a) {
  const desk=D.station(A,a);
  // A CSS viewport through the same unmodified scene.
  const pos=pct((desk.x-67)/(1536-134))+' '+pct((desk.y-67)/(1024-134));
  return `<span aria-hidden="true" style="background-position:${pos}" class="portrait ${a.born?'guest':''}">${emblem(D.number(A,a))}</span>`;
}
function buildFloor(research=false){
  const floor=$(research?'researchFloor':'floor');
  if(floor.querySelector?.('.pin')) return;
  floor.innerHTML='<div class="scene">'+D.floor.map(i=>{
    const d=D.stations[i],role=research?Evidence.roles[i]:w.people[i].role;
    const style='--x:'+pct(d.x/1536)+';--y:'+(d.row?'59%':'18%');
    return `<button class="pin ${d.row?'near':'far'}" style="${style}" data-action="${research?'agent':'desk'}" data-value="${i}"
      aria-label="${d.name}, ${role}, desk ${deskNo(i)}">
      <span class="symbol">${emblem(i)}</span><span class="nameplate">${d.name}</span>
      <span class="trade">${role}</span></button>`;
  }).join('')+'</div>';
}
function openDesk(index) {
  const fromModal=modal.open;
  const active=document.activeElement;
  const keep=active?.closest?.('.pin,.station');
  selection=Number(index);
  if(fromModal) modal.close();
  showDesk();
  if(!keep) $('deskName').focus?.({preventScroll:true});
  if(fromModal || window.scrollY>160) revealDesk();
}
function revealDesk(){
  const panel=$('broadcast');
  if(!panel.getBoundingClientRect) return;
  const bounds=panel.getBoundingClientRect();
  if(bounds.top<0 || bounds.bottom>window.innerHeight || $('controls').getBoundingClientRect().bottom>window.innerHeight) {
    const mobile=window.matchMedia('(max-width:980px)').matches;
    (mobile?panel:$('heading')).scrollIntoView({block:'start'});
  }
}
function changeMode() {
  view=view==='floor'?'atlas':'floor';
  $('floor').hidden=view!=='floor';
  $('atlas').hidden=view!=='atlas';
  $('mode').textContent=view==='floor'?'Atlas':'Desks';
  $('heading').textContent=view==='floor'?'The Observatory':'Station atlas';
}
function showWatch(last,lead) {
  $('cycle').textContent='Cycle '+pad(w.cycle);
  $('weather').textContent=w.still?'Clock stopped':w.weather;
  $('clock').setAttribute?.('aria-label',w.still?'Wake clock':'Pause clock');
  $('clock').title=w.still?'Wake clock':'Pause clock';
  $('clock').innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="'+(w.still?'M4 2L16 9L4 16Z':'M5 3H8V15H5ZM11 3H14V15H11Z')+'"/></svg>';
  const echo=last.arrival||(!last.intent&&lead);
  $('live').innerHTML=`<div class="source"><span class="infinity">∞</span> Ada Nakamoto <code id="address">${last.intent||last.line}</code></div>
    <blockquote id="voice">“${last.ada}”</blockquote>${echo?
    '<div id="answer">'+button('desk',lead.from,'textlink',w.people.findIndex(p=>p.name===lead.from))+' &nbsp;'+lead.text+'</div>':''}
    <div id="notice">${last.arrival?last.arrival+' has joined as '+w.people.at(-1).role+'.':''}${w.mission?'<p><strong>Standing mission</strong> · '+w.mission+'</p>':''}</div>`;
  $('advance').textContent=w.still?'Wake clock':'Next cycle';
  $('give').disabled=w.still;
  $('hint').className='';
  $('hint').textContent=w.still?'Time is paused. Memories and the radio are still available.':'';
  buildFloor();
  showDesk();
}
function participant(name) {
  const index=w.people.findIndex(p=>p.name===name);
  if(index===-1) return '<span class="place">'+name+'</span>';
  return button('desk',name,'textlink',index);
}
function transfers(a,all=false) {
  const {received,sent}=D.links(w,a.name);
  function row(list,key,label) {
    if(!list.length) return '';
    const visible=all?list:list.slice(0,2);
    return `<div class="transfer"><span class="micro">${label}</span><div>${visible.map(t=>
      '<span class="leg">'+participant(t[key])+'<span>'+D.quantity(t.key,t.amount)+'</span></span>').join('')}
      ${visible.length<list.length?button('person','+'+(list.length-visible.length)+' more','textlink',a.id-1):''}</div></div>`;
  }
  return (row(received,'from','From')+row(sent,'to','To')) ||
    '<p class="muted">No handoffs this watch.</p>';
}
function showDesk() {
  const a=w.people[selection],i=D.number(A,a),d=D.stations[i],n=a.memory.at(-1);
  for(const el of document.querySelectorAll('#floor .pin,.station')) {
    const chosen=Number(el.dataset.value??el.dataset.id)===i;
    el.setAttribute('aria-pressed',String(chosen));
  }
  const team=w.people.filter(m=>m.skill===a.skill);
  const crew=team.length>1?button('person',team.length+' at this desk','textlink',selection):'';
  const changed=n && !n.order.endsWith('/ '+n.actual);
  const energy=Array.from({length:4},(_,k)=>'<i class="'+(k<a.energy?'filled':'')+'"></i>').join('');
  const extra=a.born?' · '+w.people[i].name+'’s desk':'';
  $('desk').innerHTML=`
    <div class="deskline"><span class="label">Desk ${deskNo(i)} &nbsp; / &nbsp; ${w.people[i].home}</span>
    <span class="charge" aria-label="${a.energy} of 4 stamina" title="${a.energy} of 4 stamina">${energy}</span></div>
    <div class="profile">${portrait(a)}<div><h2 id="deskName" tabindex="-1">${a.name}</h2><span>${a.role}${extra}</span></div>
    ${button('person','Desk log','loglink',selection)}</div>
    <button class="instrument" data-action="instrument" aria-label="Inspect ${d.tool}">
      <span class="tool">${emblem(i)}<span>${d.tool}<small>${D.readout(w,a)}</small></span></span>
      <span class="inspect">Inspect</span></button>
    <div class="worknote">
      <code>${n?n.order:words(a.name,a.skill)}</code>
      <blockquote>“${n?.report||a.bio}”</blockquote>
      ${n?'<div class="result">'+(changed?n.actual+' · ':'')+n.effect+'</div>':''}
      ${changed?'<p class="muted">'+n.decision+'</p>':''}
    </div>
    <div class="handoffs">${transfers(a)}${crew}</div>`;
}
function ledger() {
  const list=w.watch?.receipts||[];
  const direct=list.filter(t=>w.people.some(a=>a.name===t.from)&&w.people.some(a=>a.name===t.to));
  const other=list.filter(t=>!direct.includes(t));
  const line=t=>`<div class="flow">${participant(t.from)}<span class="kind">${D.quantity(t.key,t.amount)}<small>sent to</small></span>${participant(t.to)}</div>`;
  panel('Handoffs',`<div class="label">Cycle ${pad(w.cycle)} · ${direct.length} between agents</div>
    <p>Choose a name to open that agent’s desk.</p>
    ${direct.map(line).join('')||'<p>No direct exchanges this watch.</p>'}
    ${other.length?'<h3>Around the observatory</h3>'+other.map(line).join(''):''}
    <p class="muted">Desks use this watch’s supplies first, then older stock. Any excess over the storage limit goes to overflow.</p>`);
}

// Ask the same interpreter about both choices. It can decline an assignment
// or redirect the agent, so this view never assumes an order will succeed.
function instrument() {
  const a=w.people[selection],d=D.station(A,a);
  const values=D.readings(w,a);
  const latest=[...a.memory].reverse().find(n=>n.actual===a.skill);
  const line=words(a.name,a.skill);
  let outlook='';
  if(w.still) outlook='<p>The clock is paused. Wake it to compare assignments.</p>';
  else if(w.serial>=5000) outlook='<p>Radio record full.</p>';
  else {
    const forecast=raw=>D.forecast(A,w,raw).entry.replies.find(x=>x.from===a.name);
    const routine=forecast('WHITE.TURN'),direct=forecast(line);
    const scenario=(title,reply)=>`<div class="outlook"><div class="micro">${title}</div>
      <code>${reply.actual}</code><strong>${reply.effect}</strong><small>${reply.decision}</small></div>`;
    const same=routine.actual===direct.actual && routine.effect===direct.effect;
    outlook=`<div class="comparison">${scenario('Ada directs',routine)}${scenario(a.name+' takes priority',direct)}</div>
      <p class="muted">${same?'Both choices give '+a.name+' the same result this watch.':'The two assignments give '+a.name+' different results.'} Other desks may also change.</p>
      <div class="actions">${button('compose','Review order','solid',line)}${button('compose','Let Ada direct','lined','WHITE.TURN')}</div>`;
  }
  panel(d.tool,`<div class="tool-intro">${emblem(D.number(A,a))}<div><span class="label">${a.name} · ${a.role}</span><p>${d.purpose}</p></div></div>
    <dl class="readings">${values.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')}</dl>
    ${latest?'<div class="label">Last use · '+pad(latest.cycle)+'</div><blockquote>“'+latest.report+'”</blockquote><p>'+latest.effect+'</p>':
      '<p class="muted">'+a.name+' has not used this instrument in the last six watches.</p>'}
    <h3>Next watch</h3>${outlook}`);
}
