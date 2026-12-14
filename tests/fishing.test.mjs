import test from 'node:test';
import assert from 'node:assert/strict';
import { leaves, emptyBook, drawEdition, imprint, restoreBook, variants, formCount, ranks } from '../game/src/collection.js';
import { newDay, press, release, advance, buy, species, season, DAY, minutes, precision, showTreasure, steer, parryOpen, fishWeights, awardMilestones, castGuide, castY, shoals, rods, zone, sweet } from '../game/src/fishing.js';
import { openSetup,selectGear,confirmSetup,redraw,takeCard,leaveTrial,finishTrial,FEE,PURSE,gate,cards,betweenCasts } from '../game/src/trial.js';
import { lakes, experience, level, travel, steps, xpFor, carry, returnHome } from '../game/src/journey.js';
import { scores, measure, song } from '../game/src/score.js';
import { trophies } from '../game/src/lodge.js';
import { stance } from '../game/src/motion.js';

const dt=1/120;
test('蓄力绿区、落点与实际判定一致，聚水拓宽窗口，换竿改变所需力度',()=>{
  const s=newDay();
  for(const [i,p] of shoals.entries()){
    s.aim=p.x;
    s.angle=p.y-576+(p.x-420)*0.23;
    let previous=1;
    for(const [rod,r] of rods.entries()){
      if(r.reach<p.x)continue;
      s.rod=rod;
      const g=castGuide(s);
      assert.ok(g.shoal&&g.target<previous&&g.target>=g.lo&&g.target<=g.hi);
      previous=g.target;
      for(let k=0;k<=400;k++){
        const x=420+(r.reach-420)*k/400;
        assert.equal(k/400>=g.lo&&k/400<=g.hi,zone(x)===i&&precision(s,x,castY(s,x)));
      }
      s.trial={picks:['net'],score:0};
      const wide=castGuide(s);
      assert.ok(wide.hi-wide.lo>g.hi-g.lo);
      s.trial=null;
    }
  }
  s.aim=523;s.angle=-146;
  assert.equal(castGuide(s).shoal,false);
});
test('新手教程即使瞄在鱼群边缘，力度也停在可命中的绿区内',()=>{
  const s=Object.assign(newDay(),{lesson:true,aim:636,angle:-16});
  press(s);
  frames(s,240);
  const {lo,hi,target}=s.castMark;
  assert.ok(target<lo&&s.power>=lo&&s.power<=hi);
  release(s);
  assert.equal(s.precise,true);
});
test('蓄力时显示鱼群统计概率，鱼种保持未知，释放后保留这一竿的标记',()=>{
  const s=newDay(),g=castGuide(s);
  s.rod=2;
  s.bait=2;
  const boosted=castGuide(s);
  assert.ok(boosted.odds>g.odds);
  press(s);
  s.power=boosted.target;
  release(s);
  assert.equal(s.precise,true);
  until(s,'bite');
  const weights=fishWeights(s);
  const sum=weights.reduce((a,b)=>a+b,0);
  const large=weights.reduce((t,w,i)=>t+(species[i].power>=2?w:0),0);
  assert.equal(boosted.odds,Math.round(100*large/sum));
  assert.deepEqual(s.castMark,boosted);
  assert.equal(s.fish,null);
  assert.equal('id' in s.castMark,false);
});
test('化浪按带竿瞬间的张力给进度，普通化浪和金心化浪不可重复领取',()=>{
  for(const [delta,gain] of [[0,0.23],[sweet+0.01,0.15]]){
    const s=newDay();
    targetCast(s,2);
    strike(s);
    for(let i=0;i<130&&!parryOpen(s);i++)advance(s,dt);
    assert.ok(parryOpen(s));
    s.tension=s.center+delta;
    const start=s.landing,dir=s.tug.direction;
    steer(s,dir);
    steer(s,dir);
    assert.equal(s.tug.blocks,1);
    assert.equal(s.tug.clean,delta===0);
    assert.equal(s.tension,s.center);
    assert.ok(Math.abs(s.landing-start-gain)<1e-9);
  }
});
test('深潭负半周期仍有回流，晴川无回流，莲湾的推力持续更久',()=>{
  const s=newDay();
  targetCast(s,2);
  strike(s);
  const pull=(spot,cycle)=>{
    s.spot=spot;
    s.tug.offset=cycle-(s.age+dt)*(2.5+s.tug.strength*0.37);
    advance(s,dt);
    return s.pull;
  };
  assert.equal(pull(1,-Math.PI/2),0);
  assert.ok(pull(2,-Math.PI/2)>0.6);
  assert.ok(pull(0,0.45)>pull(1,0.45));
});
function frames(s,n) {
  for(let i=0;i<n;i++)advance(s,dt,()=>0.45);
}
test('每级所需经验严格递增，普通鱼第十五尾才到二级，收藏计数跨日不重复',()=>{
  const book=emptyBook(),base=ranks.indexOf(0);
  const gaps=steps.slice(1).map(([xp],i)=>xp-steps[i][0]);
  assert.deepEqual(gaps,[150,240,360,510,720,990,1350]);
  assert.ok(gaps.every((n,i)=>!i||n>gaps[i-1]));
  for(let i=0;i<=15;i++){
    book[base].counts[0]=i;
    const xp=experience(book,ranks);
    assert.equal(xp,10*i);
    assert.equal(level(xp),i===15?2:1);
    assert.equal(carry(xp,0),0);
  }
  assert.ok(5*xpFor(Math.max(...ranks),2)<steps[1][0]);
});
test('旧档只迁移一次，原先开通的水域、试炼、商店不会被重新锁上',()=>{
  for(const [i,old] of [0,25,50,75,100,145,210,300].entries()){
    const credit=carry(old,undefined);
    assert.equal(old+credit,steps[i][0]);
    assert.equal(carry(old+45,credit),credit);
    assert.equal(level(old+credit),i+1);
  }
  assert.equal(carry(0,4020),0);
});
test('在家计时，菜单暂停，无渔获跨日仍能触发首次教学，换装和返家保留时间',()=>{
  const s=Object.assign(newDay(),{inside:true,first:true});
  press(s);release(s);frames(s,20);
  assert.equal(s.phase,'ready');
  const start=s.elapsed;
  assert.ok(start>0);
  openSetup(s,false);
  selectGear(s,2,2);
  frames(s,60);
  assert.equal(s.elapsed,start);
  confirmSetup(s);
  assert.equal(s.line,2);
  s.elapsed=DAY-dt/2;frames(s,1);
  assert.deepEqual([s.day,s.inside,s.elapsed,s.first,s.line],[2,true,0,true,2]);
  s.panel='map';travel(s,1);
  assert.equal(s.inside,true);
  travel(s,0);
  assert.deepEqual([s.inside,s.panel],[false,'welcome']);
  s.panel='';s.first=false;frames(s,120);
  const now=s.elapsed;
  returnHome(s);
  assert.deepEqual([s.inside,s.elapsed,s.line],[true,now,2]);
  s.xp=750;openSetup(s,true);
  assert.equal(s.panel,'');
});
test('收竿前不能回家，已钓到的鱼才入缸，日落先结算、次日保留经验和鱼拓',()=>{
  const s=newDay();
  targetCast(s,0);strike(s);
  returnHome(s);
  assert.ok(!s.inside);
  assert.equal(trophies(s).count,0);
  reel(s);frames(s,75);
  press(s);release(s);returnHome(s);
  const xp=s.xp,fish=trophies(s).fish;
  assert.ok(s.inside&&xp>0&&fish.length===1);
  s.elapsed=DAY-dt/2;frames(s,1);
  assert.deepEqual([s.phase,s.inside,s.log.length],['end',false,1]);
  press(s);release(s);
  assert.deepEqual([s.day,s.inside,s.xp,s.log.length],[2,true,xp,0]);
  assert.deepEqual(trophies(s).fish,fish);
  assert.equal(experience(s.book,ranks),xp);
});
test('鱼缸按外观去重，最近钓获优先，分页首尾循环',()=>{
  const s=newDay();
  for(let i=0;i<5;i++)s.book[i].counts[0]=2;
  s.log=[{id:4,form:0}];
  assert.deepEqual(trophies(s),{page:0,pages:2,count:5,fish:[[4,0],[0,0],[1,0]]});
  s.shelf=-1;
  assert.deepEqual(trophies(s).fish,[[2,0],[3,0]]);
  s.shelf=2;
  assert.equal(trophies(s).page,0);
  s.book[0].counts[1]=1;
  assert.equal(trophies(s).count,5);
  assert.deepEqual(trophies(s).fish[2],[0,1]);
});
test('小屋、三地、龙门各配独立旋律，两遍循环中每个音的频率与包络都有效',()=>{
  assert.deepEqual([song({inside:true}),...lakes.map((_,area)=>song({area})),song({trial:{}})],[3,0,1,2,4]);
  assert.equal(new Set(scores.map(v=>v[4])).size,5);
  for(const [id,[,step,meter,bass,part]] of scores.entries()){
    assert.equal(part.length,meter*bass.length);
    let count=0;
    const player={note(f,len,g,t,w,end,out,attack,hold=0){
      assert.ok([f,len,g,t,end,attack,hold].every(Number.isFinite));
      assert.ok(Math.min(f,len,g,end,attack)>0&&t>=0&&attack+hold<len);
      count++;
    }};
    for(let i=0;i<2*part.length;i++)measure(player,id,i,i*step);
    assert.ok(count>part.length);
  }
});
test('蓄力后引、抛竿前送，浮漂飞行起点不随回弹改变，渲染读取不推进时间',()=>{
  for(const ticks of [0,20,77,146]){
    const s=newDay(),base=stance(s,true);
    press(s);frames(s,ticks);release(s);
    const wind=stance(s.origin,true);
    if(ticks)assert.ok(wind.y<base.y&&wind.lean<0);
    frames(s,34);
    assert.deepEqual(stance(s.origin,true),wind);
    const forward=stance(s,true);
    assert.ok(forward.x>base.x&&forward.lean>0&&forward.y>wind.y);
    for(const art of [false,true]){
      const p=stance(s,art);
      assert.ok(Object.values(p).every(Number.isFinite));
      assert.ok(Math.abs((p.cx-p.x)*p.dy-(p.cy-p.y)*p.dx)<1e-8);
    }
  }
});
test('提竿同步抬爪，摇柄按住加速、暂停冻结、松开减速，入篓后庆祝',()=>{
  const s=newDay();
  targetCast(s,0);until(s,'bite');
  const before=stance(s,true);
  press(s);release(s);frames(s,18);
  const raised=stance(s,true);
  assert.equal(raised.face,3);
  assert.ok(raised.y<before.y-26&&raised.ty<before.ty);
  until(s,'fight');press(s);frames(s,16);
  const angle=s.pose.turn;
  assert.ok(s.pose.speed>8);
  s.panel='pause';frames(s,45);assert.equal(s.pose.turn,angle);
  s.panel='';release(s);frames(s,32);
  assert.ok(s.pose.turn>angle&&s.pose.speed<1.5);
  reel(s);frames(s,19);
  assert.ok(s.pose.face===1&&s.pose.hop>0.5);
  assert.equal(s.log.length,1);
});
test('提前提竿和断线都先回弹再垂头，不暴露鱼种，立即可再次蓄力',()=>{
  for(const snap of [false,true]){
    const s=newDay();targetCast(s,0);
    if(snap)strike(s);
    press(s);until(s,'ready');frames(s,12);
    const recoil=stance(s,true).y;
    frames(s,45);
    assert.ok(s.pose.face===2&&s.pose.dip>0.75&&stance(s,true).y>recoil+30);
    assert.deepEqual([s.fish,s.tug,s.log.length],[null,null,0]);
    press(s);frames(s,10);
    assert.ok(s.phase==='charge'&&!s.escaped&&s.pose.face!==2);
  }
});
test('试炼跑鱼立即结算，失落动画不扣日照、金币和额外的饵，不带入下一竿',()=>{
  for(const bait of [1,3]){
    const s=enterTrial();takeCard(s,1);
    s.trial.bait=bait;
    cast(s);press(s);
    const stamp=[s.elapsed,s.coins,s.trial.bait];
    assert.equal(s.panel,bait===1?'result':'draft');
    frames(s,58);
    assert.ok(s.pose.face===2&&s.reaction>0);
    frames(s,75);
    assert.ok(s.reaction<=0);
    assert.deepEqual([s.elapsed,s.coins,s.trial.bait],stamp);
    if(bait===1)leaveTrial(s,false);
    else takeCard(s,1);
    frames(s,5);
    assert.ok(!s.escaped&&s.pose.face===0);
  }
});
test('八级成长表在阈值处生效，低于试炼等级时不能偷跑或扣费',()=>{
  for(const [i,[xp,cn,en,a,b,c,d]] of steps.entries()){
    if(i)assert.equal(level(xp-1),i);
    assert.equal(level(xp),i+1);
    assert.ok(cn&&en&&a&&b&&c&&d);
  }
  const s=newDay();s.xp=749;s.coins=900;
  openSetup(s,true);
  assert.deepEqual([s.panel,s.rankPage],['ranks',4]);
  s.panel='entry';confirmSetup(s);
  assert.deepEqual([s.coins,s.trial],[900,null]);
  s.xp++;s.panel='';openSetup(s,true);confirmSetup(s);
  assert.deepEqual([s.coins,s.panel],[860,'draft']);
});
test('购买需同时满足等级、金币与前置装备，挂饰不重复扣钱且跨日生效',()=>{
  const s=newDay();s.panel='shop';s.coins=1000;
  for(const [xp,slots,spend] of [[150,[0,1],125],[1260,[0,1],330],[2970,[2],160],[4320,[3],260]]){
    const start=s.coins;
    s.xp=xp-1;slots.forEach(i=>buy(s,i));
    assert.equal(s.coins,start);
    s.xp=xp;slots.forEach(i=>buy(s,i));
    assert.equal(start-s.coins,spend);
    slots.forEach(i=>buy(s,i));
    assert.equal(start-s.coins,spend);
  }
  assert.deepEqual(newDay(s).charms,[true,true]);
  assert.equal(s.coins,125);
});
test('教学的蓄力、提竿和化浪允许停下阅读，首鱼正常入账',()=>{
  const s=newDay();s.lesson=true;
  press(s);
  for(let n=0;n<750;n++)advance(s,dt);
  assert.ok(Math.abs(s.power-(748-420)/445)<0.001);
  release(s);until(s,'bite');
  for(let n=0;n<800;n++)advance(s,dt);
  assert.equal(s.phase,'bite');
  assert.equal(s.elapsed,0);
  press(s);release(s);until(s,'fight',2);
  for(let n=0;n<1500&&!parryOpen(s);n++){
    if(s.tension<0.39)press(s);
    if(s.tension>0.57)release(s);
    advance(s,dt);
  }
  assert.ok(parryOpen(s));
  press(s);
  for(let n=0;n<400;n++)advance(s,dt);
  assert.ok(s.pose.speed<0.01);
  assert.ok(parryOpen(s));
  assert.equal(s.tug.blocks,0);
  steer(s,s.tug.direction);reel(s);
  for(let n=0;n<560;n++)advance(s,dt);
  press(s);release(s);
  assert.deepEqual([s.lesson,s.panel,s.rankPage,s.log.length],[false,'ranks',1,1]);
  assert.equal(s.elapsed,0);
});
test('珍品跨过门槛会介绍新等级，试炼升级后仍返回选牌',()=>{
  const s=newDay();
  s.xp=149;
  targetCast(s,11,2);strike(s);reel(s);
  for(let n=0;n<550;n++)advance(s,dt);
  press(s);release(s);
  assert.deepEqual([s.rankPage,s.toRead,s.resume],[2,[],'']);
  const r=enterTrial();r.xp=1259;
  takeCard(r,0);targetCast(r,0);strike(r);reel(r);
  for(let n=0;n<70;n++)advance(r,dt);
  press(r);release(r);
  assert.deepEqual([r.panel,r.resume,r.rankPage],['ranks','draft',5]);
});
function until(s, target, seconds=10, random=()=>0.44) {
  for(let n=0;n<seconds/dt && s.phase!==target;n++) advance(s,dt,random);
  assert.equal(s.phase,target);
}
function cast(s, hold=98, random) {
  press(s);
  for(let n=0;n<hold;n++) advance(s,dt);
  release(s);
  until(s,'wait',1,random);
}
function strike(s) {
  until(s,'bite');
  while(s.age<s.window*0.38) advance(s,dt);
  press(s);
  release(s);
  until(s,'fight',1.2);
}
function reel(s,expected='catch',wrong=false) {
  // 约每 1/6 秒作一次决定，避免依赖逐帧完美控制。
  for(let n=0;n<2200 && s.phase==='fight';n++) {
    if(n%20===0) {
      if(parryOpen(s))steer(s,(wrong?-1:1)*s.tug.direction);
      if(s.tension<s.center-0.025) press(s);
      if(s.tension>s.center+0.025) release(s);
    }
    advance(s,dt);
  }
  assert.equal(s.phase,expected);
}
// 选取目标鱼在加权分布中的中点，走完整的投竿、试饵、化浪、收线流程。
function targetCast(s,id,form=0) {
  s.area=lakes.findIndex(l=>l.fish.includes(id));
  s.rod=1;
  const spot=species[id].water.findIndex(w=>w>0);
  const x=[523,748,1030][spot];
  press(s);s.power=(x-420)/630;release(s);
  const weights=fishWeights(s);
  assert.ok(weights[id]>0);
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const roll=(sum(weights.slice(0,id))+weights[id]/2)/sum(weights);
  const sequence=[roll,0.63,[0.99,0.11,0.001][form]];
  until(s,'wait',1,()=>sequence.shift()??0.46);
  assert.equal(s.fish,null);
}

