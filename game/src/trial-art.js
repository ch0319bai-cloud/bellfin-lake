import { c, box, label, grad, glow, line, path, oval, star, place } from './paint.js';
import { backdrop } from './lake.js';
import { seal, inscription } from './rubbing.js';
import { level as anglerLevel, trialLv } from './journey.js';
import { cardById, equipment, unlocked, FEE, PURSE, START_BAIT, gate, boss, GATES } from './trial.js';

const paper='#fff1cd',gold='#ffce70',jade='#8cf4c1',ink='#112f31',brown='#795239';
const palettes=[
  ['#135755','#1e9385','#88ffbc','补给','Supply'],
  ['#203d66','#4877a8','#9de6ff','钓技','Skill'],
  ['#72293a','#c15337','#ffdb82','奇遇','Fortune']
];
const headers=['启舟','逐浪','龙门'];
const names=['Set Sail','Ride the Tide','Guardian'];
const heading=(s,i)=>s.chinese?headers[i-1]:names[i-1];
function frame(s,ui,title,cn,close=false) {
  ui.overlay(title,cn,88,50,1104,700,close);
  box(902,77,close?171:238,36,8,'#235254');
  const cx=close?987:1021;
  label(s.chinese?'English  [C]':'中文  [C]',cx,96,17,paper,'center');
  ui.hit('language',902,77,close?171:238,36);
}
function gateIcon(x,y,k) {
  place(x,y,0,k);
  oval(0,1,28,28,'#f49f46');
  for(const dx of [-14,14]) {
    box(dx-3,-14,6,35,1,'#6e1821',paper,1.5);
    box(dx-6,15,12,5,1,ink);
  }
  path('M-31 -23Q-20 -17 0 -30Q22 -17 31 -23L23 -13H-24Z',ink,gold,2);
  line('M-23 -7H23 M-34 23Q-16 16 0 22T33 21M-19 30Q-4 24 18 30',paper,2.6);
  c.restore();
}
export function trialMeter(s,ui) {
  const r=s.trial,z=s.chinese;
  if(!r) {
    if(s.phase==='ready'&&!s.panel) {
      ui.plate(343,23,233,57);
      gateIcon(375,52,0.58);
      inscription('龙门',406,51,26,gold,'left');
      label(anglerLevel(s.xp)<trialLv?'Lv.'+trialLv+'  [T]':z?'试炼  [T]':'Trials  [T]',476,52,17,paper);
      ui.hit('trial',343,23,233,57);
    }
    return;
  }
  if(s.panel)return;
  ui.plate(343,21,379,74);
  gateIcon(382,56,0.77);
  const level=gate(s);
  label(level+'/3  '+heading(s,level),421,43,17,gold);
  label((z?'余饵 ':'Bait ')+r.bait+'   [T]',703,43,17,r.bait<2?'#ff9b70':jade,'right');
  const text=r.completed?(z?'龙门已过':'Gate cleared'):boss(s)?(z?'再钓一尾过关':'Land the guardian'):
    (z?'潮印 ':'Seals ')+r.score+' / '+GATES[level-1];
  label(text,421,73,16,paper);
  const gain=s.phase==='catch'&&!r.completed;
  label(gain?'+'+r.delta+(r.refunded?(z?' 返饵':' refund'):''):(z?'卡牌 ':'Cards ')+r.picks.length,701,73,16,jade,'right');
  if(s.phase!=='catch')ui.hit('trial',343,21,379,74);
}

