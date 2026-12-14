import { box, label, line } from './paint.js';
import { inscription, seal } from './rubbing.js';
import { level, steps } from './journey.js';

const ink='#122f31',gold='#ffce75',jade='#87edbb',milk='#fff2d2',brown='#794528';

export function welcome(s,ui) {
  const z=s.chinese;
  ui.plate(482,132,713,535,18,true);
  box(492,142,693,104,12,ink);
  inscription('初识听澜',525,192,44,gold,'left');
  ui.title('First cast',733,193,33);
  ui.button('language',z?'English  C':'中文  C',1004,169,145,jade);
  const lines=z?[
    '看波圈，选落点。按住蓄力，绿区松手。',
    '浮漂轻颤先别动。等红色 BITE 出现再提竿。',
    '按住收线，松手卸力。绿箭头出现时顺势带竿。',
    '入篓揭晓鱼种，积累经验解锁新水域和龙门试炼。'
  ]:[
    'Aim at ripples. Hold to charge and release on green.',
    'Ignore the first nibble. Tap once when BITE appears.',
    'Hold or ease the line. Follow the green arrows.',
    'Land fish to earn poems, new waters and Dragon Gate.'
  ];
  lines.forEach((text,i)=>{
    const y=299+55*i;
    box(531,y-17,37,34,9,ink);
    label(i+1,550,y,19,gold,'center');
    label(text,589,y,19,ink);
  });
  line('M531 501H1145','#d4ac73',2);
  label(z?'引导时日晷暂停，关键操作会等你。空竿时按 H 可重学。':
    'Time pauses for practice. Press H between casts to replay.',838,540,17,brown,'center');
  ui.button('skip',z?'跳过  [Esc]':'Skip  [Esc]',530,583,200);
  ui.button('teach',z?'跟着钓一尾   [Enter]':'Guide my first catch   [Enter]',751,583,395,jade);
}

export function coaching(s,ui) {
  const z=s.chinese;
  const n={ready:1,charge:2,cast:3,wait:3,bite:4,hook:5,fight:5}[s.phase];
  if(!n)return;
  const text=(z?['瞄准波圈，按住左键或空格','绿区停住后，松手抛竿','等红色咬钩提示','按一下左键或空格','按住收线，松手卸力']:
    ['Aim. Hold click or Space','Release on green','Wait for BITE','Tap click or Space','Hold or release'])[n-1];
  ui.plate(341,23,380,57);
  label(n+'/5  '+text,359,52,16,milk);
  box(619,34,92,35,7,gold);
  label(z?'跳过 K':'Skip K',665,52,16,ink,'center');
  ui.hit('skip',619,34,92,35);
}

export function ranksPage(s,ui) {
  const z=s.chinese,n=s.rankPage,lv=level(s.xp),item=steps[n-1];
  ui.overlay(s.news?'Discovery':'Progress',s.news?'新知':'成长册',80,57,1120,687,false);
  ui.button('language',z?'English  C':'中文  C',981,82,163,jade);
  label('Lv.'+lv+'   ·   '+s.xp+' XP',746,105,22,gold,'center');
  steps.forEach(([xp,cn,en],i)=>{
    const y=163+i*67,on=n===i+1;
    box(108,y,310,59,8,on?ink:'#f2deaf');
    label('Lv.'+(i+1),124,y+30,17,on?gold:brown);
    label(z?cn:en,193,y+30,18,on?milk:ink);
    label(xp<=s.xp?'✓':xp+' xp',400,y+30,15,on?jade:brown,'right');
    ui.hit('rank'+(i+1),108,y,310,59);
  });
  box(443,163,727,182,11,ink);
  inscription(item[1],806,225,46,gold);
  ui.title(item[2],806,294,30,milk,'center');
  seal(n<=lv?'已启':'待启',1116,221,0.9);
  const progress=n>lv?(z?'还差 ':'Need ')+(item[0]-s.xp)+' XP':z?'已解锁':'Unlocked';
  label('Lv.'+n+'    ·    '+progress,806,392,23,ink,'center');
  for(let i=0;i<2;i++)label(item[(z?3:4)+2*i],806,453+i*44,18,ink,'center');
  line('M482 535H1130','#c09a5c',1.5);
  label(z?'每尾鱼增加经验。空竿时按 U 可随时翻阅本册。':
    'Each catch grants XP. U opens this guide between casts.',806,575,17,brown,'center');
  label(z?'↑ ↓ 查看各级内容':'↑ ↓ Browse levels',591,654,17,brown,'center');
  const more=s.news&&s.toRead?.length;
  ui.button('done',(more?z?'下一项':'Next unlock':z?'继续':'Continue')+'   [Enter]',770,629,359,jade);
}