function enterTrial() {
  const s=newDay();
  s.xp=750;
  s.coins=FEE;
  openSetup(s,true);
  confirmSetup(s,()=>0);
  return s;
}

test('自由配装限制未购竿饵，试炼可全借，只有确认时扣一次费',()=>{
  const s=newDay();
  s.xp=750;
  openSetup(s,false);
  for(let i=0;i<3;i++)selectGear(s,i,2);
  confirmSetup(s);
  assert.deepEqual([s.rod,s.bait,s.line],[0,0,2]);
  openSetup(s,true);
  for(let i=0;i<3;i++)selectGear(s,i,1);
  s.coins=FEE-1;
  confirmSetup(s);
  assert.equal(s.trial,null);
  assert.equal(s.coins,FEE-1);
  s.coins=FEE+5;
  confirmSetup(s);confirmSetup(s);
  assert.deepEqual([s.coins,s.rod,s.bait,s.line],[5,1,1,1]);
  assert.equal(s.trial.bait,5);
  finishTrial(s,'retire');
  leaveTrial(s,false);
  assert.deepEqual([s.rod,s.bait,s.line,s.coins],[0,0,2,5]);
});

test('三选一、换手次数、补饵与失手返饵，最后一份饵耗尽退出',()=>{
  const s=enterTrial(),r=s.trial;
  const original=r.hand;
  assert.equal(new Set(cards.map(c=>c.id)).size,20);
  assert.equal(new Set(original).size,3);
  press(s);release(s);
  assert.equal(r.casts,0);
  redraw(s,()=>0);
  assert.ok(r.hand.every(id=>!original.includes(id)));
  const changed=r.hand;
  redraw(s);
  assert.equal(changed,r.hand);
  assert.equal(changed[0],'knot');
  takeCard(s,0);
  takeCard(s,1);
  assert.deepEqual(r.picks,['knot']);
  r.bait=1;
  cast(s);press(s);release(s);
  assert.equal(r.bait,1);
  assert.equal(s.panel,'draft');
  assert.ok(!r.hand.includes('knot'));
  takeCard(s,1);
  cast(s);press(s);release(s);
  assert.deepEqual([r.reason,r.bait,r.casts,s.panel,s.coins],['empty',0,2,'result',0]);
  const next=enterTrial();
  takeCard(next,0);
  assert.equal(next.trial.bait,7);
});

