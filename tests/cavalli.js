// Corsa dei cavalli: probabilità vere, puntate dal telefono e a voce, corsa, punti, chi beve, pagina ricaricata a metà corsa.
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/';
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : ' NO', n, v ? '' : x));
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    fino = (f, a, t = 6000) =>
      p.waitForFunction(f, a, { timeout: t, polling: 60 }).then(
        () => true,
        () => false,
      );
  /* le probabilità */
  const prove = await J(() => {
    const no = [];
    for (const n of [4, 6, 8])
      for (let i = 0; i < 400; i++) {
        const p = cavProbabilita(n);
        if (p.length !== n || p.reduce((a, x) => a + x, 0) !== 100 || Math.min(...p) < 3 || Math.max(...p) > 45)
          no.push(p.join());
      }
    const c = cavProbabilita(6).map(p => ({ p })),
      vinte = Array(6).fill(0),
      N = 60000;
    for (let i = 0; i < N; i++) vinte[cavOrdine(c)[0]]++;
    return { no, scarto: Math.max(...c.map((x, k) => Math.abs((vinte[k] / N) * 100 - x.p))) };
  });
  T('le percentuali fanno sempre 100', !prove.no.length, prove.no[0]);
  T('ognuno vince quante volte c’è scritto', prove.scarto < 0.8, prove.scarto);
  const copioni = await J(() => {
    const no = [];
    let sorpassi = 0;
    for (let i = 0; i < 300; i++) {
      const n = [4, 6, 8][i % 3],
        ord = mix([...Array(n).keys()]),
        v = pistaCopione(ord);
      if (ord.some((k, j) => j && v[k].t <= v[ord[j - 1]].t)) no.push('ordine');
      let primo = -1;
      for (const x of v)
        for (let t = 0, da = -1; t < x.t; t += 0.05) {
          const q = pistaDove(x, t);
          if (q < da - 0.02 || q > PISTA_L + 0.6) no.push(`${t.toFixed(1)}: ${da.toFixed(1)} → ${q.toFixed(1)}`);
          da = q;
        }
      for (let t = 2; t < 19; t += 0.25) {
        const X = v.map(x => pistaDove(x, t)),
          q = X.indexOf(Math.max(...X));
        if (q !== primo) sorpassi++;
        primo = q;
      }
    }
    return { no, sorpassi: sorpassi / 300 };
  });
  T('nessun cavallo torna indietro e l’arrivo è quello estratto', !copioni.no.length, copioni.no.slice(0, 3).join(' | '));
  T('chi è in testa cambia più volte', copioni.sorpassi > 2.5, copioni.sorpassi);

  /* due con il telefono, due a voce */
  const F = [];
  for (const [i, n] of ['Ada', 'Bea'].entries())
    F.push(await L.phone(b, cod, n, { bot: false, light: i === 1, vp: i === 1 ? { width: 320, height: 568 } : undefined }));
  for (const f of F) {
    await f.fill('#nome', f.nome);
    await f.click('.btn.pri');
    await f.locator('.edav .btn.pri').click();
  }
  await J(() => {
    entra('Ciro', false);
    entra('Dora', false);
    S.cav = { n: 8, b: 'perde' };
    apri('cavalli');
    render({});
  });
  T('prima: due scelte in vista', (await p.locator('.prima .lista .seg').count()) === 2);
  await p.click('[data-a=avvia]');
  await F[0].waitForSelector('.puntate');
  await L.att(1700);
  T('sul telefono ci sono tutti i cavalli', (await F[1].locator('.puntate button').count()) === 8);
  await F[0].locator('.puntate button').nth(2).click();
  T(
    'la faccia va sotto al cavallo',
    await fino(() => document.querySelectorAll('.cavallo')[2].querySelectorAll('.tifosi .av').length === 1),
  );
  await L.att(500);
  await F[0].locator('.puntate button').nth(5).click();
  T(
    'si può cambiare idea',
    await fino(() => {
      const q = [...document.querySelectorAll('.cavallo')].map(e => e.querySelectorAll('.tifosi .av').length);
      return q[5] === 1 && q[2] === 0;
    }),
  );
  await F[0].screenshot({ path: OUT + 'cavalli_tel.png' });
  await F[1].screenshot({ path: OUT + 'cavalli_tel320.png' });
  T('nel telefono stretto niente esce dai bordi', await F[1].evaluate(() => document.documentElement.scrollWidth <= 320));
  T('a voce tocca a Ciro', /Ciro/.test(await p.innerText('#cronaca')));
  await p.locator('[data-a=cavP]').nth(5).click();
  T('poi da solo a Dora', await fino(() => /Dora/.test(document.querySelector('#cronaca').innerText)));
  await p.locator('[data-a=cavP]').nth(0).click();
  T('ora si aspetta solo Bea', await fino(() => /Manca Bea/.test(document.querySelector('#cronaca').innerText)));
  await F[1].locator('.puntate button').nth(1).click();
  T('puntano tutti: si parte da soli', await fino(() => S.R.s === 'corsa'));
  T('il telefono dice qual è il tuo', await F[0].waitForSelector('text=/Forza/').then(() => true));
  // l'arrivo si decide qui, per controllare i punti
  await J(() => {
    const R = S.R;
    R.c[5].pt = 4;
    R.ord = [5, 1, 2, 3, 4, 6, 7, 0];
    R.via = pistaCopione(R.ord);
    Pista.via = false;
    render({});
  });
  T('conto alla rovescia', await fino(() => /^[123]$|Via/.test(document.querySelector('#cronaca').innerText), 0, 15000));
  await J(() => (Pista.t = 5));
  T(
    'si vedono i posti',
    await fino(() => [...document.querySelectorAll('.posiz')].every(e => /º/.test(e.textContent)), 0, 15000),
  );
  await p.reload();
  T('pagina ricaricata: si riparte dal via', await fino(() => S.R?.s === 'corsa' && Pista.via && Pista.t < 3, 0, 15000));
  await J(() => (Pista.t = 17.5));
  T('la corsa finisce', await fino(() => S.R.s === 'arrivo', 0, 40000));
  T(
    'vince quello estratto e i punti vanno a chi c’era sopra',
    await J(() => S.people.map(x => x.pts).join() === '4,0,4,0' && document.querySelectorAll('.cavallo.primo').length === 1),
    await J(() => S.people.map(x => x.pts).join()),
  );
  T(
    'bevono gli altri',
    /(Bea e Dora|Dora e Bea) bevono un sorso/.test((await p.innerText('.cavfine')).replace(/\s+/g, ' ')),
    await p.innerText('.cavfine'),
  );
  T('chi ha vinto lo legge sul telefono', await F[0].waitForSelector('text=Hai vinto!', { timeout: 6000 }).then(() => true));
  T('chi ha perso anche', /2º posto[\s\S]*verso del cavallo/.test(await F[1].innerText('#m')), await F[1].innerText('#m'));
  await F[1].screenshot({ path: OUT + 'cavalli_tel_fine.png' });
  await p.screenshot({ path: OUT + 'cavalli_fine.png' });
  /* chi beve: le altre scelte */
  for (const [b, x] of [
    ['ultimo', /Dora aveva l’ultimo: un sorso/],
    ['regala', /(Ada e Ciro|Ciro e Ada) danno 3 sorsi a chi vogliono/],
    ['no', /^((?!sors).)*$/],
  ]) {
    await J(b => {
      S.cav.b = b;
      render({});
    }, b);
    const t = (await p.innerText('.cavfine')).replace(/\s+/g, ' ');
    T('chi beve: ' + b, x.test(t), t);
  }
  // uno va via mentre si corre
  await J(() => {
    ACT.next();
    render({});
  });
  T('altra corsa, cavalli nuovi', await J(() => S.R.s === 'punta' && S.R.b));
  await J(() => {
    votato(S.people[0].id, 0);
    chiudiVoto();
    ACT.off(S.people[0].id);
    fixup();
    render({});
  });
  T('chi esce non ferma la corsa', await J(() => S.R.g === 'cavalli' && S.R.s === 'corsa'));
  await J(() => (Pista.t = 21));
  T('e si arriva lo stesso', await fino(() => S.R.s === 'arrivo', 0, 40000));
  console.log(`cavalli: ${ok} giuste, errori ${L.err.length}`);
  L.err.forEach(e => console.log('!!', e));
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
