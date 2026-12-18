'use strict';

const Plan=(()=>{
  const phases=[
    ['Define one sale','Begin with a fixed-supply Solana token and a separate record for each sale. Agree on the exact mint, supply, price rule, total debit, fees, minimum allocation, release destination, deadline and refund terms. Publish a versioned copy for buyers to review.'],
    ['Keep signing outside the launchpad','The buyer signs in their own wallet. The launchpad never requests a recovery phrase. Use a reviewed client build and limit analytics to fixed event and result codes.'],
    ['Check the same terms twice','Before signing, show a plain-language preview from the final transaction. At settlement, enforce the approved sale terms independently of the website. A change, missing field or unsupported permission puts the request on hold. Changing a sale requires a new review and buyer consent.'],
    ['Separate funds and authority','Design one vault per sale with no general operator withdrawal. Limit total releases, reserve refunds first and require independent, time-limited approvals for privileged changes. Use separate proposal, review and pause roles.'],
    ['Rehearse a safe shutdown','Pause new deposits and migrations when balances diverge or a release changes. Keep eligible refunds available. Reconcile deposits, allocations, fees and refunds before independent reviewers reopen the sale.'],
    ['Prove the design before launch','Build a test-only prototype. Review the program, wallet interface, upgrade powers and key custody independently. Rehearse refunds, partial failures and recovery with test assets. Resolve findings and require human approval before any real funds.']
  ];
  function make(E,checks){
    const files=E.cases.filter(c=>!c.reference);
    const rows=E.group(files).sort((a,b)=>b.files.length-a.files.length);
    const recurring=rows.filter(r=>r.files.length>1);
    const priority=recurring.length?'Prioritize '+recurring.map(r=>r.guard.area.toLowerCase()).join(' and ')+'. '+
      'These concerns recur across the reports. The sample is too small to estimate how often losses occur.':
      'Begin with an independent review of the proposed protections.';
    const count=checks.filter(t=>t.pass).length;
    return {count,total:checks.length,priority,rows,phases};
  }
  function markdown(E,checks){
    const plan=make(E,checks);
    const ref=id=>'['+E.references[id][0]+']('+E.references[id][1]+')';
    const lines=['# AEVUM · Crypto infrastructure research','',
      'Ada directs ten desks to study public incident reports, document evidence and turn recurring failures into protections for a proposed launchpad.','','## Scope','',
      'This first design considers a fixed-supply Solana pilot. The public evidence library contains five historical incidents and a separate permissions reference. Personal notes and newly submitted summaries stay in the local browser. No agent probes services, controls wallets or moves funds.','',
      'The desks use local rules. They do not watch the internet in the background. Historical reports do not establish that a system is vulnerable today.','',
      '## Ada’s recommendation','',plan.priority,'',
      'The buyer and the settlement program should independently check the same versioned sale terms. A mismatch puts the request on hold. Keep a separate refund balance for every sale.','',
      ...phases.map(([name,desc],i)=>(i+1)+'. **'+name+'**. '+desc),'',
      '## Review path','',
      ...E.route.map(i=>'- **'+['Sol','Mira','Vesper','Sable','Iris','Lyra','Noor','Rook','Vale','Pip'][i]+'** · '+E.roles[i]),'',
      '## Evidence register',''];
    for(const f of E.cases){
      lines.push('### '+f.id+' · '+f.title,'',f.kind+' · '+f.date+' · '+f.refs.map(ref).join(' · '),'',
        f.fact,'',f.limit,'','**Question for our design**','',f.question,'',
        '**Ada’s assignment**','',f.task,'','Related topics include '+E.topics(f).map(id=>E.byId(id).area.toLowerCase()).join(' and ')+'.','');
    }
    lines.push('## Proposed safeguards and model checks','',
      plan.count+' of '+plan.total+' local checks met their expected outcomes. These use invented identifiers, roles, amounts and flags. No real signatures, chain state, custody controls, deployable contract or complete launchpad were verified.','');
    for(const {guard:g,files} of plan.rows){
      lines.push('### '+g.name,'',files.length?'Historical cases · '+files.map(c=>c.id).join(', '):'Design requirement from the Solana reference.','',
        g.prevent,'',g.build,'','**Acceptance test**','',g.prove,'','**Response**','',g.respond,'','Sources · '+g.refs.map(ref).join(' · '),'',
        '| Synthetic example | Expected | Observed |','| :-- | :-- | :-- |',
        ...checks.filter(t=>t.control===g.id).map(t=>'| '+t.test+' | '+t.expected+' | '+t.actual+' |'),'');
    }
    lines.push('## Limits and next review','',
      'Treat the examples as design tests only. A model can pass while its implementation is unsafe. Review the real transaction parser, signer independence, concurrency, on-chain invariants, stale state, recovery and deployment integrity separately. No checklist guarantees the safety of a token or sale.','');
    return lines.join('\n');
  }
  return {make,markdown,phases};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Plan;
