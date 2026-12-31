// Nel browser di una TV le animazioni dei giochi ci sono, e intanto i telefoni restano collegati. LENTA=processore più lento
const L = require('./lib'),
  { att, NOMI, note } = L,
  OUT = (process.env.OUT || __dirname + '/out') + '/',
  LENTA = +process.env.LENTA || 1,
  UA =
    'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.5) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/4.0 Chrome/85.0.4183.93 TV Safari/537.36';
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false, ua: UA }),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, t = 60000) =>
      p.waitForFunction(f, a, { timeout: t, polling: 100 }).then(
        () => true,
        () => false,
      );
  T('sulla TV: niente sfocature, animazioni sì', await J(() => senzaVetro && !leggera && !calm));
  const cod = await J(() => S.net.codice),
    F = [];
  for (const n of NOMI.slice(0, 4)) {
    const f = await L.phone(b, cod, n, { bot: true });
    await f.evaluate(() => {
      window.zitta = 0;
      setInterval(() => visto && (zitta = Math.max(zitta, Date.now() - visto)), 200);
    });
    F.push(f);
  }
  await fino(() => S.people.length === 4);
  await att(2500);
  if (LENTA > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: LENTA });
  await J(() => {
    window.persi = 0;
    setInterval(() => S.people.some(Tel.perso) && persi++, 200);
  });
  for (const [g, muove, foto] of [
    ['cavalli', 'corsa', 'Pista'],
    ['schedina', 'gioca', 'Campo'],
  ]) {
    await J(g => {
      start(g);
      if (S.R.s === 'prima') ACT.avvia();
      render();
    }, g);
    await F.reduce((a, f) => a.then(() => f.evaluate(() => (zitta = 0))), Promise.resolve());
    // appena tutti hanno puntato si parte; se manca ancora qualcuno si va avanti dalla TV
    if (!(await fino(m => S.R.s === m, muove, 45000)))
      await J(() => (document.querySelector('.stage .btn.pri') || document.querySelector('.btn.pri'))?.click());
    T(`${g}: si parte`, await fino(m => S.R.s === m, muove));
    const c = foto === 'Pista' ? () => !!Pista.box?.isConnected : () => !!Campo.s,
      tre = await J(c);
    T(`${g}: la scena c’è`, tre);
    const giri = await J(
      () =>
        new Promise(r => {
          let n = 0;
          const da = performance.now(),
            q = () => (
              n++,
              performance.now() - da < 7000 ? requestAnimationFrame(q) : r(Math.round((n / (performance.now() - da)) * 1000))
            );
          requestAnimationFrame(q);
        }),
    );
    await p.screenshot({ path: `${OUT}tvanim_${g}.png` });
    console.log(`   ${g}: ${giri} immagini al secondo, dopo 7 secondi ${(await J(c)) ? 'ancora in 3D' : 'versione piatta'}`);
    if (g === 'cavalli') T('la corsa arriva in fondo', await fino(() => S.R.s === 'arrivo'));
    else await att(8000);
    const z = await Promise.all(F.map(f => f.evaluate(() => zitta)));
    T(`${g}: i telefoni sentono sempre la TV`, Math.max(...z) < 9000, z.join(' '));
    await J(() => (ACT.go('home'), render()));
  }
  T('nessun telefono perso', !(await J(() => persi)));
  await b.close();
  console.log(`tv-animata: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
