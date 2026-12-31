// «Ho sbagliato a toccare» (js/tv/ripensa.js): la scelta torna, i punti e i conti sono quelli di prima, e la seconda volta contano una volta sola.
const L = require('./lib.js');
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else L.note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 });
  const J = (f, a) => p.evaluate(f, a);
  // n persone, le prime t con un telefono finto
  const gruppo = (n, t) =>
    J(
      ([n, t]) => {
        side = false;
        shotOn = null;
        S.R = null;
        S.prova = null;
        S.sera = 'n';
        S.liv = 't';
        S.freq = 'mai';
        S.mis.on = false;
        S.teams = [];
        S.view = 'home';
        S.phones = {};
        S.people = [];
        Tel.invia = () => {};
        Tel.su = 1;
        for (let i = 0; i < n; i++) {
          const id = entra('Persona' + i, false);
          if (i < t) {
            const k = 'FINTO000000' + i;
            P(id).tel = k;
            S.phones[k] = { pub: 'x', pid: id, q: 0 };
            Tel.live[k] = { last: Date.now() + 1e9, seq: 0, ack: 0, da: 0, js: '' };
          }
        }
        render();
      },
      [n, t],
    );
  const CHI = R => {
    R.sel = S.people.slice(0, 2).map(q => q.id);
    ACT.chiG();
    ACT.chiVia();
  };
  // [gioco, che cosa preparare, la scelta sbagliata, quella giusta]
  const CASI = {
    cinque: ['cinque', R => (R.s = 3), () => ACT.cinque(1), () => ACT.cinque(0)],
    'cinque, dal no': ['cinque', R => (R.s = 3), () => ACT.cinque(0), () => ACT.cinque(1)],
    'cinque, dopo il voto': [
      'cinque',
      R => {
        R.s = 3;
        apriVoto(R, {
          t: 'x',
          who: here().slice(2, 4),
          o: [
            ['si', 'S'],
            ['no', 'N'],
          ],
        });
      },
      () => {
        S.R.b.v = Object.fromEntries(S.R.b.who.map(i => [i, 'si']));
        chiudiVoto();
      },
      () => ACT.cinque(0),
    ],
    bevi: ['bevi', R => (R.s = 2), () => ACT.beviG(0), () => ACT.beviG(1)],
    'bevi, tasto Bevo': ['bevi', R => (R.s = 1), () => ACT.beviB(), () => ACT.beviR()],
    sfide: ['sfide', R => (R.s = 2), () => ACT.sfide(S.R.ps[0]), () => ACT.sfide(S.R.ps[1])],
    'sfide, parità': ['sfide', R => (R.s = 2), () => ACT.sfide('x'), () => ACT.sfide(S.R.ps[1])],
    emoji: ['emoji', R => (R.pr = S.people[2].id), () => ACT.emoR(1), () => ACT.emoR(0)],
    'emoji a voce': ['emoji', R => (R.s = 2), () => ACT.uno(S.people[0].id), () => ACT.uno(S.people[1].id)],
    stress: [
      'stress',
      R => Object.assign(R, { s: 2, ok: [0, 1, 2, 3] }),
      () => ACT.stressP(),
      () => (ACT.stressF(3), ACT.stressF(2), ACT.stressP()),
    ],
    mai: ['mai', R => Object.assign(R, { s: 2, sel: S.people.slice(0, 2).map(p => p.id) }), () => ACT.maiM(), () => ACT.maiM()],
    soldi: [
      'soldi',
      R => Object.assign(R, { s: 2, sel: S.people.slice(0, 2).map(p => p.id) }),
      () => ACT.dueM(),
      () => ACT.dueM(),
    ],
    lati: ['lati', R => Object.assign(R, { s: 2, sel: S.people.slice(0, 2).map(p => p.id) }), () => ACT.dueM(), () => ACT.dueM()],
    'vero, a voce': [
      'vero',
      R => Object.assign(R, { s: 2, sel: [S.people.find(q => q.id !== R.ps[0]).id] }),
      () => ACT.veroM(),
      () => ACT.veroM(),
    ],
    probabile: [
      'probabile',
      R => Object.assign(R, { s: 3, top: [S.people[0].id], sel: [S.people[1].id] }),
      () => ACT.dita2(),
      () => ACT.dita2(),
    ],
    numero: [
      'numero',
      R => Object.assign(R, { s: 2, v: { [S.people[0].id]: '99999999', [S.people[1].id]: String(TESTI.numero[R.i].c) } }),
      () => ACT.numero(),
      () => ACT.numero(),
    ],
    'disegna, persona sbagliata': [
      'disegna',
      R => Object.assign(R, { s: 'chi', w: 'mare' }),
      () => ACT.disChi(S.people.find(q => q.id !== S.R.ps[0]).id),
      () => ACT.disNo(),
    ],
    'jeopardy, a turno': [
      'sapientoni',
      R => {
        Object.assign(R, { sel: S.people.slice(0, 3).map(q => q.id) });
        ACT.sapV();
        const j = R.tab.findIndex((_, j) => `${j}.0` !== R.dop);
        ACT.sapQ(`${j}.0`);
        ACT.sapM();
      },
      () => ACT.sapS(1),
      () => ACT.sapS(0),
    ],
    'indovina chi, la risposta': ['chi', CHI, () => ACT.chiR(1), () => ACT.chiR(0)],
    'indovina chi, il nome': [
      'chi',
      new Function('R', `(${CHI})(R); ACT.chiP();`),
      () => ACT.chiPr(S.R.seg[dopo(S.R, chiTurno(S.R))]),
      () => ACT.chiPr((S.R.seg[dopo(S.R, chiTurno(S.R))] + 1) % S.R.c.length),
    ],
  };
  await gruppo(6, 0);
  await J(() => ['bevi', 'mai', 'lati', 'probabile'].forEach(g => (S.svago[g] = false)));
  for (const n in CASI) {
    const [g, prepara, male, bene] = CASI[n],
      r = await J(
        ([g, prepara, male, bene]) => {
          const f = x => (0, eval)('(' + x + ')'),
            stato = () =>
              JSON.stringify([S.people.map(q => q.pts), S.log.length, S.gara, S.bev.n, S.mai, S.maiN, S.dita, S.frasi]),
            tasto = () => {
              S.R.piu = momento(S.R);
              render();
              return !!app.querySelector('[data-a=ripensa]');
            };
          ACT.go('home');
          start(g);
          f(prepara)(S.R);
          const s = S.R.s,
            id = S.R.id,
            prima = stato(),
            vuoto = tasto();
          f(male)();
          const dopo = stato(),
            c = tasto();
          ACT.ripensa();
          const torna = S.R.s === s && S.R.id === id && stato() === prima,
            via = tasto();
          f(bene)();
          render();
          const ultimo = stato();
          return { vuoto, c, torna, via, segna: dopo !== prima, prima, dopo, ultimo, s: S.R.s };
        },
        [g, prepara, male, bene].map((x, i) => (i ? x.toString() : x)),
      );
    T(`${n}: il tasto c'è solo dopo la scelta, e riporta tutto com'era`, !r.vuoto && r.c && r.torna && !r.via, r);
  }
  T(
    'i punti annullati a mano in Classifica non si tolgono due volte',
    await J(() => {
      ACT.go('home');
      start('sfide');
      S.R.s = 2;
      const prima = S.people.map(q => q.pts).join();
      ACT.sfide(S.R.ps[0]);
      ACT.undo(S.log.length - 1);
      ACT.ripensa();
      return S.people.map(q => q.pts).join() === prima;
    }),
  );
  T(
    'andati avanti, la scelta di prima non torna più: Jeopardy, Indovina chi, Disegna',
    await J(() => {
      const L = [];
      ACT.go('home');
      start('sapientoni');
      S.R.sel = S.people.slice(0, 3).map(q => q.id);
      ACT.sapV();
      ACT.sapQ(`${S.R.tab.findIndex((_, j) => `${j}.0` !== S.R.dop)}.0`);
      ACT.sapM();
      ACT.sapS(1);
      L.push(ripPuo(S.R));
      ACT.sapA();
      L.push(ripPuo(S.R));
      ACT.go('home');
      start('chi');
      S.R.sel = S.people.slice(0, 2).map(q => q.id);
      ACT.chiG();
      ACT.chiVia();
      ACT.chiR(1);
      L.push(ripPuo(S.R));
      ACT.chiN();
      L.push(ripPuo(S.R));
      ACT.go('home');
      start('disegna');
      Object.assign(S.R, { s: 'disegna', w: 'mare' });
      G.disegna.end(S.R);
      L.push(ripPuo(S.R));
      ACT.ripensa();
      L.push(S.R.s !== 'chi');
      ACT.disChi(S.people.find(q => q.id !== S.R.ps[0]).id);
      L.push(S.R.pt[S.R.ps[0]] === 1);
      ACT.disA();
      L.push(ripPuo(S.R));
      return L.map(Number).join('');
    }).then(x => x === '10101010'),
  );
  T(
    'Nomi: dai punti si torna all’ultima categoria, si cambia una parola e i punti si contano una volta',
    await J(() => {
      ACT.go('home');
      start('nomi');
      ACT.nomV();
      const [a, c] = S.people.map(q => q.id),
        R = S.R;
      R.let = 'M';
      R.w = { [a]: { w: R.cat.map(() => 'mare'), f: 1 }, [c]: { w: R.cat.map(() => 'mela'), f: 1 } };
      nomGuarda(R);
      while (S.R.s === 'vota') ACT.nomN();
      const prima = S.R.pt[a];
      ACT.ripensa();
      const torna = S.R.s === 'vota' && S.R.c === S.R.giri.length - 1 && !S.R.pt[a],
        g = S.R.gr[S.R.giri[S.R.c]].findIndex(x => x.ids.includes(a));
      while (nomPt(S.R, S.R.giri[S.R.c], g)) ACT.nomT(String(g));
      ACT.nomN();
      const dopo = S.R.pt[a];
      ACT.nomA();
      return torna && dopo === prima - 10 && !ripPuo(S.R);
    }),
  );
  T(
    'se intanto qualcuno va via il tasto non c’è',
    await J(() => {
      ACT.go('home');
      start('sfide');
      S.R.s = 2;
      ACT.sfide(S.R.ps[0]);
      P(S.people.find(q => !S.R.ps.includes(q.id)).id).off = 1;
      return !ripPuo(S.R);
    }),
  );
  await p.evaluate(() => S.people.forEach(q => (q.off = 0)));
  await p.evaluate(() => {
    ACT.go('home');
    start('sfide');
    S.R.s = 2;
    ACT.sfide(S.R.ps[0]);
    S.R.piu = momento(S.R);
    render();
  });
  await p.screenshot({ path: (process.env.OUT || '/tmp/') + 'ripensa.png' });
  /* il risultato di un voto dai telefoni non è un tocco sbagliato: il tasto non c'è, e la partita non resta ferma sulla suspense */
  for (const g of ['conosci', 'numero', 'probabile']) {
    const r = await J(g => {
      ACT.go('home');
      S.con = 'scegli';
      S.proM = 1;
      start(g);
      const R = S.R;
      R.s = 2;
      if (g === 'probabile') ProbUno.apri(R);
      else if (g === 'numero') apriVoto(R, { type: 'numero', t: tx(R).t, who: here() });
      else G[g].apri(R);
      R.b.who.forEach(i => votato(i, g === 'numero' ? 7 : g === 'conosci' ? 1 : S.people[0].id));
      chiudiVoto();
      const attesa = R.s;
      basta(R);
      ACT[R.poi]('');
      const puo = ripPuo(S.R);
      ACT.ripensa();
      S.proM = 0;
      return [attesa, puo, S.R.s !== 'svela'];
    }, g);
    T(`${g}: dopo un voto non si torna alla suspense`, r.join() === 'svela,false,true', r.join());
  }
  console.log(`ripensa: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
