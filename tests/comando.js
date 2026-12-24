// Chi comanda dal telefono: è il primo che entra, uno solo, si cambia; i pulsanti sono quelli della TV e due tocchi insieme non fanno danni.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att, NOMI } = L;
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
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a) => p.waitForFunction(f, a, { timeout: 9000 }),
    cod = await J(() => S.net.codice),
    F = [];
  for (const n of NOMI.slice(0, 4)) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: F.length === 1,
      vp: F.length === 1 ? { width: 320, height: 568 } : undefined,
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  const [A, B] = F,
    id = await J(() => S.people.map(x => x.id)),
    tocca = (f, t) => f.locator('.cm .k', { hasText: t }).first().click();
  await A.waitForSelector('.cm');
  T('comanda il primo che entra', await J(i => S.guida === i, id[0]));
  T('gli altri non hanno i pulsanti', (await B.locator('.cm').count()) === 0);
  await A.screenshot({ path: OUT + 'cmd_entra.png' });
  await tocca(A, 'andiamo ai giochi');
  await fino(() => S.view === 'home');
  await A.waitForSelector('.giochi .k');
  await A.screenshot({ path: OUT + 'cmd_giochi.png', fullPage: true });
  T(
    'dal telefono si va ai giochi, con i nomi e la spiegazione',
    await A.evaluate(() => document.querySelectorAll('.giochi .k small').length === 7),
  );
  await tocca(A, 'Bluff e segreti');
  await A.locator('.giochi .k', { hasText: 'Lo faresti per soldi' }).click();
  await fino(() => S.R?.g === 'soldi' && S.R.s === 'prima');
  T('apre un gioco', true);
  await A.waitForFunction(() => /Avvia/.test(document.querySelector('.kp')?.textContent));
  await A.screenshot({ path: OUT + 'cmd_prima.png', fullPage: true });
  await tocca(A, 'Per svago');
  await fino(() => !inGara('soldi'));
  T(
    'cambia le scelte del gioco',
    await A.waitForFunction(() =>
      [...document.querySelectorAll('.k[aria-pressed=true]')].some(x => x.textContent === 'Per svago'),
    ),
  );
  // un comando vecchio non vale più
  const k = await J(() => Comando.firma());
  await tocca(A, 'Avvia partita');
  await fino(() => S.R.s === 0);
  const i0 = await J(() => S.R.id);
  await J(([id, k]) => Comando.fa(id, { k, a: 'avvia', v: '' }), [id[0], k]);
  T('due tocchi sullo stesso pulsante: vale il primo', await J(i => S.R.id === i, i0));
  await J(([id]) => Comando.fa(id, { k: Comando.firma(), a: 'voti', v: '' }), [id[1]]);
  T('un altro telefono non comanda', await J(() => S.R.s === 0));
  await tocca(A, 'Si vota');
  await fino(() => !!S.R.b);
  // mentre vota, i comandi stanno dietro un pulsante
  await A.waitForSelector('.o button');
  T('quando deve votare vede il voto', (await A.locator('.cm').count()) === 0);
  await A.click('.apricm');
  await A.waitForFunction(() => /Chiudi il voto/.test(document.querySelector('.cm')?.textContent));
  await A.screenshot({ path: OUT + 'cmd_voto.png' });
  await A.click('.apricm');
  await A.locator('.o button').first().click();
  await fino(i => S.R.b?.v[i] != null, id[0]);
  T('e poi vota come gli altri', true);
  // passa i comandi
  await A.click('.apricm');
  await tocca(A, 'Passa i comandi');
  await A.locator('.k', { hasText: NOMI[1] }).click();
  await fino(i => S.guida === i, id[1]);
  await A.waitForFunction(() => !document.querySelector('.cm,.apricm'));
  await B.waitForSelector('.apricm');
  T('i comandi si passano', true);
  await B.click('.apricm');
  await tocca(B, 'Esci dal gioco');
  await att(300);
  T('per uscire servono due tocchi', await J(() => S.view === 'game'));
  await B.screenshot({ path: OUT + 'cmd_esci.png' });
  await tocca(B, 'Tocca ancora');
  await fino(() => S.view === 'home');
  // dal computer
  await J(() => {
    ACT.side();
    render();
  });
  await B.waitForFunction(() => /aperto un pannello/.test(document.querySelector('.cm')?.textContent));
  T('se sul computer è aperto un pannello lo dice', true);
  await p.click('[data-a=guidaC]');
  await p.screenshot({ path: OUT + 'cmd_persone.png' });
  await p.click(`[data-a=guida][data-v=${id[2]}]`);
  await F[2].waitForSelector('.cm');
  await B.waitForFunction(() => !document.querySelector('.cm'));
  T('dal computer si sceglie un altro', true);
  await p.click('[data-a=guidaC]');
  await p.click('[data-a=guida][data-v=nessuno]');
  await F[2].waitForFunction(() => !document.querySelector('.cm'));
  T('oppure solo il computer', await J(() => S.guida === 'nessuno'));
  await J(i => {
    ACT.guida(i);
    ACT.off(i);
    ACT.side();
    render();
  }, id[2]);
  T('se va in pausa passa a chi c’è', await J(i => S.guida === i, id[0]));
  // una partita intera solo dal telefono
  await J(() => {
    apri('nomi');
    S.nom.g = 3;
    render();
  });
  for (const t of ['Avanti', 'Mescola', 'Si parte']) {
    await A.locator('.k', { hasText: t }).first().waitFor();
    await tocca(A, t);
  }
  await fino(() => S.R.s === 'scrive');
  await A.waitForSelector('#nm0');
  T('se c’è da scrivere la pagina giusta arriva da sola', true);
  await A.click('.apricm');
  await tocca(A, 'Qualcuno ha finito');
  await tocca(A, 'Basta così');
  await fino(() => S.R.s === 'ris');
  T('partita guidata dal telefono', true);
  await A.waitForFunction(() => document.querySelector('.kp')?.textContent === 'Avanti');
  console.log(`comando: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
