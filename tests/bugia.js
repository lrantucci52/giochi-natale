// Bugiardo con le carte: il mazzo, ogni regola, partite intere con tutte le varianti, poi telefoni veri e misure.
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
    await f.evaluate(() => (document.querySelector('.lampo')?.remove(), document.getAnimations().forEach(a => a.finish?.())));
    await f.screenshot({ path: `${OUT}${n}.png` });
  };
  const m = await J(() => [0, 1, 2].map(v => [4, 5, 10].map(n => bugMazzo(v, n).length)).join('|'));
  T('20 carte fino a 4 persone, due mazzi da 5, tre da 9; nel Caos 12', m === '20,40,60|20,40,60|12,24,36', m);
  T(
    '6 re, 6 donne, 6 assi, 2 jolly',
    (await J(() => [0, 1, 2, 3].map(t => bugMazzo(0, 4).filter(c => Bugia.tipo(c) === t).length).join())) === '6,6,6,2',
  );
  T(
    'nel Caos 5 re, 5 donne, il Boss e il Caos',
    (await J(() => [0, 1, 2, 3, 21, 22].map(t => bugMazzo(2, 4).filter(c => Bugia.tipo(c) === t).length).join())) ===
      '0,5,5,0,1,1',
  );
  // una mano preparata. Assi 0–5, donne 6–11, re 12–17, jolly 18 e 19, Diavolo 20, Boss 21, Caos 22
  await J(() => {
    window.via = (mani, ty, re = {}, extra = {}) => {
      S.sound = false;
      S.R = { g: 'bugia', id: ++S.bn, s: 'gioco', po: mani.map((_, i) => 'x' + i), tifo: {} };
      S.tav = { bugia: { n: mani.length, pe: 't', va: 0, du: 0, sq: 0, ...re } };
      G.bugia.via(S.R);
      // il colpo buono è l'ultimo, se non si dice altro
      S.R.tam.forEach(t => (t.b = 5));
      return Object.assign(S.R, { mani: mani.map(h => [...h]), ty, t: 0, va: re.va || 0, ...extra });
    };
    window.poi = (r, n = 1) => {
      while (n--) G.bugia.end(r);
    };
    // dal dubbio fino a chi rischia
    window.rischia = r => (poi(r, 2), r.pen.map(x => `${x.k}>${x.b}`).join());
    window.quante = r => r.mani.map(h => h.length).join();
  });
  const prova = async (nome, f, atteso) => {
    const x = await J(f);
    T(nome, String(x) === String(atteso), `${x} invece di ${atteso}`);
  };
  await prova(
    'si mettono 1, 2 o 3 carte, non 4 e non 0',
    () => {
      const r = via([[0, 1, 2, 3, 6], [12], [13]], 2);
      return [[], [0], [0, 1], [0, 1, 6], [0, 1, 2, 3], [0, 0], [12]].map(L => +bugLecite(r, L)).join('');
    },
    '0111000',
  );
  await prova(
    'il primo della mano non può dubitare',
    () => {
      const r = via([[0], [12], [13]], 2);
      bugDubita(r, 0);
      return [r.p, bugPuoDubitare(r, 1)];
    },
    'tira,false',
  );
  await prova(
    'dubita solo chi viene dopo',
    () => {
      const r = via([[0, 1], [12, 14], [13]], 2);
      bugGioca(r, [0]);
      return [r.t, bugPuoDubitare(r, 1), bugPuoDubitare(r, 2), bugPuoDubitare(r, 0)];
    },
    '1,true,false,false',
  );
  await prova(
    'o chiunque, se si è scelto così',
    () => {
      const r = via([[0, 1], [12, 14], [13]], 2, { du: 1 });
      bugGioca(r, [0]);
      return [bugPuoDubitare(r, 1), bugPuoDubitare(r, 2), bugPuoDubitare(r, 0)];
    },
    'true,true,false',
  );
  await prova(
    'una carta sbagliata su tre: rischia chi mentiva',
    () => {
      const r = via([[12, 13, 0, 1], [6], [7]], 2);
      bugGioca(r, [12, 13, 0]);
      bugDubita(r, 1);
      return [r.sv.e, rischia(r)];
    },
    'bugia,0>0',
  );
  await prova(
    'i jolly valgono: rischia chi ha dubitato',
    () => {
      const r = via([[12, 18, 1], [6], [7]], 2);
      bugGioca(r, [12, 18]);
      bugDubita(r, 1);
      return [r.sv.e, rischia(r)];
    },
    'vero,1>1',
  );
  await prova(
    'a vuoto: il colpo è speso, comincia chi mentiva, carte nuove',
    () => {
      const r = via([[0, 1], [6], [7]], 2);
      bugGioca(r, [0]);
      bugDubita(r, 1);
      rischia(r);
      poi(r, 3);
      return [r.p, r.t, quante(r), r.tam.map(x => x.n), r.last, r.mu.length];
    },
    'tira,0,5,5,5,1,0,0,,0',
  );
  await prova(
    'diceva la verità: comincia chi viene dopo di lui',
    () => {
      const r = via([[12, 1], [6], [7]], 2);
      bugGioca(r, [12]);
      bugDubita(r, 1);
      rischia(r);
      poi(r, 3);
      return [r.t, r.tam.map(x => x.n)];
    },
    '1,0,1,0',
  );
  await prova(
    'colpo buono: chi mentiva è fuori e comincia il prossimo',
    () => {
      const r = via([[0, 1], [6], [7]], 2);
      r.tam[0].b = 0;
      bugGioca(r, [0]);
      bugDubita(r, 1);
      rischia(r);
      poi(r, 3);
      return [r.morti, r.t, quante(r)];
    },
    '0,1,0,5,5',
  );
  await prova(
    'il tamburo non si rimischia: al sesto colpo parte per forza',
    () => {
      const r = via([[0], [6], [7]], 2);
      let n = 0;
      while (bugVivo(r, 0)) {
        Object.assign(r, { mani: [[0, 1], [6], [7]], ty: 2, t: 0, p: 'tira', last: null, mu: [] });
        bugGioca(r, [0]);
        bugDubita(r, 1);
        rischia(r);
        poi(r, 3);
        n++;
      }
      return n;
    },
    6,
  );
  await prova(
    'chi ha finito le carte salta il turno',
    () => {
      const r = via([[0], [6, 7], [8, 9]], 2);
      bugGioca(r, [0]);
      bugGioca(r, [6]);
      bugGioca(r, [8]);
      return [r.t, quante(r)];
    },
    '1,0,1,1',
  );
  await prova(
    'resta uno solo con le carte: deve dubitare',
    () => {
      const r = via([[0], [6, 7]], 2);
      bugGioca(r, [0]);
      const a = bugObbligo(r);
      bugGioca(r, [6]);
      return [a, quante(r), bugPuoDubitare(r, 1)];
    },
    'true,0,2,true',
  );
  await prova(
    'tempo scaduto e obbligo: dubita',
    () => {
      const r = via([[0], [6, 7]], 2);
      bugGioca(r, [0]);
      G.bugia.end(r);
      return r.p;
    },
    'svela',
  );
  await prova(
    'l’ultimo in piedi vince',
    () => {
      const r = via([[0, 1], [6]], 2);
      r.tam[0].b = 0;
      bugGioca(r, [0]);
      bugDubita(r, 1);
      rischia(r);
      poi(r, 3);
      return [r.s, r.vince];
    },
    'fine,1',
  );
  await prova(
    'due vite: se ne perde una, senza tamburo',
    () => {
      const r = via([[0, 1], [6], [7]], 2, { pe: 2 });
      bugGioca(r, [0]);
      bugDubita(r, 1);
      poi(r, 2);
      return [r.p, r.vite, r.morti.length];
    },
    'colpo,1,2,2,0',
  );
  await prova(
    'alla seconda è fuori',
    () => {
      const r = via([[0, 1], [6], [7]], 2, { pe: 2 });
      r.vite[0] = 1;
      bugGioca(r, [0]);
      bugDubita(r, 1);
      poi(r, 2);
      return [r.vite, r.morti];
    },
    '0,2,2,0',
  );
  await prova(
    'il Diavolo c’è, è uno solo, e sta al posto di una carta buona',
    () => {
      const v = [];
      for (let i = 0; i < 40; i++) {
        const r = via([[], [], [], []], 0, { va: 1 });
        bugMano(r, 0);
        const H = r.mani.flat();
        v.push(H.filter(c => c === 20).length, H.filter(c => Bugia.vera(c, r.ty)).length);
      }
      return [Math.max(...v.filter((_, i) => i % 2 === 0)), v.filter((x, i) => i % 2).every(x => x === 7)];
    },
    '1,true',
  );
  await prova(
    'il Diavolo si mette da solo',
    () => {
      const r = via([[20, 1], [6], [7]], 2, { va: 1 });
      return [bugLecite(r, [20, 1]), bugLecite(r, [20])];
    },
    'false,true',
  );
  await prova(
    'scoperto il Diavolo rischiano chi ha dubitato e gli altri con le carte',
    () => {
      const r = via([[20, 1], [6], [], [7]], 2, { va: 1 });
      bugGioca(r, [20]);
      bugDubita(r, 1);
      return [r.sv.e, rischia(r)];
    },
    '20,1>1,3>3',
  );
  await prova(
    'rischia chi ha dubitato anche se ha finito le carte',
    () => {
      const r = via([[20, 1], [6], [], [7]], 2, { va: 1, du: 1 });
      bugGioca(r, [20]);
      bugDubita(r, 2);
      return rischia(r);
    },
    '2>2,1>1,3>3',
  );
  await prova(
    'in due si torna alla classica',
    () => {
      const r = via([[], [], []], 2, { va: 2 });
      r.morti = [2];
      bugMano(r, 0);
      return [r.va, quante(r)];
    },
    '0,5,5,0',
  );
  await prova(
    'Caos: tre carte, una alla volta, mai ad assi',
    () => {
      const t = new Set();
      let r;
      for (let i = 0; i < 40; i++) {
        r = via([[], [], []], 2, { va: 2 });
        bugMano(r, 0);
        t.add(r.ty);
      }
      return [quante(r), bugLecite(r, r.mani[0].slice(0, 2)), [...t].sort()];
    },
    '3,3,3,false,1,2',
  );
  await prova(
    'Caos, era una bugia: chi ha dubitato sceglie a chi sparare',
    () => {
      const r = via([[6, 7], [12, 13], [], [14]], 2, { va: 2 });
      bugGioca(r, [6]);
      bugDubita(r, 1);
      r.po = r.po.map((x, i) => 'x' + i);
      G.bugia.end(r);
      const chi = bugChiRischia(r).join(),
        mira = bugMira(r, 1).join();
      return [chi, mira];
    },
    '1,,0,3',
  );
  await prova(
    'Caos, era la verità: rischia chi ha dubitato',
    () => {
      const r = via([[12, 7], [6, 13], [14]], 2, { va: 2 });
      bugGioca(r, [12]);
      bugDubita(r, 1);
      return rischia(r);
    },
    '1>1',
  );
  await prova(
    'Boss: spara chi l’ha messo',
    () => {
      const r = via([[21, 7], [6, 13], [14]], 2, { va: 2 });
      bugGioca(r, [21]);
      bugDubita(r, 1);
      G.bugia.end(r);
      return bugChiRischia(r).join();
    },
    '0,',
  );
  await prova(
    'Caos: sparano tutti; chi colpisce ricomincia con sei colpi',
    () => {
      const r = via([[22, 7], [6, 13], [14]], 2, { va: 2 });
      r.tam[1] = { n: 3, b: 3 };
      bugGioca(r, [22]);
      bugDubita(r, 1);
      const n = (rischia(r), r.pen.length);
      r.pen = [
        { k: 0, b: 1, ok: 1 },
        { k: 1, b: 2, ok: 1 },
        { k: 2, b: 0, ok: 1 },
      ];
      poi(r, 1);
      bugColpo(r);
      return [n, r.morti, r.tam[1].n];
    },
    '3,2,0',
  );
  await prova(
    'tutti fuori insieme: nessuno vince',
    () => {
      const r = via([[22], [6], [14]], 2, { va: 2 });
      r.tam.forEach(t => (t.b = 0));
      r.sv = { da: 0, chi: 1, c: [22], e: 22 };
      r.pen = [
        { k: 0, b: 1, ok: 1 },
        { k: 1, b: 2, ok: 1 },
        { k: 2, b: 0, ok: 1 },
      ];
      bugColpo(r);
      bugAvanti(r, 0, bugMano);
      return [r.s, r.vince];
    },
    'fine,',
  );
  // a squadre: 0 e 2 contro 1, 3 e 4
  await prova(
    'a squadre si alternano sempre, anche se una ha più persone',
    () => {
      const r = via(
          [
            [0, 1],
            [6, 7],
            [2, 3],
            [8, 9],
            [10, 11],
          ],
          2,
          {},
          { lt: [0, 1, 0, 1, 1] },
        ),
        v = [r.t];
      for (let i = 0; i < 7; i++) (bugGioca(r, [r.mani[r.t][0]]), v.push(r.t));
      return v.join('');
    },
    '01230421',
  );
  await prova(
    'non si dubita di un compagno',
    () => {
      const r = via(
        [
          [0, 1],
          [6, 7],
          [2, 3],
          [8, 9],
        ],
        2,
        { du: 1 },
        { lt: [0, 1, 0, 1] },
      );
      bugGioca(r, [0]);
      return [1, 2, 3].map(k => bugPuoDubitare(r, k));
    },
    'true,false,true',
  );
  await prova(
    'carte rimaste a una squadra sola: deve dubitare',
    () => {
      const r = via([[0], [6, 7], [2], [8]], 2, {}, { lt: [0, 1, 0, 1] });
      for (const c of [0, 6, 2]) bugGioca(r, [c]);
      return [r.t, bugObbligo(r)];
    },
    '3,true',
  );
  await prova(
    'vince la squadra che ha ancora qualcuno',
    () => {
      const r = via([[0, 1], [6], [2], [7]], 2, {}, { lt: [0, 1, 0, 1], morti: [2] });
      r.tam[0].b = 0;
      bugGioca(r, [0]);
      bugDubita(r, 1);
      rischia(r);
      poi(r, 3);
      return [r.s, r.vince];
    },
    'fine,1',
  );
  // partite intere del computer, con ogni scelta e ogni numero di persone
  const giri = await J(() => {
    const male = [];
    let mani = 0,
      partite = 0,
      dubbi = 0,
      giusti = 0;
    for (const pe of ['t', 2, 3])
      for (const va of [0, 1, 2])
        for (const du of [0, 1])
          for (const sq of [0, 2, 3])
            for (let n = Math.max(2, sq * 2); n <= 10; n++) {
              const r = via(Array(n).fill([]), 0, { pe, va, du }, sq ? { lt: Array.from({ length: n }, (_, i) => i % sq) } : {});
              r.tam.forEach(t => (t.b = rnd(6)));
              bugMano(r, 0);
              let i = 0;
              for (; r.s === 'gioco' && i < 4000; i++) {
                const tutte = [...r.mani.flat(), ...r.mu.flatMap(x => x.c)];
                if (new Set(tutte).size !== tutte.length) male.push('carta doppia');
                if (r.p === 'tira' && !bugVivo(r, r.t)) male.push('tocca a chi è fuori');
                if (r.p === 'tira' && !r.mani[r.t].length) male.push('tocca a chi non ha carte');
                if (r.last && r.p === 'tira' && !bugContro(r, r.t, r.last.k)) male.push('tocca a un compagno');
                if (r.p === 'svela') (dubbi++, (giusti += r.sv.e === 'bugia'));
                const nr = r.nr;
                G.bugia.end(r);
                mani += r.nr !== nr;
              }
              if (r.s !== 'fine') male.push(`non finisce: ${[pe, va, du, sq, n]}`);
              else if (r.vince != null && new Set(bugVivi(r).map(k => latoT(r, k))).size !== 1) male.push('vince chi è fuori');
              partite++;
            }
    return { male: [...new Set(male)], mani, partite, dubbi, giusti };
  });
  T(
    `${giri.partite} partite intere, ${giri.mani} mani, il computer ci prende ${Math.round((giri.giusti / giri.dubbi) * 100)} volte su 100`,
    !giri.male.length,
    giri.male,
  );

  /* telefoni veri */
  await J(() => {
    S.tav = {};
    S.sound = false;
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
  T(
    'quattro telefoni collegati',
    await fino(() => here().filter(x => !x.f && attivo(x)).length === 4),
    await J(() => here().length),
  );
  const avvia = async (re = {}) => {
    await J(re => {
      S.tav = { bugia: re };
      start('bugia');
      if (S.R.s === 'prima') ACT.avvia();
      if (S.R.s === 'set') ACT.tavV();
      S.R.t = seduto(S.R, S.people.find(x => x.name === 'Anna').id);
      render();
    }, re);
    await att(500);
  };
  const chi = async n => F[NOMI.indexOf(n)];
  const mano = async (mani, ty, extra = {}) => {
    await J(
      ([mani, ty, extra]) => {
        const R = S.R,
          k = n => seduto(R, S.people.find(x => x.name === n).id);
        for (const n in mani) R.mani[k(n)] = mani[n];
        R.ty = ty;
        R.nr++;
        Object.assign(R, extra);
        render();
      },
      [mani, ty, extra],
    );
    await att(400);
  };
  const tasto = async (f, t) =>
    f.evaluate(t => [...document.querySelectorAll('.btn')].find(b => b.textContent.includes(t) && !b.disabled)?.click(), t);
  const tocca = (f, c) =>
    f.evaluate(c => Mano.carte.get(c)?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })), c);
  await avvia();
  // Anna, poi Luca, Sara, Marco
  await J(() => {
    const id = n => S.people.find(x => x.name === n).id;
    S.R.po = ['Anna', 'Luca', 'Sara', 'Marco'].map(id);
    S.R.t = 0;
  });
  await mano({ Anna: [12, 13, 0, 6, 18], Luca: [14, 1, 2, 7, 8], Sara: [15, 3, 4, 9, 10], Marco: [16, 17, 5, 11, 19] }, 2);
  const A = await chi('Anna'),
    Lu = await chi('Luca'),
    Sa = await chi('Sara'),
    Ma = await chi('Marco');
  T('Anna vede le sue cinque carte', (await A.evaluate(() => Mano.carte.size)) === 5);
  T('Luca non può ancora fare niente', !(await Lu.evaluate(() => document.querySelector('.tastim .btn'))));
  await foto(A, 'bugia-tel-turno');
  await foto(Ma, 'bugia-tel-320');
  await foto(Sa, 'bugia-tel-chiaro');
  await tocca(A, 12);
  T('due carte: la verità', (await tocca(A, 13), (await A.innerText('.bugfrase')) === 'È la verità'));
  await tocca(A, 0);
  T('tre carte con un asso: una bugia', (await A.innerText('.bugfrase')) === 'È una bugia');
  await foto(A, 'bugia-tel-scelte');
  await tocca(A, 6);
  T('la quarta prende il posto della prima', (await A.evaluate(() => [...Mano.molte].join())) === '13,0,6');
  await foto(p, 'bugia-tv');
  await tasto(A, 'Metti 3 re');
  T('le carte arrivano sul tavolo', await fino(() => S.R.last?.c.length === 3 && S.R.t === 1));
  await att(300);
  await foto(p, 'bugia-tv-messe');
  T('la TV non dice quali sono', !(await J(() => [...document.querySelectorAll('#strato .davanti')].some(x => x.innerHTML))));
  await foto(Lu, 'bugia-tel-dubita');
  await J(() => (S.R.tam[0].b = 0));
  await tasto(Lu, 'Bugiardo!');
  T('Luca non ci crede', await fino(() => S.R.sv?.e === 'bugia'));
  T('si vede chi mentiva', await fino(() => S.R.p === 'esito'));
  await foto(p, 'bugia-tv-esito');
  T('tocca ad Anna premere', await fino(() => S.R.p === 'pena' && !S.R.pen[0].ok));
  await att(300);
  await foto(p, 'bugia-tv-pena');
  await foto(A, 'bugia-tel-pena');
  T(
    'il grilletto ce l’ha solo Anna',
    !(await J(() => document.querySelector('[data-a="bugT"]'))) && !(await Lu.evaluate(() => /grilletto/.test(m.innerText))),
  );
  await tasto(A, 'Premi il grilletto');
  T('è fuori', await fino(() => S.R.p === 'colpo' && S.R.morti.join() === '0'));
  await foto(p, 'bugia-tv-colpo');
  await att(100);
  await foto(A, 'bugia-tel-fuori');
  T('la mano dopo comincia Luca', await fino(() => S.R.p === 'tira' && S.R.t === 1 && !S.R.mani[0].length));
  // carte coperte
  await att(400);
  await Lu.evaluate(() => Mano.copri(true));
  T('a carte coperte non si vede quali sono buone', !(await Lu.evaluate(() => document.querySelector('.cartam.fresca'))));
  await foto(Lu, 'bugia-tel-coperte');
  await Lu.evaluate(() => Mano.copri(false));
  // Caos: si sceglie a chi sparare
  await avvia({ va: 2, pe: 2 });
  await J(() => {
    const id = n => S.people.find(x => x.name === n).id;
    S.R.po = ['Anna', 'Luca', 'Sara', 'Marco'].map(id);
    S.R.t = 0;
  });
  await mano({ Anna: [22, 6, 12], Luca: [21, 13, 7], Sara: [14, 15, 8], Marco: [16, 9, 10] }, 2, { va: 2 });
  await tocca(A, 22);
  await foto(A, 'bugia-tel-caos');
  await tasto(A, 'Metti un re');
  await fino(() => S.R.t === 1);
  await att(300);
  await tasto(Lu, 'Bugiardo!');
  T('il Caos: scelgono tutti', await fino(() => S.R.p === 'pena' && S.R.pen.length === 4));
  await att(300);
  await foto(p, 'bugia-tv-caos');
  await foto(Ma, 'bugia-tel-mira');
  for (const [f, n] of [
    [A, 'Luca'],
    [Lu, 'Sara'],
    [Sa, 'Luca'],
    [Ma, 'Luca'],
  ])
    await tasto(f, n);
  T(
    'chi è preso da tre perde due vite ed è fuori',
    await fino(() => S.R.p === 'colpo' && S.R.vite.join() === '2,0,1,2'),
    await J(() => S.R.vite.join() + S.R.p),
  );
  await att(400);
  await foto(p, 'bugia-tv-vite');
  await foto(Sa, 'bugia-tel-vita');
  // in dieci, a squadre, e alla fine; niente esce dai bordi
  for (const [w, h] of [
    [1920, 1080],
    [1366, 768],
    [820, 1180],
    [390, 780],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const [nome, n, re, quando] of [
      ['4', 4, {}, 'gioca'],
      ['10', 10, {}, 'gioca'],
      ['10sq', 10, { pe: 3, sq: 1 }, 'gioca'],
      ['10caos', 10, { va: 2 }, 'caos'],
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
          if (re.sq) S.people.forEach((x, i) => (x.team = null));
          if (re.sq) makeTeams(2);
          S.tav = { bugia: { n, ...re } };
          start('bugia');
          if (S.R.s === 'prima') ACT.avvia();
          if (S.R.s === 'squadre' || S.R.s === 'set') ACT.tavV?.();
          const r = S.R;
          if (r.mani) {
            for (let i = 0; i < 2; i++) bugGioca(r, r.mani[r.t].slice(0, r.va === 2 ? 1 : 2));
            if (quando === 'caos')
              bugPena(
                r,
                bugVivi(r).map(k => [k, null]),
              );
            if (quando === 'fine') ((r.morti = r.po.map((_, i) => i).slice(1)), tavPremia(r, 0));
          }
          basta(r);
          render();
        },
        [n, re, quando],
      );
      await att(250);
      await foto(p, `bugia-${w}-${nome}`);
      const male = await J(() => {
        const t = document.querySelector('#panno')?.getBoundingClientRect();
        if (!t) return ['niente panno: ' + S.R.s];
        const no = [
          ...document.querySelectorAll('#strato .chi, #strato .bugneon span, #strato .bugdice span, #strato .bugpena > div'),
        ]
          .filter(x => {
            const r = x.getBoundingClientRect();
            return r.left < t.left - 1 || r.right > t.right + 1 || r.top < t.top - 1 || r.bottom > t.bottom + 1;
          })
          .map(x => x.className + ' ' + x.innerText);
        if (document.documentElement.scrollWidth > innerWidth + 1) no.push('la pagina scorre di lato');
        return no;
      });
      T(`${w}×${h}, ${nome}: tutto dentro il tavolo`, !male.length, male.join(' / '));
    }
  }
  console.log(`bugia: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
