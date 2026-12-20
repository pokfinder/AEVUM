'use strict';

const fs = require('node:fs');
const path = require('node:path');
const A = require('./src/world');
const print = require('./src/print');
const atlas = require('./src/atlas');
const Evidence = require('./src/evidence');
const Policy = require('./src/policy');
const Plan = require('./src/plan');
const report = () => Plan.markdown(Evidence, Policy.run());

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
  function receiver({separatePhoto=false}={}) {
    const {source} = load();
    // An optional local copy of the private observatory scene stays outside Git.
    const file=path.join(root,'observatory.png');
    let photo='';
    if(separatePhoto) photo='observatory.png';
    else if(fs.existsSync(file)){
      const image=fs.readFileSync(file);
      if(image.length<24 || image.readUInt32BE(0)!==0x89504e47 ||
         image.readUInt32BE(16)*2!==image.readUInt32BE(20)*3) throw Error('The observatory needs its 3:2 PNG.');
      photo='data:image/png;base64,'+image.toString('base64');
    }
    const journalDir=path.join(root,'intelligence','journal');
    const json=p=>JSON.parse(read(p));
    const journal=fs.existsSync(journalDir)?fs.readdirSync(journalDir).filter(n=>/^\d{1,20}\.json$/.test(n)).map(n=>json('intelligence/journal/'+n)):[];
    const portraitPath=path.join(root,'intelligence','portraits','ada.jpg');
    const portrait=fs.existsSync(portraitPath)?'url("data:image/jpeg;base64,'+fs.readFileSync(portraitPath).toString('base64')+'")':'none';
    const snapshot={journal,wishlist:json('embodiment/wishlist.json'),roadmap:json('economy/roadmap.json')};
    const parts = {
      command:read('src/command.js'),commandStyle:read('src/command.css').replace('/*@portrait*/',portrait),
      snapshot:JSON.stringify(snapshot).replaceAll('<','\\u003c'),
      desks:read('src/desks.js'),world:read('src/world.js'),atlas:read('src/atlas.js'),
      room:read('src/room.js'),style:read('src/room.css'),scene:photo?'photo':'schematic',
      studies:read('src/studies.js'),researchStyle:read('src/studies.css'),
      research:['evidence','policy','plan','notebook'].map(n=>read('src/'+n+'.js')).join('\n'),
      photo:photo?'url("'+photo+'")':'none',
      seed:JSON.stringify(source).replaceAll('<','\\u003c')
    };
    return read('src/receiver.html').replace(/\/\*@([a-zA-Z]+)\*\//g,(_,key)=>{
      if(!Object.hasOwn(parts,key)) throw Error('Unknown radio component: '+key);
      return parts[key];
    });
  }
  return {load,save,check,send,receiver};
}

function run(args) {
  const [cmd='show',line,...rest] = args;
  const radio = station();
  if (rest.length || (cmd !== 'send' && line !== undefined)) throw Error('Use one command and quote the entire signal.');
  switch (cmd) {
    case 'research':
      fs.writeFileSync(path.join(__dirname,'RESEARCH.md'),report());
      console.log('Updated RESEARCH.md from the public evidence and local policy tests.');
      break;
    case 'send':
      console.log(print.dispatch(radio.send(line)));
      break;
    case 'build':
      radio.save(radio.load());
      console.log('Regenerated the atlas, codebook and reports from the radio record.');
      break;
    case 'check':
      if(fs.readFileSync(path.join(__dirname,'RESEARCH.md'),'utf8')!==report())
        throw Error('RESEARCH.md is out of date. Run node radio.js research.');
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
      throw Error('Use node radio.js show | check | research | build | preview | send "WHITE.TURN".');
  }
}
if (require.main === module) {
  try { run(process.argv.slice(2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = station;
