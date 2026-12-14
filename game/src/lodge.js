import { c, box, oval, glow, grad, path, label, place } from './paint.js';
import { drawFish } from './fish.js';
import { equipment, gearOf } from './trial.js';
import { clockLabel, minutes, DAY } from './fishing.js';
import { inscription } from './rubbing.js';
import { level } from './journey.js';
import { lake, sunX } from './lake.js';
import { variants, formCount } from './collection.js';

const gold='#ffcf7c',jade='#94efc7',milk='#ffefd1';
function room(s,p,t){
	c.drawImage(document.getElementById('lodge'),0,0,1280,800);
	const high=Math.sin(p*Math.PI),late=Math.max(0,2*p-1),night=late**3;
	c.save();
	// 室内共享湖面时钟。投影由斜到正再拉长，天暗后灯笼和案灯接替日光。
	c.globalCompositeOperation='multiply';
	c.globalAlpha=0.55*(1-high)+0.43*night;
	box(0,0,1280,800,0,grad(0,800,late?'#49477c':'#958199','#4a507d','#303651'));
	c.globalCompositeOperation='screen';
	c.globalAlpha=0.125*high;
	box(0,0,1280,800,0,'#8ed8ff');
	c.restore();
	// 窗内直接绘制上次所在水域，复用山脊裁切、飞鸟和水面日影。
	c.save();
	c.beginPath();
	c.ellipse(825,209,195,191,0,0,Math.PI*2);
	c.clip();
	c.translate(473,8);c.scale(0.55,0.67);
	lake(s);
	c.restore();
	oval(825,209,195,191,null,'#4e210f',8);
	oval(825,209,194,190,null,'#ebae62',1.5);
	c.save();
	c.globalCompositeOperation='screen';
	const x=473+0.55*sunX(p),y=143-100*high+94*late;
	c.globalAlpha=0.52-night*0.48;
	oval(x,y,292,292,glow(x,y,292,late?'#ff902f':'#ffe98d','#ffd07600'));
	place(x,y,0.96-1.54*p);
	for(let j=-1;j<=1;j++){
		place(j*58,12,0);
		path('M-25 0H18L53 790H-64Z',grad(0,790,'#ffffdc00','#ffdb7028','#ffd97000'));
		c.restore();
	}
	c.restore();
	c.globalAlpha=late*(1-night)*0.49;
	box(0,0,1280,800,0,grad(0,800,'#f1415a','#ff661a','#d76509'));
	for(const [cx,cy,r] of [[82,80,172],[655,461,136],[642,526,85]]){
		c.globalAlpha=(0.15+night*0.8)*(0.92+0.07*Math.sin(t*4.6));
		oval(cx,cy,r,r,glow(cx,cy,r,'#ffad39','#fb540000'));
	}
	c.restore();
	for(let j=0;j<52;j++){
		const a=j*8+t*0.47;
		oval(530+j*13+16*Math.sin(a),528-(j*73+10*t)%489,1.3,1.3,'#fff1ae94');
	}
}

// 仅从已入册的外观布置鱼缸。最近一尾优先，点鱼直达对应鱼拓。
export function trophies(s){
	const all=[];
	s.book.forEach((entry,i)=>entry.counts.forEach((n,f)=>{
		if(n)all.push([i,f]);
	}));
	const last=s.log[0],i=all.findIndex(([id,f])=>last?.id===id&&last.form===f);
	if(i>0)all.unshift(...all.splice(i,1));
	const pages=Math.max(1,Math.ceil(all.length/3)),page=(s.shelf%pages+pages)%pages;
	const count=all.filter(([id,f])=>f<variants(id)).length;
	return {page,pages,count,fish:all.slice(3*page,3*page+3)};
}
export function lodge(s,ui){
	const z=s.chinese,t=s.time;
	room(s,s.elapsed/DAY,t);
	const {page,pages,count,fish}=trophies(s);
	c.save();
	c.beginPath();c.rect(53,258,528,174);c.clip();
	for(let j=0;j<26;j++){
		const h=(t*(9+j%13)+39*j)%171;
		oval((j%2?544:96)+18*Math.sin(j*12+h/31),431-h,1+j%3,1+j%3,null,'#d8ffff91');
	}
	fish.forEach(([id,form],j)=>{
		const solo=fish.length===1,a=t*0.37+j*2.4;
		const x=solo?317+125*Math.cos(a):[187,428,323][j]+38*Math.cos(a);
		const y=(solo?337:[313,313,383][j])+9*Math.sin(t+j);
		const k=solo?0.82:j===2?0.48:0.61;
		// 掉头时侧面收窄到鱼头的厚度，转弯处略微俯身。
		const turn=Math.tanh(Math.sin(a)*6),width=Math.hypot(0.32,0.95*turn);
		place(x,y,0.22*Math.cos(a)*(1-Math.abs(turn)),turn<0?-width:width,1);
		drawFish(id,-117*k,0,k,0.05*Math.sin(a*3),0.17*Math.sin(t*4+j),form);
		c.restore();
		ui.hit('tank'+id+form,x-117*k,y-55*k,235*k,110*k);
	});
	if(!fish.length){
		box(108,308,420,60,14,'#072226ac');
		label(z?'出门钓一尾，带回小筑养在这里':'Your first catch will swim here',318,339,20,milk,'center');
	}
	c.restore();
	if(s.panel)return;
	ui.plate(154,24,390,93);
	inscription('听澜渔记',176,56,36,gold,'left');
	ui.title('Bellfin Lake',345,57,25);
	label((z?'第 '+s.day+' 天':'Day '+s.day)+'   '+clockLabel(minutes(s))+'   ·   Lv.'+level(s.xp),178,91,18,milk);
	ui.coin(421,89,10);label(s.coins,439,91,16,gold);
	ui.hit('ranks',154,24,390,93);
	ui.button('language',z?'English  C':'中文  C',980,24,139);
	ui.button('sound',s.muted?(z?'开声 M':'On M'):(z?'静音 M':'Mute M'),1133,24,120);
	ui.plate(48,478,519,74);
	label((z?'鱼诗谱':'Album')+'  J     '+count+'/'+formCount,136,515,22,milk);
	ui.hit('journal',129,480,222,71);
	label((page+1)+' / '+pages,409,515,19,gold,'center');
	if(pages>1){
		ui.button('left','‹',65,491,52);
		ui.button('right','›',493,491,52);
	}
	ui.hit('journal',36,215,560,340);
	ui.button('gear',z?'装备架  G':'Tackle  G',1050,417,188);
	ui.hit('gear',1047,83,221,324);
	ui.button('map',z?'展开行旅图   L':'Travel map   L',769,547,244,jade);
	ui.hit('map',678,470,416,145);
	ui.plate(26,679,1228,95);
	label(z?'听澜小筑   ·   出行装备':'Fish Lodge   ·   Equipped',53,708,18,gold);
	label(gearOf(s).map((v,i)=>equipment[i][v][z?0:1]).join('   ·   '),53,744,20,milk);
	ui.hit('gear',26,679,437,95);
	ui.button('shop',z?'渔具铺  B':'Shop  B',482,703,156);
	ui.button('help',z?'学钓鱼  H':'Lesson  H',651,703,165);
	ui.button('map',z?'选择水域，出发   Enter':'Choose a lake   Enter',840,703,385,jade);
}
