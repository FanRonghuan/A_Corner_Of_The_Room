(() => {
'use strict';
const stage=document.querySelector('#curtain-entry'),app=document.querySelector('#app');
if(!stage||!app)return;
const key='corner-entry-seen-v1',query=new URLSearchParams(location.search);
let seen=false;try{seen=sessionStorage.getItem(key)==='1'}catch{}
if(query.get('entry')==='skip'||(seen&&query.get('curtain')!=='1'))return;
const svg=stage.querySelector('.entry-scene'),knot=stage.querySelector('.entry-knot'),skip=stage.querySelector('.entry-skip');
const get=id=>svg.querySelector('#'+id),reduce=matchMedia('(prefers-reduced-motion: reduce)');

const plaque=stage.querySelector('.entry-plaque'),plaqueSwing=plaque?.querySelector('.entry-plaque-swing');
let plaqueMotion=null,plaqueSide=1;
function keepPlaqueMotion(motion){
 plaqueMotion=motion;
 motion.finished.then(()=>{
   if(plaqueMotion===motion){motion.cancel();plaqueMotion=null;}
 }).catch(()=>{});
}
function rockPlaque(dir,amplitude=1){
 if(!plaqueSwing||reduce.matches||finished)return;
 const matrix=new DOMMatrixReadOnly(getComputedStyle(plaqueSwing).transform);
 const from=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
 plaqueMotion?.cancel();
 const angles=[from,...[11.5,-8.5,6,-3.7,2.2,-1,0].map(a=>a*dir*amplitude)];
 const offsets=[0,.14,.32,.48,.64,.78,.89,1];
 keepPlaqueMotion(plaqueSwing.animate(angles.map((a,i)=>({
  transform:'rotate('+a+'deg)',offset:offsets[i],
  easing:i===0?'cubic-bezier(.22,.7,.35,1)':'ease-in-out'
 })),{duration:1210,fill:'none'}));
}
function swayPlaque(e){
 if(!plaqueSwing||started||finished)return;
 if(reduce.matches){
  plaqueMotion?.cancel();
  keepPlaqueMotion(plaqueSwing.animate([{opacity:.82},{opacity:1}],{duration:180,easing:'ease-out'}));
  return;
 }
 const box=plaque.getBoundingClientRect();
 const dir=e.detail&&e.clientX!==0?(e.clientX<box.left+box.width/2?-1:1):plaqueSide;
 plaqueSide=-dir;
 rockPlaque(dir);
}
const savedFilter=app.style.filter;
let duration=2300,start=0,raf=0,elapsed=0,finished=false,started=false,wheelTotal=0,lastWheel=0,drag=null;
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,p)=>a+(b-a)*p;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const advance=(t,a,b)=>smooth((t-a)/(b-a));
const v=x=>x.toFixed(2);
let dims={};
function layout(){
  const W=680*stage.clientWidth/Math.max(1,stage.clientHeight),H=680,C=W/2;
  const wide=stage.clientWidth>stage.clientHeight*.98;
  const half=Math.min(wide?520:340,W*(wide?.426:.46));
  const A=C-half,B=C+half,T=wide?65:90,Y=wide?599:562;
  const R=Math.min(125,half*.64),S=wide?16:10;
  dims={W,H,C,A,B,T,Y,R,S};
  stage.style.setProperty('--entry-plaque-top',((T-11)/H*100)+'%');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  const arch=(inset=0)=>'M'+v(A-inset)+' '+v(Y)+
   'V'+v(T+R)+'Q'+v(A-inset)+' '+v(T-inset)+' '+v(A+R)+' '+v(T-inset)+
   'H'+v(B-R)+'Q'+v(B+inset)+' '+v(T-inset)+' '+v(B+inset)+' '+v(T+R)+'V'+v(Y);
  get('hallWall').setAttribute('d','M0 0H'+W+'V680H0Z '+arch(0)+'Z');
  get('wallGrainClip').setAttribute('d',get('hallWall').getAttribute('d'));
  get('roomFloor').setAttribute('d','M0 '+v(Y)+'H'+W+'V680H0Z');
  get('archedRim').setAttribute('d',arch(1));
  get('archedLip').setAttribute('d',arch(5));
  get('floorRim').setAttribute('d','M0 '+v(Y)+'H'+W);
  let floors='';
  for(let i=-8;i<=8;i++){
    const x=C+i*half/6, end=C+(x-C)*2.7;
    floors+='M'+v(x)+' '+Y+'L'+v(end)+' 680 ';
  }
  floors+='M0 '+(Y+23)+'H'+W+' M0 '+(Y+57)+'H'+W;
  get('floorLines').setAttribute('d',floors);
  // A continuous shallow swag masks the previously exposed band above the rod.
  get('entryPortalBounds').setAttribute('d',arch(0)+'Z');
  const left=A+1,right=B-1,low=T+64,segments=Math.max(6,Math.round((right-left)/58));
  let trim='M'+v(left)+' '+v(low-4),folds='';
  for(let i=0;i<segments;i++){
    const f=i/segments,n=(i+1)/segments;
    const x=mix(left,right,f),nx=mix(left,right,n);
    const d=6+3*Math.sin((i+.5)*1.31)**2;
    trim+='Q'+v((x+nx)/2)+' '+v(low+d)+' '+v(nx)+' '+v(low-4);
    const mid=mix(x,nx,.37);
    folds+='M'+v(mid)+' '+v(T+4)+'Q'+v(mid-5)+' '+v(T+34)+' '+v(mid+1)+' '+v(low-2);
  }
  const drape=trim+'V'+v(T-2)+'H'+v(left)+'Z';
  get('ceValanceSilhouette').setAttribute('d',drape);
  get('ceValanceEmbroidery').setAttribute('d',drape);
  get('ceValanceFoldLines').setAttribute('d',folds);
  get('ceValanceHemLight').setAttribute('d',trim);
  get('ceValanceHemStitch').setAttribute('d',trim);
  drawForegroundCat();
  get('entryRod').setAttribute('d','M'+v(A+S)+' '+v(T+50)+'H'+v(B-S));
  get('entryRodGlint').setAttribute('d','M'+v(A+S)+' '+v(T+48)+'H'+v(B-S));
  get('clothRight').setAttribute('transform','translate('+W+' 0) scale(-1 1)');get('rightTieUse').setAttribute('transform','translate('+W+' 0) scale(-1 1)');
  draw(elapsed);
}
function draw(t){
  const {C,A,T,Y,S}=dims;
  if(!Number.isFinite(C))return;
  const X=A+S,G=C-X,U=T+52,F=Y-10,M=mix(U,F,.52);
  const p=advance(t,435,1720),h=advance(t,615,1970),b=advance(t,760,2080);
  const loose=advance(t,0,495),end=advance(t,1955,duration);
  const sway=t>1460?Math.sin((t-1460)*.0104)*Math.exp(-(t-1460)/245)*3.5:0;
  const top=mix(C-11,X+G*.37,p);
  const cinch=mix(C-2,X+G*.055,h);
  const wideBottom=mix(C-26,X+G*.23,b)+sway*b;
  const shoulders=mix(C-15,X+G*.18,p);
  const bt=F+Math.sin(b*Math.PI)*-11+sway;
  const o='M'+v(X)+' '+v(U)+'H'+v(top)+
  'C'+v(top-3)+' '+v(U+61)+' '+v(shoulders)+' '+v(M-42)+' '+v(cinch)+' '+v(M)+
  'C'+v(cinch+1)+' '+v(M+64)+' '+v(wideBottom+2)+' '+v(bt-64)+' '+v(wideBottom)+' '+v(bt);
  const edge='M'+v(top)+' '+v(U)+
  'C'+v(top-3)+' '+v(U+61)+' '+v(shoulders)+' '+v(M-42)+' '+v(cinch)+' '+v(M)+
  'C'+v(cinch+1)+' '+v(M+64)+' '+v(wideBottom+2)+' '+v(bt-64)+' '+v(wideBottom)+' '+v(bt);
  let hem='M'+v(wideBottom)+' '+v(bt);
  const count=Math.max(5,Math.floor((wideBottom-X)/17));
  for(let i=0;i<count;i++){
    const r=i/count,r2=(i+1)/count,center=(r+r2)/2;
    let x=mix(wideBottom,X,r2),mid=mix(wideBottom,X,center);
    const curve=bt+Math.sin(r2*Math.PI)*4;
    hem+=' Q'+v(mid)+' '+v(curve+9)+' '+v(x)+' '+v(curve);
  }
  const shape=o+hem.replace(/^M[^Q]+/,'')+'C'+v(X+3)+' '+v(F-138)+' '+v(X-2)+' '+v(U+55)+' '+v(X)+' '+v(U)+'Z';
  get('clothPath').setAttribute('d',shape);get('clothClipPath').setAttribute('d',shape);
  get('clothHem').setAttribute('d',hem);get('clothTrim').setAttribute('d',edge);
  get('clothInner').setAttribute('d',edge);get('clothInner').setAttribute('transform','translate(-4 0)');
  let folds='',light='',rug='';
  for(let i=1;i<=10;i++){
    const f=i/11,st=mix(X,top,f),mi=mix(X,cinch,f),be=mix(X,wideBottom,f);
    const offset=(i%2?2:-2);
    folds+='M'+v(st)+' '+v(U)+'C'+v(st-2)+' '+v(U+83)+' '+v(mi+offset)+' '+v(M-37)+' '+v(mi)+' '+v(M)+
    'S'+v(be+2)+' '+v(bt-50)+' '+v(be)+' '+v(bt+1);
    light+='M'+v(st+3)+' '+v(U)+'C'+v(st+2)+' '+v(U+83)+' '+v(mi+offset+2)+' '+v(M-37)+' '+v(mi+2)+' '+v(M)+
    'S'+v(be+4)+' '+v(bt-50)+' '+v(be+3)+' '+v(bt);
    rug+='M'+v(st)+' '+v(U-8)+'v12';
  }
  get('clothPleats').setAttribute('d',folds);get('clothShine').setAttribute('d',light);get('clothLoops').setAttribute('d',rug);
  const vertical=M+6;knot.style.top=(vertical/680*100)+'%';
  const bow=stage.querySelector('.knot-art');
  bow.style.transform='rotate('+v(-2+36*loose)+'deg) translateY('+v(loose*21)+'px) scale('+v(1-.31*loose)+')';
  knot.style.opacity=v(1-loose);
  get('tieLeft').setAttribute('d', 'M'+v(cinch-4)+' '+v(M-1)+'Q'+v(cinch+22)+' '+v(M+9)+' '+v(cinch+12)+' '+v(M+36)+'q-7 13-3 24');
  get('clothTies').setAttribute('opacity',v(advance(t,700,1600)));
  svg.style.transform='scale('+v(1+.15*end)+')';stage.style.opacity=v(1-end);
  const bl=mix(7.8,0,advance(t,470,1950)),sat=mix(.81,1,advance(t,470,1900));
  app.style.filter=bl>.06?'blur('+v(bl)+'px) saturate('+v(sat)+')':savedFilter;
}

let catRaf=0,catEpoch=null;
const catNodes={root:get('entryCatTrack'),rig:get('entryCatMirror'),body:get('entryCatBody'),head:get('entryCatHead'),tail:get('entryCatTail'),eyes:get('entryCatEyes'),shadow:get('entryCatShadow'),legs:Array.from({length:4},(_,i)=>get('entryCatLeg'+i))};
const catLegs=[[-38,-41,Math.PI],[29,-39,0],[-47,-34,0],[43,-34,Math.PI]];
function drawForegroundCat(now=performance.now()){
 const {W,C,A}=dims;
 if(!Number.isFinite(C)||!catNodes.root)return;
 const mobile=stage.clientWidth<stage.clientHeight,scale=mobile?.63:.93,ground=mobile?647:654;
 const fullTail=143*scale+9;
 const low=Math.max(fullTail,A+(mobile?18:37));
 const high=Math.min(W-fullTail,W-A-(mobile?18:37));
 const walk=Math.max(4400,(high-low)/.071),rest=990,loop=2*(walk+rest);
 const tick=reduce.matches||catEpoch===null?0:(now-catEpoch)%loop;
 const east=tick<walk,waitEast=tick>=walk&&tick<walk+rest,west=tick>=walk+rest&&tick<2*walk+rest;
 const phase=east?clamp(tick/walk):west?clamp((tick-walk-rest)/walk):0;
 const pos=east?mix(low,high,smooth(phase)):waitEast?high:west?mix(high,low,smooth(phase)):low;
 const dir=tick<walk+rest*.49||tick>=2*walk+rest*1.49?1:-1;
 const pace=(east||west)&&!reduce.matches?Math.pow(Math.max(0,Math.sin(phase*Math.PI)),.58):0;
 const step=tick*.00638, bounce=Math.pow(Math.sin(step),2)*pace*2.2;
 const tail=reduce.matches?0:Math.sin(tick*.0024+.55)*(2.3+pace*3.2);
 catNodes.root.setAttribute('transform','translate('+v(pos)+' '+ground+') scale('+scale+')');
 catNodes.rig.setAttribute('transform','scale('+dir+' 1)');
 catNodes.body.setAttribute('transform','translate(0 '+v(-bounce)+')');
 catNodes.head.setAttribute('transform','translate(41 -69) rotate('+v(Math.sin(step+.5)*pace*1.55+(waitEast?1.65:0))+')');
 catNodes.tail.setAttribute('transform','translate(-55 -51) rotate('+v(tail)+')');
 catNodes.shadow.setAttribute('rx',v(73+4*pace));
 const blink=reduce.matches?0:Math.max(0,1-Math.abs((tick%4300)-3720)/80);
 catNodes.eyes.setAttribute('transform','translate(0 5) scale(1 '+v(1-blink*.94)+') translate(0 -5)');
 for(let i=0;i<4;i++){
  const [x,y,shift]=catLegs[i],s=Math.sin(step+shift),lift=Math.max(0,Math.cos(step+shift))*pace*(i<2?3.7:6.5);
  catNodes.legs[i].setAttribute('transform','translate('+x+' '+v(y-lift)+') rotate('+v(s*pace*(i<2?11:14))+')');
 }
}
function foregroundCatFrame(now){
 if(finished||stage.hidden||reduce.matches)return;
 if(catEpoch===null)catEpoch=now;
 drawForegroundCat(now);
 catRaf=requestAnimationFrame(foregroundCatFrame);
}

function remember(){try{sessionStorage.setItem(key,'1')}catch{}}
function finish(moveFocus=true){
 if(finished)return;finished=true;plaqueMotion?.cancel();cancelAnimationFrame(raf);cancelAnimationFrame(catRaf);remember();stage.hidden=true;app.inert=false;app.style.filter=savedFilter;
 window.removeEventListener('resize',layout);window.removeEventListener('keydown',keys);stage.removeEventListener('wheel',wheel);stage.removeEventListener('pointerdown',pointerStart);stage.removeEventListener('pointermove',pointerMove);stage.removeEventListener('pointerup',pointerEnd);stage.removeEventListener('pointercancel',pointerEnd);
 if(moveFocus)document.querySelector('#listening-room')?.focus({preventScroll:true});
}

function keys(e){
 if(e.key==='Escape'){e.preventDefault();finish();return;}
 if((e.target===skip||e.target===plaque||e.target===knot)&&(e.key==='Enter'||e.key===' '))return;
 if(['PageDown','ArrowDown',' ','Enter'].includes(e.key)){e.preventDefault();open();}
}
function wheel(e){
 if(e.ctrlKey||finished)return;
 e.preventDefault();
 if(started)return;
 const t=performance.now();if(t-lastWheel>450)wheelTotal=0;lastWheel=t;
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);
 wheelTotal=Math.max(0,wheelTotal+delta);
 if(wheelTotal>=40){open();return;}
 if(!reduce.matches)stage.querySelector('.knot-art').style.transform='rotate(-2deg) translateY('+(wheelTotal*.13)+'px)';
}
function pointerStart(e){
 if(started||finished||e.target.closest('.entry-skip,.entry-plaque')||e.pointerType==='mouse')return;
 drag={id:e.pointerId,y:e.clientY,x:e.clientX};(e.target.closest('.entry-knot')||stage).setPointerCapture?.(e.pointerId);
}
function pointerMove(e){
 if(!drag||e.pointerId!==drag.id||started)return;
 const y=e.clientY-drag.y,x=e.clientX-drag.x;
 if(Math.abs(y)>=52&&Math.abs(y)>Math.abs(x)*1.2){open();return;}
 if(!reduce.matches)stage.querySelector('.knot-art').style.transform='rotate(-2deg) translateY('+Math.max(0,Math.abs(y)*.10)+'px)';
}
function pointerEnd(e){
 if(!drag||e.pointerId!==drag.id)return;
 drag=null;
 if(!started)stage.querySelector('.knot-art').style.transform='rotate(-2deg)';
}

