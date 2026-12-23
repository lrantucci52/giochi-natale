// Sito vero e server dei messaggi veri: quali server rispondono, e se la serata regge anche con uno solo.
const L = require('./lib'),
  { att } = L,
  SITO = process.argv[2] || L.B,
  N = +process.argv[3] || 12;
const no = [];
const T = (n, c) => (console.log(c ? ' ok' : '!! FALLITO', n), c || no.push(n));
(async () => {
  const b = await L.chromium.launch(),
    p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(),
    J = (f, a) => p.evaluate(f, a);
  p.on('pageerror', e => T('errore TV ' + e.message, false));
  await p.goto(SITO + 'index.html');
  for (let i = 0; i < 40 && !(await J(() => Tel.su)); i++) await att(250);
  await att(3000);
  const su = await J(() => Tel.su);
  console.log('server collegati alla TV:', su, 'di 4');
  console.log(await J(() => Tel.r.quali().join(' ')));
  T('almeno un server', su > 0);
  T('almeno due server, così uno può cadere', su > 1);
  const url = await J(() => indirizzo());
  T('indirizzo nel QR', url.startsWith(SITO + 't.html#'));
  const t0 = Date.now();
  const F = await Promise.all(
    Array.from({ length: N }, async (_, i) => {
      const f = await (await b.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })).newPage();
      f.setDefaultTimeout(40000);
      f.on('pageerror', e => T('errore telefono ' + e.message, false));
      await f.goto(url);
      await f.waitForSelector('#nome');
      await f.fill('#nome', L.NOMI[i]);
      await f.click('form .btn');
      await f.waitForSelector('.coppia .pri');
      await f.click('.coppia .pri');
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
