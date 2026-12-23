// Rete cattiva: quanto ci mette ogni domanda ad arrivare a tutti e ogni voto a tornare, e se qualcosa resta fermo per sempre.
// Prima: PORTA=8223 CAOS=0.15,400,20 node server.js · poi: PORTA=8223 node tempesta.js [telefoni] [minuti]
const L = require('./lib'),
  { att, NOMI } = L,
  N = +process.argv[2] || 12,
  MINUTI = +process.argv[3] || 1.5;
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice);
  const F = await Promise.all(Array.from({ length: N }, (_, i) => L.phone(b, cod, NOMI[i], { bot: false })));
  await Promise.all(
    F.map(async (f, i) => {
      f.setDefaultTimeout(60000);
      await f.waitForSelector('#nome');
      await f.fill('#nome', NOMI[i]);
      await f.click('form .btn');
      await f.waitForSelector('.edav .pri');
      await f.click('.edav .pri');
    }),
  );
  // memoria usata dalla TV e da un telefono, dopo aver fatto pulizia: in una serata lunga non deve crescere
  const cdp = await Promise.all([p, F[0]].map(x => x.context().newCDPSession(x))),
    memoria = async () => {
      const r = [];
      for (const c of cdp) {
        await c.send('HeapProfiler.collectGarbage');
        r.push(((await c.send('Runtime.getHeapUsage')).usedSize / 1048576).toFixed(1));
      }
      return r.join(' e ');
    },
    m0 = await memoria();
  const tempi = [],
    fine = Date.now() + MINUTI * 60000;
  for (let giro = 0; Date.now() < fine; giro++) {
    await J(() => {
      start('lati');
      ACT.voti();
      render();
    });
    const t = Date.now(),
      k = await J(() => S.R.b.k);
    // ognuno vota appena vede la domanda nuova, una volta sola: se il voto si perde deve ripartire da solo
    const viste = await Promise.all(
      F.map(async (f, i) => {
        try {
          await f.waitForFunction(
            k => typeof schermo === 'object' && schermo?.k === k && document.querySelector('.o button'),
            k,
            {
              timeout: 45000,
            },
          );
          const v = Date.now() - t;
          await f.evaluate(i => document.querySelectorAll('.o button')[i % 2].click(), i);
          return v;
        } catch {
          L.note('giro ' + giro, `${NOMI[i]} non ha mai visto la domanda`);
          return 45000;
        }
      }),
    );
    let ok = false;
    for (let i = 0; i < 450 && !(ok = await J(k => S.R.b?.k !== k || Object.keys(S.R.b.v).length === S.people.length, k)); i++)
      await att(100);
    const tutti = Date.now() - t;
    if (!ok)
      L.note(
        'giro ' + giro,
        'voti mai arrivati: ' +
          (await J(() =>
            S.people
              .filter(x => !(x.id in S.R.b.v))
              .map(x => x.name)
              .join(),
          )),
      );
    tempi.push([Math.max(...viste), tutti]);
    await att(700);
  }
  const ord = i => tempi.map(x => x[i]).sort((a, b) => a - b),
    di = (v, q) => v[Math.min(v.length - 1, Math.floor(v.length * q))];
  const a = ord(0),
    c = ord(1);
  console.log(
    `${tempi.length} domande a ${N} telefoni. Domanda vista da tutti: di solito ${di(a, 0.5)} ms, al peggio ${a.at(-1)} ms. Voti tutti arrivati: di solito ${di(c, 0.5)} ms, al peggio ${c.at(-1)} ms`,
  );
  console.log(`memoria di TV e telefono: ${m0} MB all’inizio, ${await memoria()} MB alla fine`);
  console.log('ERRORI', L.err.length);
  await b.close();
})().catch(e => (console.log('CRASH', e.message), process.exit(1)));
