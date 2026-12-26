// Carte senza vergogna: toccare, trascinare, due e tre buchi, carta libera, cambio mano, voto, ripesca, riepilogo, ricariche.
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
    fino = async (f, ms = 6000) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f)) return true;
        await att(100);
      }
      return false;
    };
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  T('tre telefoni', await fino(() => S.people.length === 3));
  await J(() => {
    S.car = { f: 3, n: 8, l: 2, t: 90 };
    apri('carte');
    render();
  });
  await p.screenshot({ path: OUT + 'car_prima.png' });
  // si decide quale frase esce, con quanti buchi
  const frase = n =>
    J(n => {
      S.R.parti = TESTI.carte
        .map(x => x.t.replaceAll('{nome}', 'Ada').split('___'))
        .filter(x => x.length === n + 1)
        .sort((a, b) => b.join('').length - a.join('').length)[0];
      S.R.i = 9000 + n;
      S.R.gio = {};
      S.R.usate = {};
      render();
    }, n);
  await p.click('[data-a=avvia]');
  await fino(() => S.R?.s === 'gioca');
  const mani = await J(() => Object.values(S.R.mani));
  // se la prima frase ha tre buchi se ne pesca una in più
  const quante = 8 + (await J(() => (S.R.parti.length > 3 ? 1 : 0)));
  T(
    'otto carte a testa, nessuna doppia',
    mani.length === 3 && mani.every(m => m.length === quante) && new Set(mani.flat()).size === quante * 3,
  );
  await frase(1);
  await F[0].waitForSelector('.mano');
  await att(500);
  await F[0].screenshot({ path: OUT + 'car_tel1.png' });
  // toccare, cambiare idea, giocare
  const buco = f => f.locator('.frase .buco'),
    carta = (f, i) => f.locator('.carta1:not(.libera)').nth(i);
  await carta(F[0], 0).click();
  const uno = await carta(F[0], 0).innerText();
  T('la carta toccata va nel buco', (await buco(F[0]).innerText()).trim() === uno.trim(), uno);
  await carta(F[0], 1).click();
  T('un’altra prende il suo posto', (await buco(F[0]).innerText()).trim() === (await carta(F[0], 1).innerText()).trim());
  await buco(F[0]).click();
  T('toccando il buco si svuota', !(await F[0].locator('.buco.pieno').count()));
  // trascinare
  const trascina = async (f, i, k) => {
    const a = await carta(f, i).boundingBox(),
      z = await buco(f).nth(k).boundingBox();
    await f.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await f.mouse.down();
    await f.mouse.move(a.x + 40, a.y - 30, { steps: 4 });
    await f.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 8 });
    if (!k) await f.screenshot({ path: OUT + 'car_trascina.png' });
    await f.mouse.up();
  };
  await trascina(F[0], 3, 0);
  T('trascinata nel buco', (await buco(F[0]).innerText()).trim() === (await carta(F[0], 3).innerText()).trim());
  T('nessuna ombra resta in giro', !(await F[0].locator('.ombra').count()));
  await F[0].click('.btn.pri');
  T('la TV la riceve', await fino(() => Object.keys(S.R.gio).length === 1));
  T('la TV non mostra che cosa', !(await p.locator('#app').innerText()).includes(await carta(F[0], 3).innerText()));
  // la ricarica del telefono e della TV non perde niente
  await F[0].reload();
  await F[0].waitForSelector('.mano');
  T(
    'dopo la ricarica la frase è ancora quella giocata',
    (await buco(F[0]).innerText()).trim() === (await carta(F[0], 3).innerText()).trim(),
  );
  await p.reload();
  T('anche dopo la ricarica della TV', await fino(() => S.R?.s === 'gioca' && Object.keys(S.R.gio).length === 1));
  // cambio di tutte le carte, una volta sola
  const prima = await J(() => S.R.mani[S.people[1].id].join());
  await F[1].waitForSelector('.cambiatutte');
  await F[1].click('.cambiatutte');
  T('mano cambiata', await fino(() => S.R.cambio[S.people[1].id]));
  T('carte tutte nuove', !(await J(() => S.R.mani[S.people[1].id])).some(x => prima.split(',').includes(String(x))));
  await att(500);
  T('non si cambia due volte', !(await F[1].locator('.cambiatutte').count()));
  // carta libera
  await F[1].click('.libera');
  await F[1].fill('#lib', '<b>il mio</b> ex & "co"');
  await F[1].screenshot({ path: OUT + 'car_libera.png' });
  await F[1].click('form .btn');
  await F[1].click('.btn.pri');
  await F[2].waitForSelector('.mano');
  await carta(F[2], 2).click();
  await F[2].click('.btn.pri');
  T('quando hanno giocato tutti si legge', await fino(() => S.R.s === 'leggi'));
  T('una sola persona legge', (await J(() => S.R.voce)) !== null);
  await att(1500);
  await p.screenshot({ path: OUT + 'car_leggi.png' });
  for (let i = 0; i < 3; i++) {
    await L.premi(p, 'carP');
    await att(150);
  }
  T('si vota', await fino(() => S.R.s === 'voto'));
  T('il testo scritto non diventa codice', (await p.locator('.dette').innerText()).includes('<b>il mio</b>'));
  for (const f of F) await f.waitForSelector('.o button');
  await att(400);
  await F[1].screenshot({ path: OUT + 'car_vota.png' });
  T(
    'la propria non si può votare',
    (await Promise.all(F.map(f => f.locator('.o button').count()))).every(n => n === 2),
  );
  T('nessun nome sulla TV durante il voto', !(await p.locator('.dette').innerText()).match(/Ada|Bea|Ciro/));
  for (const f of F) {
    await f.click('.o button');
    const c = f.locator('.btn.pri:not([disabled])');
    if (await c.count())
      await c
        .first()
        .click()
        .catch(() => {});
  }
  T('risultato', await fino(() => S.R.s === 'ris', 9000));
  T(
    'un punto a voto e uno in più al primo',
    await J(() => {
      const t = Object.values(S.R.pt).reduce((a, x) => a + x, 0);
      return t === 3 + S.R.top.length;
    }),
  );
  T('la carta libera si consuma', await J(() => S.R.lib[S.people[1].id] === 1));
  await att(1200);
  await p.screenshot({ path: OUT + 'car_ris.png' });
  // due e tre buchi
  for (const n of [2, 3]) {
    await L.premi(p, 'carA');
    await fino(() => S.R.s === 'gioca');
    // nove se la frase ha tre buchi
    if (n === 2)
      T('si torna a otto carte', await J(() => Object.values(S.R.mani).every(m => m.length === 8 + (S.R.parti.length > 3))));
    await frase(n);
    for (const [i, f] of F.entries()) {
      await f.waitForFunction(n => document.querySelectorAll('.frase .buco').length === n, n);
      await att(200);
      if (!i) await trascina(f, 5, n - 1);
      for (let k = 0; k < n - (i ? 0 : 1); k++) await carta(f, k).click();
      const t = await buco(f).allInnerTexts();
      if (!i)
        T(
          `${n} buchi: trascinata nell’ultimo, toccate negli altri`,
          t[n - 1].trim() === (await carta(f, 5).innerText()).trim() && t.every(x => x.trim()),
        );
      if (!i && n === 2) {
        await trascina(f, 0, 1);
        const d = await buco(f).allInnerTexts();
        T('trascinando si scambiano di posto', d[0] === t[1] && d[1] === t[0]);
      }
      await f.screenshot({ path: OUT + `car_tel${n}_${i}.png` });
      const largo = await f.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      T(`${n} buchi, telefono ${i}: niente esce di lato`, largo <= 0, String(largo));
      await f.click('.btn.pri');
    }
    await fino(() => S.R.s === 'leggi');
    await att(3200);
    await p.screenshot({ path: OUT + `car_leggi${n}.png` });
    for (let i = 0; i < 3; i++) {
      await L.premi(p, 'carP');
      await att(150);
    }
    for (const f of F) {
      await f.waitForSelector('.o button');
      if (n === 3) await f.screenshot({ path: OUT + 'car_vota3.png' });
      await f.click('.o button');
    }
    await fino(() => S.R.s === 'ris', 9000);
  }
  await L.premi(p, 'carA');
  T('finita', await fino(() => S.R.s === 'fine', 9000));
  await att(1000);
  await L.premi(p, 'carR');
  await att(300);
  await p.screenshot({ path: OUT + 'car_riep.png' });
  T('riepilogo con i nomi', /Ada/.test(await p.locator('.dette').innerText()) && (await J(() => S.R.storia.length)) === 3);
  await b.close();
  console.log(`carte: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
