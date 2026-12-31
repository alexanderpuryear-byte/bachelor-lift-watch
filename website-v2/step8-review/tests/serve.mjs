// Serves the release candidate exactly as GitHub Pages would after launch: release/ on top, the repository's own data/ and assets/ under it.
// import {serve} or: node serve.mjs [port] [host]
import http from 'node:http';
import http2 from 'node:http2';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '../../..'),
  /* RELEASE_DIR points the same tests at another checkout, such as the post-launch refinement branch */
  RELEASE = path.resolve(process.env.RELEASE_DIR || path.join(REPO, 'website-v2/release')),
  REVIEW = path.join(REPO, 'website-v2/step8-review');
const T = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  webp: 'image/webp',
  woff2: 'font/woff2',
  png: 'image/png',
  txt: 'text/plain; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
};
export const serve = (port = 0, host = '127.0.0.1', hook = null) =>
  new Promise((ready) => {
    /* GitHub Pages speaks HTTP/2. for honest load times set H2=folder with k.pem and c.pem, any self-signed pair */
    const h2 = process.env.H2,
      make = (f) =>
        h2
          ? http2.createSecureServer({ key: fs.readFileSync(h2 + '/k.pem'), cert: fs.readFileSync(h2 + '/c.pem'), allowHTTP1: true }, f)
          : http.createServer(f);
    const s = make(async (q, a) => {
      let p = decodeURIComponent(q.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      p = path.normalize(p).replace(/^\/+/, '');
      const own = hook && (await hook(p, q));
      if (own === false) return;
      let body = null,
        code = 200;
      if (own) {
        body = Buffer.from(own.body ?? '');
        code = own.status || 200;
      } else {
        const roots = p.startsWith('_review/') ? [[REVIEW, p.slice(8)]] : /^(data|assets)\//.test(p) ? [[REPO, p]] : [[RELEASE, p]];
        for (const [r, f] of roots) {
          const x = path.join(r, f);
          if (x.startsWith(r) && fs.existsSync(x) && fs.statSync(x).isFile()) body = fs.readFileSync(x);
        }
        if (!body) {
          code = 404;
          body = fs.existsSync(RELEASE + '/404.html') ? fs.readFileSync(RELEASE + '/404.html') : Buffer.from('');
          p = '404.html';
        }
      }
      const ext = path.extname(p).slice(1),
        h = { 'content-type': T[ext] || 'application/octet-stream', 'cache-control': own ? 'no-store' : 'max-age=600' };
      if (/html|js|json|css|svg|txt|xml/.test(ext) && /gzip/.test(q.headers['accept-encoding'] || '')) {
        body = zlib.gzipSync(body);
        h['content-encoding'] = 'gzip';
      }
      a.writeHead(code, h);
      a.end(body);
    });
    s.listen(port, host, () => ready({ url: `http${h2 ? 's' : ''}://${host}:${s.address().port}`, close: () => s.close(), s }));
  });
if (process.argv[1] === fileURLToPath(import.meta.url))
  serve(+process.argv[2] || 8080, process.argv[3] || '127.0.0.1').then((s) => console.log(s.url));
