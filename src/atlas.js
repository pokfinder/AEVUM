'use strict';

// An astrolabe of the ten stations. Extra residents share their mentor’s orbit.
function atlas(A,w,interactive=false){
  const cx=450,cy=284, tau=2*Math.PI;
  const f=n=>Number(n.toFixed(2));
  let seed=10401;
  const random=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const polar=(angle,r,x=1,y=1)=>[f(cx+Math.cos(angle)*r*x),f(cy+Math.sin(angle)*r*y)];
  const path=(d,c,extra='')=>'<path d="'+d+'" stroke="'+c+'" fill="none" '+extra+'/>';
  const circ=(r,attr)=>'<circle cx="450" cy="284" r="'+r+'" '+attr+'/>';
  const label=(x,y,t,size,attr='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+attr+'>'+t+'</text>';
  const glow='url(#sun)';
  let sky='',ticks='',stripes='',rings='',nodes='';
  for(let i=0;i<640;i++){
    const px=Math.round(random()*900),py=Math.round(random()*568),large=i%33===0;
    if(large) sky+='M'+(px-2)+' '+py+'h4m-2 -2v4';
    else sky+='M'+px+' '+py+'h'+(i%5===0?1.4:0.55);
  }
  for(let i=0;i<144;i++){
    ticks+='M'+polar(tau*i/144,185)+'L'+polar(tau*i/144,i%12===0?197:i%3===0?191:188);
  }
  for(let i=0;i<35;i++){
    // A tilted family of fine lines gives the sphere a contour without a texture file.
    const t=(i/34-0.5)*2;
    const rad=Math.sqrt(1-t*t);
    stripes+='M'+f(450-122*rad)+' '+f(284+t*122)+'q'+f(122*rad)+' '+f(56*rad*rad)+' '+f(244*rad)+' 0';
  }
  for(const [rx,ry,rot,opacity] of [[294,73,-21,.44],[284,78,-21,.26],[230,128,38,.32],[206,164,-47,.22],[153,153,0,.66],[169,169,0,.5],[181,181,0,.42],[209,209,0,.2]]){
    rings+='<ellipse cx="450" cy="284" rx="'+rx+'" ry="'+ry+'" transform="rotate('+rot+' 450 284)" fill="none" stroke="#ddac6d" stroke-width=".9" opacity="'+opacity+'"/>';
  }
  for(let i=0;i<10;i++){
    const founder=w.people[i],extra=w.people.filter(a=>a.skill===founder.skill).length-1;
    const left=i<5,row=i%5;
    const y=92+row*96, x=left?164:736, end=left?224:676;
    const [px,py]=polar((left?Math.PI:0)+(left?-1:1)*(row-2)*.544,169);
    const name=founder.name+(extra?'  +'+extra:'');
    const point=founder.energy?'#ffdd97':'#a9b5ca';
    const alignment='text-anchor="'+(left?'end':'start')+'"';
    const attr=interactive?' class="station" data-id="'+i+'" role="button" tabindex="0" aria-label="Open '+founder.name+' station"':'';
    nodes+='<g'+attr+'>'+
      (interactive?'<rect x="'+(left?5:675)+'" y="'+(y-47)+'" width="220" height="94" fill="#000" fill-opacity="0"/>':'')+
      path('M'+(x+(left?14:-14))+' '+y+'H'+end+'L'+f((px+end)/2)+' '+py+'H'+px,'#b58951','opacity=".75"')+
      '<circle cx="'+px+'" cy="'+py+'" r="21" fill="'+glow+'"/>'+
      '<circle cx="'+px+'" cy="'+py+'" r="8" stroke="'+point+'" fill="#131614" stroke-width=".9"/>'+
      '<circle cx="'+px+'" cy="'+py+'" r="3.3" fill="'+point+'"/>'+
      label(x,y-2,name,name.length>9?23:28,alignment+' class="founder" fill="#f2e5c9" font-family="Georgia,serif"')+
      label(x,y+18,founder.role.toUpperCase(),13,alignment+' class="trade" fill="#c1ad87" letter-spacing="1.25"')+'</g>';
  }
  const starX=f(cx+Math.cos(w.cycle*.1-1.6)*206),starY=f(cy+Math.sin(w.cycle*.1-1.6)*206);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 568" width="900" height="568" font-family="monospace" aria-label="Aevum. Ten stations on frequency 01.04.01.">'+
    '<title>Aevum · '+w.people.length+' residents at cycle '+A.pad(w.cycle)+'</title>'+
    '<defs>'+
    '<radialGradient id="heavens"><stop stop-color="#453722"/><stop offset=".55" stop-color="#161818"/><stop offset="1" stop-color="#090e13"/></radialGradient>'+
    '<radialGradient id="orb" cx="34%" cy="24%" r="77%"><stop stop-color="#524635"/><stop offset=".38" stop-color="#232426"/><stop offset=".82" stop-color="#080e16"/><stop offset="1" stop-color="#151817"/></radialGradient>'+
    '<radialGradient id="corona"><stop offset=".56" stop-color="#ffc877" stop-opacity="0"/><stop offset=".67" stop-color="#ffc877" stop-opacity=".47"/><stop offset=".72" stop-color="#ffad51" stop-opacity=".14"/><stop offset="1" stop-color="#e69b57" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="sun"><stop stop-color="#fff6db"/><stop offset=".17" stop-color="#f4be70" stop-opacity=".8"/><stop offset="1" stop-color="#f4b057" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="rim" x2="1" y2="1"><stop stop-color="#fffcdf"/><stop offset=".37" stop-color="#dca859"/><stop offset=".8" stop-color="#614433"/><stop offset="1" stop-color="#daa04d"/></linearGradient></defs>'+
    '<rect width="900" height="568" fill="url(#heavens)"/>'+
    path(sky,'#edd5a2','opacity=".63" stroke-width="1.05"')+
    path('M450 16V552M195 284H705','#ac9160','opacity=".35" stroke-dasharray="2 6"')+
    rings+path(ticks,'#cfaf7a','opacity=".8"')+
    circ(183,'fill="url(#corona)"')+
    circ(122,'fill="url(#orb)" stroke="url(#rim)" stroke-width="2"')+
    path(stripes,'#dcb268','opacity=".18" stroke-width=".8" transform="rotate(-25 450 284)"')+
    '<ellipse cx="450" cy="284" rx="122" ry="29" transform="rotate(-25 450 284)" stroke="#dfb37b" stroke-width=".8" fill="none" opacity=".17"/>'+
    '<circle cx="370" cy="192" r="47" fill="'+glow+'"/>'+
    path('M331 192H409M370 170V213','#ffedc9','opacity=".85" stroke-width=".9"')+
    '<circle cx="'+starX+'" cy="'+starY+'" r="3" fill="#fff4c5"/>'+
    '<circle cx="'+starX+'" cy="'+starY+'" r="16" fill="'+glow+'"/>'+
    '<g text-anchor="middle" fill="#ffe7b1">'+
    path('M450 247C439 235 428 232 428 244S440 255 450 244S472 231 472 244S459 256 450 244M424 240l-23 -5 8 5 15 3m-1 4-13-3 5 5 10 2m51-11 23-5-8 5-15 3m1 4 13-3-5 5-10 2','#f6cf88','stroke-width="1.7"')+
    label(454,302,'AEVUM',36,'letter-spacing="7.2" fill="#fff3d8" font-family="Georgia,serif"')+
    label(451,332,'01.04.01',13,'letter-spacing="3"')+
    label(451,42,'CYCLE  /  '+A.pad(w.cycle),12,'letter-spacing="2.4"')+
    label(451,539,w.people.length+'  RESIDENTS   ·   '+w.rooms+'  ROOMS',12,'letter-spacing="2"')+
    '</g>'+nodes+'</svg>';
}
if(typeof module!=='undefined' && module.exports) module.exports=atlas;
