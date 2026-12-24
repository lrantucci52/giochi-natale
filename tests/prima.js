// La pagina prima di ogni gioco, le parole segrete (telefono proprio, prestato, scollegato), l'Impostore, i voti svelati.
const L = require('./lib');
const { NOMI, att, note } = L;
let ok = 0;
const T = (n, v, x = '') => {
  if (v) ok++;
  else note('FALLITO ' + n, x);
  if (v) console.log(' ok', n);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, ms = 6000, a) => {
      for (let t = 0; t < ms; t += 100) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    };
  const cod = await J(() => S.net.codice);
  await J(
    n => {
      n.forEach(x => entra(x, false));
      S.view = 'home';
      render();
    },
    NOMI.slice(0, 8),
  );

  /* pagina prima */
  const male = await J(() => {
    const r = [];
    for (const g of TILES.filter(k => G[k])) {
      ACT.play(g);
      render();
      // con una parola segreta e nessun telefono si aspetta: qui si sceglie la TV, Taboo non può
      if (G[g].parola) {
        if (app.querySelector('[data-a=avvia]')) r.push(g + ' parte senza telefoni');
        if (G[g].soloTel) continue;
        app.querySelector('[data-a=segreti][data-v=gira]').click();
      }
      if (S.R.s !== 'prima' || !app.querySelector('[data-a=avvia].grande')) r.push(g + ' senza avvio');
      if (haDiff(g) && !app.querySelector('[data-a=diff]')) r.push(g + ' senza difficoltà');
      if (app.querySelectorAll('.prima .lista > *').length > 3) r.push(g + ' troppe scelte in vista');
      app.querySelector('[data-a=altreS]')?.click();
      if (!app.querySelector('[data-a=gara]')) r.push(g + ' senza punti');
      app.querySelector('[data-a=avvia]').click();
      if (G[g].teams) app.querySelector('[data-a=sqVia]').click();
      S.segreti = 'tel';
      if (S.R.g !== g || S.R.s === 'prima') r.push(g + ' non parte');
      if (document.querySelector('#app [data-a=diff],#nav [data-a=diff],[data-a=gara],[data-a=liv]'))
        r.push(g + ' scelte dentro');
    }
    return r;
  });
  T('ogni gioco: scelte prima, niente scelte durante', !male.length, male.join());
  T(
    'punti e difficoltà scelti prima valgono in partita',
    await J(() => {
      ACT.play('emoji');
      ACT.diff(3);
      ACT.gara(0);
      ACT.avvia();
      const r = tx(S.R).f === 3 && !inGara('emoji');
      ACT.play('emoji');
      ACT.gara(1);
      ACT.diff(2);
      return r;
    }),
  );

  /* un telefono solo, di chi indovina */
  const tv = () => J(() => app.innerText.toLowerCase());
  const parola = () => J(() => tx(S.R).t.toLowerCase());
  const f0 = await L.phone(b, cod, NOMI[0], { bot: false });
  await f0.click(`text=${NOMI[0]}`);
  T('riprende il suo nome', await fino(() => tel(S.people[0].id)));
  await J(() => {
    start('intesa');
    const i = S.people.map(x => x.id);
    S.R.team = null;
    S.R.ps = [i[1], i[2], i[0]];
    S.R.spin = 0;
    render();
  });
  await f0.waitForSelector('text=Passa il telefono');
  T('la TV dice quale telefono prendere', (await tv()).includes('prendete il telefono di marco'));
  await J(() => {
    S.R.s = 2;
    S.R.i = deal('intesa');
    clock(60);
    render();
  });
  await f0.waitForSelector('.parola');
  T('la parola è sul telefono prestato', (await f0.innerText('.parola')).toLowerCase() === (await parola()));
  T('e non sulla TV', !(await tv()).includes(await parola()));

  /* con il telefono di chi suggerisce, quello di chi indovina ha solo Stop */
  const f1 = await L.phone(b, cod, NOMI[1], { bot: false });
  await f1.click(`text=${NOMI[1]}`);
  await f1.waitForSelector('.parola');
  await f0.waitForSelector('.grande');
  T('la parola passa a chi suggerisce', (await f1.innerText('.parola')).toLowerCase() === (await parola()));
  const w = await parola();
  T('chi indovina non la vede', !(await f0.locator('#m .parola').allInnerTexts()).some(t => t.toLowerCase().includes('' + w)));

  /* chi suggerisce perde il telefono: tempo fermo, poi la parola va altrove, mai a sorpresa sulla TV */
  await J(() => (Tel.pazienza = 9000));
  await f1.close();
  T('il tempo si ferma se cade il telefono con la parola', await fino(() => S.R.att === 1 && !S.R.end, 16000));
  await J(() => {
    S.segreti = 'gira'; // chi ha scelto apposta la TV
    S.people[0].senza = true; // e l'altro telefono non si usa
    ACT.daTv();
    render();
  });
  T(
    'senza altri telefoni prima ci si gira, poi appare sulla TV',
    await J(() => S.R.s === 1 && !app.innerText.includes(tx(S.R).t) && /girati/i.test(app.innerText)),
  );
  T('riparte da dov’era', await fino(() => S.R.s === 2 && S.R.end - Date.now() < 58000, 7000));
  await J(() => {
    S.segreti = 'tel';
    Tel.pazienza = 1e9;
    S.people.forEach(x => (x.senza = false));
  });

  /* scelta «Sulla TV» */
  T(
    'chi preferisce girarsi lo sceglie prima',
    await J(() => {
      S.segreti = 'gira';
      start('canta');
      S.R.s = 2;
      clock(30);
      render();
      const r = app.innerText.includes(tx(S.R).t) && !JSON.stringify(Tel.schermo(S.people[0].tel)).includes(tx(S.R).t);
      S.segreti = 'tel';
      return r;
    }),
  );

  /* cambiare chi gioca */
  await J(() => {
    start('intesa');
    S.R.team = null;
    S.R.ps = S.people.slice(0, 3).map(x => x.id);
    S.R.spin = 0;
    render();
    document.querySelector('[data-a=cambia][data-v="2"]').click();
  });
  await J(() => document.querySelector(`[data-a=scambia][data-v=${S.people[0].id}]`).click());
  T('si scambiano i compiti', await J(() => S.R.ps[2] === S.people[0].id && S.R.ps[0] === S.people[2].id && S.R.cam == null));
  await J(() => document.querySelector('[data-a=cambia][data-v="0"]').click());
  await J(() => document.querySelector(`[data-a=scambia][data-v=${S.people[6].id}]`).click());
  T('si sceglie una persona precisa', await J(() => S.R.ps[0] === S.people[6].id));

  /* impostore: interruttori e telefono che gira */
  const casi = await J(() => {
    const r = [];
    for (const cat of [true, false])
      for (const aiuto of [true, false]) {
        S.imp = { cat, aiuto, n: 1 };
        start('impostore');
        tx(S.R).a ||= 'AIUTOPROVA';
        const x = G.impostore.segreto(S.R, S.R.imp[0]),
          y = G.impostore.segreto(S.R, S.R.first);
        if (x.l.includes(tx(S.R).c) !== cat || x.l.includes(tx(S.R).a) !== aiuto) r.push([cat, aiuto, x.l]);
        if (JSON.stringify(x).includes(tx(S.R).t)) r.push('parola all’impostore');
        if (!x.i || !y.i || JSON.stringify(Object.keys(x)) !== JSON.stringify(Object.keys(y))) r.push('si riconosce da fuori');
        if (tx(S.R).a === 'AIUTOPROVA') delete tx(S.R).a;
      }
    S.imp = { cat: true, aiuto: false, n: 0 };
    return r;
  });
  T('impostore: categoria e aiuto si accendono da soli o insieme', !casi.length, JSON.stringify(casi));
  await J(() => {
    S.people[1].tel = null; // il suo telefono è spento da prima
    start('impostore');
    render();
  });
  const visti = new Set();
  for (let i = 0; i < 8; i++) {
    await f0.waitForSelector('button:text-is("Ho visto")');
    visti.add(await f0.innerText('h1'));
    const chiuso = await f0.isDisabled('button:text-is("Ho visto")');
    await f0.dispatchEvent('.spiega', 'pointerdown', { pointerId: 1 });
    await f0.dispatchEvent('.spiega', 'pointerup', { pointerId: 1 });
    if (!chiuso || !(await f0.isDisabled('button:text-is("Ho visto")'))) note('spiega', '«Ho visto» si accende troppo presto');
    await f0.dispatchEvent('.hold:not(.spiega)', 'pointerdown', { pointerId: 1 });
    if ((await f0.innerText('.seg2')) === 'Nascosto') note('segreto', 'non si vede');
    await f0.dispatchEvent('.hold:not(.spiega)', 'pointerup', { pointerId: 1 });
    await f0.click('button:text-is("Ho visto")');
    await fino(n => Object.keys(S.R.vis).length > n, 3000, i);
  }
  T(
    'un telefono solo: se lo passano tutti',
    visti.size === 8 && (await J(() => S.R.ps.every(i => S.R.vis[i]))),
    [...visti].join(),
  );
  T('la TV dice che sono pronti', await fino(() => /tutti pronti/i.test(app.innerText)));

  /* chi è più probabile: classifica dal basso */
  await J(() => {
    start('probabile');
    render();
  });
  T(
    'la frase appare subito, sulla TV o sul telefono di chi la sceglie',
    await J(() => app.innerText.includes(tx(S.R).t) !== sceglieLui(S.R)),
  );
  await J(() => {
    ACT.prob();
    const i = S.people.map(x => x.id),
      v = [2, 2, 2, 2, 3, 3, 4, 0];
    i.forEach((x, k) => votato(x, i[v[k]]));
    render();
  });
  T('parte la classifica', await fino(() => S.R.s === 'podio', 3000));
  await fino(() => S.R.k === 1);
  T(
    'prima si vede il fondo, non chi è primo',
    await J(() => !app.innerText.includes(name(S.people[2].id)) && app.innerText.includes(name(S.people[4].id))),
  );
  await p.screenshot({ path: __dirname + '/out/podio.png' });
  T('poi il primo posto e la difesa', await fino(() => S.R.s === 4 && S.R.end > 0 && S.R.top[0] === S.people[2].id, 9000));
  await p.screenshot({ path: __dirname + '/out/podio2.png' });
  T(
    'alla fine il riepilogo',
    await J(() => {
      for (let k = 0; k < 3; k++) S.frasi.push({ t: TESTI.probabile[k].t, top: [S.people[k].id], n: 3 });
      render();
      document.querySelector('[data-a=probR]').click();
      return app.querySelectorAll('.riepilogo > div').length >= 3;
    }),
  );
  await p.screenshot({ path: __dirname + '/out/riepilogo.png' });
  console.log(`prima: OK ${ok}, errori ${L.err.length}`);
  await b.close();
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
