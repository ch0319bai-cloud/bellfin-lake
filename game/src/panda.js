import { c, place, seedRandom, grad, glow, line, path, oval, TAU } from './paint.js';
import { bake, ellipsoid } from './volume.js';

const charcoal=[27,23,23], fur=[253,242,213];
let face,body;

// 黑白毛尖沿椭球轮廓朝外生长。静态毛发随相应身体部位整体运动。
function fluff(x,y,a,b,white,n=470) {
	const rng=seedRandom(348);
	for(let i=0;i<n;i++) {
		const t=rng()*TAU, cos=Math.cos(t),sin=Math.sin(t);
		const w=0.97+rng()*0.03, length=0.6+rng()*2.8;
		c.strokeStyle=white?(cos>0.4?'#fffad3a8':'#eee6d882'):(cos>0.75?'#986f41aa':'#191d2bb2');
		c.lineWidth=rng()+0.3;
		c.beginPath();
		c.moveTo(x+a*w*cos,y+b*w*sin);
		c.lineTo(x+(a+length)*cos,y+(b+length)*sin+1.6);
		c.stroke();
	}
}
function hat() {
	place(139,80,-0.13);
	oval(0,1,120,27,'#7e4825','#542d18',4);
	oval(0,6,108,21,'#522f25');
	const cone='M-120 0 Q-44 -28 -24 -48Q-15 -52 -10 -51Q30 -21 118 0Q-9 -21 -120 0';
	const sun=c.createLinearGradient(-118,0,118,0);
	['#76421e','#b26822','#e3a047','#fbd572','#fff1ac'].forEach((v,i)=>sun.addColorStop(i/4,v));
	path(cone,sun,'#65371a',3);
	c.save();
	c.clip(new Path2D(cone));
	for(let x=-130;x<133;x+=4) {
		line('M-18 -57L'+x+' 5',x%3?'#42240d64':'#ffe19499',1.1);
	}
	for(let y=-47;y<0;y+=4) line('M-120 '+(y+14)+'q119 -31 240 0','#67381688',1);
	c.restore();
	line('M-117 1Q0 -20 118 1','#ffc85a',4.5);
	line('M-29 -43Q-19 -48 -3 -44','#aa3018',5);
	oval(-16,-51,8,3,'#623f20');
	c.restore();
}
function eye(x,y,scale) {
	place(x,y,0,scale);
	oval(0,0,9.5,10.5,'#100f15','#564230',1.3);
	oval(1,-1,8.8,8.8,glow(-1,3,11,'#d28539','#211719'));
	oval(2,-1.4,6.6,7.4,'#090e15');
	oval(4,-5,3.6,3.2,'#fffced');
	oval(-1,2,1.5,1.5,'#eeecfa');
	c.restore();
}
function head() {
	hat();
	ellipsoid(206,91,26,25,charcoal,0,0.5);
	fluff(206,91,25,25,false,160);
	// 以椭球的可见表面坐标画出倾斜的水滴形眼圈，脸颊下部加宽。
	const pattern=(a,b,z)=>{
		const dx=(a+0.005+b*0.28)/(0.252-b*0.16);
		const far=(a-0.756-b*0.16)/(0.136-b*0.12);
		const edge=Math.min(dx*dx+(b-0.052)**2*7.9,far*far+(b-0.024)**2*9);
		const variable=0.048*Math.sin(228*a)*Math.cos(178*b);
		if(edge<1+variable) return [28+z*5,23,23];
		const shadow=Math.min(1,1.22+b*0.56);
		return [254*shadow,245*shadow,220*shadow];
	};
	ellipsoid(148,136,86,69,pattern,0,0.135);
	fluff(148,136,85,68,true,720);
	ellipsoid(81,91,29,29,charcoal,0,0.46);
	fluff(81,91,28,28,false,320);
	oval(81,94,18,18,glow(79,102,21,'#544041','#11131b'));
	// 短下颌、奶油色嘴筒和向上弯的嘴角。
	oval(185,170,44,30,glow(187,176,37,'#77391b6e','#8c513900'));
	ellipsoid(186,162,33,25,fur,-0.06,0.10);
	oval(196,153,12,7,grad(146,160,'#433737','#100f16','#161316'));
	oval(201,151,4,1.6,'#fff9ce95');
	line('M197 157L197 164 M177 164Q187 173 197 164Q203 169 211 162','#38211c',2.4);
	path('M183 168Q195 182 205 166L197 164Q189 169 183 168','#422125');
	path('M188 171Q197 167 201 169Q196 175 188 171','#d37664');
	oval(133,161,19,11,glow(133,161,19,'#f588644f','#ff803900'));
	oval(216,157,10,6,'#ff956522');
}
function seated() {
	ellipsoid(131,202,93,80,charcoal,-0.25,0.41);
	fluff(131,202,91,79,false,600);
	ellipsoid(153,219,82,67,fur,0,0.24);
	fluff(153,219,81,66,true);
	ellipsoid(215,259,38,28,charcoal,-0.42,0.47);
	ellipsoid(100,264,45,30,charcoal,0.19,0.52);
	for(let i=0;i<4;i++) oval(118+i*7,253+i*4,2,4,'#cfb090aa',null,1,0.45);
	ellipsoid(141,174,75,48,charcoal,0,0.36);
	path('M69 155Q114 191 216 172L223 198Q173 227 80 191Z',grad(161,204,'#4f171d','#9f180f','#d0321b','#8a1515'));
	line('M79 184Q139 214 221 191','#ff8d43',3);
	oval(99,197,19,16,grad(181,212,'#ff763d','#c82316','#821710'));
}
export function giantPanda(t,{lean,nod,face:mood,hop}) {
	if(!face) face=bake(290,226,2,head);
	if(!body) body=bake(300,303,2,seated);
	place(38,249);
	oval(133,287,136,19,'#362027a0');
	c.translate(140,285-hop*21);
	c.rotate(lean);
	c.translate(-140,-285);
	c.drawImage(body,0,0,300,303);
	place(92,191,0.12*Math.sin(t*4));
	path('M8 3C-23 -14 -56 -28 -110 3L-82 3 -97 23Q-52 4 -7 26Z',
		grad(-28,24,'#7e1419','#ff572d','#a31516','#641523'),'#7d1a17',1.6);
	line('M-78 14Q-56 2 -15 17','#ffb557',2.8);
	c.restore();
	place(143,174,-0.049+nod);
	c.translate(-143,-174);
	c.drawImage(face,0,-25,290,226);
	if (mood===1||t%4.8>4.66) {
		line('M141 114Q149 110 159 114 M204 112Q213 108 220 113','#110d14',4);
	} else {
		eye(151,111,1);
		eye(212,109,0.84);
	}
	if(mood===1) {
		oval(193,146,13,9,'#4a1c1a');
		oval(193,150,8,4,'#ed8176');
	}
	if(mood===2){
		oval(194,144,18,9,'#f4e1c7');
		line('M181 147Q196 134 207 146 M140 99L156 94 M207 95L219 99','#392222',3);
	}
	if(mood===3)line('M136 95L159 102 M205 101L220 96','#211715',4);
	c.restore();
	c.restore();
}
export function graspRod(x,y,u,v) {
	const d=Math.hypot(v-y,u-x);
	place(x,y,Math.atan2(v-y,u-x));
	ellipsoid(d/2-8,4,Math.round(d/2)+15,26,charcoal,0,0.46);
	ellipsoid(d-10,-3,25,20,charcoal,-0.34,0.42);
	for(let i=0;i<3;i++)line('M'+(d-8+i*4)+' '+(i*6-19)+'q7 -1 9 4','#d2af7e',2);
	c.restore();
}
