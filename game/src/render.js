import { c, use, grad, glow, path, line, oval, place, seedRandom, star, label } from './paint.js';
import { lake, painted } from './lake.js';
import { drawFish } from './fish.js';
import { riverSpirit } from './portraits.js';
import { fisher, shoreline } from './pier.js';
import { stance } from './motion.js';
import { has } from './trial.js';
import { clamp, castX, castY, rods, shoals, zone, precision } from './fishing.js';
import { drawInterface } from './interface.js';
import { renderReveal } from './reveal.js';

function floatAt(x,y,angle,scale=1) {
	place(x,y,angle,scale);
	line('M0 -32V12','#142137',5);
	line('M0 -31V-7','#ffdc58',2);
	oval(0,-29,4.5,4.5,'#ff4026','#542030',1.7);
	oval(0,-7,10,14,'#fffad7','#192335',2.7);
	path('M-9 -9 Q-5 -30 6 -17Q10 -13 9 -9Z','#fe4022');
	line('M-9 -8H9','#2e2c3b',2);
	c.restore();
}

function thread(tip,x,y,dip) {
	const d='M'+tip.x+' '+tip.y+' Q'+((x+tip.x)/2+dip*0.44)+' '+((tip.y+y)/2+dip)+' '+x+' '+y;
	line(d,'#112438a6',4.3);
	line(d,'#fffce0',2.15);
}

function spray(x,y,t,amount) {
	const rng=seedRandom(64);
	place(x,y,0,amount);
	oval(0,0,142,15,'#0d3e5680');
	oval(0,0,150,16,null,'#bafff5',3);
	oval(-4,6,103,13,null,'#f8ffe9',3);
	if(painted){
		for(let i=0;i<170;i++){
			const a=(rng()+t*0.95)%1,dx=i%2?1:-1;
			const r=1+rng()*3.6,x=dx*(rng()*90+a*96),y=-4*a*(1-a)*(8+rng()**3*106);
			oval(x,y,r*0.62,r*(1.1+1.6*(1-a)),i%3?'#f7ffffda':'#a2faffba',null,1,dx*(0.35+a));
		}
		c.restore();return;
	}
	for(let j=0;j<2;j++) {
		place(0,0,0,j?1:-1,1);
		path('M-16 1 Q63 -20 42 -59Q69 -43 62 -27Q94 -28 102 -82Q126 -63 87 -23Q118 -36 145 -33 Q127 -12 96 -9 L128 -6Q76 12 -16 1Z',
			grad(-65,6,'#ffffff','#c0fff9','#42ccd8'), '#ecfffc',2);
		path('M38 -3Q71 -17 67 -26L72 -16 102 -23 79 -10 90 -8Z','#3fbcc9');
		c.restore();
	}
	for(let i=0;i<64;i++) {
		const a=(t*0.84+rng())%1, dir=i%2?1:-1;
		const z = 1.7+rng()*3.5;
		oval(dir*(31+rng()*145)*(0.4+a),-Math.sin(a*Math.PI)*(20+rng()*128),z,z*(1+rng()),i%3?'#eaffff':'#76f0f5',null,1,dir*0.6);
	}
	c.restore();
}

