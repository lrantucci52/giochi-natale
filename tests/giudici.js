// Categorie delle frasi e «Chi dà l’ok», scelti prima della partita: il giudice è quello giusto e ha i tasti solo lui.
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
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, a, ms = 6000) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    };

  /* le categorie, senza telefoni */
  const kat = await J(() => {
    for (const n of ['Uno', 'Due', 'Tre', 'Quattro']) entra(n, false);
    const r = {};
    for (const g of ['cinque', 'canta', 'impostore']) {
      const nomi = G[g].categorie.nomi,
        giro = n => {
          S.used[g] = [];
          return Array.from({ length: n }, () => deal(g));
        };
      S.kat = {};
      const tutto = new Set(giro(TESTI[g].length).map(i => TESTI[g][i].k)).size;
      const una = nomi.map((_, k) => {
        S.kat[g] = [k];
        const n = TESTI[g].filter(x => x.k === k).length,
          L = giro(n);
        return [L.every(i => TESTI[g][i].k === k), new Set(L).size === n];
      });
      S.kat[g] = [0, 1];
      const due = new Set(giro(50).map(i => TESTI[g][i].k)).size;
      r[g] = [TESTI[g].every(x => nomi[x.k]), tutto === nomi.length, una.every(x => x[0]), una.every(x => x[1]), due === 2];
    }
    S.sera = 's';
    S.kat = { cinque: [3] };
    r.soft = [katOk('cinque').some(x => x[0] === 3), TESTI.cinque[deal('cinque')].l];
    S.sera = '';
    S.kat = {};
    S.used = {};
    return r;
  });
  for (const g of ['cinque', 'canta', 'impostore'])
    T(
      `${g}: ogni testo ha la sua categoria, e se ne scelgo una esce solo quella, senza ripetere fino alla fine`,
      kat[g].every(Boolean),
      kat[g],
    );
  T('serata soft: «Sesso» non si vede e non esce, neanche se era scelta', !kat.soft[0] && kat.soft[1] === 's', kat.soft);
  await J(() => {
    apri('cinque');
    render();
  });
  await p.locator('[data-a=kat]', { hasText: 'Amore ed ex' }).click();
  await p.locator('[data-a=kat]', { hasText: 'Assurde' }).click();
  T('due categorie toccate, due scelte', (await J(() => S.kat.cinque.join())) === '2,7');
  await p.screenshot({ path: OUT + 'kat_tv.png' });
  await p.locator('[data-a=kat]', { hasText: 'Un po’ di tutto' }).click();
  T('«Un po’ di tutto» le toglie', (await J(() => S.kat.cinque.length)) === 0);
  await J(() => {
    ACT.go('home');
    S.people = [];
    render();
  });

  /* chi dà l'ok, con cinque telefoni */
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Dino', 'Elsa'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  const id = await J(() => S.people.map(x => x.id)),
    di = i => F[id.indexOf(i)],
    legge = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').textContent.includes(t), t, { timeout: 8000 })
        .then(
          () => true,
          () => false,
        ),
    tocca = (f, t) => f.locator('#m button', { hasText: t }).first().click({ timeout: 5000 }),
    parte = modo =>
      J(m => {
        S.ok.cinque = m;
        S.gara = {};
        start('cinque');
        S.R.s = 1;
        render();
        return S.R.ps;
      }, modo),
    stato = () => J(() => ({ s: S.R.s, good: S.R.good, gara: { ...S.gara }, b: !!S.R.b }));

  T('di partenza votano tutti', (await J(() => okDi('cinque'))) === 'tutti');

  // chi legge
  let [a, l] = await parte('legge');
  await tocca(di(l), 'OK, via!');
  T('chi legge può dare l’ok appena sono tre', await legge(di(l), 'Tre su tre'));
  await di(l).screenshot({ path: OUT + 'ok_legge.png' });
  await tocca(di(l), 'Tre su tre');
  T('e il punto arriva subito', await fino(a => S.R.s === 4 && S.R.good && S.gara[a] === 1, a), await stato());
  [a, l] = await parte('legge');
  await tocca(di(l), 'OK, via!');
  T('finito il tempo decide chi ha letto', await legge(di(l), 'ce l’ha fatta?'), await stato());
  await di(l).screenshot({ path: OUT + 'ok_decide.png' });
  T(
    'la TV dice che i tasti sono sul suo telefono',
    await J(() => !document.querySelector('#app [data-a=cinque]') && !!document.querySelector('#app [data-a=qui]')),
  );
  const altro = id.find(i => i !== a && i !== l);
  T('gli altri non hanno tasti', !(await di(altro).locator('#m .btn').count()));
  await tocca(di(l), 'Non valido');
  T('chi ha risposto può chiedere il voto', await legge(di(a), 'si vota'));
  await di(a).screenshot({ path: OUT + 'ok_rifa.png' });
  await p.screenshot({ path: OUT + 'ok_no_tv.png' });
  await tocca(di(a), 'si vota');
  T(
    'votano gli altri, non chi ha deciso e non chi ha risposto',
    await fino(([a, l]) => S.R.b?.who.length === 3 && ![a, l].some(i => S.R.b.who.includes(i)), [a, l]),
  );
  for (const i of id) if (i !== a && i !== l) await tocca(di(i), 'Valido');
  T('il voto vale e corregge', await fino(a => S.R.s === 4 && S.R.good && S.gara[a] === 1, a), await stato());

  // il secondo no è definitivo
  [a, l] = await parte('legge');
  await J(() => {
    S.R.s = 3;
    S.R.giu = [S.R.ps[1]];
    S.R.solo = 1;
    ACT.cinque('0');
    ACT.cinqueR();
    chiudiVoto();
    S.R.s = 3;
    ACT.cinque('0');
    ACT.cinqueR();
    render();
  });
  T('il voto si chiede una volta sola', await J(() => S.R.s === 4 && !S.R.b));

  // chi comanda
  await J(([a, b]) => (S.guide = [a, b]), id);
  await parte('guida');
  await J(i => {
    S.R.ps = [i[2], i[3]];
    S.R.s = 2;
    clock(1);
    render();
  }, id);
  T('admin e co-admin hanno tutti e due i tasti', (await legge(F[0], 'ce l’ha fatta?')) && (await legge(F[1], 'ce l’ha fatta?')));
  await F[1].screenshot({ path: OUT + 'ok_coadmin.png' });
  await tocca(F[1], 'Valido');
  T('vale il primo che tocca', await fino(() => S.R.s === 4 && S.R.good));
  await J(() => ACT.cinque('0'));
  T('un tocco arrivato dopo non cambia niente', await J(() => S.R.good === 1 && !S.R.m));
  await parte('guida');
  await J(i => {
    S.R.ps = [i[0], i[3]];
    S.R.s = 2;
    clock(1);
    render();
  }, id);
  T('se risponde l’admin decide il co-admin', (await legge(F[1], 'ce l’ha fatta?')) && !(await F[0].locator('#m .btn').count()));

  // a squadre
  await J(() => {
    ACT.go('home');
    S.people = S.people.slice(0, 4).concat(S.people.slice(4));
    makeTeams(2);
    delete S.ok.cinque;
    S.gara = {};
    render();
  });
  T('a squadre di partenza decide un avversario', (await J(() => okDi('cinque'))) === 'legge');
  const sq = await J(() => {
    const r = [];
    for (let k = 0; k < 40; k++) {
      start('cinque');
      const R = S.R,
        t = R.ps.map(i => P(i).team);
      r.push([t[0], t[0] !== t[1]]);
      R.s = 3;
      ACT.cinque('0');
      if (R.poi) {
        ACT.cinqueP();
        r.at(-1).push(P(R.ps[0]).team !== P(R.ps[1]).team && P(R.ps[0]).team !== t[0]);
      }
    }
    return {
      contro: r.every(x => x[1]),
      passa: r.every(x => x[2] !== false),
      turni: Math.abs(r.filter(x => x[0] === r[0][0]).length - 20) <= 1,
    };
  });
  T(
    'a squadre legge sempre un avversario, la frase passa agli avversari e le squadre si alternano',
    sq.contro && sq.passa && sq.turni,
    sq,
  );
  await J(() => {
    S.gara = {};
    start('cinque');
    S.R.s = 3;
    ACT.cinque('1');
    render();
  });
  T('il punto della gara è della squadra', await J(() => S.gara[P(S.R.ps[0]).team] === 1), await stato());
  await J(() => {
    ACT.next();
    render();
  });
  await p.screenshot({ path: OUT + 'ok_sq_tv.png' });

  /* Prova a non ridere */
  await J(() => {
    ACT.go('home');
    start('ridere');
    S.R.s = 1;
    clock(30);
    render();
  });
  const r = await J(() => ({ ps: S.R.ps, g: S.R.giu }));
  T('non ridere: il giudice è uno che guarda', r.g && !r.ps.includes(r.g), r);
  T(
    'ha il tasto lui e non chi fa ridere',
    (await legge(di(r.g), 'Ha riso!')) && !(await di(r.ps[1]).locator('#m button', { hasText: 'Ha riso' }).count()),
  );
  await di(r.g).screenshot({ path: OUT + 'ok_ridere.png' });
  await tocca(di(r.g), 'Ha riso!');
  T('e lo segna', await fino(() => S.R.s === 2 && S.R.riso));

  /* Jeopardy */
  await J(() => {
    ACT.go('home');
    S.sapM = 'turni';
    start('sapientoni');
    ACT.sapV();
    S.R.dop = '';
    ACT.sapQ('0.0');
    render();
  });
  const j = await J(() => ({ s: S.R.s, chi: capo(S.R.sq[S.R.t]), giu: capo(sapGiudice(S.R)) }));
  T('Jeopardy: giudica un avversario', j.chi !== j.giu, j);
  await tocca(di(j.chi), 'Mostra la risposta');
  T(
    'i tasti li ha solo lui',
    (await legge(di(j.giu), 'l’ha detta giusta?')) &&
      (await legge(di(j.chi), 'Decide')) &&
      !(await di(j.chi).locator('#m .btn').count()),
  );
  await di(j.giu).screenshot({ path: OUT + 'ok_jeo.png' });
  await di(j.chi).screenshot({ path: OUT + 'ok_jeo2.png' });
  await tocca(di(j.giu), 'Sì');
  T('e i punti vanno a chi ha risposto', await fino(() => S.R.s === 'ris' && S.R.d.vince === S.R.sq[S.R.t]));

  /* le altre scelte prima della partita */
  const alt = await J(() => {
    const r = {},
      txt = () => (render(), app.textContent);
    ACT.go('home');
    S.people.forEach((p, i) => (p.beve = i === 0));
    ACT.maiC('1');
    start('mai');
    Object.assign(S.R, { i: 0, s: 2, sel: S.people.slice(0, 2).map(p => p.id) });
    ACT.maiM();
    r.mai = [txt().includes('Beve un sorso ' + S.people[0].name), S.R.si.length];
    ACT.maiC('0');
    r.mai.push(!txt().includes('un sorso'));
    const voto = v => {
      ACT.proV(v);
      start('probabile');
      S.R.i = 0;
      ACT.prob();
      const [a, b, c, d, e] = S.people.map(p => p.id);
      S.R.b.v = { [a]: b, [c]: b, [d]: a };
      chiudiVoto();
      for (let k = 0; k < 9 && S.R.s === 'podio'; k++) G.probabile.end(S.R);
      return /Voto di/.test(txt());
    };
    r.prob = [voto('1'), voto('0')];
    const botto = v => {
      ACT.bombaF(v);
      start('bomba');
      S.R.s = 2;
      ACT.bomba(S.people[0].id);
      return txt().includes('Mini penitenza');
    };
    r.bomba = [botto('1'), botto('0')];
    ACT.bombaF('0');
    const giri = g => {
      S.imp.g = g;
      start('impostore');
      S.R.s = 1;
      return /un giro solo|per due giri|per tre giri/.exec(txt())?.[0];
    };
    r.imp = [giri(0), giri(1), giri(3)];
    S.imp.g = 0;
    return r;
  });
  T('Non ho mai: il sorso solo a chi ha scelto di bere', alt.mai.join() === 'true,2,true', alt.mai);
  T('Chi è più probabile: chi ha votato si vede solo se lo avete scelto', alt.prob.join() === 'true,false', alt.prob);
  T('La bomba: penitenza solo se scelta', alt.bomba.join() === 'true,false', alt.bomba);
  T('L’impostore: i giri di parole', alt.imp.join() === 'per due giri,un giro solo,per tre giri', alt.imp);
  await b.close();
  console.log(ok, 'giuste,', L.err.length, 'errori');
  process.exit(L.err.length ? 1 : 0);
})();
