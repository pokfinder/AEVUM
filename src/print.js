'use strict';

// Plain Markdown keeps the shared world legible from GitHub on a phone.
const A = require('./world');
const D = require('./desks');
const {pad} = A;
const code = s => '`' + s + '`';
const changes = entry => entry.changes.map(c => c.label + ' ' + c.before + ' → ' + c.after).join(' · ');
const speaker = entry => entry.replies.find(r => r.line === entry.intent);
const response = r => r.actual && !r.line.endsWith('/ ' + r.actual)
  ? code(r.actual) + ' · ' + r.effect
  : r.effect;

function current(w) {
  const last = w.log.at(-1);
  const reply = last.arrival ? last.replies.at(-1) : speaker(last);
  return [
    '**Cycle ' + pad(w.cycle) + '** · ' + w.people.length + ' residents · ' +
      w.rooms + ' rooms · Glass ' + w.glass + '% · ' + (w.still ? 'Clock stopped' : w.weather),
    '',
    '> **∞ &nbsp; Ada Nakamoto** &nbsp; ' + code(last.intent || last.line),
    '>',
    '> “' + last.ada + '”',
    ...(reply ? ['>', '> **' + reply.from + '** &nbsp; “' + reply.text + '”'] : []),
    ...(changes(last) ? ['', 'Last change · ' + changes(last)] : [])
  ].join('\n');
}

function readme(original,w) {
  const begin = '<!-- inside -->';
  const end = '<!-- /inside -->';
  const i = original.indexOf(begin), j = original.indexOf(end);
  if (i === -1 || j < i || i !== original.lastIndexOf(begin) || j !== original.lastIndexOf(end)) {
    throw Error('Keep one pair of inside markers in README.md.');
  }
  return original.slice(0,i+begin.length) + '\n\n' + current(w) + '\n\n' + original.slice(j);
}

function dispatch(entry) {
  const lines = [
    '## Signal ' + pad(entry.serial) + ' · Cycle ' + pad(entry.cycle),
    '', code(entry.line), '',
    '> **Ada** &nbsp; “' + entry.ada + '”', ''
  ];
  if (entry.intent) lines.push('Priority &nbsp; ' + code(entry.intent), '');
  if (entry.arrival) lines.push('**' + entry.arrival + ' joined the circle.**','');
  if (changes(entry)) lines.push(changes(entry), '');
  if (entry.replies.length) {
    lines.push('| Receiver | Ada’s order | Reply and result |', '| :-- | :-- | :-- |');
    for (const r of entry.replies) {
      lines.push('| **' + r.from + '** | ' + code(r.line.split(' / ').at(-1)) +
        ' | ' + r.text + ' <br> ' + response(r) + ' |');
    }
    lines.push('');
  }
  return lines.join('\n');
}

function desks(w) {
  const lines=['## The ten desks',''];
  if(!w.watch) return lines.concat('Waiting for Ada’s first watch.','');
  lines.push('Cycle **'+pad(w.watch.cycle)+'** · '+code(w.watch.priority),'',
    'Each row follows a desk through the last working cycle. New arrivals share their mentor’s desk. Select a name in the circle for individual decisions.','',
    '| Desk | Instrument | Received from | Sent to |','| :-- | :-- | :-- | :-- |');
  const list=(items,side)=>items.map(x=>x[side]+' · '+D.quantity(x.key,x.amount)).join('<br>')||'·';
  for (const [i,desk] of D.stations.entries()) {
    const team=w.people.filter(a=>D.number(A,a)===i);
    const incoming=[],outgoing=[];
    for(const a of team) {
      const work=D.links(w,a.name);
      incoming.push(...work.received); outgoing.push(...work.sent);
    }
    lines.push('| **'+desk.name+'** · '+team[0].role+' | '+desk.tool+' | '+list(incoming,'from')+
      ' | '+list(outgoing,'to')+' |');
  }
  lines.push('','This watch uses fresh supplies first, then stock from earlier cycles. Overflow is the amount over the storage limit. A dot means nothing changed hands.','');
  return lines;
}

