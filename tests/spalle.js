// Nessuno deve voltare le spalle alla TV: Secret Santa con un telefono prestato e senza telefoni, risposte scritte al
// computer coperte dai pallini, il protagonista di Quanto mi conosci? senza telefono che risponde per ultimo.
// uso: node spalle.js [cartella per le schermate]
const L = require('./lib'),
  fs = require('fs');
const { note, att } = L,
  OUT = process.argv[2];
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  // nei testi del sito non si chiede più a nessuno di girarsi, tranne in Sintonia: l’ha voluto chi usa il sito (vedi CLAUDE.md)
  for (const c of ['js/tv', 'js/giochi', 'js/telefono'])
    for (const f of fs.readdirSync(`${__dirname}/../${c}`))
      if (
        f !== 'sintonia.js' &&
        /tutti girati|altri si girano|giratevi/i.test(fs.readFileSync(`${__dirname}/../${c}/${f}`, 'utf8'))
      )
        note('FALLITO', `${c}/${f} chiede ancora di girarsi`);
  const b = await L.chromium.launch();
  for (const [nome, vp, light] of [
    ['tv', { width: 1920, height: 1080 }, false],
    ['pc', { width: 1366, height: 768 }, true],
  ]) {
    const p = await L.tv(b, { calm: 1, vp, light }),
      J = (f, a) => p.evaluate(f, a),
      foto = async n => {
        const o = await J(() => [
          document.scrollingElement.scrollHeight - innerHeight,
          document.scrollingElement.scrollWidth - innerWidth,
        ]);
        T(`${nome} ${n}: sta nello schermo`, o[0] < 2 && o[1] < 2, o.join());
        if (OUT) await p.screenshot({ path: `${OUT}/${nome}_${n}.png` });
      },
      testo = () => p.innerText('#app');
    await J(l => {
      S.sound = false;
      S.freq = 0;
      if (l) S.tema = 'light';
      ['Ada', 'Bea', 'Ciro', 'Dora'].forEach(n => entra(n, false));
      S.view = 'santa';
      ACT.santa('segreto');
      render();
    }, light);
    const per = await J(() => Object.fromEntries(S.santa.o.map(i => [name(i), name(perChi(i))]))),
      primo = await J(() => name(S.santa.o[0]));
    /* senza telefoni: il nome appare e si copre da solo */
    await att(500);
    await foto('santa-prima');
    T('prima il nome non c’è', !(await p.locator('#app .card').count()));
    await p.click('[data-a=santaShow]');
    T('poi si vede', (await p.innerText('#app .card')).includes(per[primo]));
    await att(500);
    await foto('santa-nome');
    await p.waitForSelector('[data-a=santaRead]', { timeout: 6000 });
    T('dopo 4 secondi si copre da solo', !(await p.locator('#app .card').count()) && !(await testo()).includes('regalo è per'));
    await foto('santa-coperto');
    await p.click('[data-a=santaShow]');
    T('si può rivedere', (await p.innerText('#app .card')).includes(per[primo]));
    await p.reload();
    await p.waitForSelector('[data-a=santaRead]');
    T('dopo una ricarica resta coperto', !(await p.locator('#app .card').count()));
    await p.click('[data-a=santaRead]');
    T(
      'letto: tocca al secondo',
      !(await testo()).includes(`Tocca a\n${primo}`) && (await p.locator('[data-a=santaShow]').count()) === 1,
    );
    /* un telefono solo: si passa, e la TV non dice più niente */
    if (nome === 'tv') {
      const io = await J(() => S.santa.o[1]),
        A = await L.phone(b, await J(() => S.net.codice), 'Ada', { bot: false, vp: { width: 320, height: 568 } });
      await A.waitForSelector('#nome');
      await p.waitForFunction(() => Object.keys(S.phones).length);
      await J(i => {
        const t = Object.keys(S.phones)[0];
        S.phones[t].pid = i;
        P(i).tel = t;
        aggiorna();
        render();
      }, io);
      await A.waitForSelector('.hold:not(.spiega)');
      T(
        'la TV manda al telefono',
        /Guardate il telefono/.test(await testo()) && !(await p.locator('[data-a=santaShow]').count()),
      );
      T('la TV non si può più far leggere', await J(() => (ACT.santaShow(S.santa.o[2]), santaVede == null)));
      await foto('santa-telefono');
      for (let k = 1; k < 4; k++) {
        const chi = await J(k => name(S.santa.o[k]), k);
        if (k > 1) {
          await A.waitForFunction(n => m.innerText.includes('Passa il telefono a') && m.innerText.includes(n), chi, {
            timeout: 6000,
          });
          T(`${chi}: prima si passa il telefono, senza il nome`, !(await A.innerText('#m')).includes('regalo è per'));
          if (OUT && k === 2) await A.screenshot({ path: `${OUT}/tel_passa.png` });
          await A.locator('#m .btn', { hasText: `Sono ${chi}` }).click();
        }
        const h = A.locator('.hold:not(.spiega)').first();
        await A.waitForFunction(n => m.innerText.includes(n), k > 1 ? chi : 'Secret Santa', { timeout: 6000 });
        await h.waitFor();
        const q = await h.boundingBox();
        await A.mouse.move(q.x + q.width / 2, q.y + q.height / 2);
        await A.mouse.down();
        await att(300);
        T(`${chi} legge il nome giusto`, (await A.innerText('#m')).includes(per[chi]));
        if (OUT && k === 2) await A.screenshot({ path: `${OUT}/tel_legge.png` });
        T('in prestito niente Comandi', (await J(i => inPrestito(i), io)) === k > 1);
        await A.mouse.up();
        await A.locator('#m .btn', { hasText: 'Ho visto' }).click();
        await p.waitForFunction(k => S.santa.vis[S.santa.o[k]], k, { timeout: 6000 });
      }
      T(
        'hanno letto tutti',
        await p
          .waitForFunction(() => /Tutti sanno a chi fare il regalo/.test(app.innerText), null, { timeout: 5000 })
          .then(
            () => true,
            () => false,
          ),
      );
      await A.close();
    }
    /* risposte scritte al computer: solo pallini. Il telefono di Ada è finto */
    await J(() => {
      S.santa = null;
      S.people.forEach(x => (x.tel = null));
      S.phones = { F: { pid: S.people[0].id, q: 0 } };
      S.people[0].tel = 'F';
      Tel.pazienza = 1e12;
      S.con = 'scegli';
      start('completa');
      if (S.R.s === 'prima') ACT.avvia();
      ACT.voti();
      ACT.man(S.people[1].id);
      render();
    });
    await p.fill('#manI', 'una cosa segreta');
    T('quello che si scrive è coperto', (await p.$eval('#manI', e => getComputedStyle(e).webkitTextSecurity)) === 'disc');
    await foto('scrive');
    await p.click('#manF .btn');
    T('e arriva giusto', await J(() => S.R.b.v[S.people[1].id] === 'una cosa segreta'));
    /* Quanto mi conosci?: il protagonista senza telefono sceglie dopo gli altri */
    await J(() => {
      start('conosci');
      if (S.R.s === 'prima') ACT.avvia();
      S.R.ps = [S.people[2].id];
      ACT.voti();
      render();
    });
    const c = await J(() => S.people[2].id);
    T(
      'all’inizio non si può toccare',
      !(await p.locator(`[data-a=man][data-v=${c}]`).count()) && /risponde per ultimo/.test(await testo()),
    );
    await foto('conosci');
    await J(c => {
      ACT.man(c);
      for (const x of S.people) if (x.id !== c) votato(x.id, 0);
      render();
    }, c);
    T('un comando arrivato prima non vale', await J(() => S.R.man == null));
    await p.click(`[data-a=man][data-v=${c}]`);
    await p.click('[data-a=manV][data-v="0"]');
    T(
      'poi risponde e il voto si chiude',
      await p
        .waitForFunction(() => !S.R.b && S.R.giu === 0, null, { timeout: 5000 })
        .then(
          () => 1,
          () => 0,
        ),
    );
    await p.close();
  }
  console.log(`${ok} controlli a posto`);
  console.log('ERRORI', L.err.length, L.err.join('\n'));
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
