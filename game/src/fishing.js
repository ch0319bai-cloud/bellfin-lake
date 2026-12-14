import { leaves, editions, drawEdition, imprint, emptyBook, ranks, variants } from './collection.js';
import { has, boss, high, betweenCasts, onTrialCatch, finishTrial } from './trial.js';
import { lakes, level, xpFor, shopLv, showRanks } from './journey.js';
import { moveAngler } from './motion.js';

export const shoals = [
	{name:'Lily Bend', zh:'莲湾', x:523, y:552},
	{name:'Sun Channel', zh:'晴川', x:748, y:484},
	{name:'Blue Shelf', zh:'深潭', x:1030, y:438}
];
// 水域各自的出现权重，日出、正午、日落的偏好，最轻与最重体重，基础身价与挣扎强度。
export const species = [
	{name:'Pebble Perch', water:[8,2,0], sun:[4,3,2], kg:[0.5,1.5], price:18, power:0},
	{name:'Ribbon Trout', water:[2,6,2], sun:[5,2,3], kg:[1.2,3.4], price:33, power:1},
	{name:'Ember Koi', water:[1,5,1], sun:[3,4,4], kg:[2.3,5.6], price:52, power:2},
	{name:'Mintfin Bass', water:[4,2,3], sun:[1,6,2], kg:[1.7,4.1], price:39, power:1},
	{name:'Velvet Catfish', water:[1,1,6], sun:[1,2,6], kg:[3.3,8.5], price:68, power:2},
	{name:'Crown Sunfish', water:[0,0,3], sun:[2,1,5], kg:[4,9.9], price:119, power:3},
	{name:'Lotus Goldfish', water:[5,1,0], sun:[3,5,1], kg:[0.12,0.55], price:29, power:0},
	{name:'Moon Crucian', water:[6,3,1], sun:[2,3,5], kg:[0.36,1.3], price:23, power:0},
	{name:'Peach Mandarin', water:[1,5,2], sun:[4,2,3], kg:[1.4,4.2], price:49, power:1},
	{name:'Star Ray', water:[0,1,4], sun:[1,5,2], kg:[2.8,8.2], price:82, power:2},
	{name:'Jade Arowana', water:[0,2,3], sun:[2,1,4], kg:[2.2,6.4], price:98, power:3},
	{name:'Iron Sturgeon', water:[0,0,3], sun:[4,1,2], kg:[5,15], price:124, power:3}
];
export const rods = [
	{name:'Willow', zh:'青柳竿', cost:0, reach:865, bonus:0},
	{name:'Kingfisher', zh:'翠羽竿', cost:80, reach:1050, bonus:0.035},
	{name:'Star Bamboo', zh:'星竹竿', cost:210, reach:1125, bonus:0.072}
];
export const baits = [
	{name:'Dough', zh:'麦香饵', cost:0, wait:1, luck:1},
	{name:'Glow Grub', zh:'萤光虫', cost:45, wait:0.75, luck:1.65},
	{name:'Moonfly', zh:'月影飞蝇', cost:120, wait:0.56, luck:2.8}
];
export const DAY = 240;
export const milestones=[
	{zh:'初有收获',en:'First haul',coins:15,goal:s=>s.log.length>=3},
	{zh:'五色鱼篓',en:'Five species',coins:40,goal:s=>new Set(s.log.map(f=>f.id)).size>=5},
	{zh:'满载而归',en:'500 catch value',coins:60,goal:s=>s.total>=500}
];
export function awardMilestones(s) {
	let bonus=0;
	milestones.forEach((m,i)=>{
		if(!s.awards.includes(i)&&m.goal(s)){
			s.awards.push(i);
			bonus+=m.coins;
		}
	});
	s.coins+=bonus;
	s.bonus+=bonus;
	return bonus;
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a,x));
export const minutes = s => 360 + Math.floor(s.elapsed / DAY * 780);
export function clockLabel(min) {
	return String(Math.floor(min / 60)).padStart(2,'0') + ':' + String(min % 60).padStart(2,'0');
}
export const season = s => s.elapsed < DAY * 0.31 ? 0 : s.elapsed < DAY * 0.69 ? 1 : 2;
export const castX = s => 420 + s.power * (rods[s.rod].reach - 420);
export const zone = x => x < 635 ? 0 : x < 900 ? 1 : 2;
export const castY = (s,x) => clamp(576 - (x-420) * 0.23 + s.angle, 398, 600);
export function precision(s,x,y) {
	const p = shoals[zone(x)];
	return Math.hypot((p.x-x)/76, (p.y-y)/46) < (has(s,'net')?1.7:1);
}

