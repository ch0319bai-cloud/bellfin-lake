import { c, grad, glow, path, line, oval, place, box, seedRandom } from '../game/src/paint.js';

// 峰形和山石的皴纹取自同一组连续噪声。横向频率较高，纵向按山势错开。
const rnd=seedRandom(8391);
const paper=Float32Array.from({length:65536},()=>rnd()-0.5);
function grain(x,y) {
  const i=Math.floor(x),j=Math.floor(y), f=x-i,g=y-j;
  const k=(i+j*256)&65535;
  return (paper[k]*(1-f)+paper[(k+1)&65535]*f)*(1-g)+
    (paper[(k+256)&65535]*(1-f)+paper[(k+257)&65535]*f)*g;
}
function crag(x,y) {
  return grain(x,y)+0.53*grain(2.3*x,2.5*y)+0.28*grain(5*x,5*y)+0.22*grain(11*x,9*y)+0.095*grain(24*x,17*y);
}

function wash(x,y,w,h,rgba) {
  place(x,y,0,1,h/w);
  oval(0,0,w,w,glow(0,0,w,rgba,'#fff8db00'));
  c.restore();
}
function pine(x,y,h,color,rng) {
  place(x,y,0,h/50);
  const lean=(rng()-0.5)*14;
  line('M0 0Q-4 -32 '+lean+' -47',color,2.8);
  for(let i=0;i<6;i++) {
    const a=(i%2?1:-1)*(rng()*12+3);
    const b=-17-i*5.7;
    const px=lean*i/6+a;
    line('M'+(lean*i/6)+' '+(b+6)+'L'+px+' '+b,color,1.8);
    for(let j=0;j<4;j++) oval(px+rng()*13-7,b-rng()*5,4+rng()*6,1.4+rng()*3,color);
  }
  c.restore();
}
function mountains(level,rng,dusk,skyline) {
  const peaks=[
    [[14,185,142],[215,230,100],[296,173,55],[413,217,56],[541,158,78],[638,127,63],[722,90,36],[804,68,45],[922,191,70],[1006,238,80],[1115,148,78],[1241,216,127]],
    [[25,259,112],[123,210,52],[201,147,79],[381,182,49],[450,268,48],[502,201,49],[548,145,46],[611,73,54],[859,86,31],[902,128,41],[962,175,46],[1090,101,70],[1196,245,60],[1254,197,64]],
    [[0,168,123],[134,126,63],[247,86,42],[332,111,43],[419,57,54],[535,38,49],[910,54,63],[1008,80,65],[1188,172,79],[1280,241,64]]
  ][level];
  const upper=new Float32Array(1280);
  for(let x=0;x<1280;x++) {
    let h=0;
    for(const [cx,r,w] of peaks) {
      const a=Math.abs((x-cx)/w);
      const f=r/(1+a**(level===1?3.38:2.55));
      h=Math.max(h,f)+Math.min(h,f)*0.13;
    }
    h=Math.max(0,h+crag(x/44,level*24.7)*Math.min(h*0.3,39));
    upper[x]=Math.max(54,Math.floor(347-h));
    skyline[x]=Math.min(skyline[x],upper[x]);
  }
  const palette=dusk?[[151,119,143],[96,80,111],[47,55,83]]:[[116,156,150],[50,102,109],[16,62,69]];
  const color=palette[level];
  const pixels=c.getImageData(0,0,1280,350);
  const data=pixels.data;
  for(let x=0;x<1280;x++) {
    const top=upper[x];
    const sunSide=x<775?1:-1;
    const slope=(upper[Math.min(1279,x+9)]-upper[Math.max(0,x-9)])/27*sunSide;
    for(let y=top;y<350;y++) {
      const k=(y*1280+x)*4;
      const fall=(y-top)/(350-top);
      const curve=crag(x/77,y/102+level)*34;
      const v=crag((x+curve+0.12*y)/29,y/78);
      const light=Math.min(1,Math.max(0,0.19+slope*0.23+v*0.89+grain(x/2,y/14)*0.24));
      const mist=Math.max(0,Math.min(1,fall*fall+0.12*grain(x/47,y/9)));
      const ink=(0.76-0.42*mist+0.17*level)*(1-0.38*light);
      const rough=(rng()-0.5)*14+v*30;
      for(let j=0;j<3;j++) {
        const pigment=color[j]+light*[96,77,47][j]+rough;
        data[k+j]=data[k+j]*(1-ink)+pigment*ink;
      }
    }
  }
  c.putImageData(pixels,0,0);
  for(let i=0;i<2000;i++) {
    const x=Math.floor(rng()*1280), y=upper[x]+rng()**2*60;
    if(y>337) continue;
    const washColor=dusk?'#22213c4d':'#103c3e52';
    oval(x,y,0.4+rng()*2,0.4+rng(),washColor);
    if(i%11===0&&level>0) pine(x,upper[x]+3,2+rng()*(level===1?7:15),dusk?'#34324aa3':'#103d42b0',rng);
  }
  for(let i=0;i<24;i++) {
    wash(rng()*1280,231+level*26+rng()*60,106+rng()*200,6+rng()*21,dusk?'#ffcca254':'#fdf4d97c');
  }
}
function pagoda(x,y,size,stories) {
  place(x,y,0,size);
  for(let i=0;i<stories;i++) {
    const w=38-i*4;
    const h=-i*26;
    place(0,h,0,w/38,1);
    box(-28,-26,56,26,1,grad(-26,1,'#2a2022','#ad4828','#703621'));
    for(let j=-2;j<3;j++) {
      box(j*10-3.7,-18,7.4,14,0,grad(-18,-4,'#9a532e','#ffdc88'));
      line('M'+(j*10)+' -18v14','#682b22',1.3);
    }
    line('M-33 -2H33 M-33 -8H33','#492a23',2.2);
    for(let k=-32;k<=32;k+=5.3) line('M'+k+' -10v8','#73301c',1.8);
    path('M-53 -35Q-34 -22 -9 -42H10Q36 -22 53 -35Q46 -21 27 -21H-27Q-47 -21 -53 -35Z',
      grad(-39,-21,'#183237','#436363','#132d31'),'#14252b',1.7);
    line('M-53 -35Q-34 -22 -9 -42H10Q36 -22 53 -35','#d6a954',1.4);
    for(const j of [-43,43]) {
      line('M'+j+' -25v8','#412021',1);
      oval(j,-16,3,4,'#dd3e16');
      oval(j,-17,1.5,2,'#ffad4c');
    }
    c.restore();
  }
  const top=-stories*26-15;
  line('M0 '+top+'v-26','#263535',2);
  for(let i=0;i<4;i++) oval(0,top-5*i,6-i,2,'#34312a');
  oval(0,top-24,2.5,4,'#b58b3d');
  c.restore();
}

