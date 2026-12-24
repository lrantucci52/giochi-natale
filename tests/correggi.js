// Correggere la partita (js/tv/correggi.js): si apre solo tenendo premuto il nome del gioco, non c'è sui telefoni, si annulla.
const L = require('./lib');
const { NOMI, att } = L;
const OUT = process.env.FOTO || __dirname + '/out';
let male = 0;
const T = (n, ok, extra = '') => {
  if (!ok) male++;
  console.log(ok ? 'ok ' : 'NO ', n, ok ? '' : JSON.stringify(extra));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, x) => p.evaluate(f, x),
    tieni = async ms => {
      const q = await p.locator('#top h1').boundingBox();
      await p.mouse.move(q.x + 20, q.y + 12);
      await p.mouse.down();
      await att(ms);
      await p.mouse.up();
      await att(120);
    },
    corr = v => J(v => (ACT.corr(v), render({})), v),
    aperto = () => J(() => side === 'corr' && !$('#side').hidden);
  await J(n => n.forEach((x, i) => entra(x, i % 2 === 0)), NOMI.slice(0, 5));

  /* si apre solo apposta */
  await J(() => ((S.view = 'home'), render()));
  await tieni(1500);
  T('nella pagina dei giochi non si apre', !(await aperto()));
  await J(() => (ACT.play('oca'), render()));
  await tieni(1500);
  T('nella pagina prima del gioco non si apre', !(await aperto()));
  await J(() => (start('oca'), render()));
  await tieni(500);
  T('un tocco non basta', !(await aperto()));
  await p.screenshot({ path: OUT + '/corr_chiuso.png' });
  await tieni(1500);
  T('tenendo premuto si apre', await aperto());
  await p.screenshot({ path: OUT + '/corr_oca.png' });
  T('non resta nessuna traccia di «tieni»', await J(() => !$('#top').classList.contains('tieni')));

  /* oca */
  const id = await J(() => S.R.ped[1].id);
  await J(id => (Object.assign(ocaDi(S.R, id), { pos: 3, salta: 1 }), render({})), id);
  await p.locator(`[data-corr="pos|${id}"]`).fill('17');
  await p.locator(`[data-corr="pos|${id}"]`).press('Tab');
  await att(80);
  T('si scrive la casella', (await J(id => ocaDi(S.R, id).pos, id)) === 17);
  for (let k = 0; k < 3; k++) await p.locator(`[data-a=corr][data-v^="pos|${id}|"]`).last().click();
  T('si sposta con i tasti', (await J(id => ocaDi(S.R, id).pos, id)) === 20, await J(id => ocaDi(S.R, id).pos, id));
  await p.locator('[data-a=corrU]').click();
  T('annulla torna a prima di tutta la correzione', (await J(id => ocaDi(S.R, id).pos, id)) === 3);
  await corr(`pos|${id}|999`);
  T('mai sull’arrivo', await J(id => ocaDi(S.R, id).pos === S.R.n - 1, id));
  await corr(`pos|${id}|-5`);
  T('mai prima della partenza', (await J(id => ocaDi(S.R, id).pos, id)) === 0);
  await p.locator(`[data-a=corrA][data-v="pos|${id}"]`).click();
  await p.screenshot({ path: OUT + '/corr_oca2.png' });
  await p.locator('.sottoz [data-a=corr]', { hasText: 'Non è più fermo' }).click();
  T('chi salta il turno riparte', (await J(id => ocaDi(S.R, id).salta, id)) === 0);
  await p.locator('.sottoz [data-a=corr]', { hasText: 'Fai tirare adesso' }).click();
  T('si dà il turno', (await J(() => S.R.t)) === id);
  await p.locator('#side .btn', { hasText: 'Fatto' }).click();
  T('si chiude', !(await aperto()));
  const letta = await J(id => {
    const R = S.R;
    ocaDi(R, id).pos = 7;
    R.d = [3, 4];
    R.ris = 7;
    R.da = null;
    ocaArrivo(R);
    const x = ocaQui(R).n;
    ACT.side('corr');
    corrFa('pos', id, '12');
    ACT.side();
    render({});
    return [x, ocaQui(R).n, ocaDi(R, id).pos];
  }, id);
  T('la casella che si legge resta quella', letta[0] === letta[1] && letta[2] === 12, letta);
  await J(() => ((Oca.attesa = 1), ACT.side('corr'), render({})));
  const fermo = await J(id => (corrFa('pos', id, '1'), ocaDi(S.R, id).pos), id);
  T('mentre l’oca cammina non si tocca', fermo === 12, fermo);
  await J(() => ((Oca.attesa = 0), ACT.side(), render({})));
  T('niente traccia sui telefoni', await J(() => !JSON.stringify(Comando.schermata()).includes('corr')));

  /* tris */
  for (const tre of [0, 1]) {
    const r = await J(tre => {
      S.tris.tre = tre;
      start('tris');
      ACT.trisV();
      const R = S.R;
      for (const i of tre ? [0, 1, 4, 2, 5, 6, 7] : [0, 1, 4]) trisMossa(R, i);
      const prima = [R.c.join(), R.fila.join(), R.t].join('/');
      ACT.side('corr');
      ACT.corr(`campo|-|${R.storia.at(-1)}`);
      const una = [R.c.filter(x => x != null).length, R.t];
      ACT.corr(`campo|-|${R.storia.at(-1)}`);
      ACT.corrU();
      const dopo = [R.c.join(), R.fila.join(), R.t].join('/');
      ACT.corr(`vinti|0|1`);
      const v = R.pt[0];
      ACT.corrU();
      ACT.side();
      return { prima, dopo, una, v, z: R.pt[0], n: R.storia.length };
    }, tre);
    T(`tris${tre ? ' con tre segni' : ''}: si riprende la mossa e si annulla`, r.prima === r.dopo && r.v === 1 && r.z === 0, r);
  }

  /* punti dentro la partita */
  for (const g of ['tabu', 'sapientoni', 'trivia']) {
    const r = await J(g => {
      if (!S.teams.length) makeTeams(2);
      start(g);
      const R = S.R;
      if (g === 'sapientoni') (ACT.sapK?.(), ACT.sapV());
      if (g === 'trivia') here().forEach(p => segnaP(R, p.id, 2));
      ACT.side('corr');
      render({});
      const x = corrRighe(R)[0];
      corrFa(x.k, x.id, x.v + (x.passo || 1));
      const su = R.pt[x.id] - x.v;
      ACT.corrU();
      const giu = R.pt[x.id] === x.v;
      ACT.side();
      render({});
      return { su, giu, n: corrRighe(R).length };
    }, g);
    T(`${g}: punti corretti e annullati`, r.su === (g === 'sapientoni' ? 100 : 1) && r.giu && r.n > 1, r);
  }
  /* fiches: a mano aperta arrivano alla prossima, il pannello non mostra carte e una correzione vecchia non si annulla */
  for (const g of ['blackjack', 'poker']) {
    const r = await J(g => {
      start(g);
      if (S.R.s === 'set') ACT.tavV();
      const R = S.R,
        vai = f => {
          for (let k = 0; k < 400 && !f(); k++) G[g].end(R);
        },
        v = () => corrRighe(R).map(x => x.v);
      vai(() => R.p === 'tira');
      ACT.side('corr');
      render({});
      const x = corrRighe(R)[0],
        fi = R.fi[0];
      ACT.corr(`${x.k}|${x.id}|${x.v + 500}`);
      const dopo = [v()[0] - x.v, R.fi[0] - fi];
      ACT.corrU();
      const torna = v()[0] === x.v;
      ACT.corr(`${x.k}|${x.id}|${x.v + 500}`);
      render({});
      const html = $('#side').innerHTML,
        carte = Francese.NUM.some(n => html.includes(n + ' di'));
      ACT.side();
      const giro = R.giro;
      vai(() => R.giro > giro || R.s === 'fine');
      const arrivate = R.regalo === null;
      const ora = v().join();
      ACT.side('corr');
      ACT.corrU();
      const ferma = v().join() === ora;
      ACT.side();
      render({});
      return { dopo, torna, carte, arrivate, ferma };
    }, g);
    T(`${g}: fiches date a mano aperta`, r.dopo.join() === '500,0' && r.torna && !r.carte && r.arrivate && r.ferma, r);
  }
  // un gioco che non ha niente da correggere lo dice
  await J(() => (start('vero'), ACT.side('corr'), render({})));
  T('gli altri giochi rimandano alla classifica', /si correggono in Classifica/.test(await J(() => $('#side').innerText)));
  await J(() => (ACT.side(), render({})));
  T('la pagina si ricarica senza errori', await p.reload().then(() => J(() => S.R?.g === 'vero')));
  if (L.err?.length) T('nessun errore', false, L.err);
  console.log(male ? `ERRORI ${male}` : 'ERRORI 0');
  await b.close();
  process.exit(male ? 1 : 0);
})();
