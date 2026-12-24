// «Solo i capitani»: una risposta per squadra, dal telefono del capitano; chi lo sostituisce, i punti a tutti: node squadre.js
const L = require('./lib');
const { note, att, NOMI } = L;
const OUT = __dirname + '/out/';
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
    cod = await J(() => S.net.codice);
  const fino = async (f, a, ms = 9000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
  const F = [];
  for (const n of NOMI.slice(0, 7)) {
    const f = await L.phone(b, cod, n, { bot: false });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.waitForSelector('.edav .pri');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.some(x => x.name === n), n);
  }
  const id = await J(() => S.people.map(x => x.id)),
    scritto = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').innerText.includes(t), t, { timeout: 6000 })
        .then(() => true)
        .catch(() => false);

  /* la scelta sta nella pagina prima */
  await J(() => {
    apri('trivia');
    S.tri.t = 20;
    render();
  });
  await p.click('[data-a=altreS]');
  T('di partenza rispondono tutti', (await p.locator('[data-a=capiS][data-v="0"]').getAttribute('aria-pressed')) === 'true');
  await p.click('[data-a=capiS][data-v="1"]');
  T('senza squadre le fa la TV', await J(() => S.capi === 1 && S.teams.length === 2 && S.people.every(x => T(x.team))));
  await J(([a, b, c, d, e, f, g]) => {
    for (const [i, t] of [
      [a, 't0'],
      [b, 't0'],
      [c, 't0'],
      [d, 't1'],
      [e, 't1'],
      [f, 't1'],
      [g, 't1'],
    ])
      P(i).team = t;
    S.teams.forEach(t => (t.cap = null));
    render();
  }, id);
  T('il capitano è il primo entrato', await J(([a, , , d]) => T('t0').cap === a && T('t1').cap === d, id));
  await p.screenshot({ path: OUT + 'sq_prima.png' });
  T(
    'nella pagina prima si leggono i capitani',
    /Marco/.test(await p.locator('.capo2').first().innerText()) && (await p.locator('.capo2').count()) === 2,
  );

  /* la partita */
  await p.click('[data-a=avvia]');
  await fino(() => S.R.s === 'dom');
  T('giocano due squadre, non sette persone', await J(() => S.R.capi && here().length === 2 && triVotano().length === 2));
  await F[0].waitForSelector('.quiz, .o button');
  T('i compagni vedono chi risponde', await scritto(F[1], 'Risponde Marco'));
  T('il capitano sa per chi risponde', /per /.test(await F[0].locator('header').innerText()));
  await F[0].screenshot({ path: OUT + 'sq_capitano.png' });
  await F[1].screenshot({ path: OUT + 'sq_compagno.png' });
  await p.screenshot({ path: OUT + 'sq_dom.png' });
  // un compagno che manda una risposta non conta
  await J(([, b]) => Tel.fai(P(b).tel, S.phones[P(b).tel], { t: 'voto', k: `tr${S.R.id}.${S.R.q}`, v: 1 }), id);
  T('la risposta di un compagno non vale', await J(() => !Object.keys(S.R.v).length));
  const giusta = await J(() => S.R.o.indexOf(0)),
    tocca = (f, k) => f.locator('.risposte button, .quiz button, #m .o button').nth(k).click();
  await tocca(F[0], giusta);
  T('la risposta è della squadra', await fino(() => 't0' in S.R.v));

  /* il telefono del capitano si spegne: risponde un compagno, poi torna lui */
  await J(d => {
    window.__vera = Tel.perso;
    const t = P(d).tel;
    Tel.perso = p => p.tel === t;
    render();
  }, id[3]);
  T('capitano scollegato: risponde un compagno', await J(([, , , , e]) => risponde(T('t1')).id === e, id));
  await F[4].waitForSelector('#m button');
  T('la partita non si ferma ad aspettarlo', await J(() => !attesi().length));
  await tocca(F[4], (giusta + 1) % 4);
  T('risponde e si va avanti', await fino(() => S.R.s === 'ris'));
  await J(() => (Tel.perso = window.__vera));
  T('tornato, risponde di nuovo lui', await J(([, , , d]) => risponde(T('t1')).id === d && T('t1').cap === d, id));
  await p.screenshot({ path: OUT + 'sq_ris.png' });
  T('punti alla squadra giusta', await J(() => S.R.pt.t0 > 0 && !S.R.pt.t1));
  T('il risultato lo vedono anche i compagni', await scritto(F[1], 'Giusta'));

  /* capitano in pausa e capitano cambiato a metà */
  await J(([a]) => {
    ACT.off(a);
    fixup();
    render();
  }, id);
  T('in pausa risponde un altro, ma resta capitano', await J(([a, b]) => risponde(T('t0')).id === b && T('t0').cap === a, id));
  await J(([a, , c]) => {
    ACT.off(a);
    T('t0').cap = c;
    fixup();
    render();
  }, id);
  await J(() => {
    ACT.triA();
    render();
  });
  T('cambiato dal computer, risponde il nuovo', await scritto(F[0], 'Risponde Luca'));

  /* fine: i punti vanno a tutta la squadra */
  await J(() => {
    premia(S.R);
    render();
  });
  await p.screenshot({ path: OUT + 'sq_fine.png' });
  T(
    'classifica: 3 punti a ognuno della squadra che vince',
    await J(() => S.people.every(x => x.pts === (x.team === 't0' ? 3 : 0))),
    await J(() => S.people.map(x => x.pts).join()),
  );
  T('a fine partita tutti vedono la posizione', await scritto(F[2], '1°'));

  /* gli altri giochi */
  await J(() => {
    apri('numero');
    ACT.avvia();
    ACT.numeroV();
    render();
  });
  T('chi va più vicino: due risposte in tutto', await J(() => chiVota(S.R.b).join() === 't0,t1'));
  await F[2].waitForSelector('#num');
  await F[2].fill('#num', '12');
  await F[2].click('form .btn');
  await F[3].waitForSelector('#num');
  await F[3].fill('#num', '900000');
  await F[3].click('form .btn');
  T('hanno risposto i capitani: si svela', await fino(() => S.R.s === 3 && S.R.sel.length > 0));
  await p.screenshot({ path: OUT + 'sq_numero.png' });
  await J(() => {
    apri('meme');
    render();
  });
  T('per i meme servono tre squadre', await J(() => !capiVa('meme')));
  await J(() => {
    ACT.capiS(1);
    render();
  });
  T('e la TV lo dice', /almeno 3 squadre/.test(await p.locator('#msg').innerText()));

  /* le squadre spariscono a metà: si ricomincia ognuno per sé */
  await J(() => {
    apri('lingua');
    ACT.avvia();
    render();
    ACT.teams(0);
    fixup();
    render();
  });
  T('senza più squadre si gioca ognuno per sé', await J(() => S.R.g === 'lingua' && !S.R.capi && here().length === 7));
  await J(() => {
    apri('vero');
    render();
  });
  T('dove non ha senso non si vede', (await p.locator('[data-a=capiS]').count()) === 0);
  console.log(`squadre: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
