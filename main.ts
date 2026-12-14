import { readdirSync, copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

// 只递归拷贝参赛目录，不跟随符号链接。相对输出路径以命令所在目录为准。
function deliverDirectory(source, destination) {
  mkdirSync(destination, {recursive: true});
  for (const item of readdirSync(source, {withFileTypes: true})) {
    const from = join(source, item.name);
    const to = join(destination, item.name);
    if (item.isFile()) copyFileSync(from, to);
    else if (item.isDirectory()) deliverDirectory(from, to);
    else throw new Error('只允许普通文件和目录 ' + from);
  }
}

const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
for (const folder of ['game', 'screenshots']) {
  const source = join(import.meta.dirname, folder);
  if (output === source || output.startsWith(source + '/') || output.startsWith(source + '\\') ||
      output === import.meta.dirname) throw new Error('输出目录与源码重叠');
  deliverDirectory(source, join(output, folder));
}
const dossier = buildDossier(output, {
  text_max_bytes: 160 * 1024,
  game_max_files: 993,
  game_max_bytes: 48 * 1024 ** 2,
  game_path_max_bytes: 1000,
  screenshots: {max: 4, max_bytes: 256 * 1024}
});
writeFileSync(join(output, 'dossier.json'), dossier);
