import { c, grad, path, line, oval, box, place, star, seedRandom } from './paint.js';
import { giantPanda, graspRod } from './panda.js';
import { seatedAngler, limb } from './portraits.js';
import { stance } from './motion.js';
import { painted } from './lake.js';

const ink='#261f30';
function timberPost(x,y,h) {
	place(x,y);
	oval(0,h,33,7,'#1537459c');
	box(-16,0,32,h,7,'#61353a',ink,3);
	box(-12,0,9,h-6,3,'#ae5335');
	line('M4 8L2 71 M9 4L8 42 M-6 31L-7 64','#39253a',2);
	oval(0,0,16,6,'#ffbd66',ink,3);
	oval(0,0,9,3,null,'#a05536',1.5);
	for (let i=0;i<3;i++) {
		const y=20+i*6;
		line('M-16 '+y+'q20 5 32 0',ink,8);
		line('M-16 '+y+'q20 5 32 0','#e59f53',4);
	}
	c.restore();
}

function pier() {
	const rng = seedRandom(93);
	path('M0 500L310 534 365 612 308 646 208 706 0 715Z','#0e2d49a0');
	for (let i=0;i<19;i++) oval(65+rng()*251,609+rng()*86,7+rng()*55,rng()*2,'#14365180');
	timberPost(303,476,128);
	path('M-10 512H308L361 576 361 599 -10 599Z','#723b32',ink,4);
	path('M0 590H361V599H0Z','#45273b');
	line('M83 592L157 646 M169 592L256 647 M328 591L273 646',ink,20);
	line('M83 592L157 646 M169 592L256 647 M328 591L273 646','#874336',12);
	for (let i=0;i<8;i++) {
		place(314-i*48,506,0,1,1);
		path('M-47 0H0L47 69H-12Z',grad(0,71,'#8b5737','#db9650','#a3673b'),ink,2.4);
		line('M-44 2H0L44 67H-10','#ffcf7e',2);
		for (let j=0;j<30;j++) {
			const edge=-46+rng()*44;
			place(edge,1,0.02*rng());
			line('M0 0Q11 23 '+((35+(46+edge)*0.24)*0.5)+' 34T'+(35+(46+edge)*0.24)+' 67',j%2?'#542a1e48':'#ffcc8844',0.6+rng());
			c.restore();
		}
		oval(13,61,4,2.6,'#61353a');
		c.restore();
	}
	oval(214,541,99,12,'#692c347a');
	timberPost(310,551,116);
	timberPost(78,552,155);
	// 提篮和小钩扣
	place(35,467,-0.07);
	line('M5 20Q25 -44 51 18',ink,8);
	line('M5 20Q25 -44 51 18','#be8950',4);
	box(-3,13,63,49,8,'#b86635',ink,4);
	for(let i=0;i<5;i++) line('M0 '+(25+i*7)+'h56','#ef9a47',3);
	for(let i=0;i<6;i++) line('M'+(5+i*9)+' 25v32','#713c30',2);
	box(-7,10,70,14,5,'#f8c374',ink,3);
	box(20,18,13,16,3,'#493242',ink,2);
	oval(26,27,3,3,'#ffb444');
	c.restore();
}


function lakeside(t,area) {
	const bank=document.getElementById('bank'),flora=document.getElementById('flora');
	// 从岸石取样倒影，随水深逐渐变淡，细浪沿岸扩散。
	c.save();
	for(let i=0;i<74;i+=2){
		c.globalAlpha=0.46*(1-i/74);
		const x=4*Math.sin(t*2+i*1.7)+Math.sin(t*3+i*0.7)*i*0.22;
		c.drawImage(bank,0,800-i*6,1774,8,x-9,607+i,427,2);
	}
	for(let j=0;j<8;j++){
		const a=(t*0.3+j/8)%1;
		c.globalAlpha=(1-a)*0.58;
		oval(230,600,165+45*a,15+22*a,null,'#c7fff9',1.5);
	}
	c.globalAlpha=1;c.imageSmoothingQuality='high';
	c.drawImage(bank,-9,416,427,214);
	const top=[60,418,985][area],h=[346,524,440][area];
	for(const [x,y,w] of [[1210,559,area===1?198:181],[1277,491,102],[311,652,132]]){
		const b=y+Math.sin(t+x)*2,a=h*w/1102;
		oval(x,b,w*0.47,8,'#0933447c');
		oval(x,b,w*0.57,10+Math.cos(t+x)*2,null,'#f4fff796',1);
		place(x,b,0);
		c.scale(1,-0.47);c.globalAlpha=0.25;
		c.drawImage(flora,0,top,1102,h,-w/2,-a,w,a);
		c.restore();
		c.drawImage(flora,0,top,1102,h,x-w/2,b-a+5,w,a);
	}
	c.restore();
}

