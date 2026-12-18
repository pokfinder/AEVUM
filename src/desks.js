'use strict';

// The photo and the illustrated floor use the same desk numbers. New arrivals
// share the founding specialist's desk, even when Ada changes their assignment.
const Desks = (() => {
  const stations = [
    {name:'Sol',tool:'Heliograph',purpose:'Catch the daylight that powers the other desks.',x:339,y:265,row:0},
    {name:'Mira',tool:'Seed trays',purpose:'Turn a measure of light into food for the circle.',x:1174,y:414,row:1},
    {name:'Vesper',tool:'Survey chart',purpose:'Mark new islands and bring stone back from the rim.',x:935,y:413,row:1},
    {name:'Sable',tool:'Fracture monitor',purpose:'Find cracks in the Glass and seal them with light and stone.',x:381,y:395,row:1},
    {name:'Iris',tool:'Shortwave receiver',purpose:'Listen for voices beyond the Glass and pass them to the interpreter.',x:664,y:395,row:1},
    {name:'Lyra',tool:'Decoding terminal',purpose:'Separate a name from each voice caught by the receiver.',x:855,y:294,row:0},
    {name:'Noor',tool:'Red ledger',purpose:'Enter decoded names in the ledger. Keep the original sealed.',x:593,y:294,row:0},
    {name:'Rook',tool:'Scale model',purpose:'Build the next room from two light and four stone.',x:1399,y:440,row:1},
    {name:'Vale',tool:'Diagnostic bench',purpose:'Spend a ration to restore the most tired person on watch.',x:1407,y:303,row:0},
    {name:'Pip',tool:'Dispatch book',purpose:'Route supplies where they run short and carry letters to the gate.',x:1145,y:302,row:0}
  ];
  const number = (A,a) => A.jobs.indexOf(a.skill);
  const station = (A,a) => stations[number(A,a)];
  const floor = [0,6,5,9,8,3,4,2,1,7];
  const units = {light:'light',food:'food',stone:'stone',voices:'signal',decoded:'decoded name',
    kept:'archived name',rooms:'room',glass:'glass',energy:'stamina'};
  const quantity = (key,n) => key==='glass' ? n+'% Glass' : n+' '+units[key]+
    (n!==1&&['voices','decoded','kept','rooms'].includes(key)?'s':'');
  const storage = {light:'Stores',food:'Stores',stone:'Stores',voices:'Antenna',decoded:'Reading tray',
    kept:'Red vault',glass:'Glass wall',rooms:'East stair'};
  const resources=Object.keys(storage);

  // One book per watch. Use production in work order before drawing older stock.
  // Every receipt is supported by an actual change in inventory or stamina.
  // Nothing in this book changes how much the settlement owns.
  function open(w) {
    const balances=Object.fromEntries(resources.map(k=>[k,w[k]]));
    const lots=Object.fromEntries(resources.map(k=>[k,[]]));
    const receipts=[];
    const add=(from,to,key,amount)=>{
      if(amount>0) receipts.push({from,to,key,amount});
    };
    function take(key,amount,to){
      const queue=lots[key];
      while(amount && queue.length) {
        const head=queue[0];
        const count=Math.min(amount,head.amount);
        add(head.from,to,key,count);
        amount-=count; head.amount-=count;
        if(!head.amount) queue.shift();
      }
      add(storage[key],to,key,amount);
    }
    function settle(from,care) {
      for(const key of resources) {
        const diff=w[key]-balances[key];
        balances[key]=w[key];
        if(diff<0) take(key,-diff,from);
        else if(diff>0) lots[key].push({from,amount:diff});
      }
      if(care) add(from,care.to,'energy',care.amount);
    }
    function close(record) {
      for(const key of resources) for(const lot of lots[key]) add(lot.from,storage[key],key,lot.amount);
      w.watch={cycle:w.cycle,serial:record.serial,priority:record.intent,receipts};
    }
    return {settle,close};
  }
  function links(w,name) {
    const receipts=w.watch?.receipts || [];
    return {
      received:receipts.filter(x=>x.to===name),
      sent:receipts.filter(x=>x.from===name)
    };
  }
  function readout(w,a) {
    switch(a.skill) {
      case 'LIGHT.DRAW': return w.light+' light in store';
      case 'SEED.SOW': return w.food+' food in store';
      case 'DUST.FIND': return w.stone+' stone in store';
      case 'GLASS.MEND': return w.glass+'% Glass intact';
      case 'GLASS.LISTEN': return quantity('voices',w.voices)+' waiting';
      case 'GLASS.READ': return quantity('decoded',w.decoded)+' on the tray';
      case 'RED.KEEP': return quantity('kept',w.kept)+' in the vault';
      case 'STONE.RAISE': return quantity('rooms',w.rooms-w.people.length)+' free';
      case 'PULSE.TEND': return w.people.filter(p=>p.energy<4).length+' below full stamina';
      case 'THREAD.SEND': return w.people.length+' addresses on the route';
    }
  }
  // Instrument readings are calculated when opened, including while the clock
  // is paused. Resource counts are closing balances, not gross production.
  function readings(w,a) {
    const cost=Math.ceil(w.people.length/2);
    const shelves=40+2*w.people.length;
    const fatigue=w.people.filter(p=>p.energy<4);
    switch(a.skill) {
      case 'LIGHT.DRAW': return [['Sky',w.weather],['Stored light',w.light],['Next upkeep',cost+' light']];
      case 'SEED.SOW': return [['Food',w.food],['Next upkeep',cost+' food'],['Crops can draw',w.light+' light']];
      case 'DUST.FIND': return [['Stone',w.stone],['Space left',Math.max(0,shelves-w.stone)],['Stone per room',4]];
      case 'GLASS.MEND': return [['Glass',w.glass+'%'],['Damage',100-w.glass+'%'],['Repair supplies',Math.min(w.light,w.stone)+' pairs']];
      case 'GLASS.LISTEN': return [['Frequency','01.04.01'],['Glass',w.glass+'%'],['Signals waiting',w.voices]];
      case 'GLASS.READ': return [['Incoming',w.voices],['Decoded',w.decoded],['In the vault',w.kept]];
      case 'RED.KEEP': return [['Original','Sealed'],['To file',w.decoded],['Filed names',w.kept]];
      case 'STONE.RAISE': return [['Occupied',w.people.length],['Spare rooms',w.rooms-w.people.length],['Total rooms',w.rooms]];
      case 'PULSE.TEND': return [['Below full',fatigue.length],['Exhausted',fatigue.filter(p=>!p.energy).length],['Rations',w.food]];
      case 'THREAD.SEND': return [['Addresses',w.people.length],['Growth',w.growth?'Allowed':'Held'],['Last arrival',w.lastArrival?String(w.lastArrival).padStart(4,'0'):'None']];
    }
  }
  function forecast(A,w,raw) {
    const copy=typeof structuredClone==='function'?structuredClone(w):JSON.parse(JSON.stringify(w));
    const entry=A.transmit(copy,raw);
    const lead=entry.replies.find(x=>x.line===entry.intent);
    return {entry,lead};
  }
  return {stations,number,station,floor,quantity,open,links,readout,readings,forecast};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Desks;
