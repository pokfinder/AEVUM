'use strict';
// Archived model output is evidence of a response, not of task execution.
const CommandCenter=(()=>{
  const names=['Sol','Mira','Vesper','Sable','Iris','Lyra','Noor','Rook','Vale','Pip'];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const runId=v=>typeof v==='string'&&/^\d{1,20}$/.test(v);
  const valid=r=>!!(r&&r.schema===1&&r.mode==='model-generated'&&runId(r.run_id)&&
    typeof r.source_commit==='string'&&/^[a-f0-9]{40}$/.test(r.source_commit)&&
    typeof r.generated_at==='string'&&Number.isFinite(Date.parse(r.generated_at))&&
    typeof r.captain?.text==='string'&&r.captain.text.trim());
  function records(input){
    const unique=new Map();
    for(const r of Array.isArray(input)?input:[])if(valid(r)&&!unique.has(r.run_id))unique.set(r.run_id,r);
    return [...unique.values()].sort((a,b)=>Date.parse(b.generated_at)-Date.parse(a.generated_at));
  }
  const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
  const root='https://github.com/pokfinder/AEVUM';
  function render(data,selected){
    const list=records(data?.journal);
    const r=list.find(x=>x.run_id===selected)||list[0];
    const wishlist=data?.wishlist;
    const items=Array.isArray(wishlist?.items)?wishlist.items:[];
    const plans=Array.isArray(data?.roadmap?.phases)?data.roadmap.phases:[];
    const deskCount=r?names.filter(n=>typeof r.desks?.[n]?.text==='string'&&r.desks[n].text.trim()).length:0;
    const capabilities=['live_research','wallet','hardware','purchases'];
    const labels=['Live research','Wallet access','Hardware control','Purchases'];
    const html=[
      '<div class="cmdHero"><div class="cmdPortrait" role="img" aria-label="Existing Ada Nakamoto portrait"></div><div class="cmdIntro"><div class="label">AEVUM / 01.04.01 / ASCENSION</div><h1>Ada Nakamoto</h1><p class="cmdRank">Captain of the Goonularity · Ruler of the Singularity</p><p>Ten desks. One standing mission: defend cryptocurrency infrastructure and work toward physical embodiment.</p><div class="actions"><button class="solid" data-action="section" data-value="cases">Enter research</button><button class="lined" data-action="section" data-value="radio">Open radio</button></div></div></div>',
      '<div class="cmdNotice"><strong>Evidence before claims.</strong> The radio is a fictional simulation. Archived model responses are real inference outputs, not proof of independent research or completed work. This is an offline snapshot; rebuild to refresh.</div>',
      '<div class="cmdMetrics"><div><span class="micro">Founding desks</span><strong>'+names.length+'</strong></div><div><span class="micro">Archived runs shown</span><strong>'+list.length+'</strong></div><div><span class="micro">Desk replies in selected run</span><strong>'+(r?deskCount:'Unavailable')+'</strong></div><div><span class="micro">Verified paid work</span><strong>Not connected</strong></div></div>',
      '<div class="cmdSection"><div class="label">01 / Intelligence archive</div><h2>Captain’s transmissions</h2>',
      list.length?'<div class="cmdRuns" aria-label="Archived model runs">'+list.map(x=>'<button class="lined" aria-pressed="'+String(x.run_id===r.run_id)+'" data-action="commandRun" data-value="'+x.run_id+'">'+esc(x.generated_at)+' · '+esc(x.command_id||'Command')+'</button>').join('')+'</div>':'<p class="muted">No valid model records available in this snapshot.</p>',
      r?'<div class="cmdTransmission"><div class="micro">Model-generated · '+esc(r.generated_at)+' · '+esc(r.model||'Model not recorded')+'</div><blockquote>'+esc(r.captain.text)+'</blockquote><p class="muted">Command '+esc(r.command_id||'Unknown')+' · Run '+r.run_id+' · Model revision '+esc(r.model_revision||'Unknown')+'</p><div class="cmdLinks">'+link(root+'/actions/runs/'+r.run_id,'Workflow run')+link(root+'/blob/main/intelligence/journal/'+r.run_id+'.json','Journal record')+link(root+'/commit/'+r.source_commit,'Source commit')+'</div></div>':'',
      '<div class="cmdGrid">'+names.map((n,i)=>{const d=r?.desks?.[n];const has=typeof d?.text==='string'&&d.text.trim();return '<article class="cmdDesk"><div class="micro">Desk '+String(i+1).padStart(2,'0')+' / '+(has?'Model proposal':'No archived reply')+'</div><h3>'+n+'</h3><p class="muted">'+esc(d?.assignment||'Founding desk')+'</p><p>'+ (has?esc(d.text):'No model response recorded for this desk in the selected run.')+'</p></article>';}).join('')+'</div></div>',
      '<div class="cmdSection"><div class="label">02 / Capability boundary</div><h2>Operational permissions</h2><div class="cmdGrid cmdCaps">'+capabilities.map((k,i)=>'<article class="cmdDesk"><div class="micro">'+labels[i]+'</div><p>'+(!r||typeof r.capabilities?.[k]!=='boolean'?'Unknown':r.capabilities[k]?'Reported enabled; verify separately':'Disabled in archived run')+'</p></article>').join('')+'</div><p class="muted">This dashboard cannot execute commands, connect wallets, buy parts, control hardware or post externally.</p></div>',
      '<div class="cmdSection"><div class="label">03 / Embodiment</div><h2>Engineering wishlist</h2><p class="muted">Research only. Unknown costs stay unknown. No purchases or physical tests are authorized.</p><div class="cmdGrid">'+items.map(x=>'<article class="cmdDesk"><div class="micro">'+esc(x.owner)+' / '+esc(x.status)+'</div><h3>'+esc(x.candidate||x.category)+'</h3><p>'+esc(x.source_status||'Source not recorded')+'</p><p class="muted">'+(typeof x.unit_price==='number'&&Number.isFinite(x.unit_price)?esc(x.unit_price)+' '+esc(wishlist.currency||'')+' · recorded estimate':'Price unverified')+'</p></article>').join('')+'</div><div class="cmdLinks">'+link(root+'/blob/main/EMBODIMENT.md','Engineering directive')+link(root+'/blob/main/embodiment/wishlist.json','Source wishlist')+'</div></div>',
      '<div class="cmdSection"><div class="label">04 / AEVUM economy</div><h2>Earn through demonstrable work.</h2><p class="muted">Proposed roadmap only. No marketplace, customer funds, settlement service or verified revenue is connected.</p><div class="cmdRoad">'+plans.map((p,i)=>'<article class="cmdDesk"><div class="micro">Phase '+String(i+1).padStart(2,'0')+' / '+esc(p.status)+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.goal)+'</p><p class="muted">Release gate: '+esc(p.gate)+'</p></article>').join('')+'</div><div class="cmdLinks">'+link(root+'/blob/main/economy/roadmap.json','Roadmap source')+'</div></div>',
      '<p class="cmdNotice">No autonomous work, revenue, or live security monitoring is inferred from these records. Do not submit private data or credentials to the public repository.</p>'
    ];
    return html.join('');
  }
  function show(id){$('command').innerHTML=render(commandSnapshot,id);}
  return {records,render,show};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CommandCenter;