test('最后一饵钓起守关鱼，日落后胜出且只派发一次奖金',()=>{
  const s=enterTrial(),r=s.trial;
  r.score=10;r.bait=1;
  assert.equal(gate(s),3);
  takeCard(s,1);
  targetCast(s,2);
  strike(s);
  assert.ok(s.tug.required>=3);
  s.elapsed=DAY-dt;
  reel(s);
  assert.equal(r.bait,0);
  assert.equal(s.coins,r.earned);
  for(let i=0;i<50;i++)advance(s,dt);
  press(s);release(s);
  finishTrial(s,'win');
  assert.deepEqual([r.reason,s.panel,s.coins],['win','result',r.earned+PURSE]);
  leaveTrial(s,true);
  assert.equal(s.phase,'end');
  assert.equal(s.log.length,1);
});

test('留霞延时不让日晷倒走，结束和中途收竿都清除未知鱼',()=>{
  const s=enterTrial();
  s.trial.hand[0]='hour';
  s.elapsed=DAY-0.5;
  takeCard(s,0);
  cast(s);
  assert.equal(s.elapsed,DAY-0.5);
  s.trial.daylight=0;
  for(let i=0;i<70;i++)advance(s,dt);
  assert.deepEqual([s.trial.reason,s.tug,s.fish],['sunset',null,null]);
  const a=enterTrial();
  takeCard(a,1);cast(a);strike(a);
  finishTrial(a,'retire');
  assert.deepEqual([a.tug,a.fish,a.xp,a.log.length],[null,null,750,0]);
});

