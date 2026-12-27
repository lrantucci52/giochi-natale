// Si passa a un altro schermo (o la TV ha perso tutto): i telefoni inquadrano il codice nuovo e riportano persone, punti e squadre.
const L = require('./lib'),
  { att, NOMI, note } = L,
  OUT = __dirname + '/out/';
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
const fino = (pag, f, a, ms = 9000) =>
  pag.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(
    () => true,
    () => false,
  );
(async () => {
  const b = await L.chromium.launch(),
    vecchia = await L.tv(b, { clock: false }),
    cod = await vecchia.evaluate(() => S.net.codice),
    F = [];
  await vecchia.evaluate(() => ((Riporta.OGNI = 300), (Riporta.ultima[1] = 1)));
  for (const n of NOMI.slice(0, 4)) {
    const f = await L.phone(b, cod, n, { bot: false });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  T('4 persone', await fino(vecchia, () => S.people.length === 4));
  const prima = await vecchia.evaluate(() => {
    makeTeams(2);
    S.teams[0].name = 'Vischio';
    S.sera = 's';
    award([[S.people[0].id, 7], [S.people[2].id, 3]], 'Prova'); // prettier-ignore
    S.santa = null;
    start('impostore');
    if (S.R.s === 'prima') ACT.avvia();
    render();
    return S.people.map(p => [p.id, p.name, p.pts, p.team]);
  });
  await att(1000);
  await vecchia.evaluate(() => {
    for (const l of Object.values(Tel.live)) l.copT = 0;
    Riporta.ultima[1] = 0;
    for (const t in Tel.live) Tel.invia(t);
  });
  await att(700);
  const copia = await F[0].evaluate(() => localStorage.getItem('giochi-natale-copia'));
  T('il telefono ha la copia, con i punti', JSON.parse(copia || '{}').d?.p?.[0]?.[2] === 7, `${copia?.length} byte`);
  const segreti = await vecchia.evaluate(() => [S.net.priv.d, S.R.w, S.R.par, S.R.parola].filter(x => typeof x === 'string'));
  T('niente di segreto dentro', segreti.length > 0 && !segreti.some(x => copia.includes(x)));
  await vecchia.context().close();

  // lo schermo nuovo
  const p = await L.tv(b, { clock: false }),
    nuovo = await p.evaluate(() => S.net.codice);
  T('il codice è un altro', nuovo !== cod);
  // un amico nuovo arriva prima di tutti, e uno di prima ha riscritto il nome senza guardare
  const z = await L.phone(b, nuovo, 'Zoe', { bot: false });
  await z.waitForSelector('#nome');
  await att(600);
  T('chi non c’era non vede niente di strano', (await z.locator('text=No, entro da capo').count()) === 0);
  await z.fill('#nome', 'Zoe');
  await z.click('form .btn');
  await fino(p, () => S.people.length === 1);
  const daCapo = f => f.click('text=No, entro da capo');
  const url = f => f.url().split('#')[0] + '#' + nuovo,
    vai = async f => {
      await f.goto('about:blank');
      await f.goto(f.dove);
    };
  for (const f of F) f.dove = url(f);
  await vai(F[1]);
  await F[1].waitForSelector('text=No, entro da capo');
  await F[1].screenshot({ path: OUT + 'riporta.png', fullPage: true });
  await daCapo(F[1]);
  await F[1].fill('#nome', NOMI[1]);
  await F[1].click('form .btn');
  await fino(p, () => S.people.length === 2);
  await vai(F[0]);
  await F[0].waitForSelector('text=No, entro da capo');
  await F[0].click('.btn.pri');
  T('la serata torna', await fino(p, () => S.people.length === 5));
  const dopo = await p.evaluate(() => S.people.map(x => [x.id, x.name, x.pts, x.team]));
  T('stesse persone, punti e squadre', JSON.stringify(dopo.slice(0, 4)) === JSON.stringify(prima), JSON.stringify(dopo));
  T('e chi è arrivato adesso resta', dopo[4][1] === 'Zoe');
  T('squadre e serata soft', await p.evaluate(() => S.teams[0].name === 'Vischio' && S.sera === 's' && S.view === 'home'));
  T('chi ha toccato è al suo posto', await fino(F[0], n => schermo.me?.n === n && schermo.me.pts === 7, NOMI[0]));
  T('chi aveva riscritto il nome pure', await fino(F[1], n => schermo.me?.n === n && schermo.me.sq, NOMI[1]));
  await p.screenshot({ path: OUT + 'riporta_tv.png' });
  await vai(F[2]);
  await F[2].waitForSelector('text=No, entro da capo');
  await F[2].screenshot({ path: OUT + 'riporta2.png', fullPage: true });
  await F[2].click('.btn.pri');
  T('il terzo ritrova i suoi punti', await fino(F[2], n => schermo.me?.n === n && schermo.me.pts === 3, NOMI[2]));
  // chi tocca «Entra» prima ancora che il telefono trovi la TV: glielo si chiede lo stesso
  await F[3].goto('about:blank');
  await F[3].goto(F[3].dove);
  await F[3].evaluate(n => {
    const i = document.querySelector('#nome');
    if (i && !host) {
      i.value = n;
      i.form.requestSubmit();
    }
  }, NOMI[3]);
  await F[3].waitForSelector('text=No, entro da capo');
  await F[3].click('.btn.pri');
  T('il quarto anche', await fino(F[3], n => schermo.me?.n === n, NOMI[3]));
  T('nessuno è doppio', await p.evaluate(() => S.people.length === 5 && S.people.every(x => x.tel)));
  // una copia scritta male non passa
  T(
    'una copia falsa non entra',
    await p.evaluate(() => {
      const x = Riporta.pulisci({
        p: [['p1', '<img src=x>', 1e99, 'a', 0, 'zz', ['x'], 0], ['p2" onload="', 'B', 1], ['p3', '', 1], 7],
        q: [
          ['t0', 'A', 'red;"', 'p1'],
          ['x"y', 'B', 0],
        ],
        u: { vero: [1, 'a', -3], __proto__: [1], pippo: [1] },
        f: 'constructor',
      });
      return (
        x.persone.length === 1 && x.persone[0].pts === 0 && x.squadre.length === 1 && COL.includes(x.squadre[0].col) &&
        JSON.stringify(x.usati) === '{"vero":[1]}' && x.freq in FREQ && !Riporta.pulisci(null) && !Riporta.pulisci({ p: [], q: [] }) // prettier-ignore
      );
    }),
  );
  // a serata cominciata una copia di un'altra sera non cancella niente
  T(
    'a serata cominciata non si sovrascrive',
    await p.evaluate(() => {
      const n = S.people.length,
        ph = { err: '' };
      Riporta.prendi('X', ph, { c: 'ALTRO', io: 'p1', d: { p: [['p1', 'Uno', 1]], q: [] } });
      return S.people.length === n && !!ph.err;
    }),
  );
  await b.close();
  console.log(`riporta: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