function loadout(s,ui) {
  const z=s.chinese,loan=s.panel==='entry';
  frame(s,ui,loan?'Dragon Gate':'Loadout',loan?'龙门试炼':'渔具匣',true);
  ui.coin(734,96,12);label(s.coins,760,96,21,gold);
  label(loan?(z?'每竿前挑一张牌。入场可借用任意装备，结束后归还。':'Choose a card before every cast. Borrow any gear for this run.'):
    (z?'从已解锁的装备中选择，三种鱼线均可免费使用。':'Choose owned gear. All three lines are free.'),640,169,21,ink,'center');
  const rows=z?['鱼竿','鱼饵','鱼线']:['Rod','Bait','Line'];
  for(let row=0;row<3;row++){
    const y=202+row*100;
    box(118,y,99,88,10,s.row===row?ink:'#695a47');
    if(row<2)ui.icon(row?'bait':'rod',168,y+27,1.08,gold);
    else {
      oval(168,y+27,14,14,null,gold,3);
      oval(168,y+27,8,8,null,paper,2);
      line('M153 '+(y+26)+'q-5 -13 -15 -5',gold,2);
    }
    label(rows[row],167,y+63,19,paper,'center');
    for(let j=0;j<3;j++) {
      const x=230+j*312, cx=x+150;
      const on=s.setup[row]===j,free=unlocked(s,row,j),e=equipment[row][j];
      box(x,y,300,88,10,on?'#16605a':free?'#f6dfac':'#e3d4b5',on?'#073938':'#c99857',on?3:1.4);
      label(e[0]+'  '+e[1],cx,y+28,18,on?gold:free?ink:brown,'center');
      label(free?e[z?2:3]:z?'在商店解锁':'Unlock in shop',cx,y+60,16,on?paper:brown,'center',600);
      if(on)star(x+18,y+17,8,gold);
      if(free)ui.hit('equip'+row+j,x,y,300,88);
    }
  }
  if(loan) {
    label(z?'5 份饵 · 每竿 1 份 · 入篓 +1 印，大鱼、完美扬竿和珍品各再 +1':'5 bait · 1 per cast · +1 seal per catch, +1 each for big, perfect and rare',640,521,19,ink,'center');
    label(z?'4 印获一次换牌，10 印迎战守关鱼。再钓起一尾奖励 120 金币。':'4 seals grant a redraw. At 10, land the guardian for 120 bonus coins.',640,553,18,ink,'center');
    label(z?'饵尽或日落即止，保留渔获，入场费不退。':'Out of bait or daylight ends the run. Keep catches. Entry is nonrefundable.',640,585,17,brown,'center');
    const left=Math.ceil(240-s.elapsed);
    const prompt=s.coins<FEE?(z?'还差 '+(FEE-s.coins)+' 枚金币，先回湖边钓几尾。':'Catch fish to earn '+(FEE-s.coins)+' more coins.'):
      z?'距离日落还剩 '+left+' 秒':'Daylight remaining  ·  '+left+' s';
    label(prompt,640,618,18,left<60||s.coins<FEE?'#b13421':brown,'center');
  } else {
    label(z?'青柳竿适合稳钓，翠羽竿收线快，星竹竿远投更容易遇到大鱼。':'Willow steadies the line. Kingfisher reels fast. Star Bamboo attracts big fish.',640,539,19,ink,'center');
    label(z?'鱼线从左至右分别擅长扬竿、卸力和防断。':'Silk helps time your strike. Ivy softens surges. Iron buys time at the limits.',640,583,18,brown,'center');
  }
  ui.button('close',z?'返回湖边  Esc':'Back  Esc',225,650,290);
  const pay=z?'入场  −'+FEE+' 金币  [Enter]':'Enter  −'+FEE+' coins  [Enter]';
  ui.button('confirm',loan?pay:(z?'确认装备  [Enter]':'Equip  [Enter]'),562,650,490,jade,!loan||s.coins>=FEE);
  label(z?'↑ ↓ 选类别   ·   ← → 或 1–3 选装备':'↑ ↓ row   ·   ← → or 1–3 select gear',640,721,16,brown,'center');
}

// 三类卡面分别画粮囊、飞钩与龙门。纹样不展示尚未发现的鱼。
function emblem(family,x,y,k=1) {
  place(x,y,0,k);
  const [deep,,edge]=palettes[family];
  oval(0,0,76,76,glow(0,0,76,edge+'99',deep+'00'));
  oval(0,0,49,49,deep,edge,2);oval(0,0,55,55,null,gold,1);
  for(let j=0;j<12;j++){
    c.rotate(Math.PI/6);
    star(0,56,j%3===0?9:3,paper);
  }
  if(family===0) {
    path('M-13 -18L-23 -34Q0 -27 22 -33L13 -17Q57 31 0 33Q-54 30 -13 -18Z',grad(-32,33,'#fff4af','#eba847','#b86021'),paper,2);
    line('M-17 -16H16L29 -6M-16 -12H15',deep,3.8);
    inscription('饵',0,10,31,deep);
  } else if(family===1) {
    line('M12 -33V8C12 37 -27 37 -27 8L-25 -2L-15 8',gold,5);
    oval(12,-28,7,7,deep,paper,3);
    star(-14,-19,14,paper);
    line('M-29 26Q-3 40 32 12',edge,2.3);
  } else gateIcon(0,0,1.12);
  c.restore();
}

