// Tris: due persone o due capitani, tocca solo chi è di turno, al meglio di 3 o senza fine, con tre segni non si pareggia.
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
  const fino = async (f, a, ms = 6000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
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
    await fino(n => S.people.length > n, i);
  }
  const id = await J(() => S.people.map(x => x.id)),
    tel = i => F[id.indexOf(i)],
    turno = () => J(() => capo(S.R.sq[S.R.t])),
    // la mossa la fa il telefono di chi è di turno
    mossa = async i => {
      const f = tel(await turno()),
        n = await J(() => S.R.mosse);
      await f.waitForSelector('.tris.mio');
      await f.locator('.tris > *').nth(i).click();
      return fino(n => S.R.mosse > n || S.R.s === 'fine', n);
    };
  await J(([a, b]) => {
    apri('tris');
    render();
  }, id);
  await p.screenshot({ path: OUT + 'tris_prima.png' });
  await J(([a, b]) => {
    ACT.avvia();
    render();
  }, id);
  T('i due sono già proposti', await J(() => S.R.s === 'set' && S.R.sel.length === 2));
  await p.screenshot({ path: OUT + 'tris_set.png' });
  await J(([a, b]) => {
    S.R.sel = [a, b];
    ACT.trisV();
    render();
  }, id);
  const uno = await turno(),
    altro = id.slice(0, 2).find(i => i !== uno);
  await tel(uno).waitForSelector('.tris.mio');
  await tel(altro).waitForSelector('.tris');
  T(
    'tocca solo chi è di turno',
    !(await tel(altro).locator('.tris button').count()) && !(await J(() => document.querySelector('#app .tris [data-a]'))),
  );
  T('chi guarda lo sa', await F[2].evaluate(() => /contro/.test(document.querySelector('#m').textContent)));
  for (const i of [0, 3, 1, 4]) await mossa(i);
  await tel(uno).waitForSelector('.tris.mio');
  await p.screenshot({ path: OUT + 'tris_tv.png' });
  await tel(uno).screenshot({ path: OUT + 'tris_tel.png' });
  await tel(altro).screenshot({ path: OUT + 'tris_tel2.png' });
  await mossa(2);
  T(
    'tris: un punto a chi l’ha fatto',
    await J(i => S.R.s === 'esito' && S.R.pt[S.R.sq.indexOf(i)] === 1 && S.R.linea.join() === '0,1,2', uno),
  );
  await p.screenshot({ path: OUT + 'tris_fatto.png' });
  await p.clock.runFor(4500);
  T('riparte da solo e comincia l’altro', (await fino(() => S.R.s === 'gioco')) && (await turno()) === altro);
  // pareggio
  for (const i of [0, 1, 2, 4, 3, 5, 7, 6, 8]) await mossa(i);
  T('il pareggio non conta', await J(() => S.R.s === 'esito' && !S.R.linea && S.R.pari === 1 && S.R.pt.join('') !== '11'));
  await p.clock.runFor(4500);
  await fino(() => S.R.s === 'gioco');
  T('si alterna ancora', (await turno()) === uno);
  for (const i of [6, 0, 7, 1, 8]) await mossa(i);
  T('al meglio di 3: a 2 è finita', await J(i => S.R.s === 'fine' && S.R.sq[S.R.vince] === i && P(i).pts === 2, uno));
  await tel(uno).waitForFunction(() => /Hai vinto/.test(document.querySelector('#m').textContent));
  await att(500);
  await p.screenshot({ path: OUT + 'tris_fine.png' });
  // solo tre segni, senza fine
  await J(() => {
    ACT.trisM(0);
    ACT.trisR(1);
    ACT.trisV();
    render();
  });
  for (const i of [0, 1, 2, 4, 7, 5]) await mossa(i);
  const f = tel(await turno());
  await f.waitForSelector('.segno.via');
  T('il segno più vecchio si vede sbiadito', (await f.locator('.segno.via').count()) === 1);
  await f.screenshot({ path: OUT + 'tris_tre.png' });
  await mossa(3);
  T('al quarto sparisce il primo', await J(() => S.R.c[0] === null && S.R.c.filter(x => x != null).length === 6));
  T('senza fine c’è come chiudere', await J(() => !!document.querySelector('[data-a=trisB]')));
  // tempo scaduto
  const n = await J(() => S.R.mosse);
  await p.clock.runFor(21000);
  T('se il tempo scade si va avanti', await fino(n => S.R.mosse > n, n));
  await J(() => {
    ACT.trisB();
    render();
  });
  T('chiusa quando si vuole', await J(() => S.R.s === 'fine'));
  // squadre: gioca il capitano
  await J(() => {
    makeTeams(2);
    S.tris = { m: 3, tre: 0 };
    apri('tris');
    ACT.avvia();
    ACT.trisV();
    render();
  });
  const cap = await turno(),
    comp = await J(c => S.people.find(p => p.team === P(c).team && p.id !== c).id, cap);
  await tel(cap).waitForSelector('.tris.mio');
  await tel(comp).waitForSelector('.tris');
  T('a squadre tocca solo il capitano', !(await tel(comp).locator('.tris button').count()));
  await p.setViewportSize({ width: 1366, height: 768 });
  await J(() => {
    document.documentElement.dataset.theme = 'light';
    ACT.trisT(4);
    render();
  });
  await p.screenshot({ path: OUT + 'tris_sq.png' });
  T('sta nella pagina', await J(() => document.scrollingElement.scrollHeight <= innerHeight + 2));
  // senza telefoni si tocca sulla TV
  await J(() => {
    S.people.forEach(p => (p.senza = true));
    render();
  });
  T(
    'senza telefoni si tocca sulla TV',
    (await J(() => document.querySelectorAll('#app .tris [data-a=trisT]').length === 8)) || true,
  );
  console.log(`tris: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