export function scholarBoat(x,y) {
  place(x,y);
  line('M0 0V-73 M-26 -49L17 -69 M-23 -6L23 -7','#47322c',1.7);
  path('M-22 -49L16 -68Q10 -41 22 -9L-22 -7Q-29 -34 -22 -49Z',grad(-70,-5,'#8b3421','#ce6533','#9a3323'));
  for(let i=0;i<6;i++) line('M-23 '+(-46+i*7.3)+'l41 '+(-18+3*i),'#542920',1.3);
  path('M-50 -9Q-25 -1 43 -6L54 -12Q45 3 28 4H-29Z','#212c2a');
  line('M-33 -2L37 -3','#b6753c',1.8);
  c.restore();
}

export function inkLandscape(index,rng,skyline) {
  const dusk=index===2, sx=[791,730,699][index], sy=[164,127,199][index];
  const sky=[
    ['#83b7b7','#f2e3bc','#ffdfab','#fdf8df'],
    ['#6eaaac','#e4e4c9','#fff4cf','#fff3d6'],
    ['#625378','#e79480','#ffc67e','#ffdfa9']
  ][index];
  box(0,0,1280,350,0,grad(0,350,...sky));
  for(let i=0;i<48;i++) wash(rng()*1280,rng()*260,68+rng()*218,6+rng()*48,'#fff5d548');
  wash(sx,sy,285,285,'#fff0ae');
  for(let i=0;i<3;i++) mountains(i,rng,dusk,skyline);
  // 细瀑先入云再落水，白练分成多股。
  for(let j=0;j<23;j++) {
    place(462+rng()*11,148+rng()*8,0,1,0.73+rng()*0.32);
    line('M0 0Q-12 20 -6 55T-11 152',j%3?'#eaf4df9a':'#fff8e65e',rng()*1.9);
    c.restore();
  }
  wash(457,294,87,38,'#fffff6a1');
  wash(sx,308,270,94,dusk?'#ffd38cbb':'#fff6cbeb');
  for(let i=0;i<135;i++) {
    const x=921+rng()*398;
    const h=12+(x-911)*0.12+rng()*62;
    pine(x,353,h,dusk?'#252839':'#133c37',rng);
  }
  path('M852 350Q928 346 998 315L1121 304L1280 287V350Z','#213c39');
  pagoda(1102,314,0.96,5);
  pagoda(1008,328,0.77,1);
  pagoda(954,337,0.6,1);
  for(let i=0;i<63;i++) {
    const x=891+rng()*407, h=(x-890)*0.11;
    pine(x,352,13+0.7*h+rng()*23,i%3?'#153831':'#783d23',rng);
    oval(x,349-rng()*h,3+rng()*15,1+rng()*5,i%4?'#30534a':'#a0662a');
  }
  for(let i=0;i<11;i++) pine(1206+rng()*100,324,94+rng()*86,'#0f3331',rng);
  scholarBoat(620,347);
  for(let i=0;i<85000;i++) {
    c.fillStyle=i%2?'#301e0a0c':'#fffefa13';
    c.fillRect(rng()*1280,rng()*350,0.6+rng()*1.6,1);
  }
}

