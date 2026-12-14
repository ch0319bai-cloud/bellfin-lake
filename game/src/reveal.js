import { c, path, line, oval, box, grad, glow, star, place, label, seedRandom, TAU } from './paint.js';
import { clamp, species } from './fishing.js';
import { editions, leaves } from './collection.js';
import { drawFish } from './fish.js';
import { inscription, seal } from './rubbing.js';
import { bake } from './volume.js';

// 珍品过场使用本次实获的鱼种和纹样。月、远峰和倒影只绘制一次。
const stages=[];
function moonlitLake(gold) {
  const rng=seedRandom(54325);
  const palette=gold?['#211524','#893324','#ea883d']:['#111730','#224560','#65c5bc'];
  box(0,0,1280,800,0,grad(0,535,...palette));
  oval(676,335,440,440,glow(676,335,440,gold?'#ff9f17':'#82ffe3','#ffffff00'));
  for(let j=0;j<600;j++) {
    const x=rng()*1280, y=rng()*433;
    const r=0.25+rng()*1.1;
    oval(x,y,r,r,'#fff3c382');
  }
  oval(676,316,211,211,grad(103,528,'#fffdeb',gold?'#ffdb77':'#f2e7ce',gold?'#ff7c27':'#b8ede0'));
  for(let j=0;j<6600;j++) {
    const a=rng()*TAU,r=210*Math.sqrt(rng());
    oval(676+r*Math.cos(a),316+r*Math.sin(a),0.5+rng()*1.6,rng()+0.6,'#a9662618');
  }
  for(const r of [227,231,258]) oval(676,316,r,r,null,'#f9db8c99',r===231?2:1);
  for(let j=0;j<56;j++) {
    const x=rng()*1280, y=rng()*350+100;
    oval(x,y,43+rng()*198,0.5+rng()*3.4,'#fff2ca26');
  }
  for(let i=0;i<4;i++) {
    const shade=(gold?['#bf6e47','#8c4437','#552934','#26192a']:
      ['#619c9f','#40647b','#1e3e57','#101f3a'])[i];
    c.beginPath();
    c.moveTo(0,535);
    for(let x=0;x<=1280;x+=2) {
      const edge=Math.min(1,Math.abs(x-680)/550);
      const hills=Math.sin(x/55+i)*64+Math.sin(x/19+2*i)*18+Math.cos(x/8)*6;
      const y=502-(271-i*67+hills)*edge**0.93+13*i-rng()*7;
      c.lineTo(x,y);
    }
    c.lineTo(1280,535);
    c.fillStyle=shade;c.fill();
    oval(631,511,590,35,'#ffe99535');
  }
  box(0,535,1280,265,0,grad(535,800,gold?'#924325':'#246079','#0a182a','#061622'));
  for(let i=0;i<1230;i++) {
    const x=rng()*1280, y=537+rng()**1.5*200;
    oval(x,y,(1+rng()*42),rng()*1.6,Math.abs(x-677)<rng()*262?'#fff2b7ab':'#ffdeb333');
  }
}

function lantern(x,y,s,t) {
  place(x,y,0.06*Math.sin(t*2+x),s);
  line('M0 -400V-36 M0 32V77','#d1a34e',2);
  oval(0,0,82,82,glow(0,0,82,'#ff641c89','#ff721000'));
  oval(0,0,38,43,glow(-4,2,47,'#ffe67f','#dd1a08'),'#ffad4d',1.5);
  for(let i=1;i<=3;i++) oval(0,0,i*11,42,null,'#a61a1182',1.55);
  for(const dy of [-44,37]) box(-17,dy,34,9,3,'#552315','#f7b037',2);
  oval(0,59,4,5,'#fac85d');
  path('M-3 62H3L6 92H-6Z','#ef5028');
  c.restore();
}

function lotus(x,y,scale,t) {
  place(x,y+2*Math.sin(t+x),0,scale);
  oval(0,7,95,18,'#081d25');
  oval(0,1,87,15,grad(-11,15,'#337169','#0c3137'),'#629587');
  for(let j=0;j<2;j++) for(let i=-3;i<=3;i++) {
    place(0,-3,i*0.4,0.97-j*0.28);
    path('M0 0Q-29 -23 0 -63Q30 -24 0 0',
      grad(-63,0,'#fff7d5',j?'#ffbaa1':'#f78e88','#9f2d40'),'#ffe3ad',1.15);
    c.restore();
  }
  oval(0,-12,12,5,'#ffe994');
  c.restore();
}

