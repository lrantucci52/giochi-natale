// Blackjack: valori, ogni regola e variante, centinaia di partite intere con le fiches che tornano, poi telefoni veri, segreti e misure.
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
    // le carte si scrivono come si leggono: '8 A K 10'. Ogni volta un mazzo diverso, così non ce ne sono due uguali
    let giro = 0;
    window.carte = t =>
      t
        .split(' ')
        .filter(Boolean)
        .map(x => {
          const v = { A: 1, J: 11, Q: 12, K: 13 }[x] || +x;
          giro = (giro + 1) % 24;
          return Math.floor(giro / 4) * 54 + (giro % 4) * 13 + v - 1;
        });
    // una mano preparata: le carte di ognuno, quelle del banco, quelle che si pescano dopo, le puntate, le regole
    window.via = ({ mani, banco, dopo = '', bet, re = {}, fi = 1000 }) => {
      S.sound = false;
      const n = mani.length,
        R = (S.R = { g: 'blackjack', id: ++S.bn, s: 'gioco', po: S.people.slice(0, n).map(x => x.id), tifo: {} });
      S.tav = { blackjack: { n, m: 5, fi, ...re } };
      G.blackjack.via(R);
      bjPunta(R);
      R.bet = mani.map((_, i) => (bet || [])[i] ?? 100);
      R.fi = R.bet.map(x => fi - x);
      const M = mani.map(carte),
        B = carte(banco),
        seq = [];
      for (let g = 0; g < 2; g++) {
        M.forEach(h => seq.push(h[g]));
        if (!g || R.re.cop) seq.push(B[g]);
      }
      seq.push(...carte(dopo));
      if (!R.re.cop) seq.push(B[1]);
      R.mz = [...R.mz.slice(0, 100), ...seq.reverse()];
      bjDai(R);
      return R;
    };
    // si va avanti finché tocca a qualcuno o la mano è pagata
    window.avanti = (R, fino = ['tira', 'assic', 'paga']) => {
      let k = 0;
      do G.blackjack.end(R);
      while (!fino.includes(R.p) && k++ < 60);
      return R;
    };
    window.ora = R => avanti(R, ['tira', 'paga']);
  });
  const R = J;
  T(
    'valori: figure 10, asso 1 o 11',
    (await R(() =>
      ['K Q', 'A K', 'A A', 'A 6', 'A 6 10', 'A A 9', '5 5 A', '10 5 7', 'A A A 8']
        .map(x => bjTot(carte(x)))
        .map(x => x.n + (x.asso ? 'm' : ''))
        .join(),
    )) === '20,21m,12m,17m,17,21m,21m,22,21m',
  );
  T(
    'sei mazzi: 312 carte, 24 per valore',
    await R(() => {
      const r = via({ mani: ['2 3'], banco: '2 3' });
      bjCarica(r);
      return (
        r.mz.length === 312 &&
        new Set(r.mz).size === 312 &&
        [1, 7, 13].every(v => r.mz.filter(c => Francese.num(c) === v).length === 24)
      );
    }),
  );
  const esito = (o, mosse = '') =>
    R(
      ([o, mosse]) => {
        const r = via(o);
        ora(r);
        for (const x of mosse) {
          if (r.p !== 'tira') return 'fermo prima di ' + x;
          ({ c: bjCarta, s: bjSta, r: bjDoppio, d: bjDividi, e: bjResa })[x](r);
          if (r.p !== 'tira') ora(r);
        }
        if (r.p !== 'paga') return 'non finita ' + r.p;
        return `${r.saldo.join()} ${r.mn.map(h => h.es).join()}`;
      },
      [o, mosse],
    );
  const prova = async (nome, o, mosse, atteso) => {
    const x = await esito(o, mosse);
    T(nome, x === atteso, `${x} invece di ${atteso}`);
  };
  // quanto si vince
  await prova('20 batte 19: vince la puntata', { mani: ['K Q'], banco: '10 9' }, 's', '100 vinta');
  await prova('19 contro 20: persa', { mani: ['K 9'], banco: '10 Q' }, 's', '-100 persa');
  await prova('pari: la puntata torna', { mani: ['K 9'], banco: '10 9' }, 's', '0 pari');
  await prova('blackjack: 3 a 2', { mani: ['A K'], banco: '10 9' }, '', '150 blackjack');
  await prova('blackjack 6 a 5, se scelto', { mani: ['A K'], banco: '10 9', re: { pg: 1 } }, '', '120 blackjack');
  await prova('blackjack di tutti e due: pari', { mani: ['A K'], banco: '10 A' }, '', '0 pari');
  await prova(
    'blackjack del banco batte il 21 di tre carte',
    { mani: ['7 7'], banco: '10 A', dopo: '7', re: { cop: 0 } },
    'c',
    '-100 persa',
  );
  await prova(
    'blackjack batte il 21 del banco di tre carte',
    { mani: ['A K', 'K 9'], banco: '10 5', dopo: '6' },
    's',
    '150,-100 blackjack,persa',
  );
  await prova(
    'chi sballa perde anche se poi sballa il banco',
    { mani: ['K 6', 'K 8'], banco: '10 6', dopo: 'K K' },
    'cs',
    '-100,100 sballa,vinta',
  );
  await prova('se sballano tutti il banco non pesca', { mani: ['K 6'], banco: '10 6', dopo: 'K 2' }, 'c', '-100 sballa');
  // il banco
  const banco = (o, m) =>
    R(
      ([o, m]) => {
        const r = ora(via(o));
        for (const x of m) x === 's' ? (bjSta(r), r.p !== 'tira' && ora(r)) : 0;
        return r.bn.length + ' ' + bjTot(r.bn).n;
      },
      [o, m],
    );
  T('il banco pesca con 16', (await banco({ mani: ['K 9'], banco: '10 6', dopo: '3' }, 's')) === '3 19');
  T('il banco si ferma a 17', (await banco({ mani: ['K 9'], banco: '10 7', dopo: '3' }, 's')) === '2 17');
  T('asso e 6: si ferma', (await banco({ mani: ['K 9'], banco: '6 A', dopo: '3' }, 's')) === '2 17');
  T('asso e 6: pesca, se scelto', (await banco({ mani: ['K 9'], banco: '6 A', dopo: '3', re: { mo: 1 } }, 's')) === '3 20');
  T('asso e 7: si ferma sempre', (await banco({ mani: ['K 9'], banco: '7 A', dopo: '3', re: { mo: 1 } }, 's')) === '2 18');
  // la carta coperta
  T(
    'con un 10 il banco guarda: blackjack, la mano finisce subito',
    await R(() => {
      const r = ora(via({ mani: ['8 3'], banco: '10 A' }));
      return r.p === 'paga' && r.mn[0].c.length === 2 && r.saldo[0] === -100;
    }),
  );
  await prova(
    'seconda carta alla fine: si perde anche il raddoppio',
    { mani: ['8 3'], banco: '10 A', dopo: '5', re: { cop: 0 } },
    'r',
    '-200 persa',
  );
  T(
    'seconda carta alla fine: durante i turni il banco ne ha una',
    await R(() => ora(via({ mani: ['8 3'], banco: '10 A', re: { cop: 0 } })).bn.length === 1),
  );
  // raddoppio
  await prova('raddoppio: una carta sola, puntata doppia', { mani: ['6 5'], banco: '10 7', dopo: '9' }, 'r', '200 vinta');
  T(
    'raddoppio sempre, o solo con 9, 10 e 11',
    (await R(() =>
      [0, 1]
        .map(ra =>
          ['5 3', '5 4', '6 4', '6 5', '7 5', 'A 8']
            .map(m => +bjPuo(ora(via({ mani: [m], banco: '10 7', re: { ra } }))).doppio)
            .join(''),
        )
        .join(),
    )) === '111111,011100',
  );
  T(
    'niente raddoppio dopo la terza carta',
    await R(() => {
      const r = ora(via({ mani: ['2 3'], banco: '10 7', dopo: '4' }));
      bjCarta(r);
      return !bjPuo(r).doppio && !bjPuo(r).divide;
    }),
  );
  T(
    'niente raddoppio né divisione senza fiches',
    await R(() => {
      const r = ora(via({ mani: ['8 8'], banco: '10 7', bet: [600] }));
      return !bjPuo(r).doppio && !bjPuo(r).divide;
    }),
  );
  // divisione
  await prova('divisione: due mani, due puntate', { mani: ['8 8'], banco: '10 7', dopo: 'K 9' }, 'dss', '100 vinta,pari');
  T('10 e re si possono dividere', await R(() => bjPuo(ora(via({ mani: ['10 K'], banco: '10 7' }))).divide));
  T(
    'si divide fino a quattro mani, poi basta',
    (await R(() => {
      const r = ora(via({ mani: ['8 8'], banco: '10 7', dopo: '8 8 8 2 2 2 2' }));
      const q = [];
      while (bjPuo(r).divide) {
        bjDividi(r);
        q.push(r.mn.length);
      }
      return q.join() + ' ' + bjVal(r.mn[0].c[0]) + ' ' + r.fi[0];
    })) === '2,3,4 8 600',
  );
  T(
    'una divisione sola, se scelto',
    await R(() => {
      const r = ora(via({ mani: ['8 8'], banco: '10 7', dopo: '8 2', re: { dv: 2 } }));
      bjDividi(r);
      return r.mn.length === 2 && !bjPuo(r).divide;
    }),
  );
  await prova(
    'assi divisi: una carta per uno, e 21 non è blackjack',
    { mani: ['A A'], banco: '10 7', dopo: 'K 5' },
    'd',
    '0 vinta,persa',
  );
  await prova('dopo la divisione si può raddoppiare', { mani: ['8 8'], banco: '10 7', dopo: '3 K K' }, 'drs', '300 vinta,vinta');
  // assicurazione
  const assic = (o, si, m = '') =>
    R(
      ([o, si, m]) => {
        const r = avanti(via(o));
        if (r.p !== 'assic') return 'niente assicurazione';
        bjAssicura(r, 0, si);
        ora(r);
        for (const x of m) x === 's' && (bjSta(r), r.p !== 'tira' && ora(r));
        return `${r.saldo[0]} ${r.fi[0]}`;
      },
      [o, si, m],
    );
  T('assicurazione e blackjack del banco: si va pari', (await assic({ mani: ['K 9'], banco: 'A K' }, 1)) === '0 1000');
  T('senza assicurazione si perde', (await assic({ mani: ['K 9'], banco: 'A K' }, 0)) === '-100 900');
  T('assicurazione persa e mano vinta', (await assic({ mani: ['K Q'], banco: 'A 8' }, 1, 's')) === '50 1050');
  T(
    'assicurazione con la seconda carta alla fine',
    (await assic({ mani: ['K Q'], banco: 'A K', re: { cop: 0 } }, 1, 's')) === '0 1000',
  );
  T(
    'blackjack assicurato: vince la puntata comunque vada',
    (await assic({ mani: ['A K'], banco: 'A K' }, 1)) === '100 1100' &&
      (await assic({ mani: ['A K'], banco: 'A 8' }, 1)) === '100 1100',
  );
  T(
    'blackjack con tutte le fiches puntate: la vincita sicura si può prendere lo stesso',
    (await assic({ mani: ['A K'], banco: 'A K', bet: [1000] }, 1)) === '1000 2000' &&
      (await assic({ mani: ['A K'], banco: 'A 8', bet: [1000] }, 1)) === '1000 2000' &&
      (await assic({ mani: ['A K'], banco: 'A 8', bet: [1000] }, 0)) === '1500 2500' &&
      (await assic({ mani: ['K 9'], banco: 'A 8', bet: [1000] }, 1)) === 'niente assicurazione',
  );
  T('l’assicurazione c’è solo con un asso', (await assic({ mani: ['K 9'], banco: 'K A' }, 1)) === 'niente assicurazione');
  // resa e regole di gioco
  T('la resa non c’è se non si sceglie', await R(() => !bjPuo(ora(via({ mani: ['K 6'], banco: '10 7' }))).resa));
  await prova('resa: metà puntata torna indietro', { mani: ['K 6'], banco: '10 7', re: { resa: 1 } }, 'e', '-50 resa');
  T(
    'la resa solo con le prime due carte',
    await R(() => {
      const r = ora(via({ mani: ['K 2'], banco: '10 7', dopo: '2', re: { resa: 1 } }));
      bjCarta(r);
      return !bjPuo(r).resa;
    }),
  );
  T(
    'con 11 o meno non ci si ferma',
    await R(() => {
      const r = ora(via({ mani: ['5 6'], banco: '10 7' })),
        m = r.mosse;
      bjSta(r);
      return !bjPuo(r).sta && r.mosse === m && !bjBottoni(r).some(x => x[0] === 'bjS');
    }),
  );
  T(
    'a 21 ci si ferma da soli',
    await R(() => {
      const r = ora(via({ mani: ['5 6'], banco: '10 7', dopo: '10' }));
      bjCarta(r);
      return r.p === 'vede' && r.mn[0].st === 'sta';
    }),
  );
  T(
    'tempo scaduto: con 11 si prende, con 15 ci si ferma',
    await R(() => {
      const r = ora(via({ mani: ['5 6', 'K 5'], banco: '10 7', dopo: '4' }));
      G.blackjack.end(r);
      const a = r.mn[0].c.length === 3;
      G.blackjack.end(r);
      return a && r.t === 1 && (G.blackjack.end(r), r.mn[1].st === 'sta');
    }),
  );
  T(
    'la puntata è un multiplo di 10, tra 10 e quello che si ha',
    await R(() => {
      const q = n => {
        const r = via({ mani: ['2 3'], banco: '10 7' });
        bjPunta(r);
        r.fi = [235];
        r.bet = [null];
        bjMetti(r, 0, n);
        return r.bet[0] + ':' + r.fi[0];
      };
      return [q(5), q(100), q(9999)].join() === '10:225,100:135,230:5';
    }),
  );
  // partite intere, con tutte le regole a caso: le fiches che entrano sono quelle che escono
  const giri = await R(() => {
    const no = [],
      visti = {};
    for (let g = 0; g < 600; g++) {
      const n = 1 + (g % 10),
        r = via({ mani: Array(n).fill('2 3'), banco: '2 3' });
      S.tav.blackjack = {
        n,
        m: 5,
        fi: [500, 1000, 2000][g % 3],
        pr: rnd(2),
        mo: rnd(2),
        cop: rnd(2),
        ra: rnd(2),
        dv: [2, 4][rnd(2)],
        resa: rnd(2),
        pg: rnd(2),
      };
      G.blackjack.via(r);
      let k = 0,
        prima = null;
      while (r.s !== 'fine' && k++ < 3000) {
        const era = r.p;
        if (r.p === 'punta') {
          prima = r.fi.map((x, i) => x + (r.bet[i] || 0));
          r.bet.forEach((x, i) => x === null && bjMetti(r, i, 10 * (1 + rnd(40))));
        } else if (r.p === 'assic') r.as.forEach((x, i) => x === null && bjAssicura(r, i, rnd(2)));
        if (r.p === 'tira') {
          const P = bjPuo(r),
            M = [
              bjCarta,
              ...(P.sta ? [bjSta, bjSta] : []),
              ...(P.doppio ? [bjDoppio] : []),
              ...(P.divide ? [bjDividi, bjDividi, bjDividi] : []),
              ...(P.resa ? [bjResa] : []),
            ];
          M[rnd(M.length)](r);
        } else G.blackjack.end(r);
        if (r.p === 'paga' && era !== 'paga') {
          r.mn.forEach(h => (visti[h.es] = (visti[h.es] || 0) + 1));
          r.fi.forEach((x, i) => {
            if (x !== prima[i] + r.saldo[i]) no.push(`fiches ${prima[i]} ${r.saldo[i]} ${x} ${JSON.stringify(S.tav.blackjack)}`);
            if (!Number.isInteger(x) || x < 0) no.push('fiches strane ' + x);
          });
          const tutte = [...r.mn.flatMap(h => h.c), ...r.bn];
          if (new Set(tutte).size !== tutte.length || tutte.some(c => c == null || r.mz.includes(c))) no.push('carte doppie');
        }
      }
      if (r.s !== 'fine') no.push('non finisce ' + r.p);
    }
    S.R = null;
    S.view = 'home';
    S.people = [];
    render();
    return [no.slice(0, 4).join(' | '), JSON.stringify(visti)];
  });
  T('600 partite con regole a caso: finiscono e le fiches tornano', !giri[0], giri[0]);
  console.log('   ', giri[1]);
  /* con i telefoni */
  const id = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries()) {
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
    await fino(n => S.people.some(x => x.name === n), n);
    id.push(await J(n => S.people.find(x => x.name === n).id, n));
  }
  await J(() => {
    entra('Dora', false);
    S.tav = { blackjack: { n: 4, m: 3 } };
    apri('blackjack');
    ACT.avvia();
    if (S.R.s === 'set') ACT.tavV();
    S.R.po = S.people.map(p => p.id);
    render();
  });
  await p.clock.runFor(4000);
  T('si danno le fiches e poi si punta', await fino(() => S.R.p === 'punta'));
  await F[0].waitForSelector('.tagli');
  T('senza fiches non si punta', await F[0].locator('.tastim .btn.pri').isDisabled());
  await F[0].locator('.tagli button').nth(1).tap();
  await F[0].locator('.tagli button').nth(1).tap();
  await F[0].locator('.tagli button').nth(0).tap();
  await foto(F[0], 'bj_tel_punta');
  await F[0].locator('.pilam').tap();
  T('le fiches si aggiungono e si tolgono', (await F[0].locator('.cifram').textContent()) === '100');
  await F[0].locator('.tastim .btn.pri').tap();
  T('la puntata arriva sulla TV', await fino(i => S.R.bet[0] === 100 && S.R.fi[0] === 900, id[0]));
  await F[1].evaluate(() => manda({ t: 'act', k: schermo.k, a: 'bjP', v: 990 }));
  await F[2].evaluate(() => manda({ t: 'act', k: schermo.k, a: 'bjP', v: 'x' }));
  T(
    'la puntata di un altro numero passa solo se è valida',
    (await fino(() => S.R.bet[1] === 990)) && (await J(() => S.R.bet[2] === null)),
  );
  await F[2].locator('.tagli button').nth(2).tap();
  await F[2].locator('.tastim .btn.pri').tap();
  await fino(() => S.R.bet[2] === 100);
  // Dora non ha il telefono: punta sulla TV, dove non c'è niente di segreto
  T('chi è senza telefono punta sulla TV', await fino(() => document.querySelectorAll('[data-a=bjF]').length === 4));
  await p.click('[data-a=bjF][data-v="50"]');
  // il mazzo si prepara prima della conferma, che fa partire le carte
  await J(() => {
    const R = S.R,
      seq = [...carte('8 A K 7'), ...carte('10'), ...carte('8 K 9 6'), ...carte('5'), ...carte('3 K 9 8 K 9')];
    R.mz = [...R.mz.slice(0, 100), ...seq.reverse()];
  });
  await p.click('[data-a=bjM]');
  await p.clock.runFor(1500);
  await fino(() => S.R.p === 'dai');
  await p.clock.runFor(4500);
  T('tocca al primo', await fino(() => S.R.p === 'tira' && S.R.t === 0), await J(() => S.R.p + S.R.t));
  await F[0].waitForSelector('.manibj');
  const coperta = await J(() => S.R.bn[1]);
  T(
    'la carta coperta del banco non parte',
    !(await J(
      c =>
        (document.querySelector('#strato').innerHTML + document.querySelector('#app').innerHTML).includes(
          `f${String(c % 54).padStart(2, '0')}`,
        ),
      coperta,
    )) && (await F[0].evaluate(() => schermo.bn[1] === -1 && schermo.bn.length === 2)),
  );
  T(
    'tutti i pulsanti: carta, stai, raddoppia, dividi',
    (await F[0].locator('.tastim .btn').allTextContents()).join() === 'Carta,Stai,Raddoppia,Dividi',
    (await F[0].locator('.tastim .btn').allTextContents()).join(),
  );
  await foto(F[0], 'bj_tel_tira');
  await foto(F[1], 'bj_tel_piccolo');
  T('chi aspetta non ha pulsanti', !(await F[2].locator('.tastim .btn').count()));
  await F[2].evaluate(() => manda({ t: 'act', k: schermo.k, a: 'bjC', v: '' }));
  await att(400);
  T('fuori turno non si gioca', await J(() => S.R.mn[0].c.length === 2 && S.R.t === 0));
  await F[0].locator('.btn', { hasText: 'Dividi' }).tap();
  T('divide dal telefono', await fino(() => S.R.mn.length === 5 && S.R.fi[0] === 800));
  await F[0].waitForSelector('.manibj .ora');
  await foto(F[0], 'bj_tel_dividi');
  await p.screenshot({ path: OUT + 'blackjack_dividi.png' });
  await F[0].locator('.btn', { hasText: 'Raddoppia' }).tap();
  T('raddoppia una mano divisa: 21', await fino(() => S.R.mn[0].b === 200 && bjTot(S.R.mn[0].c).n === 21 && S.R.fi[0] === 700));
  await p.clock.runFor(1500);
  await fino(() => S.R.p === 'tira' && S.R.k === 1);
  await F[0].waitForFunction(() => /Stai/.test(m.innerText));
  await F[0].locator('.btn', { hasText: 'Stai' }).tap();
  T('chi ha blackjack viene saltato', await fino(() => S.R.k === 2 && S.R.p === 'vede'));
  await p.clock.runFor(1700);
  T('poi tocca al terzo', await fino(() => S.R.p === 'tira' && S.R.t === 2));
  await F[2].locator('.btn', { hasText: 'Stai' }).tap();
  T('chi è senza telefono gioca dalla TV', await fino(() => S.R.t === 3 && !!document.querySelector('[data-a=bjC]')));
  await p.screenshot({ path: OUT + 'blackjack_tv.png' });
  await p.click('[data-a=bjC]');
  // a piccoli passi: il pagamento nelle prove dura mezzo secondo
  const passi = async f => {
    for (let i = 0; i < 90 && !(await J(f)); i++) await p.clock.runFor(100);
  };
  await passi(() => S.R.scop);
  T('il banco scopre la carta', await fino(() => S.R.scop && ['banco', 'paga'].includes(S.R.p)));
  await passi(() => S.R.p === 'paga');
  T('si paga', await fino(() => S.R.p === 'paga'), await J(() => S.R.p));
  await F[1].waitForFunction(() => /Hai vinto|Pari|Hai perso/.test(m.innerText));
  T(
    'sul telefono c’è quanto si è vinto',
    (await F[1].locator('h1').textContent()) === (await J(() => (S.R.saldo[1] > 0 ? `Hai vinto ${S.R.saldo[1]}!` : 'altro'))),
  );
  await foto(F[0], 'bj_tel_paga');
  await p.screenshot({ path: OUT + 'blackjack_paga.png' });
  // pausa, e chi se ne va
  await J(() => (ACT.pausa(), render()));
  const g0 = await J(() => S.R.p + S.R.giro);
  await p.clock.runFor(60000);
  T('in pausa resta tutto fermo', (await J(() => S.R.p + S.R.giro)) === g0);
  await J(() => (ACT.pausa(), render()));
  for (let i = 0; i < 6 && !(await J(() => S.R.p === 'punta')); i++) await p.clock.runFor(1500);
  T(
    'seconda mano: si può puntare come prima',
    await F[0]
      .waitForFunction(() => /Come prima: 100/.test(m.innerText))
      .then(
        () => true,
        () => false,
      ),
  );
  await J(i => (ACT.off(i), fixup(), render()), id[2]);
  T('chi va in pausa lo sostituisce il computer', await fino(() => S.R.bet[2] !== null));
  await J(i => (ACT.off(i), fixup(), render()), id[2]);
  await p.clock.runFor(31000);
  T(
    'tempo scaduto: si gioca con la puntata di prima',
    await fino(() => S.R.p !== 'punta' && S.R.bet[0] === 100),
    await J(() => S.R.p + S.R.bet),
  );
  // chi finisce le fiches
  await J(() => {
    S.R.fi = [0, 5, 500, 500];
    S.R.mn = [];
    bjPunta(S.R);
    render();
  });
  T(
    'chi le finisce riparte con metà, una volta sola',
    await J(() => S.R.fi[0] === 500 && S.R.pr[0] === 500 && S.R.fi[1] === 505),
  );
  T(
    'e il telefono glielo dice',
    await F[0]
      .waitForFunction(() => /eccone altre 500/.test(m.innerText))
      .then(
        () => true,
        () => false,
      ),
  );
  await J(() => {
    S.R.giri = S.R.giro + 1;
    let k = 0;
    while (S.R.s !== 'fine' && k++ < 200) G.blackjack.end(S.R);
    render();
  });
  T(
    'vince chi ha più fiches, tolte quelle in prestito',
    await J(() => {
      const N = S.R.fi.map((x, i) => x - S.R.pr[i]),
        m = Math.max(...N);
      return [S.R.vince].flat().every(i => N[i] === m) && N.filter(x => x === m).length === [S.R.vince].flat().length;
    }),
    await J(() => JSON.stringify([S.R.vince, S.R.fi, S.R.pr])),
  );
  await p.clock.runFor(500);
  await p.screenshot({ path: OUT + 'blackjack_fine.png' });
  // misure
  for (const [w, h] of [
    [1366, 768],
    [1920, 1080],
    [820, 1180],
    [390, 844],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await J(w => {
      ACT.go('home');
      for (const n of ['Elio', 'Gaia', 'Massimiliano', 'Ivo', 'Lia', 'Nina'])
        if (!S.people.some(p => p.name === n)) entra(n, false);
      S.tema = w > 1500 ? 'light' : 'dark';
      S.tav = { blackjack: { n: 10 } };
      apri('blackjack');
      ACT.avvia();
      if (S.R.s === 'set') ACT.tavV();
      bjPunta(S.R);
      S.R.po.forEach((_, i) => S.R.bet[i] === null && bjMetti(S.R, i, 10 + i * 40));
      bjDai(S.R);
      avanti(S.R);
      render();
    }, w);
    await p.clock.runFor(700);
    await att(300);
    T(
      `${w}×${h}: niente fuori`,
      await J(
        w =>
          document.scrollingElement.scrollWidth <= innerWidth + 1 &&
          (w < 1000 || document.scrollingElement.scrollHeight <= innerHeight + 2),
        w,
      ),
    );
    await p.screenshot({ path: `${OUT}blackjack_${w}.png` });
  }
  console.log(`blackjack: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
