// Aprendo i giochi dal browser di una TV: processore LENTA volte più lento (20 se non si dice), schermo 1920×1080.
// Misura quanto ci mette la TV a rispondere ai telefoni e quanto è in ritardo il disegno.
const L = require('./lib'),
  { att, NOMI, note } = L,
  LENTA = +process.env.LENTA || 20,
  N = +process.env.N || 10;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
const medio = L => [...L].sort((a, b) => a - b)[L.length >> 1];
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false, ua: process.env.UA }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice);
  const F = await Promise.all(
    Array.from({ length: N }, async (_, i) => {
      const f = await L.phone(b, cod, NOMI[i], { bot: false });
      f.setDefaultTimeout(60000);
      await f.waitForSelector('#nome');
      await f.fill('#nome', NOMI[i]);
      await f.click('form .btn');
      await f.click('.edav .pri');
      return f;
    }),
  );
  for (let i = 0; i < 100 && (await J(() => S.people.length)) < N; i++) await att(100);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: LENTA });
  await att(3000);
  await J(() => {
    window.lungo = [];
    let da = performance.now();
    setInterval(() => {
      const t = performance.now();
      lungo.push(t - da - 50);
      da = t;
    }, 50);
  });
  const misura = async nome => {
    const x = await J(() => {
      const r = [Math.round(Math.max(0, ...lungo)), Math.round(lungo.reduce((a, b) => a + Math.max(0, b), 0) / 100) / 10];
      lungo.length = 0;
      return r;
    });
    console.log(`   ${nome}: blocco più lungo ${x[0]} ms, bloccata ${x[1]} s in tutto`);
    return x;
  };
  await misura('a riposo, primi secondi');
  await att(6000);
  await misura('a riposo');
  // un comando dell'admin: quanto passa prima che il suo telefono cambi schermata
  const chi = await J(() => name(Comando.admin())),
    A = F.find(f => f.nome === chi),
    giri = [];
  for (const [a, v] of [
    ['go', 'teams'],
    ['go', 'home'],
    ['go', 'score'],
    ['go', 'home'],
    ['play', 'lati'],
    ['go', 'home'],
    ['play', 'trivia'],
    ['go', 'home'],
  ]) {
    const t = Date.now(),
      k = await A.evaluate(() => schermo.cm?.k);
    await J(([a, v]) => setTimeout(() => (ACT[a](v), render())), [a, v]);
    await A.waitForFunction(k => schermo.cm?.k !== k, k, { polling: 20 });
    giri.push(Date.now() - t);
    await att(700);
  }
  T('l’admin vede la schermata nuova', medio(giri) < 1500, medio(giri) + ' ms, al peggio ' + Math.max(...giri));
  await misura('comandi');
  // tutti votano insieme
  await J(() => (start('lati'), ACT.voti(), render()));
  await Promise.all(F.map(f => f.waitForSelector('.o.x button')));
  let t = Date.now();
  await Promise.all(F.map((f, i) => f.click(`.o.x button >> nth=${i % 2}`)));
  await p.waitForFunction(() => S.R.s === 3, null, { timeout: 60000, polling: 100 });
  T(`${N} voti insieme`, Date.now() - t < 6000, Date.now() - t + ' ms');
  await misura('voto');
  // il disegno
  await J(() => {
    S.dis.t = 90;
    start('disegna');
    S.R.ps = [Comando.admin()];
    render();
  });
  await A.locator('.btn').first().waitFor();
  for (let i = 0; i < 4 && (await J(() => S.R.s)) !== 'disegna'; i++) {
    await A.locator('#m button').first().click();
    await att(1500);
  }
  await A.waitForSelector('canvas.foglio');
  await att(3000);
  await misura('foglio aperto');
  const r = await A.locator('canvas.foglio').boundingBox();
  const ritardi = [];
  await A.mouse.move(r.x + 30, r.y + 30);
  await A.mouse.down();
  for (let i = 0; i < 160; i++) {
    await A.mouse.move(r.x + 30 + ((i * 7) % (r.width - 60)), r.y + 40 + i, { steps: 1 });
    await att(25);
    if (i % 20 === 19) {
      const n = await A.evaluate(() => F.tela.linee.at(-1).p.length);
      const t = Date.now();
      await p
        .waitForFunction(n => (Quadro.tela.linee.at(-1)?.p?.length || 0) >= n, n, { timeout: 20000, polling: 20 })
        .catch(() => {});
      ritardi.push(Date.now() - t);
    }
  }
  await A.mouse.up();
  T('il tratto arriva in TV', medio(ritardi) < 500, medio(ritardi) + ' ms, al peggio ' + Math.max(...ritardi));
  await misura('disegno');
  T('filo diretto', true, await A.evaluate(() => String(!!F.filo?.pronto)));
  const persi = await J(() => S.people.filter(Tel.perso).length);
  T('nessun telefono dato per scollegato', !persi, persi);
  await p.screenshot({ path: __dirname + '/out/lenta.png' });
  await b.close();
  console.log(`lenta: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
