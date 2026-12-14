import { c, use, seedRandom, grad, glow, line, oval, box, place, star } from './paint.js';
import { hills, scholarBoat } from './shanshui.js';
import { season, shoals, DAY } from './fishing.js';

const waterline = 350;
const waters = [
	['#e0dcad','#6bb9a6','#1a8d8b','#145e68','#143642'],
	['#d3ecd0','#71cabc','#339d9f','#0d6776','#173d4c'],
	['#ffcf91','#bc8482','#716693','#404782','#162f49']
];
const skiesCache = [],skyPaths=[];
let scroll=null;
export let painted=false;
export async function prepareScrolls() {
	const atlas=document.getElementById('landscapes');
	try {
		await Promise.all(Array.from(document.images,img=>img.decode()));
		scroll=atlas;
		painted=true;
	} catch(error) {
		console.warn('山水纹理读取失败，使用实时绘制的水墨图。',error.name);
	}
}
export function switchView() {
	if(!scroll)return;
	painted=!painted;
	skiesCache.length=skyPaths.length=0;
}

// 三段山水的天际线分别落在不同高度。以原画坐标标注山脊，日轮和星光由此遮挡。
const ridges=[
	[[0,0],[68,46],[124,9],[181,13],[230,67],[272,51],[295,14],[345,27],[373,7],[433,48],[467,65],[506,87],[533,124],[558,104],[592,147],[620,133],[660,171],[680,181],[699,165],[731,195],[752,176],[784,193],[804,171],[826,177],[858,134],[893,125],[922,150],[978,76],[1005,62],[1065,78],[1110,31],[1149,16],[1226,55],[1286,36],[1360,0],[1448,0]],
	[[0,0],[420,0],[455,29],[487,25],[550,54],[574,80],[620,88],[669,82],[719,94],[752,120],[797,126],[827,107],[876,92],[931,106],[958,65],[1034,30],[1075,63],[1122,49],[1200,0],[1448,0]],
	[[0,62],[59,43],[100,63],[182,21],[216,11],[254,35],[350,0],[395,20],[437,60],[500,43],[545,84],[587,80],[620,121],[658,116],[683,104],[739,138],[772,121],[808,138],[837,140],[892,119],[933,103],[978,77],[1015,46],[1064,52],[1112,32],[1178,7],[1246,52],[1280,38],[1312,58],[1346,39],[1448,47]]
];
function drawScroll(area,index,skyline) {
	const top=[0,362,723][area],h=[337,336,333][area];
	c.drawImage(scroll,0,top,1448,h,0,0,1280,350);
	const ridge=ridges[area];
	for(let x=0,i=1;x<1280;x++){
		const u=x*1448/1280;
		while(ridge[i][0]<u)i++;
		const [a,b]=ridge[i-1],[d,e]=ridge[i];
		skyline[x]=(b+(e-b)*(u-a)/(d-a))*350/h;
	}
	const light=[
		['#ffc17f','#ffe5b2','#ffecc5','#bad6df'],
		['#7bcdff','#c7eeff','#fffefe','#e0f4ff'],
		['#624688','#f2735c','#ffb54f','#7766a4']
	][index];
	c.save();
	c.globalCompositeOperation='multiply';
	c.globalAlpha=[0.69,0.53,0.86][index];
	box(0,0,1280,350,0,grad(0,360,...light));
	c.restore();
	if(index!==1){
		const x=index===0?701:595,y=area===0?157:99;
		const dawn=glow(x,y,387,index===0?'#ffcd775c':'#ff764db5','#ffc45f00');
		box(0,0,1280,350,0,dawn);
		if(index===2)box(0,0,1280,350,0,grad(0,350,'#451e6644','#ff512800','#221c5d52'));
	}
	if(area===0) {
		place(544,347,0,0.68);
		scholarBoat(0,0);
		c.restore();
	}
}