// 所有未入篓的鱼都共用这一幅星河墨影，参数中没有鱼种、体重或稀有度。
function inkShadow(x,y,scale,angle,beat,above=false) {
	if(riverSpirit(x,y,scale,angle,beat,above))return;
	place(x,y,angle,scale);
	const ink='#0a2038',rim=above?'#fff6c2':'#508d90';
	const fin=grad(-48,39,'#78efea','#187992','#152a54','#088b92');
	path('M43 -28 Q74 -75 135 -59 Q112 -48 166 -15Z M108 20 Q136 64 182 54 Q157 43 157 9Z',fin,ink,4);
	place(172,-4,beat);
	path('M-4 -15 Q22 -15 36 -36 Q52 -57 85 -61 Q62 -32 57 -11 L41 1 Q68 8 77 52 Q37 47 22 26 Q12 14 -4 11Z',fin,ink,4);
	line('M0 -9Q37 -6 63 -46M7 4Q32 8 59 36M20 -5L46 -19','#73dadb',2.3);
	c.restore();
	const body='M0 0 Q26 -46 85 -46 C130 -48 144 -18 182 -21 L185 9 Q163 6 121 34 Q58 72 9 16 L18 10Z';
	path(body,grad(-45,48,'#32c4ce','#114269','#101d44','#17466b','#43d5cf'),ink,4);
	if(above) {
		line('M3 -1 Q31 -46 85 -44 Q123 -45 155 -25 M24 26Q59 55 103 40',rim,2.8);
		line('M5 3Q24 13 32 7 M53 -20Q70 -2 48 24','#459ab3',2.1);
		path('M59 9 Q82 24 80 37 Q51 40 50 20Z',fin,ink,2);
		oval(32,-10,7,7,'#ffdb7a',ink,2);
		oval(31,-10,4.1,4.6,ink);
		oval(29,-12,2,2,'white');
		for(let i=0;i<21;i++) {
			const px=58+i*5.5;
			const py=Math.sin(i*7.1)*(i<14?24:9)-5;
			if(Math.abs(px-102)>18) star(px,py,1.5+(i%4),'#80ecf1');
		}
		c.shadowBlur=10;c.shadowColor='#ffe784';
		label('?',102,-1,77,'#fff3ab','center','bold','Georgia,serif');
	}
	c.restore();
}
function hookedFish(s,tip) {
	const t=s.time, b=s.float;
	const flight=s.phase==='hook';
	// 扬竿先沿水面拉紧子线，鱼转身、甩尾，然后破水。上升与落水用同一条抛物线。
	const u0=clamp((s.age-0.25)/0.79,0,1);
	const k=flight ? 4*u0*(1-u0) : Math.max(0,s.jump);
	const surfacing=flight ? 1-clamp(u0*6,0,1) : 0;
	const surge=s.tug.direction*Math.min(1,Math.max(0,s.tug.clock*2))*72;
	const x=clamp(b.x-45 + 44*Math.sin(s.age*3.2) - s.landing*96-53*surfacing-surge,494,873);
	const y=b.base-44-k*(flight?128:99)+surfacing*52;
	const zoom=0.96 + k*0.17 + surfacing*0.29;
	const angle=0.18 + 0.29*k+0.075*Math.sin(t*6)-surfacing*0.34;
	const center=x+107*zoom;
	const y0=b.base+7;
	spray(center,y0,t,0.84 + 0.18*Math.cos(t*6) + (flight ? 0.37 : 0.16));
	const dip=flight?6:Math.max(1,0.56-s.tension)*115;
	thread(tip,x,y,dip);
	const dx=x-tip.x, dy=y-tip.y;
	// 用曲线上的点与切向量定位浮漂，松线时也始终贴着线。
	const u=0.87+0.087*surfacing, k2=2*u*(1-u);
	floatAt(tip.x+dx*u+k2*dip*0.44,tip.y+dy*u+k2*dip,
		-Math.atan2(dx+0.88*dip*(1-2*u),dy+2*dip*(1-2*u)),0.79);
	c.save();
	if(surfacing>0) {
		c.globalAlpha=surfacing*0.61;
		inkShadow(x,y,zoom,angle,0.28*Math.sin(t*12),true);
		c.globalAlpha=1;
	}
	c.beginPath();
	c.rect(0,0,1280,y0+6);
	c.clip();
	inkShadow(x,y,zoom,angle,0.28*Math.sin(t*12),true);
	c.restore();
	line('M'+(x-4)+' '+(y-4)+'q-4 15 8 9','#314659',4);
	line('M'+(x-4)+' '+(y-4)+'q-4 15 8 9','#fffbd3',1.9);
	// 鱼身没入水的部分用浪尖盖住，抬竿时刻能看清完整鱼形。
	place(center,y0);
	c.translate(0,10*surfacing);
	const h = clamp(1-k,0,1);
	c.scale(1,0.4+0.8*h);
	if(painted) {
		const random=seedRandom(51);
		for(let i=0;i<98;i++) {
			const x=random()*300-150;
			oval(x,7+Math.sin(x*0.25+t*6)*4+random()*10,random()*14,0.8+random()*2.4,i%3?'#fcffffb5':'#81e1efb8');
		}
	} else path('M-143 -2Q-119 5 -81 -15L-94 3Q-53 3 -35 -22Q-42 -6 -30 0Q2 8 55 -22L42 -4Q76 1 113 -13L97 -2L144 0Q23 39 -143 -2Z',grad(-18,19,'#f7fffa','#88e8e4','#35b7c9'),'#edfff3',2);
	c.restore();
	for(let i=0;i<9;i++) {
		const a = i*2.4+t*0.65;
		star(center+Math.sin(a)*171,y+36+Math.cos(a)*97,3+9*Math.abs(Math.cos(a*2)),'#fff9b1');
	}
}

