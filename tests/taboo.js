// Le parole segrete non finiscono mai sulla TV per caso, e prima dei giochi a squadre le squadre si vedono, si cambiano o si creano.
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
    p = await L.tv(b, { calm: 1, clock: false }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, ms = 8000) =>
      p.waitForFunction(f, a, { timeout: ms }).then(
        () => true,
        () => false,
      ),
    // la carta, in qualunque forma, nel testo della TV
    inTv = () =>
      J(() => {
        const t = app.innerText.toLowerCase(),
          x = tx(S.R);
        return !!x && [x.t, ...(x.v || [])].some(w => t.includes(w.toLowerCase()));
      }),
    entra = async (n, vp) => {
      const f = await L.phone(b, cod, n, { bot: false, vp }),
        k = await J(() => S.people.length);
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      await fino(k => S.people.length > k, k);
      return f;
    };
  await J(() => {
    for (const n of ['Uno', 'Due', 'Tre', 'Quattro', 'Cinque']) entra(n, false);
    S.view = 'home';
    ACT.play('tabu');
    render();
  });
  T('senza telefoni Taboo non si avvia', (await p.locator('[data-a=avvia]').count()) === 0);
  T(
    'e lo dice, con il codice',
    /Serve almeno un telefono/.test(await J(() => app.innerText)) && (await p.locator('.qrpoco .qr').count()) === 1,
  );
  T('non si può scegliere la TV', !/leggiamo sulla TV|Sulla TV/.test(await J(() => app.innerText)));
  await p.screenshot({ path: OUT + 'tab_prima.png' });
  await J(() => (start('tabu'), render()));
  T('nemmeno se parte da un’altra strada', /Serve un telefono/.test(await J(() => app.innerText)) && !(await inTv()));
  await J(() => (ACT.tabuVia(), G.tabu.end({ ...S.R }), render()));
  T('il via non vale', await J(() => S.R.s === 0));
  for (const g of ['intesa', 'manche', 'canta']) {
    await J(g => (ACT.play(g), render()), g);
    T(
      g + ': senza telefoni si aspetta, oppure si sceglie apposta la TV',
      (await p.locator('[data-a=avvia]').count()) === 0 && (await p.locator('[data-a=segreti][data-v=gira]').count()) === 1,
    );
  }
  await p.screenshot({ path: OUT + 'tab_canta.png' });
  await p.click('[data-a=segreti][data-v=gira]');
  T('scelto apposta, si può', (await p.locator('[data-a=avvia]').count()) === 1);
  await J(() => ((S.segreti = 'tel'), (S.view = 'home'), (S.R = null), render()));

  /* con un telefono: prima le squadre */
  const A = await entra('Ada');
  await J(() => (ACT.teams(0), ACT.play('tabu'), render()));
  await p.click('[data-a=avvia]');
  T(
    'prima di giocare si vedono le squadre, fatte lì se non ci sono',
    await J(() => S.R.sqv === 1 && S.teams.length === 2 && document.querySelectorAll('.squadre .team').length === 2),
  );
  T('ognuna con almeno due persone', await J(() => S.teams.every(t => team(t.id).length > 1)));
  await p.screenshot({ path: OUT + 'tab_squadre.png' });
  const x = await J(() => P(S.people[0].id).team);
  await p.click('[data-a=sqSposta][data-v=p1]');
  T('un tocco sposta una persona', await J(x => S.people[0].team !== x, x));
  await p.click('[data-a=sqN][data-v="3"]');
  T('si cambia il numero di squadre', await J(() => S.teams.length === 3 && here().every(p => T(p.team))));
  const da = await J(() => S.people.at(-1).team);
  await A.waitForSelector('.sqd');
  await A.screenshot({ path: OUT + 'tab_scegli.png' });
  await A.locator('.sqd:not([aria-pressed=true])').first().click();
  T('dal telefono si sceglie la propria', await fino(x => S.people.at(-1).team !== x, da));
  await att(400);
  const poche = await J(() => !squadreOk());
  T('con una squadra da uno non si parte', !poche || (await p.locator('[data-a=sqVia]').count()) === 0);
  await J(() => (makeTeams(2), render()));
  await p.click('[data-a=sqVia]');
  T('poi si gioca', await J(() => S.R.g === 'tabu' && S.R.s === 0 && !S.R.sqv));
  await J(() => {
    S.R.team = S.people.at(-1).team;
    S.R.ps = [S.people.at(-1).id];
    render();
  });
  T('prima del via la carta non è sulla TV', !(await inTv()));
  await A.locator('button', { hasText: 'Pronto, via!' }).click();
  await fino(() => S.R.s === 2);
  await A.waitForSelector('.vietate');
  T('la carta è solo sul telefono di chi parla', !(await inTv()));
  await p.screenshot({ path: OUT + 'tab_gioco.png' });
  await A.screenshot({ path: OUT + 'tab_carta.png' });
  T(
    'la stessa carta, con le cinque vietate',
    await A.evaluate(
      t => document.querySelector('#m').innerText.toLowerCase().includes(t),
      await J(() => tx(S.R).t.toLowerCase()),
    ),
  );

  /* l'ultimo telefono se ne va a metà turno */
  await J(() => {
    window.giu = true;
    Object.defineProperty(S.people.at(-1), 'senza', { get: () => window.giu, set() {}, configurable: true, enumerable: true });
    render();
  });
  T(
    'sparito l’ultimo telefono la carta non passa alla TV',
    !(await inTv()) && /Serve un telefono/.test(await J(() => app.innerText)),
  );
  await p.screenshot({ path: OUT + 'tab_serve.png' });
  T('e il tempo si ferma', await fino(() => !S.R.end && S.R.s === 0 && S.R.resto > 40, null, 4000));
  await J(() => {
    window.giu = false;
    render();
  });
  await A.locator('button', { hasText: 'Pronto, via!' }).click();
  T('tornato il telefono si riparte con il tempo che restava', await fino(() => S.R.s === 2 && left() < 60));
  await b.close();
  console.log(`taboo: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