export function newDay(last) {
	return {
		day:(last?.day || 0)+1, coins:last?.coins || 0, rod:last?.rod || 0, bait:last?.bait || 0,
		line:last?.line??0,ownedRod:last?.ownedRod??0,ownedBait:last?.ownedBait??0,
		trial:null,loan:last?.loan??[1,1,1],cursor:-1,tug:null,awards:[],bonus:0,
		xp:last?.xp??0,area:last?.area??0,charms:last?.charms??[false,false],lesson:false,
		best:Math.max(last?.best || 0, last?.total || 0), muted:last?.muted || false,
		total:0, log:[], started:false, elapsed:0, time:0, phase:'ready', age:0, panel:'',
		aim:748, angle:-16, power:0, down:false, flash:'', flashTime:0, page:0, selection:0,
		float:{x:748,y:484,base:484,v:0}, waves:[], sounds:[], fish:null,
		streak:0, record:0, perfect:false, landing:0, pose:null, escaped:false, reaction:0,shelf:0,
		book:last?.book || emptyBook(), focus:last?.focus??0, form:last?.form??0,
		saved:last?.saved??true, chinese:last?.chinese??false, scene:null
	};
}

function enter(s, phase, sound) {
	s.phase = phase;
	s.age = 0;
	if (sound) s.sounds.push(sound);
}

function flash(s, text) {
	s.flash = text;
	s.flashTime = 1.8;
}

export function buy(s, slot) {
	if (s.panel !== 'shop'||s.trial||!['ready','catch','end'].includes(s.phase)) return;
	if(slot>=2){
		if(s.phase!=='ready')return;
		const k=slot-2,price=[160,260][k];
		if(!price||s.charms[k]||s.coins<price||level(s.xp)<7+k)return;
		s.coins-=price;s.charms[k]=true;s.sounds.push('buy');
		return;
	}
	const key = slot === 0 ? 'rod' : 'bait';
	const owned=slot===0?'ownedRod':'ownedBait';
	const item = (slot === 0 ? rods : baits)[s[owned]+1];
	if (!item || item.cost > s.coins || level(s.xp)<shopLv[s[owned]+1]) {
		s.sounds.push('tap');
		return;
	}
	s.coins -= item.cost;
	s[key]=++s[owned];
	s.sounds.push('buy');
}

export function fishWeights(s,spot=s.spot,precise=s.precise) {
	const big=baits[s.bait].luck*(precise?1.7:0.7)*(s.rod===2?1.6:1)
		*(has(s,'giant')?2:1)*(boss(s)?2:1);
	return species.map((f,i)=>{
		if(!f.water[spot]||!lakes[s.area].fish.includes(i))return 0;
		const habitat=0.48+0.085*f.water[spot]+0.064*f.sun[season(s)];
		return [45,25,9,3][ranks[i]]*habitat*
			(high(f)?big:1)*(has(s,'atlas')&&!s.book[i].longest?4:1);
	});
}
// 蓄力表按实际落水判定采样，同一竿的落点、装备和试炼卡都参与预测，不提前抽鱼。
export function castGuide(s) {
	const range=rods[s.rod].reach-420,spot=zone(s.aim);
	let lo=1,hi=0;
	for(let j=0;j<=400;j++){
		const x=420+range*j/400;
		if(zone(x)!==spot||!precision(s,x,castY(s,x)))continue;
		lo=Math.min(lo,j/400);
		hi=j/400;
	}
	const target=clamp((s.aim-420)/range,0,1);
	const shoal=hi>lo;
	if(!shoal){
		lo=Math.max(0,target-0.035);
		hi=Math.min(1,target+0.035);
	}
	const weights=fishWeights(s,spot,shoal);
	const big=weights.reduce((n,w,i)=>n+(high(species[i])?w:0),0);
	return {lo,hi,shoal,target,odds:Math.round(100*big/weights.reduce((a,b)=>a+b,0))};
}
// 暗抽结果只用于计算难度。界面只能获取鱼影、拉力和浪向，入篓时才把结果交给日志。
const hooked=new WeakMap();
function chooseFish(s, random) {
	const weights=fishWeights(s);
	let draw = random() * weights.reduce((a,b) => a + b, 0);
	const id = Math.max(0, weights.findIndex(w => (draw -= w) < 0));
	const kind = species[id];
	const size = random() ** ((s.precise ? 0.82 : 1.6)*(has(s,'heavy')?0.54:1));
	const weight = +(kind.kg[0] + (kind.kg[1]-kind.kg[0]) * size).toFixed(2);
	// 同种鱼的体重近似与体长三次方成正比。实际长度用游戏鱼种自身的尺度估算。
	const cm=Math.round(leaves[id].base * Math.cbrt(weight/kind.kg[0]));
	const odds=(has(s,'pearl')?2:1)*(s.charms[1]?1.35:1);
	const form=variants(id)>1?drawEdition(random()/odds,s.precise,s.bait):0;
	const value=Math.round(kind.price*(0.88+0.67*size)*editions[form].rate);
	return {id,weight,cm,form,value,size,strength:kind.power};
}

