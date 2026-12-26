// Il telefono di chi comanda passato a un altro: finché lo tiene lui niente Comandi né missione, poi tornano.
// E le pagine del telefono: una pagina nuova parte dall’alto, il testo a metà resta dopo una ricarica, il codice sbagliato si corregge.
const L = require('./lib');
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
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    A = await L.phone(b, cod, 'Ada', { bot: false, vp: { width: 320, height: 568 } });
  const vede = (f, ...a) =>
      A.waitForFunction(f, a, { timeout: 8000 }).then(
        () => true,
        () => false,
      ),
    tasto = async t => {
      if (!(await vede(([t]) => [...m.querySelectorAll('.btn')].some(b => b.textContent.includes(t)), t))) return false;
      await A.locator('#m .btn', { hasText: t }).first().click();
      return true;
    };
  await A.waitForSelector('#nome');
  await A.fill('#nome', 'Ada');
  await A.click('form .btn');
  await A.click('.edav .pri');
  await J(() => {
    S.sound = false;
    ['Bea', 'Ciro', 'Dora', 'Eva', 'Furio'].forEach(n => entra(n, false));
  });
  // com'è il telefono di Ada adesso, e se la TV accetta un suo comando («esci dal gioco»)
  const stato = () =>
      J(() => {
        const t = P('p1').tel,
          s = Tel.foto(t)[0],
          fa = Comando.fa;
        let passa = 0;
        Comando.fa = () => (passa = 1);
        Tel.fai(t, S.phones[t], { t: 'cmd', k: Comando.firma(), a: 'go', v: 'home' });
        Comando.fa = fa;
        return { cm: !!s.cm, passa: !!passa, v: s.v, t: s.t };
      }),
    suo = async n => {
      const x = await stato();
      T(`${n}: in mano ad Ada i Comandi ci sono`, x.cm && x.passa, JSON.stringify(x));
    },
    altrui = async n => {
      const x = await stato();
      T(`${n}: in mano a un altro i Comandi non ci sono e non valgono`, !x.cm && !x.passa, JSON.stringify(x));
    },
    apri = (g, f = () => {}) =>
      J(
        ([g, f]) => {
          ACT.go('home');
          start(g);
          if (S.R.s === 'prima') ACT.avvia();
          (0, eval)(f)();
          render();
        },
        [g, f.toString()],
      );
  // la missione segreta: anche quella torna solo con il telefono
  await J(() => {
    S.mis.on = 1;
    S.mis.cur = { id: 'p1', s: 'corso', n: 1, i: 0, cambi: 0, da: Date.now(), fine: Date.now() + 9e5 };
  });
  const missione = () => J(() => !!misTel('p1') && !!Tel.foto(P('p1').tel)[0].mis);
  // carte: il turno di chi non ha il telefono
  for (const g of ['briscola', 'uno', 'scopa']) {
    await apri(g);
    await att(200);
    await J(() => S.R.s === 'set' && document.querySelector('#app .btn.pri')?.click());
    await p.waitForFunction(() => S.R.s === 'gioco', null, { timeout: 9000 }).catch(() => {});
    // se tocca ad Ada si passa a chi viene dopo
    await J(() => {
      const R = S.R;
      if (R.po[R.t] === 'p1') R.t = (R.t + 1) % R.po.length;
      render();
    });
    if (!(await vede(() => /^Passa il telefono/.test(schermo.t || '')))) {
      note(
        'FALLITO',
        `${g}: il telefono non viene chiesto in prestito ${await J(() => JSON.stringify([S.R.s, S.R.p, S.R.t, S.R.po, S.R.pre, S.R.passa]))} ${await A.evaluate(() => schermo.v + schermo.t)}`,
      );
      continue;
    }
    await suo(g + ', prima di passarlo');
    if (g === 'briscola') T('già all’invito la missione di Ada non si apre più', !(await missione()));
    await A.evaluate(() => [...document.querySelectorAll('#mis.su .btn')].find(b => b.textContent === 'Nascondi')?.click());
    await tasto('Sono ');
    await vede(() => /^Le carte di/.test(schermo.s || ''));
    await altrui(g);
    if (g === 'briscola') T('la missione di Ada non la vede un altro', !(await missione()));
  }
  // tornato ad Ada, senza più niente da passare, la missione c’è di nuovo
  await J(() => (ACT.go('home'), render()));
  await att(300);
  T('la missione di Ada torna con il telefono', await missione());
  // Impostore: le parole di tutti, una alla volta, sullo stesso telefono
  await apri('impostore');
  await vede(() => schermo.v === 'segreto');
  await suo('impostore, la sua parola');
  await J(() => (visto(S.R, 'p1'), render()));
  T('impostore: poi lo passa', await tasto('Sono '));
  await vede(() => /questo è solo per te/.test(schermo.t || ''));
  await altrui('impostore');
  // Disegna: la parola la sceglie chi disegna
  await apri('disegna', () => {
    S.R.ps = ['p2'];
    S.R.s = 'scegli';
    S.R.pronto = 0;
  });
  if (await tasto('Sono Bea')) {
    await vede(() => schermo.v === 'scegli');
    await altrui('disegna');
  } else note('FALLITO', 'disegna: non lo chiede in prestito');
  // Taboo e Mimi: la parola in mano a chi parla, sul telefono di Ada
  for (const g of ['tabu', 'mimi', 'intesa']) {
    await apri(g);
    await J(g => {
      const R = S.R;
      if (R.s === 'set') document.querySelector('#app .btn.pri')?.click();
      P('p1').team = P('p2').team;
      for (let i = 0; i < 9 && R.s !== 0; i++) document.querySelector('#app .btn.pri')?.click();
      if (g === 'intesa') R.ps = ['p2', 'p3', 'p4'];
      else {
        R.team = P('p2').team;
        R.ps = ['p2'];
      }
      R.s = 0;
      render();
    }, g);
    const chi = await J(() => ({ su: G[S.R.g].porta(S.R), pre: S.R.pre }));
    T(`${g}: il telefono è quello di Ada`, chi.su?.presta === 'p1', JSON.stringify(chi));
    await suo(g + ', prima del turno');
    if (g === 'intesa') await J(() => (ACT.turno(), render()));
    else await J(() => ((S.R.s = 2), (S.R.end = Date.now() + 6e4)));
    await p.waitForFunction(() => S.R.s === 2, null, { timeout: 9000 });
    await altrui(g);
  }
  // Indovina chi?: il capitano senza telefono
  await apri('chi', () => {
    S.R.sel = ['p1', 'p2'];
    ACT.chiG();
  });
  await vede(() => !!m.querySelector('.faccia'));
  T('chi: la pagina parte dall’alto', await A.evaluate(() => scrollY === 0));
  await A.evaluate(() => scrollTo(0, 900));
  await J(() => (S.people[1].pts++, render()));
  await att(900);
  T('chi: la stessa pagina che si aggiorna resta dov’era', await A.evaluate(() => scrollY === 900));
  await A.evaluate(() => scrollTo(0, 0));
  const nome = await A.evaluate(() => m.querySelectorAll('.faccia b')[30].textContent);
  await A.fill('#cerca', nome.toUpperCase());
  T(
    'chi: scrivendo il nome resta la faccia giusta',
    await A.evaluate(
      n => [...m.querySelectorAll('.faccia')].filter(f => f.offsetParent).some(f => f.lastChild.textContent === n),
      nome,
    ),
  );
  T('chi: quello che si cerca non arriva alla TV', await J(n => !JSON.stringify(S).includes(n.toUpperCase()), nome));
  await A.locator('.faccia:visible').first().click();
  T('chi: poi lo passa', await tasto('Sono Bea'));
  await vede(() => !!m.querySelector('.faccia'));
  T('chi: chi lo prende riparte da tutte le facce', (await A.locator('.faccia:visible').count()) === 50);
  await altrui('chi');
  await A.locator('.faccia').first().click();
  await tasto('Fatto');
  await vede(() => !!m.querySelector('.faccione'));
  await suo('chi, quando torna');
  // da in fondo a una pagina lunga si arriva in cima a quella nuova
  await J(() => (ACT.go('home'), render()));
  await vede(() => !!m.querySelector('.giochi .k'));
  await A.evaluate(() => scrollTo(0, 9999));
  T('la pagina dei giochi scorre', await A.evaluate(() => scrollY > 100));
  await A.locator('.giochi .k').last().click();
  await p.waitForFunction(() => S.view === 'game');
  await vede(() => schermo.g);
  await att(300);
  T('il gioco nuovo si apre dall’alto', await A.evaluate(() => scrollY === 0));
  // il testo a metà resta dopo una ricarica, ma solo per quella domanda
  await apri('completa', () => ACT.voti());
  await A.waitForSelector('#txt');
  await A.locator('#txt').pressSequentially('Mezza risposta');
  await A.reload();
  await A.waitForSelector('#txt');
  T('dopo una ricarica il testo a metà c’è ancora', (await A.inputValue('#txt')) === 'Mezza risposta');
  await apri('completa', () => ACT.voti());
  await vede(() => !document.querySelector('#txt')?.value);
  await A.reload();
  await A.waitForSelector('#txt');
  T('con un’altra domanda no', (await A.inputValue('#txt')) === '');
  // codice sbagliato: si corregge senza inquadrare di nuovo
  const K = await L.phone(b, 'ZZZZ9999', 'x', { bot: false, vp: { width: 320, height: 568 } });
  await K.waitForSelector('text=Non trovo la TV', { timeout: 40000 }).catch(() =>
    note('FALLITO', 'nessun avviso per il codice sbagliato'),
  );
  await K.screenshot({ path: __dirname + '/out/codice_sbagliato.png' });
  await K.locator('.btn', { hasText: 'Cambia codice' }).click();
  await K.fill('#cod', `${cod.slice(0, 4).toLowerCase()} ${cod.slice(4)}`);
  await K.click('form .btn');
  T(
    'con il codice giusto si entra',
    await K.waitForFunction(() => typeof schermo === 'object' && visto && !!schermo.libere?.length, null, {
      timeout: 30000,
    }).then(
      () => true,
      () => false,
    ),
  );
  console.log(`OK ${ok} ERRORI ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log(e);
  process.exit(1);
});
