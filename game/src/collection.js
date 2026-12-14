// 体长下限、题诗目标均以厘米计。古诗注明原作，虚构鱼种的题诗单独署为原创。
export const leaves=[
  {name:'石纹鲈',base:26,goal:32,poem:'江上往来人，但爱鲈鱼美。',by:'宋 · 范仲淹《江上渔者》',
    verse:'All who ply the river love the taste of perch.'},
  {name:'绶带鳟',base:41,goal:50,poem:'一缕晴霞落，随鳞入碧溪。',by:'听澜渔记 · 原创《溪鳟》',
    verse:'A thread of rosy sky slips down a fin into the brook.'},
  {name:'丹霞锦鲤',base:52,goal:62,poem:'兰溪三日桃花雨，半夜鲤鱼来上滩。',by:'唐 · 戴叔伦《兰溪棹歌》',
    verse:'Three days of blossom rain. At midnight carp climb the shoal.'},
  {name:'翠翎鲈',base:41,goal:48,poem:'潭清疑水浅，荷动知鱼散。',by:'唐 · 储光羲《钓鱼湾》',
    verse:'Clear depths seem shallow. Lotus leaves stir as fish scatter.'},
  {name:'紫须鲶',base:61,goal:74,poem:'双须探月影，一尾扫星河。',by:'听澜渔记 · 原创《夜鲶》',
    verse:'Two whiskers touch the moon. A tail sweeps through the stars.'},
  {name:'冠日鱼',base:43,goal:51,poem:'一道残阳铺水中，半江瑟瑟半江红。',by:'唐 · 白居易《暮江吟》',
    verse:'Sunset spills across the river, half jade and half vermilion.'},
  {name:'芙蓉金鱼',base:17,goal:24,poem:'莲叶何田田，鱼戏莲叶间。',by:'汉乐府《江南》',
    verse:'Lotus leaves stretch far. Fish play among them.'},
  {name:'银月鲫',base:24,goal:32,poem:'鲜鲫银丝脍，香芹碧涧羹。',by:'唐 · 杜甫《陪郑广文游何将军山林》',
    verse:'Silver threads of carp, wild celery in emerald broth.'},
  {name:'桃花鳜',base:38,goal:49,poem:'西塞山前白鹭飞，桃花流水鳜鱼肥。',by:'唐 · 张志和《渔歌子》',
    verse:'Egrets fly by Mount Xisai. Peach blooms drift past plump fish.'},
  {name:'星盘鳐',base:43,goal:56,poem:'扇底藏星斗，波心拓一轮。',by:'听澜渔记 · 原创《夜渡》',
    verse:'Stars hide in a folded fan. A moon is pressed into the waves.'},
  {name:'青玉龙鱼',base:57,goal:75,poem:'玉甲裁春水，长须挑月明。',by:'听澜渔记 · 原创《玉龙》',
    verse:'Jade scales cut the spring tide. Whiskers lift the moon.'},
  {name:'玄甲鲟',base:72,goal:95,poem:'逆水披霜去，千山一尾归。',by:'听澜渔记 · 原创《溯川》',
    verse:'Upstream in frost, one tail comes home through a thousand hills.'}
];
export const editions=[
  {name:'本色',title:'Wild',rate:1},
  {name:'鎏金',title:'Gilded',rate:1.6},
  {name:'流彩',title:'Prism',rate:2.25}
];
// 稀有度和鱼种编号一一对应。普通、精良只产出本色，旧存档的特殊鱼仍能回看。
export const ranks=[0,1,2,1,2,3,0,0,1,2,3,3];
export const titles=[['普通','Common'],['精良','Fine'],['珍稀','Rare'],['传说','Legend']];
export const variants=id=>ranks[id]>=2?3:1;
export const formCount=ranks.reduce((n,_,i)=>n+variants(i),0);
export function emptyBook() {
  return leaves.map(()=>({longest:0,counts:[0,0,0]}));
}
export function drawEdition(roll,precise,bait) {
  const chance=(precise?1.5:1)*(1+0.35*bait);
  return roll<0.04*chance ? 2 : roll<0.139*chance ? 1 : 0;
}
export function imprint(book,fish) {
  const page=book[fish.id], length=fish.cm;
  fish.first=page.longest===0;
  fish.newForm=page.counts[fish.form]===0;
  fish.longer=!fish.first && length>page.longest;
  const target=leaves[fish.id].goal;
  fish.unlocked=length>=target && page.longest<target;
  page.longest=Math.max(length,page.longest);
  page.counts[fish.form]++;
}

const saveKey='bellfin.ink-book.v1';
// 只在本机记录每种鱼最长的一条与三种外观的计数。存储被禁用时照常游玩。
export function loadBook() {
  try {
    const stored=localStorage.getItem(saveKey);
    if(!stored) return emptyBook();
    const book=restoreBook(stored);
    if(book) return book;
    console.warn('鱼诗谱存档不完整，将使用空白图册。');
  } catch(e) {
    if(!(e instanceof DOMException || e instanceof SyntaxError)) throw e;
    console.warn('无法读取本地鱼诗谱',e.name);
  }
  return emptyBook();
}
// 鱼种编号只追加，旧版的六页仍然在相同位置。迁移时不写回浏览器。
export function restoreBook(stored) {
  const rows=JSON.parse(stored);
  if(!Array.isArray(rows)||![6,leaves.length].includes(rows.length)) return null;
  const next=emptyBook();
  for(const [i,p] of rows.entries()) {
    if(!Number.isInteger(p?.longest)||p.longest<0||p.longest>200||
      !Array.isArray(p.counts)||p.counts.length!==3||
      !p.counts.every(n=>Number.isSafeInteger(n)&&n>=0)) return null;
    next[i]=p;
  }
  return next;
}
export function saveBook(book) {
  try {
    localStorage.setItem(saveKey,JSON.stringify(book));
    return true;
  } catch(e) {
    if(!(e instanceof DOMException)) throw e;
    console.warn('本局鱼诗谱仅在当前页面保存',e.name);
    return false;
  }
}
