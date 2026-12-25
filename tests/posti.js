// Poker e blackjack a tavolo pieno: nomi, fiches e puntate di una persona non coprono quelle del vicino e non escono dal panno.
// Di base TV e portatile; VP=820x1180 per un altro schermo.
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
    for (const [w, h] of process.env.VP
      ? [process.env.VP.split('x').map(Number)]
      : [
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
        for (const fine of g === 'poker' ? [0, 2, 1] : [0, 1]) {
          // tutti scoprono: il nome del punto più lungo sta nel suo posto
          if (fine === 2)
            await p.evaluate(() => {
              const R = S.R;
              basta(R);
              R.p = 'scopri';
              R.val = R.po.map((_, i) => ({ k: [2, 1, 6][i % 3], a: [12, 11], v: i }));
              R.scop = R.po.map(() => true);
              R.bt = R.bt.map(() => 0);
              render();
            });
          if (fine === 1)
            await p.evaluate(() => {
              const R = S.R;
              basta(R);
              R.fi = R.po.map((_, i) => [990, 1110, 1090, 1890, 540, 2985][i % 6]);
              if (R.bt) R.bt = R.bt.map(() => 0);
              R.vince = 1;
              R.s = 'fine';
              render();
            });
          await L.att(350);
          await p.screenshot({ path: `${OUT}posti_${g}${['', '_fine', '_scopri'][fine]}_${w}_${n}.png` });
          const male = await p.evaluate(() => {
            const t = document.querySelector('#panno').getBoundingClientRect(),
              E = [...document.querySelectorAll('#strato > .pz:not(.pokposto):not(.bjscritta)')]
                .flatMap(e => {
                  const L = [...e.querySelectorAll('.mucchio i')].map(x => x.getBoundingClientRect());
                  // un mucchietto si misura fiche per fiche: le colonne escono dal suo riquadro
                  if (L.length) {
                    const [left, top] = ['left', 'top'].map(k => Math.min(...L.map(r => r[k]))),
                      [right, bottom] = ['right', 'bottom'].map(k => Math.max(...L.map(r => r[k])));
                    return [{ t: 'mucchietto', r: { left, top, right, bottom, width: right - left, height: bottom - top } }];
                  }
                  return [...e.children].map(x => ({
                    t: `${e.className} ${x.textContent}`.slice(0, 50),
                    r: x.getBoundingClientRect(),
                  }));
                })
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
          if (male.length)
            L.note(
              'FALLITO',
              `${g}${['', ', alla fine,', ', a carte scoperte,'][fine]} in ${n} a ${w}: ${male.slice(0, 4).join('; ')}`,
            );
        }
      }
  // un nome con i segni del codice resta scritto com'è, anche nel titolo di chi vince o pareggia
  for (const g of ['briscola', 'uno', 'blackjack', 'tressette', 'poker', 'scopa', 'scopone', 'burraco', 'bugia', 'bugiad'])
    for (const pari of ['uno', 'blackjack', 'tressette', 'poker', 'burraco'].includes(g) ? [0, 1] : [0]) {
      const h = await p.evaluate(
        ([g, pari]) => {
          S.people.forEach((x, i) => (x.name = `<b>Q${i}</b>`));
          S.tav = { burraco: { n: 3 }, scopa: { n: 3 }, tressette: { n: 3 }, briscola: { n: 3 } };
          start(g);
          if (S.R.s === 'prima') ACT.avvia();
          if (S.R.s === 'set') ACT.tavV();
          tavPremia(S.R, pari ? [0, 1] : 0);
          render();
          return (
            document.querySelector('.tavlato h2, .tavlato .big')?.textContent || document.querySelector('.tavlato').textContent
          );
        },
        [g, pari],
      );
      if (!h.includes('<b>Q')) L.note('FALLITO', `${g}, ${pari ? 'pari' : 'vince uno'}: il nome non resta scritto com’è: ${h}`);
    }
  console.log(`posti: 24 tavoli, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
