// Tressette: ogni regola e ogni variante, 800 partite intere in 2, 3, 4 e 5; poi telefoni veri, segnali, accuse, chiamata fuori e misure.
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
  // d denari, c coppe, s spade, b bastoni; la carta è seme + valore − 1
  await J(() => {
    S.sound = false;
    ['Uno', 'Due', 'Tre', 'Qua', 'Cin'].forEach(n => entra(n, false)); // persone vere: il computer non gioca al posto loro
    window.chi = Array.from({ length: 5 }, (_, i) => S.people[i].id);
    // una partita finta con le mani che servono; quello che manca arriva dal resto del mazzo
    window.via = (n, o = {}, H = []) => {
      S.tav = { tressette: { n, mon: 0, ...o } };
      const pe = n === 5 || (n > 2 && !!o.pe),
        R = (S.R = {
          g: 'tressette',
          id: ++S.bn,
          s: 'gioco',
          po: chi.slice(0, n),
          cop: n === 4 && !pe,
          pe,
          tifo: {},
        });
      R.primo = n - 1;
      G.tressette.via(R);
      const altre = mix(Array.from({ length: 40 }, (_, c) => c).filter(c => !H.flat().includes(c)));
      R.mani = R.mani.map((m, i) => [...(H[i] || []), ...altre.splice(0, m.length - (H[i]?.length || 0))]);
      R.mz = altre;
      R.acc = [];
      R.bon = R.bon.map(() => 0);
      R.detto = null;
      return R;
    };
    // una mano già finita: le prese di ogni lato e chi ha fatto l'ultima
    window.conto = (n, o, prese, ult, x = {}) => {
      const R = via(n, o);
      Object.assign(R, { prese, ult: [ult, 0], mani: R.mani.map(() => []), scarto: null, giro: 10, ...x });
      treConta(R);
      treContati(R);
      return R;
    };
  });
  T(
    'l’ordine è 3, 2, asso, re, cavallo, fante, 7, 6, 5, 4',
    (await J(() =>
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        .sort((a, b) => treForza(b) - treForza(a))
        .map(x => x + 1)
        .join(),
    )) === '3,2,1,10,9,8,7,6,5,4',
  );
  T('in tutto 32 terzi, con l’ultima presa 11 punti', (await J(() => treTerzi(Array.from({ length: 40 }, (_, c) => c)))) === 32);
  T('i terzi si leggono', (await J(() => [0, 1, 2, 3, 4, 8].map(treDi).join(' '))) === '0 ⅓ ⅔ 1 1⅓ 2⅔');
  T(
    'prende la più alta del primo seme',
    (await J(
      () =>
        trePrende([
          [0, 3],
          [1, 12],
          [2, 0],
          [3, 9],
        ])[0],
    )) === 2,
  );
  T(
    'chi ha il seme deve rispondere',
    await J(() => {
      const R = via(4, {}, [[3], [5, 6, 12]]);
      treGioca(R, 3);
      treGioca(R, 12);
      return R.tav.length === 1 && treLecite(R).every(c => c < 10) && (treGioca(R, 5), R.tav.length === 2);
    }),
  );
  T(
    'chi non ce l’ha gioca quello che vuole',
    await J(() => {
      const R = via(4, {}, [[3], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]]);
      treGioca(R, 3);
      return treLecite(R).length === 10;
    }),
  );
  T(
    'carte a testa: 10 e 20 nel mazzo, 14 al mazziere e 13, 10, 8',
    (await J(() =>
      [2, 3, 4, 5]
        .map(n => {
          const R = via(n);
          return R.mani.map(m => m.length).join('') + '-' + R.mz.length;
        })
        .join(' '),
    )) === '1010-20 131314-0 10101010-0 88888-0',
  );
  const acc = H =>
    J(
      H =>
        treCombo(H)
          .map(x => x.join(' '))
          .join('; '),
      H,
    );
  T('tre 3: si dice quale seme manca', (await acc([2, 12, 32])) === 'Tris di 3, senza spade 3');
  T('quattro assi: 4 punti', (await acc([0, 10, 20, 30])) === 'Quattro assi 4');
  T('napoletana e quattro 2 insieme: 7 punti', (await acc([10, 11, 12, 1, 21, 31])) === 'Quattro 2 4; Napoletana di coppe 3');
  T('due non bastano', (await acc([0, 10, 1, 2 + 20])) === '');
  T(
    'si accusa al proprio turno, prima di giocare',
    await J(() => {
      const R = via(4, {}, [
        [0, 10, 20, 3, 4, 5, 13, 14, 23, 24],
        [1, 11, 21, 6, 7, 8, 16, 17, 26, 27],
      ]);
      ACT.treA(1);
      const no = R.bon.join();
      ACT.treA(0);
      ACT.treA(0);
      treGioca(R, 0);
      return no === '0,0' && R.bon[0] === 3 && treAccuse(R).length === 1;
    }),
  );
  T(
    'al secondo giro non si accusa più',
    await J(() => {
      const R = via(4, { seg: 0 }, [[2, 1, 0]]);
      R.po = R.po.map((x, i) => S.people[i]?.id || x);
      treGioca(R, 2);
      while (R.p === 'tira') treGioca(R, treLecite(R)[0]);
      treRaccogli(R);
      return R.giro === 1 && R.t === 0 && !treAccuse(R).length;
    }),
  );
  T(
    'in 2 si accusa con la carta appena pescata, e solo con quella',
    await J(() => {
      const R = via(2, {}, [[2, 0, 10, 20, 11, 3, 13, 23, 33, 4], [3]]);
      const i = R.mz.indexOf(30);
      if (i < 0) R.mani[1][R.mani[1].indexOf(30)] = R.mz.pop();
      else R.mz.splice(i, 1);
      R.mz.push(30);
      treGioca(R, 2);
      treGioca(R, treLecite(R)[0]);
      treRaccogli(R);
      const si = treAccuse(R)
        .map(x => x[0])
        .join();
      treGioca(R, 11);
      treGioca(R, treLecite(R)[0]);
      return si === 'Quattro assi' && treCombo(R.mani[0]).length === 1 && !treAccuse(R).length;
    }),
  );
  T(
    'accuse automatiche e senza accuse',
    await J(() => {
      const H = [
          [0, 10, 20],
          [1, 11, 21, 4, 5, 6, 14, 15, 16, 24],
        ],
        a = via(4, { acc: 2 }, H),
        no = !treAccuse(a).length,
        R = via(4, { acc: 1 }, H);
      treGioca(R, 0);
      return no && R.bon.join() === '0,3';
    }),
  );
  T(
    'segnali: volo solo con l’ultima di quel seme, striscio solo con altre basse',
    await J(() => {
      const R = via(4, {}, [[0, 1, 13, 15, 25, 7 + 30, 38, 39, 36, 35]]);
      return treSegni(R, 25).join() === 'b,v' && treSegni(R, 13).join() === 'b,s' && treSegni(R, 0).join() === 'b';
    }),
  );
  T(
    'un segnale falso non parte',
    await J(() => {
      const R = via(4, {}, [[13, 15]]);
      treGioca(R, 13, 'v');
      return R.tav.length === 1 && !R.sg;
    }),
  );
  T(
    'solo chi comincia, solo a coppie, e solo se si è scelto',
    await J(() => {
      const R = via(4, {}, [[13], [15]]);
      treGioca(R, 13);
      return (
        !treSegni(R, 15).length && !treSegni(via(4, { seg: 0 }, [[13]]), 13).length && !treSegni(via(2, {}, [[13]]), 13).length
      );
    }),
  );
  /* i conti */
  T(
    'le frazioni si buttano e l’ultima presa vale 1: sempre 11',
    await J(() => {
      for (let i = 0; i < 300; i++) {
        const M = mix(Array.from({ length: 40 }, (_, c) => c)),
          q = 8 + 4 * rnd(6),
          R = conto(4, { m: 41, cap: 2 }, [M.slice(0, q), M.slice(q)], rnd(4));
        if (R.tot[0] + R.tot[1] !== 11) return false;
      }
      return true;
    }),
  );
  T(
    '5 e 2 terzi più l’ultima presa fanno 6',
    await J(() => {
      // quattro assi, cinque figure: 17 terzi
      const A = [0, 10, 20, 30, 7, 8, 9, 17, 18, 3, 4, 5],
        R = conto(4, { m: 41 }, [A, Array.from({ length: 40 }, (_, c) => c).filter(c => !A.includes(c))], 0);
      return R.tot.join() === '6,5';
    }),
  );
  T(
    'cappotto: vince la partita, toglie le accuse, o niente',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c),
        q = cap => {
          const R = conto(4, { m: 41, cap }, [M, []], 0, {
            bon: [0, 4],
            pers: [
              { n: 6, z: 20 },
              { n: 0, z: 0 },
              { n: 4, z: 12 },
              { n: 0, z: 0 },
            ],
          });
          return [R.s, R.capp.t, R.tot.join()].join();
        };
      return q(0) === 'fine,Cappotto,11,4' && q(1) === 'gioco,Cappotto,11,0' && q(2) === 'gioco,Cappotto,11,4';
    }),
  );
  T(
    'stramazzo e cappottone',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c),
        liscie = [3, 4, 5, 7],
        a = conto(4, { m: 41 }, [M.filter(c => !liscie.includes(c)), liscie], 1, {
          pers: [
            { n: 5, z: 16 },
            { n: 1, z: 1 },
            { n: 4, z: 15 },
            { n: 0, z: 0 },
          ],
        }),
        c = conto(4, { m: 41 }, [M, []], 0, {
          pers: [
            { n: 10, z: 32 },
            { n: 0, z: 0 },
            { n: 0, z: 0 },
            { n: 0, z: 0 },
          ],
        });
      return a.capp.t === 'Stramazzo' && a.vince === 0 && c.capp.t === 'Cappottone';
    }),
  );
  T(
    'pari al traguardo: si gioca un’altra mano',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c),
        A = [0, 10, 20, 30, 7, 8, 9, 17, 18, 3, 4, 5],
        R = conto(4, { m: 21 }, [A, M.filter(c => !A.includes(c))], 0, { tot: [20, 21] });
      return R.tot.join() === '26,26' && R.s === 'gioco';
    }),
  );
  T(
    'se ci arrivano in due vince chi ha di più',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c),
        A = [0, 10, 20, 30, 7, 8, 9, 17, 18, 3, 4, 5];
      return conto(4, { m: 21 }, [A, M.filter(c => !A.includes(c))], 0, { tot: [20, 20] }).vince === 0;
    }),
  );
  T(
    'a perdere: chi fa l’ultima presa segna quello che manca a 11',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c),
        A = [0, 1, 7, 3],
        B = [10, 11, 13, 14],
        R = conto(3, { pe: 1, m: 41 }, [A, B, M.filter(c => ![...A, ...B].includes(c))], 0);
      return R.tot.join() === '3,1,7';
    }),
  );
  T(
    'a perdere: chi prende tutto segna zero, gli altri 11',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c);
      return (
        conto(
          4,
          { pe: 1, m: 41 },
          [M.slice(4), M.slice(3, 4), [], []].map((L, i) => (i ? L : M.filter(c => c !== 3))),
          0,
        ).tot.join() === '0,11,11,11'
      );
    }),
  );
  T(
    'a perdere si finisce al traguardo e vince chi ne ha meno, anche in due',
    await J(() => {
      const M = Array.from({ length: 40 }, (_, c) => c);
      const R = conto(4, { pe: 1, m: 21 }, [M.filter(c => c !== 3 && c !== 4), [3], [4], []], 1, { tot: [15, 4, 5, 5] });
      return R.s === 'fine' && R.tot.join() === '25,5,5,5' && R.vince.join() === '1,2,3';
    }),
  );
  T(
    'in 3 la carta messa via va a chi fa l’ultima presa',
    await J(() => {
      const R = via(3, { pe: 1 });
      const c = R.mani[2][0];
      if (R.t !== 2 || R.p !== 'scarta') return false;
      treScarta(R, c);
      if (R.t !== 0 || R.mani[2].length !== 13) return false;
      while (R.p !== 'conta') G.tressette.end(R);
      return R.prese[R.ult[0]].includes(c) && R.prese.flat().length === 40;
    }),
  );
  T(
    'in 2 si pesca dopo ogni presa, prima chi ha preso',
    await J(() => {
      const R = via(2, {}, [[2]]),
        [a, z] = R.mz.slice(-2);
      treGioca(R, 2);
      treGioca(R, treLecite(R)[0]);
      treRaccogli(R);
      return R.mani[0].at(-1) === z && R.mani[1].at(-1) === a && R.mz.length === 18 && R.t === 0;
    }),
  );
  T(
    'chiamarsi fuori: giusto vince, sbagliato perde',
    await J(() => {
      const q = tot => {
        const R = via(4, { m: 21 });
        R.giro = 3;
        R.tot = tot;
        R.prese = [
          [0, 10, 1, 2],
          [5, 6],
        ];
        R.p = 'tira';
        R.tav = [];
        ACT.treF('chiedi');
        ACT.treF('si');
        treContati(R);
        return [R.s, R.vince, R.fuori.n].join();
      };
      return q([19, 3]) === 'fine,0,21' && q([18, 3]) === 'fine,1,20';
    }),
  );
  T(
    'non al primo giro, non se è impossibile, non se non si è scelto',
    await J(() => {
      const q = (o, giro, tot) => {
        const R = via(4, { m: 21, ...o });
        R.giro = giro;
        R.tot = tot;
        return treFuoriPuo(R);
      };
      return !q({}, 0, [20, 0]) && !q({}, 2, [9, 0]) && q({}, 2, [10, 0]) && !q({ fu: 0 }, 2, [20, 0]);
    }),
  );
  T(
    'chi non ha un punto in mano: carte ridate, o si gioca',
    await J(() => {
      const q = mon => {
        let min = 99;
        for (let i = 0; i < 1500; i++) {
          S.tav = { tressette: { n: 4, mon } };
          const R = { g: 'tressette', id: 1, s: 'gioco', po: ['a', 'b', 'c', 'd'], cop: true, pe: false, tifo: {} };
          G.tressette.via(R);
          min = Math.min(min, ...R.mani.map(treTerzi));
        }
        return min;
      };
      return q(1) >= 3 && q(0) < 3;
    }),
  );
  T(
    'chi comincia: dopo il mazziere o chi ha il 4 di denari',
    await J(() => {
      for (let i = 0; i < 60; i++) {
        S.tav = { tressette: { n: 4, pri: 1 } };
        const R = { g: 'tressette', id: 1, s: 'gioco', po: ['a', 'b', 'c', 'd'], cop: true, pe: false, tifo: {} };
        G.tressette.via(R);
        if (!R.mani[R.t].includes(3) || R.t !== (R.maz + 1) % 4) return false;
        const m = R.maz;
        treMano(R);
        if (R.maz !== (m + 1) % 4 || R.t !== (R.maz + 1) % 4) return false;
      }
      return true;
    }),
  );
  // partite intere con le regole a caso
  const giri = await J(() => {
    window.chi = ['x0', 'x1', 'x2', 'x3', 'x4'];
    const no = {},
      male = t => (no[t] = (no[t] || 0) + 1);
    for (let g = 0; g < 800; g++) {
      const n = 2 + (g % 4),
        o = {
          m: [11, 21, 31, 41][rnd(4)],
          pe: rnd(2),
          acc: rnd(3),
          seg: rnd(2),
          cap: rnd(3),
          mon: rnd(2),
          fu: rnd(2),
          pri: rnd(2),
          sco: rnd(2),
        },
        R = via(n, o);
      let k = 0;
      while (R.s === 'gioco' && k++ < 9000) {
        const t = [
          ...R.mz,
          ...R.mani.flat(),
          ...R.tav.map(x => x[1]),
          ...R.prese.flat(),
          ...(R.scarto != null ? [R.scarto] : []),
        ];
        if (t.length !== 40 || new Set(t).size !== 40) male(`carte perse in ${n}`);
        if (R.p === 'conta' && !R.fuori) {
          const s = R.conti.reduce((a, x) => a + x.carte + x.ult, 0);
          if (R.pe ? s !== (R.capp ? 11 * (n - 1) : 11) : n === 3 ? s > 11 || s < 9 : s !== 11) male(`punti in ${n}: ${s}`);
        }
        treLato(R);
        R.po.forEach(i => treTel(R, i));
        G.tressette.end(R);
      }
      if (R.s !== 'fine') male(`non finisce in ${n}`);
    }
    S.R = null;
    S.people = [];
    S.view = 'home';
    S.sound = true;
    return no;
  });
  T('800 partite con le regole a caso: punti giusti, nessuna carta persa', !Object.keys(giri).length, JSON.stringify(giri));
  /* TELEFONI */
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Dora', 'Eva'].entries()) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: i === 1,
      vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 844 },
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  const id = await J(() => ['Ada', 'Bea', 'Ciro', 'Dora', 'Eva'].map(n => S.people.find(x => x.name === n).id));
  const apre = (n, o = {}, H) =>
    J(
      ([id, n, o, H]) => {
        S.tav = { tressette: { n, mon: 0, ...o } };
        apri('tressette');
        ACT.avvia();
        S.R.po = id.slice(0, n);
        S.R.primo = n - 1;
        if (S.R.s === 'set') ACT.tavV();
        else G.tressette.via(S.R);
        const R = S.R;
        if (H) {
          const altre = mix(Array.from({ length: 40 }, (_, c) => c).filter(c => !H.flat().includes(c)));
          R.mani = R.mani.map((m, i) => [...(H[i] || []), ...altre.splice(0, m.length - (H[i]?.length || 0))]);
          R.mz = altre;
        }
        render();
      },
      [id, n, o, H],
    );
  await apre(4, {}, [
    [2, 1, 0, 12, 22, 3, 14, 16, 28, 35],
    [4, 5, 13, 21, 31, 30, 33, 6],
  ]);
  await F[0].waitForSelector('.segnali');
  const segreto = () =>
    J(() => {
      const h = document.querySelector('#strato').innerHTML + document.querySelector('#app').innerHTML;
      // una carta pescata si è già fatta vedere a tutti: può restare nella pagina, girata
      window.viste = S.R.giro ? window.viste : new Set();
      (S.R.nuova || []).forEach(c => viste.add(c));
      return [...S.R.mani.flat(), ...S.R.mz].filter(c => !viste.has(c) && h.includes(Mazzo.file(c)));
    });
  T('le carte in mano non sono nella pagina della TV', !(await segreto()).length);
  await F[0].locator('.btn', { hasText: 'Accusa +6' }).tap();
  T(
    'l’accusa arriva sulla TV',
    await fino(() => S.R.bon[0] === 6 && /Napoletana di denari/.test(document.querySelector('.tavacc')?.textContent)),
  );
  await F[0].waitForFunction(() => !/Accusa/.test(document.querySelector('.tastim').textContent));
  await F[0].locator('.cartam').nth(3).tap();
  T(
    'volo è spento se ho altre carte del seme',
    await F[0].evaluate(() => [...document.querySelectorAll('.segnali .btn')].map(x => +x.disabled).join() === '0,1,1'),
  );
  await F[0].locator('.segnali .btn').first().tap();
  await F[0].screenshot({ path: OUT + 'tressette_tel.png' });
  await F[0].locator('.giocam').tap();
  T(
    'il segnale parte con la carta',
    await fino(() => S.R.tav.length === 1 && S.R.sg?.s === 'b' && /Busso/.test(document.querySelector('#strato').textContent)),
  );
  await p.screenshot({ path: OUT + 'tressette_busso.png' });
  await F[1].waitForSelector('.giocam.pri');
  T(
    'chi deve rispondere vede quali carte può giocare',
    (await F[1].locator('.cartam.no').count()) === (await J(() => 10 - treLecite(S.R).length)),
  );
  // coprire le carte
  await F[1].locator('.occhio').tap();
  const viste = () =>
    F[1].evaluate(() => [...document.querySelectorAll('.dorso')].filter(x => getComputedStyle(x).opacity < 0.5).length);
  await att(300);
  T('con l’occhio le carte si coprono', !(await viste()) && !(await F[1].locator('.giocam', { hasText: 'Gioca' }).count()));
  await F[1].screenshot({ path: OUT + 'tressette_coperte.png' });
  const q = await F[1].locator('.cartam').first().boundingBox();
  await F[1].mouse.move(q.x + 12, q.y + 12);
  await F[1].mouse.down();
  await att(300);
  T('tenendo premuto si sbirciano', (await viste()) === 10);
  await F[1].mouse.up();
  await att(300);
  T('lasciando si ricoprono, e nessuna carta è partita', !(await viste()) && (await J(() => S.R.tav.length === 1)));
  await J(() => render());
  await att(200);
  T('restano coperte anche se la pagina cambia', !(await viste()));
  await F[1].locator('.giocam').tap();
  await att(300);
  T('«Scopri le carte» le rimette come prima', (await viste()) === 10 && (await F[1].locator('.occhio').count()) === 1);
  await F[1].evaluate(() => manda({ t: 'act', k: schermo.k, a: 'treG', v: 13 }));
  await att(400);
  T('una carta non permessa non passa', await J(() => S.R.tav.length === 1));
  T(
    'telefono piccolo: ci sta tutto',
    await F[1].evaluate(() => document.documentElement.scrollHeight <= innerHeight + 4),
    await F[1].evaluate(() => document.documentElement.scrollHeight),
  );
  await att(1300);
  await F[1].screenshot({ path: OUT + 'tressette_tel2.png' });
  // chiamarsi fuori dal telefono
  await J(() => {
    S.R.giro = 3;
    S.R.tav = [];
    S.R.t = 0;
    S.R.tot = [18, 2];
    S.R.mosse++;
    render();
  });
  await F[0].locator('.btn', { hasText: 'Mi chiamo fuori' }).tap();
  await F[0].waitForFunction(() => /Avete già 21/.test(document.querySelector('#m').textContent));
  await F[0].screenshot({ path: OUT + 'tressette_fuori.png' });
  await F[0].locator('.btn', { hasText: 'No, continuo' }).tap();
  await F[0].locator('.btn', { hasText: 'Mi chiamo fuori' }).tap();
  await F[0].locator('.btn', { hasText: 'Sono fuori' }).tap();
  T('«sono fuori» chiude la partita', await fino(() => S.R.p === 'conta' && S.R.fuori.n === 24));
  await p.clock.runFor(4500);
  T('e la vince', await fino(() => S.R.s === 'fine' && S.R.vince === 0));
  T('3 punti alla coppia', await J(id => [0, 1, 2, 3].map(i => P(id[i]).pts).join() === '3,0,3,0', id));
  await p.screenshot({ path: OUT + 'tressette_fine.png' });
  // in 2, dai telefoni, fino in fondo
  await apre(2, { m: 11 });
  await att(300);
  let mosse = 0;
  for (let k = 0; k < 120 && (await J(() => S.R.s === 'gioco' && !['conta', 'dopo'].includes(S.R.p))); k++) {
    await segreto(); // segna le carte appena mostrate
    const st = await J(() => [S.R.p, S.R.t, S.R.mosse]);
    if (st[0] === 'presa') {
      await p.clock.runFor(2500);
      continue;
    }
    const f = F[st[1]];
    await f.waitForSelector('.giocam.pri');
    await att(60);
    await f.evaluate(() => {
      const c = schermo.o[0][0];
      if (Mano.su !== c) Mano.tocca(c);
    });
    await f.locator('.giocam').click();
    if (await fino(n => S.R.mosse > n, st[2])) mosse++;
    if ((await segreto()).length) note('FALLITO', 'una carta coperta è sulla TV');
  }
  T('uno contro uno dai telefoni: 40 carte giocate', mosse === 40, mosse);
  // in 3: la carta da mettere via
  await apre(3, { pe: 1 });
  await F[2].waitForFunction(() => /Metti via una carta/.test(document.querySelector('#m').textContent));
  await F[2].locator('.cartam').last().tap();
  await F[2].screenshot({ path: OUT + 'tressette_scarta.png' });
  await F[2].locator('.giocam').tap();
  T('in 3 il mazziere mette via una carta', await fino(() => S.R.p === 'tira' && S.R.scarto != null && S.R.t === 0));
  T('e non la vede nessuno', !(await J(() => document.querySelector('#strato').innerHTML.includes(Mazzo.file(S.R.scarto)))));
  /* MISURE */
  for (const [w, h, n, tema] of [
    [1366, 768, 5, 'light'],
    [1920, 1080, 4, 'light'],
    [1366, 768, 4, 'dark'],
    [820, 1180, 5, 'dark'],
    [390, 844, 5, 'light'],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await apre(n, {}, n === 4 ? [[2, 1, 0, 10, 20, 11]] : undefined);
    await J(
      ([t, n]) => {
        S.tema = t;
        if (n === 4) treAccusa(S.R);
        for (let i = 0; i < n; i++) G.tressette.end(S.R);
        render();
      },
      [tema, n],
    );
    await att(400);
    T(`${w}×${h} in ${n}: niente fuori dai lati`, await J(() => document.scrollingElement.scrollWidth <= innerWidth + 1));
    if (w > 1000)
      T(`${w}×${h} in ${n}: sta nella pagina`, await J(() => document.scrollingElement.scrollHeight <= innerHeight + 2));
    await p.screenshot({ path: `${OUT}tressette_${w}_${n}.png` });
  }
  console.log(`tressette: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
