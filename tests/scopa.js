// Scopa e scopone: ogni regola e ogni variante, 900 partite intere in 2, 3, 4 e 6 con un arbitro che rifà i conti per conto suo; poi telefoni e misure.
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
  // d denari, c coppe, s spade, b bastoni, poi il numero: d7 è il settebello, c10 il re di coppe
  await J(() => {
    S.sound = false;
    ['Uno', 'Due', 'Tre', 'Qua', 'Cin', 'Sei'].forEach(n => entra(n, false));
    window.chi = Array.from({ length: 6 }, (_, i) => S.people[i].id);
    window.K = t =>
      t
        .split(' ')
        .filter(Boolean)
        .map(x => 'dcsb'.indexOf(x[0]) * 10 + +x.slice(1) - 1);
    window.D = L => L.map(c => 'dcsb'[Mazzo.seme(c)] + Mazzo.num(c)).join(' ');
    // una partita con la tavola e le mani che servono; ultima: nelle mani c'è solo quello che si dice, e il mazzo è finito
    window.via = (n, o = {}, tav, mani = [], ultima) => {
      const g = o.g || 'scopa';
      S.tav = { [g]: { n, ...o } };
      const R = (S.R = { g, id: ++S.bn, s: 'gioco', po: chi.slice(0, n), cop: n > 3, tifo: {} });
      R.primo = n - 1;
      G[g].via(R);
      if (tav == null) return R;
      R.tav = K(tav);
      R.sl = Object.fromEntries(R.tav.map((c, i) => [c, i]));
      const H = mani.map(K),
        altre = mix(Array.from({ length: 40 }, (_, c) => c).filter(c => ![...R.tav, ...H.flat()].includes(c)));
      R.mani = R.mani.map((m, i) =>
        ultima ? H[i] || [] : [...(H[i] || []), ...altre.splice(0, m.length - (H[i]?.length || 0))],
      );
      R.mz = ultima ? [] : altre;
      return R;
    };
    window.gioca = (R, c, i) => {
      scoGioca(R, K(c)[0], i);
      if (R.p === 'presa') scoRaccogli(R);
      return R;
    };
    window.modi = (tav, c, o) => {
      const R = via(2, o, tav, [c]);
      return scoModi(R, K(c)[0])
        .map(x => D([...x].sort((a, b) => a - b)))
        .sort()
        .join(' | ');
    };
  });
  const modi = (t, c, o = {}) => J(([t, c, o]) => modi(t, c, o), [t, c, o]);
  T('un re in tavola: il re prende solo quello, non il 7 e il 3', (await modi('c10 d7 s3', 'b10')) === 'c10');
  T(
    '7, 3, 6 e 4: il re prende in due modi',
    (await modi('c7 s3 b6 d4', 'b10')) === 'c7 s3 | d4 b6',
    await modi('c7 s3 b6 d4', 'b10'),
  );
  T('due carte uguali: se ne sceglie una', (await modi('c4 d4 s9', 'b4')) === 'c4 | d4');
  T('un 7 non prende un fante', (await modi('c8', 'b7')) === '');
  T('la tavola vuota non si prende', (await modi('', 'b7')) === '');
  T('il fante vale 8, il cavallo 9', (await modi('c5 s3', 'b8')) === 'c5 s3' && (await modi('c5 s4', 'b9')) === 'c5 s4');
  T(
    'tavola piena: tutti i modi, e nessuno due volte',
    await J(() => {
      const L = modi('d1 c2 s3 b4 d5 c6 s7', 'b10').split(' | ');
      return L.length === 7 && new Set(L).size === 7;
    }),
    await modi('d1 c2 s3 b4 d5 c6 s7', 'b10'),
  );
  T(
    'chi ha più modi deve scegliere: senza scelta la carta non parte',
    await J(() => {
      const R = via(2, {}, 'c7 s3 b6 d4', ['b10']);
      scoGioca(R, K('b10')[0]);
      const no = R.mani[0].length === 3 && R.p === 'tira';
      scoGioca(R, K('b10')[0], 7);
      const no2 = R.p === 'tira';
      const i = scoModi(R, K('b10')[0]).findIndex(L => D(L).includes('b6'));
      gioca(R, 'b10', i);
      return no && no2 && D(R.tav) === 'c7 s3' && D([...R.prese[0]].sort((a, b) => a - b)) === 'd4 b6 b10' && !R.sco[0].length;
    }),
  );
  T(
    'chi prende tutto fa scopa, e la carta resta scoperta',
    await J(() => {
      const R = gioca(via(2, {}, 'c5 s3 d2', ['b10']), 'b10');
      return D(R.sco[0]) === 'b10' && R.prese[0].length === 4 && !R.tav.length && R.t === 1;
    }),
  );
  T(
    'con l’ultima carta della mano si prende ma non è scopa',
    await J(() => {
      const R = gioca(via(2, {}, 'c5 s3 d2', ['b10'], 1), 'b10');
      return !R.sco[0].length && R.prese[0].length === 4 && R.p === 'conta';
    }),
  );
  T(
    'l’ultima carta di un giro, ma non della mano: la scopa vale',
    await J(() => {
      const R = via(2, {}, 'c5 s3 d2', ['b10'], 1);
      R.mz = K('d1 c1 s1 b1 d3 c3');
      gioca(R, 'b10');
      return R.sco[0].length === 1 && R.mani.every(H => H.length === 3) && !R.mz.length;
    }),
  );
  T(
    'l’ultima carta del compagno prima del mazziere: la scopa vale ancora',
    await J(() => {
      const R = via(2, {}, 'c5 s3 d2', ['b10', 'c9'], 1);
      return gioca(R, 'b10').sco[0].length === 1;
    }),
  );
  T(
    'una carta che non prende resta in tavola, e non cambia chi ha preso per ultimo',
    await J(() => {
      const R = via(2, {}, 'c8', ['b7']);
      R.ult = 1;
      gioca(R, 'b7');
      return D(R.tav) === 'c8 b7' && R.ult === 1 && R.t === 1;
    }),
  );
  T(
    'a fine mano la tavola va a chi ha preso per ultimo, senza scopa',
    await J(() => {
      const R = via(2, {}, 'c8 s2', ['b7'], 1);
      R.ult = 1;
      gioca(R, 'b7');
      const prima = R.p;
      scoResto(R);
      return prima === 'resto' && R.prese[1].length === 3 && !R.sco[1].length && R.p === 'conta';
    }),
  );
  T(
    'carte e giri: in 2 sei giri, in 3 quattro, in 4 tre, in 6 due',
    (await J(() =>
      [2, 3, 4, 6]
        .map(n => {
          const R = via(n),
            c = `${R.mani[0].length}${R.tav.length}${R.t === (R.maz + 1) % n ? 'd' : '!'}`;
          let k = 0;
          while (!R.voci && k++ < 999) G.scopa.end(R);
          return c + R.giro;
        })
        .join(' '),
    )) === '34d6 34d4 34d3 34d2',
  );
  T(
    'scopone: nove a testa e quattro in tavola; scientifico: dieci e la tavola vuota',
    (await J(() =>
      [9, 10]
        .map(d => {
          const R = via(4, { g: 'scopone', d });
          return `${R.mani.map(m => m.length).join()} ${R.tav.length} ${R.mz.length}`;
        })
        .join('; '),
    )) === '9,9,9,9 4 0; 10,10,10,10 0 0',
  );
  T(
    'tre o quattro re in tavola: si ridanno le carte e il mazziere è lo stesso',
    await J(() => {
      const R = via(4);
      // cerca mani con tre re: su 6000 ne capitano circa dieci, e non deve restarne nessuna
      for (let i = 0; i < 6000; i++) {
        const m = R.maz;
        scoMano(R);
        if (R.tav.filter(c => c % 10 === 9).length > 2 || R.maz !== (m + 1) % 4) return false;
      }
      return true;
    }),
  );
  /* PUNTI */
  const conto = (P, re = {}, sco = ['', '']) =>
    J(
      ([P, re, sco]) =>
        scoVoci(P.map(K), sco.map(K), { rb: 0, nap: 0, ...re })
          .map(v => `${v.t} ${v.p.join('-')}`)
          .join(', '),
      [P, re, sco],
    );
  const tutte = s => Array.from({ length: 10 }, (_, i) => s + (i + 1)).join(' ');
  T(
    '20 carte a 20 e 5 denari a 5: nessun punto',
    /Carte 0-0, Denari 0-0, Settebello 0-1/.test(
      await conto(['d1 d2 d3 d4 d5 ' + tutte('c') + ' s1 s2 s3 s4 s5', 'd6 d7 d8 d9 d10 ' + tutte('b') + ' s6 s7 s8 s9 s10']),
    ),
  );
  T(
    'in tre 14, 14 e 12: nessun punto per le carte',
    /Carte 0-0-0/.test(
      await J(() => {
        const M = Array.from({ length: 40 }, (_, c) => c);
        return scoVoci([M.slice(0, 14), M.slice(14, 28), M.slice(28)], [[], [], []], {})
          .map(v => `${v.t} ${v.p.join('-')}`)
          .join(', ');
      }),
    ),
  );
  const pri = L =>
    J(
      L =>
        scoVoci(
          L.map(K),
          L.map(() => []),
          {},
        )
          .find(v => v.t === 'Primiera')
          .v.join(),
      L,
    );
  T('primiera: 7, 7, 6, 6 fa 78', (await pri(['d7 c7 s6 b6', 'd1'])) === '78,0');
  T(
    'asso, asso, 7, 7 e 7, 7, 6, 4 fanno 74 tutti e due: niente',
    (await pri(['d1 c1 s7 b7', 'd7 c7 s6 b4'])) === '74,74' && /Primiera 0-0/.test(await conto(['d1 c1 s7 b7', 'd7 c7 s6 b4'])),
  );
  T(
    'tre 7 senza il quarto seme perdono contro un 7 e tre figure',
    /Primiera 0-1/.test(await conto(['d7 c7 s7', 'b7 d8 c9 s10'])) && (await pri(['d7 c7 s7', 'b7 d8 c9 s10'])) === '0,51',
  );
  T('se manca un seme a tutti la primiera non è di nessuno', /Primiera 0-0/.test(await conto(['d7 c7', 'b7 s7'])));
  T('due scope valgono 2 punti', /Scope 2-1/.test(await conto(['d7 c7', 'b7 s7'], {}, ['d7 c7', 'b7'])));
  T(
    're bello: 1 punto a chi ha il re di denari, solo se si gioca',
    /Re bello 0-1/.test(await conto(['d1', 'd10'], { rb: 1 })) && !/Re bello/.test(await conto(['d1', 'd10'])),
  );
  T('napola: asso, 2, 3, 4 e 6 di denari fanno 4', /Napola 4-0/.test(await conto(['d1 d2 d3 d4 d6', 'd7'], { nap: 1 })));
  T('asso, 2 e 4 non fanno napola', /Napola 0-0/.test(await conto(['d1 d2 d4', 'd3'], { nap: 1 })));
  T(
    'tutti e dieci i denari con la napola: vince la partita',
    await J(() => {
      const f = nap => {
        const R = via(2, { nap, m: 21 });
        R.prese = [K('d1 d2 d3 d4 d5 d6 d7 d8 d9 d10'), K('c1 c2 s7 b7')];
        R.sco = [[], []];
        R.tot = [0, 15];
        scoConta(R);
        scoContati(R);
        return `${R.s} ${R.vince}`;
      };
      return f(1) === 'fine 0' && f(0) === 'gioco null';
    }),
  );
  T(
    'traguardo a 11: 12 a 11 vince il 12; a 11 pari un’altra mano; una mano sola vince chi ha di più',
    (await J(() => {
      const f = (tot, m, prese) => {
        const R = via(2, { m });
        R.prese = prese.map(K);
        R.sco = [[], []];
        R.tot = tot;
        scoConta(R);
        scoContati(R);
        return `${R.tot.join('-')} ${R.s} ${R.vince}`;
      };
      return [f([10, 11], 11, ['d7 c1', 'c2 c3']), f([9, 11], 11, ['d7 c1', 'c2 c3']), f([0, 0], 1, ['d7 c1', 'c2 c3'])].join(
        '; ',
      );
    })) === '12-11 fine 0; 11-11 gioco null; 2-0 fine 0',
  );
  T(
    'il tifo si chiude presto, anche nello scopone, e non si riapre',
    await J(() =>
      ['scopa', 'scopone'].every(g => {
        const R = via(4, { g });
        let quando = null,
          k = 0;
        while (!R.voci && k++ < 200) {
          if (quando == null && !R.tifaOk) quando = 40 - R.mz.length - R.mani.flat().length;
          if (quando != null && R.tifaOk) return false;
          G[g].end(R);
        }
        return quando > 4 && quando < 20;
      }),
    ),
  );
  /* ASSO PIGLIA TUTTO */
  T('senza la regola l’asso prende solo un asso', (await modi('c5 s10', 'b1')) === '' && (await modi('c1 s10', 'b1')) === 'c1');
  T(
    'asso piglia tutto: tutta la tavola, o solo l’asso se c’è già, o niente se è vuota',
    (await modi('c5 s10', 'b1', { as: 1 })) === 'c5 s10' &&
      (await modi('c1 s5 b10', 'd1', { as: 2 })) === 'c1' &&
      (await modi('c1 s1 b10', 'd1', { as: 2 })) === 'c1 | s1' &&
      (await modi('', 'b1', { as: 2 })) === '',
  );
  T(
    'è scopa solo se si è scelto così, e mai con l’ultima carta',
    (await J(() =>
      [
        [1, 'c5 s10'],
        [2, 'c5 s10'],
        [1, 'c1'],
        [2, 'c1'],
        [0, 'c1'],
        [2, 'c5 s10', 1],
      ]
        .map(([as, t, u]) => gioca(via(2, { as }, t, ['b1'], u), 'b1').sco[0].length)
        .join(''),
    )) === '010110',
  );
  T(
    'scientifico: l’ultima carta può essere scopa solo se si è scelto',
    (await J(() =>
      [
        ['scopone', 10, 0],
        ['scopone', 10, 1],
        ['scopone', 9, 1],
      ]
        .map(([g, d, ul]) => gioca(via(4, { g, d, ul }, 'c5', ['b5'], 1), 'b5').sco[0].length)
        .join(''),
    )) === '010',
  );
  T(
    'il telefono dice perché',
    (await J(() =>
      [
        [{}, 'c10 d7 s3', 'b10'],
        [{}, 'c7 s3 b6 d4', 'b10'],
        [{}, 'c4 d4 s9', 'b4'],
        [{}, 'c5 s3 d2', 'b10'],
        [{}, 'c5 s3 d2', 'b10', 1],
        [{ as: 1 }, 'c5 s3', 'b1'],
        [{ as: 1 }, 'c1 s3', 'b1'],
        [{}, 'c5 s3 b9', 'b8'],
        [{}, 'c5', 'b8'],
        [{}, '', 'b8'],
      ]
        .map(([o, t, c, u]) => scoPerche(via(2, o, t, [c], u), K(c)[0]))
        .join('; '),
    )) ===
      'C’è un re in tavola: si prende solo quello; Si può prendere in 2 modi: scegli; Ci sono 2 carte uguali: se ne prende una; Prende tutto: è scopa!; ' +
        'Prende tutto, ma con l’ultima carta non è scopa; Prende tutto, ma con l’asso non è scopa; C’è un asso in tavola: si prende solo quello; Prende cinque e tre; ' +
        'Non prende niente: resta in tavola; La tavola è vuota: resta lì',
  );
  /* IL COMPUTER */
  const pensa = (t, m, o = {}) =>
    J(
      ([t, m, o]) => {
        const R = via(2, o, t, [m]),
          r = scoPensa(R);
        return D([r.c]);
      },
      [t, m, o],
    );
  T('il computer fa scopa', (await pensa('c5 s3', 'b8 d9 c1')) === 'b8');
  T('prende il settebello', (await pensa('d7 c10 s9', 's7 b10 c2')) === 's7');
  T('non lascia un 7 se può evitarlo', (await pensa('c10 s9', 'd7 b8 c8')) !== 'd7');
  /* PARTITE INTERE, con un arbitro a parte: rifà da solo i modi di prendere e i punti */
  const giri = await J(() => {
    const no = {},
      male = t => (no[t] = (no[t] || 0) + 1);
    window.chi = ['x0', 'x1', 'x2', 'x3', 'x4', 'x5'];
    // tutti i sottoinsiemi della tavola, uno per uno
    const arb = (tav, c, as) => {
      const v = (c % 10) + 1,
        L = [];
      for (let b = 1; b < 1 << tav.length; b++) {
        const s = tav.filter((_, i) => (b >> i) & 1);
        if (s.reduce((a, x) => a + (x % 10) + 1, 0) === v) L.push(s);
      }
      const una = L.filter(s => s.length === 1);
      if (una.length) return una;
      if (as && v === 1) return tav.length ? [tav] : [];
      return L;
    };
    const firma = L =>
      L.map(s => [...s].sort((a, b) => a - b).join('.'))
        .sort()
        .join('|');
    let mani = 0,
      max = 0,
      tanti = 0;
    for (let g = 0; g < 900; g++) {
      const sc = g % 5 === 4,
        n = sc ? 4 : [2, 3, 4, 6][g % 5],
        o = {
          g: sc ? 'scopone' : 'scopa',
          m: [1, 11, 16, 21][rnd(4)],
          as: rnd(3),
          nap: rnd(2),
          rb: rnd(2),
          ul: rnd(2),
          d: 9 + rnd(2),
        },
        R = via(n, o);
      let k = 0,
        scope = Array(lati(R)).fill(0),
        prese = Array.from({ length: lati(R) }, () => []),
        ult = null,
        nr = 0;
      const giocate = [];
      while (R.s === 'gioco' && k++ < 9000) {
        const t = [...R.mz, ...R.mani.flat(), ...R.tav, ...R.prese.flat(), ...(R.p === 'presa' ? [R.gi.c] : [])];
        if (t.length !== 40 || new Set(t).size !== 40) male(`carte perse in ${n}`);
        if (nr !== R.nr) {
          nr = R.nr;
          scope = scope.map(() => 0);
          prese = prese.map(() => []);
        }
        max = Math.max(max, R.tav.length);
        scoLato(R);
        if (R.voci) scoFoglio(R, { w: 1000, h: 700, rem: 16 });
        R.po.forEach(i => scoTel(R, i));
        if (R.p === 'tira') {
          for (const c of R.mani[R.t]) {
            const M = scoModi(R, c);
            tanti = Math.max(tanti, M.length);
            if (firma(M) !== firma(arb(R.tav, c, R.re.as))) male('modi di prendere');
            scoPerche(R, c);
          }
          const prima = [...R.tav],
            x = R.t,
            l = n > 3 ? x % 2 : x,
            quante = R.mz.length + R.mani.flat().length;
          // qualche volta gioca a caso, così si vedono tavole strane
          if (rnd(3)) G[R.g].end(R);
          else {
            const c = R.mani[x][rnd(R.mani[x].length)];
            scoGioca(R, c, rnd(scoModi(R, c).length || 1));
          }
          if (R.p === 'presa') {
            const { c, pr } = R.gi;
            if (!arb(prima, c, R.re.as).some(s => firma([s]) === firma([pr]))) male('presa non permessa');
            prese[l].push(c, ...pr);
            ult = l;
            const scopa = pr.length === prima.length && (quante > 1 || (R.x10 && !!o.ul)) && !(o.as === 1 && c % 10 === 0);
            if (scopa) scope[l]++;
            if (scopa !== R.gi.sc) male('scopa sbagliata');
          }
          continue;
        }
        if (R.p === 'resto') prese[ult].push(...R.tav);
        if (R.p === 'conta') {
          mani++;
          const pt = prese.map(() => 0),
            solo = f => {
              const v = prese.map(f),
                m = Math.max(...v);
              if (m > 0 && v.filter(x => x === m).length === 1) pt[v.indexOf(m)]++;
            },
            pv = { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12, 8: 10, 9: 10, 10: 10 };
          solo(P => P.length);
          solo(P => P.filter(c => c < 10).length);
          solo(P => {
            const s = [0, 1, 2, 3].map(q => Math.max(0, ...P.filter(c => Math.floor(c / 10) === q).map(c => pv[(c % 10) + 1])));
            return s.includes(0) ? 0 : s[0] + s[1] + s[2] + s[3];
          });
          prese.forEach((P, i) => {
            if (P.includes(6)) pt[i]++;
            if (o.rb && P.includes(9)) pt[i]++;
            if (o.nap && P.includes(0) && P.includes(1) && P.includes(2)) {
              let q = 3;
              while (P.includes(q) && q < 10) q++;
              pt[i] += q;
            }
            pt[i] += scope[i];
          });
          if (prese.flat().length !== 40) male('a fine mano non sono 40');
          if (pt.join() !== R.punti.join()) male(`punti ${pt.join()} invece di ${R.punti.join()}`);
        }
        G[R.g].end(R);
      }
      if (R.s !== 'fine') male(`non finisce in ${n}`);
      else if (R.tutti < 0 && !(R.tot[R.vince] >= R.serve && R.tot.every((x, i) => i === R.vince || x < R.tot[R.vince])))
        male('ha vinto quello sbagliato');
    }
    S.R = null;
    S.people = [];
    S.view = 'home';
    S.sound = true;
    return { no, mani, max, tanti };
  });
  T(
    `900 partite con le regole a caso, ${giri.mani} mani: l’arbitro è d’accordo`,
    !Object.keys(giri.no).length,
    JSON.stringify(giri.no),
  );
  console.log(`    tavola più piena ${giri.max} carte, una carta ha avuto fino a ${giri.tanti} modi di prendere`);
  if (process.env.SOLO === 'regole') {
    console.log(`scopa: ${ok} giuste, errori ${L.err.length}`);
    return process.exit(L.err.length ? 1 : 0);
  }
  /* TELEFONI */
  const NOMI = ['Ada', 'Bea', 'Ciro', 'Dora', 'Eva'];
  for (const [i, n] of NOMI.entries()) {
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
  const id = await J(N => N.map(n => S.people.find(x => x.name === n).id), NOMI);
  const apre = (g, n, o = {}, tav, H = []) =>
    J(
      ([id, g, n, o, tav, H]) => {
        S.tav = { [g]: { n, ...o } };
        apri(g);
        ACT.avvia();
        S.R.po = id.slice(0, n);
        S.R.primo = n - 1;
        if (S.R.s === 'set') ACT.tavV();
        else G[g].via(S.R);
        const R = S.R;
        if (tav != null) {
          R.tav = K(tav);
          R.sl = Object.fromEntries(R.tav.map((c, i) => [c, i]));
          const M = H.map(K),
            altre = mix(Array.from({ length: 40 }, (_, c) => c).filter(c => ![...R.tav, ...M.flat()].includes(c)));
          R.mani = R.mani.map((m, i) => [...(M[i] || []), ...altre.splice(0, m.length - (M[i]?.length || 0))]);
          R.mz = altre;
          R.nuove = null;
        }
        render();
      },
      [id, g, n, o, tav, H],
    );
  const segreto = () =>
    J(() => {
      const h = document.querySelector('#strato').innerHTML + document.querySelector('#app').innerHTML;
      return [...S.R.mani.flat(), ...S.R.mz].filter(c => h.includes(Mazzo.file(c)));
    });
  await apre('scopa', 4, {}, 'c7 s2 b6 d3 c10 d4', ['b9 d1 s4', 's10 b4 c4']);
  await F[0].waitForSelector('.giocam.pri');
  T('le carte in mano non sono nella pagina della TV', !(await segreto()).length);
  T('la tavola è anche sul telefono', (await F[0].locator('.tavolino .cartina').count()) === 6);
  const carta = (f, c) => f.locator(`.cartam[aria-label="${c}"]`);
  await carta(F[0], 'Cavallo di bastoni').tap();
  await F[0].waitForSelector('.modi');
  T(
    'con due modi di prendere si sceglie, e il pulsante aspetta',
    (await F[0].locator('.modi button').count()) === 0 || (await F[0].locator('.giocam').isDisabled()),
  );
  await att(1500);
  await F[0].screenshot({ path: OUT + 'scopa_modi.png' });
  console.log('   modi:', await F[0].locator('.modi button').evaluateAll(L => L.map(x => x.getAttribute('aria-label'))));
  await F[0].locator('.modi button').first().tap();
  await F[0].screenshot({ path: OUT + 'scopa_scelto.png' });
  await F[0].locator('.giocam').tap();
  T('la presa scelta arriva sulla TV', await fino(() => S.R.p === 'presa' && S.R.gi.k === 0));
  await att(700);
  await p.screenshot({ path: OUT + 'scopa_presa.png' });
  T(
    'la TV non dice quante carte ha preso un lato',
    await J(() => !/\b(\d+) (carte prese|denari)/.test(document.querySelector('#app').textContent)),
  );
  await p.clock.runFor(2500);
  await F[1].waitForSelector('.giocam.pri');
  await carta(F[1], 'Re di spade').tap();
  await F[1].waitForFunction(() => /C’è un re in tavola/.test(document.querySelector('.avvisom').textContent));
  await att(1500);
  await F[1].screenshot({ path: OUT + 'scopa_perche.png' });
  T('spiega perché prende il re', (await F[1].locator('.tavolino .presa').count()) === 1);
  T(
    'telefono piccolo: ci sta tutto',
    await F[1].evaluate(() => document.documentElement.scrollHeight <= innerHeight + 4),
    await F[1].evaluate(() => document.documentElement.scrollHeight),
  );
  await F[1].evaluate(() => manda({ t: 'act', k: schermo.k, a: 'scoG', v: 5 }));
  await att(300);
  T('una carta che non ha in mano non passa', await J(() => S.R.t === 1 && S.R.p === 'tira'));
  // tavola piena e otto modi, sul telefono piccolo
  await apre('scopone', 4, {}, 'c1 s2 b3 d4 c5 s6 b7 d8 c9', ['s1', 's10 d1 d2 d3 c4 s5 b6 c7 s8']);
  await J(() => {
    S.R.t = 1;
    S.R.mosse++;
    render();
  });
  await F[1].waitForSelector('.giocam.pri');
  await att(1500);
  await F[1].screenshot({ path: OUT + 'scopa_piena.png' });
  T(
    'nove carte in mano e nove in tavola, telefono piccolo: ci sta',
    await F[1].evaluate(() => document.documentElement.scrollHeight <= innerHeight + 4),
    await F[1].evaluate(() => document.documentElement.scrollHeight),
  );
  await carta(F[1], 'Re di spade').tap();
  await F[1].waitForSelector('.modi');
  await att(300);
  await F[1].screenshot({ path: OUT + 'scopa_tanti.png' });
  T(
    'tanti modi, telefono piccolo: il pulsante si vede',
    await F[1].evaluate(() => document.querySelector('.giocam').getBoundingClientRect().bottom <= innerHeight + 1),
    await F[1].evaluate(() => document.querySelector('.giocam').getBoundingClientRect().bottom),
  );
  await p.screenshot({ path: OUT + 'scopa_piena_tv.png' });
  // scopa!
  await apre('scopa', 2, {}, 'c5 s3', ['b8 d2 c1']);
  await carta(F[0], 'Fante di bastoni').tap();
  T('avverte che è scopa', await F[0].evaluate(() => /è scopa/.test(document.querySelector('.avvisom').textContent)));
  await F[0].locator('.giocam').tap();
  T('la TV dice «Scopa!»', await fino(() => /Scopa!/.test(document.querySelector('#strato').textContent)));
  await att(900);
  await p.screenshot({ path: OUT + 'scopa_scopa.png' });
  await p.clock.runFor(3200);
  T('la scopa si vede tra i punti', await fino(() => /1 scopa/.test(document.querySelector('.tavvinte').textContent)));
  // una mano intera dai telefoni
  await apre('scopa', 2, { m: 1 });
  let mosse = 0;
  for (let k = 0; k < 160 && (await J(() => S.R.s === 'gioco' && !S.R.voci)); k++) {
    const st = await J(() => [S.R.p, S.R.t, S.R.mosse]);
    if (st[0] !== 'tira') {
      await p.clock.runFor(3000);
      continue;
    }
    const f = F[st[1]];
    await f.waitForSelector('.giocam.pri');
    await att(60);
    await f.evaluate(() => {
      const c = schermo.h[0];
      if (Mano.su !== c) Mano.tocca(c);
    });
    if (await f.locator('.modi button').count()) await f.locator('.modi button').last().click();
    await f.locator('.giocam').click();
    if (await fino(n => S.R.mosse > n, st[2])) mosse++;
    if ((await segreto()).length) note('FALLITO', 'una carta coperta è sulla TV');
  }
  T('una mano dai telefoni: 36 carte giocate', mosse === 36, mosse);
  await att(1200);
  await p.screenshot({ path: OUT + 'scopa_conto.png' });
  await p.clock.runFor(9000);
  T(
    'la mano finisce e qualcuno vince, o si rigioca se è pari',
    await J(() => S.R.s === 'fine' || S.R.p === 'dopo' || S.R.nr > 0),
  );
  /* MISURE */
  for (const [w, h, g, n, tema] of [
    [1366, 768, 'scopa', 3, 'light'],
    [1920, 1080, 'scopone', 4, 'light'],
    [1366, 768, 'scopone', 4, 'dark'],
    [1366, 768, 'scopa', 6, 'dark'],
    [820, 1180, 'scopa', 4, 'dark'],
    [390, 844, 'scopa', 3, 'light'],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await apre(g, Math.min(n, 5) === n ? n : 4, {});
    if (n === 6) await J(() => {});
    for (const fase of ['gioco', 'conto']) {
      await J(
        ([t, f]) => {
          S.tema = t;
          const R = S.R;
          if (f === 'conto') while (!R.voci) G[R.g].end(R);
          else for (let i = 0; i < 9; i++) G[R.g].end(R);
          render();
        },
        [tema, fase],
      );
      await att(500);
      T(
        `${w}×${h} ${g} in ${n}, ${fase}: niente fuori dai lati`,
        await J(() => document.scrollingElement.scrollWidth <= innerWidth + 1),
      );
      if (w > 1000)
        T(
          `${w}×${h} ${g} in ${n}, ${fase}: sta nella pagina`,
          await J(() => document.scrollingElement.scrollHeight <= innerHeight + 2),
        );
      if (fase === 'conto')
        T(
          `${w}×${h} in ${n}: il foglio dei punti sta nel panno`,
          await J(() => {
            const f = document.querySelector('.scofoglio'),
              r = f.getBoundingClientRect(),
              u = [...f.querySelectorAll('.scoriga')].at(-1).getBoundingClientRect();
            return (
              u.bottom <= r.bottom + 1 &&
              [...f.querySelectorAll('.scoriga > div, .scoriga i')].every(x => x.scrollWidth <= x.clientWidth + 1)
            );
          }),
        );
      await p.screenshot({ path: `${OUT}scopa_${w}_${n}_${fase}.png` });
    }
  }
  console.log(`scopa: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
