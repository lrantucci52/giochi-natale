// Quello che si vede è quello che si riceve: chi risponde a voce e poi collega il telefono, risposte alla stessa distanza,
// posto e premio a pari punti, tasti in vista col telefono sdraiato, aiuti delle carte che seguono le regole scelte.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
const tavolo = async (b, nomi, o = {}) => {
  const p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    F = {},
    entra = async (n, vp) => {
      const f = await L.phone(b, cod, n, { bot: false, vp });
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      return (F[n] = f);
    };
  for (const n of nomi) {
    const f = await entra(n, o.vp);
    await f.click('.edav .pri');
    await p.waitForFunction(n => S.people.some(x => x.name === n), n);
  }
  const testo = f => f.evaluate(() => document.querySelector('#m').innerText),
    aspetta = (f, x) =>
      f
        .waitForFunction(x => document.querySelector('#m').innerText.includes(x), x, { timeout: 7000 })
        .then(() => 1)
        .catch(() => 0),
    id = n => J(n => S.people.find(x => x.name === n).id, n);
  return { p, J, F, entra, testo, aspetta, id };
};
// chi risponde a voce collega il telefono quando la risposta è già sulla TV
const voce = async (b, g) => {
  const t = await tavolo(b, ['Ada', 'Bea']),
    { p, J, F } = t;
  await J(() => {
    entra('Luca', false);
    render();
  });
  const luca = await t.id('Luca');
  const vale = await J(g => {
    S.view = 'game';
    start(g);
    const R = S.R;
    ({ trivia: triAvanti, lingua: linAvanti, fake: fakAvanti })[g](R);
    // i due telefoni sbagliano
    const no = R.o.findIndex(x => x);
    for (const i of S.people.slice(0, 2)) ({ trivia: triRisponde, lingua: linRisponde, fake: fakRisponde })[g](R, i.id, no);
    ({ trivia: triSvela, lingua: linSvela, fake: fakSvela })[g](R);
    render();
    return g === 'fake' ? 1 : g === 'trivia' ? triVale(R) : linFrase(R).f;
  }, g);
  const app = () => p.innerText('#app');
  T(`${g}: sulla TV si può segnare Luca`, /Luca/.test(await app()));
  T(
    `${g}: la TV parla solo dei telefoni`,
    !/Non l’ha presa nessuno/.test(await app()) && /telefoni/.test(await app()),
    await app(),
  );
  const f = await t.entra('Luca');
  await f
    .locator('.edav button, .o button, .btn', { hasText: /Luca|Sono io|Sì/ })
    .first()
    .click()
    .catch(() => {});
  await p.waitForFunction(i => P(i).tel, luca, { timeout: 8000 }).catch(() => {});
  if (!(await J(i => !!P(i).tel, luca))) return T(`${g}: Luca collega il telefono`, 0, await t.testo(f));
  await att(400);
  T(`${g}: con il telefono collegato resta nell’elenco`, (await p.locator(`#app [data-v="${luca}"]`).count()) === 1);
  T(`${g}: il suo telefono non dice che non ha risposto`, await t.aspetta(f, 'Hai risposto a voce'), await t.testo(f));
  await p.locator(`#app [data-v="${luca}"]`).click();
  T(`${g}: segnato, il telefono lo dice`, await t.aspetta(f, 'Giusta!'));
  await f.screenshot({ path: OUT + `mostrato_${g}.png` });
  await J(g => (ACT[{ trivia: 'triA', lingua: 'linD', fake: 'fakA' }[g]](), render()), g);
  T(`${g}: prende i punti una volta sola`, (await J(i => S.R.pt[i], luca)) === vale, [vale, await J(() => S.R.pt)]);
  T(`${g}: gli altri restano a zero`, await J(() => S.people.slice(0, 2).every(x => !S.R.pt[x.id])));
  if (g === 'lingua')
    T('lingua: la traduzione non cancella la risposta giusta', await t.aspetta(f, `Giusta! +${vale}`), await t.testo(f));
  for (const x of [p, ...Object.values(F)]) await x.context().close();
};
const vicini = async b => {
  const t = await tavolo(b, ['Ada', 'Bea']),
    { p, J, F } = t;
  const caso = async (nome, c, a, z, chi, senza = 0) => {
    const r = await J(
      ([c, a, z, senza]) => {
        S.numS = senza;
        S.view = 'game';
        start('numero');
        const R = S.R,
          [A, B] = S.people.map(x => x.id);
        TESTI.numero[R.i] = { ...TESTI.numero[R.i], c, u: 'giorni' };
        R.v = { [A]: a, [B]: z };
        R.s = 2;
        ACT.numero();
        render();
        return [A, B].map(i => (R.sel.includes(i) ? 1 : 0)).join('');
      },
      [c, a, z, senza],
    );
    T(`più vicino, ${nome}`, r === chi, r);
  };
  await caso('3,9 e 8,1 su 6: pari', 6, 3.9, 8.1, '11');
  await caso('8,1 e 3,9 su 6: pari', 6, 8.1, 3.9, '11');
  await caso('un decimo sopra e sotto un milione: pari', 1048576, 1048575.9, 1048576.1, '11');
  await caso('numeri quasi uguali ma diversi', 6, 3.9, 8.1000001, '10');
  await caso('4 e 8 su 6: pari', 6, 4, 8, '11');
  await caso('un miliardo, uno in più: non è pari', 1e9, 1e9 - 1, 1e9 + 2, '10');
  // tutte le domande, tutte le distanze a un decimo: sempre pari
  const male = await J(() => {
    let n = 0;
    for (const { c } of TESTI.numero)
      for (let d = 1; d <= 50; d++) {
        const a = Math.round(c * 10 - d) / 10,
          z = Math.round(c * 10 + d) / 10,
          x = Math.abs(a - c),
          y = Math.abs(z - c);
        if (Math.abs(x - y) > Math.min(numSoffio(a, c), numSoffio(z, c))) n++;
      }
    return n;
  });
  T('più vicino, 50 distanze su ogni domanda: sempre pari', !male, male);
  await caso('senza superare, 3,9 e 8,1: solo il primo', 6, 3.9, 8.1, '10', 1);
  await caso('senza superare, 1 e 6,1: vince 1', 6, 1, 6.1, '10', 1);
  T(
    'senza superare: il telefono dice perché',
    (await t.aspetta(F.Ada, 'senza superare 6')) && (await t.aspetta(F.Bea, 'Hai superato')),
  );
  T('senza superare: la TV segna chi è andato oltre', (await p.locator('.riganum .oltre').count()) === 1);
  await p.screenshot({ path: OUT + 'mostrato_numero.png' });
  // posto, podio, elenco e premio
  await J(() => (entra('Ciro', false), entra('Dora', false), render()));
  for (const [P4, posti, premi] of [
    [[4, 5, 5, 3], '2113', '2331'],
    [[5, 4, 4, 3], '1223', '3221'],
    [[5, 0, 5, 0], '1-1-', '3030'],
  ]) {
    const r = await J(V => {
      S.svago.trivia = false;
      start('trivia');
      const R = S.R,
        id = S.people.map(x => x.id),
        prima = S.people.map(x => x.pts);
      id.forEach((i, k) => (R.pt[i] = V[k]));
      premia(R);
      Podio.salta?.();
      render();
      return {
        posti: id.map(i => (R.pt[i] ? posto(R, i) : '-')).join(''),
        premi: S.people.map((x, k) => x.pts - prima[k]).join(''),
        tel: id.map(i => G.trivia.tel(R, i).t),
      };
    }, P4);
    T(`punti ${P4.join(' ')}: il posto scritto è quello del premio`, r.posti.startsWith(posti) && r.premi === premi, r);
  }
  for (const x of [p, ...Object.values(F)]) await x.context().close();
};
// la Roulette russa col telefono sdraiato: i due tasti interi e in vista appena tocca a te
const sdraiato = async (b, vp) => {
  const t = await tavolo(b, ['Ada'], { vp }),
    { p, J, F } = t;
  await J(() => {
    entra('Bea', false);
    S.view = 'game';
    start('russa');
    const R = S.R,
      i = S.people[0].id;
    R.ha = i;
    ACT.rulA(R.mosse);
    G.russa.end(R);
    render();
  });
  const nome = `roulette russa ${vp.width}×${vp.height}`;
  await F.Ada.waitForFunction(() => [...document.querySelectorAll('.rultasti .btn')].some(x => /Passo/.test(x.innerText)), null, {
    timeout: 6000,
  }).catch(() => {});
  await att(300);
  const r = await F.Ada.evaluate(() =>
    [...document.querySelectorAll('.rultasti .btn')].map(x => {
      const q = x.getBoundingClientRect();
      return [x.innerText.trim(), Math.round(q.top), Math.round(q.bottom), Math.round(q.height), innerHeight];
    }),
  );
  T(`${nome}: i due tasti interi senza scorrere`, r.length === 2 && r.every(x => x[1] >= 0 && x[2] <= x[4] && x[3] >= 44), r);
  await att(1600); // finisce il lampo «Tocca a te!»
  await F.Ada.screenshot({ path: `${OUT}mostrato_russa_${vp.width}.png` });
  for (const x of [p, F.Ada]) await x.context().close();
};
// il foglio delle carte, aperto dal telefono, con le regole di partenza e con le altre
const aiuti = async (b, casi) => {
  const t = await tavolo(b, ['Ada']),
    { p, J, F } = t;
  await J(() => (['Bea', 'Ciro', 'Dora', 'Elio', 'Fabio'].forEach(n => entra(n, false)), render()));
  for (const [g, re, si, no, n] of casi) {
    // il telefono lascia le carte di prima: se no si legge il foglio della partita già finita
    await J(() => ((S.view = 'home'), (S.R = null), render()));
    await F.Ada.waitForFunction(() => !schermo.g && !document.querySelector('.aiutoc'), null, { timeout: 8000 }).catch(() => {});
    await J(
      ([g, re, n]) => {
        S.people.forEach((x, k) => (x.off = k >= n));
        S.tav = { [g]: { ...re, n } };
        S.view = 'game';
        start(g);
        const R = S.R;
        if (R.s === 'set') {
          const a = S.people[0].id;
          if (!R.po.includes(a)) R.po[0] = a;
          tavVia(R);
        }
        // le fasi che danno le carte passano da sole
        for (let k = 0; k < 9 && !G[g].tel(R, S.people[0].id).aiuto; k++) G[g].end(R);
        render();
      },
      [g, re, n],
    );
    const nome = `${g} in ${n} ${JSON.stringify(re)}`,
      f = F.Ada,
      tasto = f.locator('#m .sm2:not(.occhio)').first();
    if (
      !(await tasto.waitFor({ timeout: 6000 }).then(
        () => 1,
        () => 0,
      ))
    ) {
      T(nome + ': il foglio c’è', 0, await t.testo(f));
      continue;
    }
    // se tocca a chi non ha telefono, quello di Ada passa a lui
    const mio = f.locator('#m .btn', { hasText: 'Sono ' });
    // finché si danno le carte la pagina cambia, o il telefono passa di mano: si tocca di nuovo
    for (let k = 0; k < 8 && !(await f.locator('.aiutoc').count()); k++)
      await (await att(250), (await mio.count()) ? mio : tasto).tap({ timeout: 700 }).catch(() => {});
    const x = await f.locator('.aiutoc').innerText();
    const male = [
      ...si.filter(s => !x.includes(s)).map(s => 'manca ' + s),
      ...no.filter(s => x.includes(s)).map(s => 'non vale ' + s),
    ];
    if (/undefined|null|false/.test(x)) male.push('parole del codice');
    T(nome, !male.length, male);
    await att(900);
    await f.screenshot({ path: OUT + `mostrato_${g}_${n}_${Object.values(re).join('')}.png`, fullPage: true });
    await f.locator('.aiutoc .btn').first().tap();
  }
  for (const x of [p, F.Ada]) await x.context().close();
};
const CASI = [
  [
    'uno',
    { sf: 2, du: 4, r22: 0, r44: 0 },
    ['Sempre, e nessuno', 'Peschi 4 carte'],
    ['Non ci credo', 'Peschi 2 carte', 'Rispondere', 'se non risponde'],
    2,
  ],
  [
    'uno',
    { sf: 0, du: 2, r22: 1, r44: 1, sz: 1 },
    ['Non ci credo', 'Peschi 2 carte', 'Con un altro +2', 'Il 7'],
    ['Sempre, e nessuno'],
    3,
  ],
  ['uno', { sf: 1, id: 1, fi: 1, ob: 1, m: 200 }, ['Solo se non hai', 'Carta identica', '50 punti'], ['Non ci credo', 'Il 7'], 3],
  ['briscola', {}, ['Fai più punti degli altri due'], ['61 punti', 'I segni'], 3],
  ['briscola', {}, ['61 punti su 120'], ['I segni'], 2],
  ['briscola', {}, ['61 punti su 120', 'I segni'], [], 4],
  ['tressette', { acc: 2 }, ['le accuse non valgono'], ['Napoletana', 'Busso'], 2],
  ['tressette', { acc: 0, seg: 1 }, ['Napoletana', 'Busso'], ['non valgono'], 4],
];
const CASI2 = [
  ['poker', {}, ['in due il mazziere'], ['dei due dopo'], 2],
  ['poker', {}, ['dei due dopo il mazziere'], ['in due il mazziere'], 3],
  ['scopa', { as: 0, nap: 0, rb: 0 }, ['Settebello'], ['Napola', 'Re bello', 'piglia tutto'], 2],
  ['scopa', { as: 1, nap: 1, rb: 1 }, ['Napola', 'Re bello', 'non è mai scopa'], [], 2],
  ['burraco', { ga: 0 }, ['Burraco pulito'], ['Semipulito', 'Reale'], 2],
  ['burraco', { ga: 1 }, ['Semipulito', 'Super', 'Reale'], [], 2],
  ['bugia', { va: 0, pe: 't' }, ['Il tamburo'], ['Diavolo', 'Boss', 'spara'], 3],
  ['bugia', { va: 2, pe: 2 }, ['Boss', 'Caos', 'spara a chi vuole'], ['Diavolo', 'Il tamburo'], 3],
  ['bugiad', { va: 0 }, ['uno su sei', 'Un dado su sei'].slice(1), ['Esatto!', 'un dado su tre'], 3],
  ['bugiad', { va: 1 }, ['Esatto!', 'un dado su tre'], ['Un dado su sei'], 3],
  ['blackjack', { pg: 1, resa: 1, ra: 1 }, ['120 su 100', 'Mi arrendo', '9, 10 o 11'], ['150 su 100'], 2],
  ['blackjack', { pg: 0, resa: 0, ra: 0 }, ['150 su 100'], ['120 su 100', 'Mi arrendo'], 2],
];
// chi comanda va avanti dal telefono senza aprire «Comandi»: il tasto rosso della TV è in vista in fondo, con sopra chi l'ha detta a voce
const avanti = async b => {
  const t = await tavolo(b, ['Ada', 'Bea'], { vp: { width: 375, height: 553 } }),
    { p, J, F } = t,
    f = F.Ada,
    vede = () =>
      f.evaluate(() => {
        const e = document.querySelector('.vaiora .kp'),
          r = e?.getBoundingClientRect(),
          x = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return r ? { t: e.textContent, si: r.top >= 0 && r.bottom <= innerHeight && e.contains(x) } : null;
      });
  await J(() => {
    entra('Luca', false);
    Comando.admin();
    render();
  });
  T('avanti: comanda Ada', (await J(() => name(Comando.admin()))) === 'Ada');
  for (const g of ['fake', 'trivia', 'lingua']) {
    await J(g => {
      S.view = 'game';
      start(g);
      const R = S.R;
      ({ trivia: triAvanti, lingua: linAvanti, fake: fakAvanti })[g](R);
      render();
    }, g);
    await att(500);
    T(`${g}: finché non ha risposto non c'è`, !(await vede()));
    await J(g => {
      const R = S.R,
        no = R.o.findIndex(x => x);
      for (const i of S.people.slice(0, 2)) ({ trivia: triRisponde, lingua: linRisponde, fake: fakRisponde })[g](R, i.id, no);
      ({ trivia: triSvela, lingua: linSvela, fake: fakSvela })[g](R);
      render();
    }, g);
    await f.waitForSelector('.vaiora', { timeout: 6000 }).catch(() => {});
    const k = await J(() => Comando.firma());
    // un tocco dato alla risposta di prima non salta il risultato
    await f.evaluate(() => document.querySelector('.vaiora .kp')?.click());
    await att(350);
    T(`${g}: un tocco troppo presto non salta il risultato`, (await J(() => Comando.firma())) === k);
    for (const vp of [
      { width: 375, height: 553 },
      { width: 320, height: 460 },
      { width: 667, height: 331 },
    ]) {
      await f.setViewportSize(vp);
      await f.evaluate(() => scrollTo(0, 0));
      await att(250);
      const v = await vede();
      T(`${g}: «${v?.t}» in vista a ${vp.width}×${vp.height}`, v?.si, v);
    }
    await f.setViewportSize({ width: 375, height: 553 });
    const luca = f.locator('.vai button', { hasText: 'Luca' });
    await luca.click();
    await f.waitForSelector('.vai .kc[aria-pressed=true]', { timeout: 5000 }).catch(() => {});
    T(`${g}: Luca segnato da qui`, (await luca.getAttribute('aria-pressed')) === 'true');
    T(`${g}: a Bea non compare`, !(await F.Bea.evaluate(() => document.querySelector('.vai'))));
    await f.locator('.vaiora .kp').click();
    await att(500);
    T(`${g}: poi si va avanti`, (await J(() => Comando.firma())) !== k);
    T(`${g}: Luca ha i suoi punti`, await J(() => S.R.pt[S.people.find(x => x.name === 'Luca').id] > 0));
  }
};
(async () => {
  const b = await L.chromium.launch();
  // corsie separate: ognuna ha la sua TV e i suoi telefoni
  const corsie = [
    async () => (await voce(b, 'trivia'), await voce(b, 'lingua'), await voce(b, 'fake')),
    async () => {
      await vicini(b);
      for (const [width, height] of [
        [844, 390],
        [568, 320],
        [667, 375],
        [390, 844],
        [320, 568],
      ])
        await sdraiato(b, { width, height });
    },
    () => avanti(b),
    () => aiuti(b, CASI),
    () => aiuti(b, CASI2),
  ];
  await Promise.all(corsie.map(f => f().catch(e => note('FALLITO', e.stack || e))));
  await b.close();
  console.log(L.err.length ? `ERRORI ${L.err.length}` : `TUTTO BENE: ${ok} prove`);
  process.exit(L.err.length ? 1 : 0);
})();