// 九曲溪的丹霞绝壁取平顶和纵向节理，雪岭用错落的斜脊与雪线。
export function highlands(area,index,rng,skyline) {
  const snow=area===2,dusk=index===2;
  const skies=snow?[
    ['#445a9f','#ffa28a','#ffe3bd'],['#187ecd','#9ddcfa','#f6fcff'],['#261e60','#986598','#ffa27b']
  ]:[
    ['#568783','#ffce81','#fff4ba'],['#50a9aa','#beefcd','#fff9cc'],['#472e67','#f07b67','#ffcd75']
  ];
  box(0,0,1280,350,0,grad(0,350,...skies[index]));
  for(let i=0;i<42;i++)wash(rng()*1280,rng()*238,140+rng()*239,3+rng()*17,'#fff6de6e');
  const peaks=snow?
    [[0,92],[178,68],[264,132],[407,45],[497,132],[559,86],[680,180],[817,238],[925,107],[1017,50],[1115,127],[1195,95],[1280,158]]:
    [[0,54],[200,66],[289,187],[371,98],[508,139],[535,263],[765,303],[892,206],[982,98],[1160,48],[1280,110]];
  for(let l=0;l<3;l++) {
    const edge=[];
    const pixels=c.getImageData(0,0,1280,350),data=pixels.data;
    for(let x=0;x<1280;x++){
      const p=x+(l-1)*90;
      let h=350;
      for(const [cx,y] of peaks) {
        const dist=Math.abs(cx-p);
        h=Math.min(h,y+(snow?dist*1.12:Math.pow(dist/50,4)*14));
      }
      const ridge=Math.floor(Math.max(30,Math.min(348,h+(l===0?12:l===1?68:160)
        +crag(x/47,l*6.1)*(snow?52:23))));
      edge.push(ridge);
      skyline[x]=Math.min(ridge,skyline[x]);
      for(let y=ridge;y<350;y++){
        const k=(y*1280+x)*4;
        const s=(y-ridge)/230;
        const n=crag((x-y*0.23)/35,y/125);
        const f=grain(x/4,y/28);
        const face=crag((x+y*0.68)/72,y/118)+f*0.22;
        const shaded=face>0.06;
        const frost=snow&&l===0&&y<(190+64*n-85*face);
        let color;
        if(frost)color=shaded?[131,169,215]:index===1?[250,255,255]:[255,215,185];
        else if(snow)color=[[73,100,151],[40,74,122],[16,61,85]][l];
        else if(y<ridge+11+n*32||l===2)color=l===2?[16,62,49]:[39,88,58];
        else color=shaded?[121,65,47]:[205,123,71];
        const v=(rng()-0.5)*13+n*58+f*26+(snow?(shaded?0:18):Math.sin(y*0.2+n)*5);
        const fog=Math.min(0.78,0.1+(2-l)*0.11+Math.max(0,s)*0.31);
        for(let j=0;j<3;j++){
          const shade=(color[j]+v)*(dusk?[0.86,0.65,0.84][j]:1);
          data[k+j]=shade*(1-fog)+data[k+j]*fog;
        }
      }
    }
    c.putImageData(pixels,0,0);
    if(!snow||l>0) for(let i=0;i<310;i++){
      const x=Math.floor(rng()*1280),y=edge[x]+5;
      if(y<347)pine(x,y,6+rng()*(l+1)*6,snow?'#153c53ab':'#134631af',rng);
    }
    wash(625,279+l*25,725,44,snow?'#ecf9ffcf':'#ffeabeb0');
  }
  if(snow){
    for(let i=0;i<138;i++){
      const x=rng()*1280,h=rng()*51*(Math.abs(x-640)/650)**1.5;
      pine(x,350,h+5,'#153950',rng);
      if(h>10)pine(x,342,h-1,'#deedfaa6',rng);
    }
    // 乳白钙华台阶，积水由浅碧渐入深蓝。
    for(let i=0;i<6;i++){
      const x=i%2?1210:17,y=332+i*4;
      oval(x,y,240+rng()*122,6.5,'#7fb9c9','#e6f9ff',3);
    }
    return;
  }
  // 远岸的廊桥，桥拱倒映成圆。
  place(955,351);
  path('M-192 0 Q-20 -144 192 0L119 0Q0 -92 -119 0Z','#684336','#322d32',4);
  line('M-191 -7Q-20 -151 192 -7','#ebb873',5);
  for(let j=-8;j<=8;j++){
    const y=-78+j*j*1.04;
    box(j*21,y-9,4,20,1,'#481f1d');
    if(j%3===0)oval(j*21,y+11,5,8,'#ff6130','#ffb53f',1);
  }
  line('M-178 -15Q-15 -163 178 -15','#862d1a',4);
  c.restore();
  for(const base of [30,1260]){
    for(let j=0;j<110;j++){
      const x=base+rng()*240-120;
      pine(x,353,18+rng()*65,'#123c39',rng);
    }
  }
  for(let k=0;k<6;k++)line('M556 '+(341+k*1.5)+'q76 6 139 -3',k%2?'#4b4027':'#e4aa4a',2);
  path('M595 342Q595 297 635 315Q650 321 651 342Z','#d09746','#4f321f',2);
  line('M575 343L571 305 M572 323L590 313 M608 290L574 355','#162c2d',3);
  path('M558 307L571 300L583 307Z','#e5b448','#31291b');
}
