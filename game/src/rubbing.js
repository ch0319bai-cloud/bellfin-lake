import { bake } from './volume.js';
import { c, seedRandom, place, box, label, oval, line } from './paint.js';
import { drawFish } from './fish.js';
import { painted } from './lake.js';

const prints=new Map();
const brush='"STXingkai", "STKaiti", "KaiTi", "Kaiti SC", serif';
export function inscription(text,x,y,px,color='#183834',align='center') {
  label(text,x,y,px,color,align,400,brush);
}

export function fishPrint(id,x,y,size,form) {
  // 取游戏自绘模型的明暗，按宣纸吃墨程度生成鱼拓。每种纹样只需印一次。
  const key=id*3+form+(painted?36:0);
  if(!prints.has(key)) {
    const sheet=bake(345,203,1.5,()=>drawFish(id,43,102,1,0,0,form));
    const layer=sheet.getContext('2d');
    const pixels=layer.getImageData(0,0,sheet.width,sheet.height);
    const data=pixels.data, rng=seedRandom(75223);
    for(let i=0;i<data.length;i+=4) {
      if(!data[i+3]) continue;
      const grey=(data[i]*0.3+data[i+1]*0.55+data[i+2]*0.15)/255;
      const absorb=(1.22-grey*0.91)+(rng()-0.55)*0.49;
      data[i]=13;data[i+1]=43;data[i+2]=43;
      data[i+3]*=rng()<0.023?0.08:Math.min(1,absorb);
    }
    layer.putImageData(pixels,0,0);
    prints.set(key,sheet);
  }
  place(x,y,-0.04,size);
  c.drawImage(prints.get(key),-173,-101,345,203);
  c.restore();
}

export function seal(word,x,y,scale=1) {
  place(x,y,-0.083,scale);
  box(-19,-32,38,64,5,'#b82916');
  box(-16,-29,32,58,4,null,'#ffdda4',1.3);
  inscription(word[0],0,-12,26,'#fff3cd');
  inscription(word[1],0,14,26,'#fff3cd');
  const rng=seedRandom(77);
  for(let k=0;k<50;k++) oval(36*rng()-18,rng()*60-30,rng(),rng(),'#ffe9b680');
  c.restore();
}

export function poemLine(page,meta,x,y,width) {
  if(page.longest>=meta.goal) {
    inscription(meta.poem,x,y-6,meta.poem.length>14?28:32);
    label(meta.verse,x,y+22,16,'#523e27','center','italic','Georgia, serif');
    label(meta.by,x,y+47,16,'#87462c','center',500,'"STKaiti", "KaiTi", serif');
  } else {
    inscription('还差 '+(meta.goal-page.longest)+' 厘米，待君题诗',x,y,25);
    label('Poem unlocks at '+meta.goal+' cm   ·   Best '+page.longest+' cm',x,y+29,16,'#845332','center');
    line('M'+(x-width/2)+' '+(y+50)+'h'+width,'#dec6a0',5);
    if(page.longest) line('M'+(x-width/2)+' '+(y+50)+'h'+width*page.longest/meta.goal,'#20826d',5);
  }
}
