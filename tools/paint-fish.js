import { c, path, line, oval, grad, place, star, seedRandom } from '../game/src/paint.js';
import { surface, light, ellipsoid } from '../game/src/volume.js';

const bodyTextures=[];
const tones=[
  [[48,75,41],[207,212,84],[255,244,185]],
  [[26,57,74],[118,196,205],[238,234,210]],
  [[241,85,22],[255,158,24],[255,246,212]],
  [[16,67,68],[73,195,145],[253,247,191]],
  [[50,40,84],[163,139,207],[242,203,195]],
  [[230,67,12],[255,176,25],[255,236,139]],
  [[168,19,53],[254,104,91],[255,239,207]],
  [[55,78,114],[175,219,248],[255,249,229]],
  [[63,85,50],[230,194,78],[254,242,169]],
  [[14,25,71],[73,98,190],[168,211,255]],
  [[6,62,82],[56,221,184],[242,248,138]],
  [[20,22,52],[85,118,153],[203,218,225]]
];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function skin(id,x,y,v) {
  const [back,side,belly]=tones[id];
  let color=v<0 ? mix(side,back,-v) : mix(side,belly,v);
  const u=x-12*v;
  if(id===0 || id===5) {
    const stripes=Math.sin(x*0.29+y*0.049+Math.cos(y*0.12)*0.35);
    if(x>39 && stripes>0.04+v*1.37) color=id===0?[33,63,54]:[246,76,17];
  } else if(id===2) {
    const islands=Math.cos(x*0.133)+Math.sin(y*0.124)+0.6*Math.cos((x+y)*0.31);
    const patch=(u>22 && islands>0.12) || (x-25)**2+(y+34)**2<465;
    color=patch ? mix([243,55,13],[255,145,33],0.52+v*0.42):[251,242,218];
  } else if(id===3 && x>41 && Math.abs(v-0.06*Math.sin(u*0.3))<0.19) color=[18,64,52];
  else if(id===1||id===4) {
    if(id===1) color=mix(color,[243,88,99],Math.exp(-v*v*16)*0.93);
    const dot=Math.sin(x*2.3+y*0.21)*Math.cos(y*1.6);
    if(v<0.13 && x>38 && dot>0.91) color=[26,41,65];
  }
  if(id===6&&Math.cos(x/16+y/10)>0.38) color=[255,225,187];
  if(id===7&&x>45&&v<-0.18)color=mix(color,[119,108,190],0.35);
  if(id===8&&x>43 && Math.cos(x/6+y/13)*Math.sin(y/6+x/14)>0.24)color=[51,54,34];
  if(id===10&&Math.abs(v+0.09)<0.11) color=[229,230,104];
  if(id===11&&Math.abs(v+0.26)<0.09)color=[145,164,171];
  return color;
}
// 鱼体由半径逐渐变化的椭圆截面构成。鳞片按弧长排布，边缘自然变窄。
function bodyTexture(id,form) {
  const key=id*3+form;
  if(bodyTextures[key]) return bodyTextures[key];
  const rng=seedRandom(17+id);
  const radius=x=>10+36*Math.sin(Math.PI*Math.min(1,x/178))**0.91*(1.26-0.6*x/180);
  bodyTextures[key]=surface(197,112,2,(x,y)=>{
    const r=radius(x);
    const v=Math.max(-0.999,Math.min(0.999,(y-56+x*x*0.00023)/r));
    const z=Math.sqrt(1-v*v);
    const lat=Math.asin(v)*r;
    const row=Math.floor(lat/7.8);
    const a=((x+4.2*(row&1))%8.4)/8.4;
    const b=lat/7.8-row-0.5;
    const arc=(a+0.65*b*b)%1;
    const scales=x>46 && id!==4;
    let brightness=1+(rng()-0.5)*0.14;
    if(scales) brightness*=arc>0.9?0.62:arc>0.79?1.3:1-0.16*arc;
    const nx=(radius(Math.min(x+1,190))-radius(Math.max(0,x-1)))*-0.48;
    const ny=v+(scales?b*0.12:0);
    const n=Math.hypot(nx,ny,z);
    let pigment=skin(id,x,y-56,v);
    const luma=(pigment[0]*0.38+pigment[1]*0.52+pigment[2]*0.10)/255;
    if(form===1) {
      pigment=[167+144*luma,52+207*luma,6+111*luma**4];
      if(v>0.62) pigment=mix(pigment,[255,249,204],(v-0.62)*2.4);
    } else if(form===2) {
      const band=x*0.041+v*1.35+0.44;
      pigment=[0,2.094,4.189].map(offset=>(175+108*Math.sin(band+offset))*(0.55+luma*0.8));
    }
    const color=light(pigment,nx/n,ny/n,z/n,brightness,form?75:35);
    const glint=Math.exp(-((v+0.43)**2)*49)*(scales?20+30*arc:36)+(form&&rng()<0.045?93:0);
    return [color[0]+glint,color[1]+glint,color[2]+glint];
  });
  return bodyTextures[key];
}