function update(now){elapsed=Math.min(duration,now-start);draw(elapsed);if(elapsed<duration)raf=requestAnimationFrame(update);else finish();}
function open(){
 if(started||finished)return;
 started=true;stage.dataset.phase='opening';knot.disabled=true;
 if(reduce.matches){finish();return;}
 rockPlaque(-1,.79);
 start=performance.now();raf=requestAnimationFrame(update);
}
stage.hidden=false;app.inert=true;stage.dataset.phase='closed';
layout();
if(!reduce.matches){
 catRaf=requestAnimationFrame(foregroundCatFrame);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!started&&!finished)rockPlaque(1,.53);}));
}
window.addEventListener('resize',layout);window.addEventListener('keydown',keys);
stage.addEventListener('wheel',wheel,{passive:false});
stage.addEventListener('pointerdown',pointerStart);
stage.addEventListener('pointermove',pointerMove);
stage.addEventListener('pointerup',pointerEnd);
stage.addEventListener('pointercancel',pointerEnd);
skip.addEventListener('click',()=>finish());
knot.addEventListener('click',open);
plaque?.addEventListener('click',swayPlaque);
plaque?.addEventListener('keydown',e=>{
 if(e.key!=='Enter'&&e.key!==' ')return;
 e.preventDefault();e.stopPropagation();
 if(!e.repeat)swayPlaque(e);
});
})();
