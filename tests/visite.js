// Il contatore delle visite: che cosa parte davvero, che non ci sia il codice della partita, e che senza contatore il sito funzioni uguale.
// Le pagine sono quelle di questa cartella, servite con l'indirizzo del sito vero; verso Cloudflare non parte niente. Serve internet: node visite.js [cf]
const L = require('./lib'),
  fs = require('fs'),
  path = require('path');
const { note, att } = L;
const CF = process.argv[2] === 'cf', // l'indirizzo su Cloudflare, che ha il suo contatore
  SITO = CF ? 'https://giochidinatale.lrantucci52.workers.dev/' : 'https://lrantucci52.github.io/giochi-natale/',
  R = path.join(__dirname, '..'),
  CODICE = 'QZXW7K9P',
  TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch();
  const apri = async (pagina, blocca) => {
    const c = await b.newContext(),
      p = await c.newPage(),
      partiti = [],
      esterni = [],
      errori = [];
    let script = '';
    await c.exposeBinding('__visita', (_, u, d) => partiti.push([u, d]));
    await c.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
      const segna = async (u, d) => __visita(String(u), d instanceof Blob ? await d.text() : String(d ?? '')),
        cf = u => String(u).includes('cloudflareinsights');
      navigator.sendBeacon = (u, d) => (segna(u, d), true);
      const f = window.fetch;
      window.fetch = (u, o) => (cf(u?.url || u) ? (segna(u?.url || u, o?.body), Promise.resolve(new Response(''))) : f(u, o));
      const apre = XMLHttpRequest.prototype.open,
        manda = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.open = function (m, u, ...x) {
        this.__u = u;
        return apre.call(this, m, u, ...x);
      };
      XMLHttpRequest.prototype.send = function (d) {
        return cf(this.__u) ? void segna(this.__u, d) : manda.call(this, d);
      };
    });
    p.on('pageerror', e => errori.push(String(e)));
    p.on(
      'request',
      r => r.url().includes('cloudflareinsights') && esterni.push([r.url(), r.frame().url(), r.headers().referer || '']),
    );
    p.on('response', r => r.url().includes('beacon.min.js') && (script = r.status()));
    await c.route(SITO + '**', r => {
      const f = path.join(R, new URL(r.request().url()).pathname.replace(/^\/(giochi-natale\/)?/, '') || 'index.html');
      return fs.existsSync(f) && fs.statSync(f).isFile()
        ? r.fulfill({ body: fs.readFileSync(f), contentType: TIPI[path.extname(f)] || 'application/octet-stream' })
        : r.fulfill({ status: 404, body: '' });
    });
    if (blocca) await c.route(/cloudflareinsights/, r => r.abort());
    await p.goto(SITO + pagina);
    await att(9000);
    const vivo = await p.evaluate(() => (document.querySelector('#app,#m')?.innerText || '').length > 20),
      telaio = p.frames().some(f => f.url().includes(CF ? '/visite/cf-' : '/visite/t'));
    await p.goto('about:blank'); // alcuni dati partono quando si chiude
    await att(800);
    await c.close();
    return { partiti, esterni, errori, vivo, telaio, script };
  };
  const [tv, tel, no] = await Promise.all([apri('', 0), apri('t.html#' + CODICE, 0), apri('t.html#' + CODICE, 1)]);
  for (const [n, x] of [
    ['TV', tv],
    ['telefono', tel],
  ]) {
    T(`${n}: la pagina funziona e apre il contatore`, x.vivo && x.telaio && !x.errori.length, x.errori);
    T(
      `${n}: a Cloudflare parla solo la paginetta`,
      x.esterni.every(e => e[1].includes('/visite/')),
      JSON.stringify(x.esterni),
    );
    if (x.script === 200) {
      T(`${n}: la visita parte`, x.partiti.length > 0);
      console.log(n, JSON.stringify(x.partiti).slice(0, 3000));
    } else console.log(`${n}: Cloudflare non raggiungibile da qui, la visita non si può provare`);
  }
  T('il codice della partita non esce mai', !JSON.stringify([tel.partiti, tel.esterni]).includes(CODICE));
  T('con il contatore bloccato il telefono funziona uguale', no.vivo && !no.errori.length, no.errori);
  console.log(`visite: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
