// Otto al volo e Tutto sbagliato: domande, punti, passo, correzioni, parità decisa dal tempo, chi legge se ne va, Serata soft.
// Poi 400 partite per gioco con i conti rifatti a parte.
const L = require('./lib');
const { note } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    J = (f, a) => p.evaluate(f, a);
  await J(() => {
    for (const n of ['Uno', 'Due', 'Tre', 'Quattro', 'Cinque']) entra(n, false);
    render();
  });
  // serve almeno un telefono: si collega Sei
  const f = await L.phone(b, await J(() => S.net.codice), 'Sei', { bot: false });
  await f.waitForSelector('#nome');
  await f.fill('#nome', 'Sei');
  await f.click('form .btn');
  await f.click('.edav .pri');
  await p.waitForFunction(() => S.people.length === 6 && anyTel(), null, { timeout: 8000 });

  /* le domande */
  const dom = await J(() => {
    const per = RAF_K.map(() => []);
    TESTI.raffica.forEach(x => per[x.k].push(x));
    const doppie = L => L.length - new Set(L.map(x => x.t.toLowerCase())).size;
    return {
      poche: RAF_K.filter((_, k) => per[k].length < 8).map(x => x[0]),
      doppieR: doppie(TESTI.raffica),
      doppieV: doppie(TESTI.rovescio),
      uguali: TESTI.rovescio.filter(x => x.c.toLowerCase() === x.x.toLowerCase()).map(x => x.t),
      vuote: [...TESTI.raffica, ...TESTI.rovescio].filter(x => !x.t || !x.c || ('x' in x && !x.x)).length,
      dritti: [...TESTI.raffica, ...TESTI.rovescio].filter(x => /['"]/.test(x.t + x.c + (x.x || ''))).map(x => x.t),
      icone: RAF_K.filter(x => !ico(x[1]).includes('<path') && !/<(circle|rect|line|poly)/.test(ico(x[1]))).map(x => x[1]),
    };
  });
  T('ogni categoria ha almeno otto domande', !dom.poche.length, dom.poche);
  T('nessuna domanda doppia', !dom.doppieR && !dom.doppieV, dom);
  T('in Tutto sbagliato le due risposte sono diverse', !dom.uguali.length, dom.uguali);
  T('nessuna domanda vuota, solo apostrofi tipografici', !dom.vuote && !dom.dritti.length, dom);
  T('ogni categoria ha la sua icona', !dom.icone.length, dom.icone);

  /* Otto al volo */
  const via = () =>
    J(() => {
      const R = S.R;
      if (R.g === 'raffica' && R.cat == null) ACT.rafC(R.tav[0]);
      R.g === 'raffica' ? ACT.rafVia() : ACT.rovVia();
      stop();
      G[R.g].end(R);
    });
  await J(() => start('raffica'));
  T('sulla TV otto categorie diverse', await J(() => S.R.tav.length === 8 && new Set(S.R.tav).size === 8));
  T('chi risponde non legge', await J(() => S.R.ps[0] !== S.R.chi && !cambiabili(S.R, 0).some(x => x.id === S.R.chi)));
  await via();
  T(
    'otto domande della categoria scelta, dalla più facile',
    await J(() => {
      const X = S.R.L.map(i => TESTI.raffica[i]);
      return X.length === 8 && X.every((x, i) => x.k === S.R.cat && (!i || x.f >= X[i - 1].f));
    }),
  );
  T('passo: la domanda va in fondo', await J(() => (ACT.rafE1('passo'), S.R.coda.join() === '1,2,3,4,5,6,7,0')));
  T(
    'giusta e sbagliata',
    await J(() => (ACT.rafE1('si'), ACT.rafE1('no'), S.R.e[1] === 'si' && S.R.e[2] === 'no' && rafPunti(S.R) === 1)),
  );
  T('annulla l’ultima', await J(() => (ACT.rafU(), S.R.e[2] === null && S.R.coda[0] === 2)));
  const legge = await J(() => S.R.ps[0]);
  await J(id => {
    S.R.end = Date.now() + 33000;
    P(id).off = 1;
    fixup();
    render();
  }, legge);
  T(
    'se va via chi legge ne arriva un altro, e restano gli stessi secondi',
    await J(id => S.R.s === 0 && S.R.ps[0] !== id && S.R.ps[0] !== S.R.chi && S.R.resto === 33 && S.R.e[1] === 'si', legge),
  );
  await J(id => {
    delete P(id).off;
    ACT.rafVia();
    stop();
    G.raffica.end(S.R);
  }, legge);
  T('si riprende da dov’era', await J(() => S.R.s === 2 && left() === 33 && S.R.coda[0] === 2));
  await J(() => {
    while (S.R.s === 2) ACT.rafE1('si');
  });
  T(
    'finite le domande il turno si chiude',
    await J(() => S.R.s === 3 && rafPunti(S.R) === 8 && S.R.uso >= 270 && S.R.uso < 275),
    await J(() => S.R.uso),
  );
  T('una risposta si corregge dalla TV', await J(() => (ACT.rafX(0), rafPunti(S.R) === 7)));
  const cat = await J(() => S.R.cat);
  await J(() => ACT.rafN());
  T(
    'punti segnati, la categoria giocata non c’è più',
    await J(c => Object.values(S.R.pt).includes(7) && !S.R.tav.includes(c) && S.R.tav.length === 8, cat),
  );

  // «Serata soft»: Sesso sparisce
  T(
    'Serata soft: niente categoria Sesso',
    await J(() => {
      S.sera = 's';
      const n = rafCategorie().map(k => RAF_K[k][0]);
      S.sera = '';
      return !n.includes('Sesso') && n.length === RAF_K.length - 1;
    }),
  );

  /* Tutto sbagliato */
  await J(() => {
    S.rov.n = 10;
    start('rovescio');
  });
  await via();
  T('dieci domande in 70 secondi', await J(() => S.R.L.length === 10 && new Set(S.R.L).size === 10 && left() === 70));
  T(
    'la sbagliata va avanti, la giusta riparte',
    await J(() => {
      const R = S.R;
      for (const e of ['no', 'no', 'no']) ACT.rovE(e);
      const a = R.k;
      ACT.rovE('si');
      return a === 3 && R.k === 0 && R.top === 3 && R.giu.join() === '3';
    }),
  );
  T('annulla rimette la fila', await J(() => (ACT.rovU(), S.R.k === 3 && !S.R.giu.length)));
  T(
    'tutte di fila: finito prima del tempo',
    await J(() => {
      for (let i = 0; i < 7; i++) ACT.rovE('no');
      return S.R.s === 3 && S.R.top === 10;
    }),
  );
  const chi = await J(() => S.R.chi);
  await J(() => ACT.rovA());
  T('ognuno risponde una volta sola', await J(c => S.R.chi !== c && S.R.pt[c] === 10 && S.R.s === 0, chi));
  T(
    'chi risponde se ne va: tocca a un altro',
    await J(() => {
      const c = S.R.chi;
      P(c).off = 1;
      fixup();
      const r = S.R.chi !== c && S.R.s === 0;
      delete P(c).off;
      return r;
    }),
  );
  T(
    'Serata soft a metà: via le domande hard',
    await J(() => {
      const R = S.R;
      R.L[2] = TESTI.rovescio.findIndex(x => x.l === 'h');
      S.sera = 's';
      G.rovescio.pulisci(R);
      const r = R.L.every(i => TESTI.rovescio[i].l !== 'h');
      S.sera = '';
      return r;
    }),
  );

  /* partite intere: classifica e premi rifatti a parte */
  const giro = (g, n) =>
    J(
      ([g, n]) => {
        const male = [];
        let giocate = 0;
        for (let q = 0; q < n; q++) {
          S.raf = { ...S.raf, m: q % 3 ? 'soli' : 'sq', e: q % 2, g: 1 + (q % 2) };
          S.rov.n = [10, 15, 21][q % 3];
          S.people.forEach(x => (x.pts = 0));
          start(g);
          const R = S.R,
            mio = {},
            tempo = {};
          for (let z = 0; R.s !== 9 && z < 999; z++) {
            if (g === 'raffica') {
              ACT.rafC(R.tav[rnd(R.tav.length)]);
              ACT.rafVia();
            } else ACT.rovVia();
            stop();
            G[g].end(R);
            let k = 0,
              top = 0,
              topT = 0,
              si = 0,
              no = 0,
              sec = R.len;
            const chi = R.chi;
            while (R.s === 2) {
              sec -= 1 + rnd(4);
              if (sec <= 0) {
                R.end = Date.now();
                stop();
                G[g].end(R);
                break;
              }
              R.end = Date.now() + sec * 1000;
              const giusta = Math.random() < (g === 'raffica' ? 0.6 : 0.12);
              if (g === 'raffica') {
                giusta ? si++ : no++;
                ACT.rafE1(giusta ? 'si' : 'no');
              } else {
                ACT.rovE(giusta ? 'si' : 'no');
                k = giusta ? 0 : k + 1;
                if (k > top) [top, topT] = [k, R.len - sec];
              }
            }
            mio[chi] = (mio[chi] || 0) + (g === 'raffica' ? si - (S.raf.e ? no : 0) : top);
            tempo[chi] = (tempo[chi] || 0) + (g === 'raffica' ? R.len - Math.max(0, sec) : topT);
            g === 'raffica' ? ACT.rafN() : ACT.rovA();
          }
          stop();
          const V = Object.keys(mio),
            // chi ha più punti, e a pari punti meno tempo (al decimo può ballare: si confronta al secondo)
            meglio = (a, b) => mio[a] > mio[b] || (mio[a] === mio[b] && tempo[a] < tempo[b]);
          if (V.some(i => mio[i] > 0)) giocate++;
          if (V.some(i => R.pt[i] !== mio[i])) male.push(['punti', q, R.pt, mio]);
          for (const i of V) {
            const davanti = V.filter(j => meglio(j, i)).length,
              pari = V.some(j => j !== i && mio[j] === mio[i] && Math.abs(tempo[j] - tempo[i]) < 1),
              tocca = mio[i] <= 0 ? 0 : R.aSq ? (davanti ? 0 : 3) : Math.max(0, 3 - davanti);
            for (const x of R.aSq ? team(i) : [P(i)])
              if (!pari && x.pts !== tocca) male.push(['premio', q, x.name, x.pts, tocca]);
          }
        }
        if (giocate < n * 0.9) male.push(['quasi nessuno fa punti', giocate]);
        return male.slice(0, 4);
      },
      [g, n],
    );
  for (const g of ['raffica', 'rovescio']) {
    const m = await giro(g, 400);
    T(`${g}: 400 partite, punti e premi giusti`, !m.length, m);
  }
  console.log('OK', ok, 'ERRORI', L.err.length);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