// 入篓后才取得真鱼。用嘴的位置做旋转中心，鱼线、钩和浮漂跟着同一点摆动。
function showLanding(s,tip) {
	const f=s.fish,t=s.age,bounce=Math.exp(-5*t);
	const x=590+22*Math.sin(t*2.3),y=272+12*Math.sin(t*3)+170*bounce*Math.cos(t*8);
	const scale=[1.61,1.8,1.8,1.68,1.8,1.32,1.32,1.7,1.6,1.55,1.8,1.8][f.id]*(0.91+0.15*f.size);
	const angle=0.26+0.085*Math.sin(t*3.5)+bounce*0.4;
	spray(811,531,s.time,1.39+0.15*bounce);
	thread(tip,x,y,3);
	const u=0.74;
	floatAt(tip.x+(x-tip.x)*u+0.5,tip.y+(y-tip.y)*u+1.2,-Math.atan2(x-tip.x,y-tip.y),1.03);
	const [dx,dy]=painted?[[6,6],[4,1],[6,12],[2,-2],[15,1],[2,9],[3,3],[4,6],[4,1],[4,0],[7,-13],[1,0]][f.id]:[0,0];
	place(x,y,angle,scale*(1-0.47*bounce));
	c.shadowColor='#053845a0';
	c.shadowBlur=13;
	c.shadowOffsetY=8;
	drawFish(f.id,-dx,-dy,1,0,0,f.form);
	c.restore();
	place(x,y);
	line('M-3 -3Q-13 20 10 6','#253038',6);
	line('M-3 -3Q-13 20 10 6','#fff4bd',3);
	c.restore();
	for(let i=0;i<18;i++){
		const a=t*0.45+i*2.4;
		star(x+190+Math.sin(a)*263,y+62+Math.cos(a)*131,3+9*Math.cos(i+3*t)**4,i%3?'#ffef91':'#fffefa');
	}
}

function drawShoals(s,area) {
	for(const [i,p] of shoals.entries()){
		const chosen=i===zone(s.aim),locked=p.x>rods[s.rod].reach;
		const w=chosen?103:78,h=chosen?19:16;
		if(chosen){
			oval(p.x,p.y,76*area,46*area,'#a6fed219','#0d4656a0',5);
			oval(p.x,p.y,76*area,46*area,null,'#beffce',2.5);
		}
		place(p.x,p.y-84-(area-1)*42);
		path('M-'+w+' -'+h+'H'+w+'V'+h+'H9L0 27L-9 '+h+'H-'+w+'Z',chosen?'#123333':'#0c3349ed',chosen?'#ffe07e':'#fff9d580',2);
		const name=s.chinese?p.zh:p.name;
		label(locked?(s.chinese?'二级竿解锁':'Rod II required'):name+'  '+Math.round((p.x-300)/15)+' m',0,0,chosen?19:15,chosen?'#ffdb7c':'#fff4d5','center');
		c.restore();
	}
}

