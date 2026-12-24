// Le categorie di Jeopardy e Trivia: scelte da voi oppure tutte insieme: node categorie.js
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
    p = await L.tv(b, { calm: 1 }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    F = [];
  for (const n of NOMI.slice(0, 5)) {
    const f = await L.phone(b, cod, n, { bot: false, vp: F.length % 2 ? { width: 320, height: 568 } : undefined });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  await p.waitForFunction(() => S.people.length === 5);
  await J(() => {
    makeTeams(2);
    start('sapientoni');
    render();
  });
  T('all’inizio cinque categorie scelte', await J(() => S.R.cat.length === 5 && !!document.querySelector('[data-a=sapV]')));
  T('l’elenco lungo si apre solo a richiesta', await J(() => !document.querySelector('[data-a=sapC]')));
  await p.click('[data-a=altreS]');
  await p.click('[data-a=sapTutte][data-v="1"]');
  T(
    'tutte insieme: spariscono i nomi, si può partire',
    await J(() => !document.querySelector('[data-a=sapC]') && !!document.querySelector('[data-a=sapV]')),
  );
  await att(300);
  await p.screenshot({ path: OUT + 'cat_set.png' });
  await p.click('[data-a=sapV]');
  await J(() => {
    S.R.dop = '';
    render();
  });
  T(
    'tabellone pieno, senza titoli',
    await J(() => document.querySelectorAll('.quiz button').length === 25 && !document.querySelector('.quiz b')),
  );
  await att(300);
  await p.screenshot({ path: OUT + 'cat_tab.png' });
  const chi = await J(() => S.people.findIndex(x => x.id === capo(S.R.sq[S.R.t])));
  await F[chi].waitForSelector('.riga button');
  T(
    'sul telefono le caselle ci sono, senza titoli vuoti',
    (await F[chi].locator('.riga b').count()) === 0 && (await F[chi].locator('.riga button').count()) === 25,
  );
  await F[chi].screenshot({ path: OUT + 'cat_tel.png' });
  await F[chi].locator('.riga button').nth(7).click();
  await p.waitForFunction(() => S.R.s === 'dom');
  T(
    'aperta la casella si vede la categoria',
    await p
      .waitForFunction(() => app.innerText.includes(CATEGORIE[TESTI.sapientoni[S.R.d.i].k]), null, { timeout: 3000 })
      .then(
        () => true,
        () => false,
      ),
  );
  const v = await J(() => {
    const viste = [TESTI.sapientoni[S.R.d.i].k];
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) {
        if (S.R.tab[j].f.includes(i)) continue;
        S.R.s = 'tab';
        ACT.sapQ(`${j}.${i}`);
        viste.push(TESTI.sapientoni[S.R.d.i].k);
      }
    return [viste.length, new Set(viste).size];
  });
  T('venticinque caselle, venticinque categorie diverse', v.join() === '25,25', v.join());
  const soft = await J(() => {
    S.sera = 's';
    S.R.mazzo = null;
    let male = 0;
    for (let n = 0; n < 200; n++) if (TESTI.sapientoni[sapPesca(S.R, sapMista(S.R), n % 5)].l === 'h') male++;
    S.sera = 'n';
    return male;
  });
  T('serata Soft: niente domande sul sesso', soft === 0, soft);
  await J(() => {
    start('sapientoni');
    render();
  });
  await p.click('[data-a=altreS]');
  T(
    'la scelta resta per la partita dopo',
    await J(() => document.querySelector('[data-a=sapTutte][data-v="1"]').ariaPressed === 'true'),
  );
  await p.click('[data-a=sapTutte][data-v="0"]');
  await p.click('[data-a=sapV]');
  T('scelte da voi: tornano i titoli', await J(() => document.querySelectorAll('.quiz b').length === 5));
  /* Trivia */
  await J(() => {
    apri('trivia');
    S.R.altre = 1;
    render();
  });
  const premuto = () => J(() => document.querySelector('[data-a=triK][aria-pressed=true]')?.textContent);
  T('Trivia parte con tutte insieme', (await premuto()) === 'Tutte insieme');
  await p.locator('[data-a=triC]').nth(1).click();
  await p.locator('[data-a=triC]').nth(2).click();
  T('se ne scelgo due non è più premuto', (await premuto()) === undefined && (await J(() => triTemi().length)) === 2);
  await p.screenshot({ path: OUT + 'cat_trivia.png' });
  await p.click('[data-a=triK][data-v=""]');
  T('e con un tocco tornano tutte', (await premuto()) === 'Tutte insieme' && (await J(() => triTemi().length)) > 5);
  await b.close();
  console.log(`categorie: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