export function backdrop(index,area=0) {
	const slot=area*3+index;
	if (skiesCache[slot]) return skiesCache[slot];
	const main = c;
	const paper = document.createElement('canvas');
	paper.width=1280;
	paper.height=800;
	use(paper.getContext('2d'));
	const rng=seedRandom(5003);
	const sx = painted?[701,658,594][index]:[844,741,636][index];
	const skyline=new Uint16Array(1280).fill(350);
	if(painted)drawScroll(area,index,skyline);
	else hills(area,index,skyline);
	const mask=new Path2D('M0 0H1280');
	for(let x=1279;x>=0;x-=2)mask.lineTo(x,skyline[x]);
	mask.closePath();
	skyPaths[area]=mask;
	const colors=area===0||index===2?waters[index]:area===1?
		['#d8dca7','#62bd89','#148077','#134d4d','#102b35']:
		['#d7fbff','#82e9f5','#27a9d0','#19558d','#142753'];
	box(0,waterline,1280,450,0,grad(350,800,...colors));
	c.save();
	c.translate(0,700);
	c.scale(1,-1);
	c.globalAlpha=0.43;
	for (let y=0;y<307;y+=2) {
		const drift = (rng()-0.5)*(5+y*0.34);
		c.drawImage(paper,0,348-y,1280,2,drift,348-y,1280,2);
		c.globalAlpha = (painted?0.87:0.72)*(1-y/307)**1.8;
	}
	c.restore();
	// 将太阳的倒影分散成横向的粼光，靠近岸边的亮斑更宽更稀。
	for (let i=0;i<360;i++) {
		const k=i/360, spread=69+k*127;
		const shift=(rng()-0.5)*(10+103*k);
		const x=sx+shift, y=350+i;
		const gold = c.createLinearGradient(x-spread,y,x+spread,y);
		gold.addColorStop(0,'#ffbc5600');
		gold.addColorStop(0.5,'#fff49e');
		gold.addColorStop(1,'#ffbc5600');
		c.globalAlpha=(0.7+0.3*rng())*(1-k)**1.4;
		c.fillStyle=gold;
		c.fillRect(x-spread,y,spread*2,1);
	}
	c.globalAlpha=1;
	for(const [x,y] of [[84,356],[1242,367]]) {
		oval(x,y,292,76,glow(x,y,265,'#113e5599','#0b365000'));
	}
	for (let i=0;i<2650;i++) {
		const k = rng()**1.55, y=353+k*450;
		const x = rng()*1280;
		const highlight = Math.abs(x-sx) < (44+k*118)*rng();
		const color = highlight ? '#fff8bf' : ['#06435b','#d2fff7','#277387','#e7ffe5'][i%4];
		c.globalAlpha = highlight ? rng()*0.8+0.2 : 0.05+rng()*0.26;
		oval(x,y,(2+rng()*28)*(0.6+k),rng()*(0.7+k*1.9)+0.25,color);
	}
	c.globalAlpha = 1;
	use(main);
	skiesCache[slot]=paper;
	return paper;
}

