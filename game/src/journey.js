// 经验由真实鱼拓计数推导，跨日、重载以及旧图册迁移都不会重复奖励。
export const lakes=[
	{zh:'听澜湖',en:'Bellfin Lake',xp:0,fish:[0,1,2,3,4,6,7,8],
		cn:'峰林秋水 · 红帆与古塔',tip:'Karst peaks and autumn sails'},
	{zh:'竹海峡',en:'Bamboo Gorge',get xp(){return steps[2][0]},fish:[0,1,2,3,6,8,9,10],
		cn:'丹崖曲水 · 石桥与萤火',tip:'Red cliffs and fireflies'},
	{zh:'雪岭天池',en:'Snowcrest',get xp(){return steps[5][0]},fish:[1,3,4,5,7,8,11],
		cn:'雪峰蓝湾 · 冰岸与飞雪',tip:'Snow spires and ice shelves'}
];
export const xpFor=(rank,form)=>10+rank*3+form*5;
export function experience(book,ranks) {
	return book.reduce((n,p,i)=>n+p.counts.reduce((sum,count,j)=>sum+count*xpFor(ranks[i],j),0),0);
}
// 解锁表同时驱动等级、商品限购、试炼入口和解锁说明。表中编号从 1 级开始。
export const steps=[
 [0,'初临听澜','First cast','起竿前按 G 配装，三种线分别强化扬竿、卸力、防断。','G equips lines for timing, surges or snap protection.',
 'J 看鱼拓。钓够体长可题诗，珍品入册后按 R 回看。','J opens prints. Long fish earn poems. R replays rare forms.'],
 [150,'渔具铺开张','Tackle shop','B 购翠羽竿（80），可达深潭，收线快 25%。','B buys Kingfisher (80). Reach deep water and reel 25% faster.',
 '萤光虫（45）少等 25%，也更容易遇到珍品。','Glow Grub (45) cuts waits by 25% and favors rare forms.'],
 [390,'竹海峡','Bamboo Gorge','L → 2 出发。竹林丹崖之间新增两种独有鱼。','L then 2 to travel. Two species live only in this gorge.',
 '试试午间的深潭与黄昏的晴川。','Try the deep shelf at noon and the channel at dusk.'],
 [750,'龙门试炼','Dragon Gate','T 入场，40 金币换 5 份饵。每竿前三选一，R 换牌。','T starts a 40-coin run. Five bait. Draft each cast. R redraws.',
 '攒 10 潮印再钓起守关鱼，奖励 120。饵尽或日落结束。','Earn 10 seals, then land the guardian for 120 before dusk.'],
 [1260,'星竹与月影','Master tackle','B 逐档购买星竹竿（210），远投可达 55 米。','B upgrades in order. Star Bamboo (210) casts up to 55 m.',
 '月影飞蝇（120）大鱼权重 ×2.8，需更快扬竿。','Moonfly (120) gives big fish ×2.8 weight but less strike time.'],
 [1980,'雪岭天池','Snowcrest','L → 3 前往冰湖。两种独有传说鱼在深潭出没。','L then 3. Two local legends dwell in deep glacial water.',
 '带上远投竿，早晚各试一次。传说鱼要连续应对起浪。','Bring a long rod at dawn or dusk. Expect several surges.'],
 [2970,'听潮铃','Tide Bell','B → 3 购入听潮铃（160），咬钩时间增加 0.35 秒。','B then 3 buys a Tide Bell (160) for 0.35 s more strike time.',
 '购买后自动生效，试炼中也能使用。','Always active once bought, including in trials.'],
 [4320,'流光玉佩','Jade Pendant','B → 4 购入玉佩（260），珍品外观概率 ×1.35。','B then 4 buys a pendant (260) for ×1.35 rare form odds.',
 '与听潮铃同时生效。仅珍稀和传说鱼会出现珍品外观。','Stacks with the bell. Only Rare and Legend fish have variants.']
];
export const level=xp=>steps.filter(v=>xp>=v[0]).length;
// 旧档只补齐已经解锁的级差，随后按新版的门槛继续成长。
export function carry(xp,credit){
	if(!xp)return 0;
	const old=[0,25,50,75,100,145,210,300];
	const i=old.findLastIndex(v=>xp>=v);
	return Number.isSafeInteger(credit)&&credit>=0?credit:steps[i][0]-old[i];
}
export const shopLv=[1,2,5];
export const trialLv=4;
export function showRanks(s,n=level(s.xp),news=false) {
	s.rankPage=n;s.news=news;s.resume=s.panel;s.panel='ranks';s.down=false;
}
export function travel(s,i) {
	if(s.phase!=='ready'||s.trial||s.panel!=='map'||!lakes[i]||s.xp<lakes[i].xp)return;
	s.inside=false;
	s.area=i;
	s.waves=[];
	s.flashTime=0;
	s.panel=s.first?'welcome':'';
	s.sounds.push('deal');
}

export function returnHome(s){
	if(s.trial||s.lesson||s.phase!=='ready'||s.panel||s.scene)return;
	s.inside=true;
	s.shelf=0;
	s.down=s.escaped=false;
	s.flashTime=0;
	s.sounds.push('tap');
}
