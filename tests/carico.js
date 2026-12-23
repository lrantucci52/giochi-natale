// Tenuta con tanti telefoni: 30 telefoni veri (browser) che votano insieme. Misura i tempi e il traffico.
const L = require('./lib'),
  { att, NOMI } = L,
  N = +process.argv[2] || 30;
const conta = async () => (await fetch(L.B + '_conta')).json();
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    cod = await p.evaluate(() => S.net.codice);
  await p
    .evaluate(() => {
      window.__d = [];
      const r = render;
      render = (...a) => {
        const t = performance.now();
        r(...a);
        __d.push(performance.now() - t);
      };
    })
    .catch(() => {});
  let t = Date.now();
  const F = await Promise.all(Array.from({ length: N }, (_, i) => L.phone(b, cod, NOMI[i], { bot: false })));
  await Promise.all(
    F.map(async (f, i) => {
      f.setDefaultTimeout(40000);
      await f.waitForSelector('#nome');
      await f.fill('#nome', NOMI[i]);
      await f.click('form .btn');
      await f.waitForSelector('.coppia .pri');
      await f.click('.coppia .pri');
    }),
  );
  for (let i = 0; i < 100 && (await p.evaluate(() => S.people.length)) < N; i++) await att(100);
  console.log(
    `${await p.evaluate(() => S.people.length)} telefoni entrati insieme in ${Date.now() - t} ms (compresa l'apertura delle pagine)`,
  );
  await p.evaluate(() => makeTeams(5));
  for (const g of ['lati', 'probabile']) {
    const c0 = await conta();
    await p.evaluate(g => {
      start(g);
      ACT[g === 'lati' ? 'voti' : 'prob']();
      render();
    }, g);
    t = Date.now();
    await Promise.all(F.map(f => f.waitForSelector('.o button')));
    const arrivo = Date.now() - t;
    // tutti i telefoni votano nello stesso istante
    await p.evaluate(() => {
      window.__v = [];
      const k = S.R.b;
      const i = setInterval(() => {
        const n = Object.keys(k.v).length;
        if (n >= __v.length + 1) while (__v.length < n) __v.push(Date.now());
        if (__v.length >= S.people.length) clearInterval(i);
      }, 5);
    });
    const quando = Date.now() + 1500;
    await Promise.all(
      F.map((f, i) =>
        f.evaluate(
          ([q, i]) =>
            setTimeout(() => {
              const B = document.querySelectorAll('.o button');
              B[i % B.length].click();
            }, q - Date.now()),
          [quando, i],
        ),
      ),
    );
    for (let i = 0; i < 100 && (await p.evaluate(() => __v.length)) < N; i++) await att(100);
    const v = await p.evaluate(() => __v),
      c1 = await conta();
    console.log(
      `${g}: la domanda arriva a tutti in ${arrivo} ms; ${v.length} voti insieme: il primo in ${v[0] - quando} ms, l'ultimo in ${v.at(-1) - quando} ms; ${c1.messaggi - c0.messaggi} messaggi, ${Math.round((c1.byte - c0.byte) / 1024)} KB`,
    );
    await att(1500);
    if ((await p.evaluate(() => S.R.s)) < 3) L.note(g, 'voto non chiuso');
  }
  const c0 = await conta();
  await att(10000);
  const c1 = await conta();
  console.log(`a riposo: ${((c1.messaggi - c0.messaggi) / 10).toFixed(1)} messaggi al secondo`);
  const d = await p.evaluate(() => {
    const t = performance.now();
    for (let i = 0; i < 100; i++) render(undefined, true);
    const a = (performance.now() - t) / 100,
      t2 = performance.now();
    for (let i = 0; i < 100; i++) render();
    return [a, (performance.now() - t2) / 100];
  });
  console.log(`disegno TV: ${d[0].toFixed(2)} ms se non cambia niente, ${d[1].toFixed(2)} ms completo`);
  console.log('ERRORI', L.err.length);
  await b.close();
})().catch(e => (console.log('CRASH', e.message), process.exit(1)));
