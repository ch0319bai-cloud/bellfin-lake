import { level, trialLv, showRanks } from './journey.js';
// 自由垂钓和龙门试炼共享钓技。试炼只借用装备，不改动商店购买记录。
export const FEE=40, PURSE=120, START_BAIT=5, GATES=[4,10];
export const equipment=[
	[
		['青柳竿','Willow','近水 · 控线绿区最宽','Short · widest green'],
		['翠羽竿','Kingfisher','50 米 · 收线快 25%','50 m · reel 25% faster'],
		['星竹竿','Star Bamboo','55 米 · 大鱼权重 ×1.6','55 m · big fish ×1.6']
	],[
		['麦香饵','Dough','咬钩多 0.4 秒','+0.4 s to strike'],
		['萤光虫','Glow Grub','等待少 25% · 偏好珍品','25% faster · rarer forms'],
		['月影飞蝇','Moonfly','大鱼权重 ×2.8 · 咬钩短','Big fish ×2.8 · brief bite']
	],[
		['素丝线','Silk','完美扬竿区加宽','Wider perfect arc'],
		['春藤线','Ivy','鱼冲刺的拉力减半','Halves surge force'],
		['玄铁线','Iron','极限张力容错多 0.6 秒','+0.6 s before line loss']
	]
];
// 每张牌只能选一次。补给按触发次数封顶，不能通过故意跑鱼无限续饵。
export const cards=[
	['rice',0,'满仓','Full Creel','立刻补充 2 份鱼饵','Gain 2 bait now.'],
	['knot',0,'回风结','Safety Knot','下次失手返还 1 份饵','Recover bait on one miss.'],
	['dew',0,'露凝','Dewfall','下次完美扬竿入篓返 1 饵','Next perfect catch refunds bait.'],
	['hour',0,'留霞','Last Light','本局日晷停驻 25 秒','Freeze the clock for 25 s.'],
	['guard',0,'定海','Sea Anchor','每竿首次濒临脱钩自动回中','Rescue the line once per cast.'],
	['net',0,'聚水','Wide Net','精准落点范围扩大 70%','Shoal radius grows by 70%.'],
	['band',1,'柔波','Still Water','控线绿区加宽 40%','Green zone grows by 40%.'],
	['swift',1,'飞梭','Fast Spool','收线速度提升 35%','Reel 35% faster.'],
	['bell',1,'听铃','Bell Echo','咬钩窗口延长 0.6 秒','Gain 0.6 s to strike.'],
	['gold',1,'流光','Sundial','完美扬竿区两侧各加 10%','Perfect arc grows both ways.'],
	['head',1,'破浪','Wave Rider','精准落点起钓进度增加 28%','On target, start 28% closer.'],
	['calm',1,'止澜','Quiet Tide','冲刺拉力再减 60%','Surge force falls by 60%.'],
	['giant',2,'引龙','Dragon Call','大鱼与巨物的出现权重翻倍','Double big fish spawn weight.'],
	['pearl',2,'流霞','Pearl Dust','鎏金与流彩出现概率翻倍','Double rare form odds.'],
	['atlas',2,'寻踪','Wayfinder','未收藏鱼种出现权重 ×4','Unseen species weight ×4.'],
	['shoal',2,'点水','Ripple','命中鱼群并入篓多得 1 印','On-target catch grants +1 seal.'],
	['verse',2,'妙手','Fine Stroke','完美扬竿入篓多得 1 印','Perfect catch grants +1 seal.'],
	['chain',2,'连舟','Fleet','连续钓获从第二尾起多 1 印','Streak of 2 or more gives +1.'],
	['heavy',2,'丰泽','Deep Roots','鱼体偏大，更容易解锁题诗','Larger fish for poem goals.'],
	['risk',2,'险滩','Rapids','绿区缩窄 20% · 每尾多 1 印','20% less green. +1 per catch.']
].map(([id,family,zh,en,tip,hint])=>({id,family,zh,en,tip,hint}));
export const cardById=Object.fromEntries(cards.map(c=>[c.id,c]));
export const has=(s,id)=>s.trial?.picks.includes(id)??false;
export const gate=s=>s.trial.score>=GATES[1]?3:s.trial.score>=GATES[0]?2:1;
export const boss=s=>!!s.trial&&gate(s)===3;
export const high=f=>f.power>=2;
export const gearOf=s=>[s.rod,s.bait,s.line];
export function openSetup(s,loan) {
	if(s.trial||s.scene||s.phase!=='ready'||s.panel||loan&&s.inside) return;
	if(loan&&level(s.xp)<trialLv)return showRanks(s,trialLv);
	s.setup=loan?[...s.loan]:gearOf(s);
	s.row=0;
	s.panel=loan?'entry':'gear';
	s.sounds.push('tap');
}
export function unlocked(s,row,col) {
	return s.panel==='entry'||row===2||col<=(row===0?s.ownedRod:s.ownedBait);
}
export function selectGear(s,row,col) {
	if(!['gear','entry'].includes(s.panel)||!equipment[row]?.[col]||!unlocked(s,row,col)) return;
	s.row=row;
	s.setup[row]=col;
	s.sounds.push('tap');
}
function equip(s,items) {
	[s.rod,s.bait,s.line]=items;
	s.aim=Math.min(s.aim,[865,1050,1125][s.rod]);
}
export function confirmSetup(s,random=Math.random) {
	if(s.phase!=='ready'||s.trial) return;
	if(s.panel==='gear') {
		equip(s,s.setup);
		s.panel='';
		s.sounds.push('buy');
	} else if(s.panel==='entry'&&s.coins>=FEE&&level(s.xp)>=trialLv) {
		s.coins-=FEE;
		s.escaped=false;
		s.trial={back:gearOf(s),bait:START_BAIT,score:0,casts:0,hits:0,streak:0,earned:0,
			picks:[],hand:[],used:[],rerolls:1,delta:0,reason:'',completed:false,extras:0,daylight:0};
		s.loan=[...s.setup];
		equip(s,s.setup);
		draft(s,random);
	}
}
// 每手尽量同时出现补给、控线和渔获。进入守关战后移除纯计分卡。
function draft(s,random,reroll=false) {
	const r=s.trial;
	const available=cards.filter(card=>!has(s,card.id)&&
		!(boss(s)&&['risk','chain','verse','shoal'].includes(card.id))&&
		!(card.id==='atlas'&&s.book.every(p=>p.longest))&&
		!(card.id==='hour'&&s.elapsed<25)&&
		!(card.id==='dew'&&boss(s)));
	const fresh=available.filter(v=>!r.hand.includes(v.id));
	const pool=fresh.length>=3?fresh:available;
	r.hand=[];
	for(const family of [0,1,2]) {
		const choices=pool.filter(v=>v.family===family&&!r.hand.includes(v.id));
		const bucket=choices.length?choices:pool.filter(v=>!r.hand.includes(v.id));
		r.hand.push(bucket[Math.floor(random()*bucket.length)].id);
	}
	s.panel='draft';
	s.cursor=-1;
	s.sounds.push(reroll?'tap':'deal');
}
export function redraw(s,random=Math.random) {
	if(s.panel!=='draft'||!s.trial?.rerolls)return;
	s.trial.rerolls--;
	draft(s,random,true);
}
export function takeCard(s,slot) {
	const r=s.trial;
	if(s.panel!=='draft'||!r?.hand[slot])return;
	const id=r.hand[slot];
	s.escaped=false;
	s.reaction=0;
	r.picks.push(id);
	if(id==='rice') r.bait+=2;
	if(id==='hour') r.daylight=25;
	if(id==='rice'||id==='hour')r.used.push(id);
	s.panel='';
	s.down=false;
	s.sounds.push('buy');
}