export const sunX=p=>752-195*p;
export function lake(s) {
	const p=s.elapsed/DAY,t=s.time;
	// 晨、昼、暮三张底图只存地貌与水色，太阳独立沿弧线移动，由山脊裁掉沉入山后的部分。
	const index=p<0.50?0:1;
	const blend=Math.max(0,Math.min(1,index===0?(p-0.09)/0.35:(p-0.56)/0.32));
	const shade=Math.max(0,(p-0.83)/0.17);
	c.drawImage(backdrop(index,s.area),0,0);
	if(blend>0) {
		const next=backdrop(index+1,s.area);
		c.globalAlpha=blend*blend*(3-2*blend);
		c.drawImage(next,0,0);
		c.globalAlpha=1;
	}
	const sx=s.inside?sunX(p):painted?708-p*123:831-p*204;
	const rise=s.area===0?178:119;
	const sy=s.inside?rise-(rise-80)*Math.sin(p*Math.PI)+p**9*75:
		painted?rise-(rise-54)*Math.sin(p*Math.PI)+p**6*83:225-142*Math.sin(p*Math.PI)+p**6*96;
	const radius=painted?(s.area===0?36:28)+4*Math.cos(2*p*Math.PI):43+6*Math.cos(2*p*Math.PI);
	c.save();c.clip(skyPaths[s.area]);
	oval(sx,sy,165,165,glow(sx,sy,165,'#fff5b2cd','#ffd69000'));
	oval(sx,sy,radius,radius,grad(sy-radius,sy+radius,p>0.7?'#ff7239':p<0.3?'#ff9239':'#fff8d9','#ffefb3'));
	c.restore();
	if(painted) {
		// 数层河雾绕过山腰，速度和明暗独立于水面与日晷。
		for(let i=0;i<8;i++){
			const x=((i*337+4*t*(1+i%3))%1860)-290;
			const y=213+Math.sin(i*7+t*0.19)*59+i*8;
			place(x,y,0,1,0.106);
			oval(0,0,285,285,glow(0,0,285,'#fffeef4c','#fff8ee00'));
			c.restore();
		}
	}
	if(shade>0) {
		c.globalAlpha=shade*0.5;box(0,0,1280,800,0,'#141844');
		c.globalAlpha=shade;
		c.save();c.clip(skyPaths[s.area]);
		const stars=seedRandom(290);
		for(let i=0;i<90;i++)star(1280*stars(),stars()*236,0.9+stars()*2.3,'#fff4cd');
		c.restore();
		c.globalAlpha=1;
	}
	const rng=seedRandom(31);
	for (let i=0;i<220;i++) {
		const k=rng(), x=sx+(rng()-rng())*(74+160*k);
		const a=0.5+0.5*Math.sin(t*(1.9+rng()*2)+i);
		const y=352+k*k*312;
		c.globalAlpha=a*(1-shade*0.9);
		oval(x+4*Math.sin(i+t),y,2+rng()*27*a,0.5+1.6*a,'#fffac5');
		if (i%13===0) star(x,y,2+8*a,'#fffed8');
	}
	c.globalAlpha=1;
	if(s.area===1) {
		for(let i=0;i<37;i++) {
			const x=(i*317+t*5)%1280,y=282+Math.sin(i*83+t)*43;
			c.globalAlpha=(0.55+0.45*Math.sin(i+t*2.1))*(0.4+shade*0.6);
			oval(x,y,14,14,glow(x,y,14,'#fffc74','#dcff3000'));
			oval(x,y,2,2,'#fffba4');
		}
		c.globalAlpha=1;
	}
	for (let i=0;i<9;i++) {
		const wing=Math.sin(t*4+i)*4;
		place(930-i*27-(t*7)%1600+Math.floor(((t*7)%1600+i*27+392)/1600)*1600,135+29*Math.sin(i*0.65)+i*4,0,0.6+rng()*0.66);
		line('M-9 '+wing+' Q-4 -4 0 2 Q4 -4 9 '+wing,'#254554',2);
		c.restore();
	}
	if(s.inside)return;
	for (const p of shoals) {
		for (let i=0;i<3;i++) {
			const a = (t*0.43+i/3)%1;
			c.globalAlpha = (1-a)*0.86;
			oval(p.x,p.y,17+a*72,5+a*14,null,'#c8fff1',2);
			oval(p.x+22*Math.cos(i*6+t*0.7+i),p.y-i*5+Math.sin(t*2+i)*3,3,2,'#ffffff');
		}
		c.globalAlpha=1;
	}
	for (const wave of s.waves) {
		const a = (t-wave.born)/1.6;
		c.globalAlpha=1-a;
		const r = (12+95*Math.sqrt(a))*wave.force;
		oval(wave.x,wave.y,r,r*0.22,null,'#d3fff6',2);
		oval(wave.x,wave.y,r*0.77,r*0.15,null,'#6aefe8',3);
		c.globalAlpha=1;
	}
}
