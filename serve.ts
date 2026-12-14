import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// 开发预览仅绑定回环地址，且仅开放游戏入口、山水纹理和模块。
const port = Number(process.argv[2] ?? 8080);
createServer(async (req, res) => {
  const path = req.url?.split('?')[0] || '/';
  const file = path === '/' ? '/index.html' : path;
  if (file !== '/index.html' && !/^\/(landscapes|panda|fish|school|spirit|bank|flora|lodge|ink)\.webp$/.test(file) && !/^\/src\/[a-z-]+\.js$/.test(file)) {
    return res.writeHead(404).end();
  }
  try {
    const data = await readFile(join(import.meta.dirname, 'game', file));
    const type = file.endsWith('.js') ? 'text/javascript' : 'text/html';
    res.writeHead(200, {'Content-Type': file.endsWith('.webp')?'image/webp':type + '; charset=utf-8', 'Cache-Control': 'no-store'});
    res.end(data);
  } catch (error) {
    console.error(error);
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log('Bellfin Lake  http://127.0.0.1:' + port));
