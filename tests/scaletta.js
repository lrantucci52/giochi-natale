// La scaletta della serata: si spuntano i giochi, stanno insieme, «A caso» pesca solo tra quelli e rispetta fatto e può ricapitare: node scaletta.js
const L = require('./lib');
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
    p = await L.tv(b, { calm: 1, clock: false, vp: { width: 1366, height: 768 } });
  const J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    schede = () => p.locator('.tile').evaluateAll(L => L.map(x => x.dataset.v)),
    spunta = k => p.click(`[data-a=spuntaG][data-v=${k}]`),
    stato = k => p.click(`[data-a=statoG][data-v=${k}]`);
  const f = await L.phone(b, cod, NOMI[0], { bot: false });
  await f.fill('#nome', NOMI[0]);
  await f.click('form .btn');
  await f.click('.edav .pri');
  await p.waitForFunction(() => S.people.length === 1);
  await J(
    N => {
      for (const n of N) entra(n, false);
      ACT.go('home');
      render();
    },
    NOMI.slice(1, 8),
  );
  T('chi non la usa non vede niente in più', (await p.locator('[data-a=scegliG],.statoG,.segno').count()) === 0);
  await p.click('[data-a=cat][data-v=tutti]');
  await p.click('[data-a=scegliG]');
  T(
    'si parte da tutti i giochi, nessuno spuntato',
    await J(() => document.querySelectorAll('.spunte [aria-pressed=false]').length > 28),
  );
  T(
    'ruota, dadi e premi non sono giochi da scegliere',
    (await p.locator('.spunte [data-v=ruota],.spunte [data-v=dadi],.spunte [data-v=premi]').count()) === 0,
  );
  for (const k of ['trivia', 'vero', 'lupus', 'santa', 'bomba']) await spunta(k);
  await spunta('bomba');
  T(
    'anche dal telefono si spunta',
    await f
      .locator('.cm .k', { hasText: 'La bomba' })
      .first()
      .click()
      .then(
        () => true,
        () => false,
      ),
  );
  await p.waitForFunction(() => S.scal.L.includes('bomba'), 0, { timeout: 6000 }).catch(() => {});
  T('e la TV lo segna', await J(() => S.scal.L.join() === 'trivia,vero,lupus,santa,bomba'));
  await p.click('[data-a=sceltoG]');
  T('i giochi scelti stanno insieme, nell’ordine scelto', (await schede()).join() === 'trivia,vero,lupus,santa,bomba');
  T('la prima voce si chiama Scelti', (await p.locator('[data-a=cat]').first().innerText()) === 'Scelti');
  await p.click('[data-a=cat][data-v=bluff]');
  T(
    'nel loro tipo restano solo gli altri',
    (await schede()).join() === (await J(() => TIPI.bluff[1].filter(g => !S.scal.L.includes(g)).join())),
    await schede(),
  );
  await p.click('[data-a=cat][data-v=""]');
  /* a caso */
  const pesca = n =>
    J(n => {
      const v = [];
      S.casuali = [];
      S.R = null;
      for (let i = 0; i < n; i++) {
        ACT.caso();
        v.push(S.R?.g);
      }
      ACT.go('home');
      render();
      return v;
    }, n);
  let v = await pesca(4);
  T(
    'a caso escono solo i giochi scelti, anche quelli lunghi, senza ripetersi',
    [...v].sort().join() === 'bomba,lupus,trivia,vero',
    v,
  );
  await stato('trivia');
  await stato('vero');
  await stato('vero');
  T(
    'un tocco: può ricapitare; due: non ricapita più',
    await J(() => S.scal.st.trivia === 'r' && S.scal.st.vero === 'x' && !S.scal.st.bomba),
  );
  T('e si legge', /Può ricapitare[\s\S]*Non ricapita più/.test(await p.innerText('#elenco')));
  v = await pesca(3);
  T('prima quelli da fare, poi quello che può ricapitare', v.slice(0, 2).sort().join() === 'bomba,lupus' && v[2] === 'trivia', v);
  v = await pesca(20);
  T('quello finito non esce mai', !v.includes('vero') && v.includes('trivia'), v);
  await stato('vero');
  T('il terzo tocco lo rimette da fare', await J(() => !('vero' in S.scal.st)));
  await J(() => {
    for (const k of S.scal.L) S.scal.st[k] = 'x';
    render();
  });
  await p.click('[data-a=caso]');
  T(
    'tutti finiti: lo dice e non apre altro',
    await J(() => S.view === 'home' && !S.R && document.body.innerText.includes('I giochi scelti sono finiti')),
  );
  T('un gioco finito si può sempre aprire a mano', await J(() => (ACT.play('vero'), S.R?.g === 'vero')));
  await J(() => {
    ACT.go('home');
    render();
    save();
  });
  await att(300);
  await p.reload();
  await p.waitForFunction(() => S.net && S.view);
  T('dopo aver ricaricato è tutto come prima', await J(() => S.scal.L.length === 5 && S.scal.st.lupus === 'x'));
  /* tutto un tipo tra gli scelti, poi si tolgono tutti */
  await J(() => {
    S.scal = { L: [...TIPI.sfide[1]], st: {} };
    S.cat = 'sfide';
    render();
  });
  T(
    'un tipo rimasto vuoto sparisce',
    (await p.locator('[data-a=cat][data-v=sfide]').count()) === 0 &&
      (await schede()).length === (await J(() => TIPI.sfide[1].length)),
  );
  await p.click('[data-a=cat][data-v=tutti]');
  await p.click('[data-a=scegliG]');
  for (const k of await J(() => [...S.scal.L])) await spunta(k);
  await p.click('[data-a=sceltoG]');
  await p.click('[data-a=cat][data-v=""]');
  T(
    'tolti tutti, tornano i consigliati',
    (await p.locator('[data-a=cat]').first().innerText()) === 'Consigliati' && (await schede()).length === 7,
  );
  /* un salvataggio di prima non ha la scaletta */
  await J(() => {
    const d = JSON.parse(localStorage.getItem(DOVE));
    delete d.scal;
    delete d.nom.v;
    localStorage.setItem(DOVE, JSON.stringify(d));
    fermo = true; // così la pagina non risalva quello di adesso
  });
  await p.reload();
  await p.waitForFunction(() => S.net && S.view);
  T(
    'salvataggio vecchio: si apre lo stesso',
    await J(() => S.scal.L.length === 0 && document.querySelectorAll('.tile').length === 7),
  );
  console.log(`scaletta: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
