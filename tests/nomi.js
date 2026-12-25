// Nomi, cose e città: categorie pronte e inventate, i due modi del tempo, parole salvate mentre si scrive, voti, punti, chi è senza telefono.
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
    p = await L.tv(b, { calm: 1, clock: false, vp: { width: 1366, height: 768 } }),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a) => p.waitForFunction(f, a, { timeout: 12000 }),
    cod = await J(() => S.net.codice),
    F = [],
    foto = n => p.screenshot({ path: `${OUT}nomi_${n}.png` }),
    // i campi di un telefono, uno alla volta come farebbe una persona
    scrivi = async (f, w) => {
      for (let i = 0; i < w.length; i++) if (w[i] != null) await f.fill('#nm' + i, w[i]);
    };
  for (const n of NOMI.slice(0, 4)) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: F.length === 2,
      vp: F.length % 2 ? { width: 320, height: 568 } : undefined,
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  await fino(() => S.people.length === 4);
  const id = await J(() => S.people.map(x => x.id));
  await J(() => {
    apri('nomi');
    render();
  });
  await foto('prima');
  T('il tempo si sceglie: quando il primo finisce', await J(() => !!document.querySelector('[data-a=nomP]')));
  await p.click('[data-a=nomM][data-v=subito]');
  T('oppure dall’inizio', await J(() => !!document.querySelector('[data-a=nomD]') && !document.querySelector('[data-a=nomP]')));
  await p.click('[data-a=nomM][data-v="1"]');
  await p.click('[data-a=avvia]');
  T('sei categorie già scelte', await J(() => document.querySelectorAll('.scelte1 li').length === 6));
  // categorie: togliere, aggiungere, inventare dalla TV e dal telefono
  await p.click('[data-a=altreS]');
  await p.click('.scelte1 [data-v="Motivo per lasciare qualcuno"]');
  await p.click('[data-a=nomB][data-v=m]');
  await p.fill('#nomI', '  cose   di <b>nonna</b> ');
  await p.press('#nomI', 'Enter');
  T(
    'categoria inventata dalla TV',
    await J(() => S.nom.c.at(-1) === 'Cose di <b>nonna</b>' && !document.querySelector('.scelte1 b')),
  );
  await F[0].waitForSelector('#idea');
  await F[0].screenshot({ path: OUT + 'nomi_t_idea.png' });
  await F[0].fill('#idea', 'Soprannome di Luca');
  await F[0].click('form .btn');
  await fino(() => S.nom.c.includes('Soprannome di Luca'));
  await F[0].waitForFunction(
    () => /in gioco/.test(document.querySelector('.f')?.textContent) && !document.querySelector('#idea').value,
  );
  T('categoria inventata dal telefono, campo pronto per un’altra', true);
  await F[1].fill('#idea', 'soprannome di LUCA');
  await F[1].click('form .btn');
  await F[1].waitForFunction(() => /c’è già/.test(document.querySelector('.f')?.textContent));
  T('due volte la stessa no', await J(() => S.nom.mie.length === 2));
  await foto('categorie');
  await p.click('[data-a=nomY][data-v^="Cose di"]');
  T('si elimina', await J(() => S.nom.mie.length === 1 && S.nom.c.length === 6));
  await J(() => {
    S.nom.l = 'facili';
    S.nom.uscite = [...LETTERE].filter(x => x !== 'B');
  });
  await p.click('[data-a=nomV]');
  T(
    'la lettera non si sa ancora',
    await J(
      () => S.R.s === 'lettera' && !S.R.let && Object.keys(S.phones).every(t => !JSON.stringify(Tel.schermo(t)).includes('"l"')),
    ),
  );
  await fino(() => S.R.s === 'scrive');
  T('esce la B, senza tempo finché non finisce uno', await J(() => S.R.let === 'B' && !S.R.end));
  for (const f of F) await f.waitForSelector('#nm0');
  // il fuoco e il testo restano mentre arrivano le novità
  await F[1].focus('#nm0');
  await F[1].keyboard.type('Bru', { delay: 40 });
  await F[0].fill('#nm0', 'bruno');
  await att(1500);
  await F[1].keyboard.type('no', { delay: 40 });
  T(
    'mentre si scrive il campo non si perde',
    await F[1].evaluate(() => document.activeElement.id === 'nm0' && document.activeElement.value === 'Bruno'),
  );
  T('le parole arrivano alla TV mentre si scrivono', await J(i => S.R.w[i]?.w[0] === 'bruno', id[0]));
  T('la TV non mostra le parole', await J(() => !/bruno/i.test(app.innerText)));
  T(
    'gli altri telefoni nemmeno',
    !(await J(
      i =>
        JSON.stringify(Tel.schermo(P(i).tel))
          .toLowerCase()
          .includes('bruno'),
      id[2],
    )),
  );
  await F[0].fill('#nm1', 'tavolo');
  T(
    'avvisa se la lettera è sbagliata',
    await F[0].evaluate(() => document.querySelector('.nmr.no small').textContent === 'Deve cominciare per B'),
  );
  await scrivi(F[0], [null, 'Il bidone', 'Bari', 'Balena', 'Brad Pitt', 'Bello']);
  T(
    'completo: può dire Stop',
    await F[0].evaluate(() => {
      const g = document.querySelector('.btn.pri');
      return !g.disabled && /Stop/.test(g.textContent);
    }),
  );
  await F[0].screenshot({ path: OUT + 'nomi_t_scrive.png' });
  await F[2].fill('#nm4', 'Checco Baggio');
  T('per i famosi vale il cognome', await F[2].evaluate(() => !document.querySelector('.nmr.no')));
  await F[0].click('.btn.pri');
  await fino(() => S.R.end > 0);
  T('il primo che finisce fa partire i 20 secondi', await J(() => S.R.stop && left() <= 20 && left() > 15));
  await F[1].waitForFunction(
    () => /ha finito/.test(document.querySelector('#nmS').textContent) && +document.querySelector('#nmT').textContent > 10,
  );
  T('chi sta scrivendo lo vede senza perdere il campo', await F[1].evaluate(() => document.activeElement.id === 'nm0'));
  await foto('scrive');
  await F[1].screenshot({ path: OUT + 'nomi_t_stop.png' });
  // pausa e pannello: il tempo non corre
  await p.click('[data-a=pausa]');
  const r = await J(() => left());
  await att(1600);
  T('in pausa il tempo sta fermo', (await J(() => left())) === r);
  await F[1].waitForFunction(() => document.querySelector('#nmT').textContent === 'In pausa');
  await p.click('#inpausa [data-a=pausa]');
  await scrivi(F[1], [null, 'bidone', 'bari', 'bue', 'Beyoncé', 'balla']);
  await scrivi(F[2], ['Bea', 'Borsa', 'Bergamo', 'Bestia']);
  await scrivi(F[3], ['Marco']);
  // il tempo finisce mentre uno sta ancora scrivendo: l'ultima versione arriva lo stesso
  await F[3].focus('#nm2');
  await F[3].keyboard.type('Bol');
  await J(() => clock(0.6));
  await F[3].keyboard.type('ogna');
  await fino(() => S.R.s === 'vota');
  T('l’ultima parola non si perde', await J(i => S.R.w[i].w[2] === 'Bologna', id[3]), JSON.stringify(await J(() => S.R.w)));
  const g = (c, w) => J(([c, w]) => S.R.gr[c].findIndex(x => x.w === w), [c, w]);
  T(
    'stessa parola con maiuscole o articolo: 5 punti a testa',
    await J(() => {
      const x = S.R.gr[1].find(x => /bidone/i.test(x.w));
      return x.ids.length === 2 && nomPt(S.R, 1, S.R.gr[1].indexOf(x)) === 5;
    }),
  );
  T('parola solo sua: 10', await J(g => nomPt(S.R, 0, g) === 10, await g(0, 'Bea')));
  T('lettera sbagliata: zero', await J(g => S.R.gr[0][g].ko && nomPt(S.R, 0, g) === 0, await g(0, 'Marco')));
  await F[0].waitForSelector('.nmno button');
  T(
    'non si vota la propria',
    await F[0].evaluate(() => ![...document.querySelectorAll('.nmno button')].some(x => /Bruno|Marco/.test(x.textContent))),
  );
  await foto('vota');
  await F[1].screenshot({ path: OUT + 'nomi_t_vota.png' });
  // avanti fino agli animali senza bocciare: tutti d'accordo, si va avanti da soli
  for (let c = 0; c < 3; c++) {
    for (const f of F) {
      await f.waitForFunction(t => document.querySelector('h1')?.textContent === t, await J(() => S.R.cat[S.R.giri[S.R.c]]));
      const x = f.locator('.btn.pri');
      if (await x.count()) await x.click();
    }
    await fino(c => S.R.c === c + 1, c);
  }
  T('votato tutti, si va avanti da soli', true);
  const bestia = await g(3, 'Bestia');
  for (const [i, f] of [F[0], F[1], F[3]].entries()) {
    await f.waitForFunction(() => document.querySelector('h1')?.textContent === 'Animale');
    await f.locator('.nmno button', { hasText: 'Bestia' }).click();
    await fino(([g, n]) => nomNo(S.R, 3, g) === n, [bestia, i + 1]);
    T(`${i + 1} no su 4: ${i < 2 ? 'vale ancora' : 'bocciata'}`, (await J(g => nomPt(S.R, 3, g), bestia)) === (i < 2 ? 10 : 0));
  }
  await foto('bocciata');
  await p.click('[data-a=nomN]');
  await p.click('[data-a=altroA]');
  await p.click('[data-a=nomI]');
  T('si torna indietro senza perdere i voti', await J(g => S.R.c === 3 && nomPt(S.R, 3, g) === 0, bestia));
  await p.click(`[data-a=nomT][data-v="${bestia}"]`);
  T('dalla TV si può sempre correggere', (await J(g => nomPt(S.R, 3, g), bestia)) === 10);
  while (await J(() => S.R.s === 'vota')) await p.click('[data-a=nomN]');
  T(
    'punti giusti',
    await J(i => S.R.pt[i[0]] === 5 + 5 + 5 + 10 + 10 + 10 && S.R.pt[i[2]] === 10 * 5, id),
    JSON.stringify(await J(() => S.R.pt)),
  );
  await foto('ris');
  await F[0].waitForFunction(() => /\+45 punti/.test(document.querySelector('h1').textContent));
  await F[0].screenshot({ path: OUT + 'nomi_t_ris.png' });
  // secondo giro: tempo dall'inizio, uno senza telefono, uno va via
  // le lettere: italiane di partenza, H e straniere solo se si vuole
  T(
    'lettere italiane: mai H, J, K, W, X, Y; ci sono Q, U e Z',
    await J(() => {
      const esce = l => {
        Object.assign(S.nom, { l, uscite: [] });
        return [...Array(26)].map(nomPesca);
      };
      const it = esce('it'),
        facili = esce('facili'),
        tutte = esce('tutte');
      Object.assign(S.nom, { l: 'facili', uscite: [] });
      return (
        fresh().nom.l === 'it' &&
        new Set(it).size === 20 &&
        !it.some(x => 'HJKWXY'.includes(x)) &&
        !facili.some(x => 'HJKWXYQUZ'.includes(x)) &&
        new Set(tutte).size === 26
      );
    }),
  );
  // il tempo dopo due che finiscono, e la consegna con le caselle vuote
  T(
    'dopo 2: il primo non mette fretta, il secondo sì; metà che consegna basta',
    await J(id => {
      const R = { ...S.R, s: 'scrive', stop: '', w: {}, let: 'B', cat: ['Cosa', 'Città', 'Animale'] },
        c = (i, w) => {
          R.w[i] = { w, f: 1 };
          nomConsegna(R, i);
          return R.stop;
        },
        tutto = ['Borsa', 'Bari', 'Bue'];
      S.nom.n = 2;
      const a = c(id[0], tutto) === '' && c(id[1], tutto) === id[1];
      Object.assign(R, { stop: '', w: {} });
      const b = c(id[0], ['Borsa', '', '']) === '' && c(id[1], ['Borsa', '', '']) === id[1];
      S.nom.n = 1;
      Object.assign(R, { stop: '', w: {} });
      const d = c(id[0], ['Borsa', '', '']) === '' && c(id[1], tutto) === id[1];
      stop();
      return a && b && d;
    }, id),
  );
  await J(() => {
    entra('Zia Pina', false);
    S.nom.m = 'subito';
    S.nom.t = 60;
    S.nom.uscite = [...LETTERE].filter(x => x !== 'C');
    S.nom.g = 2;
    render();
  });
  await p.click('[data-a=nomA]');
  await fino(() => S.R.s === 'scrive');
  T('dall’inizio: il tempo parte con la lettera', await J(() => S.R.end > 0 && left() > 55));
  for (const f of F)
    await f.waitForFunction(
      () => document.querySelector('.nmtop b')?.textContent === 'C' && document.querySelector('#nm0')?.value === '',
    );
  await scrivi(F[0], ['Carlo', 'Casa', 'Como', 'Cane', 'Cher', 'Ciccio']);
  await F[0].click('.btn.pri');
  await fino(i => S.R.w[i]?.f, id[0]);
  T('chi finisce non accorcia il tempo agli altri', await J(() => left() > 40));
  await scrivi(F[1], ['Carla']);
  T(
    'con le caselle vuote si consegna lo stesso',
    /Consegna così, ne mancano 5/.test(await F[1].locator('main .btn').last().textContent()),
  );
  await F[1].locator('main .btn').last().click();
  await fino(i => S.R.w[i]?.f, id[1]);
  await F[1].locator('#nm0').blur();
  await F[1].reload();
  await F[1].waitForSelector('#nm0');
  T('telefono ricaricato: ritrova le sue parole', (await F[1].inputValue('#nm0')) === 'Carla');
  await J(() => {
    ACT.side();
    render();
  });
  T('con il pannello aperto il tempo è fermo', await J(() => !S.R.end));
  await J(i => {
    ACT.off(i);
    ACT.side();
    render();
  }, id[2]);
  await p.click('[data-a=nomS]');
  await fino(() => S.R.s === 'vota');
  await p.waitForSelector('.carta2');
  T('chi è senza telefono ha la sua casella, e il tempo non corre', await J(() => !S.R.end));
  const zia = await J(() => S.people.at(-1).id);
  await p.click(`[data-a=nomT][data-v="${zia}"]`);
  await foto('carta');
  while (await J(() => S.R.s === 'vota')) await p.click('[data-a=nomN]');
  T('dieci punti a chi legge dal foglio', await J(i => S.R.pt[i] === 10, zia));
  T('chi è in pausa tiene i suoi', await J(i => S.R.pt[i] === 50, id[2]));
  await p.click('[data-a=nomA]');
  T('fine: 3, 2 e 1 punto', await J(i => S.R.s === 'fine' && P(i).pts === 3, id[0]));
  await foto('fine');
  // Soft: spariscono le categorie da grandi, scelte o in gioco
  await J(() => {
    S.nom.c = ['Cosa', 'Città', 'Parolaccia', 'Posto dove fare sesso'];
    S.nom.uscite = [];
    start('nomi');
    ACT.nomV();
    ACT.sera('s');
    render();
  });
  T(
    'serata Soft: niente categorie da grandi',
    await J(() => S.R.cat.length >= 3 && !S.R.cat.concat(S.nom.c).some(t => TESTI.nomi.find(x => x.t === t)?.l)),
  );
  await J(() => {
    start('nomi');
    render();
  });
  T('e nemmeno da scegliere', await J(() => !document.querySelector('[data-a=nomB][data-v=h]')));
  // prova con le persone d'esempio
  await J(() => {
    S.people = [];
    S.sera = 'n';
    S.nom.c = fresh().nom.c;
    S.nom.m = 'primo';
    S.nom.uscite = [];
    apri('nomi');
    start('nomi');
    ACT.nomV();
    render();
  });
  await p.waitForFunction(() => S.R.s === 'vota', null, { timeout: 90000 });
  T('partita di prova: scrivono e votano da soli', await J(() => S.R.gr.flat().length > 10));
  await foto('esempio');
  await fino(() => S.R.c > 0);
  console.log(`nomi: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
