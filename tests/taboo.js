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
        // una vietata sola può essere una parola della pagina («Telefono», «Persone», «Renne»): la carta si vede se c’è la parola, o due vietate
        const c = w => new RegExp(`(^|[^\\p{L}])${w.toLowerCase().replace(/[^\p{L}\d ]/gu, '.')}($|[^\\p{L}])`, 'u').test(t);
        return !!x && (c(x.t) || (x.v || []).filter(c).length > 1);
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
  for (const g of ['intesa']) {
    await J(g => (ACT.play(g), render()), g);
    T(
      g + ': senza telefoni si aspetta, e la TV non si può scegliere',
      (await p.locator('[data-a=avvia]').count()) === 0 &&
        !/sulla TV/i.test(await J(() => document.querySelector('.prima').innerText)),
    );
  }
  await p.screenshot({ path: OUT + 'tab_intesa.png' });
  await J(() => ((S.view = 'home'), (S.R = null), render()));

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

  /* l'ultima parola: può essere stata indovinata allo scadere, quindi a tempo finito si chiede sempre */
  const squadra = () =>
      J(() => {
        const R = S.R;
        R.team = S.people.at(-1).team;
        R.ps = [S.people.at(-1).id];
        render();
      }),
    scade = async () => {
      await fino(() => S.R.s === 2);
      await att(400);
      await J(() => (S.R.end = Date.now() - 1));
      return fino(() => S.R.s === 3 && S.R.ult === 1);
    },
    tasti = async f => (await f.locator('#m button').allInnerTexts()).join('|'),
    tocca = (f, t) => f.locator('button', { hasText: t }).click({ timeout: 5000 });
  for (const [g, avanti] of [
    ['tabu', 'tabuN'],
    ['mimi', 'mimN'],
  ]) {
    await J(g => ((S.mim.m = 'timer'), start(g), render()), g);
    await squadra();
    await tocca(A, 'Pronto, via!');
    T(g + ': allo scadere si chiede dell’ultima', await scade());
    await att(500);
    T(g + ': la domanda è sulla TV, con la parola', (await inTv()) && /indovinata in tempo/.test(await J(() => app.innerText)));
    T(g + ': sul telefono di chi parla', /^Indovinata\|Non indovinata/.test(await tasti(A)), await tasti(A));
    await p.screenshot({ path: OUT + `ult_${g}.png` });
    await A.screenshot({ path: OUT + `ult_${g}_tel.png` });
    T(g + ': non si va avanti senza risposta', (await p.locator(`[data-a=${avanti}]`).count()) === 0);
    await tocca(A, 'Non indovinata');
    T(
      g + ': non indovinata non dà e non toglie niente',
      await fino(
        g => !S.R.ult && S.R.usc.length === 1 && S.R.usc[0].e === 'tempo' && !(g === 'tabu' ? tabuPunti(S.R) : mimTurno(S.R)),
        g,
      ),
    );
    await att(400);
    await p.screenshot({ path: OUT + `ult_${g}_fine.png` });
    await p.click('.tabufine button');
    T(g + ': si corregge, e diventa indovinata', await J(() => S.R.usc[0].e === 'si'));
    await p.click('.tabufine button');
    await p.click('.tabufine button');
    T(g + ': mai un passo', await J(() => S.R.usc[0].e === 'tempo'));
    await p.click(`[data-a=${avanti}]`);
    T(g + ': poi si va avanti', await J(() => S.R.s === 0 && !S.R.ult && !S.R.usc.length));
    // dal computer, e con l'altra squadra che controlla senza telefono
    await squadra();
    await tocca(A, 'Pronto, via!');
    await scade();
    if (g === 'tabu') {
      T('Taboo: anche allo scadere, dal computer', (await p.locator('[data-a=tabuE][data-v=no]').count()) === 1);
      await p.click('[data-a=qui]');
      await p.click('[data-a=tabuE][data-v=no]');
      T('Taboo: punto agli altri', await J(() => S.R.usc[0].e === 'no' && tabuAltri(S.R) === 1 && !S.R.ult));
    } else {
      await p.click('[data-a=mimE][data-v=si]');
      T('Mimi: dal computer, 1 punto', await J(() => mimTurno(S.R) === 1 && !S.R.ult));
    }
  }
  T(
    'Mimi con il cronometro non lo chiede: è comunque il tempo massimo',
    await J(() => {
      S.mim.m = 'crono';
      start('mimi');
      S.R.s = 2;
      G.mimi.end(S.R);
      render();
      const r = S.R.s === 3 && !S.R.ult;
      S.mim.m = 'timer';
      return r;
    }),
  );
  await J(() => {
    S.sec = 45;
    S.teams = [];
    S.people.forEach(x => (x.team = null));
    S.tab.intesa = [];
    start('intesa');
    S.R.ps = [S.people.at(-1).id, 'p1', 'p2'];
    render();
  });
  await tocca(A, 'Pronto, via!');
  T('Intesa: allo scadere si chiede dell’ultima', await scade());
  await att(500);
  await p.screenshot({ path: OUT + 'ult_intesa.png' });
  await A.screenshot({ path: OUT + 'ult_intesa_tel.png' });
  T('Intesa: la segna chi suggerisce', /^Giusta\|Non indovinata\|Sbagliata/.test(await tasti(A)), await tasti(A));
  await tocca(A, 'Giusta');
  T(
    'Intesa: il punto entra anche nella tabella',
    await fino(() => !S.R.ult && S.R.n === 1 && S.tab.intesa.at(-1).n === 1 && S.tab.intesa.length === 1),
  );
  await p.click('.tabufine button');
  await p.click('.tabufine button');
  T(
    'Intesa: corretta in non indovinata, zero punti',
    await J(() => S.R.usc[0].e === 'tempo' && S.R.n === 0 && S.tab.intesa.at(-1).n === 0),
  );
  await b.close();
  console.log(`taboo: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
