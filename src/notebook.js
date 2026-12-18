'use strict';

// The notebook uses its own storage key. User text is always treated as data.
// Only manually curated references become links. No URLs are fetched.
const Notebook=(()=>{
  const key='aevum:research:1';
  const plain=(s,max)=>{
    if(typeof s!=='string'||s.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s))
      throw Error('Use short, plain text.');
    const clean=s.trim();
    if(/(?:0x)?[a-f\d]{48,}|[A-HJ-NP-Za-km-z1-9]{44,}|(?:private key|mnemonic|seed phrase|recovery phrase|password|secret|access token)\s*[:=]|-----BEGIN|\b(?:bearer|sk_live)\s+\S+|\b[\w.+-]+@[\w.-]+\.[a-z]+\b/i.test(clean)||
      (/^[a-z]+(?:\s+[a-z]+)+$/i.test(clean)&&[12,15,18,21,24].includes(clean.split(/\s+/).length)))
      throw Error('Remove possible keys, private identifiers or recovery words. Use a short redacted description.');
    return clean;
  };
  function localFile(raw){
    const title=plain(raw.title,72),fact=plain(raw.fact,750);
    if(!title || fact.length<20) throw Error('Include a title and at least 20 characters of public context.');
    const url=plain(raw.url,300);
    if(!/^https:\/\/[a-z\d.-]+\.[a-z]{2,}(?:\/[a-z\d_./~-]*)?$/i.test(url))
      throw Error('Use a public HTTPS report URL without credentials, query parameters or a fragment.');
    if(typeof raw.id!=='string'||!/^U[1-9][0-9]{0,6}$/.test(raw.id)) throw Error('Invalid study number.');
    return {id:raw.id,title,fact,url,kind:'User summary',local:true,refs:[],date:'Unverified',
      limit:'The source has not been fetched or verified. Keyword matches can be wrong. Confirm the account against the original publication.',
      task:'Check the public account and separate documented harm from the proposed safeguard.'};
  }
  function parse(s,E){
    const data=JSON.parse(s);
    if(!Array.isArray(data.files)||data.files.length>60||typeof data.notes!=='object'||!data.notes||Array.isArray(data.notes))
      throw Error('Invalid notebook.');
    const files=data.files.map(localFile);
    const ids=new Set([...E.cases,...files].map(c=>c.id));
    if(ids.size!==files.length+E.cases.length) throw Error('Duplicate study.');
    const notes={};
    for(const [id,note] of Object.entries(data.notes)) if(ids.has(id)) notes[id]=plain(note,900);
    return {files,notes};
  }
  return {key,plain,localFile,parse};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Notebook;
