// Bugiardo con i dadi: ogni regola, le probabilità del computer, partite intere con tutte le varianti, poi telefoni veri e misure.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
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
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    F = [];
  const fino = async (f, a, ms = 7000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
  const foto = async (f, n) => {
    await f.evaluate(
      () => (
        document.querySelector('.lampo')?.remove(),
        document.getAnimations().forEach(a => a.effect?.getTiming().iterations !== Infinity && a.finish())
      ),
    );
    await f.screenshot({ path: `${OUT}${n}.png` });
  };
  await J(() => {
    window.via = (dadi, re = {}, extra = {}) => {
      S.sound = false;
      S.R = { g: 'bugiad', id: ++S.bn, s: 'gioco', po: dadi.map((_, i) => 'x' + i), tifo: {} };
      S.tav = { bugiad: { n: dadi.length, pe: 2, va: 0, sq: 0, ...re } };
      G.bugiad.via(S.R);
      return Object.assign(S.R, { dadi: dadi.map(h => [...h]), t: 0, ...extra });
    };
    window.poi = (r, n = 1) => {
      while (n--) G.bugiad.end(r);
    };
  });
  const prova = async (nome, f, atteso) => {
    const x = await J(f);
    T(nome, String(x) === String(atteso), `${x} invece di ${atteso}`);
  };
  // in tutto: due 1, tre 2, tre 3, due 4, tre 5, due 6
  await J(() => {
    window.D = [
      [1, 2, 3, 5, 5],
      [1, 2, 3, 4, 6],
      [2, 3, 4, 5, 6],
    ];
  });
  await prova(
    'cinque dadi a testa, due vite',
    () => {
      const r = via([[], [], []]);
      bugdMano(r, 0);
      return [r.dadi.map(d => d.length), r.vite, bugdTot(r), r.dadi.flat().every(d => d > 0 && d < 7)];
    },
    '5,5,5,2,2,2,15,true',
  );
  await prova(
    'si sale: più dadi con ogni numero, o stessi dadi e numero più alto',
    () => {
      const r = via(D);
      bugdPunta(r, 4, 5);
      return [
        [5, 1],
        [5, 5],
        [4, 6],
        [4, 5],
        [4, 4],
        [3, 6],
        [15, 1],
        [16, 1],
        [5, 7],
        [5, 0],
        [5.5, 2],
      ]
        .map(x => +bugdLecita(r, ...x))
        .join('');
    },
    '11100010000',
  );
  await prova(
    'il primo può solo parlare',
    () => {
      const r = via(D);
      bugdChiama(r, 0);
      return [r.p, bugdPuo(r, 1)];
    },
    'tira,false',
  );
  await prova(
    'dubita solo chi viene dopo',
    () => {
      const r = via(D);
      bugdPunta(r, 1, 2);
      return [0, 1, 2].map(k => bugdPuo(r, k));
    },
    'false,true,false',
  );
  const chiama = (n, f, es, re) =>
    J(
      ([n, f, es, re]) => {
        const r = via(D, re);
        bugdPunta(r, n, f);
        bugdChiama(r, 1, es);
        const e = [r.p, r.sv?.n];
        poi(r, 2);
        const v = [r.p, r.vite.join('')];
        poi(r, 1);
        return [...e, ...v, r.p, r.t].join();
      },
      [n, f, es, re],
    );
  const caso = async (nome, a, atteso) => {
    const x = await chiama(...a);
    T(nome, x === atteso, `${x} invece di ${atteso}`);
  };
  await caso('ce ne sono proprio quanti detti: perde chi ha dubitato, e comincia lui', [3, 5, 0, {}], 'svela,3,colpo,212,tira,1');
  await caso('ce ne sono di più: perde chi ha dubitato', [2, 5, 0, {}], 'svela,3,colpo,212,tira,1');
  await caso('ce ne sono di meno: perde chi ha parlato, e comincia lui', [4, 5, 0, {}], 'svela,3,colpo,122,tira,0');
  await caso('nelle regole base gli uno valgono uno', [2, 1, 0, {}], 'svela,2,colpo,212,tira,1');
  await caso('tradizionali: gli uno valgono come i cinque', [5, 5, 0, { va: 1 }], 'svela,5,colpo,212,tira,1');
  await caso('tradizionali: se si dicono gli uno contano solo loro', [3, 1, 0, { va: 1 }], 'svela,2,colpo,122,tira,0');
  await caso(
    '«Esatto!» giusto: perdono tutti gli altri, comincia chi l’ha detto',
    [5, 5, 1, { va: 1 }],
    'svela,5,colpo,121,tira,1',
  );
  await caso('«Esatto!» sbagliato: perde chi l’ha detto', [4, 5, 1, { va: 1 }], 'svela,5,colpo,212,tira,1');
  await prova(
    '«Esatto!» non c’è nelle regole base',
    () => {
      const r = via(D);
      bugdPunta(r, 3, 5);
      bugdChiama(r, 1, 1);
      return r.p;
    },
    'tira',
  );
  await prova(
    'senza vite è fuori: comincia il prossimo, i suoi dadi non contano più',
    () => {
      const r = via(D);
      r.vite[0] = 1;
      bugdPunta(r, 4, 5);
      bugdChiama(r, 1);
      poi(r, 3);
      return [r.morti, r.t, bugdTot(r), r.dadi[0].length];
    },
    '0,1,10,0',
  );
  await prova(
    'un dado in meno invece della vita',
    () => {
      const r = via([[], [], []], { pe: 'd' });
      bugdMano(r, 0);
      const a = r.dadi.map(d => d.length).join('');
      r.dadi = D.map(x => [...x]);
      bugdPunta(r, 4, 5);
      bugdChiama(r, 1);
      poi(r, 3);
      return [a, r.dadi.map(d => d.length).join(''), r.p];
    },
    '555,455,tira',
  );
  await prova(
    'più dei dadi in gioco non si può: deve dubitare',
    () => {
      const r = via(D);
      bugdPunta(r, 15, 6);
      const c = bugdCima(r);
      poi(r, 1);
      return [c, r.p, r.sv.ok];
    },
    'true,svela,true',
  );
  await prova(
    'la puntata proposta va sempre bene',
    () => {
      const r = via(D);
      let male = 0;
      for (let n = 0; n <= 15; n++)
        for (let f = 1; f < 7; f++) {
          r.pu = n ? { k: 2, n, f } : null;
          if (!bugdCima(r) && !bugdLecita(r, ...bugdMinima(r))) male++;
        }
      return male;
    },
    0,
  );
  await prova(
    'a squadre: dubita solo l’avversario che viene dopo, «Esatto!» fa perdere solo gli avversari',
    () => {
      const r = via([...D, [1, 1, 1, 1, 1]], { va: 1 }, { lt: [0, 1, 0, 1] });
      bugdPunta(r, 7, 6);
      const p = [1, 2, 3].map(k => +bugdPuo(r, k)).join('');
      r.pu.n = bugdConta(r, 6);
      bugdChiama(r, 1, 1);
      poi(r, 2);
      return [p, r.vite.join('')];
    },
    '100,1212',
  );
  const pr = await J(() => {
    // il conto del computer contro diecimila lanci
    const r = via([[2, 2, 5, 1, 6], [], []], { va: 1 }),
      N = 20000;
    let a = 0,
      e = 0;
    r.dadi[1] = r.dadi[2] = [1, 1, 1, 1, 1];
    const c = [bugdProb(r, 0, 6, 2), bugdProb(r, 0, 6, 2, 1)];
    for (let i = 0; i < N; i++) {
      r.dadi[1] = Array.from({ length: 5 }, () => 1 + rnd(6));
      r.dadi[2] = Array.from({ length: 5 }, () => 1 + rnd(6));
      const n = bugdConta(r, 2);
      a += n >= 6;
      e += n === 6;
    }
    return [c[0], a / N, c[1], e / N];
  });
  T('le probabilità del computer sono giuste', Math.abs(pr[0] - pr[1]) < 0.015 && Math.abs(pr[2] - pr[3]) < 0.015, pr.join());
  const giri = await J(() => {
    const male = [];
    let mani = 0,
      partite = 0,
      dubbi = 0,
      giusti = 0,
      detti = 0,
      lunga = 0;
    for (const pe of [2, 3, 'd'])
      for (const va of [0, 1])
        for (const sq of [0, 2, 3])
          for (let n = Math.max(2, sq * 2); n <= 10; n++) {
            const r = via(Array(n).fill([]), { pe, va }, sq ? { lt: Array.from({ length: n }, (_, i) => i % sq) } : {});
            bugdMano(r, 0);
            let i = 0;
            for (; r.s === 'gioco' && i < 6000; i++) {
              if (r.p === 'tira' && !bugVivo(r, r.t)) male.push('tocca a chi è fuori');
              if (r.pu && r.p === 'tira' && !bugContro(r, r.t, r.pu.k)) male.push('tocca a un compagno');
              if (r.dadi.some((d, k) => d.length !== (bugVivo(r, k) ? (r.re.meno ? r.vite[k] : 5) : 0)) && r.p === 'tira')
                male.push('dadi sbagliati');
              if (r.p === 'svela') (dubbi++, (giusti += r.sv.ok));
              const nr = r.nr,
                pu = r.pu;
              G.bugiad.end(r);
              if (r.pu !== pu && r.pu) detti++;
              mani += r.nr !== nr;
            }
            lunga = Math.max(lunga, i);
            if (r.s !== 'fine') male.push(`non finisce: ${[pe, va, sq, n]}`);
            else if (r.vince == null || new Set(bugVivi(r).map(k => latoT(r, k))).size !== 1) male.push('vince chi è fuori');
            partite++;
          }
    return { male: [...new Set(male)], mani, partite, dubbi, giusti, detti, lunga };
  });
  T(
    `${giri.partite} partite intere, ${(giri.detti / giri.dubbi).toFixed(1)} puntate a mano, il computer ci prende ${Math.round((giri.giusti / giri.dubbi) * 100)} volte su 100`,
    !giri.male.length,
    giri.male,
  );

  /* telefoni veri */
  await J(() => {
    S.tav = {};
    S.R = null;
    render();
  });
  const NOMI = ['Anna', 'Luca', 'Sara', 'Marco'];
  for (const [i, n] of NOMI.entries())
    F.push(
      await L.phone(b, cod, n, {
        stop: 1,
        vp: i === 3 ? { width: 320, height: 568 } : { width: 390, height: 760 },
        light: i === 2,
      }),
    );
  await att(500);
  for (const [i, n] of NOMI.entries()) {
    const f = F[i];
    await f.evaluate(() => (window.__stop = 1));
    if (await f.$('#nome')) {
      await f.fill('#nome', n);
      await f.evaluate(() => document.querySelector('#nome').form.requestSubmit());
    }
  }
  T('quattro telefoni collegati', await fino(() => here().filter(x => !x.f && attivo(x)).length === 4));
  const [A, Lu, Sa, Ma] = F;
  const avvia = async (re, dadi) => {
    await J(
      ([re, dadi]) => {
        S.tav = { bugiad: re };
        start('bugiad');
        if (S.R.s === 'prima') ACT.avvia();
        if (S.R.s === 'set') ACT.tavV();
        const R = S.R;
        R.po = ['Anna', 'Luca', 'Sara', 'Marco'].map(n => S.people.find(x => x.name === n).id);
        R.t = 0;
        R.dadi = dadi;
        R.nr++;
        render();
      },
      [re, dadi],
    );
    await att(600);
  };
  const tasto = (f, t) =>
    f.evaluate(t => [...document.querySelectorAll('.btn')].find(b => b.textContent.includes(t) && !b.disabled)?.click(), t);
  const DADI = [
    [1, 2, 4, 4, 6],
    [2, 3, 4, 5, 5],
    [1, 3, 3, 4, 6],
    [1, 2, 5, 5, 6],
  ];
  await avvia({ va: 1 }, DADI);
  T('Anna vede i suoi dadi', (await A.evaluate(() => schermo.h.join())) === '1,2,4,4,6');
  T('Luca non ha pulsanti', !(await Lu.evaluate(() => document.querySelector('.bugdi, .tastim .btn'))));
  T('la TV non mostra nessun dado', !(await J(() => document.querySelector('.bugmano .bugdado'))));
  await foto(p, 'bugiad-tv');
  await foto(A, 'bugiad-tel-turno');
  T('si parte da quello che ci si aspetta: 3 su 20', (await A.innerText('.bugpunta b')) === '3');
  await A.click('.bugfacce button[aria-label="quattro"]');
  await foto(A, 'bugiad-tel-scelta');
  await tasto(A, '3 quattro');
  T(
    'la puntata arriva',
    await fino(() => S.R.pu?.n === 3 && S.R.pu.f === 4 && S.R.t === 1),
    await J(() => JSON.stringify(S.R.pu)),
  );
  await att(400);
  await foto(p, 'bugiad-tv-detto');
  await Lu.click('.bugpiu[aria-label="Un dado in meno"]');
  T('dire di meno non si può', await Lu.evaluate(() => document.querySelector('.bugdi').disabled));
  await foto(Lu, 'bugiad-tel-dubita');
  await foto(Ma, 'bugiad-tel-320a');
  await foto(Sa, 'bugiad-tel-chiaro');
  await Lu.evaluate(() => Mano.copri(true));
  await foto(Lu, 'bugiad-tel-coperti');
  await Lu.evaluate(() => Mano.copri(false));
  await tasto(Lu, 'Bugiardo!');
  T('si contano: ce ne sono 7', await fino(() => S.R.sv?.n === 7));
  await fino(() => S.R.p === 'esito');
  await foto(p, 'bugiad-tv-esito');
  T('Luca perde una vita', await fino(() => S.R.p === 'colpo' && S.R.vite.join() === '2,1,2,2'));
  await att(200);
  await foto(p, 'bugiad-tv-colpo');
  await foto(Lu, 'bugiad-tel-vita');
  await avvia({ va: 1, pe: 'd' }, DADI);
  await J(() => ((S.R.t = 2), render()));
  await att(300);
  await tasto(Sa, '3 due');
  await fino(() => S.R.t === 3);
  await att(400);
  T(
    'a 320 px sta tutto',
    await Ma.evaluate(() => document.querySelector('.tastim').getBoundingClientRect().bottom <= innerHeight + 1),
    await Ma.evaluate(() => document.querySelector('.tastim')?.getBoundingClientRect().bottom),
  );
  await foto(Ma, 'bugiad-tel-320');
  await J(() => ((S.R.pu = { k: 2, n: 5, f: 2 }), render()));
  await att(300);
  await tasto(Ma, 'Esatto!');
  T(
    '«Esatto!» sbagliato: un dado in meno',
    await fino(() => S.R.p === 'colpo' && S.R.vite.join() === '5,5,5,4'),
    await J(() => S.R.p + S.R.vite),
  );
  await att(200);
  await foto(p, 'bugiad-tv-dado');
  for (const [w, h] of [
    [1920, 1080],
    [1366, 768],
    [820, 1180],
    [390, 780],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const [nome, n, re, quando] of [
      ['4', 4, {}, 'gioca'],
      ['10', 10, { va: 1 }, 'gioca'],
      ['10conta', 10, { va: 1, sq: 1 }, 'conta'],
      ['10esatto', 10, { va: 1, pe: 'd' }, 'esatto'],
      ['fine', 6, {}, 'fine'],
    ]) {
      await J(
        ([n, re, quando]) => {
          S.people = S.people.filter(x => !x.bugx);
          while (here().length < n)
            S.people.push({
              ...S.people[0],
              id: 'bz' + S.people.length,
              name: ['Francesca', 'Alessandro', 'Bea', 'Massimiliano', 'Ivo', 'Teresa'][S.people.length % 6],
              tel: null,
              bugx: 1,
              pts: 0,
            });
          if (re.sq) S.people.forEach(x => (x.team = null));
          if (re.sq) makeTeams(2);
          S.tav = { bugiad: { n, ...re } };
          start('bugiad');
          if (S.R.s === 'prima') ACT.avvia();
          const r = S.R;
          bugdPunta(r, 3, 4);
          if (quando === 'conta') (bugdChiama(r, r.t), poi(r, 1));
          if (quando === 'esatto') {
            r.pu.n = bugdConta(r, 4);
            bugdChiama(r, r.t, 1);
            poi(r, 2);
          }
          if (quando === 'fine') ((r.morti = r.po.map((_, i) => i).slice(1)), tavPremia(r, 0));
          basta(r);
          render();
        },
        [n, re, quando],
      );
      await att(250);
      await foto(p, `bugiad-${w}-${nome}`);
      const male = await J(() => {
        const t = document.querySelector('#panno')?.getBoundingClientRect();
        if (!t) return ['niente panno: ' + S.R.s];
        const no = [],
          visto = x => +getComputedStyle(x.closest('.pz')).opacity,
          R = q =>
            [...document.querySelectorAll(q)]
              .filter(visto)
              .map(x => [x.className + ' ' + x.innerText.replace(/\s+/g, ' '), x.getBoundingClientRect()])
              .filter(x => x[1].width);
        const E = R('#strato .chi, #strato .bugneon > span, #strato .bugpena > div, #strato .bugmano > div');
        for (const [n, r] of E)
          // chi è seduto sta sul bordo del tavolo: basta che si veda tutto
          if (
            n.includes('piedi')
              ? r.left < 0 || r.right > innerWidth || r.top < 0 || (innerWidth > 1000 && r.bottom > innerHeight)
              : r.left < t.left - 1 || r.right > t.right + 1 || r.top < t.top - 1 || r.bottom > t.bottom + 1
          )
            no.push('fuori: ' + n);
        // la scritta al centro non copre i dadi di nessuno
        for (const [, a] of R('#strato .bugneon > span'))
          for (const [n, r] of R('#strato .bugmano > div'))
            if (
              Math.min(a.right, r.right) - Math.max(a.left, r.left) > 6 &&
              Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 6
            )
              no.push('la scritta copre dei dadi');
        if (document.documentElement.scrollWidth > innerWidth + 1) no.push('la pagina scorre di lato');
        return no;
      });
      T(`${w}×${h}, ${nome}: tutto a posto sul tavolo`, !male.length, male.join(' / '));
    }
  }
  console.log(`bugiad: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
