// Nei tavoli con le carte in mano, senza un telefono da passare la partita aspetta davvero: niente mosse da sola, e poi riprende da lì.
const L = require('./lib');
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice);
  let si = 0,
    no = 0;
  const ok = (v, t, x = '') => {
    v ? si++ : no++;
    console.log(v ? ' ok' : '!! FALLITO', t, v ? '' : x);
  };
  const f = await L.phone(b, cod, 'Ada', { bot: false });
  await f.waitForSelector('#nome');
  await f.fill('#nome', 'Ada');
  await f.click('form .btn');
  await f.click('.edav .pri');
  await L.att(500);
  await p.evaluate(() => {
    S.sound = false;
    ['Ciro', 'Bea', 'Leo'].forEach(n => entra(n, false));
    window.tAda = S.people[0].tel;
  });
  // passa il tempo sulla TV, un secondo per volta
  const passa = async n => {
    for (let i = 0; i < n; i++) await p.clock.runFor(1000);
  };
  const stato = () =>
    p.evaluate(() => {
      const R = S.R;
      return {
        m: [R.mosse, R.p, R.t, R.nr, R.mani && R.mani.map(h => h.length).join()].join('|'),
        r: R.end ? Math.round((R.end - Date.now()) / 1000) : 0,
        resta: left(),
        avviso: /Serve un telefono/.test(document.querySelector('.tavlato')?.innerText || ''),
        p: R.p,
      };
    });
  // comincia, e si arriva al turno di una persona senza telefono (o, con ada, al suo)
  const inizia = (g, ada) =>
    p.evaluate(
      ([g, ada]) => {
        S.tav = {};
        S.people[0].tel = tAda;
        start(g);
        if (S.R.s === 'prima') ACT.avvia();
        if (S.R.s === 'set') ACT.tavV();
        const io = S.people[0].id;
        for (let k = 0; k < 60; k++) {
          const R = S.R;
          if (
            R.s === 'gioco' &&
            R.p === (g === 'tressette' ? R.p.match(/tira|scarta/)?.[0] : 'tira') &&
            (R.po[R.t] === io) === !!ada
          )
            break;
          G[g].end(R);
        }
        render();
      },
      [g, ada],
    );
  for (const g of ['briscola', 'uno', 'tressette', 'poker', 'scopa', 'scopone', 'burraco']) {
    for (const come of ['staccato', 'spento', 'suo']) {
      await inizia(g, come === 'suo');
      await passa(2);
      const prima = await stato();
      await p.evaluate(come => {
        // il telefono spento non manda più niente
<<<<<<< HEAD
        if (come === 'spento')
          Object.defineProperty(Tel.live[tAda], 'last', { get: () => -1e15, set: () => {}, configurable: true });
        else S.people[0].tel = null;
=======
        if (come === 'spento') {
          window.perso = Tel.perso;
          Tel.perso = p => p.tel === tAda;
        } else S.people[0].tel = null;
>>>>>>> origin/carte-codex
        render();
      }, come);
      await passa(100);
      const dopo = await stato();
      ok(dopo.avviso, `${g}, telefono ${come}: la TV chiede un telefono`, JSON.stringify(dopo));
      ok(dopo.m === prima.m, `${g}, telefono ${come}: dopo 100 secondi non ha giocato nessuno`, `${prima.m} → ${dopo.m}`);
      await p.evaluate(() => {
<<<<<<< HEAD
        delete Tel.live[tAda].last;
=======
        if (window.perso) Tel.perso = perso;
>>>>>>> origin/carte-codex
        S.people[0].tel = tAda;
        Tel.live[tAda].last = Date.now();
        render();
      });
      await p.evaluate(() => (window.vivo = setInterval(() => (Tel.live[tAda].last = Date.now()), 500)));
      await passa(2);
      const torna = await stato();
      ok(
        torna.m === prima.m && torna.r > 5 && !torna.avviso,
        `${g}, telefono ${come}: quando torna tocca ancora alla stessa persona, con il suo tempo`,
        JSON.stringify([prima, torna]),
      );
      await passa(torna.resta + 2);
      ok((await stato()).m !== prima.m, `${g}, telefono ${come}: poi il tempo scade come sempre`, JSON.stringify(await stato()));
      await p.evaluate(() => clearInterval(window.vivo));
    }
  }
  // chi non vuole aspettare lo dice dal computer: gioca una mossa sola e poi aspetta di nuovo
  await inizia('briscola');
  await p.evaluate(() => ((S.people[0].tel = null), render()));
  await passa(3);
  const m0 = (await stato()).m;
  await p.click('[data-a="tavF"]');
  const m1 = (await stato()).m;
  ok(m0 !== m1, 'dal computer si può far giocare il computer', m1);
  await passa(60);
  const s2 = await stato();
  ok(s2.m === m1 && s2.avviso, 'e poi aspetta di nuovo', `${m1} → ${JSON.stringify(s2)}`);
  await p.evaluate(() => (window.vivo = setInterval(() => ((S.people[0].tel = tAda), (Tel.live[tAda].last = Date.now())), 500)));
  await passa(2);
  await p.click('[data-a="pausa"]');
  const fermo = (await stato()).m;
  await passa(90);
  ok((await stato()).m === fermo, 'tornato il telefono la pausa vale come sempre', fermo);
  console.log(`senza telefono: ${si} giuste, errori ${no + L.err.length}`, L.err);
  await b.close();
  process.exit(no + L.err.length ? 1 : 0);
})();
