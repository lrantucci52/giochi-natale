// Poker e blackjack a tavolo pieno: nomi, fiches e puntate di una persona non coprono quelle del vicino e non escono dal panno.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const NOMI = ['Massimiliano', 'Gaia', 'Dora', 'Elio', 'Alessandra', 'Bruno', 'Francesca', 'Tommaso', 'Ida', 'Nico'];
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 });
  await p.evaluate(N => {
    S.sound = false;
    N.forEach(n => entra(n, false));
  }, NOMI);
  for (const g of ['poker', 'blackjack'])
    for (const [w, h] of [
      [1366, 768],
      [1920, 1080],
    ])
      for (const n of [5, 6, 7, 8, 9, 10]) {
        await p.setViewportSize({ width: w, height: h });
        await p.evaluate(
          ([g, n]) => {
            S.tav = { [g]: { n } };
            start(g);
            if (S.R.s === 'prima') ACT.avvia();
            S.R.po = S.people.slice(0, n).map(x => x.id);
            S.R.primo = 0;
            if (S.R.s === 'set') ACT.tavV();
            else G[g].via(S.R);
            const R = S.R;
            if (g === 'poker') {
              for (let k = 0; R.p !== 'tira' && k < 9; k++) G.poker.end(R);
              for (let i = 0; i < n - 1; i++) pokFai(R, i % 3 === 1 ? 'r' : 'c', pokPuo(R).r?.[0]);
              R.bo = [1, 2, 3, 4, 5].map(x => R.mz[x]);
            }
            render();
          },
          [g, n],
        );
        await L.att(350);
        await p.screenshot({ path: `${OUT}posti_${g}_${w}_${n}.png` });
        const male = await p.evaluate(() => {
          const t = document.querySelector('#panno').getBoundingClientRect(),
            E = [...document.querySelectorAll('#strato > .pz:not(.pokposto):not(.bjscritta)')]
              .flatMap(e =>
                [...e.children].map(x => ({ t: `${e.className} ${x.textContent}`.slice(0, 50), r: x.getBoundingClientRect() })),
              )
              .filter(x => x.r.width > 3 && x.r.height > 3),
            no = [];
          E.forEach(({ t: a, r }, i) => {
            if (r.left < t.left - 1 || r.right > t.right + 1 || r.top < t.top - 1 || r.bottom > t.bottom + 1)
              no.push(`fuori: ${a}`);
            for (const { t: c, r: q } of E.slice(i + 1))
              if (
                Math.min(r.right, q.right) - Math.max(r.left, q.left) > 5 &&
                Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 8
              )
                no.push(`${a} copre ${c}`);
          });
          return no;
        });
        if (male.length) L.note('FALLITO', `${g} in ${n} a ${w}: ${male.slice(0, 4).join('; ')}`);
      }
  console.log(`posti: 24 tavoli, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
