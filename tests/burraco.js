// Burraco: i giochi validi, le matte, il pozzetto, la chiusura, i punti; 600 partite in 2, 3 e 4 con un arbitro che rifà tutto per conto suo; poi telefoni e misure.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c === true) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', `${n} ${x} ${typeof c === 'string' ? c : ''}`);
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
  // p picche, c cuori, f fiori, q quadri, poi 2…10, J Q K A; * un jolly. La seconda volta è la carta dell'altro mazzo
  await J(() => {
    S.sound = false;
    ['Uno', 'Due', 'Tre', 'Qua'].forEach(n => entra(n, false));
    window.chi = [0, 1, 2, 3].map(i => S.people[i].id);
    window.K = (t, usate = new Set()) =>
      t
        .split(' ')
        .filter(Boolean)
        .map(x => {
          const v = { A: 0, 1: 9, J: 10, Q: 11, K: 12 }[x[1]] ?? +x[1] - 1,
            L = x === '*' ? [52, 53, 106, 107] : [0, 54].map(m => m + 'pcfq'.indexOf(x[0]) * 13 + v),
            y = L.find(q => !usate.has(q));
          usate.add(y);
          return y;
        });
    window.D = L => L.map(c => (Bur.jolly(c) ? '*' : 'pcfq'[Bur.seme(c)] + Bur.SEGNO[Bur.num(c)])).join(' ');
    // una partita a metà: mani, giochi, monte come servono; il resto a caso
    window.via = (n, o = {}) => {
      S.tav = { burraco: { n, m: 1, ga: 0, ...o.s } };
      const R = (S.R = { g: 'burraco', id: ++S.bn, s: 'gioco', po: chi.slice(0, n), cop: n > 3, tifo: {} });
      R.primo = n - 1;
      G.burraco.via(R);
      const us = new Set(),
        mani = (o.mani || []).map(t => t && K(t, us)),
        giu = (o.giu || []).map(M => M.map(t => K(t, us))),
        monte = o.monte == null ? null : K(o.monte, us),
        resto = mix(Array.from({ length: 108 }, (_, c) => c).filter(c => !us.has(c)));
      R.mani = R.mani.map((H, k) => mani[k] || resto.splice(0, o.poche || H.length));
      R.giu = R.giu.map((_, l) => (giu[l] || []).map(L => ({ ...Bur.gioco(L), id: R.ng++ })));
      if (o.poz) {
        // i lati che hanno già preso il pozzetto
        for (const l of o.poz) {
          R.pz[l] = l;
          R.poz.shift();
        }
      }
      R.poz = R.poz.map(P => resto.splice(0, P.length));
      R.monte = monte || [resto.pop()];
      R.mz = o.mz ? resto.splice(0, o.mz) : resto;
      R.turni = o.turni ?? 20;
      R.t = o.t || 0;
      burTurno(R);
      return R;
    };
    // le carte della mano di chi tocca
    window.M = (R, t) => {
      const H = [...R.mani[R.t]];
      return t.split(' ').map(
        x =>
          H.splice(
            H.findIndex(c => D([c]) === x),
            1,
          )[0],
      );
    };
    window.detto = () => $('#toast')?.textContent || '';
  });
  const gioco = t =>
    J(t => {
      const g = Bur.gioco(K(t));
      return g.no || `${D(g.L)}|${g.w == null ? '' : D([g.w])}`;
    }, t);
  /* I GIOCHI */
  for (const [t, e, n] of [
    ['p3 p4 p5', 'p3 p4 p5|', 'tre carte in fila dello stesso seme'],
    ['p3 p4', 'Servono almeno 3 carte', 'due carte non bastano'],
    ['p7 c8 p9', 'Servono carte in fila dello stesso seme, o tutte dello stesso numero', 'in fila ma di semi diversi non va'],
    ['p8 c8 q8 p8', 'p8 p8 c8 q8|', 'stesso numero, anche due dello stesso seme'],
    ['p2 p3 p4', 'p2 p3 p4|', 'il 2 sotto il 3 del suo seme è una carta normale'],
    ['c2 p3 p4', 'c2 p3 p4|c2', 'il 2 di un altro seme è una matta'],
    ['p2 p2 p3 p4', 'p2 p2 p3 p4|p2', 'due 2: uno al suo posto, l’altro matta'],
    ['p2 * p3 p4', '* p2 p3 p4|*', 'il 2 al suo posto e un jolly insieme si può'],
    ['* c2 p3 p4', 'Una matta sola in ogni gioco', 'due matte no'],
    ['p8 p9 p10 *', '* p8 p9 p10|*', 'la matta che non serve sta in fondo'],
    ['p8 p9 p10 * pQ', 'p8 p9 p10 * pQ|*', 'e si sposta nel buco quando arriva la donna'],
    ['p8 p9 p10 * pJ pQ', '* p8 p9 p10 pJ pQ|*', 'arrivato il fante torna in fondo'],
    ['q3 q4 q5 q6 q7 q9 q2', 'q3 q4 q5 q6 q7 q2 q9|q2', 'il 2 in fondo può fare da matta più in alto'],
    ['q3 q4 q5 q6 q7 q9 q2 q8', 'q2 q3 q4 q5 q6 q7 q8 q9|', 'e con la carta vera torna al suo posto, pulito'],
    ['pA p2 p3', 'pA p2 p3|', 'l’asso sotto il 2'],
    ['pQ pK pA', 'pQ pK pA|', 'l’asso sopra il re'],
    ['pK pA p2 p3', 'Non sono in fila', 'l’asso non fa da ponte tra re e 2'],
    ['p5 p6 p6 p7', 'In una scala non ci sono due carte uguali', 'due carte uguali in una scala no'],
    ['p5 p6 * p9', 'Non sono in fila', 'una matta non copre due buchi'],
    ['p2 c2 q2', 'Con le sole matte non si fa un gioco', 'tre 2 non fanno un gioco'],
    ['* * *', 'Con le sole matte non si fa un gioco', 'tre jolly nemmeno'],
    ['pA cA *', 'pA cA *|*', 'due assi e una matta'],
  ]) {
    const r = await gioco(t);
    T(n, r === e, r);
  }
  T(
    'scala completa: tredici carte, e con la matta quattordici',
    await J(() => {
      const t = 'pA p2 p3 p4 p5 p6 p7 p8 p9 p10 pJ pQ pK';
      return Bur.gioco(K(t)).L.length === 13 && Bur.gioco(K(t + ' *')).L.length === 14 && !!Bur.gioco(K(t + ' * *')).no;
    }),
  );
  T(
    'numeri uguali: otto carte e una matta, due no',
    await J(() => {
      const t = 'pK pK cK cK fK fK qK qK';
      return Bur.gioco(K(t + ' *')).L.length === 9 && !!Bur.gioco(K(t + ' * c2')).no;
    }),
  );
  /* CHE BURRACO È */
  for (const [t, a, g] of [
    ['p3 p4 p5 p6 p7 p8', null, null],
    ['p3 p4 p5 p6 p7 p8 p9', 'pulito', 'pulito'],
    ['p2 p3 p4 p5 p6 p7 p8', 'pulito', 'pulito'],
    ['p3 p4 p5 p6 p7 p8 *', 'sporco', 'sporco'],
    ['p3 p4 p5 p6 p7 p8 p9 *', 'sporco', 'semipulito'],
    ['p3 p4 p5 p6 p7 p8 p9 * pJ', 'sporco', 'semipulito'],
    // con l'asso sopra il re le carte in fila dopo la matta diventano 7
    ['pA p2 p3 p4 p5 p6 * p8 p9 p10 pJ pQ pK', 'sporco', 'semipulito'],
    ['pA p2 p3 p4 p5 p6 p7 * p9 p10 pJ pQ', 'sporco', 'semipulito'],
    ['pA p2 p3 p4 p5 * p7 p8 p9 p10 pJ pQ', 'sporco', 'sporco'],
    ['p3 p4 p5 p6 * p8 p9 p10', 'sporco', 'sporco'],
    ['pK pK cK cK fK fK qK', 'pulito', 'pulito'],
    ['pK pK cK cK fK fK qK *', 'sporco', 'semipulito'],
    ['pK pK cK cK fK fK qK qK', 'pulito', 'super'],
    ['p2 p3 p4 p5 p6 p7 p8 p9 p10 pJ pQ pK pA', 'pulito', 'reale'],
    ['p3 p4 p5 p6 p7 p8 p9 p10 pJ pQ pK pA', 'pulito', 'pulito'],
  ]) {
    const r = await J(t => {
      const g = Bur.gioco(K(t));
      return [Bur.tipo(g, 0), Bur.tipo(g, 1)];
    }, t);
    T(`${t}: ${a || 'non è ancora un burraco'}, in gara ${g || 'no'}`, r[0] === a && r[1] === g, JSON.stringify(r));
  }
  T(
    'quanto valgono le carte e i premi',
    (await J(() => [...K('* p2 pA pK pQ pJ p10 p9 p8 p7 p6 p5 p4 p3').map(Bur.punti), ...Object.values(Bur.PREMI)].join())) ===
      '30,20,15,10,10,10,10,10,10,5,5,5,5,5,100,150,200,250,300',
  );
  /* LA SMAZZATA */
  T(
    'undici carte a testa, due pozzetti, una carta scoperta; in 3 un pozzetto da 18',
    await J(() =>
      [2, 3, 4].every(n => {
        const R = via(n, {});
        G.burraco.via(R);
        const tutte = [...R.mz, ...R.monte, ...R.poz.flat(), ...R.mani.flat()];
        return (
          R.mani.every(H => H.length === 11) &&
          R.poz.map(P => P.length).join() === (n === 3 ? '18,11' : '11,11') &&
          R.monte.length === 1 &&
          R.mz.length === { 2: 63, 3: 45, 4: 41 }[n] &&
          new Set(tutte).size === 108
        );
      }),
    ),
  );
  T(
    'prima si pesca, poi si cala e si scarta',
    await J(() => {
      const R = via(2, { mani: ['p3 p4 p5 cK c9'] });
      burGiu(R, M(R, 'p3 p4 p5'));
      burScarta(R, M(R, 'cK')[0]);
      const no = R.mani[0].length === 5 && R.t === 0;
      burPesca(R, 't');
      burPesca(R, 't');
      const una = R.mani[0].length === 6;
      burGiu(R, M(R, 'p3 p4 p5'));
      burScarta(R, M(R, 'cK')[0]);
      return no && una && R.t === 1 && D(R.monte.slice(-1)) === 'cK' && D(R.giu[0][0].L) === 'p3 p4 p5' && R.mani[0].length === 2;
    }),
  );
  T(
    'il monte si prende tutto',
    await J(() => {
      const R = via(2, { mani: ['p3 p4 c9'], monte: 'q5 qK f7 f8' });
      burPesca(R, 'm');
      return R.mani[0].length === 7 && !R.monte.length;
    }),
  );
  T(
    'monte di una carta sola: non si riscarta quella, ma una uguale sì',
    await J(() => {
      const R = via(2, { mani: ['p3 p4 c9'], monte: 'q5' });
      burPesca(R, 'm');
      burScarta(R, M(R, 'q5')[0]);
      const no = R.t === 0 && R.mani[0].length === 4;
      const Q = via(2, { mani: ['p3 p4 q5'], monte: 'q5' }),
        presa = Q.monte[0];
      burPesca(Q, 'm');
      burScarta(Q, presa);
      return no && Q.t === 1 && Q.monte[0] !== presa && D(Q.monte) === 'q5' && Q.mani[0].includes(presa);
    }),
  );
  T(
    'monte di più carte: se ne può riscartare una',
    await J(() => {
      const R = via(2, { mani: ['p3 p4 c9'], monte: 'q5 qK' });
      burPesca(R, 'm');
      burScarta(R, M(R, 'q5')[0]);
      return R.t === 1;
    }),
  );
  T(
    'un secondo gioco dello stesso numero non si può, una seconda scala dello stesso seme sì',
    await J(() => {
      const R = via(2, { mani: ['p8 c8 q8 p4 p5 p6 cK fQ'], giu: [['p8 f8 q8', 'p3 p4 p5']] });
      burPesca(R, 't');
      burGiu(R, M(R, 'p8 c8 q8'));
      const no = R.giu[0].length === 2;
      burGiu(R, M(R, 'p4 p5 p6'));
      return no && R.giu[0].length === 3;
    }),
  );
  T(
    'si aggiunge ai giochi del compagno, non a quelli degli altri',
    await J(() => {
      const R = via(4, { mani: ['p6 q9 cK'], giu: [['p3 p4 p5'], ['q6 q7 q8']] });
      burPesca(R, 't');
      ACT.burA(`${R.giu[1][0].id}|${M(R, 'q9')}`);
      const no = R.giu[1][0].L.length === 3;
      ACT.burA(`${R.giu[0][0].id}|${M(R, 'p6')}`);
      return no && R.giu[0][0].L.length === 4;
    }),
  );
  T(
    'una matta sola per gioco, anche aggiungendo',
    await J(() => {
      const R = via(2, { mani: ['* q9 cK c4'], giu: [['p8 f8 c2']] });
      burPesca(R, 't');
      burGiu(R, M(R, '*'), 0);
      return R.giu[0][0].L.length === 3;
    }),
  );
  T(
    'indietro: le carte calate tornano in mano, anche quelle aggiunte',
    await J(() => {
      const R = via(2, { mani: ['p6 c8 q8 f8 cK c4'], giu: [['p3 p4 p5']] });
      burPesca(R, 't');
      const prima = [...R.mani[0]].sort().join();
      burGiu(R, M(R, 'p6'), 0);
      burGiu(R, M(R, 'c8 q8 f8'));
      const giu = R.giu[0].length === 2;
      burIndietro(R);
      return giu && R.giu[0].length === 1 && D(R.giu[0][0].L) === 'p3 p4 p5' && [...R.mani[0]].sort().join() === prima;
    }),
  );
  /* IL POZZETTO */
  T(
    'finite le carte senza scartare: pozzetto subito, e il turno continua',
    await J(() => {
      const R = via(2, { mani: ['p3 p4'], monte: 'p5' });
      burPesca(R, 'm');
      burGiu(R, M(R, 'p3 p4 p5'));
      const q = R.mani[0].length === 11 && R.t === 0 && R.pe === 1 && R.pz[0] === 0 && R.poz.length === 1;
      burIndietro(R);
      return q && R.mani[0].length === 11 && R.giu[0].length === 1;
    }),
  );
  T(
    'finite scartando: il pozzetto si usa dal turno dopo, e si può scartare una matta',
    await J(() => {
      const R = via(2, { mani: ['p3 p4 *'], monte: 'p5' });
      burPesca(R, 'm');
      burGiu(R, M(R, 'p3 p4 p5'));
      burScarta(R, M(R, '*')[0]);
      return R.t === 1 && R.mani[0].length === 11 && R.pz[0] === 0 && R.s === 'gioco' && R.p === 'tira';
    }),
  );
  T(
    'a coppie, chi l’ha preso scartando lo guarda quando ha scartato il compagno',
    await J(() => {
      const R = via(4, { mani: ['p3 p4 cK'], monte: 'p5' });
      burPesca(R, 'm');
      burGiu(R, M(R, 'p3 p4 p5'));
      burScarta(R, M(R, 'cK')[0]);
      const cop = () => burTel(R, chi[0]).v === 'attesa' && !JSON.stringify(burTel(R, chi[0])).includes('"h"');
      const a = cop();
      burForza(R);
      const b = cop();
      burForza(R);
      return a && b && burTel(R, chi[0]).h?.length === 11 && R.t === 3;
    }),
  );
  T(
    'il lato che l’ha già preso non ne prende un altro: con zero carte non si resta',
    await J(() => {
      const R = via(4, { mani: ['p3 p4 cK'], monte: 'p5', poz: [0] });
      burPesca(R, 'm');
      burGiu(R, M(R, 'p3 p4 p5'));
      return R.mani[0].length === 4 && !R.giu[0].length;
    }),
  );
  T(
    'in 3 il primo prende 18 carte e gioca da solo, gli altri si uniscono con i loro giochi',
    await J(() => {
      const R = via(3, { t: 1, mani: [null, 'p3 p4'], giu: [['c3 c4 c5'], [], ['c8 q8 f8']], monte: 'p5' });
      burPesca(R, 'm');
      burGiu(R, M(R, 'p3 p4 p5'));
      return (
        R.solo === 1 &&
        R.mani[1].length === 18 &&
        R.poz[0].length === 11 &&
        R.li.join() === '0,1,0' &&
        R.giu.map(G => G.length).join() === '2,1,0' &&
        burCompagno(R, 0) === 2 &&
        burCompagno(R, 1) < 0
      );
    }),
  );
  /* CHIUDERE */
  const B = 'p3 p4 p5 p6 p7 p8 p9';
  const chiudi = (o, mosse) =>
    J(
      ([o, mosse]) => {
        const R = via(o.n || 2, o);
        burPesca(R, o.da || 't');
        if (o.da !== 'm') R.mani[0] = R.mani[0].slice(0, -1); // la carta pescata a caso non serve
        for (const [a, t, i] of mosse) a === 's' ? burScarta(R, M(R, t)[0]) : burGiu(R, M(R, t), i ?? null);
        return `${R.p} ${R.chiude ?? '-'} ${R.mani[0].length}`;
      },
      [o, mosse],
    );
  T(
    'pozzetto, burraco e uno scarto: si chiude',
    (await chiudi({ mani: ['cK'], giu: [[B]], poz: [0] }, [['s', 'cK']])) === 'conta 0 0',
  );
  T(
    'scartando una matta no',
    (
      await chiudi({ mani: ['* p10 pJ cK'], giu: [[B]], poz: [0] }, [
        ['c', 'p10 pJ', 0],
        ['c', 'cK', 0],
        ['s', 'cK'],
        ['s', '*'],
      ])
    ).startsWith('tira - 1'),
  );
  T(
    'calare e restare con una matta sola non si può',
    (await chiudi({ mani: ['* p10 pJ'], giu: [[B]], poz: [0] }, [['c', 'p10 pJ', 0]])) === 'tira - 3',
  );
  T(
    'senza burraco bisogna tenere due carte',
    (await chiudi({ mani: ['c3 c4 c5 cK'], giu: [['p3 p4 p5']], poz: [0] }, [['c', 'c3 c4 c5']])) === 'tira - 4',
  );
  T(
    'con due carte sì, e ne resta una',
    (await chiudi({ mani: ['c3 c4 c5 cK fQ'], giu: [['p3 p4 p5']], poz: [0] }, [
      ['c', 'c3 c4 c5'],
      ['s', 'cK'],
    ])) === 'tira - 1',
  );
  T(
    'il burraco fatto in quel momento basta',
    (await chiudi({ mani: ['p9 cK'], giu: [['p3 p4 p5 p6 p7 p8']], poz: [0] }, [
      ['c', 'p9', 0],
      ['s', 'cK'],
    ])) === 'conta 0 0',
  );
  T(
    'senza pozzetto lo scarto dell’ultima carta non chiude',
    (await chiudi({ mani: ['cK'], giu: [[B]] }, [['s', 'cK']])) === 'tira - 11',
  );
  T(
    'non si chiude prima che abbiano giocato tutti',
    (await chiudi({ mani: ['p10 cK'], giu: [[B]], poz: [0], turni: 0 }, [['c', 'p10', 0]])) === 'tira - 2',
  );
  T(
    'non si chiude con la carta appena presa dal monte',
    (await chiudi({ mani: ['p10'], giu: [[B]], poz: [0], da: 'm', monte: 'cK' }, [['c', 'p10', 0]])) === 'tira - 2',
  );
  T(
    'il tallone finisce a due carte: chi ha pescato completa il turno, e nessuno prende il premio',
    await J(() => {
      const R = via(2, { mz: 3, mani: ['p3 p4 p5 cK cJ'] });
      burPesca(R, 't');
      const ultimo = R.ultimo === 1 && R.mz.length === 2;
      burGiu(R, M(R, 'p3 p4 p5'));
      burScarta(R, M(R, 'cK')[0]);
      return ultimo && R.p === 'conta' && R.perche === 'tallone' && R.voci.find(x => x.t === 'Chiusura').v.join() === '0,0';
    }),
  );
  T(
    'quattro scambi di fila con il monte da una carta: la smazzata finisce',
    await J(() => {
      const R = via(2, { mani: ['p3 c6 q9', 'f4 q7 cJ'], monte: 'pK' });
      for (let i = 0; i < 4; i++) {
        if (R.p !== 'tira') return `finita dopo ${i}`;
        burPesca(R, 'm');
        burScarta(R, R.mani[R.t][0]);
      }
      return R.p === 'conta' && R.perche === 'stallo';
    }),
  );
  /* IL CONTO */
  T(
    'il conto, fatto a mano',
    await J(() => {
      // 200 + (5×5 + 10×2) + 100 = 345; gli altri 15 + 30 + 20, meno 30 + 10, meno 100
      const R = via(2, { mani: ['cK', '* qK'], giu: [['p3 p4 p5 p6 p7 p8 p9'], ['qA * q2']], poz: [0] });
      burPesca(R, 't');
      R.mani[0].pop();
      burScarta(R, M(R, 'cK')[0]);
      return R.pv.join() === '345,-75' ? true : R.pv.join() + ' ' + JSON.stringify(R.voci);
    }),
  );
  T(
    'in 3 la coppia si divide il punteggio, chi è solo lo tiene tutto',
    await J(() => {
      const R = via(3, { mani: ['cK', 'q5', 'c5'], giu: [['p3 p4 p5 p6 p7 p8 p9'], ['c9 cJ c10'], ['qK qQ qJ']] });
      R.solo = 0;
      R.li = [0, 1, 1];
      R.giu = [R.giu[0], [...R.giu[1], ...R.giu[2]], []];
      R.pz = [0, null, null];
      R.poz = [R.poz[1]];
      burPesca(R, 't');
      R.mani[0].pop();
      burScarta(R, M(R, 'cK')[0]);
      // 60 di carte, meno 10 in mano, meno 100: −50, quindi −25 a testa
      return R.punti.join() === '345,-25,-25' ? true : R.punti.join();
    }),
  );
  T(
    'a pari punti si gioca un’altra smazzata, a coppie e in due',
    await J(() => {
      const R = via(2, {});
      Object.assign(R, { p: 'conta', punti: [100, 100], pv: [100, 100], voci: [] });
      burContati(R);
      return R.p === 'dopo' && R.s === 'gioco';
    }),
  );
  T(
    'in 3 vincono in due se hanno giocato insieme',
    await J(() => {
      const R = via(3, {});
      Object.assign(R, { p: 'conta', punti: [100, 200, 200], pv: [100, 400], voci: [], solo: 0 });
      burContati(R);
      return R.s === 'fine' && [R.vince].flat().join() === '1,2';
    }),
  );
  T(
    'tempo scaduto: il computer pesca e scarta, non cala niente',
    await J(() => {
      const R = via(2, { mani: ['p3 p4 p5 p6 cK'] });
      burForza(R);
      return R.t === 1 && !R.giu[0].length && R.mani[0].length === 5;
    }),
  );
  T(
    'il tempo segue le carte in mano',
    (await J(() =>
      ['p3 cK', 'p3 p5 c8 cK q4 f7', null]
        .map(m => {
          P(chi[0]).f = 0;
          return burTocca(via(2, { mani: [m] })) && S.R.len;
        })
        .join(),
    )) === '40,60,80',
  );
  /* PARTITE INTERE con un arbitro a parte: per ogni gioco prova tutte le file possibili, casella per casella */
  const giri = await J(() => {
    const no = {},
      male = t => (no[t] = (no[t] || 0) + 1),
      seme = c => (c % 54 > 51 ? 9 : Math.floor((c % 54) / 13)),
      num = c => (c % 54 > 51 ? 99 : ((c % 54) % 13) + 1),
      mat = c => num(c) === 99 || num(c) === 2;
    // risponde null, oppure quante matte servono come minimo
    const arb = L => {
      let m = null;
      const meno = x => (m = m == null ? x : Math.min(m, x)),
        n = L.length;
      if (n < 3) return null;
      for (let r = 1; r < 14; r++) {
        const v = L.filter(c => num(c) === r && r !== 2).length;
        if (v > 1 && n - v <= 1 && L.filter(c => num(c) !== r).every(mat)) meno(n - v);
      }
      for (let s = 0; s < 4; s++)
        for (let da = 1; da + n - 1 <= 14 || da + n - 1 === 14; da++) {
          const q = [...L];
          let w = 0;
          for (let x = da; x < da + n; x++) {
            const i = q.findIndex(c => seme(c) === s && num(c) === (x === 14 ? 1 : x));
            if (i < 0) w++;
            else q.splice(i, 1);
          }
          if (w === q.length && w < 2 && q.every(mat) && L.some(c => !mat(c))) meno(w);
        }
      return m;
    };
    const val = c => (num(c) === 99 ? 30 : num(c) === 2 ? 20 : num(c) === 1 ? 15 : num(c) > 7 ? 10 : 5);
    let mosse = 0,
      mano = 0,
      giochi = 0,
      monte = 0;
    const come = {};
    // giochi presi a caso: l'arbitro e il sito devono dire la stessa cosa
    for (let i = 0; i < 60000; i++) {
      const s = rnd(4),
        L = new Set(),
        q = 3 + rnd(6),
        da = rnd(12);
      while (L.size < q) {
        const x = rnd(10);
        L.add(x ? (x < 9 ? rnd(2) * 54 + s * 13 + ((da + rnd(q + 1)) % 13) : [52, 53, 106, 107][rnd(4)]) : rnd(108));
      }
      const C = mix([...L]),
        g = Bur.gioco(C),
        a = arb(C);
      if (!!g.no !== (a == null)) male(`gioco ${D(C)}: ${g.no || 'va bene'}`);
      else if (!g.no && a !== (g.w == null ? 0 : 1)) male(`matte ${D(C)}`);
      else if (!g.no && [...g.L].sort().join() !== [...C].sort().join()) male('carte cambiate');
    }
    window.chi = ['x0', 'x1', 'x2', 'x3'];
    for (let z = 0; z < 600; z++) {
      const n = 2 + (z % 3),
        R = via(n, { s: { m: [1, 2, 1005][rnd(3)], ga: rnd(2) } });
      R.primo = null;
      G.burraco.via(R);
      let k = 0;
      while (R.s === 'gioco' && k++ < 20000) {
        const t = [...R.mz, ...R.monte, ...R.poz.flat(), ...R.mani.flat(), ...R.giu.flat().flatMap(g => g.L)];
        if (t.length !== 108 || new Set(t).size !== 108) male('carte perse');
        mano = Math.max(mano, ...R.mani.map(H => H.length));
        giochi = Math.max(giochi, ...R.giu.map(G => G.length));
        monte = Math.max(monte, R.monte.length);
        if (k % 9 === 0) {
          burLatoTv(R);
          burScena(R, { w: 1000, h: 700, rem: 16 });
          R.po.forEach(i => burTel(R, i));
        }
        if (R.p === 'tira') {
          mosse++;
          const l = R.li[R.t],
            ora = R.t,
            H = [...R.mani[ora]],
            era = JSON.stringify(R.giu.filter((_, x) => x !== l).flat());
          // ogni tanto una mossa a caso: se non è permessa non deve cambiare niente
          if (R.pe && !rnd(4)) {
            const C = mix(H).slice(0, 1 + rnd(4)),
              i = rnd(3) ? null : rnd(R.giu[l].length || 1);
            burGiu(R, C, i);
          } else if (R.pe && !rnd(12)) burIndietro(R);
          else G.burraco.end(R);
          if (R.p === 'tira' && R.solo == null && JSON.stringify(R.giu.filter((_, x) => x !== l).flat()) !== era)
            male('toccati i giochi degli altri');
          for (const Q of R.giu) {
            for (const g of Q) {
              const a = arb(g.L);
              if (a == null || a !== (g.w == null ? 0 : 1)) male('sul tavolo un gioco non valido');
            }
            const c = Q.filter(g => g.k === 'c').map(g => g.n);
            if (n !== 3 && new Set(c).size !== c.length) male('due giochi dello stesso numero');
          }
          if (R.p === 'tira' && R.mani.some((H, x) => !H.length && x !== R.t)) male('qualcuno senza carte');
          if (!R.pe && R.p === 'tira' && R.mz.length <= 2 && !R.ultimo) male('tallone oltre la fine');
          continue;
        }
        if (R.p === 'conta') {
          come[R.perche] = (come[R.perche] || 0) + 1;
          const lati = [...new Set(R.li)].map(l => {
            let v = 0;
            for (const g of R.giu[l]) {
              v += g.L.reduce((a, c) => a + val(c), 0);
              if (g.L.length < 7) continue;
              const w = arb(g.L),
                tutti = g.L.every(c => num(c) === num(g.L[0]));
              if (!R.gara) v += w ? 100 : 200;
              else if (!w) v += tutti ? (g.L.length > 7 ? 250 : 200) : g.L.length === 13 ? 300 : 200;
              else {
                const i = g.L.indexOf(g.w);
                v += i > 6 || g.L.length - i > 7 ? 150 : 100;
              }
            }
            const suoi = R.po.map((_, x) => x).filter(x => R.li[x] === l);
            for (const x of suoi) v -= R.mani[x].reduce((a, c) => a + val(c), 0);
            if (suoi.includes(R.chiude)) {
              v += 100;
              if (!R.giu[l].some(g => g.L.length > 6) || R.pz[l] == null || mat(R.monte.at(-1)) || R.mani[R.chiude].length)
                male('chiusura non permessa');
            }
            if (R.pz[l] == null) v -= 100;
            return [suoi, v];
          });
          const pt = R.cop
            ? lati.map(x => x[1])
            : R.po.map((_, x) => {
                const [s, v] = lati.find(q => q[0].includes(x));
                return s.length > 1 ? Math.ceil(v / 10) * 5 : v;
              });
          if (pt.join() !== R.punti.join()) male(`punti ${pt.join()} invece di ${R.punti.join()}`);
          burFoglio(R, { w: 1000, h: 700, rem: 16 });
        }
        G.burraco.end(R);
      }
      if (R.s !== 'fine') male(`non finisce in ${n}`);
      else {
        const m = Math.max(...R.tot);
        if (![R.vince].flat().every(l => R.tot[l] === m)) male('ha vinto quello sbagliato');
      }
    }
    S.R = null;
    S.people = [];
    S.view = 'home';
    return { no, mosse, mano, giochi, monte, come };
  });
  T(
    '60000 giochi a caso e 600 partite: l’arbitro è d’accordo',
    !Object.keys(giri.no).length,
    JSON.stringify(giri.no).slice(0, 600),
  );
  console.log(
    `    ${giri.mosse} mosse, fino a ${giri.mano} carte in mano, ${giri.giochi} giochi per lato, ${giri.monte} carte nel monte, ${JSON.stringify(giri.come)}`,
  );
  if (process.env.SOLO === 'regole') {
    console.log(`burraco: ${ok} giuste, errori ${L.err.length}`);
    return process.exit(L.err.length ? 1 : 0);
  }
  /* TELEFONI */
  const NOMI = ['Ada', 'Bea', 'Ciro', 'Dora', 'Eva'];
  for (const [i, n] of NOMI.entries()) {
    if (n === 'Dora') continue; // Dora non ha il telefono
    const f = await L.phone(b, cod, n, { bot: false, vp: i % 2 ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F[i] = f;
    await att(400);
  }
  await J(() => {
    entra('Dora', false);
    window.chi = ['Ada', 'Bea', 'Ciro', 'Dora'].map(n => S.people.find(p => p.name === n).id);
    S.view = 'game';
  });
  const testo = f => f.evaluate(() => document.querySelector('#m').textContent);
  const scegli = (f, L) =>
    f.evaluate(L => {
      for (const t of L) {
        const c = schermo.h.find(
          c => !Mano.molte.has(c) && (Bur.jolly(c) ? '*' : 'pcfq'[Bur.seme(c)] + Bur.SEGNO[Bur.num(c)]) === t,
        );
        Mano.tocca(c);
      }
    }, L);
  await J(() => {
    via(4, { mani: ['p6 c8 q8 f8 cK c4'], giu: [['p3 p4 p5']], monte: 'q5 qK', turni: 5 });
    render();
  });
  await F[0].waitForSelector('.burmon');
  T(
    'il monte si vede tutto sul telefono, con i pulsanti per pescare',
    (await F[0].$$('.burmon .cartina')).length === 2 && /PescaPrendi il monte/.test(await testo(F[0])),
  );
  await F[0].click('.tastim .pri');
  await F[0].waitForFunction(() => schermo.pe && document.querySelector('.fresca'));
  await scegli(F[0], ['c8', 'q8']);
  T('con due carte non si può né calare né scartare', (await F[0].$$('.tastim .btn:not(:disabled)')).length === 0);
  await scegli(F[0], ['f8']);
  await F[0].waitForSelector('.tastim .pri:not(:disabled)');
  await F[0].click('.tastim .pri');
  T('si cala dal telefono', await fino(() => S.R.giu[0].length === 2));
  await F[0].waitForFunction(() => schermo.giu.length === 2 && !Mano.molte.size);
  await scegli(F[0], ['p6']);
  await F[0].waitForSelector('button.vabene');
  T('una carta che ci va accende il suo gioco', (await F[0].$$('button.vabene')).length === 1);
  await F[0].click('button.vabene');
  T('e un tocco la aggiunge', await fino(() => S.R.giu[0][0].L.length === 4));
  await F[0].waitForFunction(() => /Indietro/.test(document.querySelector('.tastim').textContent) && schermo.h.length === 3);
  await F[0].click('.tastim .btn');
  T('si torna indietro', await fino(() => S.R.mani[0].length === 7 && S.R.giu[0].length === 1));
  await F[0].waitForFunction(() => schermo.h.length === 7);
  T('chi non è di turno non ha pulsanti', (await F[1].$$('.tastim .btn')).length === 0);
  T(
    'da un altro telefono non si può giocare',
    await F[2]
      .evaluate(() => manda({ t: 'act', k: schermo.k, a: 'burS', v: String(schermo.h[0]) }))
      .then(() => att(500))
      .then(() => J(() => S.R.t === 0 && S.R.mani[2].length === 11)),
  );
  T(
    'e nemmeno con carte che non si hanno',
    await F[0]
      .evaluate(() => manda({ t: 'act', k: schermo.k, a: 'burC', v: '1,2,3' }))
      .then(() => att(500))
      .then(() => J(() => S.R.giu[0].length === 1 && S.R.mani[0].length === 7)),
  );
  await scegli(F[0], ['cK']);
  await F[0].click('.tastim .btn:nth-child(1)');
  T('si scarta', await fino(() => S.R.t === 1 && D(S.R.monte.slice(-1)) === 'cK'));
  // l'ordine
  const ordine = () =>
    F[2].evaluate(() =>
      [...document.querySelectorAll('.cartam')]
        .sort((a, b) => a.style.zIndex - b.style.zIndex)
        .map(e => e.getAttribute('aria-label'))
        .join(),
    );
  const prima = await ordine();
  await F[2].click('.occhio');
  T('la mano si mette in ordine per numero', (await ordine()) !== prima);
  await F[2].click('.occhio[aria-label="Copri le carte"]');
  T('si coprono le carte', !!(await F[2].$('.ventaglio.coperte')));
  await F[2].click('.giocam');
  T('chi guarda fa il tifo', /tifo/.test(await testo(F[4])));
  await J(() => {
    S.R.t = 3;
    burTurno(S.R);
    render();
  });
  T(
    'chi non ha il telefono usa quello di un altro',
    await fino(() => !!manoPresta(S.R)).then(async () => {
      for (const f of F.filter(Boolean)) if (/Sono Dora/.test(await testo(f))) return true;
      await att(600);
      for (const f of F.filter(Boolean)) if (/Sono Dora/.test(await testo(f))) return true;
      return false;
    }),
  );
  /* MISURE: mani enormi, monte lunghissimo, tanti giochi */
  const PIENO = {
    mani: ['p5 p7 pJ pK c3 c5 c7 c9 cJ cK p10 f3 f5 f7 f9 fJ fK pQ q5 q7 q9 qJ qK * * p2 c2'],
    giu: [
      [
        'p3 p4 p5 p6 p7 p8 p9',
        'c4 c5 c6 c7 c8 c9 c10 cJ cQ cK cA',
        'f10 q10 p10',
        'fQ qQ pQ',
        'qA fA pA',
        'f8 c8 p8',
        'f6 q6 c6',
        'f4 q4 p4',
      ],
      ['q3 q4 q5 q6 q7 q8 *', 'pJ fJ qJ', 'pK fK qK', 'f9 q9 *', 'f3 c3 q3'],
    ],
    monte: 'q10 c10 f10 f8 f6 f4 fQ qQ cQ pA',
    poche: 3,
    poz: [0, 1],
  };
  for (const n of [4, 2, 3]) {
    await J(([n, o]) => (via(n, { ...o, giu: n === 3 ? [...o.giu, []] : o.giu }), stop(), render()), [n, PIENO]);
    await att(500);
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
      [1024, 768],
      [1180, 820],
      [820, 1180],
      [844, 390],
      [390, 844],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      await att(450);
      const r = await J(() => {
        const q = $('#strato').getBoundingClientRect(),
          B = e => e.getBoundingClientRect(),
          fuori = [...document.querySelectorAll('#strato .cr, #strato .chi, #strato .burnota span')].filter(e => {
            const r = B(e);
            return r.left < q.left - 1 || r.right > q.right + 1 || r.top < q.top - 1 || r.bottom > q.bottom + 1;
          }).length,
          // le scritte non si coprono tra loro, e ogni carta scoperta mostra l'angolo
          T = [...document.querySelectorAll('#strato .chi, #strato .burnota span')].map(B);
        let sopra = 0;
        T.forEach((a, i) =>
          T.slice(i + 1).forEach(b => {
            if (
              Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
            )
              sopra++;
          }),
        );
        // e i nomi non coprono le carte scoperte
        const C = [...document.querySelectorAll('#strato .cr')].filter(e => !e.querySelector('.giu')).map(B);
        document.querySelectorAll('#strato .bursed .chi').forEach(e => {
          const a = B(e);
          if (
            C.some(
              b =>
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2,
            )
          )
            sopra++;
        });
        const min = Math.min(
          ...[...document.querySelectorAll('#strato .cr')]
            .filter(e => !e.querySelector('.giu'))
            .map(e => Math.min(B(e).width, B(e).height)),
        );
        return { fuori, sopra, min: Math.round(min), larga: document.documentElement.scrollWidth <= innerWidth };
      });
      T(
        `TV ${w}×${h} in ${n}, tavolo pieno: niente fuori e niente coperto`,
        !r.fuori && !r.sopra && r.larga && r.min > (Math.min(w, h) < 500 ? 13 : 24),
        JSON.stringify(r),
      );
      await p.screenshot({ path: `${OUT}burraco-pieno-${n}-${w}.png` });
    }
  }
  await J(o => (via(4, o), stop(), render()), PIENO);
  for (const [w, h] of [
    [390, 844],
    [320, 568],
    [375, 667],
    [768, 1024],
  ])
    for (const pe of [0, 1]) {
      await J(pe => (pe !== S.R.pe && (pe ? burPesca(S.R, 't') : ((S.R.pe = 0), S.R.mani[0].pop(), S.R.mosse++)), render()), pe);
      await F[0].setViewportSize({ width: w, height: h });
      await F[0].waitForFunction(pe => schermo.v === 'burraco' && !!schermo.pe === !!pe, pe);
      await att(450);
      const r = await F[0].evaluate(() => {
        const B = e => e.getBoundingClientRect(),
          v = B(document.querySelector('.ventaglio')),
          t = B(document.querySelector('.tastim')),
          C = [...document.querySelectorAll('.cartam')].map(B);
        return {
          giu: Math.round(t.bottom) <= innerHeight,
          stacca: Math.min(...C.map(c => c.top)) >= B(document.querySelector('.burtav')).bottom - 2,
          sotto: Math.max(...C.map(c => c.bottom)) <= B(document.querySelector('.burfrase')).top + 2,
          largo: C.every(c => c.left >= -1 && c.right <= innerWidth + 1),
          v: Math.round(v.height),
          c: Math.round(C[0].width),
          scorre: document.documentElement.scrollHeight - innerHeight,
          pezzi: [...document.querySelectorAll('#m > *')]
            .map(e => `${e.className.split(' ')[0]} ${Math.round(B(e).height)}`)
            .join(),
          da: Math.round(B(document.querySelector('.testam')).top),
          fine: innerHeight - Math.round(t.bottom),
        };
      });
      T(
        `telefono ${w}×${h}, 28 carte ${pe ? 'da calare' : 'e il monte'}: ci sta tutto`,
        r.giu && r.stacca && r.sotto && r.largo && r.scorre <= 0,
        JSON.stringify(r),
      );
      await F[0].screenshot({ path: `${OUT}burraco-tel-${w}-${pe}.png` });
    }
  console.log(`burraco: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
