// Chi comanda dal telefono: è il primo che entra, uno solo, si cambia; i pulsanti sono quelli della TV e due tocchi insieme non fanno danni.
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
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a) => p.waitForFunction(f, a, { timeout: 9000 }),
    cod = await J(() => S.net.codice),
    F = [];
  for (const n of NOMI.slice(0, 4)) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: F.length === 1,
      vp: F.length === 1 ? { width: 320, height: 568 } : undefined,
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  const [A, B] = F,
    id = await J(() => S.people.map(x => x.id)),
    legge = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').textContent.includes(t), t, { timeout: 8000 })
        .then(() => true)
        .catch(() => false),
    tocca = (f, t) => f.locator('.cm .k', { hasText: t }).first().click();
  await A.waitForSelector('.cm');
  T('comanda il primo che entra', await J(i => S.guide.join() === i, id[0]));
  T('gli altri non hanno i pulsanti', (await B.locator('.cm').count()) === 0);
  await A.screenshot({ path: OUT + 'cmd_entra.png' });
  await tocca(A, 'andiamo ai giochi');
  await fino(() => S.view === 'home');
  await A.waitForSelector('.giochi .k');
  await A.screenshot({ path: OUT + 'cmd_giochi.png', fullPage: true });
  T(
    'dal telefono si va ai giochi, con i nomi e la spiegazione',
    await A.evaluate(() => document.querySelectorAll('.giochi .k small').length === 7),
  );
  await tocca(A, 'Sfide');
  await A.locator('.giochi .k', { hasText: 'Lo faresti per soldi' }).click();
  await fino(() => S.R?.g === 'soldi' && S.R.s === 'prima');
  T('apre un gioco', true);
  await A.waitForFunction(() => /Avvia/.test(document.querySelector('.kp')?.textContent));
  await A.screenshot({ path: OUT + 'cmd_prima.png', fullPage: true });
  await tocca(A, 'Per svago');
  await fino(() => !inGara('soldi'));
  T(
    'cambia le scelte del gioco',
    await A.waitForFunction(() =>
      [...document.querySelectorAll('.k[aria-pressed=true]')].some(x => x.textContent === 'Per svago'),
    ),
  );
  // un comando vecchio non vale più
  const k = await J(() => Comando.firma());
  await tocca(A, 'Avvia partita');
  await fino(() => S.R.s === 0);
  const i0 = await J(() => S.R.id);
  await J(([id, k]) => Comando.fa(id, { k, a: 'avvia', v: '' }), [id[0], k]);
  T('due tocchi sullo stesso pulsante: vale il primo', await J(i => S.R.id === i, i0));
  await J(([id]) => Comando.fa(id, { k: Comando.firma(), a: 'voti', v: '' }), [id[1]]);
  T('un altro telefono non comanda', await J(() => S.R.s === 0));
  await tocca(A, 'Si vota');
  await fino(() => !!S.R.b);
  // mentre vota, i comandi stanno dietro un pulsante
  await A.waitForSelector('.o button');
  T('quando deve votare vede il voto', (await A.locator('.cm').count()) === 0);
  await A.click('.apricm');
  await A.waitForFunction(() => /Chiudi il voto/.test(document.querySelector('.cm')?.textContent));
  await A.screenshot({ path: OUT + 'cmd_voto.png' });
  await A.click('.apricm');
  await A.locator('.o button').first().click();
  await fino(i => S.R.b?.v[i] != null, id[0]);
  T('e poi vota come gli altri', true);
  // comandano in due: vale il primo tocco
  await A.click('.apricm');
  await tocca(A, 'o-admin');
  await A.locator('.k', { hasText: NOMI[1] }).click();
  await fino(([a, b]) => S.guide.join() === [a, b].join(), id);
  await A.waitForSelector('.kc[aria-pressed=true]');
  T('l’admin aggiunge un co-admin', true);
  T('durante la partita comanda solo l’admin', (await B.locator('.apricm,.cm').count()) === 0);
  T(
    'e un comando del co-admin non vale',
    await J(b => {
      const k = Comando.firma();
      Comando.fa(b, { k, a: 'chiudiV', v: '' });
      Comando.fa(b, { k, a: 'go', v: 'home' });
      return S.view === 'game' && Comando.firma() === k;
    }, id[1]),
  );
  T(
    'se l’admin salta il gioco, tocca al co-admin finché non torna',
    await J(([a, b]) => {
      P(a).off = true;
      const x = Comando.admin() === b && Comando.puo(b);
      P(a).off = false;
      return x && Comando.admin() === a && !Comando.puo(b);
    }, id),
  );
  await A.screenshot({ path: OUT + 'cmd_chi.png' });
  const doppio = await J(([a, b]) => {
    const g = S.R.g,
      k = Comando.firma();
    ACT.go('home');
    apri(g);
    render();
    const k1 = Comando.firma(),
      x = Comando.schermata()
        .v.flatMap(y => y.L)
        .find(y => y[1] === 'gara' || (y[0] === 's' && !y[4]));
    Comando.fa(a, { k: k1, a: x[1], v: x[2] });
    const dopo = JSON.stringify([S.svago, S.tono, S.diff]);
    Comando.fa(b, {
      k: k1,
      a: x[1],
      v: Comando.schermata()
        .v.flatMap(y => y.L)
        .find(y => y[1] === x[1] && y[2] !== x[2])[2],
    });
    const uguale = dopo === JSON.stringify([S.svago, S.tono, S.diff]);
    Comando.ultimo = null;
    Comando.fa(a, { k: Comando.firma(), a: 'avvia', v: '' });
    const r = S.R.id;
    Comando.fa(b, { k: k1, a: 'avvia', v: '' });
    return uguale && S.R.id === r && S.R.s !== 'prima' && k !== k1;
  }, id);
  T('se toccano insieme vale il primo', doppio);
  const punti = await J(([a]) => {
    ACT.go('score');
    ACT.ritocca();
    render();
    const v = Comando.schermata().v.flatMap(g => g.L.map(x => x[1])),
      prima = P(a).pts;
    for (const [x, y] of [
      ['pt', a + '|1'],
      ['ritocca', ''],
      ['undo', '0'],
    ])
      Comando.fa(a, { k: Comando.firma(), a: x, v: y });
    return [v.join(), P(a).pts === prima && !!ritocco && !!document.querySelector('#app [data-a=pt]')];
  }, id);
  T('i punti si correggono solo dal computer', punti[1] && !/\bpt\b|ritocca|undo/.test(punti[0]), punti[0]);
  await p.locator('[data-a=pt]').nth(1).click();
  await p.locator('[data-a=pt]').nth(1).click();
  await p.screenshot({ path: OUT + 'cmd_punti.png' });
  const primo = await J(() => ritocco[0]);
  T('due tocchi, una correzione sola', await J(i => S.log.at(-1).d[i] === 2 && S.log.filter(l => l.mano).length === 1, primo));
  await p.locator(`[data-pts=${primo}]`).fill('7');
  await p.locator(`[data-pts=${primo}]`).press('Enter');
  T('si scrive anche il numero giusto', await J(i => P(i).pts === 7, primo));
  await J(() => {
    ACT.undo(S.log.length - 1);
    ACT.ritocca();
    start('soldi');
    render();
  });
  T('e si annulla', await J(i => P(i).pts === 0 && !S.log.some(l => l.mano), primo));
  await A.waitForSelector('.apricm');
  if (!(await A.locator('.cm').count())) await A.click('.apricm');
  await J(() => (ACT.voti(), render()));
  await A.waitForFunction(() => schermo.v !== 'attesa');
  if (!(await A.locator('.cm').count())) await A.click('.apricm');
  if (!(await A.locator('.kpassa[aria-expanded=true]').count())) await tocca(A, 'o-admin');
  await tocca(A, 'Non voglio più');
  await fino(i => S.guide.join() === i, id[1]);
  await A.waitForFunction(() => !document.querySelector('.cm,.apricm'));
  T('i comandi si lasciano', true);
  T(
    'e chi li lascia può rispondere subito',
    (await A.locator('#m .o button, #m .quiz button').count()) > 1,
    await A.innerText('#m'),
  );
  await B.waitForSelector('.cm,.apricm');
  if (!(await B.locator('.cm').count())) await B.click('.apricm');
  await tocca(B, 'Esci dal gioco');
  await att(300);
  T('per uscire servono due tocchi', await J(() => S.view === 'game'));
  await B.screenshot({ path: OUT + 'cmd_esci.png' });
  await tocca(B, 'Tocca ancora');
  await fino(() => S.view === 'home');
  await att(500); // la pagina di prima ha anche lei «Persone»: si aspetta quella nuova
  // persone e impostazioni dal telefono: una persona alla volta, un nome nuovo, niente cancellazioni
  await tocca(B, 'Persone');
  await tocca(B, await J(i => name(i), id[2]));
  await tocca(B, 'Metti in pausa');
  T('dal telefono si mette in pausa una persona', await fino(i => P(i).off, id[2]));
  await B.screenshot({ path: OUT + 'cmd_persona.png' });
  await tocca(B, 'Rientra');
  await fino(i => !P(i).off, id[2]);
  await tocca(B, 'Torna alle persone');
  await B.fill('#cmc', 'Zia Pina');
  await B.screenshot({ path: OUT + 'cmd_persone_tel.png' });
  await B.press('#cmc', 'Enter');
  T('e si aggiunge chi non ha il telefono', await fino(() => S.people.some(x => x.name === 'Zia Pina')));
  await tocca(B, 'Chiudi');
  await fino(() => !side);
  await tocca(B, 'Impostazioni');
  await B.waitForFunction(() => /Serata soft/.test(document.querySelector('.cm')?.textContent));
  await B.screenshot({ path: OUT + 'cmd_impo.png' });
  T(
    'le impostazioni, senza punti e salvataggio',
    await B.evaluate(() => !/Azzera|Ricomincia|salvataggio/.test(document.querySelector('.cm').textContent)),
  );
  await tocca(B, 'Chiudi');
  await fino(() => !side);
  // la cifra di chi gioca a voce la scrive chi comanda
  await J(() => {
    start('numero');
    render();
  });
  await B.waitForSelector('.cm,.apricm');
  if (!(await B.locator('.cm').count())) await B.click('.apricm');
  await tocca(B, 'Tutti rispondono');
  await B.waitForSelector('#num,.cm .kc');
  if (!(await B.locator('.cm').count())) await B.click('.apricm');
  await tocca(B, 'Zia Pina');
  await B.fill('#cmc', '42');
  await B.screenshot({ path: OUT + 'cmd_voce.png' });
  await B.press('#cmc', 'Enter');
  T('dal telefono si segna il numero di chi gioca a voce', await fino(() => Object.values(S.R.b?.v || {}).includes(42)));
  await J(() => {
    ACT.go('home');
    S.people = S.people.filter(x => x.name !== 'Zia Pina');
    render();
  });
  await B.evaluate(() => ((modifica = false), disegna()));
  // dal computer
  await J(() => {
    ACT.side();
    render();
  });
  await B.waitForFunction(() => /Persone/.test(document.querySelector('.cm .s')?.textContent));
  T('se sul computer sono aperte le Persone lo dice', true);
  await p.click('[data-a=guidaC]');
  await p.screenshot({ path: OUT + 'cmd_persone.png' });
  await p.click(`[data-a=guida][data-v=${id[2]}]`);
  await F[2].waitForSelector('.cm');
  await B.waitForFunction(() => !document.querySelector('.cm'));
  T('dal computer si sceglie un altro', true);
  await p.click(`[data-a=coadmin][data-v=${id[1]}]`);
  await B.waitForSelector('.cm');
  T('e si aggiungono i co-admin', (await J(() => S.guide.length === 2)) && (await legge(B, 'Sei co-admin')));
  await p.screenshot({ path: OUT + 'cmd_persone.png' });
  // le scelte prima della partita: due aperte, le altre in una riga con quello che va già bene
  await J(() => {
    ACT.side();
    apri('trivia');
    S.R.altre = 1;
    render();
  });
  await B.locator('.cmr', { hasText: 'Categorie' }).waitFor();
  T('scelte in righe da aprire', (await B.locator('.cmr b').first().textContent()).length > 1);
  await B.locator('.cmr', { hasText: 'Tempo per rispondere' }).click();
  await tocca(B, '15 s');
  await fino(() => S.tri.t === 15);
  T('una riga si apre e si sceglie', (await B.locator('.cmr', { hasText: 'Tempo per rispondere' }).count()) === 0);
  await J(() => {
    ACT.go('home');
    ACT.side();
    Comando.aperto = 1;
    render();
  });
  await p.click('[data-a=guida][data-v=nessuno]');
  await F[2].waitForFunction(() => !document.querySelector('.cm'));
  T('oppure solo il computer', await J(() => S.soloPc && !S.guide.length));
  await J(i => {
    ACT.guida(i);
    ACT.off(i);
    ACT.side();
    render();
  }, id[2]);
  T('se va in pausa passa a chi c’è', await J(i => Comando.admin() === i, id[0]));
  // una partita intera solo dal telefono
  await J(() => {
    apri('nomi');
    S.nom.g = 3;
    render();
  });
  for (const t of ['Avanti', 'Mescola', 'Si parte']) {
    await A.locator('.k', { hasText: t }).first().waitFor();
    await tocca(A, t);
  }
  await fino(() => S.R.s === 'scrive');
  await A.waitForSelector('#nm0');
  T('se c’è da scrivere la pagina giusta arriva da sola', true);
  await A.click('.apricm');
  await tocca(A, 'Qualcuno ha finito');
  await tocca(A, 'Basta così');
  await fino(() => S.R.s === 'ris');
  T('partita guidata dal telefono', true);
  await A.waitForFunction(() => document.querySelector('.kp')?.textContent === 'Avanti');
  // chi comanda resta con il telefono spento: un altro lo sostituisce, e quando torna finisce lì
  await J(i => ((S.guide = [i]), (S.supplente = ''), render()), id[0]);
  await A.evaluate(() => rete.chiudi());
  await J(t => (Tel.live[t].last = Tel.da = Date.now() - 45000), await J(i => S.people.find(x => x.id === i).tel, id[0]));
  T('admin spento: comanda un altro', await fino(i => S.guide.length === 2 && Comando.admin() !== i, id[0]));
  await A.reload();
  T('quando torna ridà il posto', await fino(i => S.guide.length === 1 && Comando.admin() === i && !S.supplente, id[0]));
  console.log(`comando: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
