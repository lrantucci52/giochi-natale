// Pausa della partita, pausa da sola di chi si scollega, voto agli sgoccioli, «Tocca a te» e colore dello schermo del telefono.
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
    p = await L.tv(b, { calm: 1, clock: false }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, ms = 8000) =>
      p.waitForFunction(f, a, { timeout: ms }).then(
        () => true,
        () => false,
      ),
    F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Dino', 'Elsa'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, light: i === 1, vp: i === 1 ? { width: 320, height: 568 } : undefined });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  const [A, B, C, D, E] = F,
    id = await J(() => S.people.map(x => x.id)),
    legge = (f, t, dove = 'body') =>
      f
        .waitForFunction(([t, d]) => document.querySelector(d)?.innerText.includes(t), [t, dove], { timeout: 8000 })
        .then(
          () => true,
          () => false,
        ),
    tocca = (f, t) => f.locator('button:visible', { hasText: t }).first().click({ timeout: 5000 });

  /* la partita in pausa */
  await J(([a, b]) => {
    start('disegna');
    S.R.ps = [b];
    render();
  }, id);
  T(
    'chi è di turno vede il lampo «Tocca a te»',
    await B.waitForSelector('.lampo', { timeout: 6000 }).then(
      () => true,
      () => false,
    ),
  );
  T('gli altri no', !(await C.locator('.lampo').count()));
  await B.screenshot({ path: OUT + 'pau_lampo.png' });
  T('senza tempo non c’è il tasto Pausa', !(await J(() => !!document.querySelector('#top [data-a=pausa]'))));
  await B.locator('.o button').first().click();
  await fino(() => S.R.s === 'disegna');
  T('con il tempo c’è', await fino(() => !!document.querySelector('#top [data-a=pausa]')));
  await p.screenshot({ path: OUT + 'pau_tasto.png' });
  await p.click('#top [data-a=pausa]');
  const r0 = await J(() => S.R.rest);
  T('la TV si copre', await J(() => !document.querySelector('#inpausa').hidden && inPausa()));
  T('i telefoni anche', (await legge(B, 'Si riparte tra poco', '#velo')) && (await legge(C, 'Si riparte tra poco', '#velo')));
  T('chi comanda può riprendere', await legge(A, 'Riprendi', '#velo'));
  await p.screenshot({ path: OUT + 'pau_tv.png' });
  await att(1200);
  await A.screenshot({ path: OUT + 'pau_admin.png' });
  await B.screenshot({ path: OUT + 'pau_tel.png' });
  T(
    'in pausa nessun telefono fa niente',
    await J(i => {
      Tel.fai(P(i).tel, S.phones[P(i).tel], { t: 'act', k: Tel.schermo(P(i).tel).k, a: 'disOk', v: '' });
      Tel.fai(P(i).tel, S.phones[P(i).tel], { t: 'riprendi' });
      return S.R.s === 'disegna' && inPausa();
    }, id[1]),
  );
  await att(1500);
  T('il tempo resta fermo', await J(r => S.R.rest === r, r0));
  // aprire e chiudere un pannello non deve far ripartire il tempo, e nemmeno ricaricare la pagina
  await J(() => (ACT.side('people'), render(), ACT.side(), render()));
  T('un pannello aperto e chiuso non fa ripartire', await J(() => inPausa() && !S.R.end));
  await p.reload();
  await fino(() => typeof S !== 'undefined' && S.R);
  T('ricaricare la pagina nemmeno', await J(() => inPausa() && !document.querySelector('#inpausa').hidden));
  await A.locator('#velo button').click();
  T('riprende dal telefono di chi comanda', await fino(() => !inPausa() && S.R.end > 0));
  T('i telefoni si scoprono', await B.waitForFunction(() => document.querySelector('#velo').hidden).then(() => true));

  /* voto: quando manca la minoranza parte il tempo */
  await J(id => {
    start('mai');
    apriVoto(S.R, {
      t: 'Prova',
      who: id,
      o: [
        ['a', 'Sì'],
        ['b', 'No'],
      ],
    });
    S.R.b.prova = 1;
    window.esito = 0;
    G.mai.chiuso = (R, b) => (window.esito = Object.keys(b.v).length);
    votato(id[0], 'a');
    votato(id[1], 'a');
    render();
  }, id);
  T('con due voti su cinque si aspetta', await J(() => !S.R.end));
  await J(i => (votato(i, 'b'), render()), id[2]);
  T('con tre partono venti secondi', await J(() => S.R.b.corre === 1 && S.R.end - Date.now() > 18000));
  await p.screenshot({ path: OUT + 'pau_voto.png' });
  await J(() => (S.R.end = Date.now() + 700));
  T('e poi il voto si chiude da solo', await fino(() => window.esito === 3 && !S.R.b && !S.R.end));

  /* chi si scollega va in pausa da solo e rientra da solo */
  await J(() => {
    ACT.home?.();
    S.view = 'home';
    S.R = null;
    S.people[4].pts = 7;
    render();
  });
  await E.context().setOffline(true);
  await E.evaluate(() => (window.WebSocket = null)).catch(() => {});
  await E.close();
  await att(600); // l'ultimo messaggio può essere ancora in viaggio
  await J(i => {
    Tel.da = 0;
    Tel.live[P(i).tel].last = Date.now() - 61000;
  }, id[4]);
  T(
    'dopo un minuto va in pausa',
    await fino(i => P(i).off && P(i).auto === 1, id[4], 4000),
    await J(
      i =>
        JSON.stringify([
          Tel.su,
          P(i),
          Date.now() - Tel.live[P(i).tel]?.last,
          Date.now() - Tel.da,
          shotOn,
          presenti().length,
          fermo,
        ]),
      id[4],
    ),
  );
  await J(i => {
    ritorna(P(i));
    render();
  }, id[4]);
  T('quando torna rientra, con i suoi punti', await J(i => !P(i).off && !P(i).auto && P(i).pts === 7, id[4]));
  await J(i => {
    ACT.off(i);
    ritorna(P(i));
  }, id[4]);
  T('chi si è messo in pausa da solo ci resta', await J(i => P(i).off, id[4]));
  T(
    'chi è nella partita in corso non viene tolto',
    await J(id => {
      start('disegna');
      S.R.ps = [id[3]];
      S.R.s = 'disegna';
      S.R.w = 'albero'; // si disegna sempre qualcosa
      Tel.live[P(id[3]).tel].last = Date.now() - 61000;
      allontana(Date.now());
      return !P(id[3]).off;
    }, id),
  );
  await J(() => ((S.view = 'home'), (S.R = null), render()));

  /* pausa scelta dal telefono, e il colore */
  await C.click('header button');
  await legge(C, 'Solo su questo telefono');
  await C.screenshot({ path: OUT + 'pau_pref.png', fullPage: true });
  const col = f => f.evaluate(() => document.documentElement.dataset.theme);
  T('di base è come il telefono', (await col(C)) === 'dark' && (await col(B)) === 'light');
  await tocca(C, 'Chiaro');
  T(
    'il chiaro vale solo lì',
    (await col(C)) === 'light' && (await col(D)) === 'dark' && (await J(() => document.documentElement.dataset.theme)) === 'dark',
  );
  await att(500);
  await C.screenshot({ path: OUT + 'pau_pref2.png', fullPage: true });
  await B.click('header button');
  await legge(B, 'Solo su questo telefono');
  T('sta in 320 px', await B.evaluate(() => document.documentElement.scrollWidth <= 320));
  await B.screenshot({ path: OUT + 'pau_pref3.png', fullPage: true });
  await C.click('[aria-label="Sono in pausa"]');
  await fino(i => P(i).off, id[2]);
  await C.reload();
  T('il colore si ricorda', (await col(C)) === 'light');
  T('chi è in pausa ha un tasto grande per rientrare', await legge(C, 'Rientro in gioco'));
  await C.screenshot({ path: OUT + 'pau_fuori.png' });
  await tocca(C, 'Rientro in gioco');
  T('e rientra', await fino(i => !P(i).off, id[2]));
  await b.close();
  console.log(`pausa: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
