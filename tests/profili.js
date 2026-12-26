// Più persone sullo stesso telefono (js/telefono/profili.js): si aggiunge, si passa, si vota col proprio nome, i segreti restano divisi,
// chi ha di nuovo il suo telefono si riprende il posto. Chi è solo non vede niente di diverso.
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
    p = await L.tv(b, { calm: 1 }),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, a, x = p) =>
      x.waitForFunction(f, a, { timeout: 9000 }).then(
        () => true,
        () => false,
      ),
    cod = await J(() => S.net.codice),
    entra = async (n, vp) => {
      const f = await L.phone(b, cod, n, { bot: false, vp });
      await f.addInitScript(() => (navigator.vibrate = () => ((top.vibrate_ = (top.vibrate_ || 0) + 1), true)));
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      return f;
    },
    A = await entra('Ada', { width: 320, height: 568 }),
    V = await entra('Luca');
  await J(() => {
    S.sound = false;
    ['Ciro', 'Dora', 'Eva'].forEach(n => entra(n, false));
    render();
  });
  const pag = k => A.frames().find(x => new URL(x.url()).searchParams.get('p') === k),
    scheda = n => A.locator('#proftab button', { hasText: n }),
    sono = n => A.locator('.profsono .btn', { hasText: 'Sono ' + n }),
    passa = async n => {
      await scheda(n).click();
      await sono(n).click();
      await att(200);
    },
    tocca = n => fino(n => document.querySelector('#proftab .tocca')?.textContent.includes(n), n, A),
    apri = (g, f = () => {}) =>
      J(
        ([g, f]) => {
          ACT.go('home');
          start(g);
          if (S.R.s === 'prima') ACT.avvia();
          (0, eval)(f)();
          render();
        },
        [g, f.toString()],
      );
  T('chi è solo non ha linguette né coperture', !(await A.locator('#proftab, #profcopri, iframe').count()));

  // il telefono di Luca si scarica: gioca da quello di Ada, e ritrova il suo posto
  await J(() => ((S.people[1].pts = 7), render()));
  await V.context().setOffline(true);
  const vUrl = V.url();
  await V.goto('about:blank');
  await J(() => {
    const t = S.people[1].tel,
      { perso, libero } = Tel;
    Tel.perso = q => q.tel === t || perso(q);
    Tel.libero = q => q.tel === t || libero(q);
  });
  await A.click('header button');
  await A.locator('.lista button', { hasText: 'Aggiungi' }).click();
  await A.waitForSelector('#proftab button');
  await pag('1').locator('.o.g button', { hasText: 'Luca' }).click();
  await pag('1').locator('.o.g button', { hasText: 'Sì, sono Luca' }).click();
  T(
    'Luca ritrova punti e posto sul telefono di Ada',
    await fino(() => S.phones[S.people[1].tel]?.pid === 'p2' && S.people[1].pts === 7),
  );
  T('e sono due telefoni diversi per la TV', await J(() => S.people[0].tel && S.people[0].tel !== S.people[1].tel));
  await A.waitForFunction(() => [...document.querySelectorAll('#proftab b')].map(x => x.textContent).join() === 'Ada,Luca');

  // si vota uno per volta, ognuno col suo nome
  await apri('soldi', () => ACT.voti());
  T('la linguetta dice che tocca anche ad Ada', await tocca('Ada'));
  await scheda('Ada').click();
  T(
    'prima di passare la pagina è coperta',
    (await A.locator('#profcopri h1').innerText()).replace(/\s+/g, ' ').includes('Ada') &&
      !(await A.locator('#profpag .su').count()),
  );
  await A.screenshot({ path: OUT + 'profili_passa.png' });
  await sono('Ada').click();
  await pag('').locator('.o button').first().click();
  T('Ada vota', await fino(() => S.R.b.v.p1 != null));
  T('poi tocca a Luca', await tocca('Luca'));
  T('ma il voto di Luca non c’è ancora', await J(() => S.R.b.v.p2 == null));
  await A.screenshot({ path: OUT + 'profili_tocca.png' });
  await passa('Luca');
  await pag('1').locator('.o button').last().click();
  T('Luca vota col suo nome', await fino(() => S.R.b?.v.p2 != null || S.R.s > 2));

  // Impostore: la parola di uno non si vede nella pagina dell’altro, e si chiude da sola
  await apri('impostore');
  await fino(() => S.R.s === 'parole' || G.impostore.segreto);
  const segreto = k => fino(() => schermo.v === 'segreto', null, pag(k));
  T('Luca ha la sua carta', await segreto('1'));
  await pag('1').locator('.copre, .hold').first().click();
  await att(500);
  await scheda('Ada').click();
  T('la carta aperta si chiude passando il telefono', !(await pag('1').locator('#cartona').count()));
  T(
    'e la sua pagina non si vede',
    await A.evaluate(() => [...document.querySelectorAll('iframe')].every(f => getComputedStyle(f).visibility === 'hidden')),
  );
  await sono('Ada').click();
  T(
    'si vede solo quella di Ada',
    await A.evaluate(
      () => [...document.querySelectorAll('iframe')].map(f => getComputedStyle(f).visibility).join() === 'visible,hidden',
    ),
  );

  // Lupus: di notte la linguetta accesa non deve far capire chi ha un ruolo
  await J(() => {
    ACT.go('home');
    for (const n of ['Gino', 'Ugo']) S.people.some(x => x.name === n) || entra(n, false);
    render();
  });
  const notte = await A.evaluate(() => {
    const t = s => Profili.tocca({ me: {}, ...s }),
      n = { notte: 1, v: 'scegli', k: 'n1.1' };
    const L = [t({ ...n, my: null }), t({ ...n, my: ['p1'] }), t({ ...n, tu: 1 }), t({ notte: 1, v: 'attesa' })];
    Profili.letta = 'n1.1';
    L.push(t({ ...n, my: null }), t({ ...n, my: ['p1'] }), t({ notte: 1, v: 'segreto', my: null }));
    L.push(t({ v: 'scegli', my: null }), t({ v: 'scegli', my: 'x' }), t({ v: 'attesa', my: null }));
    Profili.letta = '';
    return L.map(Number).join('');
  });
  T('di notte è uguale per tutti: dice solo chi non ha ancora guardato', notte === '1110001100', notte);

  // carte: a turno, dallo stesso telefono
  await apri('briscola');
  await att(300);
  await J(() => S.R.s === 'set' && document.querySelector('#app .btn.pri')?.click());
  await fino(() => S.R.s === 'gioco');
  await J(() => {
    const R = S.R;
    R.po = ['p1', 'p2', ...R.po.filter(i => !['p1', 'p2'].includes(i))].slice(0, R.po.length);
    R.t = 1;
    R.mosse++;
    render();
  });
  T('briscola: tocca a Luca', await tocca('Luca'));
  await passa('Luca');
  const carte = k => pag(k).evaluate(() => (schermo.h || []).join());
  await fino(() => schermo.v === 'mano' && schermo.tu, null, pag('1'));
  T('briscola: a ognuno le sue carte', (await carte('1')) && (await carte('1')) !== (await carte('')), await carte('1'));
  await A.screenshot({ path: OUT + 'profili_carte.png' });
  const alta = await pag('1').evaluate(() => document.documentElement.scrollHeight - innerHeight);
  T('briscola: la mano sta nello schermo piccolo', alta <= 4, String(alta));
  const n0 = await J(() => S.R.mani[1].length);
  await pag('1').locator('.cartam').last().click();
  await pag('1').locator('.giocam').click();
  T('briscola: Luca gioca', await fino(n => S.R.mani[1].length === n - 1, n0));

  // la sfida segreta di chi non ha il telefono in mano non lo fa vibrare
  await passa('Ada');
  await J(() => {
    ACT.go('home');
    S.mis.on = 1;
    S.mis.cur = { id: 'p2', s: 'corso', n: 5, i: 0, cambi: 0, da: Date.now(), fine: Date.now() + 9e5 };
    render();
  });
  await A.evaluate(() => (top.vibrate_ = 0));
  await fino(() => !!schermo.mis, null, pag('1'));
  await att(600);
  T('la sfida di Luca non si sente mentre c’è Ada', (await A.evaluate(() => top.vibrate_)) === 0);
  T('e ad Ada non arriva', !(await pag('').evaluate(() => !!schermo.mis)));
  await J(() => ((S.mis.cur = null), (S.mis.on = 0), render()));

  // chi non è davanti resta collegato
  const da = await J(() => S.people.slice(0, 2).map(x => Date.now() - Tel.live[x.tel].last));
  T(
    'le due pagine restano collegate',
    da.every(x => x < 9000),
    da.join(),
  );

  // ricaricata o messa via: chi la riprende dice chi è
  await A.reload();
  await A.waitForSelector('.profsono .btn');
  T(
    'dopo una ricarica chiede chi ha il telefono',
    (await A.innerText('#profcopri h1')) === 'Chi ha il telefono?' && (await A.locator('.profsono .btn').count()) === 2,
  );
  await A.screenshot({ path: OUT + 'profili_chi.png' });
  await sono('Luca').click();
  T('e ognuno è ancora al suo posto', await fino(() => schermo?.me?.n === 'Luca', null, pag('1')));

  // il telefono di Luca torna carico a metà di un gioco con i segreti: serve un sì, e intanto non riceve niente
  await apri('impostore');
  await fino(() => schermo?.v === 'segreto', null, pag('1'));
  const parola = await J(() => JSON.stringify(G.impostore.segreto(S.R, 'p2').w));
  await V.context().setOffline(false);
  await V.goto(vUrl);
  await V.waitForSelector('.o.g button');
  await V.locator('.o.g button', { hasText: 'Luca' }).click();
  await V.locator('.o.g button', { hasText: 'Sì, sono Luca' }).click();
  T('con dei segreti il suo telefono aspetta un sì', await fino(() => /^Sei Luca/.test(schermo?.t || ''), null, V));
  T('intanto non riceve la parola', !(await V.evaluate(() => JSON.stringify(schermo))).includes(parola));
  T(
    'e il posto è ancora sul telefono di Ada',
    await J(
      () =>
        S.phones[S.people[1].tel].era == null && S.people[1].tel && !Object.values(S.phones).some(x => x.pid === 'p2' && x.vuole),
    ),
  );
  // un altro telefono ancora, che non è mai stato il suo, può chiederlo ma aspetta un sì, e non legge niente
  const altro = await J(() => {
    const t = 'ALTR00000000';
    S.phones[t] = { pub: 'y', pid: null, q: 0 };
    Tel.live[t] = { last: Date.now(), seq: 0, ack: 0, da: 0, js: '' };
    Tel.fai(t, S.phones[t], { t: 'sono', v: 'p2' });
    const s = Tel.schermo(t);
    const r = [!S.phones[t].pid, S.phones[t].vuole === 'p2', s.v === 'attesa' && !s.me].join();
    delete S.phones[t];
    delete Tel.live[t];
    return r;
  });
  T('un telefono che non è mai stato di Luca aspetta un sì', altro === 'true,true,true', altro);
  await p.locator('[data-a=telSi]').click();
  T('Luca riprende il posto dal suo', await fino(() => schermo?.me?.n === 'Luca', null, V));
  T(
    'e sul telefono di Ada resta solo Ada',
    await fino(() => document.body.classList.contains('solo') && Profili.L.length === 1, null, A),
  );
  await sono('Ada').click();
  await A.screenshot({ path: OUT + 'profili_solo.png' });
  await A.reload();
  await A.waitForSelector('header .mio');
  T(
    'tornata sola, la pagina è quella di sempre',
    !(await A.locator('#proftab, iframe').count()) && (await A.innerText('header .mio')) === 'Ada',
  );

  // una persona nuova, poi si toglie
  await A.click('header button');
  await A.locator('.lista button', { hasText: 'Aggiungi' }).click();
  await A.waitForSelector('#proftab button');
  const k = await A.evaluate(() => Profili.L.at(-1).p);
  await pag(k).fill('#nome', 'Zoe');
  await pag(k).locator('form .btn').click();
  await pag(k).locator('.edav .pri').click();
  T('una persona nuova entra dallo stesso telefono', await fino(() => S.people.some(x => x.name === 'Zoe' && x.tel)));
  await pag(k).locator('header button').first().click();
  await pag(k).locator('.lista button', { hasText: 'Togli' }).click();
  await pag(k).locator('.lista button', { hasText: 'Sicuro' }).click();
  T('e si toglie: resta in lista senza telefono', await fino(() => S.people.some(x => x.name === 'Zoe' && !x.tel)));
  T('il telefono torna ad Ada', await fino(() => Profili.L.length === 1, null, A));
  console.log(`profili: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('ROTTO', e);
  process.exit(1);
});
