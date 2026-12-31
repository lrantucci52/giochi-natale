// Chi è più probabile che…, «Uno alla volta»: uno sceglie in segreto, gli altri indovinano chi. Punti, segreti, chi non ha il telefono,
// chi non risponde o se ne va, misure sulla TV e sui telefoni. I punti attesi sono scritti a mano dalla richiesta, non presi dal codice.
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/';
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : '!! NO', n, v ? '' : JSON.stringify(x)));
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    fino = (f, a, pagina = p) =>
      pagina.waitForFunction(f, a, { timeout: 7000, polling: 60 }).then(
        () => true,
        () => false,
      );

  /* la pagina prima */
  await J(() => ['Ada', 'Bea', 'Ciro', 'Dino', 'Elio'].forEach(n => entra(n, false)));
  const prima = await J(() => {
    const r = {},
      leggi = () => primaOpz('probabile').map(x => x[0]);
    apri('probabile');
    r.partenza = [S.proM, inGara('probabile'), leggi().includes('Tempo'), leggi().slice(0, 2).includes('Come si vota')];
    ACT.proM('1');
    r.uno = [
      inGara('probabile'),
      leggi().includes('Tempo'),
      leggi().includes('Il voto'),
      /indovina/.test(G.probabile.how.join()),
    ];
    ACT.gara('0');
    r.svago = inGara('probabile');
    delete S.svago.probabile;
    ACT.proM('0');
    r.dopo = [inGara('probabile'), /più votata/.test(G.probabile.how.join())];
    return r;
  });
  T('di partenza si gioca come prima, per svago', prima.partenza.join() === '0,false,true,true', prima.partenza);
  T('uno alla volta: in gara, senza tempo né voto segreto', prima.uno.join() === 'true,false,false,true', prima.uno);
  T('ma si può giocare per svago', prima.svago === false);
  T('si torna come prima', prima.dopo.join() === 'false,true', prima.dopo);

  /* conti: le scelte di ognuno e i punti che spettano. ps[0] è chi sceglie */
  const giro = (voti, extra = {}) =>
    J(
      ([voti, x]) => {
        S.proM = 1;
        S.people.forEach(q => ((q.pts = 0), (q.off = false), (q.beve = !!x.beve)));
        S.log = [];
        S.sorso = x.beve ? { probabile: 1 } : {};
        start('probabile');
        const R = S.R,
          id = S.people.map(q => q.id);
        R.ps = [id[0]];
        ProbUno.apri(((R.s = 2), R));
        voti.forEach((v, i) => v != null && votato(id[i], id[v]));
        if (x.via != null) S.people.splice(x.via, 1);
        chiudiVoto();
        const attesa = R.s === 'svela' && !app.innerText.includes('Hanno indovinato');
        if (R.s === 'svela') {
          basta(R);
          ACT.probM();
          ACT.probM();
        }
        render();
        const r = {
          s: R.s,
          attesa,
          pts: S.people.map(q => q.pts).join(),
          log: S.log.length,
          tv: app.innerText.replace(/\s+/g, ' '),
          mio: id.map(i => P(i) && (G.probabile.mio(R, i) || []).join(' ').replace(/\s+/g, ' ').trim()),
        };
        return r;
      },
      [voti, extra],
    );
  let g = await giro([2, 2, 1, 2, 4]);
  T('1 punto a chi indovina, niente a chi sbaglia e a chi ha scelto, una volta sola', g.pts === '0,1,0,1,0' && g.log === 1, g);
  T('prima si aspetta, poi si svela', g.attesa && g.s === 4, g);
  T(
    'la TV dice chi ha scelto chi e chi ha indovinato',
    /Ada ha scelto Ciro/.test(g.tv) && /indovinato Bea e Dino/.test(g.tv),
    g.tv,
  );
  T('e gli altri nomi usciti', /anche Bea \(1\) ed? Elio \(1\)/.test(g.tv), g.tv);
  T(
    'sul telefono ognuno legge il suo',
    /Bea e Dino hanno indovinato/.test(g.mio[0]) &&
      /Indovinato! Ada ha scelto Ciro/.test(g.mio[1]) &&
      /Stavolta no Ada ha scelto te/.test(g.mio[2]),
    g.mio,
  );
  g = await giro([0, 1, 1, 1, 1]);
  T(
    'sceglie se stesso e nessuno ci arriva: zero punti',
    g.pts === '0,0,0,0,0' && g.log === 0 && /Non l’ha indovinato nessuno/.test(g.tv),
    g,
  );
  g = await giro([null, 2, 2, 2, 2]);
  T('chi deve scegliere non risponde: nessun punto', g.pts === '0,0,0,0,0' && g.s === 4 && /Ada non ha risposto/.test(g.tv), g);
  g = await giro([2, 2, null, null, null]);
  T('chi non vota non prende niente', g.pts === '0,1,0,0,0', g);
  g = await giro([2, 2, 2, 1, 1], { beve: 1 });
  T('se si beve, beve la persona scelta', /Ciro beve un sorso/.test(g.tv) && g.mio.filter(x => /Bevi/.test(x)).length === 1, g);
  g = await giro([2, 2, 1, 2, 4], { via: 2 });
  T(
    'la persona scelta è stata tolta: nessun punto e niente si rompe',
    g.s === 4 && g.pts === '0,0,0,0' && !/undefined|null/.test(g.tv),
    g,
  );
  await J(() => entra('Fabio', false));

  /* senza telefoni: al tre, poi si segna chi ha indovinato */
  const voce = await J(() => {
    S.people.forEach(q => (q.pts = 0));
    S.sorso = {};
    start('probabile');
    const R = S.R,
      r = {},
      txt = () => (render(), app.innerText.replace(/\s+/g, ' '));
    r.inizio = txt();
    ACT.prob();
    r.tre = [R.s, txt()];
    basta(R);
    G.probabile.end(R);
    r.dopo = [R.s, txt(), [...app.querySelectorAll('.chip')].length];
    const altri = others(R.ps[0]);
    R.sel = [altri[0].id];
    ACT.probM();
    ACT.probM();
    r.fine = [R.s, txt(), altri[0].pts, S.people.reduce((a, q) => a + q.pts, 0)];
    ACT.ripensa();
    r.ripensa = [S.R.s, S.people.reduce((a, q) => a + q.pts, 0)];
    return r;
  });
  T(
    'senza telefoni: si vede di chi è il turno',
    /Sceglie/.test(voce.inizio) && /Conta fino a tre/.test(voce.inizio),
    voce.inizio,
  );
  T('al tre indicano tutti', voce.tre[0] === 1 && /Al tre/.test(voce.tre[1]), voce.tre);
  T('poi si tocca chi ha indovinato, e chi ha scelto non c’è', voce.dopo[0] === 2 && voce.dopo[2] === 4, voce.dopo);
  T('un punto solo, anche toccando due volte', voce.fine[0] === 4 && voce.fine[2] === 1 && voce.fine[3] === 1, voce.fine);
  T('«Ho sbagliato a toccare» riporta indietro e toglie il punto', voce.ripensa.join() === '2,0', voce.ripensa);
  const turni = await J(() => {
    const L = [];
    S.turns = {};
    for (let i = 0; i < 5; i++) {
      start('probabile');
      L.push(S.R.ps[0]);
    }
    return new Set(L).size;
  });
  T('tocca a tutti, uno per volta', turni === 5, turni);

  /* con i telefoni, toccando davvero. L’ultimo resta senza telefono */
  await J(() => {
    ACT.go('home');
    S.people = [];
    render();
  });
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries())
    F.push(await L.phone(b, cod, n, { bot: false, light: i === 1, vp: i === 2 ? { width: 320, height: 568 } : undefined }));
  for (const f of F) {
    await f.fill('#nome', f.nome);
    await f.click('.btn.pri');
    await f.locator('.edav .btn.pri').click();
  }
  await J(() => {
    entra('Dino', false);
    S.people.forEach(q => (q.pts = 0));
    S.proM = 1;
    start('probabile');
    S.R.ps = [S.people[0].id];
    render({ a: 'play' });
  });
  const [ada, bea, ciro] = F,
    largo = f => f.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  await ada.waitForSelector('#fra');
  T('la frase la sceglie dal telefono chi è di turno', await J(() => /Ada/.test(app.innerText) && !app.querySelector('.card')));
  await L.att(1700);
  await ada.locator('.btn', { hasText: 'Usa questa' }).click();
  const scelte = 'button:has-text("Ciro")';
  await bea.waitForSelector(scelte);
  await ada.waitForSelector(scelte);
  T('chi sceglie sa che sceglie', /Scegli tu/.test(await ada.innerText('#m')), await ada.innerText('#m'));
  T('gli altri sanno che indovinano', /Chi sceglie Ada\?/.test(await bea.innerText('#m')), await bea.innerText('#m'));
  await L.att(1200);
  for (const [f, n] of [
    [ada, 'ada'],
    [bea, 'bea'],
    [ciro, 'ciro'],
  ])
    await f.screenshot({ path: `${OUT}uno_${n}.png` });
  T('a 320 punti non esce niente di lato', (await largo(ciro)) && (await largo(ada)));
  // il segreto: con un’altra scelta di chi è di turno, TV e telefoni degli altri restano identici
  const vede = async () => {
    await L.att(500);
    return JSON.stringify([
      await J(() => app.innerHTML),
      ...(await Promise.all([bea, ciro].map(f => f.evaluate(() => JSON.stringify(schermo))))),
    ]);
  };
  await ada.locator(scelte).first().click();
  await fino(() => Object.keys(S.R.b?.v || {}).length === 1);
  const una = await vede();
  await J(() => {
    S.R.b.v[S.people[0].id] = S.people[1].id;
    render();
  });
  T('la scelta non si capisce né dalla TV né dagli altri telefoni', una === (await vede()));
  await J(() => {
    S.R.b.v[S.people[0].id] = S.people[2].id;
    render();
  });
  await bea.locator(scelte).first().click();
  await ciro.locator('button:has-text("Bea")').first().click();
  T('si aspetta chi è senza telefono', await fino(() => Object.keys(S.R.b?.v || {}).length === 3));
  await p.click('[data-a=man]');
  await p.screenshot({ path: OUT + 'uno_tv_voto.png' });
  await p.locator('[data-a=manV]', { hasText: 'Ciro' }).click();
  T('poi si svela da sola', await fino(() => S.R.s === 4));
  T(
    'punti giusti: Bea e Dino',
    await J(() => S.people.map(q => q.pts).join() === '0,1,0,1'),
    await J(() => S.people.map(q => q.pts)),
  );
  T('e lo legge sul telefono', await fino(() => /Indovinato!/.test(document.querySelector('#m').innerText), null, bea));
  await p.screenshot({ path: OUT + 'uno_tv_fine.png' });
  await bea.screenshot({ path: OUT + 'uno_bea_fine.png' });

  /* chi sceglie è senza telefono: lo fa sulla TV, per ultimo */
  await J(() => {
    ACT.next();
    S.R.ps = [S.people[3].id];
    S.R.s = 0;
    render({});
  });
  T('senza telefono si parte dalla TV', await J(() => /Dino/.test(app.innerText) && !!app.querySelector('[data-a=prob]')));
  await p.click('[data-a=prob]');
  T(
    'risponde per ultimo, così nessuno copia',
    await fino(() => /risponde per ultimo/.test(app.innerText) && !app.querySelector('[data-a=man]')),
  );

  /* le misure: tanti, frase lunga, chiaro e scuro, TV grande, portatile e telefono come schermo */
  await J(() => {
    ACT.go('home');
    S.people = [];
    for (let i = 0; i < 30; i++) entra(i % 3 ? 'Nome' + i : 'Massimiliano' + i, false);
  });
  for (const [w, h, tema] of [
    [1920, 1080, 'dark'],
    [1366, 768, 'light'],
    [390, 844, 'dark'],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const s of ['prima', 0, 1, 2, 'fine']) {
      const m = await J(
        ([s, tema]) => {
          S.tema = tema;
          S.proM = 1;
          if (s === 'prima') apri('probabile');
          else {
            start('probabile');
            S.R.i = TESTI.probabile.reduce((m, x, i, A) => (x.t.length > A[m].t.length ? i : m), 0);
            if (s === 1) ACT.prob();
            else S.R.s = s;
            if (s === 'fine') {
              const id = here().map(q => q.id);
              Object.assign(S.R, { s: 2, ps: [id[0]] });
              ProbUno.apri(S.R);
              id.forEach((i, k) => votato(i, id[k % 3 ? 3 : k]));
              S.R.b.v[id[0]] = id[3];
              chiudiVoto();
              basta(S.R);
              ACT.probM();
            }
          }
          render({ a: 'play' });
          return 0;
        },
        [s, tema],
      );
      await L.att(500);
      const d = await J(() => {
        const e = document.documentElement,
          t = [...app.querySelectorAll('.btn.pri')].at(-1)?.getBoundingClientRect();
        return { lato: e.scrollWidth - innerWidth, sotto: e.scrollHeight - innerHeight, tasto: !t || t.bottom <= innerHeight };
      });
      T(`${w}×${h} ${s}: sta nello schermo`, d.lato <= 1 && (w < 1000 || (d.sotto <= 1 && d.tasto)), d);
      await p.screenshot({ path: `${OUT}uno_${w}_${s}.png` });
    }
  }
  await b.close();
  console.log(`probabile: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})();