test('流彩传说鱼接连三次逆向带竿会脱逃，不揭晓也不入册',()=>{
  const s=newDay();
  targetCast(s,11,2);strike(s);
  assert.equal(s.tug.required,4);
  assert.ok(!('id' in s.tug)&&!('form' in s.tug));
  reel(s,'ready',true);
  assert.match(s.flash,/Three surges/);
  assert.deepEqual([s.fish,s.tug,s.scene,s.total,s.xp,s.log.length],[null,null,null,0,0,0]);
  assert.deepEqual(s.book,emptyBook());
});

test('旧六页鱼谱保留旧藏，经验跨日，旅行与特有鱼守住等级门槛',()=>{
  const pages=emptyBook().slice(0,6);
  pages[0]={longest:34,counts:[3,1,0]};
  const s=newDay();
  s.book=restoreBook(JSON.stringify(pages));
  assert.equal(s.book.length,12);
  assert.deepEqual(s.book.slice(0,6),pages);
  assert.equal(restoreBook('[{}]'),null);
  s.xp=experience(s.book,ranks);
  assert.equal(s.xp,45);
  s.panel='map';travel(s,1);
  assert.equal(s.area,0);
  s.spot=2;
  for(const [i,lake] of lakes.entries()){
    s.xp=lake.xp;
    assert.equal(level(s.xp),[1,3,6][i]);
    s.panel='map';travel(s,i);
    assert.equal(s.area,i);
    const weights=fishWeights(s);
    for(const id of [5,9,10,11])assert.equal(weights[id]>0,lake.fish.includes(id));
  }
  assert.equal(newDay(s).xp,1980);
  assert.deepEqual([389,390,1979,1980].map(level),[2,3,5,6]);
});

