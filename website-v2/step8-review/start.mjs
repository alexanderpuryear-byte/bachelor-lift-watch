// Runs the release on your own wifi. node start.mjs, then open a printed address on any device on the same network.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'release');
const T = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};
http
  .createServer((q, a) => {
    let f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
    const ok = f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile();
    if (!ok) f = path.join(ROOT, '404.html');
    a.writeHead(ok ? 200 : 404, { 'content-type': T[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(a);
  })
  .listen(+process.env.PORT || 8080, '0.0.0.0', function () {
    const port = this.address().port;
    for (const i of [
      'localhost',
      ...Object.values(os.networkInterfaces())
        .flat()
        .filter((i) => i.family === 'IPv4' && !i.internal)
        .map((i) => i.address),
    ])
      console.log(`http://${i}:${port}/`);
    console.log('Press Control C to stop.');
  });