function ripple(s, force) {
	s.waves.push({x:s.float.x, y:s.float.base, born:s.time, force});
}

function escape(s, reason) {
	s.escaped=true;
	s.streak = 0;
	s.down = false;
	s.fish = null;
	s.tug=null;
	ripple(s, 0.9);
	flash(s, reason);
	enter(s, 'ready', 'lost');
	if(s.trial){
		betweenCasts(s,false,s.elapsed>=DAY);
		s.reaction=0.92;
	}
}

export function perfectWidth(s) {
	return 0.17+(s.line===0?0.045:0)+(has(s,'gold')?0.1:0);
}

export function press(s) {
	if(s.scene) {
		s.scene=null;
		s.down=false;
		return;
	}
	if (s.inside || s.panel || s.down) return;
	s.down = true;
	switch (s.phase) {
		case 'ready':
			s.escaped=false;
			s.power = 0;
			s.castMark=castGuide(s);
			s.flashTime = 0;
			enter(s, 'charge', 'tap');
			break;
		case 'wait':
			escape(s,'Too early!  Wait for BITE');
			break;
		case 'bite':
			s.perfect = Math.abs(s.age/s.window - 0.38) < perfectWidth(s);
			s.landing = (s.perfect ? 0.19 : 0.05)+(s.precise&&has(s,'head')?0.28:0);
			s.tension = 0.44;
			s.risk = 0;
			s.pull = 0;
			s.center = 0.5;
			s.band = (0.178 - s.tug.strength*0.016 + [0.055,0.025,0][s.rod])
				*(has(s,'band')?1.4:1)*(has(s,'risk')?0.8:1);
			s.run = 0;
			s.jump = 0;
			ripple(s, 1.7);
			enter(s, 'hook', 'hook');
			break;
		case 'catch':
			if (s.age > 0.32) {
				const news=s.fish.levelUp,learn=s.lesson,first=s.fish.startLevel+1;
				s.lesson=false;
				s.fish = null;
				if(s.trial) {
					enter(s,'ready');
					betweenCasts(s,true,s.elapsed>=DAY);
				} else enter(s, s.elapsed >= DAY ? 'end' : 'ready', 'tap');
				if(news||learn){
					const page=learn?1:first;
					showRanks(s,page,true);
					s.toRead=Array.from({length:level(s.xp)-page},(_,i)=>page+i+1);
				}
			}
			break;
		case 'end':
			Object.assign(s,newDay(s),{inside:true});
			break;
	}
}

export function release(s) {
	s.down = false;
	if (!s.panel && s.phase === 'charge') {
		if(s.trial) {
			s.trial.bait--;
			s.trial.casts++;
			s.trial.refunded=false;
		}
		s.started = true;
		const x = castX(s), y = castY(s,x);
		s.spot = zone(x);
		s.precise = precision(s,x,y);
		s.castMark=castGuide(s);
		s.float = {x,y,base:y,v:0};
		s.origin={pose:s.pose&&{...s.pose},time:s.time};
		enter(s,'cast','cast');
	}
}

function landFish(s) {
	const f = s.fish=hooked.get(s.tug);
	hooked.delete(s.tug);
	s.tug=null;
	f.when = minutes(s);
	f.area=s.area;
	const start=level(s.xp);
	f.startLevel=start;
	f.xp=xpFor(ranks[f.id],f.form);
	s.xp+=f.xp;
	f.levelUp=start!==level(s.xp);
	if(f.levelUp)s.sounds.push('victory');
	f.spot = s.spot;
	f.perfect = s.perfect;
	f.value = Math.round(f.value * (s.perfect ? 1.25 : 1));
	f.record = f.weight > s.record;
	s.record = Math.max(s.record, f.weight);
	s.total += f.value;
	s.coins += f.value;
	if(s.trial)onTrialCatch(s,f);
	s.streak++;
	imprint(s.book,f);
	s.focus=f.id;
	s.form=f.form;
	s.log.unshift(f);
	f.bonus=awardMilestones(s);
	if(s.trial) s.trial.extras+=f.bonus;
	s.down = false;
	enter(s,'catch','land');
	if(f.form) showTreasure(s);
}

