'use strict';

// Summaries of published reports, with source dates and explicit uncertainty.
// No network client, keys, transaction builders or wallet dependencies.
const Evidence=(()=>{
  const references={
    logs:['OWASP · Logging guidance','https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html'],
    wallet:['Solana Foundation · Slope incident update','https://solana.com/news/8-2-2022-application-wallet-incident'],
    launch:['The Block · Pump.fun postmortem coverage','https://www.theblock.co/news/regulation/2024-05-16-pump-fun-post-mortem-295029'],
    code:['Ledger · Security incident report','https://www.ledger.com/blog/security-incident-report'],
    vault:['Raydium · Postmortem','https://raydium.medium.com/detailed-post-mortem-and-next-steps-d6d6dd461c3e'],
    bridge:['Ronin · Bridge reopening and limits','https://blog.roninchain.com/p/the-ronin-bridge-is-open-'],
    mint:['Solana · Token authorities','https://solana.com/developers/docs/tokens/basics/set-authority'],
    intent:['Solana · Signing a transaction message','https://solana.com/developers/docs/core/transactions/partial-signing']
  };
  const cases=[
    {id:'W01',title:'Slope Wallet',date:'08 Aug 2022',kind:'Foundation report',refs:['wallet','logs'],
     fact:'The Solana Foundation reported that Slope’s mobile app sent private key material to a monitoring service. Funds were taken from affected wallets.',
     limit:'The update did not establish how the attacker obtained the information. The Foundation located the issue in the wallet app, outside the Solana protocol.',
     boundary:'Wallet app to third-party monitoring service',
     question:'Could a failed connection send wallet secrets to our logs?',
     task:'Keep wallet secrets out of diagnostics, even when a connection fails.'},
    {id:'L02',title:'Pump.fun',date:'16 May 2024',kind:'Reported account',refs:['launch'],
     fact:'The Block reported that Pump.fun attributed a loss during token migration to misuse of withdrawal authority by a former employee. The platform paused trading.',
     limit:'This is the platform’s account as reported by the press. It does not establish the identity of the actor independently or describe current access.',
     boundary:'Launch operator to migration funds',
     question:'Can a single operator move a sale’s proceeds or change the destination?',
     task:'Separate migration approval from custody. A single operator must never be able to redirect a sale.'},
    {id:'D03',title:'Ledger Connect Kit',date:'20 Dec 2023',kind:'Vendor report',refs:['code','intent'],
     fact:'Ledger reported that a malicious package reached integrated applications through a wallet connector. Affected users were misled into signing transactions that moved assets.',
     limit:'The incident concerned software used by connected applications. It does not establish that Ledger hardware leaked private keys.',
     boundary:'Software distribution to wallet signing prompt',
     question:'Could a changed connector ask the buyer to approve different terms?',
     task:'Check what code reaches the buyer and what the wallet is being asked to sign.'},
    {id:'R04',title:'Raydium',date:'17 Dec 2022',kind:'Project report',refs:['vault'],
     fact:'Raydium reported that an administrator account was compromised and funds were taken from eight liquidity pools.',
     limit:'The project had yet to determine how access was obtained. The report describes conditions in December 2022 only.',
     boundary:'Pool administration to liquidity reserves',
     question:'Would one compromised role put more than one sale’s funds at risk?',
     task:'Keep each launch’s funds separate. Reconcile every release with that sale’s available balance.'},
    {id:'B05',title:'Ronin Bridge',date:'28 Jun 2022',kind:'Recovery report',refs:['bridge'],
     fact:'After funds left the bridge without authorization, Ronin described new withdrawal limits, additional approvals and review delays for large transfers.',
     limit:'This report describes recovery measures. It does not show that limits alone would have prevented the incident.',
     boundary:'Withdrawal approvals to bridge reserves',
     question:'How much could leave before a reviewer can stop settlement?',
     task:'Limit total outflow across a review period. Splitting a payment should not reset the limit.'},
    {id:'S06',title:'Solana token permissions',date:'Design reference',kind:'Protocol documentation',refs:['mint','intent'],reference:true,
     fact:'Solana distinguishes mint authority from freeze authority. Token extensions can introduce other permissions. A signature covers a particular transaction message.',
     limit:'This design review covers a documented protocol feature. A project may retain specific permissions for legitimate reasons. The proposed fixed-supply pilot has a narrower policy.',
     boundary:'Published token terms to on-chain permissions',
     question:'Will the token’s actual permissions match what the launch page promises?',
     task:'For the fixed-supply pilot, hold any listing whose permissions or supply differ from the disclosed terms.'}
  ];
  const guards=[
    {id:'privacy',name:'Keep secrets out of logs',area:'Wallet privacy',
     words:/\b(private keys?|key material|signing keys?|mnemonics?|seed phrases?|recovery phrases?|monitoring services?|telemetry|diagnostics?|log(?:s|ging)?|sensitive data|data leak|crash reports?)\b/i,
     asset:'Signing secrets and customer privacy',
     risk:'A monitoring service could retain information that controls a wallet.',
     access:'Only the user’s wallet should hold signing secrets. Support and analytics have no reason to receive them.',
     prevent:'Use external wallet signing. Never ask for a seed phrase or private key. Allow only named events and fixed result codes in diagnostics.',
     build:'Put an event filter before every log, crash and analytics destination. Discard unexpected fields, nested data and free text before serialization.',
     prove:'Verify that a synthetic marker never reaches a diagnostic event. Check every sink, including error handling, before release.',
     respond:'Pause affected connections, restrict diagnostic access, preserve nonsecret evidence and coordinate user guidance with the wallet provider.',
     refs:['wallet','logs']},
    {id:'release',name:'Verify the software release',area:'Software supply chain',
     words:/\b(packages?|dependency|dependencies|connectors?|cdn|software supply chain|software updates?|release artifacts?)\b/i,
     asset:'The software that opens the wallet prompt',
     risk:'An unreviewed dependency could alter the application that buyers see.',
     access:'Someone who publishes a package must not be able to approve its use in the launchpad alone.',
     prevent:'Bundle reviewed versions with the app and block unapproved changes. Remove former maintainers from release roles.',
     build:'Bind the reviewed dependency list and artifact digest to an approved release. Verify the built bundle independently before serving the signing interface.',
     prove:'Change the test bundle identifier without changing the review record. The release must be held.',
     respond:'Disable the affected build, revoke stale release access and restore an independently verified version before reopening.',
     refs:['code']},
    {id:'intent',name:'Bind approval to launch terms',area:'Signing integrity',
     words:/\b(signing|signatures?|signed transactions?|wallet prompts?|recipients?|destinations?|transaction messages?|transaction approvals?|blind sign)\b/i,
     asset:'Buyer consent and payment destination',
     risk:'What a buyer reviews and what the wallet authorizes could differ.',
     access:'A creator or connector must never be able to substitute new terms after the buyer reviews them.',
     prevent:'Show the mint, recipient, total debit, fees and minimum allocation before approval. Require a fresh review after any change.',
     build:'Compare the final message with the approved sale terms and reject unknown instructions. Enforce recipient, amount and allocation bounds in settlement as well.',
     prove:'Change a single approved field in a mock order and require the comparison to reject it. Independently test the real message decoder before use.',
     respond:'Stop new signing prompts. Compare approved and submitted terms, scope the affected versions and require fresh buyer review.',
     refs:['intent','code']},
    {id:'access',name:'Separate privileged approvals',area:'Operator access',
     words:/\b(privileged|administrators?|admins?|withdrawal authority|operator access|former employees?|signers?|approvals?|access controls?|multisig|revoked access)\b/i,
     asset:'Authority to change terms or release proceeds',
     risk:'An operator with excessive permissions could redirect other people’s assets.',
     access:'A proposer cannot approve their own change. Reviewers must be active, independent and authorized for this sale.',
     prevent:'Remove stale access promptly. Require independent approvals for sensitive changes, a review delay and a separate emergency pause role.',
     build:'Give the launch controller no general transfer power. Bind the proposed change to a sale, a version and an expiry. Enforce approvals at the point of settlement.',
     prove:'Reject a lone approver, duplicate identities, the proposer and expired approval records. Verify actual signer independence separately.',
     respond:'Suspend affected roles and pending changes, reauthorize reviewers and reconcile approved releases before resuming.',
     refs:['launch','vault','bridge']},
    {id:'funds',name:'Isolate and cap each sale',area:'Fund custody',
     words:/\b(withdrawals?|liquidity pools?|treasury|bridges?|migration|vaults?|outflows?|reserves?|payouts?|proceeds|refunds?|escrow|deposits?)\b/i,
     asset:'Deposits, refunds and liquidity reserves',
     risk:'One approval could affect another launch or exhaust the balance owed to buyers.',
     access:'No operator gets a universal sweep permission. Settlement can pay only the destination and amount allowed by the sale.',
     prevent:'Keep separate sale balances, protect refundable deposits, and cap cumulative releases over a review period.',
     build:'Use a separate vault and reconciliation record per sale. Update limits and balances atomically. A pause must block new risk while preserving eligible refunds.',
     prove:'Reject a cross-sale payout, a cumulative cap breach, a transfer against reserved refunds and any operator payout during a pause. Check that an eligible buyer can still claim one refund.',
     respond:'Pause new sales and migrations, preserve the refund path, reconcile liabilities by sale and require independent sign-off before reopening.',
     refs:['bridge','vault','launch']},
    {id:'permissions',name:'Verify token permissions',area:'Token integrity',
     words:/\b(mint authorit(?:y|ies)|freeze authorit(?:y|ies)|token permissions?|minting|token extensions?|token supply|fixed[- ]supply)\b/i,
     asset:'The promised supply and holder rights',
     risk:'Unexpected permissions could allow later issuance or changes to holder rights.',
     access:'For this pilot, the issuer must have no remaining mint or freeze authority once the stated supply is issued.',
     prevent:'Restrict the first pilot to a plain fixed-supply token. Disclose every retained role. Hold unsupported programs and extensions for review.',
     build:'Verify the token program, mint identity, supply and current authorities from independent state before listing and again at settlement.',
     prove:'Reject extra supply, a retained authority, an unsupported extension or unknown state in the model. Obtain independent on-chain verification before launch.',
     respond:'Hold the listing and new deposits, compare state to the disclosure and obtain a fresh review before enabling a corrected sale.',
     refs:['mint']}
  ];

  const byId=id=>guards.find(g=>g.id===id);
  const distinct=arr=>[...new Set(arr)];
  function classify(text){
    return guards.filter(g=>g.words.test(text)).map(g=>g.id);
  }
  function topics(file){
    return file.local?classify(file.fact):file.topics||classify(file.fact);
  }
  const route=[4,5,2,0,3,6,1,7,8,9];
  const roles=['Data privacy','Prevention','Infrastructure map','Access review','Source review',
    'Risk analysis','Evidence log','Launch design','Control tests','Incident response'];
  function study(file,results=[],note=''){
    const ids=topics(file),selected=ids.map(byId),first=selected[0];
    const risk=selected.map(g=>g.area);
    const matches=selected.map(g=>{
      if(file.local) return '“'+file.fact.match(g.words)[0]+'” suggests '+g.area.toLowerCase()+'.';
      return g.area+' · '+cases.filter(c=>!c.reference&&topics(c).includes(g.id)).map(c=>c.id).join(', ');
    }).filter(text=>!text.endsWith(' · '));
    const relevant=results.filter(t=>ids.includes(t.control));
    const passed=relevant.filter(t=>t.pass).length;
    const summary=file.local?'Unverified summary':file.kind;
    const hold='No supported risk category matched. Keep this report open for a human review.';
    const part=k=>selected.map(g=>g[k]);
    const stages=[];
    function fileDesk(index,title,lines){
      stages.push({index,role:roles[index],title,lines,from:stages.at(-1)?.index??null});
    }
    fileDesk(4,summary,[file.fact,file.limit]);
    fileDesk(5,risk.join(' · ')||'Unclassified',first?[file.local?matches.join(' '):file.question,...part('risk')]:[hold]);
    fileDesk(2,'What crosses the boundary?',first?[file.boundary||'Confirm where data, permissions or assets changed hands.',...part('asset')]:[hold]);
    fileDesk(0,'What should stay private?',[
      ids.includes('privacy')?'Review the wallet boundary. No key material belongs in a report or diagnostic payload.':'This summary alone does not establish a signing-key leak.',
      'Use a public source and a redacted observation. Never store seed phrases, access tokens or customer data here.']);
    fileDesk(3,'Who has authority?',first?part('access'):[hold]);
    fileDesk(6,file.id+' · Evidence record',[file.fact,file.limit,...matches,...(note?['Your note reads “'+note+'”']:[])]);
    fileDesk(1,'Prevention proposal',first?part('prevent'):[hold]);
    fileDesk(7,'Launchpad requirements',first?part('build'):[hold]);
    fileDesk(8,relevant.length?passed+' of '+relevant.length+' model checks passed':'No model coverage',
      first?[...part('prove'),'These examples run on invented data. They cannot certify a launch.']:[hold]);
    fileDesk(9,'Response plan',first?[...part('respond'),'A human reviews any notice. No message is sent from this desk.']:[hold]);
    return {file,ids,risk,stages,relevant,passed};
  }
  function group(files=cases){
    return guards.map(g=>({guard:g,files:files.filter(f=>topics(f).includes(g.id))}));
  }
  // The original sources are curated separately from local, unverified material.
  cases[0].topics=['privacy'];
  cases[1].topics=['access','funds'];
  cases[2].topics=['release','intent'];
  cases[3].topics=['access','funds'];
  cases[4].topics=['funds','access'];
  cases[5].topics=['permissions','intent'];
  return {cases,references,guards,route,roles,byId,distinct,classify,topics,study,group};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Evidence;