// 所有鱼的唇边都是局部原点，鱼线、插画、日志缩略图可共用同一副轮廓。
const patterns = [
  ['#1f715c','#a6d65c','#fff0ab','#f57431','#285356',1,1],
  ['#166887','#68d1d0','#fff8dc','#ef7360','#174768',1.12,0.74],
  ['#df3542','#ff9b32','#ffecc0','#ff5a23','#992b35',1,1.05],
  ['#087e80','#37e8b1','#fff8bf','#ffd552','#104058',1.02,1.06],
  ['#393178','#9a86db','#fdd7cd','#df83b0','#32265f',1.16,0.91],
  ['#ef7329','#ffcb32','#fff5b3','#f35632','#a13430',0.82,1.36],
  ['','','','#ff8d8b','#ba1744',0.85,1.12],
  ['','','','#acbddf','#4d5a92',0.93,1.02],
  ['','','','#ecb54e','#41533a',1.02,1.04],
  ['','','','#8588fc','#2d336a',1,1],
  ['','','','#a5ed95','#10626a',1.07,0.87],
  ['','','','#81b0cb','#263352',1.02,0.80]
];

function starRay(fin,mark,beat,form) {
  const edge='#14213d', rim=form===2?'#fa95df':'#fff1ac';
  const wing='M0 2 Q8 -34 88 -65 Q152 -85 163 -55 Q127 -44 142 -20 L172 0 Q143 14 160 53 Q133 38 92 58 Q58 74 6 17Z';
  place(143,-4,beat*0.6);
  line('M0 1Q34 -12 58 7T120 1',edge,8);
  line('M0 1Q34 -12 58 7T120 1',fin,3);
  c.restore();
  path(wing,grad(-72,62,rim,fin,mark,edge,fin),edge,3.3);
  c.save();c.clip(new Path2D(wing));
  c.globalAlpha=0.57;
  c.drawImage(bodyTexture(9,form),0,-64,178,128);
  c.globalAlpha=1;
  const rng=seedRandom(929);
  for(let i=0;i<57;i++){
    const u=35+rng()*108,v=rng()*109-58;
    oval(u,v,1+rng()*3,1+rng()*2,rim);
    if(i%6===0)star(u,v,8,'#ffffff');
  }
  c.restore();
  line('M27 -20Q76 -55 132 -61 M38 31Q93 20 144 43',rim,2);
  for(const y of [-13,8]){
    oval(23,y,7,6,rim,edge,1.5);
    oval(21,y,4,4,edge);
    oval(20,y-2,1.7,1.7,'white');
  }
}

