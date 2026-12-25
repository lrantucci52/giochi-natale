// Imprevisti della serata: telefoni che cadono, nomi doppi o strani, ricariche, squadre, regali: node imprevisti.js
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att, NOMI } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch();
  const p = await L.tv(b, { calm: 1 });
  p.setDefaultTimeout(9000);
  const cod = await p.evaluate(() => S.net.codice);
  const J = f => p.evaluate(f);
  const fino = async (f, ms = 9000) => {
    for (let i = 0; i < ms / 150; i++) {
      if (await J(f)) return true;
      await att(150);
    }
    return false;
  };
  const F = [];
  for (let i = 0; i < 6; i++)
    F.push(
      await L.phone(b, cod, NOMI[i], {
        bot: false,
        t: 9e3,
        vp: i % 2 ? { width: 320, height: 568 } : { width: 390, height: 844 },
        light: i > 3,
      }),
    );
  const entra = async (f, n) => {
    await f.waitForSelector('#nome', { timeout: 9000 });
    await f.fill('#nome', n);
    await f.click('form .btn');
    if (!/^marco$/i.test(n) || f === F[0]) {
      await f.waitForSelector('.edav .pri');
      if (n === 'Giulia') await f.screenshot({ path: OUT + 'tn10.png' });
      await f.click('.edav .pri');
    }
  };
  await F[0].screenshot({ path: OUT + 'tn0.png' });
  for (let i = 0; i < 6; i++) {
    await entra(F[i], NOMI[i]);
    await fino(i => S.people.length > 0);
    for (let q = 0; q < 40 && (await J(() => S.people.length)) <= i; q++) await att(100);
  }
  T('sei telefoni dentro', await fino(() => S.people.length === 6));
  // il libretto delle regole si apre al primo tocco, anche con una risposta scritta a metà, e si torna indietro
  await J(() => {
    S.sound = false;
    window.__v = S.view;
    start('completa');
    if (S.R.s === 'prima') ACT.avvia();
    ACT.voti();
    render();
  });
  await F[0].waitForSelector('#m textarea, #m input');
  await F[0].fill('#m textarea, #m input', 'La mia bozza');
  await F[0].click('.libro');
  T(
    'le regole si aprono dal telefono',
    await F[0].waitForSelector('.regolam h2, .regolam h1', { timeout: 6000 }).then(
      () => true,
      () => false,
    ),
  );
  await F[0].locator('.btn', { hasText: 'Torna al gioco' }).click();
  T('e la risposta a metà è ancora lì', (await F[0].inputValue('#m textarea, #m input')) === 'La mia bozza');
  await J(() => (ACT.go('home'), (S.view = __v), render()));
  await att(400);
  // nome doppio
  const g = await L.phone(b, cod, 'x', { bot: false });
  await entra(g, 'marco');
  await g.waitForSelector('[role=alert]', { timeout: 5000 });
  T('nome doppio rifiutato', (await J(() => S.people.length)) === 6);
  await g.screenshot({ path: OUT + 'tn1.png' });
  await entra(g, 'Marco R.');
  T('nome corretto accettato', await fino(() => S.people.length === 7));
  // html nel nome
  const h = await L.phone(b, cod, 'y', { bot: false });
  await entra(h, '<img src=x o>');
  T('nome con codice innocuo', (await fino(() => S.people.length === 8)) && (await J(() => !document.querySelector('img'))));
  await J(() => {
    sure = S.people[7].id;
    ACT.del(S.people[7].id);
    sure = '';
    render();
  });
  await h.waitForSelector('#nome', { timeout: 6000 });
  T('eliminato torna al nome', true);
  await h.context().close();
  // persona a voce che poi si collega
  await J(() => {
    entra('Nonna', false);
    give(['p' + (S.n - 1)], 4);
    render();
  });
  const k = await L.phone(b, cod, 'z', { bot: false });
  await k.waitForSelector('.o.g button');
  await k.screenshot({ path: OUT + 'tn2.png' });
  await k.click('.o.g button:has-text("Nonna")');
  T(
    'chi era a voce si collega e tiene i punti',
    await fino(() => {
      const q = S.people.find(x => x.name === 'Nonna');
      return q.tel && q.pts === 4;
    }),
  );
  // preferenze dal telefono
  await k.click('#h button');
  await k.screenshot({ path: OUT + 'tn3.png' });
  await k.click('[aria-label="Mini sorpresa alcolica"]');
  T('beve dal telefono', await fino(() => S.people.find(x => x.name === 'Nonna').beve));
  await k.fill('#nome', 'Nonna Pina');
  await k.click('form .btn');
  T('cambia nome', await fino(() => S.people.some(x => x.name === 'Nonna Pina' && x.pts === 4)));
  // voto, ricarica telefono, chi esce fa chiudere il voto
  await J(() => {
    start('lati');
    ACT.voti();
    render();
  });
  const voto = async (f, i = 0) => {
    await f.waitForSelector('.o.x button', { timeout: 6000 });
    await f.click(`.o.x button >> nth=${i}`);
  };
  await voto(F[0], 1);
  T('voto arriva', await fino(() => Object.keys(S.R.b.v).length === 1));
  await F[0].reload();
  await F[0].waitForSelector('.o button[aria-pressed=true]', { timeout: 9000 });
  T('ricarica telefono: ritrova nome e voto', true);
  await F[0].screenshot({ path: OUT + 'tn4.png' });
  await voto(F[0], 0);
  T('cambia idea', await fino(() => Object.values(S.R.b.v)[0] === 'a'));
  for (const f of [F[1], F[2], F[3], F[4], g, k]) await voto(f);
  await fino(() => Object.keys(S.R.b.v).length === 7);
  await F[5].click('#h button');
  await F[5].click('[aria-label="Sono in pausa"]');
  T('chi manca va in pausa: il voto si chiude', await fino(() => S.R.s === 3));
  T('tutti uguali vale come maggioranza in questo o quello', await J(() => S.R.txt), '');
  await F[5].click('[aria-label="Sono in pausa"]');
  T('rientra', await fino(() => !S.people[5].off));
  // ricarica TV a meta' voto
  await J(() => {
    start('probabile');
    S.R.i = 3;
    ACT.prob();
    render();
  });
  await F[1].waitForSelector('.o.g button');
  await F[1].click('.o.g button >> nth=2');
  await fino(() => Object.keys(S.R.b.v).length === 1);
  const prima = await J(() => JSON.stringify([S.R.b.v, S.people.map(x => x.pts)]));
  await p.reload();
  await p.waitForTimeout(500);
  T('ricarica TV: stesso gioco, voti e punti', (await J(() => JSON.stringify([S.R.b.v, S.people.map(x => x.pts)]))) === prima);
  await F[2].waitForSelector('.o.g button');
  await F[2].click('.o.g button >> nth=1');
  T('dopo la ricarica i telefoni votano ancora', await fino(() => Object.keys(S.R.b.v).length === 2, 15000));
  // telefono offline
  await F[3].context().setOffline(true);
  await J(() => {
    start('soldi');
    ACT.voti();
    render();
  });
  await att(1500);
  await F[3].context().setOffline(false);
  T(
    'telefono che perde la rete torna',
    await F[3].waitForSelector('.o.x button', { timeout: 25000 }).then(
      () => true,
      () => false,
    ),
  );
  // messaggi persi: manda perso, si ritenta
  await F[4].waitForSelector('.o.x button');
  await F[4].evaluate(() => {
    const s = WebSocket.prototype.send;
    let n = 0;
    WebSocket.prototype.send = function (d) {
      if (n++ < 4) return;
      return s.call(this, d);
    };
  });
  await F[4].click('.o.x button >> nth=0');
  T('voto perso per strada: ripartito da solo', await fino(() => S.people[4].id in S.R.b.v, 20000));
  // impostore: chi entra a meta'
  await J(() => {
    start('impostore');
    render();
  });
  const n0 = await J(() => S.R.ps.length);
  const w = await L.phone(b, cod, 'w', { bot: false });
  await entra(w, 'Tardi');
  await fino(() => S.people.some(x => x.name === 'Tardi'));
  T(
    'chi arriva tardi non rompe la partita',
    (await J(() => S.R.ps.length)) === n0 &&
      (await w.waitForSelector('text=Guarda la TV').then(
        () => true,
        () => false,
      )),
  );
  await F[0].waitForSelector('.hold:not(.spiega)');
  const box = await F[0].locator('.hold:not(.spiega)').boundingBox();
  await F[0].screenshot({ path: OUT + 'tn5.png' });
  await F[0].dispatchEvent('.hold:not(.spiega)', 'pointerdown', { pointerId: 1 });
  const vis = await F[0].innerText('.seg2');
  await F[0].screenshot({ path: OUT + 'tn6.png' });
  await F[0].dispatchEvent('.hold:not(.spiega)', 'pointerup', { pointerId: 1 });
  T('segreto solo tenendo premuto', vis !== 'Nascosto' && (await F[0].innerText('.seg2')) === 'Nascosto', vis);
  // segreto: durante la pressione arriva un aggiornamento
  await F[1].dispatchEvent('.hold:not(.spiega)', 'pointerdown', { pointerId: 1 });
  await J(() => {
    give([S.people[1].id], 1);
    render();
  });
  await att(700);
  T('un aggiornamento non toglie il dito', (await F[1].innerText('.seg2')) !== 'Nascosto');
  await F[1].dispatchEvent('.hold:not(.spiega)', 'pointerup', { pointerId: 1 });
  // elimina uno a meta' gioco, pausa di chi gioca
  await J(() => {
    start('vero');
    const i = S.R.ps[0];
    side = true;
    ACT.off(i);
    render();
    ACT.side();
    render();
  });
  T('estratto va via: nuova estrazione', await J(() => !P(S.R.ps[0]).off && S.R.s === 0));
  await J(() => S.people.forEach(x => (x.off = false)));
  // tempo fermo con pannello e regole
  await J(() => {
    start('vero');
    ACT.timer(30);
    render();
  });
  await p.clock.runFor(3000);
  await J(() => {
    ACT.side();
    render();
  });
  const l1 = await J(() => left());
  await p.clock.runFor(8000);
  const l2 = await J(() => left());
  await J(() => {
    ACT.side();
    render();
  });
  await p.clock.runFor(1000);
  T('il tempo si ferma con il pannello aperto', l1 === l2 && (await J(() => left())) < l2, l1 + ' ' + l2);
  // lupus: ruoli segreti e ricarica
  await J(() => {
    S.lup = null;
    start('lupus');
    ACT.lupM('tel');
    ACT.lupVia();
    render();
  });
  await F[0].waitForSelector('.copre');
  await F[0].reload();
  await F[0].click('.copre', { timeout: 9000 });
  const ru = await F[0].locator('#cartona .davanti svg').getAttribute('aria-label');
  T('ricarica: stesso ruolo', ru === (await J(() => RUOLI[S.R.L.r[S.people[0].id]].n)), ru);
  await F[0].click('#cartona .rigira');
  await J(() => {
    nuovaNotte(S.R);
    render();
  });
  await F[1].waitForSelector('.o.g button');
  await F[1].screenshot({ path: OUT + 'tn7.png' });
  const m0 = await J(() => S.people.length);
  await J(() => {
    const i = S.people[2].id;
    sure = i;
    ACT.del(i);
    sure = '';
    fixup();
    render();
  });
  T('chi esce da Lupus non blocca', await J(() => ['notte', 'fine'].includes(S.R.s)));
  // santa completo dai telefoni
  await J(() => {
    S.R = null;
    S.view = 'santa';
    ACT.santa('segreto');
    render();
  });
  await F[0].waitForSelector('.hold:not(.spiega)');
  T(
    'nessuno pesca se stesso',
    await J(() => S.santa.o.every(i => S.santa.from[i] !== i) && new Set(Object.values(S.santa.from)).size === S.santa.o.length),
  );
  await J(() => {
    S.santa.o.forEach(i => (S.santa.vis[i] = true));
    ACT.santaOpen();
    santaNext();
    ACT.santaSt(1);
    render();
  });
  const chi = await J(() => name(S.santa.o[S.santa.k]));
  const tf = [...F, g, k, w];
  let tr = null;
  for (const f of tf)
    if (
      (f !== F[2] && (await f.innerText('#h')).startsWith(chi.slice(0, 1) + '\n' + chi)) ||
      (await f.innerText('#h')).includes(chi + '\n')
    )
      tr = f;
  if (tr) {
    await tr.waitForSelector('#voto');
    await tr.evaluate(() => {
      const v = document.querySelector('#voto');
      v.value = 87;
      v.dispatchEvent(new Event('input'));
    });
    await tr.screenshot({ path: OUT + 'tn8.png' });
    await tr.click('#m .btn.pri');
    T('voto al regalo dal telefono', await fino(() => Object.values(S.santa.v)[0]?.v === 87));
  } else note('FALLITO', 'telefono di ' + chi + ' non trovato');
  // Secret Santa votato da tutti: media, chi l'ha portato non conta
  await J(() => {
    ACT.santaT(1);
    if (S.santa.st === 2) ACT.santaG('');
    santaNext();
    ACT.santaSt(1);
    S.people.forEach((x, i) => i > 1 && !x.off && santaSegna(x.id, 40));
    render();
  });
  for (const [f, v] of [
    [F[0], 90],
    [F[1], 70],
  ]) {
    await f.waitForSelector('#voto');
    await f.evaluate(v => {
      const r = document.querySelector('#voto');
      r.value = v;
      r.dispatchEvent(new Event('input'));
    }, v);
    await f.click('#m .btn.pri');
  }
  T('voto di tutti: si chiude da solo', await fino(() => S.santa.st > 1));
  T(
    'la media esclude chi ha portato il regalo',
    await J(() => {
      const s = S.santa,
        x = s.v[s.o[s.k]],
        v = Object.keys(x.vt)
          .filter(i => i !== x.g)
          .map(i => x.vt[i]);
      return (
        x.g && v.length === here().length - 1 && x.n === v.length && x.v === Math.round(v.reduce((a, b) => a + b) / v.length)
      );
    }),
  );
  // due telefoni stesso codice: isolamento
  const spia = await F[0].evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(x => x.name)
      .filter(x => !x.startsWith(location.origin)),
  );
  T('nessuna risorsa esterna caricata', !spia.length, spia.join());
  // squadre
  await J(() => {
    S.R = null;
    S.view = 'teams';
    makeTeams(3, true);
    render();
  });
  await F[1].waitForSelector('.sqd');
  await F[1].screenshot({ path: OUT + 'tn11.png' });
  await F[1].click('.sqd >> nth=1');
  T('entra in squadra e diventa capitano', await fino(() => S.teams[1].cap === S.people[1].id));
  await F[1].waitForSelector('#nsq');
  await F[1].fill('#nsq', 'I <b>Bomber</b>');
  await F[1].click('#nsq + .btn');
  T(
    'il capitano sceglie il nome',
    await fino(() => S.teams[1].name === 'I <b>Bomber</b>' && !document.querySelector('#app .team b b')),
  );
  await J(() => {
    ACT.riempi();
    render();
  });
  T(
    'riempi: tutti in squadra, pari',
    await J(() => {
      const n = S.teams.map(t => team(t.id).length);
      return here().every(p => T(p.team)) && Math.max(...n) - Math.min(...n) < 2;
    }),
  );
  await F[1].waitForSelector('.sqd');
  await F[1].screenshot({ path: OUT + 'tn12.png', fullPage: true });
  const c0 = await J(() => S.teams[1].cap);
  const al = F[1].locator('.o.g button');
  if (await al.count()) {
    await al.first().click();
    T('passa la fascia', await fino(() => S.teams[1].cap !== S.people[1].id));
  }
  await F[1].click('.sqd >> nth=0');
  T('si sposta dal telefono', await fino(() => S.people[1].team === 't0'));
  T('ogni squadra ha un capitano suo', await J(() => S.teams.every(t => !team(t.id).length || P(t.cap).team === t.id)));
  await p.screenshot({ path: OUT + 'tv_sq.png' });
  await J(() => {
    S.people.forEach(p => {
      p.beve = true;
      p.shots = 0;
    });
    S.cap = 99;
    window.__t = {};
    for (let i = 0; i < 4000; i++) {
      shotOn = null;
      S.sound = false;
      shot();
      const k = shotOn.t + '|' + shotOn.ids.length;
      __t[k] = (__t[k] || 0) + 1;
      if (!shotOn.ids.length || new Set(shotOn.ids).size !== shotOn.ids.length || shotOn.ids.some(i => !P(i).beve || P(i).off))
        __t.MALE = 1;
    }
    shotOn = null;
    render();
  });
  const tt = await J(() => __t);
  console.log(tt);
  T('shottini solo a chi beve, anche in gruppo', !tt.MALE);
  await J(() => {
    S.people.forEach((p, i) => (p.beve = i === 3));
    shot();
    render();
  });
  T('un solo bevitore: solo lui', await J(() => shotOn.ids.join() === S.people[3].id));
  await J(() => {
    shotOn = null;
    render();
  });
  // tanti messaggi mentre si preme: il tocco non si perde, né sulla TV né sul telefono
  await J(() => {
    start('lati');
    render();
  });
  const agita = () => {
    window.__a = setInterval(() => {
      S.people[2].pts++;
      S.people[1].pts++;
      aggiorna();
    }, 30);
  };
  await J(agita);
  const bv = await p.locator('[data-a=voti]').boundingBox();
  await p.mouse.move(bv.x + 20, bv.y + 20);
  await p.mouse.down();
  await att(300);
  await p.mouse.up();
  T('clic sulla TV mentre arrivano messaggi', await fino(() => S.R.s === 2, 2000));
  await F[1].waitForSelector('.o.x button');
  const bo = await F[1].evaluate(() => document.querySelector('.o.x button').getBoundingClientRect().toJSON());
  await F[1].mouse.move(bo.x + 30, bo.y + 30);
  await F[1].mouse.down();
  await att(400);
  await F[1].mouse.up();
  T('tocco sul telefono mentre arrivano messaggi', await fino(() => S.R.b?.v[S.people[1].id] === 'a', 3000));
  await J(() => {
    start('completa');
    ACT.voti();
    render();
  });
  await F[1].waitForSelector('#txt');
  await F[1].focus('#txt');
  await F[1].evaluate(() => (window.__i = document.activeElement));
  await F[1].locator('#txt').pressSequentially('Scrivo con calma', { delay: 40 });
  T(
    'mentre si scrive il campo non viene toccato',
    await F[1].evaluate(() => __i.isConnected && document.activeElement === __i && __i.value === 'Scrivo con calma'),
  );
  await F[1].locator('#txt').press('Enter');
  T('la risposta arriva', await fino(() => S.R.b?.v[S.people[1].id] === 'Scrivo con calma', 3000));
  await J(() => clearInterval(__a));
  await att(400);
  T(
    'punti aggiornati sul telefono dopo aver scritto',
    (await F[1].innerText('#h .p')).startsWith(String(await J(() => S.people[1].pts))),
  );
  // partita rovinata: si torna ai giochi con i punti salvi
  const pt = await J(() => S.people.map(x => x.pts).join());
  const nErr = L.err.length;
  await J(() => {
    start('vero');
    S.R.ps = null;
    render();
  });
  T(
    'una partita rovinata non blocca la serata',
    (await J(() => S.view === 'home' && !!document.querySelector('.tile'))) &&
      pt === (await J(() => S.people.map(x => x.pts).join())),
  );
  L.err.length = nErr;
  // seconda scheda: comanda l'ultima
  const p2 = await p.context().newPage();
  await p2.goto(p.url());
  T('seconda scheda: la prima si ferma', await fino(() => fermo && !!document.querySelector('#qui')));
  await p2.evaluate(() => {
    give([S.people[0].id], 5);
    render();
  });
  const p0 = await p2.evaluate(() => S.people[0].pts);
  await p.click('#qui');
  await p.waitForSelector('#nav button');
  T('«Continua qui» riprende tutto', (await J(() => S.people[0].pts)) === p0 && (await p2.evaluate(() => fermo)));
  await p2.close();
  // scollega e nuovo codice
  await J(() => {
    const i = S.people[0].id;
    sure = 's' + i;
    ACT.stacca(i);
    sure = '';
    render();
  });
  await att(3000);
  console.log(
    await F[0].innerText('body'),
    await J(() =>
      JSON.stringify([
        S.people[0],
        S.phones[Object.keys(S.phones)[0]],
        Object.entries(Tel.live).map(([k, l]) => [
          k,
          l.seq - l.ack,
          Date.now() - l.last,
          S.phones[k].pid,
          (l.js || '').slice(0, 60),
        ]),
      ]),
    ),
  );
  await F[0].waitForSelector('#nome');
  T('scollega telefono', true);
  await J(() => {
    sure = 'cod';
    return ACT.codiceN();
  });
  T('nuovo codice', (await J(() => S.net.codice)) !== cod);
  await F[1].screenshot({ path: OUT + 'tn9.png' });
  console.log('OK', ok, 'ERRORI', L.err.length);
  await b.close();
})().catch(e => {
  console.log('CRASH', e.message, e.stack.split('\n').filter(x => /imprev/.test(x))[0]);
  process.exit(1);
});
