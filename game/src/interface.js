import { c, grad, path, line, oval, place, box, label, star, TAU } from './paint.js';
import { drawFish } from './fish.js';
import { leaves, editions, ranks, variants, formCount, titles } from './collection.js';
import { inscription, seal, fishPrint, poemLine } from './rubbing.js';
import { species, rods, baits, shoals, season, minutes, clockLabel, DAY, clamp, perfectWidth, milestones, parryOpen, sweet } from './fishing.js';
import { lakes, level, steps, shopLv } from './journey.js';
import { welcome, coaching, ranksPage } from './academy.js';
import { backdrop } from './lake.js';
import { equipment } from './trial.js';
import { trialPanel, trialMeter } from './trial-art.js';
import { lodge } from './lodge.js';

const ink='#142e31', dark='#102925f2', teal='#23514b', milk='#fff5d5', gold='#ffcd6b';
const mint='#84edb1', red='#ff674b', paper='#fbedd0', brown='#845332';
const serif='Georgia, serif';
const brush='"STXingkai", "STKaiti", "KaiTi", "Kaiti SC", serif';
let buttons;
// 操作指引跟随语言切换。题诗、鱼名、画题和鱼拓印记保留中英并列。
const notices={
	'Three surges missed':'连续三次未化浪，鱼逃走了',
	'Too early!  Wait for BITE':'扬竿太早，等浮漂下沉再提竿',
	'On the shoal!  Faster bite':'正中鱼群，咬钩更快',
	'Missed!  Strike when the float dives':'慢了一拍，浮漂下沉时立即扬竿',
	'Line snapped!  Ease off':'鱼线断了，下次及时松手卸力',
	'Slack line!  Hold to reel':'鱼线太松，按住收线防止脱钩'
};
const dayName=s=>s.chinese?'第 '+s.day+' 天':'DAY '+String(s.day).padStart(2,'0');
const caught=s=>s.log.length+(s.chinese?' 尾':' caught');

