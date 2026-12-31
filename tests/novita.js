// Telefoni che si scollegano e rientrano, shottino, gara e svago, difficoltà, premi, gioco a caso, bomba: node novita.js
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
    p = await L.tv(b, { calm: 1, clock: false });
  const J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice);
  const fino = async (f, ms = 9000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f)) return true;
      await att(100);
    }
    return false;
  };
  const F = [];
  for (const n of NOMI.slice(0, 5)) F.push(await L.phone(b, cod, n, { bot: false }));
  for (const [i, f] of F.entries()) {
    await f.waitForSelector('#nome');
    await f.fill('#nome', f.nome);
    if (i === 1) await f.click('#beve');
    await f.click('form .btn');
    await f.waitForSelector('.edav .pri');
    await f.click('.edav .pri');
    for (let q = 0; q < 50 && (await J(() => S.people.length)) <= i; q++) await att(100);
  }
  T('la sorpresa alcolica si sceglie entrando', await J(() => S.people.map(x => +x.beve).join('') === '01000'));

  /* chi si scollega */
  await J(() => {
    Tel.pazienza = 9500; // un segno di vita ogni 8 secondi
    give([S.people[0].id], 7);
    start('impostore');
    S.R.imp = [S.people[0].id];
    S.R.vis = {};
    render();
  });
  await F[0].waitForSelector('.hold:not(.spiega)');
  await F[0].context().close();
  for (const f of F.slice(1)) {
    await f.waitForSelector('.hold:not(.spiega)');
    await f.dispatchEvent('.hold:not(.spiega)', 'pointerdown', { pointerId: 1 });
    await f.dispatchEvent('.hold:not(.spiega)', 'pointerup', { pointerId: 1 });
    await f.click('text=Ho visto');
  }
  T(
    'la TV aspetta chi si è scollegato',
    await fino(() => document.querySelector('.assenti')?.innerText.includes(S.people[0].name), 16000),
  );
  await p.screenshot({ path: __dirname + '/out/assente.png' });
  T('non aspetta gli altri', await J(() => attesi().length === 1));
  const nuovo = await L.phone(b, cod, 'x', { bot: false });
  await nuovo.waitForSelector('.o.g button');
  T('chi entra vede solo i nomi liberi', (await nuovo.locator('.o.g button').count()) === 1);
  await nuovo.fill('#nome', 'marco');
  await nuovo.click('form .btn');
  await nuovo.waitForSelector('[role=alert]');
  T('scrivere il proprio nome porta al nome da toccare', /tocca il tuo nome/.test(await nuovo.innerText('[role=alert]')));
  await nuovo.screenshot({ path: __dirname + '/out/rientro.png' });
  await nuovo.click('.o.g button');
  await nuovo.click('text=Sì, sono Marco');
  // la partita ha dei segreti: un telefono nuovo aspetta un sì, e intanto non riceve niente
  await nuovo.waitForSelector('h1:text-is("Sei Marco?")');
  T('un telefono nuovo aspetta un sì', await fino(() => document.querySelector('[data-a=telSi]')?.textContent === 'Sì, è Marco'));
  T('e intanto non riceve il segreto', !/impostore\W/i.test(await nuovo.evaluate(() => JSON.stringify(schermo))));
  await p.screenshot({ path: __dirname + '/out/nuovo-telefono.png' });
  await p.click('[data-a=telSi]');
  await nuovo.waitForSelector('.hold:not(.spiega)');
  await nuovo.dispatchEvent('.hold:not(.spiega)', 'pointerdown', { pointerId: 1 });
  T('rientra da un altro telefono con il suo ruolo', (await nuovo.innerText('.seg2 b')) === 'Sei l’impostore');
  await nuovo.dispatchEvent('.hold:not(.spiega)', 'pointerup', { pointerId: 1 });
  T('e con i suoi punti', (await nuovo.innerText('#h .p')) === '7 punti' && (await J(() => S.people.length === 5)));
  T('la TV non aspetta più', await fino(() => !document.querySelector('.assenti')));
  F[0] = nuovo;

  /* tempo fermo mentre si aspetta, e avanti sulla TV */
  const casa = F[2].url();
  await F[2].goto('about:blank'); // telefono spento
  await J(() => {
    start('navale');
    const R = S.R;
    Object.assign(R, { modo: 'pers', sel: [S.people[2].id, S.people[3].id] });
    ACT.navM();
    R.sq = [S.people[2].id, S.people[3].id];
    ACT.navV();
    R.t = R.sq.indexOf(S.people[2].id); // tocca a chi manca
    clock(60);
    render();
  });
  T('il tempo si ferma se tocca a chi manca', await fino(() => S.R.att === 1 && S.R.rest > 0 && !S.R.end, 16000));
  await p.waitForSelector('.assenti');
  await J(() => document.querySelector('[data-a=daTv]').click());
  T('si va avanti sulla TV e il tempo riparte', await fino(() => S.R.end > 0 && !document.querySelector('.assenti'), 3000));
  T('ora conta come chi non ha il telefono', await J(() => !tel(S.people[2].id) && S.people[2].tel !== null));
  await F[2].goto(casa);
  T('quando il telefono torna si riprende da lì', await fino(() => tel(S.people[2].id), 12000));
  await F[2].waitForSelector('#h button');
  T('ed è ancora lui', (await F[2].innerText('#h')).includes(NOMI[2]));

  /* stesso telefono, tutta la serata */
  await F[1].reload();
  await F[1].waitForSelector('#h button');
  T('lo stesso telefono ritrova da solo il suo posto', (await F[1].innerText('#h')).includes(NOMI[1]));
  await J(() => (Tel.pazienza = 1e9));

  /* gara, svago */
  const somma = () => J(() => S.people.reduce((a, x) => a + x.pts, 0));
  let s0 = await somma();
  await J(() => {
    start('emoji');
    ACT.gara(0);
    ACT.step(2);
    ACT.uno(S.people[1].id);
    render();
  });
  T('per svago non dà punti', (await somma()) === s0 && (await J(() => S.R.s === 3)));
  await J(() => {
    start('emoji');
    ACT.gara(1);
    ACT.uno(S.people[1].id);
    render();
  });
  T('in gara sì', (await somma()) === s0 + 1);

  /* difficoltà */
  T(
    'ogni difficoltà pesca solo i suoi testi',
    await J(() =>
      [1, 2, 3].every(d => {
        S.diff = d;
        // finiti quelli del livello si passa al più vicino: se ne pescano al massimo quanti ce ne sono
        return ['emoji', 'numero', 'bomba', 'stress', 'intesa', 'impostore', 'cinque'].every(k => {
          S.used[k] = [];
          return Array.from({ length: Math.min(60, adatti(k).length) }, () => TESTI[k][deal(k)].f).every(f => f === d);
        });
      }),
    ),
  );
  await J(() => (S.diff = 2));

  /* a caso */
  T(
    'gioco a caso: mai due volte lo stesso finché ce ne sono altri',
    await J(() => {
      S.casuali = [];
      S.R = null;
      const v = [];
      for (let i = 0; i < 12; i++) {
        ACT.caso();
        v.push(S.R.g);
      }
      return new Set(v).size === 12 && !v.some(g => LUNGHI.includes(g));
    }),
  );

  /* shottino */
  await J(() => {
    shotOn = null;
    S.freq = 'raro';
    S.prossimo = 0;
    S.view = 'home';
    S.R = null;
    render();
    S.cat = 'bluff';
    render();
    S.cat = '';
    document.querySelector('[data-v=vero]').click();
    document.querySelector('[data-a=avvia]').click();
  });
  T('a inizio serata non esce subito', await J(() => !shotOn && S.prossimo > Date.now() + 34 * 6e4));
  await J(() => {
    S.prossimo = Date.now() - 1;
    ACT.timer(20);
    passaggio('timer');
    render();
  });
  T('mai mentre parte il tempo', await J(() => !shotOn && S.R.end > 0));
  await J(() => {
    S.R = null;
    S.view = 'santa';
    ACT.santa('ordine');
    render();
    document.querySelector('[data-a=santaNext]').click();
  });
  T('esce anche nel Secret Santa', await J(() => !!shotOn && shotOn.ids.every(i => P(i).beve)));
  T('poi passa almeno mezz’ora', await J(() => S.prossimo > Date.now() + 34 * 6e4));
  await J(() => {
    document.querySelector('[data-a=drank]').click();
    S.santa = null;
  });

  /* premi */
  T(
    'i premi tornano sempre al centesimo, e quelli scritti a mano restano',
    await J(() => {
      for (let i = 0; i < 4000; i++) {
        const k = i % 2 ? 'gioco' : 'tombola',
          q = premi(k);
        Object.assign(q, { modo: 't', tot: cent(Math.random() * [5, 50, 900][i % 3]), n: 1 + rnd(10), mano: {} });
        const n = premiDividi(k).v.length;
        if (i % 4 === 1) q.mano[rnd(n)] = cent(q.tot * Math.random());
        const r = premiDividi(k),
          t = cent(r.v.reduce((a, x) => a + x, 0));
        if (r.v.some(x => x < 0 || !Number.isFinite(x)) || Math.abs(t + r.avanzo - r.tot) > 0.001) return false;
        if (Object.keys(q.mano).length < n && r.avanzo) return false;
        if (Object.entries(q.mano).some(([j, x]) => r.v[j] !== x)) return false;
      }
      S.premi = {};
      return true;
    }),
  );
  await J(() => {
    S.view = 'premi';
    S.R = null;
    render();
  });
  await p.fill('[data-premio="gioco|quota"]', '7,50');
  await p.press('[data-premio="gioco|quota"]', 'Tab');
  T('cifra a persona per persone', await fino(() => premiTot(premi('gioco')) === 37.5 && app.innerText.includes('37,50 €')));

  /* ricerca */
  await J(() => {
    S.view = 'home';
    render();
  });
  await p.fill('#cerca', 'jeop');
  T('la ricerca trova anche con altre parole', (await p.locator('.tile').count()) === 1);
  await p.fill('#cerca', '');
  T('svuotata, tornano i sette consigliati', (await p.locator('.tile').count()) === 7);
  await p.click('[data-a=cat][data-v=tutti]');
  T('«Tutti» li ha tutti', (await p.locator('.indice button').count()) === (await J(() => TILES.length)));
  T(
    'ogni gioco sta in un tipo solo e ha la sua frase',
    await J(() => new Set(TILES).size === TILES.length && Object.keys(G).every(k => TILES.includes(k) && FRASI_G[k])),
  );
  await p.click('[data-a=cat][data-v=""]');

  /* tombola */
  T(
    'cartelle giuste: 15 numeri, 5 per riga, colonne in ordine',
    await J(() => {
      for (let i = 0; i < 3000; i++) {
        const g = cartella();
        if (g.filter(Boolean).length !== 15) return false;
        for (let r = 0; r < 3; r++) if (g.slice(r * 9, r * 9 + 9).filter(Boolean).length !== 5) return false;
        for (let c = 0; c < 9; c++) {
          const v = [0, 1, 2].map(r => g[r * 9 + c]).filter(Boolean);
          if (!v.length || v.some((x, j) => (j && x <= v[j - 1]) || (x === 90 ? 8 : Math.floor(x / 10)) !== c)) return false;
        }
      }
      return true;
    }),
  );

  /* intesa: stop, risposta, parola nuova, tempo che riparte */
  await J(() => {
    S.sec = 60;
    start('intesa');
    const R = S.R,
      ids = S.people.map(x => x.id);
    R.ps = [ids[1], ids[3], ids[4]];
    R.s = 2;
    R.i = deal('intesa');
    clock(60);
    render();
  });
  await F[4].waitForSelector('.bztasto.su');
  T(
    'chi indovina ha Stop e non vede la parola',
    await J(() => !JSON.stringify(Tel.schermo(S.people[4].tel)).includes(tx(S.R).t)),
  );
  await F[4].click('.bztasto.su');
  T('Stop dal telefono ferma il tempo', await fino(() => S.R.hold > 0 && !S.R.end && S.R.rest > 0));
  const w0 = await J(() => ({ i: S.R.i, r: S.R.rest }));
  await p.click('text=Persone');
  await att(200);
  await J(() => {
    ACT.side();
    render();
  });
  T('aprire e chiudere le persone non fa ripartire il tempo', await J(() => !S.R.end && S.R.hold > 0));
  await F[1].click('button:text-is("Giusta")');
  T('Giusta: un punto, parola nuova e il tempo riparte da dov’era', await fino(() => S.R.n === 1 && S.R.end > 0 && !S.R.hold));
  T('stesso tempo di prima', await J(w => S.R.i !== w.i && Math.abs(S.R.end - Date.now() - w.r) < 1500, w0));
  await p.keyboard.press(' ');
  T('con i telefoni la barra spaziatrice non ferma niente', await J(() => !S.R.hold));
  await att(900); // un passo subito dopo la parola nuova non vale
  await F[4].click('.bztasto.su');
  await fino(() => S.R.hold > 0);
  await p.screenshot({ path: __dirname + '/out/stop.png' });
  await F[1].locator('button', { hasText: 'Passo' }).click();
  await fino(() => S.R.skip === 2);
  T('Passo: ne restano due e si riparte', await J(() => S.R.skip === 2 && S.R.n === 1 && S.R.end > 0));
  await p.screenshot({ path: __dirname + '/out/stop0.png' });
  await F[4].click('.bztasto.su');
  await F[1].click('button:text-is("Sbagliata")');
  T('Sbagliata toglie un punto', await fino(() => S.R.n === 0 && S.R.end > 0));
  /* chi indovina non ha il telefono: ferma con la barra spaziatrice, segna chi suggerisce */
  await J(() => {
    window.giu = true;
    for (const x of S.people.filter(x => x.id === S.R.ps[2]))
      Object.defineProperty(x, 'senza', { get: () => window.giu, set() {}, configurable: true, enumerable: true });
    render();
  });
  await p.keyboard.press(' ');
  await p.keyboard.press(' ');
  T('la barra ferma, e un secondo colpo non segna niente', await J(() => S.R.hold > 0 && S.R.n === 0));
  await F[1].click('button:text-is("Giusta")');
  T('e si segna dal telefono', await fino(() => S.R.n === 1 && S.R.end > 0));
  await J(() => {
    window.giu = false;
    render();
  });

  /* bomba */
  await J(() => {
    start('bomba');
    render();
    ACT.bombaV();
    render();
  });
  const chi = await J(() => S.people.findIndex(x => x.id === S.R.ha));
  await F[chi].waitForSelector('.grande');
  await F[chi].click('.grande', { force: true }); // pulsa: non sta mai fermo
  T('la bomba passa dal telefono', await fino(() => S.R.mosse === 2));
  await J(() => (S.R.end = Date.now() + 50));
  T('scoppia in mano a chi ce l’ha', await fino(() => S.R.s === 3 && S.R.top === S.R.ha && !!document.querySelector('.boom')));
  await p.screenshot({ path: __dirname + '/out/boom.png' });

  /* persona aggiunta dal computer */
  await J(() => {
    S.view = 'home';
    S.R = null;
    side = true;
    render();
  });
  await p.fill('#nome', 'Zio');
  await p.click('#beveN');
  await J(() => render());
  await p.click('#add button');
  T(
    'dal computer: nome e scelta restano finché non si aggiunge',
    await J(() => S.people.at(-1).name === 'Zio' && S.people.at(-1).beve),
  );
  /* senza persone: si guarda e si prova tutto */
  const q = await L.tv(b, { calm: 1, clock: false }),
    K = (f, a) => q.evaluate(f, a),
    cod2 = await K(() => S.net.codice);
  await q.screenshot({ path: __dirname + '/out/scelta.png' });
  T(
    'nella prima pagina c’è un solo tasto principale, con il codice da inquadrare',
    (await q.locator('.benvenuto .opt.oro .qr').count()) === 1 && !(await q.locator('.benvenuto .btn.pri:visible').count()),
  );
  // la prova con il telefono accanto è una pagina a parte (tests/occhiata.js)
  T(
    '«Dai un’occhiata» apre la prova con il telefono accanto',
    await K(() => /^occhiata\.html/.test([...document.querySelectorAll('.benvenuto a')].find(e => e.textContent === 'Dai un’occhiata')?.getAttribute('href'))),
  );
  await K(() => (ACT.go('home'), render()));
  T(
    'si entra anche con zero persone',
    await K(() => S.view === 'home' && !S.people.length && document.querySelectorAll('.tile').length === 7),
  );
  // da ogni pagina la stessa fascia porta a giocare davvero
  T(
    'chi guarda ha sempre in vista «Giocate davvero», una volta sola',
    await K(() =>
      ['home', 'teams', 'santa', 'score', 'libero', 'premi', 'ruota', 'dadi', 'parole', 'game'].every(v => {
        v === 'game' ? ACT.play('trivia') : ACT.go(v);
        render();
        const e = document.querySelectorAll('[data-a=inizia]'),
          r = e[0]?.getBoundingClientRect();
        return e.length === 1 && r.width > 40 && r.top >= 0 && r.bottom < innerHeight && !document.querySelector('.prova');
      }),
    ),
  );
  await q.click('[data-a=inizia]');
  T(
    'e si arriva ad aggiungere i giocatori, senza tracce della prova',
    await K(() => S.view === 'entra' && !!document.querySelector('#add') && !S.prova && !S.people.length && !occhio.textContent),
  );
  for (const n of ['Uno', 'Due']) {
    await q.fill('#nome', n);
    await q.click('#add button');
  }
  await q.click('text=Siamo in 2');
  T(
    'in due si gioca davvero e la fascia sparisce',
    await K(() => S.view === 'home' && !occhio.textContent && S.people.length === 2),
  );
  await K(() => {
    S.people = [];
    render();
  });
  const aperti = await K(
    () =>
      TILES.filter(g => G[g]).filter(g => {
        ACT.play(g);
        render();
        const si = S.view === 'game' && S.R?.g === g && !!S.prova && !!document.querySelector('[data-a=inizia]');
        ACT.go('home');
        render();
        return si && !S.people.length && !S.teams.length && !S.prova;
      }).length,
  );
  T('ogni gioco si apre in prova e non lascia tracce', aperti === (await K(() => TILES.filter(g => G[g]).length)), aperti);
  await q.click('[data-a=cat][data-v=quiz]');
  await q.click('[data-v=emoji]');
  await q.click('text=Avvia partita');
  await q.click('text=Mostra il titolo');
  await q.click('#app .chip');
  T('in prova niente punti', await K(() => S.R.s === 3 && !S.log.length && S.people.every(x => !x.pts)));
  await q.screenshot({ path: __dirname + '/out/prova.png' });
  await K(() => {
    start('impostore');
    render();
  });
  await q.screenshot({ path: __dirname + '/out/prova2.png' });
  await K(() => {
    start('stress');
    S.R.s = 1;
    clock(30);
    render();
  });
  const rid = await K(() => S.R.id);
  await K(() => {
    for (const n of ['Rosa', 'Pino']) entra(n, false);
    render();
  });
  T(
    'chi si aggiunge a metà prende un posto e la partita resta quella',
    await K(id => S.R.id === id && S.R.s === 1 && !S.prova && S.people.length === 2 && S.R.ps.every(i => P(i) && !P(i).f), rid),
  );
  await K(() => {
    S.R.ok = [0, 1, 2, 3];
    S.R.s = 2;
    ACT.stressP();
    render();
  });
  T('e da lì i punti contano', await K(() => S.log.length === 1 && S.people.some(x => x.pts === 2)));
  await K(() => {
    S.people = [];
    S.log = [];
    ACT.go('home');
    render();
  });
  const solo = await L.phone(b, cod2, 'Solo', { bot: false });
  await solo.fill('#nome', 'Anna');
  await solo.click('form .btn');
  await solo.waitForSelector('.edav .pri');
  await solo.click('.edav .pri');
  await K(() => {
    start('lati');
    ACT.voti();
    render();
  });
  T(
    'una persona sola con il telefono: gli altri d’esempio votano da soli',
    await K(() => S.people.length === 6 && new Set(S.people.map(x => x.name)).size === 6),
  );
  await solo.waitForSelector('.o button');
  T(
    'un tocco dato mentre cambia la domanda non risponde a quella nuova',
    await solo.evaluate(() => {
      const [prima, my] = [davanti, schermo.my];
      davanti = 'domanda di prima';
      rispondi(schermo.o[0][0]);
      return schermo.my === my && davanti === prima;
    }),
  );
  await solo.locator('.o button').first().click();
  for (let i = 0; i < 100 && (await K(() => S.R.s)) !== 3; i++) await att(100);
  T('e il voto si chiude', await K(() => S.R.s === 3 && !S.log.length));
  await K(() => {
    ACT.go('santa');
    ACT.santa('ordine');
    render();
  });
  T(
    'anche il Secret Santa si prova',
    await K(() => !!S.prova && S.santa.o.length === 6 && !!document.querySelector('[data-a=inizia]')),
  );
  await q.screenshot({ path: __dirname + '/out/prova3.png' });
  await K(() => {
    ACT.go('score');
    render();
  });
  T('uscendo restano solo le persone vere', await K(() => !S.prova && !S.santa && S.people.length === 1));
  await q.close();
  console.log('OK', ok, 'ERRORI', L.err.length);
  await b.close();
})().catch(e => {
  console.log('CRASH', e.message, e.stack.split('\n').filter(x => /novita/.test(x))[0]);
  process.exit(1);
});
