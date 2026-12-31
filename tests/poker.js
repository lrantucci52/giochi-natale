// Poker: punti, giri di puntate, all in e piatti a parte, varianti, partite intere con le fiches che tornano, poi telefoni veri, segreti e misure.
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
    // dieci persone vere: il computer gioca da solo solo per chi manca
    for (let i = 0; i < 10; i++) entra('Prova ' + i, false);
    // le carte si scrivono come si leggono: 'Ap 10c' (p picche, c cuori, f fiori, q quadri)
    window.carte = t =>
      t
        .split(' ')
        .filter(Boolean)
        .map(x => 'pcfq'.indexOf(x.at(-1)) * 13 + ({ A: 1, J: 11, Q: 12, K: 13 }[x.slice(0, -1)] || +x.slice(0, -1)) - 1);
    // una mano pronta: fi le fiches di ognuno, btn il mazziere, mani e bo le carte
    window.via = ({ fi, btn = 0, mani, bo, re = {}, giro = -1 }) => {
      S.sound = false;
      const n = fi.length,
        R = (S.R = {
          g: 'poker',
          id: ++S.bn,
          s: 'gioco',
          po: S.people.slice(0, n).map(x => x.id),
          tifo: {},
          primo: (btn + n - 1) % n,
        });
      S.tav = { poker: { n, m: 10, fi: 1000, bu: 0, pr: 0, ...re } };
      G.poker.via(R);
      R.fi = [...fi];
      R.giro = giro;
      pokMani(R);
      if (mani) {
        R.mani = R.mani.map((m, i) => m && (mani[i] ? carte(mani[i]) : m));
        const dette = [...R.mani.flat().filter(c => c != null), ...carte(bo || '')];
        const altre = Array.from({ length: 52 }, (_, c) => c).filter(c => !dette.includes(c));
        if (bo) {
          const B = carte(bo);
          // bruciata, tre, bruciata, una, bruciata, una: si pesca dal fondo
          const seq = [altre.pop(), B[0], B[1], B[2], altre.pop(), B[3], altre.pop(), B[4]];
          R.mz = [...altre, ...seq.reverse()];
        }
      }
      return avanti(R);
    };
    window.avanti = (R, stop = ['tira', 'vince']) => {
      let k = 0;
      do G.poker.end(R);
      while (!stop.includes(R.p) && R.s === 'gioco' && k++ < 60);
      return R;
    };
    // le mosse scritte: l lascia, c check o vede, numero punta o rilancia fino a lì
    window.fa = (R, mosse) => {
      for (const x of mosse.split(' ').filter(Boolean)) {
        if (R.p !== 'tira') return 'fermo prima di ' + x;
        const prima = R.mosse;
        isNaN(x) ? pokFai(R, x) : pokFai(R, 'r', +x);
        if (R.mosse === prima) return 'non può ' + x;
        if (R.p !== 'tira') avanti(R);
      }
      return '';
    };
  });

  /* I PUNTI */
  const nome = t => J(t => pokNome(pokMano(carte(t))), t);
  for (const [t, n] of [
    ['Ac Kc Qc Jc 10c 2p 3p', 'Scala reale'],
    ['Kc Qc Jc 10c 9c Ap Af', 'Scala colore'],
    ['Ac 2c 3c 4c 5c Kp Kf', 'Scala colore'],
    ['8p 8c 8f 8q Kp Kc Kf', 'Poker di 8'],
    ['Kp Kc Kf 9p 9c 9f 2p', 'Full di re'],
    ['Kp Kc 9f 9p 5c 5f 5q', 'Full di 5'],
    ['Ap Jp 8p 6p 3p Ac Af', 'Colore'],
    ['9p 8c 7f 6q 5p 5c 5f', 'Scala al 9'],
    ['Ap 2c 3f 4q 5p Kc Qf', 'Scala al 5'],
    ['Ap Kc Qf Jq 10p 2c 3f', 'Scala all’asso'],
    ['Qp Kc Af 2q 3p 7c 9f', 'Carta alta, asso'],
    ['Qp Qc Qf 7p 2c 9f Jq', 'Tris di donne'],
    ['Jp Jc 9f 9q 5p 5c Af', 'Due coppie, fanti e 9'],
    ['Ap Ac 9f 7q 5p 3c 2f', 'Coppia di assi'],
    ['Kp Jc 9f 7q 5p 3c 2f', 'Carta alta, re'],
  ])
    T(`${t}: ${n}`, (await nome(t)) === n, await nome(t));
  T(
    '4000 confronti uguali a un altro conto, fatto provando tutte le cinquine',
    await J(() => {
      // il conto lento: ogni cinquina è un elenco da confrontare
      const cinque = C => {
          const n = C.map(pokNum).sort((a, b) => b - a),
            q = {};
          n.forEach(x => (q[x] = (q[x] || 0) + 1));
          const g = Object.entries(q)
              .map(([x, y]) => [y, +x])
              .sort((a, b) => b[0] - a[0] || b[1] - a[1]),
            f = g.map(x => x[0]).join(''),
            col = new Set(C.map(Francese.seme)).size === 1,
            ruota = n.join() === '14,5,4,3,2',
            sc = f === '11111' && (n[0] - n[4] === 4 || ruota),
            t =
              sc && col
                ? 8
                : f === '41'
                  ? 7
                  : f === '32'
                    ? 6
                    : col
                      ? 5
                      : sc
                        ? 4
                        : f === '311'
                          ? 3
                          : f === '221'
                            ? 2
                            : f === '2111'
                              ? 1
                              : 0;
          return [t, ...(ruota ? [5] : g.map(x => x[1]))];
        },
        conf = (a, b) => {
          for (let i = 0; i < 6; i++) if ((a[i] || 0) !== (b[i] || 0)) return Math.sign((a[i] || 0) - (b[i] || 0));
          return 0;
        },
        meglio = C => {
          let m = [-1];
          for (let i = 0; i < 7; i++)
            for (let j = i + 1; j < 7; j++) {
              const x = cinque(C.filter((_, q) => q !== i && q !== j));
              if (conf(x, m) > 0) m = x;
            }
          return m;
        };
      for (let g = 0; g < 4000; g++) {
        // spesso poche carte vicine, così escono anche i punti rari
        const da =
            g % 2 ? Array.from({ length: 52 }, (_, c) => c) : Array.from({ length: 52 }, (_, c) => c).filter(c => c % 13 < 6),
          m = mix(da),
          B = m.slice(0, 5),
          x = [...m.slice(5, 7), ...B],
          y = [...m.slice(7, 9), ...B],
          mx = pokMano(x),
          my = pokMano(y);
        if (Math.sign(mx.v - my.v) !== conf(meglio(x), meglio(y))) return false;
        // le cinque carte dette sono proprio cinque, tra quelle sette, e fanno quel punto
        if (new Set(mx.c).size !== 5 || !mx.c.every(c => x.includes(c)) || conf(cinque(mx.c), meglio(x))) return false;
      }
      return true;
    }),
  );

  /* CHI PARLA E QUANTO */
  const R = J;
  T(
    'in tre: bui dopo il mazziere, comincia lui, poi dal flop comincia il piccolo buio',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], btn: 0 });
      const a = r.t === 0 && r.sb === 1 && r.bb === 2 && r.bt.join() === '0,10,20';
      const x = fa(r, 'c c');
      const b = r.t === 2 && r.bo.length === 0; // il grande buio può ancora parlare
      fa(r, 'c');
      return a && !x && b && r.bo.length === 3 && r.t === 1 && r.tt.join() === '20,20,20';
    }),
  );
  T(
    'in due: il mazziere è il piccolo buio, parla per primo e poi per ultimo',
    await R(() => {
      const r = via({ fi: [1000, 1000], btn: 1 });
      const a = r.sb === 1 && r.bb === 0 && r.t === 1;
      fa(r, 'c c');
      return a && r.bo.length === 3 && r.t === 0;
    }),
  );
  T(
    'rilancio minimo: quanto l’ultimo',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000] }),
        a = pokPuo(r).r[0] === 40;
      fa(r, '70');
      const b = pokPuo(r).r[0] === 120;
      fa(r, '170');
      return a && b && pokPuo(r).r[0] === 270 && fa(r, '260') === 'non può 260';
    }),
  );
  T(
    'l’esempio del regolamento: 50, 120, poi almeno 190',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000] });
      fa(r, 'c c c 50 120');
      return pokPuo(r).r[0] === 190;
    }),
  );
  T(
    'il grande buio può rilanciare se tutti hanno solo visto',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000] });
      fa(r, 'c c');
      return r.t === 2 && pokPuo(r).c === 0 && pokPuo(r).r[0] === 40;
    }),
  );
  T(
    'un all in corto non riapre le puntate a chi ha già parlato',
    await R(() => {
      // 0 rilancia a 100 (+80), 1 all in 130, 2 vede: 0 può solo vedere o lasciare
      const r = via({ fi: [1000, 130, 1000] });
      fa(r, '100 130');
      const due = pokPuo(r).r?.[0]; // il terzo non aveva ancora parlato: può rilanciare di 80 su 130
      fa(r, 'c');
      return due === 210 && r.t === 0 && pokPuo(r).c === 30 && !pokPuo(r).r && fa(r, '300') === 'non può 300';
    }),
  );
  T(
    'due all in corti che insieme fanno un rilancio intero le riaprono, se no restano chiuse',
    await R(() => {
      // al flop il primo punta 100, poi all in a 160 e a 220 (o a 180): solo la prima volta l'aumento arriva a 100
      const prova = b => {
        const r = via({ fi: [1000, 180, b + 20, 1000], btn: 3 }),
          x = fa(r, `c c c c 100 160 ${b} c`);
        return x || r.t !== 0 || pokPuo(r).c !== b - 100 ? `${x} ${r.t} ${pokPuo(r).c}` : pokPuo(r).r?.[0] || 'chiuse';
      };
      return prova(220) === 320 && prova(180) === 'chiuse' ? true : `${prova(220)} ${prova(180)}`;
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'chi ha messo tutto non parla più, e la parte non vista torna indietro',
    await R(() => {
      const r = via({ fi: [300, 1000], btn: 0, mani: ['Ap Ac', 'Kp Kc'], bo: '2f 7q 9p Jc 3f' });
      const x = fa(r, 'c 1000 c');
      return !x && r.p === 'vince' && r.fi.join() === '600,700' && r.scop.join() === '1,1';
    }),
  );
  T(
    'piatti a parte: ognuno vince da ciascuno al massimo quanto ha messo',
    await R(() => {
      const r = via({ fi: [100, 300, 1000, 1000], btn: 3, mani: ['Ap Ac', 'Kp Kc', 'Qp Qc', '2p 7c'], bo: '3f 5q 9p Jc 8f' });
      // comincia 2
      const x = fa(r, '500 c c c c c c c c c');
      return !x && r.vinc.map(v => v.n).join() === '400,600,400' && r.fi.join() === '400,600,900,500'
        ? true
        : JSON.stringify([x, r.vinc, r.fi, r.p, r.bt, r.tt]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'le fiches di chi ha lasciato restano nel piatto',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], mani: ['Ap Ac', 'Kp Kc', '2p 7c'], bo: '3f 5q 9p Jc 8f' });
      const x = fa(r, 'c c c 100 c c 200 l c c c');
      return !x && r.p === 'vince' && r.fi.reduce((a, x) => a + x) === 3000 && r.lascia[2] && r.fi[2] === 880
        ? true
        : JSON.stringify([x, r.p, r.fi, r.t]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'punto migliore sul tavolo: si divide',
    await R(() => {
      const r = via({ fi: [500, 500], mani: ['2p 3c', '4f 5q'], bo: 'Ap Kp Qp Jp 10p' });
      fa(r, '500 c');
      return r.fi.join() === '500,500' && r.vinc[0].L.length === 2;
    }),
  );
  T(
    'la fiche che avanza va al primo dopo il mazziere',
    await R(() => {
      // 0 mazziere e 2 dividono 125: bui 10 e 20, l'ante lascia un multiplo di 5
      const r = via({ fi: [500, 500, 500], btn: 0, mani: ['Ap Kc', '2p 3c', 'Af Kq'], bo: 'Qp Jp 9c 4f 5q', re: { an: 1 } });
      // il piatto: tre ante da 5, il piccolo buio 10, 20 e 20 = 65, diviso 35 e 30
      const x = fa(r, 'c l c c c c c c c');
      return !x && r.p === 'vince' && r.vinti.join() === '30,0,35' ? true : JSON.stringify([x, r.p, r.vinti, r.t]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'chi riprende qualche fiche ma ne ha perse di più non legge «Pari»',
    await R(() => {
      const r = via({ fi: [90, 100, 100], mani: ['Ap Ac', 'Kp Kc', 'Qp Qc'], bo: '2q 4c 7f 9q Jp' });
      const x = fa(r, '90 100 c'),
        s = r.po.map(i => G.poker.tel(r, i)).map(s => [s.t, s.s || ''].join(' '));
      return !x &&
        s.join('|') === 'Hai vinto 180! |Hai perso 80 Dal piatto ti tornano 20 fiches.|Hai perso 100 ' &&
        r.saldo.join() === '180,-80,-100'
        ? true
        : JSON.stringify([x, r.p, s, r.saldo]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'lasciano tutti: vince senza mostrare',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000] });
      fa(r, '100 l l');
      return r.p === 'vince' && r.vinc[0].solo && !r.scop.some(x => x) && r.fi.join() === '1030,990,980';
    }),
  );
  T(
    'scopre per primo chi ha puntato per ultimo, e chi ha perso non mostra',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], mani: ['Ap Ac', 'Kp Kc', 'Qp Qc'], bo: '3f 5q 9p Jc 8f' });
      const x = fa(r, 'c c c c c c c c c c 50 c c');
      // 2 ha puntato: scopre lui, poi 0 (batte), poi 1 (non mostra)
      return !x && r.fila.join() === '2,0,1' && r.scop.join() === '1,0,1' && r.cop.join() === '0,1,0'
        ? true
        : JSON.stringify([x, r.fila, r.scop, r.cop]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'nessuno ha puntato all’ultimo giro: comincia il primo dopo il mazziere',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], mani: ['Ap Ac', 'Kp Kc', 'Qp Qc'], bo: '3f 5q 9p Jc 8f' });
      fa(r, 'c c c c c c c c c c c c');
      return r.fila.join() === '1,2,0' && r.scop.join() === '1,1,0';
    }),
  );
  T(
    'con uno all in si scoprono tutti, anche se gli altri hanno continuato a puntare',
    await R(() => {
      const r = via({ fi: [100, 1000, 1000], mani: ['Ap Ac', 'Kp Kc', 'Qp Qc'], bo: '3f 5q 9p Jc 8f' });
      const x = fa(r, '100 c c 50 c c c c c');
      return !x && r.p === 'vince' && r.scop.join() === '1,1,1' && r.fi.join() === '300,950,850'
        ? true
        : JSON.stringify([x, r.p, r.scop, r.fi]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    '«Le mostra»: si scoprono tutti',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], mani: ['Ap Ac', 'Kp Kc', 'Qp Qc'], bo: '3f 5q 9p Jc 8f', re: { mo: 1 } });
      fa(r, 'c c c c c c c c c c c c');
      return r.scop.join() === '1,1,1';
    }),
  );
  T(
    'il grande buio più corto: chi ha di più non deve arrivare a 20',
    await R(() => {
      const r = via({ fi: [500, 5], btn: 0, mani: ['Ap Ac', '2p 7c'], bo: '3f 5q 9p Jc 8f' });
      return r.p === 'vince' && r.fi.join() === '505,0' ? true : JSON.stringify([r.p, r.fi, r.t]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'fino all’ultimo: chi finisce le fiches nell’ottava mano rientra ancora, nella nona no',
    await R(() => {
      const f = giro => {
        const r = via({ fi: [1000, 1000], re: { m: 0, pr: 1 } });
        r.giro = giro;
        r.fi = [2000, 0];
        r.aiuta = 1;
        pokAvanti(r);
        return `${r.s} ${r.fi.reduce((a, x) => a + x, 0) + r.tt.reduce((a, x) => a + x, 0)}`;
      };
      const a = f(7),
        b = f(8);
      return a === 'gioco 3000' && b.startsWith('fine') ? true : `${a} | ${b}`;
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'chi ha lasciato non può mostrare le carte, chi vince da solo sì',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000] });
      fa(r, 'l l');
      const b = i => (pokTel(r, r.po[i]).b || []).some(x => x[0] === 'pokM');
      const L = [0, 1, 2].map(b).join(),
        v = r.vinti.map(x => x > 0).join();
      return r.p === 'vince' && L === v ? true : `${r.p} ${L} ${v}`;
    }).then(x => x === true || (console.log(x), false)),
  );
  /* LE VARIANTI */
  T(
    'il piatto: al massimo quanto c’è dentro dopo avere visto',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], re: { li: 1 } }),
        a = pokPuo(r).r.join() === '40,70'; // vede 20, il piatto diventa 50, rilancia di 50
      fa(r, 'c c c');
      return a && pokPuo(r).r.join() === '20,60';
    }),
  );
  T(
    'limite fisso: 20, 40, 60, 80 e basta; il doppio dal turn',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], re: { li: 2 } }),
        a = pokPuo(r).r.join() === '40,40',
        x = fa(r, '40 60 80'),
        b = !pokPuo(r).r;
      fa(r, 'c c c c c');
      return !x && a && b && r.bo.length === 4 && pokPuo(r).r.join() === '40,40'
        ? true
        : JSON.stringify([x, a, b, r.bo.length, pokPuo(r)]);
    }).then(x => x === true || (console.log(x), false)),
  );
  T(
    'limite fisso in due: nessun massimo di rilanci',
    await R(() => {
      const r = via({ fi: [1000, 1000], re: { li: 2 } });
      return fa(r, '40 60 80 100 120') === '';
    }),
  );
  T(
    'i bui salgono ogni quattro mani, l’ante è un quarto del grande buio',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000], re: { bu: 4, an: 1 }, giro: 3 });
      return r.gb === 40 && r.tt.reduce((a, x) => a + x) === 60 + 30 && r.sale;
    }),
  );
  T(
    'chi esce: il grande buio passa sempre al prossimo, nessuno lo paga due volte',
    await R(() => {
      for (let g = 0; g < 400; g++) {
        const n = 2 + rnd(8),
          r = via({ fi: Array(n).fill(1000), btn: rnd(n) });
        let prima = r.bb;
        while (r.fi.filter(x => x).length > 1) {
          r.fi = r.fi.map(x => (x && r.fi.filter(y => y).length > 1 ? 1000 : 0));
          // ogni tanto ne esce uno, o due insieme
          for (let k = rnd(3); k > 0; k--) {
            const V = r.fi.flatMap((x, i) => (x ? [i] : []));
            if (V.length > 2) r.fi[V[rnd(V.length)]] = 0;
          }
          const vivi = r.fi.map(x => x > 0);
          let atteso = prima;
          do atteso = (atteso + 1) % n;
          while (!vivi[atteso]);
          pokMani(r);
          if (r.bb !== atteso || !r.mani[r.bb]) return 'grande buio';
          if (vivi.filter(Boolean).length === 2) {
            if (r.btn !== r.sb || r.sb === r.bb || !r.mani[r.sb]) return 'in due';
            if (rnd(3) === 0) break;
          } else if (r.btn === r.bb || r.btn === r.sb || r.sb === r.bb) return `posti ${r.btn} ${r.sb} ${r.bb}`;
          prima = r.bb;
        }
      }
      return '';
    }).then(x => !x || (console.log(x), false)),
  );
  T(
    'chi finisce le fiches rientra una volta, e alla fine si tolgono',
    await R(() => {
      const r = via({ fi: [100, 1000, 1000], mani: ['2p 7c', 'Kp Kc', 'Ap Ac'], bo: '3f 5q 9p Jc 8f', re: { pr: 1 } });
      fa(r, '100 l c');
      const a = r.fi[0] === 0 && r.esce.join() === '0';
      pokAvanti(r);
      const b = r.presta.join() === '0' && r.pr[0] === 1000 && pokNetto(r, 0) + r.tt[0] === 0;
      r.fi[0] = 0;
      pokAvanti(r);
      return a && b && r.mani[0] === null;
    }),
  );
  T(
    'correggere le fiches: a mano aperta entrano alla prossima, a mano chiusa subito',
    await R(() => {
      const r = via({ fi: [1000, 1000, 1000] }),
        fa_ = (i, v) => G.poker.corrFa(r, G.poker.corr(r)[i].k, r.po[i], String(v)),
        vede = () =>
          G.poker
            .corr(r)
            .map(x => x.v)
            .join();
      if (vede() !== '1000,1000,1000' || fa_(1, 1503) !== 1000 || fa_(2, 800) !== 1000) return 'prima ' + vede();
      if (r.fi.join() !== '1000,990,980' || vede() !== '1000,1505,800') return 'durante ' + r.fi + vede();
      const vecchia = G.poker.corr(r)[0].k;
      if (fa_(1, 1000) !== 1505 || vede() !== '1000,1000,800' || fa_(1, 1505) !== 1000) return 'annulla';
      fa(r, 'l l');
      if (G.poker.corrFa(r, vecchia, r.po[0], '5000') !== undefined) return 'vecchia';
      if (r.fi.join() !== '1000,990,1010' || fa_(0, 700) !== 1000 || r.fi[0] !== 700) return 'chiusa ' + r.fi;
      pokAvanti(r);
      return r.fi.map((x, i) => x + r.tt[i]).join() === '700,1495,810' ? '' : r.fi.join();
    }).then(x => !x || (console.log(x), false)),
  );
  T(
    'all in: le probabilità fanno 100, e alla fine vince chi le ha tutte',
    await R(() => {
      const r = via({ fi: [1000, 1000], mani: ['Ap Ac', 'Kp Kc'], bo: '3f 5q 9p Jc 8f' });
      pokFai(r, 'r', 1000);
      pokFai(r, 'c');
      G.poker.end(r);
      const a =
        r.perc[0] > 76 && r.perc[0] < 88 && Math.abs(r.perc[0] + r.perc[1] - 100) < 2 && r.scop.join() === '1,1' && !r.bo.length;
      G.poker.end(r);
      const b = r.bo.length === 3 && r.perc[0] > 88;
      avanti(r, ['vince']);
      return a && b && r.perc.join() === '100,0' && r.fi[0] === 2000;
    }),
  );
  /* PARTITE INTERE con mosse a caso, controllate da un altro conto */
  for (const [nome, re, giri] of [
    ['senza limite', {}, 250],
    ['il piatto, con ante', { li: 1, an: 1 }, 150],
    ['limite fisso', { li: 2 }, 150],
    ['fino all’ultimo, rientrando', { m: 0, pr: 1, bu: 4, an: 1, mo: 1 }, 100],
  ]) {
    const x = await R(
      ([re, giri]) => {
        let mani = 0;
        for (let g = 0; g < giri; g++) {
          const n = 2 + (g % 9);
          S.sound = false;
          S.tav = { poker: { n, m: 10, fi: [500, 1000, 2000][g % 3], bu: 4, pr: 0, ...re } };
          const r = (S.R = { g: 'poker', id: ++S.bn, s: 'gioco', po: S.people.slice(0, n).map(x => x.id), tifo: {} });
          G.poker.via(r);
          let k = 0,
            giro = -1,
            prima = null;
          while (r.s === 'gioco' && k++ < 20000) {
            const tot =
                r.fi.reduce((a, x) => a + x, 0) +
                (r.p === 'vince' || r.p === 'inizio' ? 0 : r.tt.reduce((a, x) => a + x, 0)) +
                (r.regalo || []).reduce((a, x) => a + x, 0),
              devono = n * r.dote + r.pr.reduce((a, x) => a + x, 0) + (r.dati || 0);
            if (tot !== devono) return `fiches ${tot} invece di ${devono} in ${r.p}`;
            if (r.fi.some(x => x < 0 || x % 5)) return 'fiches sbagliate ' + r.fi;
            const C = [...r.mani.flat().filter(c => c != null), ...r.bo, ...(r.mz || [])];
            if (new Set(C).size !== C.length) return 'carte doppie';
            if (r.giro !== giro) {
              giro = r.giro;
              mani++;
            }
            if (r.p === 'scopri' || r.p === 'gira') prima = { fi: [...r.fi], tt: [...r.tt] };
            if (r.p === 'vince' && !r.vinc[0].solo && !r.visto) {
              // il conto rifatto fiche per fiche: ogni strato va a chi ha il punto più alto tra chi ci è dentro
              const V = r.po.map((_, i) => i).filter(i => r.mani[i] && !r.lascia[i]),
                max = Math.max(...r.tt),
                giusto = r.po.map(() => 0);
              for (let q = 0; q < max; q += 5) {
                const s = r.tt.filter(x => x > q).length * 5,
                  dentro = V.filter(i => r.tt[i] > q),
                  m = Math.max(...dentro.map(i => pokMano([...r.mani[i], ...r.bo]).v)),
                  vince = dentro.filter(i => pokMano([...r.mani[i], ...r.bo]).v === m);
                if (!dentro.length) return 'strato di nessuno';
                vince.forEach(i => (giusto[i] += s / vince.length));
              }
              if (giusto.some((x, i) => Math.abs(x - r.vinti[i]) > 5 * r.vinc.length))
                return `piatti ${giusto} e ${r.vinti} su ${r.tt}`;
            }
            // ogni tanto dallo schermo principale si danno fiches a qualcuno
            if (re.mo && rnd(40) === 0) {
              const x = G.poker.corr(r)[rnd(n)];
              if (G.poker.corrFa(r, x.k, x.id, `${x.v + 200}`) !== x.v) return 'correzione rifiutata';
              r.dati = (r.dati || 0) + 200;
            }
            if (r.p === 'tira') {
              if (r.lascia[r.t] || !r.fi[r.t] || !r.mani[r.t]) return 'tocca a chi non può';
              const { c, r: a } = pokPuo(r);
              if (c < 0 || (a && (a[0] > a[1] || a[0] <= r.alta || a[1] > r.bt[r.t] + r.fi[r.t] || a[0] % 5 || a[1] % 5)))
                return `mosse ${c} ${a}`;
              const q = Math.random();
              if (q < 0.16) pokFai(r, 'l');
              else if (q < 0.72 || !a) pokFai(r, 'c');
              else
                pokFai(
                  r,
                  'r',
                  q < 0.8 ? a[0] : q < 0.84 ? a[1] : a[0] + Math.floor((Math.random() ** 3 * (a[1] - a[0])) / 5) * 5,
                );
            } else G.poker.end(r);
          }
          if (r.s !== 'fine') return 'non finisce ' + JSON.stringify([r.p, r.giro, r.fi]);
          if (r.vince == null || [r.vince].flat().some(i => i == null || i < 0)) return 'senza vincitore';
        }
        return mani;
      },
      [re, giri],
    );
    T(`${giri} partite ${nome}: conti sempre giusti`, x > 0, x);
    if (x > 0) console.log(`    ${x} mani`);
  }
  const comp = await R(() => {
    // solo computer, fino all'ultimo: deve finire in un numero di mani ragionevole
    const L = [];
    let lascia = 0,
      mosse = 0;
    for (let g = 0; g < 12; g++) {
      const n = [4, 6, 10][g % 3];
      S.tav = { poker: { n, m: 0, fi: 1000, bu: 4, pr: 1 } };
      const r = (S.R = { g: 'poker', id: ++S.bn, s: 'gioco', po: Array.from({ length: n }, (_, i) => 'x' + i), tifo: {} });
      G.poker.via(r);
      let k = 0;
      while (r.s === 'gioco' && k++ < 20000) {
        if (r.p === 'tira') mosse++;
        G.poker.end(r);
      }
      if (r.s !== 'fine') return 'non finisce';
      L.push([n, r.giro + 1]);
    }
    return { L, m: mosse / L.reduce((a, x) => a + x[1], 0) };
  });
  T(
    'il computer gioca da solo fino in fondo',
    comp.L?.every(x => x[1] < 90),
    JSON.stringify(comp),
  );
  console.log('    ', JSON.stringify(comp));

  /* TELEFONI VERI */
  await J(() => {
    ACT.go('home');
    S.people = [];
    S.tav = {};
    render();
  });
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Dora'].entries()) {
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
    await att(400);
  }
  const id = await J(() => ['Ada', 'Bea', 'Ciro', 'Dora'].map(n => S.people.find(x => x.name === n)?.id));
  T('quattro telefoni', id.every(Boolean));
  await J(id => {
    S.tav = { poker: { n: 4 } };
    apri('poker');
    ACT.avvia();
    if (S.R.s === 'set') ACT.tavV();
    S.R.po = id;
    S.R.primo = 2;
    G.poker.via(S.R);
    pokMani(S.R);
    const C = carte('Ap Kp Qf Qq 7c 2q 9c 8c'),
      B = carte('Qp Jp 4c 10p 2f'),
      A = Array.from({ length: 52 }, (_, c) => c).filter(c => ![...C, ...B].includes(c));
    S.R.mani = [0, 1, 2, 3].map(i => C.slice(i * 2, i * 2 + 2));
    S.R.mz = [...A, ...[A[0], B[0], B[1], B[2], A[1], B[3], A[2], B[4]].reverse()].filter((c, i, L) => i >= 0);
    G.poker.end(S.R);
    render();
  }, id);
  // mazziere Dora: Ada piccolo buio, Bea grande, tocca a Ciro
  T('tocca a Ciro', await fino(() => S.R.p === 'tira' && S.R.t === 2), await J(() => S.R.p + S.R.t));
  await F[2].waitForFunction(() => document.querySelectorAll('.cartam').length === 2 && /Tocca a te/.test(m.innerText));
  await att(500);
  await foto(F[2], 'pok_tel_primo');
  await foto(F[1], 'pok_tel_aspetta');
  await foto(p, 'pok_tv_primo');
  const nelDom = () =>
    J(() => {
      const t = document.querySelector('#strato').innerHTML + document.querySelector('#app').innerHTML;
      return S.R.mani.flatMap((h, i) => (h && !S.R.scop[i] ? h : [])).filter(c => t.includes(`aria-label="${Francese.nome(c)}"`));
    });
  T('le carte in mano non sono sulla TV', !(await nelDom()).length, (await nelDom()).join());
  T(
    'e nemmeno sugli altri telefoni',
    await F[1].evaluate(
      L =>
        !L.some(
          c => JSON.stringify({ ...schermo, me: 0 }).includes(`[${c},`) || document.body.innerHTML.includes(Francese.nome(c)),
        ),
      await J(() => [...S.R.mani[0], ...S.R.mani[2]]),
    ),
  );
  await F[1].evaluate(() => manda({ t: 'act', k: schermo.k, a: 'pokC', v: '' }));
  await att(400);
  T('fuori turno non si gioca', await J(() => S.R.t === 2));
  T(
    'pulsanti: lascia, vedi, rilancia',
    (await F[2].locator('.tastim .btn').allTextContents()).join() === 'Lascia,Vedi 20,Rilancia',
    (await F[2].locator('.tastim .btn').allTextContents()).join(),
  );
  await F[2].locator('.btn', { hasText: 'Rilancia' }).tap();
  await F[2].waitForSelector('.pokpunta');
  await F[2].locator('.tagli button').first().tap();
  await F[2].locator('.tagli button').first().tap();
  T('le fiches si aggiungono', (await F[2].locator('.cifram').textContent()) === '60');
  await foto(F[2], 'pok_tel_punta');
  await F[2].locator('.tastim .pri').tap();
  T('il rilancio arriva', await fino(() => S.R.alta === 60 && S.R.t === 3));
  await F[3].waitForFunction(() => /Vedi 60/.test(m.innerText));
  await F[3].locator('.btn', { hasText: 'Lascia' }).tap();
  await fino(() => S.R.t === 0);
  await F[0].waitForFunction(() => /Vedi 50/.test(m.innerText));
  await F[0].locator('.btn', { hasText: 'Vedi' }).tap();
  await fino(() => S.R.t === 1);
  await F[1].waitForFunction(() => /Vedi 40/.test(m.innerText));
  await foto(F[1], 'pok_tel_piccolo');
  await F[1].locator('.btn', { hasText: 'Rilancia' }).tap();
  await F[1].waitForSelector('.pokpunta');
  await foto(F[1], 'pok_tel_piccolo_punta');
  T(
    'sul telefono piccolo ci sta tutto',
    await F[1].evaluate(() => document.scrollingElement.scrollHeight <= innerHeight + 1),
    await F[1].evaluate(() => [document.scrollingElement.scrollHeight, innerHeight].join()),
  );
  await F[1].locator('.btn', { hasText: 'Indietro' }).tap();
  await F[1].locator('.btn', { hasText: 'Vedi' }).tap();
  await p.clock.runFor(1500);
  await fino(() => S.R.bo.length === 3);
  for (let i = 0; i < 4 && !(await J(() => S.R.p === 'tira')); i++) await p.clock.runFor(1200);
  T('esce il flop e parla il primo dopo il mazziere', await J(() => S.R.p === 'tira' && S.R.t === 0 && S.R.bo.length === 3));
  await F[0].waitForFunction(() => /Check/.test(m.innerText));
  T('gratis: il pulsante lascia non c’è', !/Lascia/.test(await F[0].locator('.tastim').innerText()));
  T(
    'il telefono dice che cosa hai',
    /Carta alta, asso/.test(await F[0].locator('.pokho').innerText()),
    await F[0].locator('.pokho').innerText(),
  );
  await foto(F[0], 'pok_tel_flop');
  await foto(p, 'pok_tv_flop');
  await F[0].locator('.occhio').tap();
  await F[0].waitForSelector('.coperte');
  T('a carte coperte non si legge che cosa hai', !/Carta alta/.test(await F[0].evaluate(() => m.innerText)));
  await foto(F[0], 'pok_tel_coperte');
  T('e si gioca lo stesso', (await F[0].locator('.tastim .btn').count()) === 2);
  await F[0].locator('.occhio').tap();
  await F[0].locator('.testab .btn', { hasText: 'Punti' }).tap();
  await F[0].waitForSelector('.manip');
  await foto(F[0], 'pok_tel_punti');
  await F[0].evaluate(() => document.querySelector('dialog[open]').close());
  await F[0].locator('.btn', { hasText: 'Punta' }).last().tap();
  await F[0].waitForSelector('.pokpunta');
  await F[0].locator('.pokpronte .btn', { hasText: 'All in' }).tap();
  T('all in si conferma', /All in, 940/.test(await F[0].locator('.tastim .pri').innerText()) && (await J(() => S.R.t === 0)));
  await foto(F[0], 'pok_tel_allin');
  await F[0].locator('.tastim .pri').tap();
  await fino(() => S.R.t === 1);
  await F[1].waitForFunction(() => /All in, 940/.test(m.innerText));
  await F[1].locator('.btn', { hasText: 'All in' }).tap();
  await fino(() => S.R.t === 2);
  await foto(p, 'pok_tv_allin');
  await F[2].waitForFunction(() => /Lascia/.test(m.innerText));
  await F[2].locator('.btn', { hasText: 'Lascia' }).tap();
  await fino(() => S.R.lascia[2]);
  for (let i = 0; i < 30 && !(await J(() => S.R.perc)); i++) await p.clock.runFor(50);
  T(
    'nessuno può più puntare: carte scoperte e probabilità',
    await fino(() => S.R.tutti && S.R.perc && S.R.scop.join() === '1,1,0,0'),
    await J(() => JSON.stringify([S.R.p, S.R.t, S.R.scop, S.R.fi, S.R.perc])),
  );
  T('chi ha lasciato resta coperto', !(await nelDom()).length);
  await foto(p, 'pok_tv_scoperte');
  // il risultato si vede per mezzo secondo solo: fase e fiches si leggono insieme
  let vinto = null;
  for (let i = 0; i < 60 && !vinto; i++) {
    await p.clock.runFor(50);
    vinto = await J(() => (S.R.p === 'vince' ? [S.R.vinti[0], pokNome(S.R.val[0])].join() : null));
  }
  T('vince la scala reale di Ada', vinto === '2060,Scala reale', vinto);
  await att(300);
  await foto(p, 'pok_tv_vince');
  await foto(F[0], 'pok_tel_vince');
  await foto(F[1], 'pok_tel_perde');
  await p.clock.runFor(9000);
  T('chi le ha finite rientra', await fino(() => S.R.giro === 1 && S.R.pr[1] === 1000));
  // vince da solo e mostra le carte
  await p.clock.runFor(4000);
  await fino(() => S.R.p === 'tira');
  await J(() => {
    while (S.R.p === 'tira') pokFai(S.R, pokPuo(S.R).c ? 'l' : 'c');
    G.poker.end(S.R);
    render();
  });
  const chi = await J(() => S.R.vinc?.[0].L[0]);
  await F[chi].waitForFunction(() => /Mostra le mie carte/.test(m.innerText));
  T('chi vince da solo può mostrare', await J(i => !S.R.scop[i], chi));
  await F[chi].locator('.btn', { hasText: 'Mostra' }).tap();
  T('e le mostra', await fino(i => S.R.scop[i] === 1, chi));
  // tempo scaduto e chi va in pausa
  await p.clock.runFor(9000);
  await fino(() => S.R.giro === 2);
  await p.clock.runFor(4000);
  await fino(() => S.R.p === 'tira');
  const t0 = await J(() => S.R.t);
  await p.clock.runFor(41000);
  T('tempo scaduto: lascia chi deve mettere', await J(t => S.R.lascia[t] === 1, t0));
  await J(() => (ACT.off(S.R.po[S.R.t]), fixup(), render()));
  const g1 = await J(() => S.R.mosse);
  await p.clock.runFor(4000);
  T('chi va in pausa lo sostituisce il computer', await J(m => S.R.mosse > m || S.R.giro > 2, g1));
  /* MISURE */
  for (const [w, h, n] of [
    [1920, 1080, 10],
    [1366, 768, 10],
    [1366, 768, 6],
    [820, 1180, 10],
    [390, 844, 8],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await J(
      ([w, n]) => {
        ACT.go('home');
        for (const x of ['Elio', 'Gaia', 'Massimiliano', 'Ivo', 'Lia', 'Nina'])
          if (!S.people.some(p => p.name === x)) entra(x, false);
        S.people.forEach(p => delete p.off);
        S.tema = w > 1500 ? 'light' : 'dark';
        S.tav = { poker: { n, li: 0 } };
        apri('poker');
        ACT.avvia();
        if (S.R.s === 'set') ACT.tavV();
        pokMani(S.R);
        G.poker.end(S.R);
        let k = 0;
        while (S.R.bo.length < 4 && k++ < 90)
          S.R.p === 'tira' ? pokFai(S.R, ...(k === 3 ? ['r', 60] : k === 9 ? ['l'] : ['c'])) : G.poker.end(S.R);
        while (S.R.p !== 'tira' && S.R.p !== 'vince') G.poker.end(S.R);
        if (S.R.p === 'tira') pokFai(S.R, 'r', 100);
        if (S.R.p === 'tira') pokFai(S.R, 'c');
        render();
      },
      [w, n],
    );
    await p.clock.runFor(300);
    await att(500);
    T(
      `${w}×${h} in ${n}: niente fuori`,
      await J(
        w =>
          document.scrollingElement.scrollWidth <= innerWidth + 1 &&
          (w < 1000 || document.scrollingElement.scrollHeight <= innerHeight + 2),
        w,
      ),
    );
    await p.screenshot({ path: `${OUT}pok_${w}_${n}.png` });
    if (w === 1366 && n === 10) {
      await J(() => {
        S.R.re.mo = 1;
        let k = 0;
        while (S.R.p !== 'vince' && k++ < 90) S.R.p === 'tira' ? pokFai(S.R, 'c') : G.poker.end(S.R);
        render();
      });
      await att(700);
      await p.screenshot({ path: `${OUT}pok_1366_vince.png` });
      await J(() => {
        S.R.giri = S.R.giro + 1;
        G.poker.end(S.R);
        render();
      });
      await att(500);
      await p.screenshot({ path: `${OUT}pok_1366_fine.png` });
    }
  }
  console.log(`poker: ${ok} giuste, errori ${L.err.length}`);
  if (L.err.length) console.log(L.err.join('\n'));
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('ROTTO', e);
  process.exit(1);
});