function title(text,x,y,size,color=milk,align='left') {
	label(text,x,y,size,color,align,'italic bold',serif);
}
function plate(x,y,w,h,r=18,light=false) {
	r=Math.min(12,r);
	box(x,y+5,w,h,r,'#07152165');
	box(x,y,w,h,r,light ? paper : dark,'#102232',3);
	box(x+3,y+3,w-6,h-6,r-3,null,light?'#d4994a':'#f7d895bd',1.7);
	if(w>178) for(const u of [-1,1]) for(const v of [-1,1]) {
		place(u>0?x+4:x+w-4,v>0?y+4:y+h-4,0,u,v);
		path('M0 18V6Q0 0 6 0H18L9 4V9H4Z',light?'#ad6631':'#edc987');
		c.restore();
	}
}
function coin(x,y,r=12) {
	place(x,y,0,r/12);
	oval(0,1.5,12,12,'#af5224','#522b22',1.5);
	oval(0,-1,11,11,'#ffc037','#ffe38a',2);
	oval(0,-1,7.5,7.5,null,'#dd7b15',1.8);
	box(-3,-4,6,6,0.7,'#7c441e','#ffe58c',1.5);
	c.restore();
}
function icon(name,x,y,size=1,color=milk) {
	place(x,y,0,size);
	switch(name) {
		case 'fish':
			path('M-17 0Q-5 -18 10 -4L18 -10 16 0 18 10 10 4Q-5 18 -17 0Z',color);
			oval(-8,-1,2.3,2.3,ink);
			line('M-2 -6Q2 1 -2 6',ink,1.7);
			break;
		case 'pause': box(-10,-12,7,24,2,color);box(3,-12,7,24,2,color);break;
		case 'close': line('M-9 -9L9 9M9 -9L-9 9',color,4);break;
		case 'book':
			path('M-16 -12Q-9 -14 0 -9Q6 -14 16 -12V11Q8 8 0 14Q-8 8 -16 11Z',color);
			line('M0 -9V12 M5 -5L12 -7M5 0L12 -2M-12 -7L-5 -5M-12 -2L-5 0',ink,2);
			break;
		case 'shop':
			box(-13,-3,26,17,2,color);
			box(-10,1,10,7,1,teal);box(4,0,6,14,1,teal);
			path('M-12 -13H12L17 -3Q13 5 8 -2Q4 4 0 -2Q-5 4 -9 -2Q-13 5 -17 -3Z',gold,ink,1.5);
			line('M-5 -12L-7 -4 M4 -12L6 -4',milk,4);
			break;
		case 'audio': case 'mute':
			path('M-16 -5H-10L-1 -13V13L-10 5H-16Z',color);
			line(name==='mute'?'M6 -6L16 6M6 6L16 -6':'M5 -6Q12 0 5 6M10 -11Q22 0 10 11',color,3);
			break;
		case 'rod':
			line('M-15 13Q1 -12 17 -12L17 5',color,2.7);
			line('M-15 14L-9 6',gold,6);
			oval(-3,7,5,5,ink,color,2);
			oval(17,6,3,5,red);
			break;
		case 'bait':
			line('M0 -14L6 -1Q13 13 0 13Q-8 13 -9 4',color,2.5);
			oval(0,-13,3,3,ink,color,2);
			line('M-14 -3Q-4 -10 0 -4T14 -3','#f07a61',7);
			oval(-12,-4,1.5,1.5,ink);
			break;
	}
	c.restore();
}
function hit(action,x,y,w,h) { buttons.push({action,x,y,w,h}); }
function key(text,x,y,w=65) {
	box(x,y-14,w,28,7,'#081822');
	box(x,y-16,w,27,6,milk,'#fdcf7b',1.2);
	label(text,x+w/2,y-1,15,ink,'center',800);
}
function tool(action,pic,x,y) {
	plate(x,y,57,57,17);
	icon(pic,x+28.5,y+28.5,0.91);
	hit(action,x,y,57,57);
}
function topBar(s) {
	plate(23,22,305,88,20);
	place(68,63);
	oval(0,0,30,30,teal,gold,2);
	c.save();
	c.beginPath();c.arc(0,0,27,0,TAU);c.clip();
	const sun=season(s)===2?'#ff8259':gold;
	for (let i=0;i<12;i++) {
		c.rotate(TAU/12);
		line('M0 -20V-25',sun,2.5);
	}
	oval(0,-2,14,14,sun);
	box(-30,4,60,30,0,teal);
	line('M-23 5H21M-13 11H15M-7 17H6',milk,2.6);
	c.restore();
	c.restore();
	label('听澜渔记',110,53,39,milk,'left',400,brush);
	box(275,38,30,30,4,'#bb321c','#ff8c5b',1.2);
	label('钓',290,54,23,milk,'center',500,brush);
	label(dayName(s)+'   ·   '+clockLabel(minutes(s)),112,84,17,gold);
	box(111,97,194,3,1.5,'#345761');
	box(111,97,194*(1-s.elapsed/DAY),3,1.5,gold);
	plate(736,23,241,57,17);
	icon('fish',767,52,0.96,mint);
	label(s.log.length+(s.chinese?' 尾':' fish'),795,54,21,milk);
	line('M861 35V68','#527079',1.5);
	coin(886,52,13);
	label(s.coins,910,53,s.coins>=10000?16:21,gold);
	tool('journal','book',992,23);
	tool('shop','shop',1061,23);
	tool('sound',s.muted?'mute':'audio',1130,23);
	tool('pause','pause',1199,23);
	if(!s.trial&&!s.lesson&&s.phase==='ready'&&!s.panel) {
		plate(592,23,129,57);
		label(s.chinese?'English  [C]':'中文   [C]',656,52,18,milk,'center');
		hit('language',592,23,129,57);
		const lv=level(s.xp),next=steps[lv]?.[0],base=steps[lv-1][0];
		plate(24,120,272,61);
		label('Lv.'+lv+'   '+lakes[s.area][s.chinese?'zh':'en']+'   [L]',44,142,18,milk);
		box(44,161,145,6,3,teal);
		box(44,161,145*(next?(s.xp-base)/(next-base):1),6,3,mint);
		label(next?s.xp+'/'+next:'MAX',277,165,14,gold,'right');
		hit('map',24,120,272,61);
		button('house',s.chinese?'回家  R':'Home  R',23,196,132);
	}
}
function tackle(s) {
	plate(24,591,267,185);
	icon('rod',55,625,0.84);
	icon('bait',55,683,0.84);
	oval(55,741,10,10,null,gold,2);oval(55,741,6,6,null,milk,2);
	line('M45 741Q37 735 41 730',milk,2);
	line('M41 654H273 M41 712H273','#487078');
	[s.rod,s.bait,s.line].forEach((id,i)=>{
		const e=equipment[i][id],y=614+i*58;
		label(s.chinese?e[0]:e[1]+[' rod','',' line'][i],82,y,18,milk);
		label(e[s.chinese?2:3],82,y+22,15,mint);
	});
	if(s.phase==='ready')label(s.trial?'T':'G',267,614,16,gold,'right');
	hit(s.trial?'trial':s.phase==='ready'?'gear':'shop',24,591,267,185);
}

