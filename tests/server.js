// Server delle prove: serve il sito sulla porta 8123 e fa da server dei messaggi (MQTT) sulla 8124.
// Rete cattiva: PORTA=8223 CAOS=0.15,400,20 node server.js  → due server dei messaggi (8224 e 8225): si perde il 15% dei
// messaggi, ognuno arriva fino a 400 ms dopo, e ogni 20 secondi uno dei due cade per 10 (ogni quinta volta tutti e due).
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  { Duplex } = require('stream'),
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
  '.webp': 'image/webp',
};
const PORTA = +process.env.PORTA || 8123,
  [PERDE, RITARDO, CADE] = (process.env.CAOS || '0,0,0').split(',').map(Number);
// il collegamento con un telefono: con la rete cattiva i messaggi arrivano in ritardo ma in ordine, e qualcuno si perde
const filo = s => {
  if (!RITARDO && !PERDE) return createWebSocketStream(s);
  const coda = { giu: [], su: [] },
    dopo = (k, f) => {
      const L = coda[k];
      L.push([Date.now() + Math.random() * RITARDO, f]);
      if (L.length > 1) return;
      const passa = () => {
        while (L.length && L[0][0] <= Date.now()) L.shift()[1]();
        if (L.length) setTimeout(passa, Math.max(1, L[0][0] - Date.now()));
      };
      passa();
    },
    d = new Duplex({
      read() {},
      write(b, _, ok) {
        dopo('giu', () => s.readyState === 1 && s.send(b));
        ok();
      },
      destroy(e, ok) {
        s.terminate();
        ok(e);
      },
    });
  // 3 = un messaggio vero; quelli del collegamento passano sempre
  s.on('message', b => (b[0] >> 4 === 3 && Math.random() < PERDE) || dopo('su', () => !d.destroyed && d.push(b)));
  s.on('close', () => d.destroy());
  s.on('error', () => d.destroy());
  return d;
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
          // le immagini restano nel telefono, come con GitHub Pages: se no a ogni pagina si richiedono tutte
          ...(/\.(webp|png|svg)$/.test(f) ? { 'cache-control': 'max-age=600' } : {}),
          ...(gz ? { 'content-encoding': 'gzip' } : {}),
        });
        r.end(gz ? gzipSync(b) : b);
      });
    })
    .listen(PORTA, '127.0.0.1');
  const giu = [false, false];
  for (const k of CADE ? [0, 1] : [0]) {
    const h = http.createServer(),
      w = new WebSocketServer({ server: h, handleProtocols: () => 'mqtt' });
    w.on('connection', (s, q) => {
      if (giu[k]) return s.terminate();
      s.k = k;
      const d = filo(s);
      d.on('error', () => {});
      broker.handle(d, q);
    });
    h.listen(PORTA + 1 + k, '127.0.0.1', () => k || console.log('pronto'));
    let n = k;
    if (CADE)
      setInterval(() => {
        if (++n % 2 && n % 5) return;
        giu[k] = true;
        w.clients.forEach(s => s.terminate());
        setTimeout(() => (giu[k] = false), 10000);
      }, CADE * 1000);
  }
})();