function spray(t,sun) {
  place(674,561);
  const rand=seedRandom(5940);
  for(let i=0;i<8;i++) {
    const k=(t*0.51+i/8)%1;
    c.globalAlpha=(1-k)*0.82;
    oval(0,0,50+k*424,7+k*47,null,sun?'#ffde84':'#9deae5',3.2-k*2);
  }
  c.globalAlpha=1;
  for(let j=0;j<2;j++) {
    place(0,0,0,j?1:-1,1);
    for(let i=0;i<10;i++) {
      const height=0.38+rand()*0.89;
      place(rand()*110,0,0,rand()*0.75+0.49,height*(0.9+0.1*Math.cos(t*7+i)));
      path('M0 4Q170 -14 226 -124Q219 -65 183 -41Q236 -65 251 -96Q239 -51 169 -26L193 -25Q143 1 0 4',
        grad(-118,0,'#fff9e4',sun?'#fbc658b3':'#95f1e3ad','#ffe49400'),'#fff9d3ac',1.2);
      c.restore();
    }
    c.restore();
  }
  for(let i=0;i<142;i++) {
    const a=(rand()+t*0.49)%1;
    const x=(i%2?-1:1)*(101+285*a)*rand();
    const y=-4*a*(1-a)*(rand()*220+30);
    const size=rand()*3+1;
    oval(x,y,size,size*(1+rand()),i%4?'#fffcdcbb':'#ffd270',null,1,x/239);
  }
  c.restore();
}

export function renderReveal(scene) {
  const {id,form,age:t}=scene, gold=form===1;
  if(!stages[form]) stages[form]=bake(1280,800,1,()=>moonlitLake(gold));
  const u=clamp(t/3.8,0,1);
  c.save();
  c.globalAlpha=Math.min(1,t*5);
  c.drawImage(stages[form],0,0);
  c.restore();
  const rng=seedRandom(320);
  lantern(1087,153,1.05,t);
  lantern(1190,252,0.63,t);
  lantern(365,91,0.58,t);
  for(let j=0;j<100;j++) {
    const x=(rng()*1280+t*(8+rng()*14))%1280,y=(rng()*800-t*37+800)%800;
    const k=Math.sin(t*3+j*3.9);
    if(j%3) star(x,y,1+7*k*k,gold?'#ffe775':'#e5fff2');
    else oval(x,y,6,2.6,'#ffafa4cc',null,1,t*2+j);
  }
  // 离水后速度向量决定俯仰，弧顶留出慢镜头，尾鳍随身体惯性摆动。
  const v=0.5+0.5*(2*u-1)**3;
  const a=4*v*(1-v);
  const x=663+310*(0.5-v),y=613-294*a;
  const theta=0.36+0.83*(0.5-v)-0.49*Math.max(0,v-0.5);
  spray(t,gold);
  place(x,y,theta,1.42+0.36*a);
  c.shadowBlur=22;c.shadowColor=gold?'#ff9605':'#1b678986';
  drawFish(id,id===5?-99:-119,0,1,0,Math.sin(t*6.2)*0.24,form);
  c.restore();
  for(let i=0;i<8;i++) {
    const angle=i*2.6+t;
    star(x+Math.cos(angle)*236,y+Math.sin(angle)*143,7+9*Math.sin(t*4+i)**2,'#fff8bd');
  }
  lotus(136,659,1.28,t);
  lotus(245,692,0.66,t);
  lotus(1146,620,1.03,t);
  box(0,615,1280,185,0,grad(615,800,'#09101f00','#071121db','#040e18'));
  box(29,27,1222,746,4,null,'#efd187',2);
  box(36,34,1208,732,3,null,'#ffd78196',1);
  const heading=gold?'金鳞照水':'流彩映月';
  for(let i=0;i<4;i++) {
    c.save();
    c.globalAlpha=clamp((t-0.1-i*0.09)*5,0,1);
    c.shadowColor='#2b171d';c.shadowBlur=9;
    inscription(heading[i],176,152+85*i,83,'#ffecb4');
    c.restore();
  }
  seal('珍品',178,505,1);
  inscription(leaves[id].name+' · '+editions[form].name,652,661,43,'#fff1c2');
  label(editions[form].title+'  '+species[id].name,652,711,23,'#ffe2a1','center',600,'Georgia,serif');
  label('SPACE   ·   跳过  /  Skip',1206,736,15,'#ffefbf','right');
}