test('达成里程碑后仅发一次奖励，不影响渔获收入，未完成仍可跨日',()=>{
  const s=newDay();
  assert.equal(awardMilestones(s),0);
  s.log=[0,1,2].map(id=>({id}));
  assert.equal(awardMilestones(s),15);
  s.log.push({id:3},{id:4});s.total=500;
  assert.equal(awardMilestones(s),100);
  assert.equal(awardMilestones(s),0);
  assert.deepEqual([s.coins,s.bonus,s.total],[115,115,500]);
  assert.deepEqual(newDay(s).awards,[]);
});

test('鱼竿改变最大距离，满蓄力后可以等下一轮',()=>{
  const s=newDay();
  press(s);
  for(let n=0;n<296;n++) advance(s,dt);
  assert.ok(s.power<0.001);
  release(s);
  assert.equal(s.spot,0);
  assert.equal(precision(s,523,552),true);
  for(let r=0;r<3;r++) {
    const fresh=newDay();
    fresh.rod=r;
    cast(fresh,148);
    assert.equal(fresh.spot,r===0?1:2);
    assert.ok(Math.abs(fresh.float.x-[865,1050,1125][r])<1);
  }
});
test('啄饵时抢提和错过咬钩均不会入账',()=>{
  const s=newDay();
  cast(s); press(s); release(s);
  assert.match(s.flash,/early/);
  cast(s); until(s,'bite'); until(s,'ready',2);
  assert.match(s.flash,/Missed/);
  assert.equal(s.coins+s.log.length,0);
});
test('一直压竿会断线，一直松手会脱钩',()=>{
  for(const hold of [true,false]) {
    const s=newDay();
    cast(s);strike(s);
    if(hold) press(s);
    until(s,'ready',5);
    assert.match(s.flash,hold?/snapped/:/Slack/);
    assert.equal(s.total,0);
  }
});
test('12 种鱼与全部 24 款可达，特殊款更难，完美扬竿只入账一次',()=>{
  assert.equal(formCount,24);
  for(let id=0;id<12;id++) {
    let difficulty=-1;
    for(let form=0;form<variants(id);form++) {
      const s=newDay();
      targetCast(s,id,form);
      assert.ok(s.tug.strength>difficulty);
      difficulty=s.tug.strength;
      strike(s);
      assert.equal(s.fish,null);
      assert.ok(s.perfect);
      reel(s);
      assert.deepEqual([s.fish.id,s.fish.form],[id,form]);
      const raw=Math.round(species[id].price*(0.88+0.67*s.fish.size)*[1,1.6,2.25][form]);
      const value=Math.round(raw*1.25);
      for(let n=0;n<125;n++) advance(s,dt);
      assert.equal(s.log.length,1);
      assert.equal(s.total,value);
      assert.equal(s.coins,value);
      assert.ok(s.record>0);
    }
  }
  assert.equal(species.length,12);
});
test('菜单冻结计时和鱼的挣扎，买装备不会篡改渔获收入',()=>{
  const s=newDay();
  cast(s);strike(s);
  s.panel='journal';
  const before=structuredClone(s);
  for(let n=0;n<120;n++) advance(s,dt);
  assert.deepEqual(s,before);
  s.panel='shop';buy(s,0);
  assert.equal(s.rod,0);
  s.panel='';reel(s);s.panel='shop';
  s.total=s.coins=500;s.xp=1260;
  for(const i of [0,1,0,1,0]) buy(s,i);
  assert.deepEqual([s.rod,s.bait,s.total,s.coins],[2,2,500,45]);
});
test('日落时允许完成在手的鱼，结算后保留装备与钱包，清空当天日志',()=>{
  const s=newDay();s.bait=1;
  assert.equal(season(s),0);
  s.elapsed=DAY/2;
  assert.equal(season(s),1);
  cast(s);strike(s);
  s.elapsed=DAY-dt;
  assert.equal(season(s),2);
  reel(s);
  const earned=s.total;
  assert.equal(minutes(s),19*60);
  for(let n=0;n<60;n++) advance(s,dt);
  press(s);release(s);
  assert.equal(s.phase,'end');
  press(s);release(s);
  assert.deepEqual([s.day,s.log.length,s.coins,s.bait,s.best],[2,0,earned,1,earned]);
  assert.equal(s.book.flatMap(p=>p.counts).reduce((a,b)=>a+b,0),1);
});

