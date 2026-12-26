// Prendere il posto di un'altra persona dal telefono: libero, con il telefono spento, collegato (serve un sì), con un segreto in gioco. E il registro.
const L = require('./lib'),
  { att, NOMI, note } = L,
  OUT = __dirname + '/out/';
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    nuovo = async (vp = { width: 390, height: 760 }) => {
      const f = await L.phone(b, cod, 'x', { bot: false, vp });
      await f.waitForSelector('#nome');
      return f;
    },
    fino = async (pag, f, a, ms = 9000) =>
      pag.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(
        () => true,
        () => false,
      );
  const F = [];
  for (const n of NOMI.slice(0, 3)) {
    const f = await nuovo();
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  await fino(p, () => S.people.length === 3);
  await J(
    () => ((S.people[1].pts = 7), S.people.push({ ...S.people[2], id: 'p99', name: 'Zoe', tel: null, pts: 4 }), save(), render()),
  );
  // un posto senza telefono: subito
  // chi scrive un nome già preso vede subito i nomi, e la richiesta fatta in fretta arriva a chi c'è e alla TV, anche fuori dai giochi
  const q = await nuovo(),
    [A] = NOMI;
  await q.fill('#nome', A.toLowerCase());
  await q.click('form .btn');
  await q.waitForSelector('.o.g button');
  await q.locator('.o.g button', { hasText: A }).click();
  await q.locator('.o.g button', { hasText: 'Sì, sono' }).click();
  await att(2200);
  T('nome già preso: la richiesta resta', await q.evaluate(() => schermo.v === 'attesa'));
  T('la TV la mostra anche fuori dai giochi', await J(() => S.view !== 'game' && !!document.querySelector('[data-a=telSi]')));
  await q.click('text=Annulla');
  await fino(p, () => !document.querySelector('[data-a=telSi]'));
  await q.context().close();
  const g = await nuovo({ width: 320, height: 568 });
  await fino(g, () => schermo.libere?.length === 4);
  T('chi ha il telefono collegato non riempie la pagina', (await g.locator('.o.g button').count()) === 1);
  await g.screenshot({ path: OUT + 'posto_entra.png' });
  await g.click('text=Prendi il posto di qualcuno');
  T('un tasto li mostra', (await g.locator('.o.g button').count()) === 4);
  await g.screenshot({ path: OUT + 'posto_tutti.png', fullPage: true });
  // il posto di chi è collegato: chiede, e lui dice di no
  const [, B] = NOMI,
    prendi = async () => {
      await g.locator('.o.g button', { hasText: B }).click();
      await g.locator('.o.g button', { hasText: 'Sì, sono' }).click();
    };
  await prendi();
  T('chi lo ha riceve la richiesta', await F[1].waitForSelector('#cedi').then(() => true));
  T('solo lui', !(await F[0].$('#cedi')) && !(await F[2].$('#cedi')));
  T('chi chiede aspetta', await fino(g, () => schermo.v === 'attesa' && schermo.ann));
  await g.screenshot({ path: OUT + 'posto_attesa.png' });
  await att(400);
  await F[1].screenshot({ path: OUT + 'posto_cedi.png' });
  await F[1].click('#cedi button >> nth=0');
  T('no: si torna al nome', await fino(g, () => schermo.v === 'nome' && /detto di no/.test(schermo.err)));
  T('e chi c’era resta', await J(() => !!S.people[1].tel));
  await att(300);
  if (await g.$('text=Prendi il posto di qualcuno')) await g.click('text=Prendi il posto di qualcuno');
  await prendi();
  await fino(g, () => schermo.v === 'attesa');
  await g.click('text=Annulla');
  T('chi ci ripensa torna indietro', await fino(g, () => schermo.v === 'nome'));
  T('e la richiesta sparisce', await fino(F[1], () => !document.querySelector('#cedi')));
  if (await g.$('text=Prendi il posto di qualcuno')) await g.click('text=Prendi il posto di qualcuno');
  await prendi();
  await F[1].waitForSelector('#cedi');
  await F[1].click('text=Sì, cambio telefono');
  T('sì: il posto passa, con i punti', await fino(g, n => schermo.me?.n === n && schermo.me.pts === 7, B));
  T('il primo lo sa', await fino(F[1], () => /ora gioca da un altro telefono/.test(schermo.err || '')));
  T('nessuno è doppio', (await J(() => S.people.length)) === 4);
  // il telefono di prima si spegne: il posto è libero dopo poco, senza chiedere niente
  await F[2].context().close();
  const h = await nuovo();
  await fino(h, () => schermo.libere?.length);
  await h.locator('text=Prendi il posto di qualcuno').click();
  const C = NOMI[2];
  await h.locator('.o.g button', { hasText: C }).click();
  await h.locator('.o.g button', { hasText: 'Sì, sono' }).click();
  const t = Date.now();
  T('telefono spento: si entra da soli', await fino(h, n => schermo.me?.n === n, C, 15000), Date.now() - t + ' ms');
  // con una parola segreta serve il sì, e lo dà anche la TV
  await J(() => (start('impostore'), S.R.s === 'prima' && ACT.avvia(), render()));
  await h.context().close();
  await J(() => (Tel.live[S.people[2].tel].last = Date.now() - 20000));
  const z = await nuovo();
  await fino(z, () => schermo.libere?.length);
  await z.locator('.o.g button', { hasText: C }).click();
  await z.locator('.o.g button', { hasText: 'Sì, sono' }).click();
  T('con un segreto in gioco si aspetta un sì', await fino(z, () => /segreti/.test(schermo.s || '')));
  await att(2500);
  T('e non entra da solo', !(await z.evaluate(() => schermo.me)));
  await p.waitForSelector('[data-a=telSi]');
  await p.screenshot({ path: OUT + 'posto_tv.png' });
  await p.click('[data-a=telSi]');
  T('sì dalla TV', await fino(z, n => schermo.me?.n === n, C));
  // il registro
  await F[0].evaluate(() => ((visto = Date.now() - 20000), (motivo = 'schermo spento o un’altra app')));
  await J(() => (ACT.go('home'), render()));
  T(
    'la TV sa chi mancava e perché',
    await fino(p, n => Registro.tutto().some(x => x[1].startsWith(n) && /20 secondi.*schermo spento/.test(x[1])), NOMI[0]),
  );
  await J(() => (ACT.impo(), ACT.impoP('reg'), render()));
  await att(700);
  await p.screenshot({ path: OUT + 'posto_registro.png' });
  T('si legge nelle impostazioni', (await p.locator('.registro > div').count()) > 0);
  T(
    'e sul telefono',
    await F[0].evaluate(() => ((modifica = true), disegna(), !!document.querySelector('details.registro .lista > div'))),
  );
  await F[0].click('.registro summary');
  await F[0].screenshot({ path: OUT + 'posto_registro_tel.png', fullPage: true });
  await b.close();
  console.log(`cambio-posto: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