export function showTreasure(s) {
	if(s.scene || !s.form || !s.book[s.focus].counts[s.form]) return;
	if(s.phase!=='catch' && s.panel!=='journal') return;
	s.scene={id:s.focus,form:s.form,age:0};
	s.sounds.push(s.form===1?'gilded':'prism');
}

// 鱼起浪先给方向预告，再开放反向带竿。方向是玩家应该向哪边带竿。
export const sweet=0.05;
export function parryOpen(s) {
	return s.phase==='fight'&&s.tug?.direction&&s.tug.clock>=0.35&&s.tug.clock<0.35+s.tug.span;
}
export function steer(s,direction) {
	if(s.panel||!parryOpen(s)||Math.abs(direction)!==1)return;
	settleWave(s,s.tug.direction===direction);
}
function settleWave(s,hit) {
	const u=s.tug;
	if(hit&&s.pose)s.pose.sweep=u.direction;
	u.direction=0;
	u.clock=-0.84;
	u.note=hit?1:-1;
	u.clean=hit&&Math.abs(s.tension-s.center)<=sweet;
	if(hit) {
		u.blocks++;
		s.risk=0;
		s.tension=s.center;
		s.landing=Math.min(0.99,s.landing+(u.clean?0.23:0.15));
		s.sounds.push('parry');
	} else {
		if(s.lesson){
			u.clock=-0.25;
			return;
		}
		u.misses++;
		s.landing=Math.max(0,s.landing-0.10);
		s.tension=clamp(s.tension+0.12,0,1);
		s.sounds.push('nibble');
		if(u.required&&u.misses>=3)escape(s,'Three surges missed');
	}
}
function waveDuel(s,dt,random) {
	const t=s.tug;
	t.clock+=dt;
	if(!t.direction&&t.clock>=0&&(!t.blocks||t.blocks<t.required)) {
		t.direction=random()<0.5?-1:1;
		t.note=0;
	}
	if(t.direction&&t.clock>=t.span+0.35) settleWave(s,false);
}

// 鱼加速会拖高张力，绿区随挣扎偏移。越界先消耗容错时间，回到安全区可恢复。
function fight(s, dt,random) {
	waveDuel(s,dt,random);
	if(!s.tug)return;
	const {strength,offset}=s.tug;
	const cycle = s.age * (2.5 + strength*0.37) + offset;
	// 莲湾长涌，晴川急浪，深潭每轮有第二股回流。
	const wave=Math.sin(cycle);
	s.pull = Math.max(0,wave)**(s.spot===0?2:3);
	if(s.spot===2&&wave<0)s.pull=0.66*wave**6;
	s.center = 0.5 + 0.09*Math.sin(cycle*0.64) - s.pull*0.055;
	const shock=(s.line===1?0.5:1)*(has(s,'calm')?0.4:1);
	const velocity = (s.down ? 0.40 : -0.335) + s.pull*(0.19+strength*0.077)*shock - 0.023*strength;
	s.tension = clamp(s.tension + velocity * dt,0,1);
	const safe = Math.abs(s.tension-s.center) <= s.band;
	const extreme = s.tension < 0.085 || s.tension > 0.915;
	s.risk = Math.max(0, s.risk + dt * (extreme ? 1 : -1.5));
	if (s.risk > (s.line===2?1.16:0.56)) {
		if(has(s,'guard')&&!s.tug.saved) {
			s.tug.saved=true;
			s.tension=s.center;
			s.risk=0;
			s.sounds.push('bell');
			flash(s,s.chinese?'定海 · 鱼线已回中':'Sea Anchor · Line rescued');
		} else return escape(s, s.tension > 0.5 ? 'Line snapped!  Ease off' : 'Slack line!  Hold to reel');
	}
	const speed=(s.rod===1?1.25:1)*(has(s,'swift')?1.35:1);
	s.landing = Math.max(0, s.landing + dt * (safe ? speed/(3.35 + strength*0.76) : -0.052));
	s.run = (s.run + dt*(1.55+strength*0.16)) % Math.PI;
	s.jump = Math.sin(s.run);
	if (s.run < dt*2.1) {
		ripple(s,1.45);
		s.sounds.push('splash');
	}
	if(s.landing>=1) {
		if(s.tug.blocks>=s.tug.required)landFish(s);
		else s.landing=0.99;
	}
}

