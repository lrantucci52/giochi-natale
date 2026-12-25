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
S.R.s = 1;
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

  console.log(`casi rari: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
