import { readFileSync, writeFileSync } from 'node:fs';

// 仅更新 README 中由此工具管理的部分。它不访问网络或调用 Git。
const repo=process.argv[2] || '';
if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}$/.test(repo) ||
   ['.','..'].includes(repo.split('/')[1]) || repo.toLowerCase()==='owner/repo') {
  throw new Error('请在命令后填写将要公开参赛的真实 owner/repo');
}
const page='https://make.fun/c/best-fishing-game-20261213-1200';
const badge='https://make.fun/badge/best-fishing-game-20261213-1200';
const links=[['make.fun',badge+'.svg'],['Rank',badge+'/'+repo+'/rank.svg'],['Reward',badge+'/'+repo+'/reward.svg']];
const file=new URL('../README.md',import.meta.url);
const source=readFileSync(file,'utf8');
const frame=/<!-- makefun-badges -->[\s\S]*?<!-- end-badges -->/;
if(!frame.test(source)) throw new Error('README 徽章标记缺失，已保留原文件');
const row=links.map(([key,url])=>'[!['+key+']('+url+')]('+page+')').join(' ');
writeFileSync(file,source.replace(frame,'<!-- makefun-badges -->\n'+row+'\n<!-- end-badges -->'));
console.log('README 已写入 '+repo+' 对应的 3 枚徽章。');
