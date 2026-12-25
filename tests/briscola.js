// Briscola: regole su centinaia di mani in 2, 3, 4 e 6; poi telefoni veri, chi non ha il telefono, pausa, tifo, rivincita e misure.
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
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    F = [];
  const fino = async (f, a, ms = 7000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
  // chi prende
  const d = 0,
    c = 10,
    s = 20,
    prende = (tav, br) =>
      J(
        ([t, b]) =>
          briPrende(
            t.map((x, i) => [i, x]),
            b,
          )[0],
        [tav, br],
      );
  T('il tre batte il re', (await prende([d + 9, d + 2], c)) === 1);
  T('l’asso batte il tre', (await prende([d + 2, d + 0], c)) === 1);
  T('il sette non batte il fante', (await prende([d + 7, d + 6], c)) === 0);
  T('un altro seme non prende', (await prende([d + 3, s + 0], c)) === 0);
  T('la briscola più piccola batte un asso', (await prende([d + 0, c + 1], c + 4)) === 1);
  T('tra due briscole la più alta', (await prende([d + 0, c + 1, s + 2, c + 3], c)) === 3);
  // mani intere giocate dal computer
  const giri = await J(() => {
    S.sound = false;
    const no = [];
    for (const n of [2, 3, 4, 6])
      for (let g = 0; g < 150; g++) {
        const R = (S.R = {
          g: 'briscola',
          id: ++S.bn,
          s: 'gioco',
          po: Array.from({ length: n }, (_, i) => 'x' + i),
          cop: n > 3,
          tifo: {},
        });
        S.tav = { briscola: { n, m: 1 } };
        G.briscola.via(R);
        const usate = briMazzo(n).length;
        let k = 0;
        while (R.p !== 'conta' && k++ < 500) {
          const tutte = [...R.mz, ...R.mani.flat(), ...R.tav.map(x => x[1]), ...R.prese.flat()];
          if (new Set(tutte).size !== usate || tutte.length !== usate) no.push(n + ' carte perse');
          if (R.p === 'tira' && R.mani[R.t].length > 3) no.push(n + ' troppe carte');
          G.briscola.end(R);
        }
        if (R.punti.reduce((a, x) => a + x, 0) !== 120) no.push(n + ' punti ' + R.punti);
        if (R.prese.flat().length !== usate) no.push(n + ' prese ' + R.prese.flat().length);
      }
    S.R = null;
    S.view = 'home';
    S.sound = true;
    return no;
  });
  T('600 mani: 120 punti, nessuna carta persa', !giri.length, giri.slice(0, 3).join());
  // quattro persone, tre con il telefono, più una che guarda
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Eva'].entries()) {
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
  await J(() => entra('Dora', false));
  const id = await J(() => ['Ada', 'Bea', 'Ciro', 'Dora', 'Eva'].map(n => S.people.find(x => x.name === n).id));
  await J(id => {
    S.tav = { briscola: { n: 4, m: 1 } };
    apri('briscola');
    render();
  }, id);
  await p.screenshot({ path: OUT + 'briscola_prima.png' });
  await J(() => {
    ACT.avvia();
    render();
  });
  T(
    'prima di iniziare si vedono le coppie e chi resta fuori',
    await J(() => S.R.s === 'set' && S.R.po.length === 4 && panchina(S.R).length === 1),
  );
  await J(() => {
    const a = S.R.po[0],
      z = panchina(S.R)[0].id;
    ACT.tavC(a);
    ACT.tavC(z);
    render();
  });
  T('due persone si scambiano con due tocchi', await J(() => S.R.po.length === 4 && new Set(S.R.po).size === 4 && !S.R.scambio));
  await p.screenshot({ path: OUT + 'briscola_set.png' });
  await J(id => {
    S.R.po = id.slice(0, 4);
    S.R.primo = 3; // comincia Ada
    ACT.tavV();
    render();
  }, id);
  T('comincia chi sta dopo il mazziere', await J(() => S.R.t === 0 && S.R.p === 'tira'));
  await F[0].waitForSelector('.giocam.pri');
  const segreto = () =>
    J(() => {
      const h = document.querySelector('#strato').innerHTML + document.querySelector('#app').innerHTML,
        R = S.R;
      return [...R.mani.flat(), ...R.mz.slice(1)].filter(c => h.includes(Mazzo.file(c)));
    });
  T('le carte in mano e il mazzo non sono nella pagina della TV', !(await segreto()).length);
  const mani = await J(() => S.R.mani),
    viste = f => f.evaluate(() => [...document.querySelectorAll('.cartam')].map(e => e.getAttribute('aria-label')).sort());
  T(
    'ognuno vede le sue',
    JSON.stringify(await viste(F[1])) === JSON.stringify(await J(L => L.map(c => Mazzo.nome(c)).sort(), mani[1])),
  );
  T('chi non è di turno non ha il pulsante', !(await F[1].locator('.giocam.pri').count()));
  // un comando fuori turno non passa
  await F[1].evaluate(c => manda({ t: 'act', k: schermo.k, a: 'briG', v: c }), mani[1][0]);
  await att(500);
  T('fuori turno non si gioca', await J(() => S.R.tav.length === 0));
  await F[3].waitForFunction(() => /tifo/.test(document.querySelector('#m').textContent));
  await F[3].locator('#m .btn').first().tap();
  T('chi guarda fa il tifo', await fino(i => S.R.tifo[i] === 0, id[4]));
  await F[3].screenshot({ path: OUT + 'briscola_tifo.png' });
  // si può scegliere la carta anche prima del proprio turno
  await F[1].locator('.cartam').last().tap();
  T('la carta si alza prima del turno', (await F[1].locator('.cartam.su').count()) === 1);
  await F[0].locator('.cartam').last().tap();
  await F[0].screenshot({ path: OUT + 'briscola_tel.png' });
  await F[0].locator('.giocam').tap();
  T('la carta arriva sul tavolo', await fino(() => S.R.tav.length === 1 && S.R.t === 1));
  await F[1].waitForSelector('.giocam.pri:not(:disabled)');
  T('e resta alzata quando tocca a lui', (await F[1].locator('.cartam.su').count()) === 1);
  await F[1].screenshot({ path: OUT + 'briscola_tel2.png' });
  await F[1].locator('.cartam.su').tap();
  T('il secondo tocco la gioca', await fino(() => S.R.tav.length === 2));
  // Ciro la tira verso l'alto
  await F[2].waitForSelector('.giocam.pri');
  await att(500);
  const r = await F[2].locator('.cartam').last().boundingBox(),
    x = r.x + r.width / 2,
    y = r.y + r.height / 2;
  await F[2].mouse.move(x, y);
  await F[2].mouse.down();
  await F[2].mouse.move(x, y - 60, { steps: 3 });
  await F[2].mouse.move(x, y - 130, { steps: 3 });
  await F[2].mouse.up();
  T('tirandola in alto si gioca', await fino(() => S.R.tav.length === 3));
  // Dora è senza telefono: le guarda su quello di Eva, che non gioca. Sulla TV mai
  await F[3].waitForFunction(() => /Sono Dora/.test(document.querySelector('#m').textContent));
  T(
    'senza telefono: le carte non vanno sulla TV',
    !(await p.locator('[data-a=tavG], .tvcarte').count()) && !(await segreto()).length,
  );
  await p.screenshot({ path: OUT + 'briscola_senza.png' });
  await F[3].locator('.btn', { hasText: 'Sono Dora' }).tap();
  await F[3].waitForSelector('.cartam');
  T(
    'sul telefono prestato ci sono le sue',
    JSON.stringify(await viste(F[3])) === JSON.stringify(await J(L => L.map(c => Mazzo.nome(c)).sort(), mani[3])),
  );
  await F[3].screenshot({ path: OUT + 'briscola_prestato.png' });
  await F[3].locator('.cartam').last().tap();
  await F[3].locator('.giocam').tap();
  T('poi si guarda chi prende', await fino(() => S.R.p === 'presa' && S.R.tav.length === 4));
  // se la presa è di Dora tocca ancora a lei, e il telefono le resta in mano
  if (await J(() => S.R.ult[0] !== 3)) {
    await F[3].waitForFunction(() => /Sono Eva/.test(document.querySelector('#m').textContent));
    T('e il telefono torna a Eva', !(await F[3].locator('.cartam').count()));
    await F[3].locator('.btn', { hasText: 'Sono Eva' }).tap();
  } else console.log('    ha preso Dora: gioca ancora lei');
  await p.clock.runFor(2600);
  T(
    'si pesca e tocca a chi ha preso',
    await fino(() => S.R.p === 'tira' && S.R.mani.every(m => m.length === 3) && S.R.t === S.R.ult[0]),
  );
  await fino(() => true);
  T('le carte pescate non si vedono', !(await segreto()).length);
  // pausa della partita
  await J(() => {
    ACT.pausa();
    render();
  });
  const prima = await J(() => S.R.mosse);
  await p.clock.runFor(60000);
  T('in pausa il tempo non scade', (await J(() => S.R.mosse)) === prima);
  await J(() => {
    ACT.pausa();
    render();
  });
  // tempo scaduto (su un telefono prestato ci sono 15 secondi in più). Con il salto dell'orologio i telefoni sembrerebbero spariti
  for (let i = 0; i < 25; i++) {
    await J(() => Object.values(Tel.live).forEach(l => (l.last = Date.now())));
    await p.clock.runFor(2000);
  }
  T('tempo scaduto: gioca il computer', await fino(n => S.R.mosse > n, prima));
  // chi va in pausa
  await J(i => {
    ACT.off(i);
    fixup();
    render();
  }, id[0]);
  T('chi è in pausa lo sostituisce il computer', await J(() => robot(S.R.po[0]) && S.R.s === 'gioco'));
  await J(i => {
    ACT.off(i);
    fixup();
    render();
  }, id[0]);
  T('e quando torna riprende le sue carte', await J(() => !robot(S.R.po[0])));
  // fino alle ultime tre carte
  await J(() => {
    while (S.R.mz.length || S.R.p !== 'tira') G.briscola.end(S.R);
    S.R.end = null;
    render();
  });
  await F[1].waitForSelector('.amico');
  T(
    'a mazzo finito si vedono le carte del compagno',
    (await F[1].locator('.amico .cartina').count()) === (await J(() => S.R.mani[3].length)),
  );
  await F[1].screenshot({ path: OUT + 'briscola_amico.png' });
  T(
    'nel telefono piccolo ci sta tutto',
    await F[1].evaluate(() => document.documentElement.scrollHeight <= innerHeight + 4),
    await F[1].evaluate(() => document.documentElement.scrollHeight + ' ' + innerHeight),
  );
  await F[1].locator('.sm2:not(.occhio)').tap();
  await F[1].screenshot({ path: OUT + 'briscola_aiuto.png' });
  await J(() => {
    ACT.pausa();
    ACT.pausa();
    render();
  });
  T('il foglio dei valori resta aperto', (await F[1].locator('.aiutoc[open]').count()) === 1);
  await F[1].locator('.aiutoc .btn').tap();
  // fine: punti in classifica
  await J(() => {
    let k = 0;
    while (S.R.s !== 'fine' && k++ < 999) G.briscola.end(S.R);
    render();
  });
  const fine = await J(() => ({ v: S.R.vince, p: S.people.map(x => [x.id, x.pts]), po: S.R.po, tifo: S.R.tifo }));
  T(
    '3 punti a chi vince, 1 a chi ha tifato giusto',
    fine.p.every(([i, n]) => n === (fine.po.includes(i) ? (fine.po.indexOf(i) % 2 === fine.v ? 3 : 0) : fine.v === 0 ? 1 : 0)),
    JSON.stringify(fine),
  );
  await p.screenshot({ path: OUT + 'briscola_fine.png' });
  await p.click('[data-a=tavP]');
  T(
    'chi vince resta, chi guardava entra',
    await J(
      f =>
        S.R.s === 'gioco' &&
        S.R.po.includes(f[1]) &&
        f[0].every(i => S.R.po.includes(i)) &&
        S.R.po.indexOf(f[0][0]) % 2 === S.R.po.indexOf(f[0][1]) % 2,
      [fine.po.filter((_, k) => k % 2 === fine.v), id[4]],
    ),
  );
  // una partita vera tutta dai telefoni, uno contro uno
  await J(id => {
    S.tav = { briscola: { n: 2, m: 1 } };
    apri('briscola');
    ACT.avvia();
    S.R.po = [id[0], id[1]];
    if (S.R.s === 'set') ACT.tavV();
    render();
  }, id);
  let mosse = 0;
  for (let k = 0; k < 200 && (await J(() => S.R.s === 'gioco' && !['conta', 'dopo'].includes(S.R.p))); k++) {
    const st = await J(() => [S.R.p, S.R.t, S.R.mosse]);
    if (st[0] === 'presa') {
      await p.clock.runFor(2500);
      continue;
    }
    const f = F[st[1]];
    await f.waitForSelector('.giocam.pri');
    await f.locator('.cartam').last().click();
    await f.locator('.giocam').click();
    if (await fino(n => S.R.mosse > n, st[2])) mosse++;
  }
  T('uno contro uno dai telefoni: 40 carte giocate', mosse === 40, mosse);
  // misure dello schermo principale
  for (const [w, h] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await J(() => {
      S.tav = { briscola: { n: 4, m: 3, pt: 1 } };
      apri('briscola');
      ACT.avvia();
      S.tema = 'light';
      ACT.tavV();
      render();
    });
    await att(150);
    T(`${w}×${h}: sta nella pagina`, await J(() => document.scrollingElement.scrollHeight <= innerHeight + 2));
    T(
      `${w}×${h}: il tavolo è sopra il suo riquadro`,
      await J(() => {
        const a = document.querySelector('#panno').getBoundingClientRect(),
          b = document.querySelector('#strato').getBoundingClientRect();
        return (
          Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width) + Math.abs(a.height - b.height) < 6
        );
      }),
      await J(() => ['#panno', '#strato'].map(x => JSON.stringify(document.querySelector(x).getBoundingClientRect())).join()),
    );
    await p.screenshot({ path: `${OUT}briscola_${w}.png` });
  }
  for (const [w, h, n] of [
    [820, 1180, 'tablet'],
    [390, 844, 'telefono'],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await att(300);
    T(`${n} come schermo: niente fuori dai lati`, await J(() => document.scrollingElement.scrollWidth <= innerWidth + 1));
    await p.screenshot({ path: `${OUT}briscola_${n}.png` });
  }
  await J(() => {
    ACT.go('home');
    render();
  });
  T('uscendo il tavolo sparisce', await fino(() => document.querySelector('#strato').hidden));
  console.log(`briscola: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
