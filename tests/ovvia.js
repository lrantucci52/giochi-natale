// La più ovvia: la lista sta solo sul telefono di chi presenta, i turni, i tre errori, il furto, le moltiplicazioni, l’annullo e la finale.
// Con FOTO_OVV=1 salva le schermate in tests/out (TV 1920 e 1366, chiaro e scuro, telefoni 390 e 320).
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att, premi } = L;
const FOTO = process.env.FOTO_OVV;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', `${n} ${typeof x === 'string' ? x : JSON.stringify(x)}`);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, ms = 8000) =>
      p.waitForFunction(f, a, { timeout: ms }).then(
        () => true,
        () => false,
      ),
    entra = async (n, vp) => {
      const f = await L.phone(b, cod, n, { bot: false, vp }),
        k = await J(() => S.people.length);
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      await fino(k => S.people.length > k, k);
      return f;
    },
    foto = async n => {
      if (!FOTO) return;
      for (const [w, h, t] of [
        [1920, 1080, 'dark'],
        [1366, 768, 'light'],
      ]) {
        await p.setViewportSize({ width: w, height: h });
        await J(t => ((S.tema = t), render()), t);
        await att(350);
        const alta = await J(() => document.scrollingElement.scrollHeight - innerHeight);
        if (alta > 2) note('ALTA', `${n} a ${w}: esce di ${alta}`);
        await p.screenshot({ path: `${OUT}ovv_${n}_${w}.png` });
      }
      for (const f of tutti) await f.screenshot({ path: `${OUT}ovv_${n}_tel_${f.nome}.png` });
    },
    // le risposte ancora coperte non si leggono sulla TV né sui telefoni di chi gioca
    segreto = async n => {
      const c = await J(() =>
        ovvQ(S.R)
          .r.filter((_, i) => !S.R.d.tro.includes(i))
          .map(x => x[0])
          .filter(x => !ovvQ(S.R).t.includes(x)),
      );
      const dove = [];
      const nellaPagina = f => f.evaluate(c => c.filter(x => document.documentElement.innerHTML.includes(`>${x}<`)), c);
      if ((await nellaPagina(p)).length) dove.push('TV');
      const pres = await J(() => name(S.R.pres));
      for (const f of tutti) if (f.nome !== pres && (await nellaPagina(f)).length) dove.push(f.nome);
      T(`${n}: la lista ce l’ha solo chi presenta`, !dove.length, dove);
      const sua = tutti.find(f => f.nome === pres);
      if (sua) T(`${n}: e chi presenta la vede tutta`, (await nellaPagina(sua)).length === c.length);
    },
    giu = () => J(() => JSON.parse(JSON.stringify(S.R))),
    dice = v => premi(p, 'ovvS', v);
  // senza telefoni non si parte
  await J(() => {
    for (const n of ['Uno', 'Due', 'Tre', 'Quattro', 'Cinque']) entra(n, false);
    S.view = 'home';
    ACT.play('ovvia');
    render();
  });
  T('senza telefoni non si avvia', (await p.locator('[data-a=avvia]').count()) === 0);
  T('e lo dice', /Serve almeno un telefono/.test(await J(() => app.innerText)));
  await J(() => {
    S.people.forEach(q => (q.off = true));
    S.people = [];
    S.teams = [];
    S.R = null;
    S.view = 'home';
    render();
  });
  const tutti = [];
  for (const [n, vp] of [
    ['Marta', { width: 390, height: 844 }],
    ['Luca', { width: 320, height: 568 }],
    ['Anna'],
    ['Dario'],
    ['Elisa'],
    ['Fabio'],
  ])
    tutti.push(await entra(n, vp));
  await J(() => {
    entra('Zia Pina', false); // senza telefono
    S.gone = {};
    makeTeams(2);
    ACT.play('ovvia');
    render();
  });
  await foto('0prima');
  await J(() => (ACT.avvia(), render()));
  T('prima si vedono le squadre', /Le squadre/.test(await J(() => app.innerText)));
  await J(() => {
    // squadre fisse: tre con Marta, che presenta, e quattro di là
    const [a, b] = S.teams,
      x = n => S.people.find(q => q.name === n);
    ['Marta', 'Luca', 'Zia Pina', 'Elisa'].forEach(n => (x(n).team = a.id));
    ['Anna', 'Dario', 'Fabio'].forEach(n => (x(n).team = b.id));
    a.cap = x('Luca').id;
    b.cap = x('Anna').id;
    ACT.sqVia();
    S.R.pres = x('Marta').id;
    S.R.fila = ['Luca', 'Zia Pina', 'Elisa', 'Anna', 'Dario', 'Fabio'].map(n => x(n).id);
    render();
  });
  await att(600);
  await foto('1turni');
  T(
    'chi presenta non è nei turni',
    await J(() => S.R.sq.every(t => !ovvL(S.R, t).includes(S.R.pres)) && S.R.sq.map(t => ovvL(S.R, t).length).join() === '3,3'),
  );
  await premi(p, 'ovvVia');
  T('la prima domanda viene da uno studio, con il link', await J(() => /^https:/.test(ovvQ(S.R).u)));
  await J(() => {
    S.R.i = TESTI.ovvia.findIndex(q => q.t.startsWith('Una cosa insopportabile al cinema'));
    S.R.mosse++;
    render();
  });
  await att(900);
  await segreto('sfida');
  await foto('2sfida');
  T('nella sfida prima della prenotazione non si decide niente', await J(() => (ACT.ovvS('0'), !S.R.d.tro.length)));
  const [a, z] = await J(() => S.R.sq);
  await premi(p, 'ovvP', z);
  T('chi arriva secondo non si prenota', await J(a => (ACT.ovvP(a), S.R.d.tur !== a), a));
  await att(700);
  await foto('3decide');
  await dice(2);
  T('terza risposta: può rispondere anche l’altra squadra', (await giu()).d.tur === a);
  await dice(1);
  let R = await giu();
  T('vince la più alta delle due', R.s === 'scegli' && R.d.vin === a);
  await att(700);
  await segreto('scelta');
  await foto('4scegli');
  await premi(p, 'ovvG', 'si');
  R = await giu();
  T('gioca chi viene dopo lo sfidante', (await J(i => name(i), R.d.chi)) === 'Zia Pina');
  await att(500);
  await dice(0);
  R = await giu();
  T(
    'il montepremi somma le risposte scoperte',
    (await J(() => ovvMonte(S.R))) === (await J(() => [0, 1, 2].reduce((n, i) => n + ovvQ(S.R).r[i][1], 0))),
  );
  T('poi tocca a un altro', (await J(i => name(i), R.d.chi)) === 'Elisa');
  await dice(-1);
  await att(600);
  await segreto('gioco');
  await foto('5gioca');
  T('un errore', (await giu()).d.x === 1);
  await premi(p, 'ovvU');
  T('l’ultima decisione si annulla', (await giu()).d.x === 0 && (await J(() => name(S.R.d.chi))) === 'Elisa');
  await J(() => G.ovvia.end(S.R));
  T('il tempo scaduto non decide da solo', (await giu()).d.x === 0 && (await giu()).s === 'gioca');
  await dice(-1);
  await dice(-1);
  await dice(-1);
  R = await giu();
  T('al terzo errore prova a rubare l’altra', R.s === 'furto' && R.d.ladri[0] === z);
  await att(600);
  await foto('6furto');
  await dice(3);
  R = await giu();
  const m3 = await J(() => [0, 1, 2].reduce((n, i) => n + ovvQ(S.R).r[i][1], 0));
  T('chi ruba prende il montepremi, senza la sua risposta', R.s === 'esito' && R.pt[z] === m3 && R.pt[a] === 0, R.pt);
  await att(900);
  T('alla fine c’è il link dello studio', (await p.locator('.ovv-st a[href^="https://"]').count()) === 1);
  await foto('7esito');
  await premi(p, 'ovvU');
  await dice(-1);
  R = await giu();
  T('furto sbagliato: i punti restano a chi giocava', R.pt[a] === m3 && R.pt[z] === 0, R.pt);
  await premi(p, 'ovvA');
  R = await giu();
  T('la seconda domanda è una nostra, i punti sono semplici', !(await J(() => ovvQ(S.R).u)) && R.d.mol === 1);
  T('sfidano quelli dopo', R.d.sf[z] !== undefined && (await J(z => name(S.R.d.sf[z]), z)) === 'Dario');
  await premi(p, 'ovvP', a);
  await dice(0);
  T('la risposta più alta vince subito', (await giu()).s === 'scegli');
  await premi(p, 'ovvG', 'no');
  T('se si passa giocano gli altri', (await giu()).d.sq === z);
  const quante = await J(() => ovvQ(S.R).r.length);
  for (let i = 1; i < quante; i++) await dice(i);
  R = await giu();
  T('tutte trovate: i punti a chi gioca', R.s === 'esito' && R.d.vince === z && R.pt[z] === (await J(() => ovvMonte(S.R))));
  await premi(p, 'ovvA');
  T('la terza vale il doppio', (await giu()).d.mol === 2);
  // nessuna delle due la trova: provano quelli dopo
  await premi(p, 'ovvP', a);
  await dice(-1);
  await dice(-1);
  R = await giu();
  T('sfida a vuoto: provano quelli dopo', R.s === 'sfida' && R.d.giro === 1 && R.d.tur === a);
  await dice(-1);
  await dice(1);
  T('e vince il primo che ne trova una', (await giu()).d.vin === z);
  await J(z => {
    S.R.pt[z] = 290;
    render();
  }, z);
  await premi(p, 'ovvG', 'si');
  const altre = await J(() =>
    ovvQ(S.R)
      .r.map((_, i) => i)
      .filter(i => !S.R.d.tro.includes(i)),
  );
  for (const i of altre) await dice(i);
  await premi(p, 'ovvA');
  R = await giu();
  T('al traguardo si vince', R.s === 'fine' && R.w[0] === z);
  T(
    '3 punti a testa',
    (await J(
      z =>
        team(z)
          .map(q => q.pts)
          .join(),
      z,
    )) === '3,3,3',
  );
  await att(600);
  await foto('8vince');
  await premi(p, 'ovvFi');
  await att(600);
  await foto('9finale');
  T(
    'cinque domande diverse, tutte da 200 punti',
    await J(
      () =>
        new Set(S.R.fin.L).size === 5 &&
        S.R.fin.L.reduce((n, i) => n + TESTI.ovvia[i].r[0][1] + TESTI.ovvia[i].r[1][1], 0) >= 250,
    ),
  );
  await premi(p, 'ovvFv');
  await premi(p, 'ovvF', 'passo');
  T('passo: la domanda torna alla fine', (await giu()).fin.coda.join() === '1,2,3,4,0');
  await premi(p, 'ovvFu');
  T('il passo si annulla', (await giu()).fin.coda.join() === '0,1,2,3,4');
  await premi(p, 'ovvF', 'passo');
  await premi(p, 'ovvF', 3);
  T(
    'un tocco sbagliato si annulla',
    (await giu()).fin.r[0][1] === 3 &&
      (await premi(p, 'ovvFu'), !(1 in (await giu()).fin.r[0])) &&
      (await giu()).fin.coda.length === 5,
  );
  await att(600);
  await foto('10domande');
  for (const v of [0, 0, -1, 0, 1]) await premi(p, 'ovvF', v);
  await premi(p, 'ovvFu');
  R = await giu();
  T('anche la quinta si annulla, e il tempo riparte', R.s === 'finG' && R.fin.coda.length === 1 && R.end > 0);
  await premi(p, 'ovvF', 0);
  R = await giu();
  T('finite le cinque si vede quanto ha fatto', R.s === 'finR');
  await att(500);
  await foto('11primo');
  await premi(p, 'ovvFa');
  await att(500);
  T('le risposte del primo spariscono dalla TV', (await p.locator('.ovv-fin').count()) === 0);
  await premi(p, 'ovvFv');
  await J(() => ACT.ovvF('0'));
  T('una risposta già data non vale', (await giu()).fin.gia === 1 && (await giu()).fin.coda.length === 5);
  await att(600);
  await foto('12secondo');
  for (const v of [1, 1, 1, 0, 1]) await premi(p, 'ovvF', v);
  R = await giu();
  T(
    'finale vinta: 2 punti in più',
    R.s === 'fine' &&
      R.fin.tot >= 200 &&
      (await J(
        z =>
          team(z)
            .map(q => q.pts)
            .join(),
        z,
      )) === '5,5,5',
    R.fin,
  );
  await att(600);
  await foto('13fine');
  // chi presenta se ne va: ne prende il posto un altro
  await J(() => (ACT.next(), ACT.ovvVia(), render()));
  await J(() => {
    const q = P(S.R.pres);
    window.__era = q.id;
    q.off = true;
    fixup();
    render();
  });
  R = await giu();
  T(
    'se chi presenta va via, presenta un altro con il telefono',
    R.pres && (await J(() => S.R.pres !== window.__era && tel(S.R.pres))),
  );
  // tre squadre: dopo i tre errori rubano una alla volta
  await J(() => {
    P(window.__era).off = false;
    for (const n of ['Gino', 'Ivo']) entra(n, false);
    makeTeams(3);
    start('ovvia');
    ACT.ovvVia();
    render();
  });
  const [q1, q2, q3] = (await giu()).sq;
  await premi(p, 'ovvP', q2);
  await att(500);
  await foto('14tre');
  await dice(0);
  await premi(p, 'ovvG', 'si');
  for (const _ of [1, 2, 3]) await dice(-1);
  T('in tre squadre rubano una alla volta', (await giu()).d.ladri.join() === `${q3},${q1}`);
  await dice(-1);
  await dice(1);
  R = await giu();
  T('e prende tutto chi ci riesce', R.d.vince === q1 && R.pt[q1] > 0 && !R.pt[q2]);
  // annullare una risposta segnata a tempo scaduto: il tempo riparte e si vede
  await J(() => (ACT.ovvA(), render()));
  await premi(p, 'ovvP', q2);
  await J(() => (G.ovvia.end(S.R), render()));
  await dice(-1);
  await J(() => (ACT.ovvU(), render()));
  T(
    'annullando a tempo scaduto il tempo riparte',
    await J(() => !S.R.d.scade && !!S.R.end && !document.body.innerText.includes('Tempo! Decide')),
  );
  // la squadra di turno sparisce a metà domanda: domanda nuova, i punti restano
  await J(() => {
    window.__n = S.R.n;
    window.__pt = S.R.pt[S.R.sq[1]];
    const via = S.R.d.tur;
    ACT.teamX ? ACT.teamX(via) : (S.teams = S.teams.filter(t => t.id !== via));
    S.people.forEach(q => q.team === via && (q.team = S.teams[0].id));
    fixup();
    render();
  });
  R = await giu();
  T(
    'se sparisce la squadra di turno, domanda nuova',
    R.g === 'ovvia' && R.sq.length === 2 && !R.d.tur && Object.keys(R.d.sf).length === 2,
    R.d,
  );
  // serata soft a metà partita
  await J(() => {
    ACT.ovvA();
    S.R.i = TESTI.ovvia.findIndex(q => q.l === 'h');
    S.sera = 's';
    G.ovvia.pulisci(S.R);
    render();
  });
  T('con la Serata soft la domanda sconcia si cambia', await J(() => ovvQ(S.R).l !== 'h'));
  await b.close();
  console.log(L.err.length ? `ERRORI: ${L.err.length}` : `tutto bene, ${ok} controlli`);
  process.exit(L.err.length ? 1 : 0);
})();