function dayBook(s) {
	plate(952,591,304,185,19,true);
	label('渔获',972,622,28,'#a22514','left',400,brush);
	title('Today’s catch',1035,620,22,ink);
	label('J',1224,621,16,brown,'center');
	line('M971 640H1238 M971 729H1238','#d2a564',1.5);
	if (s.log.length===0) {
		label(s.chinese?'鱼篓尚空':'The creel is empty',1104,664,19,brown,'center');
		label(s.chinese?'钓起第一条鱼，写下今日渔记':'Land a fish to start your log',1104,696,16,brown,'center',500);
	}
	s.log.slice(0,2).forEach((f,i) => {
		const y=662+i*42;
		drawFish(f.id,970,y,0.209,0,0,f.form);
		label(s.chinese?leaves[f.id].name:species[f.id].name,1033,y-4,16,ink);
		label(f.cm+' cm · '+f.weight.toFixed(2)+' kg',1033,y+12,13,brown);
		coin(1192,y,8);
		label(f.value,1236,y+1,17,ink,'right');
	});
	label(caught(s),974,751,21,ink);
	coin(1166,750,10);
	label(s.total,1236,752,24,ink,'right');
	hit('journal',952,591,304,185);
}
function meter(x,y,w,h,lo,hi,p,core=0) {
	box(x-3,y-3,w+6,h+6,h/2+3,'#061a2b');
	box(x,y,w,h,h/2,'#d9553a');
	box(x+w*0.09,y,w*0.82,h,3,'#ffbf53');
	box(x+w*lo,y,w*(hi-lo),h,3,'#35d58c');
	box(x+w*lo,y,w*(hi-lo),h,3,null,'#b5ffbf',2);
	if(core)box(x+w*((lo+hi)/2-core),y,w*core*2,h,3,'#ffda57',ink,1.7);
	for(let i=1;i<20;i++) box(x+i*w/20,y+h-5,1.4,5,0,'#11344580');
	box(x+w*p-4,y-5,8,h+10,3,'#fffde5',ink,2);
	place(x+w*p,y-6);
	path('M-8 -9H8L0 0Z',milk,ink,1.7);
	c.restore();
}
function controlDeck(s) {
	const phase=s.phase;
	if(phase==='fight') {
		const u=s.tug,z=s.chinese,open=parryOpen(s);
		if(u.direction||u.note&&u.clock<0) {
			const left=u.direction<0;
			place(346,-5);
			plate(409,117,462,90);
			if(u.direction){
				const cue=left?(z?'←  向左带竿':'←  Pull left'):(z?'向右带竿  →':'Pull right  →');
				title(open?cue:(z?'起浪 · 准备':'Surge · Get ready'),640,143,24,open?mint:gold,'center');
				label(z?'按对应方向键或 A / D，或向该侧移动鼠标':'Tap ← / → or A / D, or sweep the mouse',640,172,16,milk,'center');
				box(430,189,420,6,3,teal);
				box(430,189,420*(open?1-(u.clock-0.35)/u.span:u.clock/0.35),6,3,open?mint:gold);
			} else {
				const good=u.note===1;
				label(u.clean?(z?'金心化浪  +23%':'Bullseye!  +23%'):good?(z?'化浪成功  +15%':'Countered  +15%'):(z?'逆浪失手  −10%':'Missed  −10%'),640,145,24,good?mint:red,'center');
				label(u.required?(z?'化浪 ':'Counters ')+u.blocks+' / '+u.required+'    ·    '+(z?'失误 ':'Misses ')+u.misses+' / 3':(z?'继续稳住张力':'Keep the line steady'),640,177,17,milk,'center');
			}
			c.restore();
		}
		plate(310,625,604,151);
		title('Line tension',335,652,25);
		inscription('控线',505,653,28,gold,'left');
		if(u.required)label((z?'化浪 ':'Parry ')+u.blocks+'/'+u.required,635,652,16,milk,'center');
		const safe=Math.abs(s.center-s.tension)<=s.band;
		const hint=s.chinese ?
			(safe ? (s.pull>0.43?'鱼在冲刺，松手':'张力适中') : s.tension<s.center ? '按住收线' : '松开卸力') :
			(safe ? (s.pull>0.43?'Surge! Ease off':'In the green') : s.tension<s.center ? 'Hold to reel' : 'Ease off!');
		label(hint,886,653,21,safe?mint:gold,'right');
		meter(338,684,549,21,s.center-s.band,s.center+s.band,s.tension,u.direction?sweet:0);
		label(s.chinese?'脱钩':'SLACK',338,720,13,'#ffd8b8');
		label(u.direction?(z?'绿区内瞄准金心化浪  +23%':'Counter on gold for +23%'):s.chinese?'按住加力，松开减力，跟住绿区':'Hold / release to stay green',611,721,16,milk,'center');
		label(s.chinese?'断线':'SNAP',888,720,13,'#ffd8b8','right');
		icon('fish',350,748,0.72,gold);
		box(376,742,438,12,6,'#284859');
		box(376,742,438*s.landing,12,6,gold);
		label(Math.floor(s.landing*100)+'%',889,749,19,gold,'right');
		if(s.risk>0.1) box(310,625,604,151,18,null,red,4);
		return;
	}
	if(phase==='charge') {
		const g=s.castMark,z=s.chinese;
		plate(310,591,614,185);
		title('Cast power',338,623,26);
		inscription('蓄力',510,624,28,gold,'left');
		label((z?'大鱼率  ':'Big fish  ')+g.odds+'%',749,624,18,mint,'right');
		label(Math.round(s.power*100)+'%',891,624,26,gold,'right');
		meter(338,663,552,23,g.lo,g.hi,s.power);
		star(338+g.target*552,697,7,gold);
		const tip=g.shoal?(z?'投进鱼群可缩短 28% 等待':'Hit the shoal for 28% less wait'):(z?'落点偏离鱼群':'Outside the shoal');
		label(tip,615,721,19,milk,'center');
		label(z?'进入绿区时松手抛竿':'Release on green to hit your mark',615,750,17,gold,'center');
		return;
	}
	const report=s.castMark&&['cast','wait','bite','hook'].includes(phase);
	if(report){
		const {lo,hi}=s.castMark,z=s.chinese;
		plate(310,591,614,185);
		const where=shoals[s.spot];
		const grade=s.precise?(z?'命中鱼群':'On shoal'):z?'偏离鱼群':'Off shoal';
		label((z?'抛竿力度  ':'Cast power  ')+Math.round(100*s.power)+'%',337,619,19,milk);
		label((z?where.zh:where.name)+'   '+Math.round((s.float.x-300)/15)+' m',620,619,18,gold,'center');
		label(grade,894,619,18,s.precise?mint:gold,'right');
		meter(338,648,552,14,lo,hi,s.power);
	}else plate(316,663,594,113);
	const map={
		ready:['Hold to cast','Aim with mouse or ↑ ↓   ·   Release to set distance'],
		cast:['Casting…',shoals[s.spot]?.name],
		wait:['Watch the float','Let it dip. Strike only when BITE appears.'],
		bite:['Strike now!','Tap on the gold arc for a perfect hook   +25%'],
		hook:['Reel it in!', 'Hold to reel   ·   Release to ease the line']
	};
	const zh={
		ready:['按住抛竿','移动鼠标或方向键瞄准鱼群，松手决定距离'],
		cast:['飞线入水',shoals[s.spot]?.zh],
		wait:['静候浮漂','轻颤是试饵，等红色 BITE 出现再扬竿'],
		bite:['立即扬竿','橙点进入金色弧段时按一下，鱼价加成 25%'],
		hook:['准备收线','按住收线，松开卸力，让张力保持在绿色区域']
	};
	const [heading,hint]=(s.chinese?zh:map)[phase];
	if (phase==='ready'||phase==='bite'||phase==='hook') {
		key('SPACE',408,701,78);
		label(s.chinese?'或左键':'or click',500,700,18,milk);
		if(s.chinese) inscription(heading,592,700,34,gold,'left');
		else title(heading,585,698,30,phase==='bite'?'#ff9275':gold);
	} else title(heading,613,699,29,gold,'center');
	label(hint,613,742,18,milk,'center',500);
}