test('恰好达到每种题诗门槛只解锁一次，旧款记录仍能保留',()=>{
  const book=emptyBook();
  for(const [id,meta] of leaves.entries()) {
    const [smallest,largest]=species[id].kg;
    assert.ok(meta.goal>meta.base && meta.goal<=meta.base*Math.cbrt(largest/smallest));
    const fish={id,cm:meta.goal-1,form:0};
    imprint(book,fish);
    assert.equal(fish.first,true);
    assert.equal(fish.unlocked,false);
    const trophy={id,cm:meta.goal,form:1};
    imprint(book,trophy);
    assert.ok(trophy.unlocked && trophy.longer && trophy.newForm);
    const rainbow={id,cm:meta.goal+1,form:2};
    imprint(book,rainbow);
    assert.ok(rainbow.newForm && !rainbow.unlocked);
    imprint(book,fish);
    assert.ok(!fish.newForm && !fish.first && !fish.longer);
    assert.deepEqual(book[id].counts,[2,1,1]);
    assert.equal(book[id].longest,meta.goal+1);
  }
});
test('精确抛投和高级饵只增加稀有外观概率，三种外观均仍可遇到',()=>{
  assert.equal(drawEdition(0.05,false,0),1);
  assert.equal(drawEdition(0.05,true,0),2);
  assert.equal(drawEdition(0.28,true,0),0);
  assert.equal(drawEdition(0.28,true,2),1);
  assert.equal(drawEdition(0.99,true,2),0);
});
test('稀有鱼自动播放，允许跳过或从图册回看，重复播放不改变渔获和时间',()=>{
  for(const form of [1,2]) {
    const s=newDay();
    targetCast(s,2,form);strike(s);reel(s);
    assert.equal(s.scene.form,form);
    const before=[s.elapsed,s.coins,s.total,s.log.length];
    for(let i=0;i<90;i++) advance(s,dt);
    press(s);release(s);
    assert.equal(s.scene,null);
    assert.equal(s.phase,'catch');
    s.panel='journal';
    showTreasure(s);
    assert.equal(s.scene.id,s.fish.id);
    for(let i=0;i<460;i++) advance(s,dt);
    assert.equal(s.scene,null);
    assert.deepEqual([s.elapsed,s.coins,s.total,s.log.length],before);
    assert.equal(s.panel,'journal');
  }
});