function aim(s) {
	const x=s.phase==='charge'?castX(s):s.aim, y=castY(s,x);
	const active=precision(s,x,y);
	const area=has(s,'net')?1.7:1;
	const tint=active?'#91ffae':'#ffec9b';
	c.setLineDash([6,8]);
	line('M324 380Q'+(0.55*x+138)+' 245 '+x+' '+y,'#07293990',5);
	line('M324 380Q'+(0.55*x+138)+' 245 '+x+' '+y,'#fff9d3da',2.5);
	c.setLineDash([]);
	drawShoals(s,area);
	oval(x,y,37*area,13*area,'#10506244','#163e55',5);
	oval(x,y,37*area,13*area,null,tint,3);
	oval(x,y,9,4,tint);
	place(x,y-21+4*Math.sin(s.time*5));
	path('M-10 -13H10L0 0Z',tint,'#133546',2);
	c.restore();
	if(s.phase==='charge'){
		place(x+(y>526?87:0),y>526?y-19:y+38);
		path('M-39 -15H39V15H-39Z','#102d41ed');
		label(Math.round((x-300)/15)+' m',0,1,17,tint,'center');
		c.restore();
	}
}

function wildFish(s) {
	const t=s.time;
	for(let i=0;i<3;i++) {
		const p=shoals[i], a=t*0.38+i*2.24;
		const center=p.x+Math.cos(a)*92;
		const y=p.y+53+Math.sin(a)*25;
		const idle=s.phase==='ready' || s.phase==='charge';
		const distance=idle?Math.abs(castX(s)-center):Math.abs(s.float.x-center);
		const shade=idle?1:clamp((distance-123)/125,0,1);
		if(shade===0) continue;
		place(center,y,-0.08*Math.cos(a),Math.sin(a)>0?1:-1,1);
		c.globalAlpha=0.42*shade;
		inkShadow(-43,0,0.34,0,Math.sin(6*t+i)*0.32);
		c.globalAlpha=0.19*shade;
		oval(0,-4,44,6,'#236181');
		c.restore();
	}
}

export function render(ctx,s) {
	use(ctx);
	if(s.scene) {
		renderReveal(s.scene);
		return [];
	}
	if(s.inside)return drawInterface(s);
	lake(s);
	wildFish(s);
	const fighting=['hook','fight'].includes(s.phase);
	const tip=fisher(s);
	const b=s.float;
	if(fighting) hookedFish(s,tip);
	else if(s.phase==='catch')showLanding(s,tip);
	else if(s.phase==='cast') {
		// 松手一刻确定飞行起点，竿尖的回弹只改变线的弧度。
		const {tx,ty}=stance(s.origin,painted);
		const u=s.age/0.62,v=1-u;
		const x=Math.min(tx+9,b.x-36)*v+b.x*u;
		const y=(ty+115)*v+b.y*u-522*u*v;
		const a=-0.93*Math.sin(u*Math.PI);
		thread(tip,x+28*Math.sin(a),y-28*Math.cos(a),22);
		floatAt(x,y,a);
	} else if(s.phase==='wait'||s.phase==='bite') {
		const strike=s.phase==='bite';
		const x=b.x+3*Math.sin(s.time*3);
		const angle=strike?-0.42:Math.sin(s.time*3)*0.12;
		thread(tip,x+28*Math.sin(angle),b.y-28*Math.cos(angle),42);
		if(strike) {
			spray(x+51,b.base+5,s.time,0.63);
			inkShadow(x+3,b.y-5,0.69,0.16,0.32*Math.sin(s.time*13),true);
			oval(x,b.base+12,28,4,null,'#ffffff',2);
		} else {
			const approach=clamp(s.age/s.delay,0,1);
			c.save();
			c.globalAlpha=0.28+0.46*approach;
			inkShadow(x+4+(1-approach)*114,b.y+15+(1-approach)*45,0.55,-0.12,0.24*Math.sin(s.time*7));
			c.restore();
		}
		floatAt(x,b.y,angle);
		oval(x,b.y+4,20,4,null,'#e2fff8',1.7);
	} else {
		const x=tip.x+9-(s.phase==='charge'?Math.max(0,tip.x+45-castX(s))*Math.min(1,s.age*6):0);
		thread(tip,x,tip.y+87,1);
		floatAt(x,tip.y+115,0);
		if (s.phase==='ready'||s.phase==='charge') aim(s);
	}
	shoreline(s.time,s.area);
	return drawInterface(s);
}