function route(s,ui) {
  const r=s.trial,z=s.chinese;
  for(let i=1;i<=3;i++) {
    const x=126+(i-1)*346;
    const active=gate(s)===i;
    box(x,155,332,47,8,active?ink:'#ecd29e');
    const tag=i===3?(z?'守关鱼':'Final duel'):(GATES[i-1]+(z?' 印':' seals'));
    label(i+'  '+heading(s,i)+'    ·    '+tag,x+166,179,18,active?gold:brown,'center');
  }
  if(s.panel!=='draft'){
    label((z?'余饵 ':'Bait ')+r.bait+'    ·    '+(z?'潮印 ':'Seals ')+r.score+'    ·    '+(z?'已选 ':'Cards ')+r.picks.length,640,235,21,ink,'center');
    return;
  }
  ui.icon('bait',151,234,0.9,ink);
  label((z?'余饵  ':'Bait  ')+r.bait,181,234,20,ink);
  for(let i=0;i<Math.max(5,r.bait);i++){
    const x=279+i*22;
    oval(x,234,8,8,i<r.bait?'#e36d3d':'#e2cfa6',brown,1.5);
    if(i<r.bait)oval(x-2,231,2,2,paper);
  }
  label((z?'潮印  ':'Seals  ')+r.score,497,234,20,ink);
  for(let i=0;i<GATES[1];i++){
    place(607+22*i,234,Math.PI/4);
    box(-6,-6,12,12,1,i<r.score?'#1c8575':'#ead8ad',i===3||i===9?brown:'#c19c65',2);
    c.restore();
  }
  label((z?'已选卡牌  ':'Cards held  ')+r.picks.length,1129,234,20,ink,'right');
}

function draft(s,ui) {
  const r=s.trial,z=s.chinese;
  frame(s,ui,'Dragon Gate','龙门试炼');
  label(z?'三选一  ·  第 '+(r.casts+1)+' 竿':'Pick one   ·   Cast '+(r.casts+1),852,96,22,gold,'right');
  route(s,ui);
  r.hand.forEach((id,j)=>{
    const item=cardById[id], [deep,mid,edge,cn,en]=palettes[item.family];
    const x=128+j*346,cy=438,cx=x+165;
    const y=275-(s.cursor===j?10:0);
    box(x,y+6,330,332,19,'#49291962');
    box(x,y,330,331,18,grad(y,y+331,deep,mid,deep),ink,3);
    // 三套卡面分别取景于碧潭、雪山和晚霞。水墨模式也使用对应的手绘山水。
      c.save();
      c.beginPath();
      c.roundRect(x+8,y+8,314,310,12);
      c.clip();
      c.drawImage(backdrop([1,0,2][item.family],[1,2,0][item.family]),258,0,782,517,x+8,y+10,314,208);
      box(x+8,y+8,314,217,0,grad(y+8,y+223,deep,deep+'b3',mid+'16',deep+'44',deep,deep));
      box(x+8,y+214,314,109,0,grad(y+214,y+322,deep,mid,deep));
      box(cx-91,y+15,182,32,16,deep,gold,1.4);
      c.restore();
      box(x+7,y+7,316,317,13,null,s.cursor===j?paper:gold,s.cursor===j?3:1.5);
    for(let i=0;i<10;i++) {
      const side=i%2?1:-1;
      star(cx+side*(75+i*6),y+60+(i*41)%99,i%4===0?6:3,edge);
    }
    label(cn+'   ·   '+en,cx,y+32,17,paper,'center');
    emblem(item.family,cx,y+119,1.05);
      for(const side of [-1,1]){
        place(cx+side*108,y+208,0,side,1);
        line('M-37 0H21 M-12 -6H29 M0 6H17',gold,1.5);
        star(-36,0,6,gold);
        c.restore();
      }
    inscription(item.zh,cx,y+209,35,paper);
    ui.title(item.en,cx,y+244,24,gold,'center');
    box(x+15,y+265,300,37,9,'#081f2bc9');
      label(z?item.tip:item.hint,cx,y+284,16,paper,'center',600);
    box(cx-20,y+311,40,31,8,gold,ink,2);
    label(j+1,cx,y+328,18,ink,'center');
    ui.hit('pick'+j,x,y,330,342);
  });
  const tip=!r.casts?(z?'每竿选一张，抛竿消耗 1 份鱼饵。饵尽仍未过关则试炼失败。':'Pick before each cast. Spend 1 bait per cast. No bait ends the trial.'):
    r.delta?(z?'上一竿 +'+r.delta+' 印':'Last catch  +'+r.delta+' seals'):
      z?'上一竿失手，鱼种仍是谜。':'It escaped. Its identity remains a mystery.';
  label(tip+(r.refunded?(z?'   ·   返饵 +1':'   ·   +1 bait recovered'):''),640,644,18,brown,'center');
  ui.button('deck',z?'已选卡牌  [T]':'My cards  [T]',132,678,234,jade);
  label(z?'按 1 / 2 / 3 或点击选牌':'Press 1 / 2 / 3 or click a card',624,699,17,ink,'center');
  ui.button('redraw',(z?'换一手':'Redraw')+'  [R] ×'+r.rerolls,876,678,267,gold,r.rerolls>0);
}

