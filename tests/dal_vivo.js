// Sito vero e server dei messaggi veri: quali server rispondono, e se la serata regge.
// SOLO=nostro prova con il nostro punto di collegamento e basta, SOLO=riserva come se il nostro fosse spento.
const L = require('./lib'),
  { att } = L,
  SITO = process.argv[2] || L.B,
  N = +process.argv[3] || 12,
  SOLO = process.env.SOLO,
  SPENTI = { nostro: /^wss:(?!.*workers\.dev)/, riserva: /workers\.dev/ }[SOLO];
// una finestra che non arriva ai server da tenere spenti
const finestra = async (b, o) => {
  const c = await b.newContext(o);
  if (SPENTI) await c.routeWebSocket(SPENTI, w => w.close());
  return c;
};
const no = [];
const T = (n, c) => (console.log(c ? ' ok' : '!! FALLITO', n), c || no.push(n));
(async () => {
  const b = await L.chromium.launch(),
    p = await (await finestra(b, { viewport: { width: 1366, height: 768 } })).newPage(),
    J = (f, a) => p.evaluate(f, a);
  p.on('pageerror', e => T('errore TV ' + e.message, false));
  await p.goto(SITO + 'index.html');
  // server per server: in quanto tempo risponde, o perché no (anche quelli di riserva, qui solo per confronto)
  const esami = await J(
    L =>
      Promise.all(
        L.map(
          u =>
            new Promise(fine => {
              const t0 = Date.now(),
                r = [],
                w = new WebSocket(u.endsWith('/') ? u + '0'.repeat(32) : u, 'mqtt'),
                di = x => r.push(`${x} ${Date.now() - t0} ms`);
              w.binaryType = 'arraybuffer';
              w.onopen = () => {
                di('aperto');
                const id = [...('gdnprova' + Rete.caso(8))].map(c => c.charCodeAt(0));
                w.send(new Uint8Array([0x10, 12 + id.length, 0, 4, 77, 81, 84, 84, 4, 2, 0, 50, 0, id.length, ...id]));
              };
              w.onmessage = e => di('risposta ' + [...new Uint8Array(e.data)].slice(0, 6));
              w.onclose = e => (di(`chiuso ${e.code} ${e.reason}`), fine(`${u}: ${r.join(', ')}`));
              setTimeout(() => fine(`${u}: ${r.join(', ') || 'muto'}`), 9000);
            }),
        ),
      ),
    [...(await J(() => Rete.server))],
  );
  console.log(esami.join('\n'));
  for (let i = 0; i < 40 && !(await J(() => Tel.su)); i++) await att(250);
  const su = await J(() => Tel.su);
  console.log('server collegati alla TV:', su, 'di', esami.length);
  console.log(await J(() => Tel.r.quali().join(' ')));
  T('almeno un server', su > 0);
  if (SOLO === 'nostro') T('solo il nostro', su === 1);
  else T('almeno due server, così uno può cadere', su > 1);
  const url = await J(() => indirizzo());
  T('indirizzo nel QR', url.startsWith(SITO + 't.html#'));
  const t0 = Date.now();
  const F = await Promise.all(
    Array.from({ length: N }, async (_, i) => {
      const f = await (await finestra(b, { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })).newPage();
      f.setDefaultTimeout(40000);
      f.on('pageerror', e => T('errore telefono ' + e.message, false));
      await f.goto(url);
      await f.waitForSelector('#nome');
      await f.fill('#nome', L.NOMI[i]);
      await f.click('form .btn');
      await f.waitForSelector('.edav .pri');
      await f.click('.edav .pri');
      return f;
    }),
  );
  for (let i = 0; i < 100 && (await J(() => S.people.length)) < N; i++) await att(100);
  T(`${N} telefoni dentro in ${Date.now() - t0} ms`, (await J(() => S.people.length)) === N);
  for (let g = 1; g <= 4; g++) {
    await J(() => {
      start('lati');
      ACT.voti();
      render();
    });
    const t = Date.now();
    await Promise.all(
      F.map(async (f, i) => {
        await f.waitForFunction(k => schermo?.k === k, await J(() => S.R.b.k));
        await f.click('.o.x button >> nth=' + (i % 2));
      }),
    );
    for (let i = 0; i < 150 && (await J(() => S.R.s)) !== 3; i++) await att(100);
    T(
      `voto ${g}: ${await J(() => (S.R.s === 3 ? S.R.A.length + S.R.B.length : 0))} su ${N} in ${Date.now() - t} ms`,
      await J(n => S.R.s === 3 && S.R.A.length + S.R.B.length === n, N),
    );
  }
  await b.close();
  console.log(no.length ? 'NON SUPERATE: ' + no.length : 'TUTTO VERDE');
  process.exit(no.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.message), process.exit(1)));