export function onTrialCatch(s,f) {
	const r=s.trial;
	r.hits++;
	r.streak++;
	r.earned+=f.value;
	if(boss(s)) {
		r.completed=true;
		return;
	}
	const last=gate(s);
	r.delta=1+Number(f.strength>=2)+Number(f.perfect)+Number(f.form>0)
		+Number(has(s,'shoal')&&s.precise)+Number(has(s,'verse')&&f.perfect)
		+Number(has(s,'chain')&&r.streak>=2)+Number(has(s,'risk'));
	r.score+=r.delta;
	if(last===1&&gate(s)>1) r.rerolls++;
	if(f.perfect) refund(s,'dew');
}
function refund(s,id) {
	const r=s.trial;
	if(has(s,id)&&!r.used.includes(id)){
		r.used.push(id);
		r.bait++;
		r.refunded=true;
	}
}
export function finishTrial(s,reason) {
	const r=s.trial;
	if(!r||r.reason)return;
	r.reason=reason;
	if(reason==='win') s.coins+=PURSE;
	s.panel='result';
	s.phase='ready';
	s.tug=null;
	s.fish=null;
	s.down=false;
	s.sounds.push(reason==='win'?'victory':'bell');
}
// 最后一份饵也能过关。先结算整次抛投、返饵和守关战，再判定日落和断粮。
export function betweenCasts(s,success,sunset,random=Math.random) {
	const r=s.trial;
	if(!success) {
		r.streak=0;
		r.delta=0;
		refund(s,'knot');
	}
	if(r.completed) finishTrial(s,'win');
	else if(sunset) finishTrial(s,'sunset');
	else if(!r.bait) finishTrial(s,'empty');
	else draft(s,random);
}
export function leaveTrial(s,sunset) {
	if(s.panel!=='result'||!s.trial?.reason)return;
	equip(s,s.trial.back);
	s.escaped=false;
	s.reaction=0;
	s.trial=null;
	s.panel='';
	s.phase=sunset?'end':'ready';
	s.down=false;
	s.flashTime=0;
	s.age=0;
}
