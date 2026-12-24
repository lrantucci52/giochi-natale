// La frase la sceglie chi è di turno dal telefono: pronta, scritta o a voce (Non ho mai, Chi è più probabile che…).
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/';
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : ' NO', n, v ? '' : x));
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice);
  const fino = (f, a) =>
    p.waitForFunction(f, a, { timeout: 6000, polling: 60 }).then(
      () => true,
      () => false,
    );
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries())
    F.push(await L.phone(b, cod, n, { bot: false, light: i === 1, vp: i === 2 ? { width: 320, height: 568 } : undefined }));
  for (const f of F) {
    await f.fill('#nome', f.nome);
    await f.click('.btn.pri');
    await f.locator('.edav .btn.pri').click();
  }
  const turno = async () => F[await J(() => S.people.findIndex(x => x.id === S.R.ps[0]))],
    prossimo = async () => {
      await J(() => {
        ACT.next();
        render({});
      });
      const f = await turno();
      await f.waitForSelector('#fra');
      await L.att(1700); // il lampo «Tocca a te!» e la pausa dopo un tocco
      return f;
    };
  for (const [g, scritta, attesa] of [
    ['mai', 'Io non ho mai baciato una <b>suocera</b>.', 'Non ho mai baciato una <b>suocera</b>'],
    ['probabile', 'Che litighi con il navigatore?', 'litighi con il navigatore'],
  ]) {
    await J(g => {
      S.vostre[g] = 1; // vale solo senza telefoni
      start(g);
      render({ a: 'play' });
    }, g);
    let f = await prossimo();
    T(g + ': la frase pronta è già lì', await J(() => S.R.i != null));
    T(
      'sulla TV c’è solo di chi è il turno',
      await J(() => !document.querySelector('#app .card .l') && !!document.querySelector('.avviso')),
    );
    T(
      'gli altri aspettano',
      (await F.find(x => x !== f)
        .locator('.btn:visible, #fra')
        .count()) <= 1,
    );
    await f.screenshot({ path: `${OUT}frase_${g}.png` });
    const prima = await J(() => S.R.i);
    await f.locator('.btn', { hasText: 'Un’altra' }).click();
    T('se ne chiede un’altra', await fino(i => S.R.i !== i, prima));
    await L.att(1600);
    await f.locator('.btn', { hasText: 'Usa questa' }).click();
    T('usa questa: votano tutti', await fino(() => S.R.s === 2 && S.R.b?.who.length === 3 && S.R.b.t.includes(tx(S.R).t)));
    f = await prossimo();
    await f.fill('#fra', scritta);
    await f.screenshot({ path: `${OUT}frase_${g}_scritta.png` });
    await f.click('.manda');
    T('scritta: va sulla TV, sistemata', await fino(t => S.R.frase === t && S.R.s === 2, attesa), await J(() => S.R.frase));
    T(
      'come testo, non come codice',
      await fino(
        t => app.textContent.includes(t) && ![...app.querySelectorAll('b')].some(x => x.textContent === 'suocera'),
        attesa,
      ),
    );
    T('vota chi deve', await J(g => S.R.b.who.length === (g === 'mai' ? 2 : 3), g));
    await p.screenshot({ path: `${OUT}frase_${g}_tv.png` });
    for (const x of F) {
      const o = x.locator('.o button');
      if (await o.count()) await o.first().click();
    }
    T(
      'si arriva in fondo',
      await (async () => {
        for (let i = 0; i < 20 && (await J(() => S.R.s)) !== 4; i++) (await p.clock.runFor(1500), await L.att(120));
        return (await J(() => S.R.s)) === 4;
      })(),
    );
    f = await prossimo();
    await f.locator('.btn.lieve').click();
    T('a voce: si vota senza scritta', await fino(() => S.R.s === 2 && S.R.i == null && !S.R.frase && /a voce/.test(S.R.b.s)));
    f = await prossimo();
    await J(() => {
      const x = S.people.find(p => p.id === S.R.ps[0]);
      Object.defineProperty(x, 'senza', { get: () => window.giu, set() {}, configurable: true });
      window.giu = true;
      render({});
    });
    T('telefono scollegato: si sceglie sulla TV', await fino(() => !!document.querySelector('#app [data-a=hint]')));
    await J(() => (window.giu = false));
  }
  for (const f of F) T('niente esce di lato', await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await b.close();
  console.log(`frase: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
