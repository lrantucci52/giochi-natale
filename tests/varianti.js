// Le varianti dei regolamenti, scelte prima di giocare: ognuna deve cambiare davvero la partita, e quella di partenza è la regola ufficiale.
const L = require('./lib');
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else L.note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: true }),
    J = (f, a) => p.evaluate(f, a);
  await J(() => {
    for (let i = 0; i < 9; i++) entra('Persona' + i, false);
    // un telefono finto, sempre acceso, per i giochi con la parola
    window.conTelefono = n => S.people.forEach((x, i) => (x.tel = i < n ? 'finto' + i : null));
    Tel.perso = () => false;
    window.mancaTel0 = mancaTel;
    S.view = 'home';
    render();
  });
  const id = await J(() => S.people.map(x => x.id));

  /* Taboo */
  const tabu = await J(() => {
    const gioca = (modo, turni) => {
      makeTeams(3);
      S.tabP = modo;
      S.tabu = turni;
      start('tabu');
      const R = S.R;
      R.s = 2;
      for (const e of ['si', 'si', 'no', 'passo']) ACT.tabuE(e);
      R.s = 3;
      const sua = R.team;
      ACT.tabuN();
      return [
        R.pt[sua],
        ...tabuSquadre()
          .filter(t => t.id !== sua)
          .map(t => R.pt[t.id]),
        R.tot,
      ];
    };
    const r = { base: gioca('loro', 0), loro: gioca('scatola', 0), meno: gioca('meno', 2) };
    // tutti pari: spareggio, uno a testa, poi vince chi ha di più
    const R = S.R;
    while (R.q < R.tot && !R.spa) ((R.s = 3), (R.usc = []), S.teams.forEach(t => (R.pt[t.id] = 5)), ACT.tabuN());
    r.spa = [!!R.spa, R.spa.L.length, R.s];
    R.s = 2;
    ACT.tabuE('si');
    R.s = 3;
    const w = R.team;
    ACT.tabuN();
    for (let k = 0; k < 2; k++) ((R.s = 3), (R.usc = []), ACT.tabuN());
    r.vince = [R.s, R.w.length === 1 && R.w[0] === w];
    // in tre squadre, spareggio in due: i Taboo non danno punti a chi non lo gioca
    ACT.go('home');
    S.tabP = 'altri';
    start('tabu');
    const Q = S.R,
      [a, b, c] = S.teams.map(t => t.id);
    Q.loro = 1;
    while (Q.q < Q.tot && !Q.spa) ((Q.s = 3), (Q.usc = []), Object.assign(Q.pt, { [a]: 5, [b]: 5, [c]: 4 }), ACT.tabuN());
    for (let k = 0; k < 2; k++) {
      Q.s = 3;
      Q.usc = [
        { i: 0, e: 'no' },
        { i: 1, e: 'no' },
        { i: 2, e: k ? 'no' : 'si' },
      ];
      ACT.tabuN();
    }
    r.fuori = [Q.pt[c], Q.w.includes(c), Q.s];
    return r;
  });
  T(
    'Taboo: di partenza il Taboo dà un punto agli altri e il passo è gratis',
    tabu.base.slice(0, 3).join() === '2,1,1',
    tabu.base,
  );
  T(
    'Taboo, come nella scatola: Taboo e passo danno un punto a ogni altra squadra',
    tabu.loro.slice(0, 3).join() === '2,2,2',
    tabu.loro,
  );
  T('Taboo: tutti parlano una volta', tabu.loro[3] === 9, tabu.loro);
  T('Taboo: oppure il Taboo ne toglie uno e basta', tabu.meno.slice(0, 3).join() === '1,0,0' && tabu.meno[3] === 6, tabu.meno);
  T(
    'Taboo: in parità c’è lo spareggio, e chi lo vince è solo',
    tabu.spa.join() === 'true,3,0' && tabu.vince.join() === '9,true',
    tabu,
  );

  T('Taboo: chi non gioca lo spareggio non prende punti e non vince', tabu.fuori.join() === '4,false,9', tabu.fuori);

  /* L'intesa vincente */
  await J(() => {
    conTelefono(9);
    S.teams = [];
    S.people.forEach(x => (x.team = null));
    S.intRad = 1;
    S.sec = 60;
    start('intesa');
    Object.assign(S.R, { s: 2, i: deal('intesa'), n: 0 });
    clock(60);
    render();
  });
  T('Intesa: si può raddoppiare due volte', await J(() => intesaRad(S.R).includes('(2)')));
  await J(() => (ACT.raddoppia(), ACT.fermaI(), render()));
  T('Intesa: dopo lo Stop si contano 3 secondi', (await p.innerText('#tre')) === '3');
  await p.clock.runFor(1100);
  const due = await p.innerText('#tre');
  await p.clock.runFor(2100);
  T('Intesa: 3, 2, 1 e poi «Tempo!»', due === '2' && (await p.innerText('#tre')) === 'Tempo!', [due, await p.innerText('#tre')]);
  T('Intesa: il tempo del turno intanto è fermo', await J(() => !S.R.end && S.R.rest > 55000));
  const rad = await J(() => {
    ACT.hit('1');
    const a = [S.R.n, S.R.x2, S.R.rad]; // la parola chiesta senza raddoppio vale 1, la prossima doppia
    ACT.fermaI();
    ACT.hit('1');
    a.push(S.R.n);
    ACT.raddoppia();
    S.R.da = 0;
    ACT.passo();
    ACT.fermaI();
    ACT.hit('-1');
    a.push(S.R.n, S.R.rad, intesaRad(S.R));
    return a;
  });
  T('Intesa: la parola dopo vale doppio, giusta e sbagliata', rad.join() === '1,1,1,3,1,0,', rad);
  const cor = await J(() => {
    ACT.fineT();
    render({});
    const R = S.R,
      a = [R.usc.map(x => x.e + (x.x2 ? 2 : '')).join(' '), document.querySelectorAll('.tabufine button').length];
    ACT.intC(3); // la sbagliata da due diventa un passo
    a.push(R.n, S.tab.intesa.at(-1).n);
    ACT.intC(0); // la prima giusta diventa sbagliata: sotto zero non si va
    a.push(R.n);
    return a.join();
  });
  T('Intesa: a fine turno si corregge una parola', cor === 'si si2 passo no2,4,3,3,2', cor);
  /* Trivia: l’ultima vale doppio */
  const tri = await J(() => {
    const r = [];
    for (const d of [2, 1]) {
      S.tri.d = d;
      start('trivia');
      const R = S.R,
        id = here()[0].id,
        giusta = () => {
          const q = R.q;
          R.v = { [id]: R.o.indexOf(0) };
          R.fila = [id];
          const prima = R.pt[id] || 0;
          triSvela(R);
          return (R.pt[id] - prima - 1) / triDomanda(R).f;
        };
      R.L = R.L.slice(0, 3);
      triAvanti(R);
      r.push(giusta());
      ACT.triA();
      r.push(giusta());
      ACT.triA();
      r.push(R.s); // con il doppio, prima dell’ultima c’è la classifica
      if (R.s === 'gradu') ACT.triA();
      r.push(giusta());
      ACT.triA();
      r.push(R.s);
    }
    S.tri.d = 2;
    return r.join();
  });
  T('Trivia: l’ultima domanda vale doppio, se si vuole', tri === '1,1,gradu,2,fine,1,1,dom,1,fine', tri);

  /* Battaglia navale */
  const nav = await J(() => {
    const gioca = (colpo, largo) => {
      S.nav = { tira: colpo, largo };
      start('navale');
      ACT.navM();
      const R = S.R;
      R.sq.forEach(i => (R.vis[i] = true));
      ACT.navV();
      const tocca = R.navi,
        a = navTurno(R),
        b = dopo(R, a);
      let n = 0;
      const celle = R.navi[b].flatMap(x => Flotta.celle(x).map(([x, y]) => y * R.lato + x)); // solo colpi a segno
      while (navTurno(R) === a && n < 17 && R.s === 'gioco') (navSpara(R, celle[n]), n++, navAvanti(R));
      const vicine = Object.values(tocca).some(L =>
        L.some((x, i) =>
          L.some(
            (y, j) =>
              i < j && Flotta.celle(x).some(([p, q]) => Flotta.celle(y).some(([r, s]) => Math.abs(p - r) + Math.abs(q - s) < 2)),
          ),
        ),
      );
      return [n, vicine];
    };
    const L = Array.from({ length: 12 }, () => gioca('uno', 1)[1]);
    return [gioca('uno', 0)[0], gioca('fino', 0)[0], gioca('salve', 0)[0], L.some(Boolean)];
  });
  T('Navale: uno, finché colpisce, a salve; le navi larghe non si toccano', nav.join() === '1,17,5,false', nav);
  const prima = await J(() => completaSerata({ ...fresh(), nav: { colpo: 'uno', largo: 1 } }).nav);
  T(
    'Navale: una serata di prima passa alla regola nuova, le navi restano come scelte',
    prima.tira === 'fino' && prima.largo === 1,
  );
  const salve = await J(() => {
    S.nav = { tira: 'salve', largo: 0 };
    start('navale');
    ACT.navM();
    const R = S.R;
    R.sq.forEach(i => (R.vis[i] = true));
    ACT.navV();
    // a chi è di turno ne hanno già affondate due: tira tre volte, anche se fa acqua
    const a = navTurno(R);
    R.tiri[a] = R.navi[a].slice(0, 2).flatMap(x => Flotta.celle(x).map(([x, y]) => y * R.lato + x));
    return navTiri(R);
  });
  T('Navale: a salve contano solo le navi ancora a galla', salve === 3, salve);

  /* Indovina chi */
  const chi = await J(() => {
    const gioca = (modo, lati) => {
      S.chiN = modo;
      S.teams = [];
      S.people.forEach(x => (x.team = null));
      start('chi');
      const R = S.R;
      R.modo = 'pers';
      R.sel = S.people.slice(0, lati).map(x => x.id);
      ACT.chiG();
      ACT.chiVia();
      const a = chiTurno(R),
        giusta = R.seg[dopo(R, a)];
      R.f = 'tenta';
      chiProva(R, giusta ? 0 : 1);
      ACT.chiN();
      return [R.s, R.vinti.length, R.vinti.includes(a), chiTurno(R) !== a, R.sq.length];
    };
    return [gioca('perso', 2), gioca('perso', 3), gioca('salta', 2)];
  });
  T('Indovina chi: in due chi sbaglia il nome ha perso', chi[0].slice(0, 3).join() === 'fine,1,false', chi);
  T('Indovina chi: in tre si continua senza di lui', chi[1][0] === 'gioco' && chi[1][3], chi);
  T('Indovina chi: oppure salta un turno e basta', chi[2][0] === 'gioco', chi);

  /* Tombola */
  const tom = await J(() => {
    conTelefono(2);
    const r = [];
    for (const stessa of [0, 1]) {
      S.tomR = stessa;
      S.tomB = 1;
      start('tombola');
      const R = S.R;
      R.q = 1;
      R.s = 'gioco';
      const x = S.people[0].id,
        riga = cartelle(R, x)[0].slice(0, 9).filter(Boolean);
      R.u = riga.slice(0, 2);
      R.sacco = R.sacco.filter(n => !R.u.includes(n));
      R.sel = [x];
      ACT.tomOk();
      R.u.push(riga[2]);
      r.push(haVinto(R, x));
      if (stessa) {
        // la cartella intera: tombola, poi tombolino solo per gli altri
        R.liv = 4;
        R.u = cartelle(R, x)[0].filter(Boolean);
        r.push(haVinto(R, x));
        R.sel = [x];
        ACT.tomOk();
        r.push(R.s, tomNomi()[R.liv], haVinto(R, x));
      }
    }
    return r;
  });
  T('Tombola: stessa riga sì o no, e il tombolino per secondo', tom.join() === 'true,false,true,gioco,Tombolino,false', tom);

  const manca = await J(() => {
    S.tomR = 0;
    start('tombola');
    const R = S.R,
      [x, y] = S.people.map(p => p.id);
    R.q = 1;
    R.s = 'gioco';
    R.c = { [x]: [cartella()] };
    const [a, b, c, d, e] = R.c[x][0].slice(0, 9).filter(Boolean);
    R.u = [a, b, c];
    R.liv = 1;
    const r = [tomMancano(R, x).length];
    R.liv = 2;
    r.push(tomMancano(R, x).join() === [d, e].join() || tomMancano(R, x));
    R.liv = 4;
    r.push(tomMancano(R, x).length);
    R.u = R.c[x][0].filter(Boolean).filter(n => n !== e);
    r.push(tomTiManca(tomMancano(R, x)) === `Ti manca solo ${tomIl(e)}!`, tomIl(8), tomIl(47), tomIl(81));
    return r.join();
  });
  T('Tombola: a chi manca un numero', manca === '0,true,0,true,l’8,il 47,l’81', manca);

  /* Cinque secondi */
  const cin = await J(() => {
    S.cinP = 1;
    start('cinque');
    const R = S.R,
      frase = R.i,
      chi = [];
    let bene = true; // non legge mai chi risponde, né un suo compagno
    for (let k = 0; k < 3; k++) {
      const [a, l] = R.ps;
      chi.push(a);
      if (a === l || (cinSq() && P(a).team === P(l).team)) bene = false;
      R.s = 3;
      ACT.cinque('0');
      if (R.poi) ACT.cinqueP();
    }
    const r = [new Set(chi).size, bene, R.i === frase, R.poi];
    S.cinP = 0;
    start('cinque');
    S.R.s = 3;
    ACT.cinque('0');
    return [...r, S.R.poi];
  });
  T('Cinque secondi: la frase passa a tre persone diverse, poi basta', cin.join() === '3,true,true,,', cin);

  /* Jeopardy */
  const jeo = await J(() => {
    start('sapientoni');
    ACT.sapV();
    const R = S.R;
    S.people.forEach(x => (x.pts = 0));
    R.sq.forEach((i, k) => (R.pt[i] = k < 2 ? 500 : 100));
    Object.assign(R, { s: 'finR', ok: [], pu: {} });
    ACT.sapT();
    const r = [R.s, R.spa?.L.length],
      n = R.spa.i,
      [x, y] = R.spa.L;
    ACT.sapSp(x);
    ACT.sapSv();
    ACT.sapSg('0');
    r.push(R.s, R.spa.i !== n);
    ACT.sapSp(y);
    ACT.sapSp(x);
    ACT.sapSg('1');
    r.push(R.s, R.top.join() === y);
    return r;
  });
  T('Jeopardy: pari in testa, si gioca lo spareggio', jeo.join() === 'spa,2,spa,true,fine,true', jeo);

  /* Nomi, cose e città */
  const nom = await J(() => {
    S.nom.x = 1;
    const R = {
        gr: [
          [{ ids: ['a'] }, { ids: ['b'], ko: 1 }],
          [{ ids: ['a'] }, { ids: ['b'] }],
        ],
        esi: {},
        ov: {},
        vt: {},
      },
      r = [nomPt(R, 0, 0), nomPt(R, 1, 0)];
    S.nom.x = 0;
    return [...r, nomPt(R, 0, 0)];
  });
  T('Nomi: 20 punti solo se nessun altro ne ha una valida', nom.join() === '20,10,10', nom);

  /* Chi va più vicino */
  const num = await J(id => {
    const prova = (s, v) => {
      S.numS = s;
      start('numero');
      const a = tx(S.R).c;
      S.R.v = Object.fromEntries(v.map((d, i) => [id[i], a + d]));
      ACT.numero();
      return S.R.sel.map(i => id.indexOf(i)).join('');
    };
    return [prova(0, [-5, 2]), prova(1, [-5, 2]), prova(1, [7, 2])];
  }, id);
  T('Chi va più vicino: senza superare la risposta', num.join() === '1,0,', num);

  /* Riconosci la fake news: «Trova la falsa» */
  const fak = await J(async () => {
    const aspetta = ms => new Promise(f => setTimeout(f, ms)),
      r = {};
    S.fak = { ...S.fak, m: 3, n: 5 };
    conTelefono(S.people.length);
    start('fake');
    const R = S.R;
    fakAvanti(R);
    render();
    r.unaFalsa = R.L.length === 5 && R.L.every(g => g.length === 3 && g.map(i => TESTI.fake[i].v).join() === '0,1,1');
    r.senzaTempo = !R.end && !document.querySelector('#clock');
    const tutti = here().map(p => p.id);
    tutti.slice(1).forEach((i, k) => fakRisponde(R, i, k % 3));
    await aspetta(800);
    render();
    r.aspetta = R.s === 'dom' && app.textContent.includes('Manca ' + P(tutti[0]).name);
    // l'ultimo se ne va: si svela da solo
    P(tutti[0]).off = true;
    fixup();
    await aspetta(800);
    r.svela = R.s === 'ris' && R.o[R.giu] === 0 && !TESTI.fake[R.L[0][0]].v;
    P(tutti[0]).off = false;
    ACT.fakA();
    tutti.forEach(i => fakRisponde(R, i, R.o.indexOf(0)));
    await aspetta(800);
    r.tutti = R.s === 'ris' && R.bravi.length === tutti.length;
    // con una notizia per volta il tempo c'è
    S.fak.m = 1;
    start('fake');
    fakAvanti(S.R);
    r.unaColTempo = !!S.R.end && S.R.L[0].length === 1;
    conTelefono(0);
    return r;
  });
  T('Fake news: trova la falsa, senza tempo, e si svela quando hanno risposto tutti', Object.values(fak).every(Boolean), fak);

  /* L'oca */
  const oca = await J(() => {
    S.oca = { ...S.oca, a: '', s: 0, p: 'uno' };
    start('oca');
    const R = S.R,
      n = R.n,
      r = [ocaVia(R, n - 2, 4).at(-1), ((S.oca.a = 'basta'), ocaVia(R, n - 2, 4).at(-1)), ocaVia(R, n, -3).at(-1) === n - 3];
    S.oca.s = 1;
    const [p, q] = R.ped;
    p.pos = 5;
    q.pos = 9;
    R.t = p.id;
    R.d = [2, 2];
    R.s = 'tiro';
    ocaTirato(R);
    return new Promise(f => setTimeout(() => f([...r.slice(0, 2).map(x => n - x), r[2], p.pos, q.pos]), 0));
  });
  await p.clock.runFor(4000);
  const oca2 = await J(() => [
    S.R.ped
      .map(x => x.pos)
      .filter(Boolean)
      .join(),
    S.R.s,
  ]);
  T('Oca: arrivo esatto o basta arrivarci', oca.slice(0, 3).join() === '2,0,true', oca);
  T('Oca: ci si scambia di posto', oca2[0] === '9,5' && oca2[1] === 'casella', oca2);

  /* L'impostore */
  const imp = await J(() => {
    const prova = v => {
      S.imp = { ...fresh().imp, n: 1, ind: v };
      start('impostore');
      const R = S.R,
        i = R.imp[0],
        altri = R.ps.filter(x => x !== i);
      S.people.forEach(x => (x.pts = 0));
      R.s = 2;
      R.posti = 1;
      R.out = [i];
      for (const x of altri) R.pv[x] = 1;
      impFuori(R);
      ACT.impE();
      if (R.s === 3) ACT.impW('1');
      return [P(i).pts, P(altri[0]).pts];
    };
    return [prova(0), prova(1)];
  });
  T('Impostore: scoperto, è fuori e basta oppure indovina e vince lui', imp.join('|') === '0,2|3,0', imp);

  /* Carte e meme con il giudice */
  const giu = await J(() => {
    conTelefono(6);
    S.car = { ...S.car, g: 1 };
    start('carte');
    const R = S.R,
      g = R.giu,
      scheda = JSON.stringify(G.carte.tel(R, g));
    const M = R.mani[S.people.find(x => x.tel && x.id !== g).id].length,
      buchi = R.parti.length - 1;
    for (const p of carGioca(R)) carMette(R, p.id, R.mani[p.id].slice(0, buchi));
    const giocato = Object.keys(R.gio).length;
    carLeggi(R);
    R.n = R.let.length - 1;
    ACT.carP();
    const chi = R.b.who.join() === g,
      top = R.let[0];
    votato(g, 0);
    chiudiVoto();
    basta(R);
    ACT.carV();
    const r = [!!g, /giudichi tu/.test(scheda), giocato, chi, R.pt[top], M - S.car.n === (buchi > 2 ? 1 : 0)];
    // tre buchi: una carta in più
    R.parti = ['', '', '', ''];
    R.mani = {};
    r.push(carPesca(R, id0()).length - S.car.n);
    S.car.g = 0;
    S.mem = { ...S.mem, g: 1 };
    start('meme');
    r.push(!!S.R.giu, !S.R.b.who.includes(S.R.giu), /giudichi tu/.test(JSON.stringify(G.meme.tel(S.R, S.R.giu))));
    S.mem.g = 0;
    return r;
    function id0() {
      return S.people[0].id;
    }
  });
  T(
    'Carte: il giudice non gioca, sceglie da solo e dà un punto; tre buchi, una carta in più',
    giu.slice(0, 7).join() === 'true,true,5,true,1,true,1',
    giu,
  );
  T('Meme: il giudice non scrive', giu.slice(7).join() === 'true,true,true', giu);

  await b.close();
  console.log(`varianti: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