function strikeSignal(s) {
	const b=s.float;
	if (s.phase==='bite') {
		const u=s.age/s.window;
		place(b.x,b.base-125+Math.sin(u*12)*3,-0.08);
		path('M-87 -44H88L78 34 11 34 0 55 -10 34H-82Z','#cf3824',ink,5);
		path('M-84 -44H86L77 26H-78Z','#f65b33',milk,2.5);
		title('BITE!',0,-5,47,'#fffbe3','center');
		line('M-98 -15L-117 -23M-92 -37L-107 -55M99 -15L119 -22M95 -37L109 -55',gold,6);
		c.restore();
		place(b.x,b.base-10);
		oval(0,0,46,46,null,'#0c3349',8);
		function arc(a,z,color,w) {
			c.beginPath();c.arc(0,0,46,-Math.PI/2+a*TAU,-Math.PI/2+z*TAU);
			c.strokeStyle=color;c.lineWidth=w;c.stroke();
		}
		arc(u,1,'#fff8e2',4);
		arc(0.38-perfectWidth(s),0.38+perfectWidth(s),gold,8);
		oval(Math.sin(TAU*u)*46,-Math.cos(TAU*u)*46,7,7,'#ff6240',milk,2);
		c.restore();
	} else if (s.phase==='hook') {
		const lift=1-clamp((s.age-0.25)/0.18,0,1);
		place(clamp(b.x+114-36*lift,697,1030),Math.max(143,b.base-252)+58*lift,-0.075);
		path('M-158 -20L-116 -18 -108 -36H113L120 -21 158 -23 144 -1 157 26 105 21 99 33 -105 33 -112 21 -157 26 -143 2Z',ink,milk,3);
		if(s.chinese) inscription(s.perfect?'完美扬竿！':'上钩了！',0,-1,37,gold);
		else title(s.perfect?'Perfect hook!':'Hooked!',0,-1,30,gold,'center');
		star(-129,0,11,gold);star(129,0,11,gold);
		c.restore();
	}
}

function button(action,text,x,y,w,color=gold,enabled=true) {
	box(x,y+3,w,45,12,ink);
	box(x,y,w,45,12,enabled?color:'#d2c6a8',ink,2.5);
	label(text,x+w/2,y+24,19,enabled?ink:'#675e4e','center',800);
	if(enabled) hit(action,x,y,w,45);
}

