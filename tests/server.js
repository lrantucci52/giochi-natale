// Server delle prove: serve il sito sulla porta 8123 e fa da server dei messaggi (MQTT) sulla 8124.
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  { gzipSync } = require('zlib'),
  { WebSocketServer, createWebSocketStream } = require('ws');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const TIPI = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
(async () => {
  const broker = await (await import('aedes')).Aedes.createBroker({ concurrency: 200 });
  let messaggi = 0,
    byte = 0;
  broker.on('publish', (p, c) => c && (messaggi++, (byte += p.payload.length)));
  http
    .createServer((q, r) => {
      const u = decodeURIComponent(q.url.split(/[?#]/)[0]);
      if (u === '/_conta') return r.end(JSON.stringify({ messaggi, byte }));
      const f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
      if (!f.startsWith(ROOT)) return r.writeHead(403).end();
      fs.readFile(f, (e, b) => {
        // compresso, come fa GitHub Pages
        const gz = !e && /gzip/.test(q.headers['accept-encoding']) && /\.(html|js|css|svg)$/.test(f);
        r.writeHead(e ? 404 : 200, {
          'content-type': TIPI[path.extname(f)] || 'text/plain',
          ...(gz ? { 'content-encoding': 'gzip' } : {}),
        });
        r.end(gz ? gzipSync(b) : b);
      });
    })
    .listen(8123, '127.0.0.1');
  const h = http.createServer();
  new WebSocketServer({ server: h, handleProtocols: () => 'mqtt' }).on('connection', (s, q) => {
    const d = createWebSocketStream(s);
    d.on('error', () => {});
    broker.handle(d, q);
  });
  h.listen(8124, '127.0.0.1', () => console.log('pronto'));
})();
