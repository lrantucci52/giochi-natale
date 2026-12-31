// Roulette russa: 3000 partite rifatte a parte, il rischio vero contro quello scritto, passi, vite, chi arriva e chi va via, telefoni, misure.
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
// a ogni passo si rifanno i conti da soli, senza guardare il codice del gioco
const partite = () => {
  const errori = [],
    caso = n => Math.floor(Math.random() * n),
    no = (...x) => errori.length < 12 && errori.push(x.join(' ')),
    visti = {}; // rischio scritto: [quante volte, quanti colpi partiti]
  let colpi = 0,
    passi = 0;
  for (let k = 0; k < 3000; k++) {
    const n = 2 + caso(k % 10 ? 9 : 29);
    S = fresh();
    S.sound = false;
    for (let i = 0; i < n; i++) entra('P' + i, false);
    S.view = 'game';
    const o = {
      n: [6, 8, 10][caso(3)],
      p: 1 + caso(5),
      g: ['', 'ultimo', 'botti'][caso(3)],
      v: caso(4),
      t: [5, 8, 12][caso(3)],
      r: caso(2),
      x: caso(3),
      m: caso(2),
    };
    S.tav = { russa: o };
    S.svago.russa = false;
    start('russa');
    const R = S.R,
      gara = o.g || (n > 14 ? 'botti' : 'ultimo'),
      vite = o.v || (n < 5 ? 2 : 1),
      persi = Object.fromEntries(R.sq.map(i => [i, 0])),
      usati = {},
      ordine = [],
      dentro = () => R.sq.filter(i => gara === 'botti' || persi[i] < vite),
      dopo = id => {
        let i = R.sq.indexOf(id);
        do i = (i + 1) % R.sq.length;
        while (!dentro().includes(R.sq[i]));
        return R.sq[i];
      };
    let tocca = R.ha,
      provati = 0,
      messi = Math.min(o.p, o.n - 1),
      resta = messi,
      giri = 0,
      tot = 0;
    ACT.rulA(R.mosse);
    while (giri++ < 3000) {
      if (R.s === 'gira') {
        if (resta !== messi || provati) no('gira a metà', resta, provati);
        G.russa.end(R);
      }
      if (R.s !== 1) {
        no('non è il turno di nessuno', R.s);
        break;
      }
      if (R.ha !== tocca) no('tocca alla persona sbagliata');
      if (rulSu(R) !== `${resta} su ${o.n - provati}`) no('rischio', rulSu(R), resta, o.n - provati);
      if (resta < 1 || resta > o.n - provati) no('proiettili impossibili');
      const m = R.mosse;
      if (caso(4) === 0) {
        ACT.rulP(m);
        if ((usati[tocca] || 0) < o.x) {
          usati[tocca] = (usati[tocca] || 0) + 1;
          passi++;
          tocca = dopo(tocca);
          if (R.ha !== tocca || R.s === 2) no('il passo non passa');
          continue;
        }
        if (R.mosse !== m || R.ha !== tocca) no('passo oltre il limite');
      }
      if (caso(5)) {
        ACT.rulT(m);
        ACT.rulT(m); // il secondo tocco non conta
      } else G.russa.end(R); // tempo scaduto
      if (R.s !== 2 || R.mosse !== m + 1) no('non preme');
      const v = (visti[`${resta}/${o.n - provati}`] ||= [0, 0]);
      G.russa.end(R);
      v[0]++;
      provati++;
      if (R.s === 3) {
        if (resta === o.n - provati + 1) no('salvo con il rischio pieno');
        tocca = dopo(tocca);
        if (o.r) ((provati = 0), (resta = messi));
        G.russa.end(R);
        continue;
      }
      if (R.s !== 4 || R.top !== tocca) no('colpo alla persona sbagliata', R.s);
      v[1]++;
      colpi++;
      tot++;
      resta--;
      persi[tocca]++;
      ordine.push(tocca);
      if ((R.m != null) !== !!o.m) no('penitenza');
      const fine = gara === 'botti' ? tot === o.t : dentro().length === 1;
      if (fine !== bomFinita(R)) no('fine partita');
      if (fine) break;
      tocca = dopo(tocca);
      if (R.parte !== tocca) no('dopo il colpo tocca a un altro');
      if (o.r || !resta) ((provati = 0), (resta = messi));
      ACT.rulA(R.mosse);
      if ((R.s === 'gira') !== !provati) no('ricarica quando non deve');
    }
    if (errori.length) break;
    const prima = Object.fromEntries(S.people.map(p => [p.id, p.pts])),
      presi = i => P(i).pts - prima[i];
    ACT.rulZ();
    ACT.rulZ();
    if (R.s !== 'fine') no('non finisce');
    else if (gara === 'botti') {
      for (const i of R.sq) if (presi(i) !== -persi[i]) no('punti a colpi', presi(i), persi[i]);
    } else {
      const [d] = dentro(),
        fila = [d, ...[...new Set([...ordine].reverse())].filter(i => i !== d && persi[i] >= vite)];
      if (fila.length !== n) no('manca qualcuno');
      fila.forEach((i, x) => {
        const giusti = x === 0 ? 3 : x < 3 && x < n - 1 ? 3 - x : 0;
        if (presi(i) !== giusti) no('punti fino all’ultimo', x, 'di', n, presi(i), giusti);
      });
    }
  }
  // quanto parte davvero, contro quello che c'è scritto: entro quattro volte lo scarto normale
  for (const [k, [n, si]] of Object.entries(visti)) {
    const [a, b] = k.split('/').map(Number),
      p = a / b;
    if (Math.abs(si - n * p) > 4.5 * Math.sqrt(n * p * (1 - p)) + 1e-9) no('rischio vero diverso', k, n, si);
  }
  return { errori, colpi, passi, rischi: Object.keys(visti).length };
};
(async () => {
  const b = await L.chromium.launch();
  if (process.env.SOLO !== 'telefoni') {
    const p = await L.tv(b, { calm: 1 }),
      r = await p.evaluate(partite);
    T(
      `3000 partite rifatte a parte: ${r.colpi} colpi, ${r.passi} passi, ${r.rischi} rischi diversi, tutti veri`,
      !r.errori.length && r.colpi > 5000,
      r.errori,
    );
    await p.context().close();
  }
  if (process.env.SOLO !== 'conti') {
    const p = await L.tv(b, { calm: 1 }),
      cod = await p.evaluate(() => S.net.codice),
      J = (f, a) => p.evaluate(f, a),
      F = [],
      fino = async (f, a, ms = 7000) => {
        for (let i = 0; i < ms / 100; i++) {
          if (await J(f, a)) return true;
          await att(100);
        }
        return false;
      },
      scritto = (f, x) =>
        f
          .waitForFunction(x => document.querySelector('#m').innerText.includes(x), x, { timeout: 7000 })
          .then(() => 1)
          .catch(() => 0),
      tocca = (f, x) => f.locator('#m .btn', { hasText: x }).first().click({ force: true });
    for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries()) {
      const f = await L.phone(b, cod, n, {
        bot: false,
        light: i === 1,
        vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 760 },
      });
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      F.push(f);
      await fino(n => S.people.length > n, i);
    }
    await J(() => entra('Gino', false)); // senza telefono
    const id = await J(() => S.people.map(x => x.id));
    await J(() => (apri('russa'), render()));
    T(
      'in vista solo tamburo e proiettili',
      (await p.locator('.prima .lista > div b').allInnerTexts()).filter(x => /tamburo|proiettili/.test(x)).length === 2 &&
        (await p.locator('.prima .lista > div').count()) === 2,
    );
    await p.locator('[data-v="russa|p|2"]').click();
    T(
      'la percentuale segue la scelta',
      /2 proiettili su 6: al primo colpo si rischia 33%/.test(await p.innerText('.prima .lista')),
    );
    await J(id => {
      S.tav.russa.v = 1;
      ACT.avvia();
      Object.assign(S.R, { sq: id, ha: id[0] });
      render();
    }, id);
    T(
      'gira chi comincia, dal suo telefono',
      (await scritto(F[0], 'Gira il tamburo')) &&
        !(await p.locator('#app [data-a=rulA]').count()) &&
        !(await F[1].locator('#m .btn').count()),
    );
    await tocca(F[0], 'Gira');
    T('poi tocca a chi ha girato', (await scritto(F[0], 'Premi il grilletto')) && (await scritto(F[0], 'Rischio 2 su 6')));
    T('la TV dice chi e quanto rischia', /Ada[\s\S]*2 su 6/.test(await p.innerText('.rulg')));
    T(
      'gli altri aspettano, e possono mandare le faccine',
      (await scritto(F[1], 'Tocca ad Ada')) && (await F[1].locator('.reaz').count()) === 1,
    );
    await tocca(F[0], 'Passo');
    T(
      'il passo va al prossimo con lo stesso rischio',
      (await scritto(F[1], 'Rischio 2 su 6')) && (await J(i => S.R.ha === i, id[1])),
    );
    const alta = f => f.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
    T('sul telefono piccolo ci sta tutto', (await alta(F[1])) <= 0, await alta(F[1]));
    await F[1].screenshot({ path: OUT + 'russa_t1.png' });
    await J(() => ((window.__r = Math.random), (Math.random = () => 0.999)));
    await tocca(F[1], 'Premi');
    T('a vuoto si salva', await scritto(F[1], 'ti salvi'));
    T('e tocca al terzo, che rischia di più', await scritto(F[2], 'Rischio 2 su 5'));
    await J(() => (Math.random = () => 0));
    await tocca(F[2], 'Premi');
    T('il colpo parte: è fuori', (await scritto(F[2], 'Sei fuori')) && (await scritto(F[0], 'Bang! Ciro')));
    await J(() => (Math.random = window.__r));
    await F[2].screenshot({ path: OUT + 'russa_t2.png' });
    T(
      'dopo tocca a chi non ha il telefono: i tasti sono sulla TV',
      (await J(i => S.R.parte === i, id[3])) && (await p.locator('#app [data-a=rulA]').innerText()) === 'Avanti',
    );
    await p.click('#app [data-a=rulA]');
    T('con un proiettile ancora dentro non si ricarica', await J(() => S.R.s === 1 && rulSu(S.R) === '1 su 4'));
    T('e preme dalla TV', (await p.locator('#app [data-a=rulT]').count()) === 1);
    // chi è di turno va in pausa: tocca al prossimo in gioco
    await J(i => (ACT.off(i), fixup(), render()), id[3]);
    T('chi va via non blocca la partita', await J(i => S.R.s === 1 && S.R.ha === i, id[0]));
    T('la pausa ferma il tempo', await J(() => (ACT.pausa(), render(), inPausa() && !S.R.end)));
    await J(() => (ACT.pausa(), render()));
    // correggere: Ciro rientra
    await J(i => (G.russa.corrFa(S.R, 'botti', i, 0), render()), id[2]);
    T('un colpo segnato per sbaglio si toglie', await J(i => bomIn(S.R).includes(i), id[2]));
    // chi arriva entra quando si ricarica
    await J(
      () => (entra('Ivo', false), (S.R.s = 2), (Math.random = () => 0), rulEsito(S.R), (Math.random = window.__r), render()),
    );
    T('Ada è fuori e chi arriva non è ancora dentro', await J(() => S.R.s === 4 && !S.R.sq.includes(S.people[4].id)));
    await J(() => (ACT.rulA(S.R.mosse), render()));
    T('chi arriva entra alla ricarica', await J(() => S.R.s === 'gira' && S.R.sq.includes(S.people[4].id)));
    await p.reload();
    await att(900);
    T('ricaricando la pagina la partita continua', await fino(() => S.R?.g === 'russa' && S.R.s === 1));
    // misure: niente esce dallo schermo, in pochi e in tanti, con penitenza e sorso
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
      [1024, 768],
      [820, 1180],
      [390, 844],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      for (const n of [3, 12, 30]) {
        const male = await J(n => {
          const no = [];
          S.sorso.russa = 1;
          S.tav.russa = { m: 1, n: 10, p: 5, g: n > 14 ? 'botti' : 'ultimo', v: 3 };
          while (S.people.length < n) entra('Massimiliano ' + S.people.length, true);
          for (const q of S.people) ((q.off = false), (q.beve = true));
          start('russa');
          const R = S.R,
            m = TESTI.penitenze.reduce((a, x, i, L) => (x.t.length > L[a].t.length ? i : a), 0),
            guarda = s => {
              render({});
              const D = document.scrollingElement;
              if (D.scrollWidth > innerWidth) no.push(s + ' largo');
              if (innerWidth > 1000 && D.scrollHeight > innerHeight + 1) no.push(s + ' alto ' + (D.scrollHeight - innerHeight));
              const g = document.querySelector('.rulg'),
                r = document.querySelector('.rulrosa');
              if (g && r?.offsetHeight && g.getBoundingClientRect().bottom > r.getBoundingClientRect().top + 1)
                no.push(s + ' sopra i nomi');
            };
          R.sq = S.people.slice(0, n).map(x => x.id);
          guarda(0);
          R.s = 1;
          clock(20);
          guarda(1);
          R.c = [0, 0];
          R.s = 2;
          Math.random = () => 0;
          rulEsito(R);
          Math.random = window.__r || Math.random;
          R.m = m;
          guarda(4);
          return no;
        }, n);
        T(`${w}×${h}, in ${n}`, !male.length, male);
        await p.screenshot({ path: `${OUT}russa_${w}_${n}.png` });
      }
    }
  }
  await b.close();
  console.log(L.err.length ? `ERRORI ${L.err.length}` : `TUTTO BENE: ${ok} prove`);
  process.exit(L.err.length ? 1 : 0);
})();
