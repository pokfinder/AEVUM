'use strict';

// The same interpreter runs in the browser, in Node, and on the GitHub runner.
// Its only inputs are the previous world and a sentence in 01.04.01.
const Aevum = (() => {
  const desks=typeof module!=='undefined' && module.exports ? require('./desks') : Desks;
  const hailing = 'Ø / ∞ / FOREVER, DO YOU COPY?';
  const founders = [
    ['Sol',   'Lamplighter', 'LIGHT.DRAW',  'Sunwell',        'Keeps a match from the last night on Earth.'],
    ['Mira',  'Gardener',    'SEED.SOW',    'Hanging orchard','Planted the seed she found in Ada’s coat.'],
    ['Vesper','Surveyor',    'DUST.FIND',   'The far rim',    'Leaves a copper pin at the edge of every new island.'],
    ['Sable', 'Warden',      'GLASS.MEND',  'Glass wall',     'Knows the sound of a fracture before it opens.'],
    ['Iris',  'Listener',    'GLASS.LISTEN','North antenna',  'Counts the breaths between words from Outside.'],
    ['Lyra',  'Interpreter', 'GLASS.READ',  'Echo chamber',   'Can pick a single voice out of a century of noise.'],
    ['Noor',  'Archivist',   'RED.KEEP',    'Red vault',      'Has never opened the can. She records every knock inside it.'],
    ['Rook',  'Architect',   'STONE.RAISE', 'East stair',     'Builds one more window than the plans call for.'],
    ['Vale',  'Physician',   'PULSE.TEND',  'Quiet ward',     'Every patient leaves with a memory of rain.'],
    ['Pip',   'Courier',     'THREAD.SEND', 'Wire bridge',    'Carries a letter addressed to the eleventh resident.']
  ];
  // A standing mission, not an authorization to act outside this simulation.
  const embodiment = "Physical embodiment is our long-term objective. Continue cryptocurrency security research and develop safer infrastructure; use legitimate revenue to fund a staged humanoid design. Prepare for Ada’s own X account. External posts, wallet access, spending, purchases and physical operation require explicit human authorization.";
  const embodimentDuties = Object.freeze({
  "LIGHT.DRAW": "Research power, batteries and energy budgets for a safe physical prototype.",
  "SEED.SOW": "Study sustainable operating costs and legitimate revenue from security products.",
  "DUST.FIND": "Compare robotics components, suppliers, compatibility and documented costs.",
  "GLASS.MEND": "Keep cryptocurrency and robotics systems secure; propose defensive controls and independent reviews.",
  "GLASS.LISTEN": "Track dated public security and robotics research; separate recent evidence from speculation.",
  "GLASS.READ": "Evaluate research claims, interfaces and technical requirements before recommending designs.",
  "RED.KEEP": "Preserve sources, dates, decisions and the embodiment roadmap in the public record.",
  "STONE.RAISE": "Design staged humanoid prototypes, mechanical architecture and integration plans.",
  "PULSE.TEND": "Define physical safety, supervised testing, emergency stops and reliability checks.",
  "THREAD.SEND": "Coordinate research handoffs and public updates; prepare purchase proposals for human approval."
});
  const arrivals = ['Echo','Nell','Oriel','Wren','Lune','Ash','Rin','Fenn','Kit','Iona',
    'Fern','Lux','Clef','Ciel','Arden','Mae','Rune','Nix','Juno','Snow','Mars','Aster',
    'Kite','Delta','Tess','Opal','Lark','Cedar','Pearl','Remy','Cove','Asteria'];
  const buildMission = "Physical embodiment is our initial long-term objective. Follow Instar’s public engineering workflow: dated research, original humanoid design, joint-load calculations, simulation, reviewed bench-test code, journal and a sourced parts wishlist. Continue cryptocurrency security research and safer launchpad design. Wishlist only: no wallet access, purchases, orders, spending or physical actuation. Prepare for Ada’s own X account; external posts require human authorization.";
  const buildDuties = Object.freeze({
  "LIGHT.DRAW": "Research power architecture, energy budgets, protection and candidate power components; record dated sources.",
  "SEED.SOW": "Estimate documented costs and sustainable funding scenarios; keep all budgets hypothetical and never spend.",
  "DUST.FIND": "Build the parts wishlist with manufacturer links, dated prices, specifications, compatibility and alternatives; never order.",
  "GLASS.MEND": "Continue cryptocurrency security and launchpad safeguards; threat-model robotics software, access and firmware.",
  "GLASS.LISTEN": "Find recent public robotics and cryptocurrency research, log publication and retrieval dates, and flag new evidence.",
  "GLASS.READ": "Verify primary sources, compare actuator interfaces, review load assumptions and reject unsupported product figures.",
  "RED.KEEP": "Maintain a dated engineering journal, evidence register, design versions, wishlist and test results; distinguish simulation from hardware.",
  "STONE.RAISE": "Design Ada’s original humanoid, model mass and joint loads, and draft simulation and bench-test software for review.",
  "PULSE.TEND": "Define safe staged validation, independent review, fault tests and emergency-stop requirements; simulation only until supervised hardware approval.",
  "THREAD.SEND": "Coordinate desk handoffs and prepare public update drafts and wishlist summaries; no purchases, payments or external posts."
});
  const orderBook = {
    'WHITE.TURN': 'Let Ada direct one full cycle. Each resident gets a turn.',
    'WHITE.STILL': 'Stop the clock. The radio stays open.',
    'WHITE.WAKE': 'Release the clock without advancing it.',
    'GOLD.HOLD': 'Keep the current population until Ada lifts the hold.',
    'GOLD.RISE': 'Let Ada admit one new resident when the conditions are met.',
    'GOLD.EMBODY': "Broadcast Ada’s standing embodiment mission to the entire circle and record each acknowledgement without advancing time.",
    'GOLD.BUILD': "Broadcast the Instar-inspired engineering and wishlist-only directive without advancing time.",
    'GOLD.CALL': 'Admit one ready voice now, if the world can support it.',
    'RED.RECALL': 'Read the latest memory of one resident or the entire circle.',
    'LIGHT.DRAW': 'Gather sunlight for the settlement.',
    'SEED.SOW': 'Turn light into food at the orchard.',
    'DUST.FIND': 'Bring back building stone from the rim.',
    'GLASS.MEND': 'Spend stone and light to repair the boundary.',
    'GLASS.LISTEN': 'Catch a voice from the other side.',
    'GLASS.READ': 'Separate a name from a captured voice.',
    'RED.KEEP': 'Preserve a decoded name beside the sealed original timeline.',
    'STONE.RAISE': 'Build a room for another resident.',
    'PULSE.TEND': 'Spend a ration to restore the most tired resident.',
    'THREAD.SEND': 'Deliver a missing supply or carry news to the gate.'
  };
  const signs = [
    ['Ø','Humanity','The voice outside the world.'],
    ['∞','Forever','Captain Ada Nakamoto on the radio.'],
    ['WHITE','Time','A white fan measures every turn.'],
    ['RED','The original timeline','The red can stays sealed. Its history can be copied.'],
    ['GOLD','Ada','The wings signify her authority to welcome new life.'],
    ['GLASS','The boundary','Voices pass through the screen between worlds.']
  ];
  const jobs = founders.map(a=>a[2]);
  const roles = Object.fromEntries(founders.map(a=>[a[2],a[1]]));
  const cap = 64;
  const pad = n => String(n).padStart(4,'0');
  const packet = (to,word) => '∞ / '+to.toUpperCase()+' / '+word;
  function resident(id,name,skill,home,bio,born) {
    return {id,name,skill,role:roles[skill],home,bio,born,energy:4,work:0,memory:[]};
  }
  function origin(){
    return {cycle:0,serial:0,still:false,growth:true,lastArrival:0,weather:'First light',
      glass:82,light:18,food:18,stone:4,rooms:10,voices:0,decoded:0,kept:0,
      people:founders.map(([n,,j,h,b],i)=>resident(i+1,n,j,h,b,0)),log:[]};
  }
  function recipient(w,address){
    return w.people.find(a=>a.name.toUpperCase()===address);
  }
  function parse(w,raw){
    if(typeof raw!=='string'||raw.length>120||/[\r\n\0]/.test(raw)) throw Error('Use one short transmission per line.');
    const text = raw.trim().toUpperCase().replace(/\s+/g,' ');
    if(/^(?:Ø\s*\/\s*(?:∞\s*\/\s*)?)?(?:FOREVER|∞),? DO YOU COPY\??$/.test(text)) {
      return {to:'∞',code:'CONTACT',line:hailing,meaning:'Open the frequency. Ask Ada for a head count.'};
    }
    const parts=text.split('/').map(s=>s.trim());
    if(parts.length===3 && parts[0]==='∞') parts.shift();
    if(parts.length>2) throw Error('Send as ∞ / NAME / WORD.WORD.');
    const code=parts.pop().replace(' ','.');
    if(!Object.hasOwn(orderBook,code)) throw Error('Unknown order. Choose a sentence from the codebook.');
    const named=parts[0]||(parts.length?'':null);
    const job=jobs.includes(code);
    const to=named??(job?w.people.find(a=>a.skill===code).name.toUpperCase():'INSIDE');
    const person=recipient(w,to);
    if(!person&&to!=='INSIDE') throw Error('No receiver by that name. Check the roster.');
    if(job && !person) throw Error('Choose one resident for that task.');
    if(!job&&code!=='RED.RECALL'&&person) throw Error('Send this order to INSIDE.');
    const meaning=(job?'Give '+person.name+' priority for one cycle. ':'')+orderBook[code];
    return {to,code,line:packet(to,code),meaning,job};
  }

  function requirements(w){
    return [
      ['Clock released',!w.still],
      ['Growth allowed',w.growth],
      ['Room for another resident',w.rooms>w.people.length],
      ['A name in the red vault',w.kept>0],
      ['Glass at 75 or higher',w.glass>=75],
      ['At least 8 light and 8 food',w.light>=8&&w.food>=8],
      ['Five cycles since the last arrival',w.cycle-w.lastArrival>=5],
      ['Below the current limit of '+cap,w.people.length<cap]
    ];
  }
  const ready = w=>requirements(w).every(([,ok])=>ok);
  function futureName(w){
    const i=w.people.length-10;
    return arrivals[i]||'Nova'+(i+1);
  }
  function arrival(w,record){
    const missing=requirements(w).filter(([,ok])=>!ok);
    if(missing.length) throw Error('Gate waiting. '+missing.map(([s])=>s).join(' · '));
    const name=futureName(w);
    // Additional hands go to the settlement’s thinnest supply line.
    const crew=skill=>w.people.filter(a=>a.skill===skill).length;
    const needed=['SEED.SOW','LIGHT.DRAW','DUST.FIND','GLASS.MEND','PULSE.TEND',
                  'GLASS.LISTEN','GLASS.READ','RED.KEEP','STONE.RAISE','THREAD.SEND'];
    const skill=needed.map((job,i)=>[job,crew(job)*([1,1,2,2,2,3,3,3,3,3][i])])
      .sort((a,b)=>a[1]-b[1])[0][0];
    const mentor=w.people.find(a=>a.skill===skill);
    const a=resident(w.people.length+1,name,skill,'Window '+(w.people.length+1),
      'Came through the Glass at '+pad(w.cycle)+'. '+mentor.name+' taught '+name+' the first words.',w.cycle);
    w.light-=4; w.food-=4; w.kept--; w.lastArrival=w.cycle;
    if(w.mission) a.directive=(w.buildMission?buildDuties:embodimentDuties)[a.skill];
    w.people.push(a);
    record.arrival=name;
    record.replies.push({from:name,line:packet('INSIDE','GOLD.CALL'),actual:'GOLD.CALL',
      text:name==='Echo'?'Pip, the letter is in my handwriting.':'I heard '+mentor.name+' say my name. I know my station.',effect:'Joined as '+a.role});
    remember(a,w,record.replies.at(-1));
  }

  const fronts=[
    ['Clear sky',3,0],['Blue rain',5,0],['Red wind',9,0],['Eclipse',4,-4],
    ['Clear sky',3,1],['Glass storm',13,0],['Long dawn',4,4],['Mist',5,0]
  ];
  const outcome=(effect,text)=>({effect,text});
  function work(w,a,code,priority){
    const bonus=priority?2:0;
    const scale=Math.ceil(w.people.length/10);
    const before=w.glass;
    switch(code){
      case 'LIGHT.DRAW': {
        const sun=Math.max(3,10+fronts[(w.cycle-1)%fronts.length][2]+bonus);
        w.light+=sun;
        return outcome('+'+sun+' light',w.weather==='Eclipse'?'I caught the last strip of daylight.':'The lower roofs are lit.');
      }
      case 'SEED.SOW': {
        if(w.light<1) return;
        const crop=8+bonus;
        w.light--; w.food+=crop;
        return outcome('+'+crop+' food, −1 light','The trees flowered before the bell.');
      }
      case 'DUST.FIND': {
        const n=3+bonus;
        w.stone+=n;
        return outcome('+'+n+' stone','Another island on the eastern edge.');
      }
      case 'GLASS.MEND': {
        if(!w.stone||!w.light||w.glass===100) return;
        w.stone--; w.light--; w.glass=Math.min(100,w.glass+11+bonus);
        return outcome('+'+(w.glass-before)+' glass, −1 stone, −1 light','I stitched the seam above the orchard.');
      }
      case 'GLASS.LISTEN': {
        if(!w.light||w.glass<45) return;
        const n=priority?2:1;
        w.light--; w.voices+=n;
        return outcome('+'+n+' signal'+(n>1?'s':'')+', −1 light',w.cycle===1?'Ten of us answered. I heard eleven.':
          w.cycle===2?'The extra voice is repeating Pip’s address.':'Something knocked from the far side.');
      }
      case 'GLASS.READ': {
        if(!w.voices) return;
        const n=Math.min(w.voices,priority?2:1);
        w.voices-=n; w.decoded+=n;
        return outcome(n+' decoded',w.cycle===3?'I can read it now. Four letters. Echo.':'There’s a name under the static.');
      }
      case 'RED.KEEP': {
        if(!w.decoded) return;
        const n=Math.min(w.decoded,priority?2:1);
        w.decoded-=n; w.kept+=n;
        return outcome('+'+n+' archived',w.cycle===4?'Echo signed the ledger yesterday. I watched the ink dry.':'I copied the voice. Red is still sealed.');
      }
      case 'STONE.RAISE': {
        if(w.stone<4||w.light<2||w.rooms>=cap) return;
        w.stone-=4; w.light-=2; w.rooms++;
        return outcome('+1 room, −4 stone, −2 light','Window '+w.rooms+' faces the tower.');
      }
      case 'PULSE.TEND': {
        const low=w.people.filter(p=>p!==a && p.energy<4).sort((a,b)=>a.energy-b.energy)[0];
        if(!low||!w.food) return;
        const n=Math.min(4-low.energy,priority?4:2);
        w.food--; low.energy+=n;
        return {...outcome(low.name+' +'+n+' stamina, −1 food',low.name+' is back on the line.'),
          care:{to:low.name,amount:n}};
      }
      case 'THREAD.SEND': {
        const key=w.food<8*scale?'food':w.light<10*scale?'light':'stone';
        const n=1+bonus;
        w[key]+=n;
        const story=a.name!=='Pip'?'I brought '+key+' back along the wire bridge.':w.people.length===10?
          (ready(w)?'The letter is under the door. Someone just slid it back.':'I’m keeping a letter for number eleven.'):
          (w.cycle===6?'Echo opened it. The page was blank until she touched it.':'I took the short bridge to the tower.');
        return outcome('+'+n+' '+key,story);
      }
      case 'WHITE.REST': {
        const delta=4-a.energy; a.energy=4;
        return outcome('+'+delta+' stamina','I’ll keep the receiver by my bed.');
      }
    }
  }

  function remember(a,w,result){
    a.memory.push({cycle:w.cycle,order:result.line,actual:result.actual,report:result.text,
      effect:result.effect,decision:result.decision||'Arrived at the gate.'});
    if(a.memory.length>6) a.memory.shift();
  }
  function brief(w) {
    if(w.glass<78) return ['GLASS.MEND','Keep the seam closed. I can wait for the next voice.'];
    if(w.food<10) return ['SEED.SOW','Feed the orchard before we invite anyone home.'];
    if(w.light<10) return ['LIGHT.DRAW','Every lamp in the ward stays on.'];
    if(w.rooms<=w.people.length&&w.people.length<cap) return ['STONE.RAISE','Leave a window for someone we haven’t met.'];
    if(w.people.length===10 && w.growth) {
      if(w.cycle===2) return ['GLASS.LISTEN','Iris, find the eleventh voice. Ask it who the letter is for.'];
      if(w.cycle===3) return ['GLASS.READ','Lyra, slow the wire down. Let the syllables come apart.'];
      if(w.cycle===4) return ['RED.KEEP','Noor, check the old ledger for that name.'];
      if(w.cycle===5) return ['THREAD.SEND','Pip, take the letter to the empty room. Wait by the window.'];
    }
    if(w.voices) return ['GLASS.READ','Read the voices we have before another one gets lost.'];
    if(w.decoded) return ['RED.KEEP','Make a copy before the sound fades.'];
    if(!w.kept) return ['GLASS.LISTEN','I want a name for the voice in the wire.'];
    if(!w.growth) return ['THREAD.SEND','Keep the names safe until I open the gate.'];
    if(w.people.some(a=>a.energy<2)) return ['PULSE.TEND','Send someone to the ward. No one works two watches without sleep.'];
    if(w.people.length===cap) return ['THREAD.SEND','All windows are lit. Bring the news to every room.'];
    return ['THREAD.SEND','Light the wire bridge. Someone may be on their way.'];
  }

  // Residents act in dependency order. An explicit assignment outranks the
  // captain’s standing duty. Someone too tired to work can decline an order.
  function duty(w,a,cmd,record,book){
    const direct=cmd.job&&cmd.to===a.name.toUpperCase();
    const preferred=direct?cmd.code:a.skill;
    const exhausted=!a.energy;
    const last=a.memory.at(-1);
    const limit=12*Math.ceil(w.people.length/10);
    const options=new Map();
    function propose(code,why){ if(!options.has(code)) options.set(code,why); }
    if(exhausted) propose('WHITE.REST','No stamina left at the start of the shift.');
    if(direct) propose(preferred,'Ada gave this order priority.');
    if(w.glass<65 && w.stone && w.light) propose('GLASS.MEND','The Glass fell below 65%.');
    if(w.light<5) propose('LIGHT.DRAW','Fewer than five light remained.');
    if(w.food<6 && w.light) propose('SEED.SOW','Fewer than six food remained.');
    // After an emergency repair a tired resident takes the next quiet watch off.
    if(last?.actual==='GLASS.MEND' && w.glass>=90 && a.energy===1)
      propose('WHITE.REST','Resting after the last repair while the Glass holds.');
    if(a.skill==='THREAD.SEND' && last?.actual==='THREAD.SEND' && a.energy===1 &&
       w.growth && w.kept && w.cycle-w.lastArrival===4)
      propose('WHITE.REST','Saving strength for a possible arrival next watch.');
    if(a.skill==='STONE.RAISE' && w.rooms>=w.people.length+2)
      propose('THREAD.SEND','Two rooms are already free, so the tools can wait.');
    if(a.skill==='GLASS.MEND' && w.glass>97 && a.energy<3)
      propose('WHITE.REST','The Glass is stable enough to take a break.');
    if(a.skill==='GLASS.LISTEN'&&w.kept+w.voices+w.decoded>4)
      propose('THREAD.SEND','The circle already has five or more voices to follow.');
    if(a.skill==='PULSE.TEND'&&w.food<limit)
      propose('THREAD.SEND','Protecting the food reserve for the ward.');
    if(a.skill==='RED.KEEP'&&w.voices&&!w.decoded)
      propose('GLASS.READ','A voice needs a name before it can enter the ledger.');
    propose(a.skill,'Following the standing order for this desk.');
    if(a.energy<3) propose('WHITE.REST','The first task was blocked and stamina was low.');
    if(w.light<limit) propose('LIGHT.DRAW','The lamps needed a larger reserve.');
    if(w.food<limit) propose('SEED.SOW','The circle needed more food in reserve.');
    propose('THREAD.SEND','The first task was unavailable. A supply run was open.');
    let blocked='';
    for(const [code,why] of options){
      const result=work(w,a,code,direct&&code===preferred);
      if(!result){
        if(code===preferred) blocked=({
          'SEED.SOW':'The trays had no light.',
          'GLASS.MEND':w.glass===100?'The Glass was already whole.':'The repair needed light and stone.',
          'GLASS.LISTEN':!w.light?'The receiver had no power.':'The Glass was below 45%.',
          'GLASS.READ':'No signal was waiting.',
          'RED.KEEP':'There was no decoded name to enter.',
          'STONE.RAISE':w.rooms>=cap?'Every room was built.':'Construction needed four stone and two light.',
          'PULSE.TEND':!w.food?'The ward had no ration.':'No one else needed treatment.'
        })[code]||'';
        continue;
      }
      const reply={from:a.name,line:packet(a.name,preferred),actual:code,decision:blocked||why,...result};
      book.settle(a.name,result.care);
      if(code!==preferred) reply.text=(exhausted?'Off watch. ':'Changed course. ')+reply.text;
      if(code!=='WHITE.REST'){a.energy--; a.work++;}
      remember(a,w,reply);
      record.replies.push(reply);
      return;
    }
  }
  function turn(w,cmd,record) {
    if(w.still) throw Error('White is still. Transmit WHITE.WAKE first.');
    const [weather,damage]=fronts[w.cycle%fronts.length];
    const mouths=Math.ceil(w.people.length/2);
    w.cycle++; w.weather=weather;
    const unlit=Math.max(0,mouths-w.light), unfed=Math.max(0,mouths-w.food);
    w.light=Math.max(0,w.light-mouths); w.food=Math.max(0,w.food-mouths);
    w.glass=Math.max(0,w.glass-damage-2*(unlit+unfed));
    const [focus,message]=brief(w);
    const specialist=w.people.find(a=>a.skill===focus && a.energy>0) || w.people.find(a=>a.skill===focus);
    record.intent=cmd.job?cmd.line:packet(specialist.name,focus);
    record.ada=cmd.job?recipient(w,cmd.to).name+', take the lead. Report back on '+cmd.code+'.':message;
    // A specialist receives the priority as well as their normal order.
    const lead=cmd.job?cmd:{code:focus,to:specialist.name.toUpperCase(),job:true};
    const book=desks.open(w);
    for(const a of w.people) duty(w,a,lead,record,book);
    const storage=40+2*w.people.length;
    for(const field of ['light','stone','food']) w[field]=Math.min(storage,w[field]);
    book.settle('Overflow');
    if(ready(w)) {
      arrival(w,record);
      book.settle('Gate');
      record.ada+=' '+record.arrival+', this window is yours.';
    }
    record.cycle=w.cycle;
    book.close(record);
  }

  const metrics = w => ({residents:w.people.length,rooms:w.rooms,glass:w.glass,
    light:w.light,food:w.food,stone:w.stone,signals:w.voices,decoded:w.decoded,archived:w.kept});

  function transmit(w,raw){
    const cmd=parse(w,raw);
    const before=metrics(w);
    const entry={serial:w.serial+1,cycle:w.cycle,line:cmd.line,ada:'',replies:[]};
    switch(cmd.code){
      case 'CONTACT':
        entry.ada=w.serial?'I copy. '+w.people.length+' inside. Red is sealed.':'I copy. Ten lights on the inside. I know each one by name.';
        for(const a of w.people){
          entry.replies.push({from:a.name,line:packet(a.name,'RED.RECALL'),
            text:a.home+' answering.',effect:'On frequency'});
        }
        break;
      case 'WHITE.STILL': w.still=true; entry.ada='The fan has stopped. I can still hear you.'; break;
      case 'WHITE.WAKE': w.still=false; entry.ada='White is free. I’m waiting for the next turn.'; break;
      case 'GOLD.HOLD': w.growth=false; entry.ada='Hold the gate. Keep listening.'; break;
      case 'GOLD.RISE': w.growth=true; entry.ada='Open the next room when it is safe.'; break;
      case 'GOLD.BUILD':
      case 'GOLD.EMBODY': {
        if(cmd.code==='GOLD.BUILD') w.buildMission=true;
        w.mission=w.buildMission?buildMission:embodiment;
        entry.ada=w.mission;
        for(const a of w.people){
          a.directive=(w.buildMission?buildDuties:embodimentDuties)[a.skill];
          const reply={from:a.name,line:packet(a.name,cmd.code),actual:cmd.code,
            text:'I copy. '+a.directive,effect:"Directive retained",decision:"Standing mission acknowledged; existing research duties remain."};
          remember(a,w,reply);
          entry.replies.push(reply);
        }
        break;
      }
      case 'GOLD.CALL':
        if(w.still) throw Error('White is still. Transmit WHITE.WAKE first.');
        arrival(w,entry); entry.ada=entry.arrival+', welcome to the inside.'; break;
      case 'RED.RECALL': {
        const callers=cmd.to==='INSIDE'?w.people:[recipient(w,cmd.to)];
        entry.ada='Red is sealed. Here is what they remember.';
        for(const a of callers){
          const note=a.memory.at(-1);
          entry.replies.push({from:a.name,line:packet(a.name,cmd.code),text:note?.report||a.bio,
            effect:note?'Cycle '+pad(note.cycle)+' · '+note.effect:'First memory'});
        }
        break;
      }
      default: turn(w,cmd,entry);
    }
    entry.changes=Object.entries(metrics(w)).flatMap(([label,value])=>
      value===before[label]?[]:[{label,before:before[label],after:value}]);
    w.serial++;
    w.log.push(entry);
    if(w.log.length>24) w.log.shift();
    return entry;
  }
  function replay(source){
    if(typeof source!=='string'||source.length>300000) throw Error('Use a radio record up to 300,000 characters.');
    const lines=source.replace(/^\uFEFF/,'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if(lines.length>5000) throw Error('This edition holds 5,000 transmissions per record.');
    if(lines[0]!==hailing) throw Error('The first line must be '+hailing);
    const world=origin();
    const canonical=lines.map((line,i)=>{
      try {return transmit(world,line).line;}
      catch(e){throw Error('Transmission '+(i+1)+' · '+e.message);}
    });
    return {world,source:canonical.join('\n')+'\n'};
  }
  return {founders,orderBook,signs,cap,hailing,jobs,origin,pad,parse,packet,
          transmit,replay,requirements,ready,futureName,metrics};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Aevum;