export function fisher(s) {
	const pose=stance(s,painted);
	const {x:px,y:py,cx:ctrl,cy:bend,tx,ty,angle,dx,dy,turn,lean,hop}=pose;
	const shoulder=161+lean*119, y=415-hop*21;
	if(painted) {
		lakeside(s.time,s.area);
		limb(shoulder+39,y-9,px+6+9*dx,py+9*dy,true);
		seatedAngler(pose);
	} else {
		pier();
		giantPanda(s.time,pose);
		graspRod(shoulder+44,y+20,px+12*dx,py+12*dy);
	}
	const rod = 'M'+px+' '+py+' Q'+ctrl+' '+bend+' '+tx+' '+ty;
	line(rod,ink,painted?5.4:8);
	line(rod,['#cc8f3f','#639c78','#ffca46'][s.rod],painted?3.8:5.3);
	line(rod,'#fff1a494',1.6);
	for(let i=1;i<=5;i++) {
		const u=i/5, v=1-u;
		const x=v*v*px+2*u*v*ctrl+u*u*tx, y=v*v*py+2*u*v*bend+u*u*ty;
		oval(x,y,3.8,3.8,ink);
		oval(x,y,1.9,1.9,'#ffe190');
	}
	place(px,py,angle);
	box(-51,-7,103,14,5,grad(-7,7,'#442516','#cc8140','#692f14','#36221d'),ink,1.5);
	box(-51,-7,9,14,3,'#fabb48',ink,2);
	box(31,-7,14,14,3,'#ffc249',ink,2);
	c.restore();
	const rx=px-21*dx-18*dy,ry=py-21*dy+18*dx;
	const u=rx+16*Math.cos(turn),v=ry+16*Math.sin(turn);
	oval(rx,ry,17,17,grad(ry-16,ry+16,'#ead9b4','#3c5755','#12302f'),ink,2);
	oval(rx,ry,11,11,grad(ry-10,ry+10,'#88591d','#fff3ac','#b16833'),ink,1.5);
	line('M'+rx+' '+ry+'L'+u+' '+v,ink,5);
	if(painted)limb(shoulder,y,u-6,v,false);
	else graspRod(shoulder,y+31,u,v);
	oval(u+3,v,5,5,'#d99643',ink,2);
	return {x:tx,y:ty};
}