export function drawFish(id,x,y,scale,angle=0,beat=0,form=0) {
  const [,,,normal,accent,w,h]=patterns[id];
  const fin=[normal,'#ffbb19','#47dce1'][form];
  const mark=[accent,'#a74405','#713ca9'][form];
  const edge='#182739';
  const koi=id===2, cat=id===4, crown=id===5;
  const rays = form===2?'#ff95cd':form===1?'#fff29b':koi || crown ? '#ffbd58' : '#ffe1a6';
  place(x,y,angle,scale*w,scale*h);
  if(id===9) {
    starRay(fin,mark,beat,form);
    c.restore();
    return;
  }
  const outline = cat ?
    'M1 0 Q5 -19 45 -29 C114 -41 140 -12 184 -16 L191 7 Q124 8 93 31 Q35 49 9 19Z' :
    'M0 -2 Q12 -26 48 -36 C117 -65 144 -15 187 -21 L192 5 C155 3 129 37 82 41 Q27 47 5 16 L13 9Z';
  const fan = grad(-60,5,rays,fin,mark,'#442939');
  if (id===0 || id===3 || crown || id===8) {
    path('M43 -30 L56 -56 60 -43 76 -68 78 -49 94 -67 98 -45 114 -61 114 -37 134 -49 132 -28 150 -38 150 -18Z',fan,edge,3);
    line('M56 -52L66 -32 M76 -62L85 -35 M94 -61L97 -34 M114 -55L111 -33 M132 -43L125 -25',rays,2);
  } else if(id===10) {
    path('M83 -29Q147 -57 183 -34L181 -8Z M91 29Q153 55 186 18L179 -3Z',fan,edge,3);
  } else if(id===11) {
    path('M-22 -6Q8 -30 43 -25L14 8Z M115 -22L153 -59L160 -18Z',fan,edge,3);
  } else {
    path('M62 -33 Q85 -62 117 -61 Q102 -46 144 -24Z',fan,edge,3);
    line('M74 -38L104 -56 M89 -36L108 -49 M106 -31L112 -42',rays,2);
  }
  path('M110 23 Q114 52 158 51 Q140 36 156 12Z',fin,edge,3);
  line('M122 29L143 46 M134 22L148 42',rays,2);
  place(175,-8,beat);
  path(id===6?'M0 -14Q24 -62 86 -63Q52 -40 88 -19L52 0Q73 7 87 40Q29 68 0 13Z':
    id===11?'M0 -10L85 -70Q68 -30 43 -12L65 38L8 12Z':
    id===10?'M0 -14Q52 -60 62 -11Q70 30 46 37L0 11Z':
    koi ? 'M0 -12 C26 -18 32 -53 77 -57 Q55 -35 59 -14 Q58 1 36 6 Q59 14 72 43 Q40 30 31 34 Q13 36 0 11Z' :
    cat ? 'M0 -10 Q29 -28 57 -30 C78 -14 63 37 44 33 Q15 21 0 13Z' :
    'M0 -12 Q27 -24 55 -45 Q63 -22 48 4 Q54 10 63 41 Q27 33 0 11Z',
    grad(-45,39,rays,fin,mark,fin),edge,3.5);
  line('M8 -6 Q28 -12 51 -35 M9 -2 Q37 -8 47 -20 M8 6 Q28 6 48 20 M6 9 Q17 19 46 27',rays,2.1);
  for(let i=-7;i<=7;i++) {
    const off=i*4;
    line('M8 0Q24 '+(off*0.26)+' 47 '+off,i%2?'#61222196':'#ffecb296',0.92);
  }
  c.restore();
  path(outline,null,edge,4.4);
  c.save();
  c.clip(new Path2D(outline));
  c.drawImage(bodyTexture(id,form),0,-56,197,112);
  line('M28 -21 Q67 -46 105 -35','#fffad589',1.75);
  line('M30 20Q62 42 104 28','#fffce880',2.4);
  path('M15 9Q20 0 36 3Q56 4 47 24L30 30Z','#e6724247');
  c.restore();
  path('M54 -15 Q74 16 46 26 Q65 8 54 -15',mark,mark,1.6);
  path('M62 7 Q80 -2 111 24 Q81 46 66 24Z',grad(0,36,fin,mark,fin),edge,2.6);
  line('M69 11L98 22 M69 17L92 26 M68 21L82 27',rays,1.7);
  line('M3 0 Q12 10 28 5',edge,3.5);
  place(33,-9,0,1/w,1/h);
  oval(0,0,9,9,'#fff8c8',edge,1.8);
  ellipsoid(0,0,8.7,8.7,[246,174,47],0,0.1,37);
  oval(-1,0,5.6,6.5,edge);
  oval(-2.8,-3.5,2.1,2.1,'white');
  oval(1,2.5,1,1,'#5cf3f9');
  c.restore();
  if (koi || cat) {
    line(cat ? 'M12 7 Q-15 39 31 67 M15 5 Q-35 0 -20 -36 M6 2 Q-11 26 -37 24' :
      'M13 6 Q-8 24 11 36 M8 4 Q-9 4 -11 21',edge,3);
  }
  if (crown) {
    oval(153,-5,13,12,mark,'#fff9ad',3);
    star(153,-5,9,'#ffd949');
  }
  if(id===6) {
    oval(57,1,9,7,fin);oval(57,1,5,4,rays);
    path('M90 20Q93 67 121 57L149 64L125 24Z',fan,edge,2.5);
  }
  if(id===7) {
    oval(116,-9,13,14,mark);
    oval(120,-12,10,12,rays);
  }
  if(id===8) line('M14 -22L25 -16M39 -4L49 18',mark,6);
  if(id===10) {
    line('M4 5Q-31 15 -19 48 M1 -1Q-34 -11 -23 -33',edge,3);
    line('M4 5Q-31 15 -19 48 M1 -1Q-34 -11 -23 -33',rays,1.3);
  }
  if(id===11) for(let j=0;j<8;j++){
    place(56+j*15,-13+j*0.7);
    path('M-7 0L0 -10L10 0L0 5Z',rays,mark,1.6);
    c.restore();
  }
  c.restore();
}

// 仅供离线绘图。每格在鱼嘴两侧留出鱼须与长尾的空间，包含旧藏的全部外观。
export function paintSheet(use){
  const sheet=document.createElement('canvas');
  sheet.width=4320;
  sheet.height=3072;
  const ctx=sheet.getContext('2d');
  use(ctx);
  for(let i=0;i<36;i++){
    const x=i%6*720,y=Math.floor(i/6)*512;
    drawFish(Math.floor(i/3),x+100,y+256,2,0,0,i%3);
    for(const [a,b,w,h] of [[x,y,720,1],[x,y+511,720,1],[x,y,1,512],[x+719,y,1,512]]){
      if(ctx.getImageData(a,b,w,h).data.some(v=>v))throw Error('atlas overflow '+i);
    }
  }
  return sheet;
}
