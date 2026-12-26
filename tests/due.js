// Due telefoni e una TV lenta e vecchia, com'è successo davvero: nessuno dei due deve far cadere l'altro. LENTA=processore più lento, MIN=minuti
const L = require('./lib'),
  { att, NOMI, note } = L,
  LENTA = +process.env.LENTA || 1,
  MIN = +process.env.MIN || 2;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false, ua: process.env.UA }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    F = [];
  for (const n of NOMI.slice(0, 2)) {
    const f = await L.phone(b, cod, n, { bot: false });
    f.setDefaultTimeout(60000);
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    // il silenzio più lungo della TV, e se compare l'avviso del collegamento
    await f.evaluate(() => {
      window.zitta = 0;
      window.avvisi = [];
      setInterval(() => {
        zitta = Math.max(zitta, Date.now() - visto);
        const t = $('#rete')?.textContent;
        if (t && !avvisi.includes(t)) avvisi.push(t);
      }, 200);
    });
    F.push(f);
  }
  for (let i = 0; i < 100 && (await J(() => S.people.length)) < 2; i++) await att(100);
  await J(() => {
    window.persi = 0;
    setInterval(() => S.people.some(Tel.perso) && persi++, 200);
  });
  if (LENTA > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: LENTA });
  // si gira per il sito e si gioca, un telefono per volta e insieme
  const fine = Date.now() + MIN * 60000;
  for (let i = 0; Date.now() < fine; i++) {
    await J(i => {
      const g = ['lati', 'trivia', 'tris', 'disegna', 'tabu', 'vof'].filter(g => G[g]);
      if (i % 2) ACT.go('home');
      else start(g[(i / 2) % g.length]);
      render();
    }, i);
    await att(2500);
    for (const f of i % 3 ? [F[i % 2]] : F)
      await f.evaluate(() => document.querySelector('#m .o button:not(:disabled)')?.click());
    await att(1500);
  }
  for (const [i, f] of F.entries()) {
    const [z, a] = await f.evaluate(() => [zitta, avvisi]);
    T(`telefono ${i + 1}: la TV si è sempre fatta sentire`, z < 9000, z + ' ms');
    T(`telefono ${i + 1}: nessun avviso`, !a.length, a.join(' | '));
  }
  T('la TV non ha mai perso nessuno', !(await J(() => persi)));
  await b.close();
  console.log(`due: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
