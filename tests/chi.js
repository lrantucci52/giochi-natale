// Indovina chi?: 50 personaggi uguali per tutti, scelta segreta, scacchiera presa da quei 50, disegni, senza telefono sulla TV, segreti mai mostrati.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, ms = 6000, a) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    };
  const F = [];
  for (const [i, n] of ['Ada', 'Bea'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  T('due telefoni', await fino(() => S.people.length === 2));
  await J(() => {
    entra('Ciro', false); // senza telefono
    S.chiMiei = ['Zia <b>Pina</b>', 'Prof di latino'];
    apri('chi');
    render();
  });
  await p.click('[data-a=avvia]');
  await J(() => {
    S.R.modo = 'pers';
    S.R.sel = S.people.map(p => p.id);
    S.chiQ = 24;
    render();
  });
  await p.screenshot({ path: OUT + 'chi_set.png' });
  await L.premi(p, 'chiG');
  const rosa = () => p.locator('.n50 .casella b').allInnerTexts();
  const prima = await rosa();
  T(
    'la TV mostra 50 personaggi diversi, con i vostri',
    prima.length === 50 && new Set(prima).size === 50 && prima.includes('Prof di latino'),
  );
  await L.premi(p, 'chiAl');
  const R50 = await rosa();
  T('se ne chiedono altri 50', R50.filter(x => !prima.includes(x)).length > 40);
  await p.screenshot({ path: OUT + 'chi_rosa.png' });
  for (const f of F) await f.waitForSelector('.facce svg');
  await att(300);
  for (const [i, f] of F.entries())
    T(`telefono ${i}: gli stessi 50`, (await f.locator('.faccia b').allInnerTexts()).join() === R50.join());
  T('senza codice dentro', R50.includes('Zia <b>Pina</b>'));
  await F[0].screenshot({ path: OUT + 'chi_tel1.png' });
  await F[1].screenshot({ path: OUT + 'chi_tel1p.png' });
  await F[0].locator('.faccia').nth(7).click(); // lo stesso: va bene
  await F[1].locator('.faccia').nth(20).click();
  // chi non ha il telefono sceglie su quello di un altro, che prima ha scelto per sé. Sulla TV mai
  T('sulla TV non si sceglie', (await p.locator('[data-a=chiAp],[data-a=chiK]').count()) === 0);
  let g;
  for (let k = 0; k < 40 && !g; k++) {
    for (const f of F) if (await f.locator('.btn', { hasText: 'Sono Ciro' }).count()) g = f;
    await att(100);
  }
  T('un telefono si presta', !!g);
  await g.screenshot({ path: OUT + 'chi_presta.png' });
  await p.screenshot({ path: OUT + 'chi_presta_tv.png' });
  await g.locator('.btn', { hasText: 'Sono Ciro' }).click();
  await g.locator('.faccia').nth(7).click();
  T('scelto sul telefono prestato', await fino(() => S.R.sc[S.people[2].id] != null));
  await g.locator('.btn', { hasText: 'Ne voglio un altro' }).click();
  T('si può cambiare', await fino(() => S.R.sc[S.people[2].id] == null));
  await g.locator('.btn', { hasText: 'Sono Ciro' }).count(); // resta nelle sue mani
  await g.locator('.faccia').nth(7).click();
  await g.locator('.btn', { hasText: 'Fatto' }).click();
  T('poi il telefono torna suo', await fino(() => !S.R.pren));
  await F[0].waitForSelector('.faccione'); // chi ha prestato il telefono rivede il suo
  await F[0].screenshot({ path: OUT + 'chi_tel3.png' });
  T('tutti pronti', await fino(() => S.R.sq.every(i => S.R.sc[i] != null)));
  T(
    'la TV non segna chi è stato scelto',
    await J(() => new Set([...document.querySelectorAll('.n50 .casella')].map(x => x.className)).size === 1),
  );
  await F[1].locator('.btn', { hasText: 'Ne voglio un altro' }).click();
  await F[1].locator('.faccia').nth(30).click();
  T('si cambia finché non si comincia', await fino(() => S.R.sc[S.people[1].id] === S.R.rosa[30]));
  await att(200);
  await p.screenshot({ path: OUT + 'chi_pronti.png' });
  await L.premi(p, 'chiVia');
  const c = await J(() => ({
    n: S.R.c.length,
    diversi: new Set(S.R.c.map(x => x.t)).size,
    dai50: S.R.c.every(x => S.R.rosa.includes(x.k)),
    seg: S.R.sq.every(i => S.R.c[S.R.seg[i]].k === S.R.sc[i]),
    miei: S.R.c.filter(x => typeof x.k === 'string').length,
    donne: S.R.c.filter(x => TESTI.chi[x.k]?.d).length,
    cat: Math.max(...CAMPI.map((_, i) => S.R.c.filter(x => x.c === i).length)),
  }));
  T(
    '24 caselle diverse con dentro i segreti e i vostri',
    c.n === 24 && c.diversi === 24 && c.seg && c.dai50 && c.miei === 2,
    JSON.stringify(c),
  );
  T('almeno sette donne, al massimo sei per categoria', c.donne >= 7 && c.cat <= 6);
  await p.screenshot({ path: OUT + 'chi_gioco.png' });
  // un turno dal telefono
  const chi = async () => J(() => S.people.findIndex(p => p.id === chiTurno(S.R)));
  for (let g = 0; g < 3 && (await chi()) !== 0; g++) {
    await L.premi(p, 'chiR', '0');
    await J(() => (ACT.chiN(), render({}))); // chi abbassa le caselle dal telefono ha lì il suo «Fatto»
  }
  await L.premi(p, 'chiR', '1');
  await F[0].waitForSelector('.facce');
  // due qualsiasi, ma non quello da indovinare
  const giu = await J(() => [2, 5, 7].filter(i => i !== S.R.seg[dopo(S.R, S.people[0].id)]).slice(0, 2));
  for (const i of giu) await F[0].locator('.faccia').nth(i).click();
  T('abbassa dal telefono', await fino(() => S.R.via[S.people[0].id].length === 2));
  await att(200);
  await F[0].screenshot({ path: OUT + 'chi_tel4.png' });
  await p.screenshot({ path: OUT + 'chi_gioco2.png' });
  await F[0].click('.btn.sotto');
  T('e passa il turno', await fino(() => S.R.f === 'chiede' && S.R.t !== S.R.sq.indexOf(S.people[0].id)));
  for (let g = 0; g < 3 && (await chi()) !== 0; g++) {
    await L.premi(p, 'chiR', '0');
    await J(() => (ACT.chiN(), render({}))); // chi abbassa le caselle dal telefono ha lì il suo «Fatto»
  }
  await F[0].locator('.btn', { hasText: 'Diciamo il nome' }).click();
  await F[0].waitForSelector('.facce');
  const bersaglio = await J(() => S.R.c[S.R.seg[dopo(S.R, S.people[0].id)]].t);
  await F[0].locator('.faccia', { hasText: bersaglio }).first().click();
  T('prima di rispondere si conferma', await J(() => S.R.f === 'tenta'));
  await F[0].click('.btn.sotto');
  T('indovinato', await fino(() => S.R.f === 'esito' && S.R.vinti.length === 1));
  await p.screenshot({ path: OUT + 'chi_esito.png' });
  await L.premi(p, 'chiN');
  for (let g = 0; g < 4 && (await J(() => S.R.s !== 'fine')); g++) {
    await L.premi(p, 'chiR', '0');
    await J(() => (ACT.chiN(), render({}))); // chi abbassa le caselle dal telefono ha lì il suo «Fatto»
  }
  T('fine e punti', await J(() => S.R.s === 'fine' && S.people[0].pts === 3));
  await att(300);
  await p.screenshot({ path: OUT + 'chi_fine.png' });
  for (const [i, f] of F.entries()) {
    const l = await f.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    T('telefono ' + i + ' niente esce di lato', l <= 0, String(l));
  }
  await b.close();
  console.log(`chi: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
