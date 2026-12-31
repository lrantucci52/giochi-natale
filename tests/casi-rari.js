// Casi rari trovati da un controllo esterno (25/12): premi dati due volte, attese che non si fermano in pausa, segreti sulla TV,
// «Serata soft» accesa a metà partita, voti di chi è stato eliminato. Telefoni finti, tutto dentro la pagina della TV.
const L = require('./lib.js');
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else L.note('FALLITO', n + ' ' + x);
};
const att = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 });
  const J = (f, a) => p.evaluate(f, a);
  // n persone, le prime t con un telefono finto
  const gruppo = (n, t) =>
    J(
      ([n, t]) => {
        side = false;
        shotOn = null;
        S.R = null;
        S.prova = null;
        S.sera = 'n';
        S.liv = 't';
        S.freq = 'mai';
        S.mis.on = false;
        S.teams = [];
        S.view = 'home';
        S.phones = {};
        S.people = [];
        Tel.invia = () => {};
        Tel.su = 1;
        for (let i = 0; i < n; i++) {
          const id = entra('Persona' + i, false);
          if (i < t) {
            const k = 'FINTO000000' + i;
            P(id).tel = k;
            S.phones[k] = { pub: 'x', pid: id, q: 0 };
            Tel.live[k] = { last: Date.now() + 1e9, seq: 0, ack: 0, da: 0, js: '' };
          }
        }
        render();
      },
      [n, t],
    );
  const via = (g, f = '') =>
    J(
      ([g, f]) => {
        eval(f);
        start(g);
        render();
      },
      [g, f],
    );

  /* 1. Trivia: la fine dà i premi una volta sola e nessuna domanda riparte dal podio */
  await gruppo(4, 4);
  await via('trivia', 'S.tri.n = 10; S.tri.d = 1');
  const fine = await J(() => {
    const R = S.R;
    R.q = R.L.length - 2;
    triAvanti(R);
    for (const x of S.people) triRisponde(R, x.id, R.o.indexOf(0));
    triSvela(R);
    ACT.triA();
    const prima = S.people.map(x => x.pts).join();
    const tempo = R.end || R.rest;
    G.trivia.end(R);
    premia(R);
    return [prima, S.people.map(x => x.pts).join(), tempo, R.s];
  });
  T('Trivia: premi una volta sola', fine[0] === fine[1] && !fine[2] && fine[3] === 'fine', fine.join(' | '));
  await via('trivia');
  const riparte = await J(() => {
    const R = S.R;
    triAvanti(R);
    triRisponde(R, S.people[0].id, 0);
    triSvela(R);
    ACT.triX();
    return [R.s, R.end || 0, R.rest];
  });
  T('«Finiamo qui» ferma anche il tempo', riparte[0] === 'fine' && !riparte[1] && riparte[2] == null, riparte.join());

  /* 2. in pausa le attese brevi si fermano */
  for (const [g, avanti, risponde] of [
    ['trivia', 'triAvanti', 'triRisponde'],
    ['lingua', 'linAvanti', 'linRisponde'],
    ['fake', 'fakAvanti', 'fakRisponde'],
  ]) {
    await via(g);
    await J(
      ([avanti, risponde]) => {
        const R = S.R;
        eval(avanti)(R);
        for (const x of S.people) eval(risponde)(R, x.id, 1);
        ACT.pausa();
        render();
      },
      [avanti, risponde],
    );
    await att(1200);
    const fermo = await J(() => S.R.s === 'dom' && inPausa());
    await J(() => (ACT.pausa(), render()));
    await att(700);
    T(`${g}: in pausa si resta sulla domanda, poi si riparte`, fermo && (await J(() => S.R.s === 'ris')));
  }

  /* 14. le risposte a voce contano anche con «Finiamo qui», e non due volte */
  await gruppo(5, 3);
  for (const [g, avanti, svela, chiude] of [
    ['trivia', 'triAvanti', 'triSvela', 'triX'],
    ['lingua', 'linAvanti', 'linSvela', 'linX'],
    ['fake', 'fakAvanti', 'fakSvela', 'fakX'],
  ]) {
    await via(g);
    const r = await J(
      ([avanti, svela, chiude]) => {
        const R = S.R,
          [a, , , , voce] = S.people.map(x => x.id);
        eval(avanti)(R);
        R.v[a] = R.o.indexOf(0);
        R.fila?.push(a);
        eval(svela)(R);
        const suoi = R.pt[a];
        P(a).senza = true; // il telefono si spegne dopo la risposta
        R.sel = [voce, a];
        render();
        const scelte = [...app.querySelectorAll('[data-a=sel]')].map(e => e.dataset.v);
        ACT[chiude]();
        P(a).senza = false;
        return [R.pt[voce] > 0, R.pt[a] === suoi, !scelte.includes(a)];
      },
      [avanti, svela, chiude],
    );
    T(`${g}: a voce si segna una volta, e chi ha già risposto no`, r.every(Boolean), r.join());
  }

  /* 4. con persone vere e nessun telefono i segreti non vanno sulla TV */
  await gruppo(6, 0);
  for (const g of ['impostore', 'disegna', 'chi']) {
    await J(g => (apri(g), render()), g);
    T(
      `${g}: senza telefoni non parte`,
      await J(() => /Serve almeno un telefono/.test(app.innerText) && !app.querySelector('[data-a=avvia]')),
    );
  }
  await gruppo(6, 1);
  await via('impostore');
  const perso = await J(() => {
    Object.values(Tel.live)[0].last = 0;
    Tel.da = 0;
    render();
    return [!document.querySelector('#hold'), /Serve un telefono/.test(app.innerText)];
  });
  T('impostore: perso l’unico telefono si aspetta', perso.every(Boolean), perso.join());
  await gruppo(6, 1);
  await via('disegna');
  T(
    'disegna: perso l’unico telefono la parola non va sulla TV',
    await J(() => {
      Object.values(Tel.live)[0].last = 0;
      Tel.da = 0;
      S.R.ps = [S.people[3].id];
      render();
      return !document.querySelector('#hold') && /Serve un telefono/.test(app.innerText);
    }),
  );
  await gruppo(1, 0);
  await via('impostore');
  T('chi prova da solo vede la parola sulla TV', await J(() => !!document.querySelector('#hold')));

  /* 5. un telefono nuovo non prende da solo il segreto di un altro */
  await gruppo(6, 1);
  await via('impostore');
  const nuovo = await J(() => {
    const chi = S.people[3],
      t = 'NUOVO0000000';
    S.phones[t] = { pub: 'y', pid: null, q: 0 };
    Tel.live[t] = { last: Date.now() + 1e9, seq: 0, ack: 0, da: 0, js: '' };
    Tel.fai(t, S.phones[t], { t: 'sono', v: chi.id });
    const s = JSON.stringify(Tel.schermo(t)),
      libero = !chi.tel;
    render();
    const chiesto = !!app.querySelector('[data-a=telSi]');
    ACT.telNo(t);
    const no = Tel.schermo(t).v;
    Tel.fai(t, S.phones[t], { t: 'sono', v: chi.id });
    ACT.telSi(t);
    return [
      libero,
      /"segreto"|Sei l’impostore/.test(s) ? s : true,
      chiesto,
      no === 'nome',
      chi.tel === t,
      Tel.schermo(t).v === 'segreto',
    ];
  });
  T(
    'telefono nuovo: prima un sì, poi il segreto',
    nuovo.every(x => x === true),
    nuovo.join(),
  );

  /* 5b. lo stesso per la parola di chi disegna, mima o parla senza telefono, e per chi legge le domande */
  const giusto = L => L.every(x => x === true);
  await J(() => {
    // un telefono mai visto, che dice di essere una persona già in partita
    window.telNuovo = (t, id) => {
      S.phones[t] = { pub: 'y', pid: null, q: 0 };
      Tel.live[t] = { last: Date.now() + 1e9, seq: 0, ack: 0, da: 0, js: '' };
      Tel.fai(t, S.phones[t], { t: 'sono', v: id });
    };
  });
  for (const g of ['disegna', 'mimi', 'tabu', 'raffica', 'rovescio']) {
    await gruppo(8, 2);
    const r = await J(g => {
      makeTeams(2);
      start(g);
      if (S.R.s === 'prima') ACT.avvia();
      const R = S.R,
        chi = S.people[5],
        t = 'NUOVO0000001';
      R.ps = [chi.id];
      if (g === 'disegna') Object.assign(R, { s: 'disegna', w: 'Hulk', pronto: 1 });
      else {
        if (['tabu', 'mimi'].includes(g)) R.team = chi.team;
        if (g === 'raffica') {
          R.chi = R.aSq ? S.teams.find(t => t.id !== chi.team).id : S.people[2].id;
          ACT.rafC(String(R.tav[0]));
        }
        if (g === 'rovescio') R.chi = S.people[2].id;
        R.s = 2;
      }
      telNuovo(t, chi.id);
      const prima = !chi.tel && Tel.schermo(t).v === 'attesa';
      ACT.telSi(t);
      return [prima, chi.tel === t];
    }, g);
    T(`${g}: chi arriva nel turno di un altro aspetta un sì`, giusto(r), r.join());
  }

  /* 5c. il telefono dell’admin passato a un altro: la sfida segreta si nasconde già all’invito, e «Riprendi» non vale */
  await gruppo(6, 1);
  await via('briscola');
  const pre = await J(() => {
    const io = S.people[0],
      R = S.R;
    S.guide = [io.id];
    S.mis.on = 1;
    S.mis.cur = { id: io.id, s: 'corso', n: 1, i: 0, cambi: 0, da: Date.now(), fine: Date.now() + 9e5 };
    if (R.s === 'set') app.querySelector('.btn.pri').click();
    R.s = 'gioco';
    if (R.po[R.t] === io.id) R.t = (R.t + 1) % R.po.length;
    const s = Tel.foto(io.tel)[0];
    ACT.tavQ(1);
    Object.assign(R, { end: Date.now() + 2e4, len: 20 });
    ACT.pausa();
    const f = Tel.foto(io.tel)[0];
    Tel.fai(io.tel, S.phones[io.tel], { t: 'riprendi' });
    const ferma = inPausa();
    ACT.pausa();
    S.mis.on = false;
    return [/^Passa il telefono/.test(s.t), !s.mis, !!s.cm, f.pa === 1, ferma];
  });
  T('telefono passato: niente sfida segreta e niente «Riprendi»', giusto(pre), pre.join());

  /* 5d. segnato a voce e poi collegato prima di «Avanti»: il punto resta */
  await gruppo(4, 2);
  await via('fake', 'S.fak.n = 5; S.fak.m = 1');
  const pv = await J(() => {
    G.fake.end(S.R);
    ACT.fakS();
    const x = S.people[3],
      y = S.people[2];
    toggle(S.R.sel, x.id);
    telNuovo('NUOVO0000002', x.id);
    const collegato = !!x.tel;
    ACT.fakA();
    return [collegato, S.R.pt[x.id] === 1, S.R.serie[x.id] === 1, S.R.pt[y.id] === 0];
  });
  T('fake news: il punto segnato a voce resta anche collegando il telefono', giusto(pv), pv.join());

  /* 5e. la battuta di chi è a voce si scrive anche dal telefono di chi comanda, una scritta alla volta */
  await gruppo(4, 2);
  await via('meme');
  const bat = await J(() => {
    const R = S.R,
      io = S.people[0],
      x = S.people[3],
      nomi = [],
      cmd = (a, v = '') => (Tel.fai(io.tel, S.phones[io.tel], { t: 'cmd', k: Comando.firma(), a, v }), render());
    S.guide = [io.id];
    R.foto = TESTI.meme.findIndex(f => f.b?.length === 3); // una foto con tre scritte
    render();
    cmd('man', x.id);
    for (const t of ['Uno', 'Due', 'Tre']) {
      nomi.push(Tel.foto(io.tel)[0].cm.c?.[0]);
      cmd('campo', t);
    }
    return [new Set(nomi).size === 3 && nomi.every(Boolean), !R.man, /Uno.*Due.*Tre/.test(JSON.stringify(R.b.v[x.id]))];
  });
  T('meme: la battuta a voce si scrive dal telefono di chi comanda', giusto(bat), bat.join());

  /* 6 e 7. «Serata soft» accesa a metà */
  await gruppo(4, 4);
  const jeo = await J(() => {
    start('sapientoni');
    const R = S.R,
      ok = categorieOk(CATEGORIE, TESTI.sapientoni).map(x => x[0]);
    S.sera = 's';
    const soft = categorieOk(CATEGORIE, TESTI.sapientoni).map(x => x[0]);
    S.sera = 'n';
    const dura = ok.find(k => !soft.includes(k));
    S.quizT = 0;
    R.cat = [dura, ...soft.slice(0, 2)];
    ACT.sapV();
    ACT.sera('s');
    render();
    ACT.sapQ('0.0');
    render();
    return [dura != null, S.view === 'game', soft.includes(R.tab[0].k), adatta(TESTI.sapientoni[R.d.i])];
  });
  T('Jeopardy: la colonna cambia e la partita va avanti', jeo.every(Boolean), jeo.join());
  const car = await J(() => {
    S.sera = 'n';
    start('carte');
    const R = S.R,
      duro = numeri(RISPOSTE).filter(i => RISPOSTE[i].l === 'h'),
      [a, b] = S.people.map(x => x.id);
    R.parti = ['Prima ', ' e dopo.'];
    R.mani[a] = duro.slice(0, 7);
    R.mani[b] = duro.slice(7, 14);
    carMette(R, a, [duro[0]]);
    ACT.sera('s');
    const mani = Object.values(R.mani)
      .flat()
      .every(i => adatta(RISPOSTE[i]));
    return [mani, !(a in R.gio), R.mani[a].length === S.car.n];
  });
  T('Carte: via subito le carte pesanti, anche a chi aveva già giocato', car.every(Boolean), car.join());

  /* 15. il voto di chi viene eliminato non conta, quello di chi si scollega sì */
  await gruppo(5, 5);
  const voto = await J(() => {
    S.sera = 'n';
    start('lati');
    const R = S.R,
      L = S.people.map(x => x.id);
    ACT.voti();
    L.slice(0, 2).forEach(i => votato(i, 'a'));
    L.slice(2, 4).forEach(i => votato(i, 'b'));
    ACT.del(L[0]);
    ACT.del(L[0]);
    P(L[1]).off = true;
    chiudiVoto();
    if (R.s === 'svela') ACT[R.poi]();
    return [R.A.length, R.B.length];
  });
  T('voto: chi è eliminato non conta', voto.join() === '1,2', voto.join());

  /* il tempo sul telefono: lo stesso della TV, a chi ha da fare; in pausa e nella Bomba no */
  await gruppo(4, 3);
  await via('trivia', 'S.tri.n = 10; S.tri.t = 20');
  const tempo = await J(() => {
    const R = S.R,
      tm = () => Tel.foto('FINTO0000001')[0].tm;
    ACT.triA();
    render();
    const dom = tm(),
      giusto = dom?.[0] === R.end && dom[1] === 20;
    ACT.pausa();
    render();
    const fermo = tm();
    ACT.pausa();
    triRisponde(R, S.people[0].id, R.o.indexOf(0));
    ACT.triS();
    render();
    const primo = Tel.foto('FINTO0000000')[0].es,
      altro = Tel.foto('FINTO0000001')[0].es;
    start('bomba');
    S.R.modo = 'tel';
    ACT.bombaV();
    clock(30);
    render();
    return [
      giusto,
      fermo === undefined,
      primo,
      altro,
      S.R.s === 1 && S.R.end > 0,
      S.people.every((x, i) => i > 2 || !Tel.foto(x.tel)[0].tm),
    ];
  });
  T('telefono: il tempo è quello della TV, e in pausa sparisce', tempo[0] && tempo[1], tempo.join());
  T(
    'telefono: l’esito dice quanti punti si hanno nel quiz; chi non ha risposto lo legge',
    /^Giusta.*sei.a.\d+$/.test(tempo[2]) && tempo[3] === 'Non hai risposto',
    tempo.join(),
  );
  T('telefono: la miccia della Bomba non si vede', tempo[4] && tempo[5], tempo.join());

  /* la pausa subito dopo l'ultima risposta regge anche in Lingua, Carte e Nomi */
  for (const [g, prepara] of [
    ['lingua', () => (ACT.linA?.(), S.R.s !== 'dom' && linAvanti(S.R), S.people.forEach(x => linRisponde(S.R, x.id, 0)))],
    [
      'nomi',
      () => {
        S.nom.m = 'subito';
        nomScrive(S.R);
        S.people.forEach(x => (S.R.w[x.id] = { w: S.R.cat.map(() => S.R.let + 'aaa'), f: 1 }));
        nomTuttiFinito(S.R);
      },
    ],
  ]) {
    await gruppo(4, 4);
    await via(g);
    const prima = await J(
      ([f]) => {
        if (S.R.g === 'nomi') Object.assign(S.R, { cat: ['Nomi', 'Cose', 'Città'], w: {}, q: 0 });
        eval('(' + f + ')()');
        ACT.pausa();
        render();
        return [S.R.s, inPausa()].join();
      },
      [prepara.toString()],
    );
    await att(1300);
    const poi = await J(() => [S.R.s, inPausa()].join());
    await J(() => (ACT.pausa(), render()));
    await att(1300);
    const ripresa = await J(() => S.R.s);
    T(
      `${g}: in pausa dopo l’ultima risposta resta ferma, poi va avanti`,
      prima === poi && prima.endsWith('true') && ripresa !== poi.split(',')[0],
      [prima, poi, ripresa].join(' '),
    );
  }
  await J(() => (S.nom.m = 'primo'));

  /* lo shottino proposto in segreto cade se si toglie «Beve» o si arriva al massimo */
  await gruppo(4, 4);
  const sorso = await J(() => {
    const p = S.people[0],
      offre = () => {
        p.beve = true;
        p.shots = 0;
        S.cap = 1;
        S.mis.on = true;
        S.mis.cur = { n: 1, id: p.id, sh: 1, i: -1, s: 'offerta', fino: Date.now() + 1e5, cambi: 0 };
        return misTel(p.id)?.k;
      },
      k = offre();
    p.beve = false;
    const senza = misTel(p.id);
    misVoto(p.id, k, 'bevuto');
    const a = p.shots;
    offre();
    p.shots = 1;
    const max = misTel(p.id);
    misVoto(p.id, k, 'bevuto');
    const b = p.shots;
    misGuarda();
    const via = !S.mis.cur;
    offre();
    misVoto(p.id, k, 'bevuto');
    S.mis.on = false;
    return [!!k, senza, a, max, b, via, p.shots];
  });
  T(
    'missione: lo shottino vale solo per chi beve ancora',
    JSON.stringify(sorso) === '[true,null,0,null,1,true,1]',
    JSON.stringify(sorso),
  );

  /* Più probabile: voto segreto anche nella classifica, e riepilogo adatto alla serata */
  await gruppo(4, 4);
  const seg = await J(() => {
    S.log = [];
    S.frasi = [];
    S.svago.probabile = false;
    S.proV = 0;
    const L = S.people.map(x => x.id);
    award(
      [
        [L[0], 2],
        [L[1], 1],
      ],
      undefined,
      true,
    );
    const muto = S.log.at(-1).x;
    start('probabile');
    Object.assign(S.R, { ct: { [L[0]]: 3 }, top: [L[0]] });
    S.R.i = TESTI.probabile.findIndex(x => x.l === 'h');
    probSegna(S.R);
    const t = TESTI.probabile[S.R.i].t,
      n = probRiepilogo().includes(esc(t));
    S.sera = 's';
    const s = probRiepilogo().includes(esc(t));
    S.sera = 'n';
    delete S.svago.probabile;
    return [muto, n, s];
  });
  T('più probabile: i punti non dicono chi ha votato chi', seg[0] === 'Punti a 2 persone', seg.join());
  T('più probabile: nel riepilogo soft niente frasi pesanti', seg[1] && !seg[2], seg.join());

  /* Lingua: togliendo una frase il nome resta alla sua */
  await gruppo(4, 4);
  const nomi = await J(() => {
    const T = TESTI.lingua,
      con = T.findIndex(x => /{nome}/.test(x.t) && x.l !== 'h'),
      h = T.findIndex(x => x.l === 'h');
    start('lingua');
    Object.assign(S.R, { L: [0, h, con], nomi: ['', '', 'Giacomo'], q: 0 });
    S.sera = 's';
    G.lingua.pulisci(S.R);
    S.sera = 'n';
    S.R.q = 1;
    return [S.R.L.length, linNome(S.R, T[S.R.L[1]].t).includes('Giacomo')];
  });
  T('lingua: il nome resta nella sua frase', nomi.join() === '2,true', nomi.join());

  /* scelte che si vedono solo se cambiano qualcosa */
  await gruppo(10, 2);
  const scelte = await J(() => {
    const legge = h =>
      [...new DOMParser().parseFromString(h, 'text/html').querySelectorAll('button')].map(x => x.textContent).join('|');
    S.nom.n = 3;
    const nom = legge(G.nomi.opz()[0][2]);
    S.sera = 's';
    S.tri.k = [TEMI.indexOf('TV trash')];
    S.tri.n = 30;
    const quante = () => G.trivia.opz().find(o => o[0] === 'Quante domande'),
      [, sotto, h] = quante();
    S.sera = 'n';
    S.tri.k = [];
    return [nom, sotto, legge(h), legge(quante()[2])];
  });
  T('nomi: con due telefoni niente «Dopo 3»', scelte[0] === 'Dopo il primo|Tempo massimo', scelte[0]);
  T(
    'trivia: si vede quante domande ci sono davvero',
    /ce ne sono 1\d$/.test(scelte[1]) && /^10\|1\d$/.test(scelte[2]) && scelte[3] === '10|20|30',
    scelte.join(' / '),
  );

  /* «Tocca a te» dove si tocca una figura e non un tasto */
  await gruppo(4, 4);
  const lampi = await J(() => {
    const chi = v => S.people.map(p => Tel.schermo(p.tel)).filter(s => s.v === v && s.tu).length;
    start('navale');
    if (S.R.s === 'prima') ACT.avvia();
    S.R.sel = S.people.slice(0, 2).map(x => x.id);
    ACT.navM();
    ACT.navV();
    const nav = chi('mira');
    ACT.go('home');
    start('sapientoni');
    if (S.R.s === 'prima') ACT.avvia();
    if (S.R.s === 'set') {
      S.R.sel = S.people.map(x => x.id);
      ACT.sapV();
    }
    const altri = S.people.map(p => Tel.schermo(p.tel)).filter(s => s.v === 'tabellone').length;
    return [nav, S.R.s, chi('tabellone'), altri];
  });
  T(
    'chi spara e chi sceglie dal tabellone è avvisato, gli altri no',
    lampi[0] === 1 && lampi[2] === 1 && lampi[3] > 1,
    lampi.join(),
  );

  console.log(`casi rari: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
