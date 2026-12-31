// Reazioni dai telefoni e podio che si scopre: chi può mandarle, quante ne arrivano, che cosa dice il telefono mentre il podio sale, misure.
// Le foto stanno in tests/out/reazioni
const L = require('./lib'),
  fs = require('fs');
const { note, NOMI, att } = L,
  OUT = __dirname + '/out/reazioni';
fs.mkdirSync(OUT, { recursive: true });
let fatte = 0;
const T = (che, ok, x = '') => (ok ? fatte++ : note('REAZIONI', `${che} ${typeof x === 'string' ? x : JSON.stringify(x)}`));
const SCHERMI = [
  // TV, telefono, tema chiaro, meno movimento
  [{ width: 1920, height: 1080 }, { width: 390, height: 760 }, false, false],
  [{ width: 1366, height: 768 }, { width: 320, height: 568 }, true, false],
  [{ width: 820, height: 1180 }, { width: 740, height: 360 }, false, true],
];

const giro = async (b, [vp, vpT, light, calmo], nome) => {
  const p = await L.tv(b, { vp, light, calm: calmo ? 1 : 0 });
  const J = (f, x) => p.evaluate(f, x),
    F = [];
  await J(() => {
    S.sound = false;
    Tel.pazienza = 1e12;
  });
  const cod = await J(() => S.net.codice);
  for (let i = 0; i < 6; i++) {
    const f = await L.phone(b, cod, NOMI[i], { bot: false, vp: vpT, light });
    F.push(f);
    await f.fill('#nome', NOMI[i]);
    await f.click('form .btn.pri, form .btn');
  }
  await att(1200);
  for (const f of F) await f.click('.edav .pri').catch(() => {});
  await J(() => {
    S.visto = true;
    ACT.go('home');
    render();
  });
  await att(600);
  const foto = (pg, n) => pg.screenshot({ path: `${OUT}/${nome}-${n}.png` });
  const file = f => f.evaluate(() => document.querySelectorAll('.reaz button').length);
  const manda = async (giri = 3) => {
    for (let k = 0; k < giri; k++) {
      for (const f of F) await f.evaluate(k => document.querySelectorAll('.reaz button')[k]?.click(), k % 5);
      await att(450);
    }
  };
  const salite = () => J(() => document.querySelectorAll('#reazioni > div').length);
  T('nella pagina dei giochi non ci sono', !(await file(F[1])));

  // il podio sale dal terzo al primo, e nessun telefono dice prima chi ha vinto
  await J(() => {
    start('trivia');
    const R = S.R;
    here().forEach((q, i) => segnaP(R, q.id, [7, 5, 5, 3, 2, 0][i]));
    render();
    premia(R);
    render();
  });
  T('i punti sono dati subito', (await J(() => S.log.length)) === 1);
  if (!calmo) {
    await att(500);
    T('il podio è coperto', await J(() => Podio.sale()));
    const t = await F[0].evaluate(() => document.body.innerText);
    T('il telefono aspetta il podio', /podio/.test(t) && !/7 punti|1°/.test(t), t);
    await foto(F[0], 'tel-podio');
    await att(1000);
    await foto(p, 'podio');
  }
  await p.waitForFunction(() => !Podio.sale(), null, { timeout: 6000 });
  await att(1500);
  T('poi il telefono dice il posto', /1°/.test(await F[0].evaluate(() => document.body.innerText)));
  T('cinque faccine', (await file(F[1])) === 5, await file(F[1]));
  await manda();
  const n = await salite();
  T('arrivano in TV', n >= 6 && n <= 14, String(n));
  await foto(p, 'tv');
  await foto(F[1], 'tel');
  await foto(F[0], 'tel-admin');
  for (const [i, f] of F.entries()) {
    const m = await f.evaluate(() => {
      const r = [...document.querySelectorAll('.reaz button')].map(e => e.getBoundingClientRect());
      return {
        larga: document.documentElement.scrollWidth - innerWidth,
        min: Math.min(...r.map(x => Math.min(x.width, x.height))),
        fuori: r.some(x => x.left < 0 || x.right > innerWidth),
      };
    });
    T('misure telefono ' + i, m.larga <= 0 && m.min >= 44 && !m.fuori, m);
  }
  // chi tocca a raffica ne manda poche, e una faccina che non esiste non entra
  await att(3500);
  T('spariscono da sole', (await salite()) === 0);
  await F[1].evaluate(() => {
    for (let k = 0; k < 40; k++) document.querySelector('.reaz button').click();
  });
  await att(300);
  T('a raffica ne parte una', (await salite()) === 1, String(await salite()));
  await att(400);
  await J(() => {
    const t = Object.keys(S.phones)[2];
    for (const v of [-1, 9, '0', null, 1.5]) Reazioni.arriva(t, { v });
    Reazioni.arriva('nessuno', { v: 0 });
  });
  T('faccine finte no', (await salite()) <= 1);

  // fine della serata
  await J(() => {
    ACT.fine();
    render();
  });
  await p.waitForFunction(() => !Podio.sale(), null, { timeout: 6000 });
  await att(1200);
  await foto(p, 'serata');
  T('chi ha vinto lo legge', /Hai vinto la serata/.test(await F[0].evaluate(() => document.body.innerText)));

  // La più ovvia: gli errori grandi compaiono e se ne vanno
  await J(() => {
    makeTeams(2);
    start('ovvia');
    ovvNuova(S.R);
    ACT.ovvP(S.R.sq[0]);
    Buzzer.chiama(S.R); // senza aspettare gli altri telefoni
    ACT.ovvS('0');
    ACT.ovvG('si');
    ACT.ovvS('-1');
    ACT.ovvS('-1');
    render();
  });
  await att(300);
  T('due errori, due croci', (await J(() => document.querySelectorAll('.croci i').length)) === 2);
  await foto(p, 'croci');
  await att(1800);
  T('le croci se ne vanno', !(await J(() => !!document.querySelector('.croci'))));

  // in pausa, a Lupus e se si spengono non ci sono
  const conta = async () => {
    let n = 0;
    for (const f of F) n += await file(f);
    return n;
  };
  T('durante un gioco chi aspetta le ha', (await conta()) > 0);
  await J(() => {
    ACT.noRe();
    render();
  });
  await att(500);
  T('spente', !(await conta()));
  await J(() => {
    ACT.noRe();
    start('lupus');
    render();
  });
  await att(500);
  T('a Lupus mai', !(await conta()));
  await p.context().close();
  for (const f of F) await f.context().close();
};
(async () => {
  const b = await L.chromium.launch();
  await Promise.all(
    SCHERMI.map((s, i) => giro(b, s, ['tv', 'portatile', 'tablet'][i]).catch(e => note('REAZIONI', i + ' ' + e.stack))),
  );
  await b.close();
  console.log(`REAZIONI: ${fatte} controlli`);
  console.log('ERRORI ' + L.err.length);
  L.err.forEach(x => console.log(x));
  process.exit(L.err.length ? 1 : 0);
})();
