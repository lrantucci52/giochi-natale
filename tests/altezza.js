// Le pagine del voto e dei risultati con i testi più lunghi stanno tutte nella TV, da 3 a 30 persone: node altezza.js [FOTO=1]
const { chromium, tv, err, note } = require('./lib');
const NOMI =
  'Alessandro Francesca Giulia Marco Elisabetta Luca Sara Tommaso Chiara Matteo Valentina Davide Martina Simone Beatrice Lorenzo Anna Riccardo Federica Gabriele Ilaria Edoardo Elena Pietro Camilla Andrea Nicole Stefano Aurora Filippo'.split(
    ' ',
  );
const prova = async (b, vp) => {
  const p = await tv(b, { calm: 1, clock: false, vp }),
    dove = `${vp.width}×${vp.height}`;
  let n = 0;
  for (const quanti of [3, 5, 6, 8, 9, 12, 16, 22, 30])
    for (const g of ['carte', 'meme'])
      for (const [s, quale] of ['leggi', 'voto', 'corre', 'ris', 'fine'].flatMap(s =>
        (g === 'meme' && s !== 'fine' ? [0, 1, 2] : [0]).map(q => [s, q]),
      )) {
        const r = await p.evaluate(
          ([g, s, quanti, quale, NOMI]) => {
            const ora = Date.now();
            S.people = NOMI.slice(0, quanti).map((name, i) => ({ id: 'q' + i, name, pt: 0, tel: 'f' + i, av: avLibero() }));
            Tel.perso = () => false;
            S.prova = 0;
            start(g);
            const R = S.R,
              ids = S.people.map(x => x.id);
            basta(R);
            if (g === 'carte') {
              const fr = [...TESTI.carte].sort((a, b) => b.t.length - a.t.length)[0];
              R.parti = fr.t.replaceAll('{nome}', 'Francesca').split('___');
              const L = [...RISPOSTE].sort((a, b) => b.t.length - a.t.length);
              R.gio = Object.fromEntries(ids.map((x, i) => [x, R.parti.slice(1).map((_, k) => L[i * 3 + k].t)]));
            } else {
              // la foto più alta, la più larga o una di mezzo
              const F = numeri(TESTI.meme).sort((a, b) => fotoR(fotoDi(a)) - fotoR(fotoDi(b)));
              R.foto = F[[0, F.length - 1, F.length >> 1][quale]];
              R.gio = Object.fromEntries(
                ids.map((x, i) => [
                  x,
                  `${i} quando tua nonna ti chiede se hai mangiato e tu hai appena finito il terzo piatto di lasagne`.slice(
                    0,
                    90,
                  ),
                ]),
              );
            }
            R.let = ids.slice(0, 8);
            R.n = R.let.length - 1;
            R.s = 'leggi';
            if (s !== 'leggi') ACT[g === 'carte' ? 'carP' : 'memP']();
            if (s === 'corre' || s === 'ris' || s === 'fine')
              ids
                .slice(0, s === 'ris' || s === 'fine' ? quanti - 1 : Math.floor(quanti / 2) + 1)
                .forEach((x, i) => votato(x, x === ids[0] ? 1 : 0));
            if (s === 'ris' || s === 'fine') {
              if (R.b) chiudiVoto();
              basta(R);
              ACT[g === 'carte' ? 'carV' : 'memV']();
            }
            if (s === 'fine') {
              ids.forEach((x, i) => (R.pt[x] = [6, 9, 9, 4][i] ?? 3)); // due secondi con il nome lungo
              R.pt[ids[0]] = 12;
              premia(R);
            }
            render({});
            return {
              s: R.s,
              st: R.b?.st,
              fitto: app.classList.contains('fitto'),
              h: document.scrollingElement.scrollHeight,
              w: document.scrollingElement.scrollWidth,
              ms: Date.now() - ora,
            };
          },
          [g, s, quanti, quale, NOMI],
        );
        n++;
        if (r.s !== (s === 'corre' ? 'voto' : s)) note(dove, `${g} ${s} ${quanti}: momento ${r.s}`);
        if (r.h > vp.height + 1 || r.w > vp.width)
          note(dove, `${g} ${s} ${quale} in ${quanti}: ${r.w}×${r.h} (stretta ${r.st}, fitto ${r.fitto})`);
        if (process.env.FOTO && (await p.waitForTimeout(1500), 1))
          await p.screenshot({ path: `${__dirname}/out/altezza_${vp.width}_${g}_${s}${quale}_${quanti}.png` });
      }
  // Lupus, il ballottaggio: due nomi lunghi restano fianco a fianco e il tempo si vede
  for (const parla of [0, 1]) {
    const h = await p.evaluate(
      async ([parla, NOMI]) => {
        S.people = NOMI.slice(0, 8).map((name, i) => ({ id: 'q' + i, name, pt: 0, tel: 'f' + i, av: avLibero() }));
        S.people[0].name = 'Massimiliano B.';
        S.people[1].name = 'Alessandrone Grande';
        start('lupus');
        const R = S.R,
          ids = S.people.map(x => x.id);
        Object.assign(R, {
          ps: ids,
          ruo: Object.fromEntries(ids.map((x, i) => [x, i < 2 ? 'lupo' : 'contadino'])),
          s: 'dif',
          fase: 'v1',
        });
        Object.assign(R, { L: { notte: 1 }, sos: ids.slice(0, 2), ct: { [ids[0]]: 3, [ids[1]]: 2 }, d: 0 });
        R.lv = { modo: 'diretta', ord: ids.slice(2), v: {} };
        if (parla) R.rest = 20000;
        render({});
        return document.scrollingElement.scrollHeight;
      },
      [parla, NOMI],
    );
    n++;
    if (h > vp.height + 1) note(dove, `lupus, ballottaggio${parla ? ' con il tempo' : ''}: alto ${h}`);
  }
  return n;
};
(async () => {
  const b = await chromium.launch(),
    L = await Promise.all([prova(b, { width: 1920, height: 1080 }), prova(b, { width: 1366, height: 768 })]);
  await b.close();
  console.log(`altezza: ${L[0] + L[1]} pagine, ERRORI ${err.length}`);
  process.exit(err.length ? 1 : 0);
})();