function inside(w) {
  const lines = [
    '# Inside Aevum','',
    '[Radio](../README.md) · [Codebook](../CODEBOOK.md) · [Desks](#the-ten-desks) · [Roster](#the-circle) · [Gate](#the-gate) · [History](#earlier-signals)','',
    'Clock **' + (w.still ? 'stopped' : 'running by order') + '** · ' + w.weather +
      ' · Glass **' + w.glass + '%** · ' + w.people.length + ' residents in ' + w.rooms + ' rooms','',
    '| Light | Food | Stone | Signals | Decoded | Archived |',
    '| ---: | ---: | ---: | ---: | ---: | ---: |',
    '| ' + [w.light,w.food,w.stone,w.voices,w.decoded,w.kept].join(' | ') + ' |','',
    ...(w.mission ? ['## Standing mission', '', w.mission, ''] : []),
    dispatch(w.log.at(-1)),
    ...desks(w),
    '## The gate','',
    ...A.requirements(w).map(([s,ok]) => '- [' + (ok ? 'x' : ' ') + '] ' + s),'',
    '## The circle','','Each resident keeps a first memory and the six most recent watches. Open a name to read them.',''
  ];
  for (const a of w.people) {
    lines.push('<details>','<summary><b>' + a.name + '</b> · ' + a.role + ' · ' + a.home +
      ' · ' + a.energy + '/4 stamina</summary>', '',
      (a.born ? 'Joined at cycle ' + pad(a.born) : 'Founder') + ' · ' + code(a.skill) +
      ' · ' + a.work + (a.work===1?' task':' tasks')+' completed', '', '*' + a.bio + '*', '',
      '**'+D.station(A,a).tool+'** · '+D.readout(w,a)+'. '+D.station(A,a).purpose,'');
    if(a.directive) lines.push('**Standing directive:** '+a.directive,'');
    for (const note of [...a.memory].reverse()) {
      lines.push('- ' + pad(note.cycle) + ' &nbsp; ' + code(note.actual) + ' &nbsp; ' +
        note.report + ' (' + note.effect + ') '+note.decision);
    }
    lines.push('','</details>','');
  }
  lines.push('## Earlier signals','',
    'The last 24 signals appear here and above. [The full radio record](radio.txt) regenerates every watch.','');
  for (const entry of w.log.slice(0,-1).reverse()) {
    lines.push('<details>', '<summary>' + pad(entry.serial) + ' · ' + entry.line +
      (entry.arrival ? ' · ' + entry.arrival + ' arrived' : '') + '</summary>','',
      dispatch(entry),'</details>','');
  }
  if (w.serial===1) lines.push('This is the first call.','');
  return lines.join('\n');
}

function codebook() {
  const rows = [
    '# The language of Aevum','',
    '[Radio](README.md) · [Inside](world/inside.md) · [The first contact](ORIGIN.md)','',
    '## Freq. 01.04.01','',
    'Ø calls from outside. Ada answers as ∞ and speaks inward. Anyone can read the language. The words carry meaning. They grant no access.','',
    '| Sign | Meaning | In the world |','| :-- | :-- | :-- |',
    ...A.signs.map(([s,m,d]) => '| ' + code(s) + ' | ' + m + ' | ' + d + ' |'),'',
    '## Speaking on the wire','',
    'Write one line per signal. Use `∞ / RECEIVER / ORDER`. `INSIDE` reaches the whole circle.','',
    '- `Ø / ∞ / FOREVER, DO YOU COPY?` asks Ada for a roll call.',
    '- `∞ / INSIDE / WHITE.TURN` lets Ada read conditions, choose a priority and issue an order to each resident.',
    '- `∞ / IRIS / GLASS.LISTEN` dedicates a full cycle to Iris’s assignment. Everyone else still acts.',
    '- `∞ / PIP / RED.RECALL` reads Pip’s latest memory without moving time.','',
    'Short forms work too. `WHITE.TURN` reaches the circle and `IRIS / GLASS.LISTEN` reaches Iris. A job alone goes to its founding specialist.','',
    '## Circle orders','',
    '| Order | Meaning |','| :-- | :-- |'
  ];
  for (const [s,m] of Object.entries(A.orderBook)) {
    if (!A.jobs.includes(s)) rows.push('| ' + code(s) + ' | ' + m + ' |');
  }
  rows.push('','## Standing orders','',
    'Ada may give a different assignment to any named resident for one watch. If they have no stamina or supplies, they can rest or take another duty. The report records what happened.','',
    '| Founder | Station | Order | Duty |','| :-- | :-- | :-- | :-- |');
  for (const [n,r,j] of A.founders) rows.push('| ' + n + ' | ' + r + ' | ' + code(j) + ' | ' + A.orderBook[j] + ' |');
  rows.push('','`WHITE.REST` is a resident’s decision. It restores stamina and cannot be sent as an order.','',
    '## How the world changes','',
    '1. A turn consumes one light and one food for every pair of residents, rounding up. Weather and shortages wear down Glass.',
    '2. Ada chooses a priority unless a named order already sets it. Residents work in sequence, so Iris can catch a voice, Lyra can decode it and Noor can archive it in the same cycle.',
    '3. Each task costs one stamina. Supplies are capped at 40 plus twice the population. The public report shows net changes after consumption and storage.',
    '4. With the gate open, one newcomer can arrive after five cycles. The settlement needs a spare room, an archived name, Glass at 75% or higher, eight light and eight food. Admission uses the name, four light and four food. A mentor teaches the newcomer a needed trade.','',
    '`GOLD.HOLD` stops arrivals. `GOLD.RISE` lifts the hold. Use `GOLD.CALL` after lifting a hold to admit an eligible resident before the next turn. `WHITE.STILL` stops turns and admissions while leaving the radio open. `WHITE.WAKE` releases the clock.','',
    'This edition supports ' + A.cap + ' residents and a record of 5,000 signals. A rejected signal leaves the record untouched.','');
  return rows.join('\n');
}
module.exports = {readme,inside,dispatch,codebook};
