(() => {
 const variants={
  wood:['',.10,.26],
  'ginger-cat':['ginger-cat',.24,.39],
  'calico-cat':['calico-cat',.24,.39],
  'blue-cat':['blue-cat',.25,.39],
  'paw-binder':['paw-binder',.38,.24],
  'mint-fish':['mint-fish',.38,.24],
  'gold-cat':['gold-cat',.42,.30]
 };
 const picks=['ginger-cat','mint-fish','blue-cat','calico-cat','gold-cat','paw-binder'];
 const key=(clip,color)=>Object.hasOwn(variants,clip)?clip:(picks[color]||'ginger-cat');
 const pos=color=>({x:color===2?-.16:color===4?.23:0,y:color===4?.46:.44});
 const assets={};
 const imagesReady=Promise.all(Object.entries(variants).filter(([id])=>id!=='wood').map(([id,[file]])=>new Promise(done=>{
  const image=new Image();assets[id]=image;image.onload=()=>done(true);image.onerror=()=>done(false);image.src='./notes/clips/'+file+'.png';
 })));
 const get=(clip,color)=>{
  const id=key(clip,color),[file,w,h]=variants[id];
  return {id,url:file?'./notes/clips/'+file+'.png':'',w,h,...pos(color)};
 };
 function paint(canvas,note){
   const c=canvas.getContext('2d'), n=get(note.clip,note.color);
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,592,644);
   c.save();c.translate(40,69);CornerNotePaper.draw(c,note);c.restore();
   const x=296+n.x*502,y=349-n.y*500,w=n.w*502,h=n.h*500;
   const image=assets[n.id];
   if(image?.complete&&image.naturalWidth)c.drawImage(image,x-w/2,y-h/2,w,h);
   else {
     c.save();c.translate(x-w/2,y-h/2);c.beginPath();c.roundRect(0,0,w,h,Math.min(7,w/6));c.fillStyle='#966340';c.fill();c.fillStyle='#d1985f';c.fillRect(w*.14,4,w*.10,h-8);c.fillStyle='#5a3f2d';c.fillRect(0,h*.46,w,3);c.restore();
   }
   canvas.dataset.paper=String(note.color);canvas.dataset.clip=n.id;
 }
 window.CornerNoteClips=Object.freeze({key,get,paint,ready:imagesReady});
})();