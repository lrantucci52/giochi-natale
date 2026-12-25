// La stessa sera, lo stesso telefono, giochi con mazzi diversi: ogni carta in mano è quella giusta del mazzo giusto.
const L = require('./lib');
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    F = [];
  for (const n of ['Ada', 'Bea']) {
    const f = await L.phone(b, cod, n, { bot: false, vp: { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await L.att(500);
  }
  await p.evaluate(() => (S.sound = false));
  let viste = 0;
  for (const [g, m, mazzo] of [
    ['uno', 'n', 'u'],
    ['tressette', 'n', 'n'],
    ['poker', 'n', 'f'],
    ['scopa', 'p', 'p'],
    ['burraco', 'p', 'f'],
    ['briscola', 'n', 'n'],
    ['bugia', 'n', 'b'],
    ['tressette', 'p', 'p'],
    ['uno', 'p', 'u'],
  ]) {
    await p.evaluate(
      ([g, m]) => {
        S.tav = { it: { m } };
        start(g);
        if (S.R.s === 'prima') ACT.avvia();
        if (S.R.s === 'set') ACT.tavV();
        for (let k = 0; g === 'poker' && S.R.p !== 'tira' && k < 9; k++) G.poker.end(S.R);
        render();
      },
      [g, m],
    );
    for (const f of F) {
      await f.waitForFunction(
        m => schermo?.m === m && ['mano', 'poker', 'burraco', 'bugia'].includes(schermo.v) && document.querySelector('.cartam'),
        mazzo,
      );
      await L.att(300);
      const male = await f.evaluate(() => {
        // la faccia come la riscrive il browser
        const pulita = h => {
          const e = document.createElement('div');
          e.innerHTML = h;
          return e.innerHTML;
        };
        const E = [...document.querySelectorAll('.cartam')];
        return {
          n: E.length,
          no: schermo.h
            .filter(
              c =>
                !E.some(
                  e =>
                    e.innerHTML.startsWith(pulita(Mazzo.faccia(c, schermo.m))) &&
                    e.getAttribute('aria-label') === Mazzo.nome(c, schermo.m),
                ),
            )
            .map(c => Mazzo.nome(c, schermo.m)),
          tante: E.length !== schermo.h.length,
        };
      });
      viste += male.n;
      if (male.no.length || male.tante || !male.n)
        L.note('FALLITO', `${g} (${mazzo}): ${male.no.join(', ')} ${male.tante ? 'carte in più' : ''}`);
    }
  }
  console.log(`mazzi: 8 giochi di fila, ${viste} carte guardate, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
