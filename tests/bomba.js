// La bomba: turni, contestazioni prima e dopo il botto, vite, eliminati, botti, solo TV, chi arriva e chi se ne va, telefoni, misure.
// SOLO=conti (senza telefoni) oppure SOLO=telefoni
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
const NOMI = ['Ada', 'Bea', 'Ciro', 'Dora', 'Elio', 'Fede'];
// migliaia di partite a caso: a ogni passo si rifanno i conti da soli, senza guardare il codice del gioco
const partite = () => {
  const errori = [],
    caso = n => Math.floor(Math.random() * n),
    no = (...x) => errori.length < 12 && errori.push(x.join(' '));
  let botti = 0,
    contesti = 0,
    corretti = 0;
  for (let k = 0; k < 1500; k++) {
    const n = 2 + caso(9);
    S = fresh();
    for (let i = 0; i < n; i++) entra('P' + i, false);
    if (caso(5)) S.people.forEach((p, i) => ((p.tel = 'x' + i), (S.phones['x' + i] = { pid: p.id })));
    S.view = 'game';
    Object.assign(S.bom, {
      g: ['ultimo', 'botti'][caso(2)],
      v: caso(4),
      n: [5, 8, 13][caso(3)],
      c: ['cat', 'let', 'mix'][caso(3)],
      p: ['caso', 'giro'][caso(2)],
      q: caso(2),
    });
    S.miccia = 'cmls'[caso(4)];
    S.bombaM = ['tel', 'mano'][caso(2)];
    S.ok.bomba = ['tutti', 'riceve', 'guida'][caso(3)];
    S.svago.bomba = false;
    start('bomba');
    const R = S.R,
      persi = Object.fromEntries(R.sq.map(i => [i, 0])),
      vite = S.bom.v || (n < 5 ? 2 : 1),
      dentro = () => R.sq.filter(i => S.bom.g === 'botti' || persi[i] < vite),
      ordine = [];
    if (R.modo !== (n > 2 && P(R.sq[0]).tel ? S.bombaM : 'mano')) no('modo', R.modo);
    let tot = 0,
      giri = 0;
    while (S.R === R && R.s !== 'fine' && giri++ < 60) {
      const p = R.parte;
      ACT.bombaV();
      if (R.s !== 1) {
        no('non parte', JSON.stringify(R));
        break;
      }
      const s = (R.end - Date.now()) / 1000;
      if (s < 7.9 || s > 90.1) no('miccia', s);
      if (!bomTesto(R)?.t) no('senza tema');
      if (S.bom.c === 'cat' && R.l) no('lettere non volute');
      if (S.bom.c === 'let' && !R.l) no('categoria non voluta');
      let chi;
      if (R.modo === 'tel') {
        if (p && R.ha !== p) no('non comincia chi deve');
        let ultimo = null; // chi ha parlato per ultimo e a chi era andata
        for (let j = caso(12); j--;) {
          const da = R.ha,
            m = R.mosse;
          if (ultimo && !ultimo.tornata && !caso(3)) {
            ACT.bombaX(R.mosse);
            contesti++;
            if (R.ha !== ultimo.chi) no('la bomba non torna a chi ha parlato');
            ultimo = { ...ultimo, tornata: 1 };
            const h = R.ha;
            ACT.bombaX(R.mosse);
            if (R.ha !== h) no('si contesta due volte la stessa parola');
            continue;
          }
          ACT.bombaP(m);
          ACT.bombaP(m); // il secondo tocco arriva tardi: non conta
          if (R.ha === da) no('resta alla stessa persona');
          if (R.mosse !== m + 1) no('due passaggi con un tocco');
          if (!dentro().includes(R.ha)) no('va a chi è fuori');
          if (ultimo?.tornata && R.ha !== ultimo.a) no('dopo la contestazione non va alla stessa persona');
          if (S.bom.p === 'giro' && !ultimo?.tornata) {
            let i = R.sq.indexOf(da);
            do i = (i + 1) % R.sq.length;
            while (!dentro().includes(R.sq[i]));
            if (R.sq[i] !== R.ha) no('il giro salta qualcuno');
          }
          ultimo = { chi: da, a: R.ha };
        }
        chi = R.ha;
        G.bomba.end(R);
        if (R.s !== 3 || R.top !== chi) no('scoppia alla persona sbagliata');
        if (ultimo && !caso(3)) {
          const altro = ultimo.tornata ? ultimo.a : ultimo.chi;
          ACT.bombaX(R.mosse);
          corretti++;
          if (R.top !== altro) no('dopo il botto non si corregge', R.top, altro, chi);
          chi = altro;
          if (!caso(3)) {
            ACT.bombaX(R.mosse);
            if (R.top === altro) no('non si torna indietro');
            chi = R.top;
          }
        }
      } else {
        G.bomba.end(R);
        if (R.s !== 2) no('non chiede a chi è scoppiata');
        const fuori = R.sq.find(i => !dentro().includes(i));
        if (fuori) {
          ACT.bomba(fuori);
          if (R.s !== 2) no('scoppia a chi è fuori');
        }
        chi = dentro()[caso(dentro().length)];
        ACT.bomba(chi);
        if (!caso(4)) {
          ACT.bombaX(R.mosse);
          if (R.s !== 2) no('non si cambia persona');
          chi = dentro()[caso(dentro().length)];
          ACT.bomba(chi);
        }
      }
      persi[chi]++;
      ordine.push(chi);
      tot++;
      botti++;
      const d = dentro();
      if (bomIn(R).join() !== d.join()) no('chi è in gioco', bomIn(R).length, d.length);
      const basta = S.bom.g === 'botti' ? tot === S.bom.n : d.length === 1;
      if (basta !== bomFinita(R)) no('fine partita');
      if (!basta && d.includes(chi) && R.parte !== chi) no('comincia chi l’ha fatta scoppiare');
      if (!basta && R.parte && !d.includes(R.parte)) no('comincia chi è fuori');
      if (basta) {
        const prima = Object.fromEntries(S.people.map(p => [p.id, p.pts]));
        ACT.bombaZ();
        ACT.bombaZ();
        const presi = i => P(i).pts - prima[i];
        if (R.s !== 'fine') no('non finisce');
        else if (S.bom.g === 'botti') {
          for (const i of R.sq) if (presi(i) !== -persi[i]) no('punti a botti', presi(i), persi[i]);
          const m = Math.min(...Object.values(persi));
          if (R.vince.some(i => persi[i] !== m) || R.vince.length !== R.sq.filter(i => persi[i] === m).length)
            no('chi vince a botti');
        } else {
          // l'ultimo rimasto, poi chi è uscito più tardi
          const usciti = [...new Set([...ordine].reverse())].filter(i => i !== d[0] && persi[i] >= vite),
            fila = [d[0], ...usciti];
          fila.forEach((i, x) => {
            const giusti = x === 0 ? 3 : x < 3 && x < fila.length - 1 ? 3 - x : 0;
            if (presi(i) !== giusti) no('punti fino all’ultimo', x, 'di', fila.length, presi(i), giusti);
          });
        }
      }
    }
    if (S.R === R && R.s !== 'fine') no('partita infinita');
  }
  S = fresh();
  return { errori, botti, contesti, corretti };
};
(async () => {
  const b = await L.chromium.launch();
  if (process.env.SOLO !== 'telefoni') {
    const p = await L.tv(b, { calm: 1 }),
      r = await p.evaluate(partite);
    T(
      `1500 partite rifatte a parte: ${r.botti} botti, ${r.contesti} contestazioni, ${r.corretti} correzioni dopo il botto`,
      !r.errori.length && r.corretti > 200,
      r.errori,
    );
    // tanti temi, uno per uno: nessuno troppo lungo per la TV e per il telefono
    await p.context().close();
  }
  if (process.env.SOLO !== 'conti') {
    const p = await L.tv(b, { calm: 1 }),
      cod = await p.evaluate(() => S.net.codice),
      J = (f, a) => p.evaluate(f, a),
      F = [],
      fino = async (f, a, ms = 6000) => {
        for (let i = 0; i < ms / 100; i++) {
          if (await J(f, a)) return true;
          await att(100);
        }
        return false;
      };
    for (const [i, n] of NOMI.entries()) {
      const f = await L.phone(b, cod, n, {
        bot: false,
        light: i === 1,
        vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 844 },
      });
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      F.push(f);
      await fino(n => S.people.length > n, i);
    }
    await J(() => entra('Gino', false)); // senza telefono
    const id = await J(() => S.people.map(x => x.id)),
      tel = i => F[id.indexOf(i)],
      scritto = (f, x) =>
        f
          .waitForFunction(x => document.querySelector('#m').innerText.includes(x), x, { timeout: 6000 })
          .then(() => 1)
          .catch(() => 0),
      tocca = (f, x) => f.locator('#m .btn', { hasText: x }).first().click({ force: true });
    await J(() => {
      apri('bomba');
      render();
    });
    await p.screenshot({ path: OUT + 'bomba_prima.png' });
    T(
      'due scelte in vista, il resto dietro un tasto',
      (await p.locator('.prima .lista > div').count()) === 2 && (await p.locator('.prima .altre').count()) === 1,
    );
    await p.click('.prima .altre');
    await p.screenshot({ path: OUT + 'bomba_scelte.png', fullPage: true });
    await J(() => {
      S.bom.v = 1;
      ACT.avvia();
      S.R.parte = S.people[0].id;
      render();
    });
    await scritto(F[0], 'Accendi la miccia');
    await p.screenshot({ path: OUT + 'bomba_via.png' });
    await F[0].screenshot({ path: OUT + 'bomba_t0.png' });
    T(
      'accende chi comincia, e il tema non si vede prima',
      (await J(() => !document.querySelector('#app [data-a=bombaV]') && S.R.i == null)) &&
        !(await F[1].locator('#m .btn').count()),
    );
    await tocca(F[0], 'Accendi');
    await fino(() => S.R.s === 1);
    await J(() => clock(500));
    const ha = () => J(() => S.R.ha);
    await scritto(F[0], 'Detta! Passa');
    T('la bomba parte da chi ha acceso', (await ha()) === id[0]);
    T(
      'la TV dice a chi tocca e non ha il suo tasto',
      await J(
        () => /Ada/.test(document.querySelector('.ritti .ora').innerText) && !document.querySelector('#app [data-a=bombaP]'),
      ),
    );
    T('niente tempo sui telefoni', await F[0].evaluate(() => !schermo.tm && !JSON.stringify(schermo).includes('end')));
    // Ada passa a Bea (telefono piccolo), si contesta
    await J(() => {
      S.R.torna = S.people[1].id;
      S.R.da = null;
    });
    await tocca(F[0], 'Detta');
    await fino(() => S.R.ha === S.people[1].id);
    await scritto(F[1], 'Detta! Passa');
    await scritto(F[2], 'La parola di Ada non vale');
    await p.screenshot({ path: OUT + 'bomba_tv.png' });
    await F[1].screenshot({ path: OUT + 'bomba_t1.png' });
    await F[2].screenshot({ path: OUT + 'bomba_t2.png' });
    T('chi ha parlato non contesta la sua', !(await F[0].locator('#m .btn').count()));
    await tocca(F[2], 'non vale');
    await scritto(F[2], 'Contestata (1 di 2)');
    T('uno solo non basta', (await ha()) === id[1]);
    await tocca(F[2], 'Ci ripenso');
    T('si può ripensarci', await fino(() => !S.R.cont.length));
    await scritto(F[2], 'non vale');
    await tocca(F[2], 'non vale');
    await scritto(F[2], 'Contestata');
    await tocca(F[3], 'non vale');
    T('in due la bomba torna indietro', await fino(i => S.R.ha === i, id[0]));
    T('e il telefono lo dice', await scritto(F[0], 'Dinne un’altra'));
    await F[0].screenshot({ path: OUT + 'bomba_t3.png' });
    await tocca(F[0], 'Detta');
    T('poi va alla stessa persona', await fino(i => S.R.ha === i, id[1]));
    // senza telefono: il tasto è sulla TV
    await J(i => {
      S.R.da = null;
      bomDai(S.R, i);
      render();
    }, id[6]);
    T('chi è senza telefono passa dalla TV', (await p.locator('#app [data-a=bombaP]').count()) === 1);
    await p.click('#app [data-a=bombaP]');
    T('e funziona', (await ha()) !== id[6]);
    // telefono perso con la bomba in mano: si passa dalla TV, la bomba non sparisce
    await J(() => {
      const R = S.R;
      R.da = S.people[3].id;
      bomDai(R, S.people[4].id);
      clock(0.3);
      render();
    });
    T('scoppia in mano a chi ce l’ha', await fino(i => S.R.s === 3 && S.R.top === i, id[4]));
    await scritto(F[4], 'Sei fuori');
    await att(500);
    await p.screenshot({ path: OUT + 'bomba_boom.png' });
    await F[4].screenshot({ path: OUT + 'bomba_t4.png' });
    T('chi è fuori si vede', /Elio[^]*È fuori/.test(await p.locator('.scoppio .detto').innerText()));
    await tocca(F[0], 'non vale');
    await scritto(F[0], 'Contestata');
    await tocca(F[1], 'non vale');
    T(
      'dopo il botto si contesta ancora: fuori chi ha detto la parola',
      await fino(i => S.R.top === i && bomFuori(S.R, i) && bomIn(S.R).length === 6, id[3]),
    );
    await scritto(F[4], 'Dora');
    await F[3].screenshot({ path: OUT + 'bomba_t5.png' });
    await p.click('#app [data-a=bombaX]');
    T('la TV può tornare indietro', await J(i => S.R.top === i, id[4]));
    // chi entra a metà gioca dalla bomba dopo; chi è fuori può contestare
    await J(() => {
      entra('Ivo', false);
      S.R.parte = S.people[0].id;
      ACT.bombaV();
      clock(500);
      render();
    });
    T('chi arriva entra dalla bomba dopo', await J(() => bomIn(S.R).length === 7));
    await J(() => {
      ACT.bombaP(S.R.mosse);
      render();
    });
    T(
      'chi è fuori lo legge e può contestare',
      (await scritto(F[4], 'Sei fuori. Tocca a')) && (await scritto(F[4], 'La parola di Ada non vale')),
    );
    await F[4].screenshot({ path: OUT + 'bomba_t6.png' });
    // chi ha la bomba va in pausa
    const via = await ha();
    await J(i => {
      ACT.off(i);
      fixup();
      render();
    }, via);
    T('se chi l’ha va via la bomba salta a un altro', (await ha()) !== via && (await J(() => S.R.s === 1)));
    // correggere la partita
    T(
      'correggi la partita: Elio rientra, e si annulla',
      await J(i => {
        side = 'corr';
        ACT.corr(`botti|${i}|0`);
        const dentro = bomIn(S.R).includes(i);
        ACT.corrU();
        side = false;
        play();
        render();
        return dentro && !bomIn(S.R).includes(i);
      }, id[4]),
    );
    // fino alla fine
    await J(() => {
      const R = S.R;
      while (R.s !== 'fine') {
        if (R.s === 1) {
          basta(R);
          G.bomba.end(R);
        } else if (bomFinita(R)) break;
        else ACT.bombaV();
      }
      render();
    });
    await p.screenshot({ path: OUT + 'bomba_ultimo.png' });
    await J(() => {
      if (S.R.s !== 'fine') ACT.bombaZ();
      render();
    });
    T(
      'podio con un solo vincitore',
      await J(() => S.R.s === 'fine' && S.R.vince.length === 1 && !!document.querySelector('.podio')),
    );
    await p.screenshot({ path: OUT + 'bomba_fine.png' });
    // solo sulla TV, con i telefoni che dicono «ce l'ho io»
    await J(() => {
      S.people.forEach(p => (p.off = false));
      S.bombaM = 'mano';
      S.bom.g = 'botti';
      S.bom.c = 'let';
      start('bomba');
      ACT.bombaV();
      clock(300);
      render();
    });
    await att(400);
    await p.screenshot({ path: OUT + 'bomba_mano.png' });
    await J(() => clock(0.2));
    await fino(() => S.R.s === 2);
    await scritto(F[2], 'ce l’ho io');
    await p.screenshot({ path: OUT + 'bomba_chi.png' });
    await F[2].screenshot({ path: OUT + 'bomba_t7.png' });
    await tocca(F[2], 'ce l’ho io');
    T('solo TV: lo dice chi ha l’oggetto, dal telefono', await fino(i => S.R.s === 3 && S.R.top === i, id[2]));
    await p.click('#app [data-a=bombaX]');
    T('e si può cambiare persona', await J(() => S.R.s === 2 && !S.R.botti.length));
    await J(() => {
      const R = S.R;
      while (R.s !== 'fine') {
        if (R.s === 2) ACT.bomba(bomIn(R)[rnd(3)]);
        if (bomFinita(R)) ACT.bombaZ();
        else ACT.bombaV();
        if (R.s === 1) {
          basta(R);
          G.bomba.end(R);
        }
      }
      render();
    });
    await p.screenshot({ path: OUT + 'bomba_botti.png' });
    // in 30, con le vite e il tema più lungo: tutto dentro lo schermo
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
      [820, 1180],
    ])
      for (const luce of [0, 1]) {
        await p.setViewportSize({ width: w, height: h });
        const alto = await J(luce => {
          while (S.people.length < 30) entra('Persona ' + S.people.length, false);
          S.tema = luce ? 'light' : 'dark';
          S.bombaM = 'tel';
          S.bom.g = 'ultimo';
          S.bom.v = 3;
          S.bomF = 1;
          start('bomba');
          const R = S.R;
          R.botti = R.sq.slice(0, 9).flatMap(i => [i, i, i]);
          ACT.bombaV();
          ACT.bombaP(R.mosse);
          R.l = 0;
          R.i = TESTI.bomba.reduce((a, x, i, L) => (x.t.length > L[a].t.length ? i : a), 0);
          clock(400);
          render();
          const a = document.scrollingElement.scrollHeight - innerHeight;
          window.__boom = () => {
            basta(R);
            G.bomba.end(R);
            R.m = TESTI.penitenze.reduce((a, x, i, L) => (x.t.length > L[a].t.length ? i : a), 0);
            render();
            return document.scrollingElement.scrollHeight - innerHeight;
          };
          return a;
        }, luce);
        await p.screenshot({ path: OUT + `bomba_30_${w}_${luce}.png` });
        const dopo = await J(() => __boom());
        await att(500);
        await p.screenshot({ path: OUT + `bomba_30b_${w}_${luce}.png` });
        if (w > 1000) T(`in 30 a ${w}: tutto in una schermata`, alto < 2 && dopo < 2, [alto, dopo]);
      }
  }
  console.log(`\nbomba: ${ok} prove, ${L.err.length} problemi`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