export function shoreline(t,area) {
	const rng=seedRandom(89);
	if(area===2) {
		for(let j=0;!painted&&j<16;j++){
			const x=j%2?1210+rng()*90:rng()*299,y=j%2?482+rng()*184:620+rng()*134;
			place(x,y+Math.sin(t+j)*1.5,0,0.29+rng()*0.84);
			path('M-94 1L-38 -21L54 -14L95 4L92 24L-29 32L-84 24Z','#67b0d5','#e9fdff',2.3);
			path('M-94 1L-38 -21L54 -14L95 4L-14 16Z','#f9ffff');
			line('M-79 8L-24 19L80 10','#bbf8ff',3);
			c.restore();
		}
		for(let i=0;i<186;i++){
			const x=(rng()*1280+59*Math.sin(t*0.48+i)+1280)%1280;
			const y=(rng()*800+t*(16+rng()*57))%800;
			const r=0.6+rng()*2.6;
			oval(x,y,r,r,'#ffffffbf');
		}
		return;
	}
	if(area===1) {
		for(let j=0;j<7;j++){
			const side=j<4;
			place(side?j*46:1280-(j-4)*47,-40,(side?-1:1)*(0.3+rng()*0.44),0.8+rng()*0.65);
			for(let i=0;i<5;i++){
				const y=i*52;
				box(-5,y,12,50,4,'#194d41','#10342c',1.4);
				line('M3 '+(y+5)+'v40','#549047',2);
				for(let k=0;k<6;k++){
					place(0,y,(k-3)*0.71+0.12*Math.sin(t*1.7+i),0.5+rng());
					path('M0 0Q-10 35 -26 64Q-32 27 0 0Z',k%2?'#145446':'#377743');
					c.restore();
				}
			}
			c.restore();
		}
		return;
	}
	// 近景枫树的枝干与亮面叶簇
	path('M0 360Q44 244 20 205Q59 114 202 116L215 113Q114 94 75 117Q109 42 230 17L216 0H0Z','#352438');
	path('M0 252Q19 191 65 131L23 162 54 77 0 127Z','#804337');
	line('M17 137Q34 123 90 122T176 163 M112 58Q186 91 282 50','#42263a',7);
	for(let i=0;i<168;i++) {
		const x=rng()*353, y=(rng()**0.8)*(208-0.62*x);
		place(x,y,rng()-0.5,0.6+rng()*0.72);
		const hue=['#712416','#973222','#c33c1a','#e0671b','#fdb134'][Math.floor(rng()*5)];
		for (let j=0;j<4;j++) {
			c.rotate(1.2);
			path('M0 0L7 -9 11 -8 15 -17 17 -13 28 -17 21 -7 24 -5 15 -5 17 -1Z',hue);
		}
		c.restore();
	}
	for (let i=0;i<15;i++) {
		const y=(rng()*670+t*(14+rng()*10))%670;
		const x=rng()*258+Math.sin(t+i)*33+y*0.23;
		if (y>246 && y<474 && x<305) continue;
		place(x,y,t+i,0.7+0.4*Math.sin(t*2+i),0.65);
		path('M-10 0L-3 -3 1 -7 2 -3 10 -3 5 2 6 6 0 4 -3 7Z',i%2?'#ffb827':'#ed6721');
		c.restore();
	}
	if(painted)return;
	for(let i=0;i<31;i++) {
		let x = i<13 ? 1240-rng()*215 : rng()*348;
		const y= i<13 ? 467+(1275-x)*0.5+rng()*47 : 607+rng()*141;
		place(x,y+Math.sin(t*1.4+i)*1.7,0.13*Math.sin(i),0.5+rng()*0.74);
		oval(0,4,34,11,'#112d4588');
		path('M0 0L16 -8C-23 -18 -49 7 -15 10C17 17 48 1 22 -7Z',i%2?'#4e9a5b':'#75bd61','#1b5962',2);
		line('M-28 1Q-18 -11 11 -9','#c2dc6b',2);
		if(i%5===0) {
			path('M0 1Q-15 -2 -18 -13L-7 -10 0 -22 6 -11 19 -14Q13 -1 0 1Z','#fff7e5','#ef9c94',1.6);
			oval(0,-5,6,3,'#ffb225');
		}
		c.restore();
	}
	for (let j=0;j<2;j++) {
		place(j?1280:0,805,0,j?-1:1,1);
		for(let i=0;i<65;i++) {
			const x=rng()*230;
			place(x,0,rng()*0.94-0.62,0.4+rng()*0.92,(1-x/311)*(0.33+rng()*0.97));
			path('M0 0Q-5 -98 39 -193Q14 -105 17 0Z',['#103d46','#0d3444','#1a6256','#257564'][i%4]);
			if(i%10===0) {
				line('M0 0L4 -204','#346552',4);
				box(-2,-235,12,52,6,'#994532',ink,2);
				line('M0 -227V-192','#ec8230',2);
			}
			c.restore();
		}
		c.restore();
	}
}