function overlay(titleText,zh,x,y,w,h,close=true) {
	box(0,0,1280,800,0,'#07182a77');
	plate(x,y,w,h,26,true);
	box(x+9,y+9,w-18,74,18,ink);
	inscription(zh,x+32,y+47,34,gold,'left');
	title(titleText,x+51+zh.length*34,y+46,32);
	if (close) tool('close','close',x+w-74,y+17);
}
function journal(s) {
	overlay('Fishing journal','渔记',82,49,1116,702);
	label(dayName(s)+'     /     '+caught(s),633,98,22,milk);
	coin(901,95,14);
	label(s.total+(s.chinese?' 金币入账':' earned'),928,97,22,gold);
	if(s.chinese) inscription('今日渔获',122,170,30,ink,'left');
	else title('Catch log',122,169,28,ink);
	label(s.chinese?'长重':'Size',500,173,17,brown,'right');
	label(s.chinese?'价值':'Value',596,173,17,brown,'right');
	const rows=s.log.slice(s.page*5,s.page*5+5);
	if(!rows.length) label(s.chinese?'今日还未开竿，等你落笔。':'Your first catch goes here.',363,400,22,brown,'center');
	rows.forEach((f,i) => {
		const y=239+i*86;
		box(110,y-39,504,78,11,i%2?'#f9e6bf':'#f7dc9d');
		drawFish(f.id,124,y,0.36,0,0,f.form);
		label(s.chinese?leaves[f.id].name:species[f.id].name,234,y-11,19,ink);
		label(clockLabel(f.when)+' · '+(s.chinese?shoals[f.spot].zh:shoals[f.spot].name),234,y+14,15,brown);
		if(f.form) inscription(editions[f.form].name,397,y-10,20,f.form===2?'#703c91':'#b34b10');
		label(f.cm+' cm',506,y-11,18,ink,'right');
		label(f.weight.toFixed(2)+' kg',506,y+13,16,brown,'right');
		coin(537,y,10);label(f.value,598,y+1,21,ink,'right');
		hit('view'+i,110,y-39,504,78);
	});
	const pages=Math.max(1,Math.ceil(s.log.length/5));
	button('prev','‹',118,649,58,gold,s.page>0);
	label((s.page+1)+' / '+pages,237,673,18,brown,'center');
	button('next','›',298,649,58,gold,s.page+1<pages);
	button(s.trial?'close':'shop',s.trial?(s.chinese?'返回':'Back'):(s.chinese?'渔具铺  [B]':'Tackle shop  B'),406,649,199,mint);
	label(s.chinese?'点选一条渔获，查看鱼拓':'Select a catch to view its print',360,721,16,brown,'center',500);
	line('M642 154V724','#c79350',2);
	const unlocked=s.book.filter((entry,i)=>entry.longest>=leaves[i].goal).length;
	const forms=s.book.reduce((n,p,i)=>n+p.counts.slice(0,variants(i)).filter(Boolean).length,0);
	inscription('鱼诗谱',674,174,36,ink,'left');
	label((s.chinese?'题诗 ':'Poems ')+unlocked+'/12    ·    '+(s.chinese?'鱼拓 ':'Forms ')+forms+'/'+formCount,1163,171,19,ink,'right');
	const page=s.book[s.focus],meta=leaves[s.focus],kind=species[s.focus];
	const volume=Math.floor(s.focus/6);
	for(let j=0;j<6;j++) {
		const x=669+j*84,i=j+6*volume;
		box(x,200,77,64,9,i===s.focus?'#ffdb87':'#e7d9b8',i===s.focus?'#117566':'#d8b573',i===s.focus?3:1);
		const form=s.book[i].counts.findIndex(n=>n>0);
		if(form>=0) drawFish(i,x+10,229,0.23,0,0,form);
		else label('?',x+38,226,26,brown,'center');
		label(j+1,x+38,251,13,brown,'center');
		hit('leaf'+i,x,200,77,64);
	}
	for(let i=0;i<2;i++) {
		const x=669+i*251;
		box(x,270,244,24,6,volume===i?teal:'#e8d1a7');
		label(i?'卷二   Vol. II    [E]':'卷一   Vol. I    [Q]',x+122,283,14,volume===i?milk:ink,'center');
		hit('leaf'+(i*6+s.focus%6),x,270,244,24);
	}
	const best=v=>v.indexOf(Math.max(...v));
	const water=shoals[best(kind.water)], when=best(kind.sun);
	const where=s.chinese?water.zh+' · '+['清晨','正午','黄昏'][when]:water.name+' · '+['Dawn','Noon','Dusk'][when];
	inscription(page.longest?meta.name:'待访',676,316,27,ink,'left');
	label(page.longest?kind.name:'Unknown',822,316,19,ink);
	label(page.longest ? page.longest+' cm' : '— cm',1157,316,18,brown,'right');
	const found=page.counts[s.form]>0;
	if(found) {
		const scale=[5,6,9].includes(s.focus)?0.72:0.83;
		fishPrint(s.focus,s.focus===5?941:926,399,scale,s.form);
		seal(s.form?editions[s.form].name:'鱼拓',1102,392,0.82);
		if(s.form) {
			box(674,374,95,39,8,ink);
			label(s.chinese?'▶ 回看 R':'▶ Replay R',721,394,15,milk,'center');
			hit('replay',674,374,95,39);
		}
	}
	else {
		inscription('？',918,378,64,brown);
		label(s.chinese?'待入篓后揭晓':'Revealed on landing',918,428,18,ink,'center');
	}
	const home=lakes[s.area].fish.includes(s.focus)?lakes[s.area]:lakes.find(l=>l.fish.includes(s.focus));
	label(home[s.chinese?'zh':'en']+' · '+where,915,477,16,brown,'center');
	line('M675 496H1157','#c99449',1.5);
	if(page.longest) poemLine(page,meta,918,527,305);
	else label(s.chinese?'依时寻水，钓获后揭开这一页。':'Try the water and time above to discover this page.',918,544,17,brown,'center');
	editions.forEach((edition,i)=>{
		const x=669+i*169;
		if(i>0&&variants(s.focus)===1&&page.longest&&!page.counts[i]){
			box(x,601,158,95,11,'#eadcc1');
			label('—',x+79,633,22,brown,'center');
			label(s.chinese?'仅本色':'Wild only',x+79,677,15,brown,'center');
			return;
		}
		box(x,601,158,95,11,'#eed7a6',i===s.form?'#146452':'#d9b360',i===s.form?3:1);
		if(page.counts[i]) drawFish(s.focus,x+31,633,0.365,0,0,i);
		else {
			icon('fish',x+80,631,1.44,'#b29a72');
			label('?',x+83,632,18,milk,'center');
		}
		const legacy=i>0&&variants(s.focus)===1&&page.counts[i]>0;
		label((legacy?'旧藏 Legacy':edition.name+' '+edition.title)+' ×'+page.counts[i],x+79,677,15,ink,'center');
		if(page.longest)hit('form'+i,x,601,158,95);
	});
	const tips=s.chinese?'1–6 鱼种   ·   ↑ ↓ 外观   ·   Esc 返回':'1–6 species   ·   ↑ ↓ forms   ·   Esc back';
	const warning=s.chinese?'无法存档，图册仅在当前页面保留':'Storage unavailable · This session only';
	label(s.saved?tips:warning,916,721,16,brown,'center',500);
}
function shop(s) {
	overlay('Tackle shop','渔具铺',190,117,900,614);
	const zh=s.chinese;
	coin(814,164,15);label(zh?'余额 '+s.coins:s.coins+' left',844,166,22,gold);
	label(dayName(s)+'    ·    '+caught(s)+'    ·    '+(zh?'今日收入 '+s.total:s.total+' earned today'),640,235,22,ink,'center');
	const levelAtShop=level(s.xp);
	[rods,baits].forEach((items,i) => {
		const x=222+i*429, level=i?s.ownedBait:s.ownedRod;
		const current=items[i?s.bait:s.rod];
		const item=items[level+1];
		box(x,270,407,323,19,'#f7dfad',s.selection===i?'#278677':'#c49552',s.selection===i?4:2);
		oval(x+203,335,47,47,ink,gold,3);
		icon(i?'bait':'rod',x+203,334,1.91);
		label(zh?'已装备  ·  '+current.zh:'Equipped  ·  '+current.name,x+203,410,17,brown,'center');
		if(item) {
			inscription(item.zh,x+140,447,27,ink,'right');
			title(item.name,x+160,446,25,ink);
		} else label(zh?'已升至满级':'Fully upgraded',x+203,447,25,ink,'center');
		label(item?equipment[i][level+1][zh?2:3]:(zh?'装备已全部解锁':'All gear unlocked'),x+203,486,17,ink,'center');
		const locked=item&&levelAtShop<shopLv[level+1];
		const ok=item && !locked && item.cost<=s.coins && ['ready','catch','end'].includes(s.phase);
		const price=zh?(ok?'购入  ':'价格  ')+(item?.cost||0)+' 金币':(ok?'Buy for ':'Cost  ')+(item?.cost||0)+' coins';
		button(i?'buyBait':'buyRod',locked?'Lv.'+shopLv[level+1]+(zh?' 开放':' required'):item?price+'   ['+(i+1)+']':(zh?'满级':'MAX'),x+56,520,295,gold,!!ok);
	});
	for(let i=0;i<2;i++){
		const cost=[160,260][i],lock=levelAtShop<i+7;
		const state=lock?'Lv.'+(7+i):s.charms[i]?zh?'生效中':'Active':cost+'  ['+(i+3)+']';
		const name=(zh?['听潮铃  +0.35 秒','流光玉佩  珍品 ×1.35']:['Bell · +0.35 s','Pendant · variants ×1.35'])[i];
		button('charm'+i,name+'    '+state,222+i*429,605,407,gold,!lock&&!s.charms[i]&&s.coins>=cost&&s.phase==='ready');
	}
	if(s.phase==='ready')button('gear',zh?'配置竿、饵、线  [G]':'Equip rod, bait & line  [G]',480,667,320,mint);
	else label(zh?'收竿后可购挂饰或配装':'Equip or buy charms between casts',640,690,18,brown,'center');
}
function catchCard(s) {
	const f=s.fish,meta=leaves[f.id],page=s.book[f.id],z=s.chinese;
	dayBook(s);
	plate(24,591,904,185,18,true);
	box(33,600,361,167,12,grad(600,767,'#102931','#16504b','#102e34'));
	const grade=titles[ranks[f.id]][z?0:1],form=editions[f.form];
	label(grade+'   ·   '+(z?form.name:form.title.toUpperCase())+'   ·   +'+f.xp+' XP',198,622,16,gold,'center');
	inscription(meta.name,197,656,32,milk);
	title(species[f.id].name,198,690,29,milk,'center');
	line('M53 714H374','#bdaf77',1.5);
	label(f.cm+' cm',56,739,23,milk);
	label(f.weight.toFixed(2)+' kg',213,739,23,milk,'center');
	coin(294,737,12);
	label('+'+f.value,372,738,24,gold,'right');
	const marks=[f.first?'初遇':f.longer?'新高':f.record?'日冠':'入册'];
	if(f.form)marks.push(form.name);
	if(f.unlocked)marks.push('得诗');
	marks.forEach((name,i)=>{
		const t=clamp((s.age-0.16-i*0.09)*7,0,1);
		if(!t)return;
		c.globalAlpha=t;
		seal(name,i===2?61:364,i===1?684:632,0.7+(1-t)*0.5);
		c.globalAlpha=1;
	});
	poemLine(page,meta,660,631,326);
	const finish=s.elapsed>=DAY||s.trial?.completed||s.trial?.bait===0;
	const resume=s.trial?(z?'抽取下一张牌':'Draw next card'):(z?'继续垂钓':'Keep fishing');
	button('continue',f.levelUp||s.lesson?(z?'查看新知':'Discover'):finish?(z?'查看结算':'Results'):resume,416,705,234);
	button('journal',z?'渔获与鱼诗谱  [J]':'Journal  [J]',669,705,233,mint);
	const gain=f.perfect?(z?'完美扬竿   +25%':'Perfect hook   +25%'):(z?'连钓   ×  ':'Streak   ×  ')+s.streak;
	const note=f.levelUp?'Lv.'+level(s.xp)+'   '+steps[level(s.xp)-1][z?1:2]:gain;
	place(941,170,-0.05);
	path('M-156 -24H-115L-106 -35H106L116 -24H156L143 0L156 24H116L106 35H-106L-115 24H-156L-143 0Z',ink,milk,3);
	title(z?'鱼获入篓！':'Landed!',0,-13,26,gold,'center');
	label(note+(f.bonus?'   +'+f.bonus:''),0,14,17,milk,'center');
	c.restore();
	if(s.age<0.32)buttons=[];
}
function summary(s) {
	overlay('Day complete','暮归',275,127,730,546,false);
	if(s.chinese) inscription('一竿收尽晚霞',640,247,38,ink);
	else title('A day on the water',640,247,34,ink,'center');
	const largest=s.log.find(f=>f.weight===s.record);
	if(largest) drawFish(largest.id,508,348,1.03,0,0,largest.form);
	else icon('fish',640,348,3,brown);
	const best=s.record.toFixed(2)+' kg', n=new Set(s.log.map(f=>f.id)).size;
	const value=s.chinese?'收入 '+s.total+' 金币     ·     最重 '+best:s.total+' earned     ·     '+best+' best';
	label(caught(s)+'     ·     '+value,640,442,23,ink,'center');
	const score=s.chinese?'鱼种  '+n+'/12   ·   额外奖励 +'+s.bonus+'   ·   单日最高  ':'Species '+n+'/12   ·   Bonuses +'+s.bonus+'   ·   Best day  ';
	label(score+Math.max(s.total,s.best),640,492,18,brown,'center');
	button('continue',s.chinese?'下一天  [Space]':'Next day  [Space]',379,543,258);
	button('journal',s.chinese?'回顾渔获  [J]':'Review log  [J]',653,543,250,mint);
	label(s.chinese?'明日保留余额、装备与鱼诗谱。':'Your coins, tackle and album carry over.',640,625,17,brown,'center');
}
function guide(s) {
	overlay('Lake guide','垂钓指南',215,85,850,630);
	label(s.chinese?'已暂停':'PAUSED',842,132,18,gold);
	const notes=s.chinese?[
		['选点','鼠标或方向键瞄准波圈，绿色准星表示鱼群活跃。'],
		['抛竿','按住空格或左键蓄力，指针进入绿区后松开。'],
		['扬竿','别急着提竿。出现 BITE 后，在金色弧段扬竿，增值 25%。'],
		['控线','按住增力，松开卸力。跟随绿区，收满金色进度条。'],
		['收藏','B 升级装备，J 看鱼诗谱。体长达标可得诗，精准落点易遇珍品。']
	]:[
		['Aim','Move the mouse or use ↑ ↓ to choose depth. Look for ripples.'],
		['Cast','Hold Space or click and hold. Release on green to hit your mark.'],
		['Strike','Ignore little taps. Press once on BITE. Gold gives +25% value.'],
		['Reel','Hold to raise tension. Ease off during surges. Follow green.'],
		['Trade','B opens the shop. Rod II unlocks the deep shelf. J opens the log.']
	];
	notes.forEach(([heading,tip],i) => {
		const y=222+i*63;
		if(s.chinese) inscription(heading,256,y,30,ink,'left');
		else title(heading,256,y,25,ink);
		label(tip,378,y,18,ink,'left',500);
		line('M252 '+(y+30)+'h774','#dcba77');
	});
	label(s.chinese?'起浪时按绿箭头方向带竿，按 A / D 或向该侧移动鼠标。':'Follow green arrows with A / D or a mouse sweep. Three required misses lose the fish.',640,554,17,brown,'center');
	label(s.chinese?'L 游历与奖励   ·   T 龙门试炼   ·   G 配装   ·   V 换画风   ·   M 声音   ·   每天 4 分钟':'L Travel   ·   T Trials   ·   G Gear   ·   V Art style   ·   M Sound   ·   4 min per day',640,588,17,brown,'center');
	button('language',s.chinese?'English  [C]':'切换中文  [C]',257,628,202,mint);
	button('help',s.chinese?'新手教学  [H]':'First cast  [H]',480,628,273,gold,s.phase==='ready'&&!s.trial);
	button('close',s.chinese?'返回湖边':'Back to the lake',778,628,240,mint);
}
function atlas(s) {
	const z=s.chinese;
	overlay('Travel journal','山水行旅',77,63,1126,674);
	label('Lv.'+level(s.xp)+'    ·    '+s.xp+' XP',906,110,21,gold,'center');
	label(z?'每尾渔获增加经验，等级与鱼诗谱一起保留。':'Each catch grants experience. Your level persists with the album.',640,186,20,ink,'center');
	lakes.forEach((lake,i)=>{
		const x=105+i*359,active=i===s.area,free=lake.xp<=s.xp;
		box(x,218,352,309,10,active?'#ffdb91':'#f3dfb9',active?teal:'#dbac66',3);
		c.drawImage(backdrop(0,i),0,0,1280,520,x+6,224,340,138);
		label(lake.zh+'   '+lake.en,x+176,390,21,ink,'center');
		label(z?lake.cn:lake.tip,x+176,424,17,brown,'center');
		const status=active&&!s.inside?(z?'当前水域':'Here'):free?(z?'前往':'Visit'):(z?'还差 ':'Need ')+(lake.xp-s.xp)+' XP';
		button('lake'+i,'['+(i+1)+']  '+status,x+22,456,308,active?mint:gold,free);
	});
	label(z?'随缘小赏   ·   当天自动领取':'Optional bonuses   ·   Paid automatically each day',640,566,20,ink,'center');
	milestones.forEach((m,i)=>{
		const x=110+356*i,done=s.awards.includes(i);
		box(x,596,346,55,9,done?teal:'#e9d2a1');
		label((z?['入篓 3 尾','钓到 5 种鱼','渔获值 500'][i]:['3 catches','5 species','500 catch value'][i])+'   +'+m.coins+(done?'  ✓':''),x+173,624,18,done?milk:ink,'center');
	});
	label(z?'1–3 选择水域   ·   Esc 返回':'1–3 choose a lake    ·    Esc back',440,695,17,brown,'center');
	button('ranks',z?'成长册  [U]':'Progress  [U]',799,670,323);
}
export function drawInterface(s) {
	buttons=[];
	const ui={plate,hit,button,title,icon,coin,overlay};
	if(s.inside){
		lodge(s,ui);
		if(!s.panel)return buttons;
	}else topBar(s);
	if(s.panel==='welcome'||s.panel==='ranks'){
		buttons=[];
		(s.panel==='welcome'?welcome:ranksPage)(s,ui);
		return buttons;
	}
	if(s.lesson)coaching(s,ui);
	else trialMeter(s,ui);
	if(s.reaction>0)return [];
	if (!s.inside&&s.phase!=='end' && s.phase!=='catch') {
		tackle(s);
		dayBook(s);
		controlDeck(s);
		strikeSignal(s);
		if(s.flashTime>0) {
			plate(472,104,390,50,16);
			label(s.chinese?notices[s.flash]||s.flash:s.flash,667,130,18,milk,'center');
		}
	}
	if (s.panel) {
		buttons=[];
		if (s.panel==='journal') journal(s);
		if (s.panel==='shop') shop(s);
		if (s.panel==='pause') guide(s);
		if (s.panel==='map') atlas(s);
		trialPanel(s,ui);
	} else if (s.phase==='catch') {
		buttons=[];
		catchCard(s);
	} else if(s.phase==='end') {
		buttons=[];
		summary(s);
	}
	return buttons;
}
