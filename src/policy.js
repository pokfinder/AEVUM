'use strict';

// These pure predicates run on synthetic records. There is no signer, transaction,
// address lookup, real supply, price, network, or integration with a launchpad.
const Policy=(()=>{
  const amount=n=>Number.isSafeInteger(n)&&n>=0;
  const exact=(obj,fields)=>!!obj && typeof obj==='object' && !Array.isArray(obj) &&
    Object.keys(obj).length===fields.length && fields.every(k=>Object.hasOwn(obj,k));
  // Build a new event from two enums only. Do not forward arbitrary payloads.
  function diagnostic(input){
    if(!input || !['connect','review','cancel'].includes(input.event) ||
       !['ok','denied','unavailable'].includes(input.outcome)) return null;
    return {event:input.event,outcome:input.outcome};
  }
  const fields=['sale','mint','destination','debit','fee','minimum'];
  function orderValid(x){
    return exact(x,fields) && ['sale','mint','destination'].every(k=>typeof x[k]==='string'&&x[k].length>0) &&
      amount(x.debit)&&x.debit>0&&amount(x.fee)&&x.fee<=x.debit&&amount(x.minimum)&&x.minimum>0;
  }
  function approved(input){
    const {reviewed,candidate}=input||{};
    return orderValid(reviewed)&&orderValid(candidate)&&fields.every(k=>candidate[k]===reviewed[k]);
  }
  function release(input){
    const {approvedId,artifactId,reviewed,bundled}=input||{};
    return typeof approvedId==='string' && approvedId.length>0 && approvedId===artifactId &&
      reviewed===true && bundled===true;
  }
  const reviewers=new Map([['north','safety'],['east','operations'],['west','operations']]);
  function independent(input){
    const {proposer,signers,approvedSale,sale,expires,now,waited}=input||{};
    return typeof proposer==='string' && proposer.length>0 && Array.isArray(signers) &&
      typeof sale==='string' && sale.length>0 && approvedSale===sale &&
      new Set(signers).size===signers.length && signers.every(s=>s!==proposer && reviewers.has(s)) &&
      new Set(signers.map(s=>reviewers.get(s))).size>=2 &&
      amount(expires)&&amount(now)&&expires>now&&waited===true;
  }
  function available(input){
    const {sale,vault,request,balance,refunds,spent,limit,paused}=input||{};
    return typeof sale==='string'&&sale.length>0 && sale===vault && paused===false &&
      [request,balance,refunds,spent,limit].every(amount) &&
      request>0 && request<=balance-refunds && request<=limit-spent;
  }
  // A separate model for a single, full refund against a reserved claim.
  // A pause on operator transfers must not by itself prevent buyer recovery.
  function refund(input){
    const {sale,vault,buyer,payee,due,request,reserve,balance,claimed,eligible,paused}=input||{};
    if(typeof sale!=='string'||!sale||sale!==vault||typeof buyer!=='string'||!buyer||
       buyer!==payee||eligible!==true||claimed!==false||typeof paused!=='boolean'||
       ![due,request,reserve,balance].every(amount)||due===0||request!==due||
       due>reserve||reserve>balance) return null;
    return {...input,claimed:true,reserve:reserve-due,balance:balance-due};
  }
  function listed(input){
    const {program,mintRole,freezeRole,extra,supply,promised,asset,expected}=input||{};
    return program==='plain'&&mintRole===null&&freezeRole===null&&extra===false&&
      typeof asset==='string'&&asset.length>0&&asset===expected&&
      amount(supply)&&supply>0&&supply===promised;
  }
  function run(){
    const out=[];
    function assess(control,test,expected,actual){
      out.push({control,test,expected,actual,pass:expected===actual});
    }
    const clean={event:'connect',outcome:'denied'};
    const mixed={...clean,unapproved:'SYNTHETIC_ONLY',details:{sample:123}};
    assess('privacy','Allowed outcome stays visible','kept',diagnostic(clean)?.outcome==='denied'?'kept':'lost');
    assess('privacy','Extra fields never enter the log','removed',
      JSON.stringify(diagnostic(mixed))===JSON.stringify(clean)?'removed':'retained');
    assess('privacy','Free text in the status field','discarded',
      diagnostic({...clean,outcome:'arbitrary message'})===null?'discarded':'accepted');
    function check(id,fn,base,exceptions){
      const checkOne=(name,record,expected)=>assess(id,name,expected,fn(record)?'allowed':'held');
      checkOne('Valid synthetic request',base,'allowed');
      for(const [name,patch] of exceptions) checkOne(name,{...base,...patch},'held');
    }
    check('release',release,{artifactId:'v1',approvedId:'v1',reviewed:true,bundled:true},[
      ['Bundle differs from review',{artifactId:'v2'}],
      ['Component can change at runtime',{bundled:false}],
      ['Missing reviewer evidence',{reviewed:undefined}]]);
    const order={sale:'A',mint:'demo',destination:'pool',debit:10,fee:1,minimum:9};
    check('intent',approved,{reviewed:order,candidate:{...order}},[
      ['Recipient changed',{candidate:{...order,destination:'other'}}],
      ['Fee changed',{candidate:{...order,fee:2}}],
      ['Different asset',{candidate:{...order,mint:'other'}}],
      ['Allocation reduced',{candidate:{...order,minimum:8}}],
      ['Undisclosed term',{candidate:{...order,extra:true}}]]);
    check('access',independent,{proposer:'creator',signers:['north','east'],approvedSale:'A',sale:'A',expires:8,now:7,waited:true},[
      ['Only one reviewer',{signers:['north']}],['Repeated identity',{signers:['north','north']}],
      ['Same review group',{signers:['east','west']}],['Former reviewer',{signers:['north','retired']}],
      ['Proposer included',{proposer:'north'}],['Wrong sale',{approvedSale:'B'}],
      ['Approval expired',{expires:7}],['Review delay skipped',{waited:false}]]);
    check('funds',available,{sale:'A',vault:'A',request:10,balance:100,refunds:80,spent:10,limit:20,paused:false},[
      ['Wrong vault',{vault:'B'}],['Reserved refund would be spent',{refunds:91}],
      ['Earlier payouts exhausted the cap',{spent:20}],['Settlement paused',{paused:true}],
      ['Negative payout',{request:-1}],['Missing limit',{limit:undefined}]]);
    const claim={sale:'A',vault:'A',buyer:'buyer',payee:'buyer',due:5,request:5,reserve:80,balance:100,claimed:false,eligible:true,paused:true};
    const paid=refund(claim);
    assess('funds','Eligible refund during a pause','paid once',paid?.claimed&&paid.balance===95&&paid.reserve===75?'paid once':'review');
    assess('funds','Repeated claim against updated record','held',paid&&refund(paid)===null?'held':'review');
    assess('funds','Refund sent to a different buyer','held',refund({...claim,payee:'other'})===null?'held':'review');
    assess('funds','Refund from another sale','held',refund({...claim,vault:'B'})===null?'held':'review');
    check('permissions',listed,{program:'plain',mintRole:null,freezeRole:null,extra:false,supply:100,promised:100,asset:'demo',expected:'demo'},[
      ['Retained mint power',{mintRole:'operator'}],['Retained freeze power',{freezeRole:'operator'}],
      ['Unsupported extension',{extra:true}],['Unexpected supply',{supply:101}],
      ['Missing authority evidence',{mintRole:undefined}],['Wrong mint',{asset:'other'}]]);
    return out;
  }
  return {diagnostic,approved,release,independent,available,refund,listed,run};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Policy;