function ledger(s,ui) {
  const r=s.trial,z=s.chinese;
  frame(s,ui,'Field notes','行囊');
  route(s,ui);
  const combo=[s.rod,s.bait,s.line].map((n,i)=>equipment[i][n][z?0:1]).join('   ·   ');
  label(combo,640,276,19,brown,'center');
  if(!r.picks.length) label(z?'选牌后在这里查看效果':'Your chosen cards will appear here.',640,424,22,brown,'center');
  r.picks.forEach((id,i)=>{
    const card=cardById[id], x=131+Math.floor(i/5)*513,y=312+i%5*59;
    const used=r.used.includes(id);
    box(x,y,498,52,8,used?'#dac49a':'#f4d89f');
    box(x,y,133,52,8,used?'#705c48':palettes[card.family][0]);
    label(z?card.zh:card.en,x+66,y+27,16,paper,'center');
    label(used?(z?'已触发':'Used'):z?card.tip:card.hint,x+315,y+27,16,ink,'center');
  });
  label(z?'4 印可换牌，10 印后再钓起守关鱼奖励 120 金币。':'4 seals unlock a redraw. At 10, land the guardian for 120 coins.',640,630,18,brown,'center');
  ui.button('retire',z?'结束试炼  [X]':'End trial  [X]',229,666,329);
  ui.button('backDeck',z?'返回  [Esc]':'Resume  [Esc]',690,666,344,jade);
}

function results(s,ui) {
  const r=s.trial,z=s.chinese,won=r.reason==='win';
  const words={
    win:['鱼跃龙门','Dragon Gate cleared'],sunset:['日落收竿','Nightfall'],empty:['鱼饵用尽','Out of bait'],
    retire:['收竿归舟','Returned to shore']
  }[r.reason];
  frame(s,ui,'Trial results','试炼结算');
  box(140,163,1000,225,17,grad(163,388,ink,won?'#1c7165':'#3d5268'));
  gateIcon(365,273,2.5);
  inscription(words[0],724,244,60,gold);
  ui.title(words[1],724,313,28,paper,'center');
  seal(won?'通关':'归舟',1003,270,1.17);
  const stats=z?['抛竿','入篓','潮印','余饵']:['Casts','Landed','Seals','Bait left'];
  [r.casts,r.hits,r.score,r.bait].forEach((n,i)=>{
    label(stats[i],268+i*247,435,18,brown,'center');
    label(n,268+i*247,479,32,ink,'center');
  });
  const bonus=won?PURSE:0;
  label(z?'渔获 '+r.earned+'   ·   里程碑 +'+r.extras+'   ·   门票 −'+FEE+'   ·   过关 +'+bonus:
    'Catches '+r.earned+'   ·   Milestones +'+r.extras+'   ·   Entry −'+FEE+'   ·   Clear +'+bonus,640,541,21,brown,'center');
  const net=r.earned+r.extras+bonus-FEE;
  label((z?'本局净收益  ':'Net coins  ')+(net>=0?'+':'')+net,640,589,27,ink,'center');
  label(z?'保留渔获和收藏，归还借用装备，本局卡牌清空。':'Catches stay in your log. Loaned gear and cards expire.',640,635,18,brown,'center');
  ui.button('leave',z?'完成  [Enter]':'Continue  [Enter]',467,667,346,jade);
}
export function trialPanel(s,ui) {
  if(s.panel==='gear'||s.panel==='entry')loadout(s,ui);
  if(s.panel==='draft')draft(s,ui);
  if(s.panel==='deck')ledger(s,ui);
  if(s.panel==='result')results(s,ui);
  if(s.panel==='retire') {
    const z=s.chinese;
    ui.overlay('End trial?','收竿',250,233,780,319,false);
    label(z?'保留已有渔获。入场费不退，失去本局卡牌与剩余鱼饵。':'Keep your catches. Lose the entry fee, cards and remaining bait.',640,389,19,ink,'center');
    ui.button('giveUp',z?'确定结束  [Enter]':'End trial  [Enter]',309,457,303);
    ui.button('cancelQuit',z?'再想想  [Esc]':'Go back  [Esc]',664,457,305,jade);
  }
}
