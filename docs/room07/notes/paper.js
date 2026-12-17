(() => {
  const choices=[
    {id:'teacup-oval',surface:'#fbf0e2',region:[88,144,336,268]},
    {id:'blue-stationery',surface:'#eef5f3',region:[83,130,346,290]},
    {id:'daydream-heart',surface:'#f0f5e9',region:[102,166,308,232]},
    {id:'berry-gingham',surface:'#f8ecec',region:[109,168,296,239]},
    {id:'garden-pouch',surface:'#f7eedf',region:[113,182,284,196]},
    {id:'mist-grid',surface:'#efedf2',region:[82,133,338,265]}
  ];
  const sheets=choices.map(p=>{
    const image=new Image();
    const loaded=new Promise(resolve=>{
      image.onload=()=>resolve(true);
      image.onerror=()=>resolve(false);
    });
    image.src='./notes/'+p.id+'.png';
    return {...p,image,loaded};
  });
  const pick=i=>sheets[i]||sheets[0];
  // Keep writing inside each silhouette, including long notes saved by older versions.
  function draw(ctx,note){
    const sheet=pick(note.color);
    const [x,y,width,height]=sheet.region;
    ctx.clearRect(0,0,512,560);
    if(sheet.image.complete&&sheet.image.naturalWidth>0){
      ctx.drawImage(sheet.image,0,0,512,560);
    }else{
      ctx.beginPath();ctx.roundRect(30,28,452,492,24);
      ctx.fillStyle=sheet.surface;ctx.fill();
    }
    const linked=Number.isInteger(note.track);
    const available=height-(linked?22:0);
    const font=px=>'500 '+px+'px CornerInkLatin, CornerInkChinese, RoomNoteHand, KaiTi, serif';
    let size=78,lines=[];
    for(;;){
      ctx.font=font(size);
      lines=[];
      for(const paragraph of note.text.split('\n')){
        let line='';
        for(const character of paragraph){
          if(line&&ctx.measureText(line+character).width>width){lines.push(line.trimEnd());line='';}
          line+=character;
        }
        lines.push(line.trimEnd());
      }
      if(lines.length*size*1.24<=available||size<=19)break;
      size-=2;
    }
    const lh=size*1.24;
    const limit=Math.floor(available/lh);
    if(lines.length>limit){
      lines=lines.slice(0,limit);
      lines[limit-1]=lines[limit-1].slice(0,-1)+'…';
    }
    ctx.fillStyle='#483027';ctx.textAlign='center';ctx.textBaseline='middle';
    const first=y+(available-lines.length*lh)/2+lh*.5;
    lines.forEach((line,i)=>{
      ctx.save();
      ctx.translate(x+width/2+(i%2?2:-1),first+i*lh);
      ctx.rotate(i%2?.014:-.009);
      ctx.fillText(line,0,0,width);
      ctx.restore();
    });
    if(linked){
      ctx.fillStyle='#715850';ctx.font='17px sans-serif';
      ctx.fillText('♪',x+width/2,y+height-3);
    }
    ctx.textAlign='start';ctx.textBaseline='alphabetic';
  }
  window.CornerNotePaper=Object.freeze({pick,ready:Promise.all(sheets.map(p=>p.loaded)),inkReady:Promise.all([document.fonts.load("500 48px CornerInkLatin","Slowly"),document.fonts.load("500 48px CornerInkChinese","\u6162\u534a\u62cd")]).catch(()=>[]),draw});
})();