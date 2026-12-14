import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { buildDossier } from '../vendor/makefun-game.ts';

const root=resolve(import.meta.dirname,'..');
const dirs=process.argv.slice(2).map(dir=>resolve(dir));
if(!dirs.length) dirs.push(resolve(root,'out'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=path=>readFileSync(join(root,path));
assert.equal(hash(read('vendor/makefun-game.ts')),
  'dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129');
// 兼容纯文本 MIT 和带 SPDX 标签的旧版，逐字核对许可正文。
const license=read('LICENSE').toString().replace(/\r\n/g,'\n')
  .replace(/^SPDX-License-Identifier: MIT\n/,'').trim();
assert.equal(hash(license),'0306a7be9f3525b4ac76a13fd148ff1f521834d05fe095557480b1e5589e8850');

function filesIn(dir,prefix='') {
  const result=[];
  for (const item of readdirSync(join(dir,prefix),{withFileTypes:true})) {
    const name=prefix ? prefix+'/'+item.name : item.name;
    if(item.isDirectory()) result.push(...filesIn(dir,name));
    else {
      assert.ok(item.isFile(),'存在特殊文件 '+name);
      result.push(name);
    }
  }
  return result.sort();
}

const game=filesIn(root,'game');
const folders=new Set(game.map(f=>dirname(f)));
assert.ok(game.length+folders.size<=993);
assert.ok(game.reduce((n,f)=>n+read(f).length,0)<=48*1024**2);
assert.ok(read('game/index.html').length<=1024**2);
for(const file of game) {
  assert.ok(Buffer.byteLength(file)<=1000);
  const bytes=read(file);
  assert.ok(!/https?:/i.test(bytes.toString('latin1')),file+' 含网址');
  if(file.endsWith('.webp')) {
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    continue;
  }
  const text=bytes.toString('utf8');
  assert.doesNotMatch(text,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/i,file);
  if(file.endsWith('.js')) {
    const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:text,encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
  }
  // 本作只有 HTML 的本地引用和 JS 的静态模块。另以实机请求记录交叉验证。
  for(const match of text.matchAll(/(?:\b(?:src|href)=|\bfrom\s+|\bimport\s*)['"]([^'"]+)['"]/g)) {
    if(match[1].startsWith('data:')) continue;
    const name=relative(root,resolve(root,dirname(file),match[1])).replaceAll('\\','/');
    assert.ok(game.includes(name),'引用越界或文件缺失 '+name);
  }
}
const shots=filesIn(root,'screenshots');
assert.equal(shots.length,4);
assert.deepEqual(shots,JSON.parse(read('shots.json')).map(s=>'screenshots/'+s.name));
for(const file of shots) {
  const data=read(file);
  assert.match(file,/^screenshots\/[a-zA-Z0-9_][A-Za-z0-9_.-]{0,123}\.jpg$/);
  assert.equal(data.readUInt16BE(0),0xffd8);
  assert.equal(data.readUInt16BE(data.length-2),0xffd9);
  let p=2;
  while(p<data.length && ![0xc0,0xc1,0xc2].includes(data[p+1])) {
    assert.equal(data[p],255);
    p+=2+data.readUInt16BE(p+2);
  }
  const w=data.readUInt16BE(p+7), h=data.readUInt16BE(p+5);
  assert.ok(Math.min(w,h)>=480 && Math.max(w,h)<=1280);
  assert.ok(data.length<=256*1024);
  console.log(file,w+'x'+h,data.length,'bytes');
}
const expected=[...game,...shots,'dossier.json'].sort();
const reference=Buffer.from(buildDossier(root,{text_max_bytes:163840}));
assert.ok(reference.length<=1572864);
const dossier=JSON.parse(reference);
assert.equal(dossier.cover,0);
assert.equal(dossier.images.length,4);
assert.doesNotMatch(dossier.text,/\[Cut at 163840/);
for(const dir of dirs) {
  assert.deepEqual(filesIn(dir),expected);
  let bytes=0;
  for(const file of expected) {
    const result=readFileSync(join(dir,file));
    assert.ok(result.equals(file==='dossier.json'?reference:read(file)),file+' 字节不一致');
    bytes+=statSync(join(dir,file)).size;
  }
  assert.ok(bytes<=64*1024*1024);
  console.log(dir,expected.length,'files',bytes,'bytes');
}
console.log(dossier.text.split('## Sources')[0]);
console.log('dossier.json',reference.length,'bytes',hash(reference));
console.log('OK  已比对所有源码、截图和官方库重建的 dossier。');
