// Serata Soft o Normale: la domanda all'ingresso, il cambio dalle impostazioni a metà gioco, e nessuna voce «hard» da nessuna estrazione.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att, NOMI } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    J = (f, a) => p.evaluate(f, a);
  T(
    'nella prima pagina c’è il tasto della serata soft, spento',
    (await p.getAttribute('.soft .sw[data-a=sera]', 'aria-checked')) === 'false',
  );
  await p.click('.soft [data-a=sera]');
  T('acceso vale da subito', await J(() => S.sera === 's'));
  await p.click('.soft [data-a=sera]');
  T('e si spegne', await J(() => S.sera === 'n'));
  await p.click('.soft [data-a=sera]');
  await p.click('[data-a=aggiungi]');
  T('la domanda non si ripete quando si aggiungono i giocatori', (await p.locator('[data-a=sera]').count()) === 0);
  await p.screenshot({ path: OUT + 'tono_entra.png' });
  T('Soft scelto', await J(() => S.sera === 's'));
  await J(
    N => {
      for (const n of N) entra(n, true);
      S.view = 'home';
      render();
    },
    NOMI.slice(0, 8),
  );
  T('si legge nella pagina dei giochi', /serata soft/.test(await p.locator('header, #top, body').first().innerText()));
  // una voce sì e una no diventa hard, in tutti gli elenchi: così si vede se una sola estrazione sfugge
  const male = await J(() => {
    const tutti = [...Object.values(TESTI).filter(Array.isArray), RISPOSTE, FINALI, CHI_DOMANDE],
      male = [],
      no = (dove, x) => x?.l === 'h' && !male.includes(dove) && male.push(dove);
    for (const L of tutti) L.forEach((x, i) => typeof x === 'object' && (x.l = i % 2 ? 'h' : 's'));
    for (const d of [1, 2, 3]) {
      S.diff = d;
      for (const g of Object.keys(G).filter(g => TESTI[g] && !['sapientoni', 'trivia', 'lingua', 'fake', 'chi'].includes(g)))
        for (let i = 0; i < 400; i++) no(g, TESTI[g][deal(g)]);
      for (let i = 0; i < 25; i++) {
        triPesca(15).forEach(i => no('trivia', TESTI.trivia[i]));
        [0, 1].forEach(v => fakPesca(v, 15).forEach(i => no('fake', TESTI.fake[i])));
        linPesca(10).forEach(i => no('lingua', TESTI.lingua[i]));
        no('missione', TESTI.missione[misPesca()]);
        const R = { filtro: 't', val: [100, 200, 300, 400, 500] };
        chiRosa(R);
        R.rosa.forEach(k => no('chi', TESTI.chi[k]));
        for (let k = 0; k < CATEGORIE.length; k++)
          for (let i = 0; i < 5; i++) no('jeopardy', TESTI.sapientoni[sapPesca(R, k, i)]);
        carBuone().forEach(i => no('carte', RISPOSTE[i]));
        S.people.forEach((p, i) => (p.pts = i));
        ACT.fine();
        S.fin.p.forEach(i => no('finale', TESTI.finale[i]));
        ACT.altre();
        S.fin.p.forEach(i => no('finale 2', TESTI.finale[i]));
      }
      for (let i = 0; i < 300; i++) {
        shot();
        if (shotOn?.pen) {
          no(
            'penitenze',
            TESTI.penitenze.find(x => x.t === shotOn.pen),
          );
          ACT.penN();
          no(
            'penitenze 2',
            TESTI.penitenze.find(x => x.t === shotOn.pen),
          );
        }
        shotOn = null;
      }
    }
    return male;
  });
  T('nessuna voce hard in Soft', !male.length, male.join());
  // da Normale a Soft a metà gioco
  const cambia = async (g, dopo) => {
    await J(g => {
      ACT.sera('n');
      S.view = 'game';
      start(g);
      render();
    }, g);
    await p.click('[data-a=impo]');
    await p.click('#side [data-a=sera][data-v=s]');
    const r = await J(dopo);
    await p.click('#side [data-a=side]');
    return r;
  };
  T(
    'Trivia: spariscono quelle che devono uscire',
    await cambia('trivia', () => S.R.L.slice(S.R.q + 1).every(i => TESTI.trivia[i].l !== 'h')),
  );
  T('Lingua: anche', await cambia('lingua', () => S.R.L.slice(S.R.q + 1).every(i => TESTI.lingua[i].l !== 'h')));
  await J(() => S.people.forEach(p => (p.f = 1)));
  T(
    'Carte: mani rifatte',
    await cambia(
      'carte',
      () =>
        S.R.s !== 'gioca' ||
        Object.entries(S.R.mani).every(
          ([i, m]) => i in S.R.usate || (m.length === S.car.n + (S.R.parti.length > 3) && m.every(c => RISPOSTE[c].l !== 'h')),
        ),
    ),
  );
  T(
    'Lupus: la storia lascia fuori le battute sul sesso',
    await J(() => {
      const dette = Object.keys(STORIA).flatMap(k => Array.from({ length: 80 }, () => [k, racconta(k)])),
        vietate = Object.values(STORIA)
          .flat()
          .filter(x => x.l === 'h')
          .map(x => x.t.replace(/\{\w+\}/g, ''));
      return vietate.length > 3 && dette.every(([, t]) => t && !vietate.includes(t));
    }),
  );
  await p.click('[data-a=impo]');
  await att(300);
  await p.screenshot({ path: OUT + 'tono_impo.png' });
  T('in Soft la scelta del tono non serve', await J(() => !livelli('vero')));
  await J(() => ACT.sera('n'));
  T('in Normale torna', await J(() => livelli('vero')));
  await b.close();
  console.log(`tono: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