export function advance(s,dt,random = Math.random) {
	if(s.scene) {
		s.scene.age+=dt;
		if(s.scene.age>=3.8) s.scene=null;
		return;
	}
	// 试炼已经结算本竿，选牌或结算面板稍后出现，不消耗日照或鱼饵。
	if(s.reaction>0){
		s.reaction-=dt;
		s.age+=dt;
		moveAngler(s,dt);
		return;
	}
	if (s.panel) return;
	if(s.inside)s.started=true;
	s.time += dt;
	s.age += dt;
	if(s.age>1.65)s.escaped=false;
	const reading=s.phase==='fight'&&s.lesson&&(parryOpen(s)||s.tension>0.79&&s.down||s.tension<0.23&&!s.down);
	moveAngler(s,dt,reading);
	s.flashTime = Math.max(0,s.flashTime-dt);
	while (s.waves.length && s.time-s.waves[0].born > 1.6) s.waves.shift();
	if (s.started && !s.lesson && !['catch','end'].includes(s.phase)) {
		if(s.trial?.daylight>0)s.trial.daylight=Math.max(0,s.trial.daylight-dt);
		else s.elapsed = Math.min(DAY,s.elapsed+dt);
		if (s.elapsed >= DAY && !['hook','fight','bite'].includes(s.phase)) {
			if(s.inside&&!s.log.length){
				Object.assign(s,newDay(s),{inside:true,time:s.time});
				return;
			}
			s.inside=false;
			s.down = false;
			s.tug=null;
			if(s.trial) return finishTrial(s,'sunset');
			return enter(s,'end','bell');
		}
	}
	const b = s.float;
	switch (s.phase) {
		case 'charge':
			s.power = (1-Math.cos(s.age*2.55))/2;
			if(s.lesson) {
				const {lo,hi,target:aim}=s.castMark;
				const target=clamp(aim,lo,hi);
				if(s.power>=target){s.power=target;s.age=Math.acos(1-2*target)/2.55;}
			}
			break;
		case 'cast':
			if (s.age < 0.62) break;
			b.v = 155;
			{
				const f=chooseFish(s,random);
				const strength=ranks[f.id]+f.form*0.76+f.size*0.36+(boss(s)?1:0);
				const required=Math.min(4,Math.max(0,ranks[f.id]-1)+f.form+(boss(s)?2:0));
				s.tug={strength,offset:random()*Math.PI*2,saved:false,required:s.lesson?1:required,blocks:0,misses:0,
					clock:-0.38,direction:0,note:0,span:Math.max(0.84,1.76-strength*0.15)};
				hooked.set(s.tug,f);
			}
			s.delay = (2.7+random()*2.6)*baits[s.bait].wait*(s.precise ? 0.72 : 1);
			s.tease = s.delay * 0.55;
			ripple(s,1);
			if (s.precise) flash(s,'On the shoal!  Faster bite');
			enter(s,'wait','splash');
			break;
		case 'wait':
			if (s.age >= s.tease) {
				b.v += 78;
				s.tease = Infinity;
				ripple(s,0.5);
				s.sounds.push('nibble');
			}
			if (s.age >= s.delay) {
				s.window = 1.55 - 0.14*s.tug.strength + [0.4,0.06,-0.08][s.bait]+(has(s,'bell')?0.6:0)+(s.charms[0]?0.35:0);
				b.v = 170;
				ripple(s,1.35);
				s.flashTime = 0;
				enter(s,'bite','bite');
			}
			break;
		case 'bite':
			if(s.lesson)s.age=Math.min(s.age,s.window*0.38);
			if (s.age > s.window) escape(s,'Missed!  Strike when the float dives');
			break;
		case 'hook':
			s.jump = Math.sin(Math.PI*s.age/1.04);
			if (s.age >= 1.04) {
				s.jump = 0;
				ripple(s,1.5);
				enter(s,'fight','splash');
			}
			break;
		case 'fight':
			if(!reading)fight(s,dt,random);
			break;
	}
	// 浮漂以波面为平衡点，啄饵和咬钩只施加冲量或向下拉力。
	const depth = (s.phase==='bite' ? 13 : 0) + 2.2*Math.sin(s.time*4.2);
	b.v += ((b.base + depth - b.y)*125 - b.v*7)*dt;
	b.y += b.v*dt;
}
