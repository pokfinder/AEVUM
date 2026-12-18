'use strict';

const fs = require('node:fs');
const path = require('node:path');
const A = require('./src/world');
const print = require('./src/print');
const atlas = require('./src/atlas');

function station(root = __dirname) {
  const read = p => fs.readFileSync(path.join(root,p),'utf8');
  const write = (p,s) => fs.writeFileSync(path.join(root,p),s,'utf8');
  const tape = 'world/radio.txt';
  function load() { return A.replay(read(tape)); }
  function views({world,source}) {
    return new Map([
      ['README.md',print.readme(read('README.md'),world)],
      ['CODEBOOK.md',print.codebook()],
      ['world/inside.md',print.inside(world)],
      ['world/atlas.svg',atlas(A,world)+'\n'],
      [tape,source]
    ]);
  }
  function save(state) {
    const files = views(state);
    for (const [name,text] of files) write(name,text);
  }
  function check() {
    const state = load();
    for (const [name,text] of views(state)) {
      if (read(name) !== text) throw Error(name+' is out of date. Run node radio.js build.');
    }
    return state;
  }
  function send(raw) {
    const {source,world} = check();
    // Accept exactly one sentence. Never treat a signal as a script, path or URL.
    const line = A.parse(world,raw).line;
    const next = A.replay(source + line + '\n');
    save(next);
    return next.world.log.at(-1);
  }
  function receiver() {
    const {source} = load();
    const parts = {
      world:read('src/world.js'),atlas:read('src/atlas.js'),
      seed:JSON.stringify(source).replaceAll('<','\\u003c')
    };
    return read('src/receiver.html').replace(/\/\*@(world|atlas|seed)\*\//g,(_,key)=>parts[key]);
  }
  return {load,save,check,send,receiver};
}

function run(args) {
  const [cmd='show',line,...rest] = args;
  const radio = station();
  if (rest.length || (cmd !== 'send' && line !== undefined)) throw Error('Use one command and quote the entire signal.');
  switch (cmd) {
    case 'send':
      console.log(print.dispatch(radio.send(line)));
      break;
    case 'build':
      radio.save(radio.load());
      console.log('Regenerated the atlas, codebook and reports from the radio record.');
      break;
    case 'check':
      console.log('Verified '+radio.check().world.serial+' signals.');
      break;
    case 'show':
      console.log(print.dispatch(radio.load().world.log.at(-1)));
      break;
    case 'preview':
      fs.writeFileSync(path.join(__dirname,'AEVUM-Radio.html'),radio.receiver());
      console.log('Open AEVUM-Radio.html in a browser. All changes stay in this local copy.');
      break;
    default:
      throw Error('Use node radio.js show | check | build | preview | send "WHITE.TURN".');
  }
}
if (require.main === module) {
  try { run(process.argv.slice(2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = station;
