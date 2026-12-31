// Gioco: Otto al volo. Come è fatto un gioco: vedi js/tv/partita.js. Categorie (RAF_K) e domande: js/testi/raffica.js.
// Chi è di turno (una persona o una squadra) sceglie una categoria: otto domande, un tempo solo. Un altro legge e dice giusto o sbagliato.
// Domande e risposte stanno solo sul telefono di chi legge (porta, js/tv/segreti.js); sulla TV una domanda arriva quando è già passata.
// R.s: 0 si sceglie la categoria (R.cat null) e poi si dà il via, 1 conto alla rovescia, 2 si gioca, 3 com’è andata, 9 fine.
// R.chi: persona o squadra di turno. R.ps: chi legge. R.L: le domande, R.e: come sono andate ('si' | 'no' | null), R.coda: quelle ancora da fare, in ordine.
// R.pt i punti, R.tm i decimi di secondo usati: a pari punti sta davanti chi ne ha usati meno. R.giri: turni fatti.
const RAF_N = 8,
  RAF_TAVOLA = 8; // quante categorie si vedono per volta
const rafASq = () => (S.raf.m ? S.raf.m === 'sq' : presenti().length > 8);
const rafLati = R =>
  R.aSq
    ? S.teams.filter(t => team(t.id).length > 1).map(t => t.id)
    : [...new Set([...R.ord, ...here().map(p => p.id)])].filter(i => P(i) && !P(i).off);
// quanti turni a testa se lo decidiamo noi: una partita dura circa un quarto d’ora
const rafGiri = n => S.raf.g || (n < 3 ? 3 : n < 6 ? 2 : 1);
const rafPersone = R => (R.aSq ? team(R.chi).map(p => p.id) : [R.chi]);
const rafPorta = R => porta([R.ps[0]], rafPersone(R));
const rafCategorie = () => {
  const n = RAF_K.map(() => 0);
  TESTI.raffica.forEach(x => adatta(x) && n[x.k]++);
  return RAF_K.map((_, k) => k).filter(k => n[k] >= RAF_N);
};
// otto categorie sul tavolo: quelle già giocate non tornano finché ce ne sono altre
const rafTavola = R => {
  const ok = rafCategorie(),
    viste = (S.raf.via ||= []);
  R.tav = R.tav.filter(k => ok.includes(k));
  while (R.tav.length < Math.min(RAF_TAVOLA, ok.length)) {
    let L = ok.filter(k => !viste.includes(k) && !R.tav.includes(k));
    if (!L.length) {
      S.raf.via = viste.splice(0) && [];
      L = ok.filter(k => !R.tav.includes(k));
    }
    R.tav.push(L[rnd(L.length)]);
  }
};
// le otto domande di una categoria, dalla più facile. Prima quelle mai uscite; la difficoltà dice da che parte si pesca
const rafPesca = k => {
  const tutte = numeri(TESTI.raffica).filter(i => TESTI.raffica[i].k === k),
    f = i => TESTI.raffica[i].f,
    usate = (S.used.raffica ||= []);
  let L = mix(tutte.filter(i => !usate.includes(i)));
  if (L.length < RAF_N) {
    // le ultime rimaste, e il resto tra quelle già uscite
    S.used.raffica = usate.filter(i => !tutte.includes(i));
    L = [...L, ...mix(tutte.filter(i => !L.includes(i))).slice(0, RAF_N - L.length)];
  }
  if (S.diff !== 2) L.sort((a, b) => (S.diff === 1 ? f(a) - f(b) : f(b) - f(a)));
  L = L.slice(0, RAF_N).sort((a, b) => f(a) - f(b));
  S.used.raffica.push(...L);
  return L;
};
// a chi tocca adesso: chi ha giocato meno turni, nell’ordine estratto all’inizio
const rafDopo = R => {
  const L = rafLati(R);
  R.ord = [...R.ord, ...L.filter(i => !R.ord.includes(i))];
  return R.ord.filter(i => L.includes(i) && (R.giri[i] || 0) < R.per).sort((a, b) => (R.giri[a] || 0) - (R.giri[b] || 0))[0];
};
const rafNuovo = R => {
  Object.assign(R, {
    chi: rafDopo(R),
    s: 0,
    cat: null,
    L: [],
    e: [],
    coda: [],
    prima: null,
    scorsa: null,
    spin: 1,
    pre: null,
    resto: 0,
    cam: null,
  });
  R.q++;
  R.ps = [chiLegge(R, rafPersone(R))];
  rafTavola(R);
};
const rafPunti = R => R.e.filter(x => x === 'si').length - (R.meno ? R.e.filter(x => x === 'no').length : 0);
const rafDel = (R, i) => (R.pt[i] || 0) + (i === R.chi && R.s === 3 ? rafPunti(R) : 0);
const rafOra = d => `${Math.floor(d / 10)},${d % 10} s`;
// quanti turni restano dopo questo
const rafRestano = R => rafLati(R).reduce((a, i) => a + Math.max(0, R.per - (R.giri[i] || 0) - (i === R.chi ? 1 : 0)), 0);
const rafChiude = R => {
  R.uso = Math.round((R.len * 1000 - (R.rest ?? Math.max(0, R.end - Date.now()))) / 100);
  basta(R);
  R.s = 3;
};
const rafRiga = R =>
  `<div class="raffila" role="img" aria-label="${R.e.filter(Boolean).length} domande fatte su ${R.L.length}">${R.e
    .map((x, k) => `<i class="${x || (k === R.coda[0] ? 'ora' : '')}">${x ? ico(x === 'si' ? 'check' : 'x') : k + 1}</i>`)
    .join('')}</div>`;
const rafScritta = (R, k) => {
  const x = TESTI.raffica[R.L[k]];
  return `<p class="rafscorsa ${R.e[k]}">${ico(R.e[k] === 'si' ? 'check' : 'x')}<span>${esc(x.t)} <b>${esc(x.c)}</b></span></p>`;
};
const rafSchede = R =>
  `<div class="rafcat">${R.tav
    .map(
      k =>
        `<button data-a="rafC" data-v="${k}" style="--h:${COL[k % COL.length]}">${ico(RAF_K[k][1])}<b>${RAF_K[k][0]}</b></button>`,
    )
    .join('')}</div>`;
G.raffica = {
  n: 'Otto al volo',
  min: 2,
  sub: 'Otto domande, un minuto',
  cerca: 'quiz a tempo categorie domande cultura generale raffica lampo conduttore',
  ic: 'timer',
  c: '#1c7c54',
  tv: 'Scegli una categoria: otto domande prima che finisca il tempo.',
  parola: 1,
  porta: R => rafPorta(R),
  nonLegge: R => rafPersone(R), // chi risponde non può leggere
  // le squadre si preparano solo se si gioca così
  get teams() {
    return rafASq() ? 1 : 0;
  },
  tempi: { s: 'Per tutte e otto le domande', L: [45, 60, 90], base: 60 },
  how: [
    'Chi è di turno sceglie una delle categorie sulla TV: ci sono otto domande, e {tempo} per tutte.',
    'Un altro le legge ad alta voce dal suo telefono, dove vede anche le risposte, e segna giusta o sbagliata.',
    'Ogni risposta giusta è 1 punto. Vale la prima che dici: se sbagli si passa alla domanda dopo.',
    'Se non ti viene di’ «passo»: la domanda torna in fondo, se avanza tempo.',
    'A pari punti sta davanti chi ha usato meno tempo.',
    'In classifica 3 punti al primo, 2 al secondo, 1 al terzo. A squadre, 3 a ognuno della squadra che vince.',
  ],
  opz: () => {
    const sq = rafASq(),
      n = sq ? Math.max(2, S.teams.length) : presenti().length;
    return [
      [
        'Come si gioca',
        sq ? 'Risponde tutta la squadra, legge un avversario' : 'Uno alla volta, legge uno degli altri',
        seg(
          'rafM',
          [
            ['soli', 'Ognuno per sé'],
            ['sq', 'A squadre'],
          ],
          sq ? 'sq' : 'soli',
        ),
      ],
      [
        'Turni a testa',
        S.raf.g ? '' : `Per quanti siete: ${rafGiri(n) === 1 ? 'uno' : rafGiri(n)} ${sq ? 'a squadra' : 'a testa'}`,
        seg('rafG', [[0, 'Consigliati'], ...[1, 2, 3, 4].map(x => [x, x])], S.raf.g),
      ],
      inFondo([
        'Chi sceglie la categoria',
        S.raf.c ? 'La sceglie chi legge: può essere molto cattivo' : 'La sceglie chi deve rispondere',
        seg(
          'rafS',
          [
            [0, 'Chi risponde'],
            [1, 'Chi legge'],
          ],
          S.raf.c,
        ),
      ]),
      inFondo([
        'Risposta sbagliata',
        S.raf.e ? 'Ogni errore toglie 1 punto: meglio dire «passo»' : 'Non toglie niente: conviene sempre provarci',
        seg(
          'rafE',
          [
            [0, 'Niente'],
            [1, '1 in meno'],
          ],
          S.raf.e,
        ),
      ]),
    ];
  },
  init: R => {
    Object.assign(R, { aSq: rafASq(), ord: [], giri: {}, pt: {}, tm: {}, q: -1, tav: [], meno: S.raf.e, sceglie: S.raf.c });
    R.ord = mix(rafLati(R));
    R.per = rafGiri(R.ord.length);
    R.ord.forEach(i => ((R.pt[i] = 0), (R.tm[i] = 0)));
    rafNuovo(R);
  },
  fa: R =>
    R.s === 2 ? 'legge e segna' : R.s === 0 && R.cat == null ? 'sceglie la categoria' : R.s === 0 ? 'dà il via' : 'va avanti',
  inTanti: R => R.s === 0 && 'Scegliete la categoria',
  view: R => {
    if (R.s === 9) return classTView(R);
    const chi = `<div class="rafchi">${R.aSq ? '' : av(R.chi)}<b ${R.aSq ? `class="t" style="--h:${T(R.chi)?.col}"` : ''}>${N(R.chi)}</b></div>`,
      nome =
        R.cat == null
          ? ''
          : `<p class="rafnome" style="--h:${COL[R.cat % COL.length]}">${ico(RAF_K[R.cat][1])}${RAF_K[R.cat][0]}</p>`;
    if (R.s === 0 && R.cat == null)
      return `<div class="rafturno">${chi}${mid(R.sceglie ? `La categoria la sceglie <b>${N(R.ps[0])}</b>` : R.aSq ? 'Scegliete una categoria' : 'Scegli una categoria')}</div>${rafSchede(R)}${Object.values(R.giri).some(Boolean) ? classT(R, 8) : ''}`;
    if (R.s === 0)
      return `${chi}${nome}${cast(['Legge'])}${leggeView(R, rafPorta(R))}${btn('rafVia', R.resto ? 'Si riprende' : `Via, ${aParole(tempoDi('raffica'))}`, 'pri')}${R.resto ? '' : btn('rafAltra', 'Cambia categoria', 'sm')}`;
    if (R.s === 1) return `${chi}${nome}${count()}`;
    if (R.s === 2)
      return `<div class="rafturno">${chi}${nome}</div>${time()}${rafRiga(R)}${R.scorsa == null ? mid(`Legge <b>${N(R.ps[0])}</b>`, 'mu') : rafScritta(R, R.scorsa)}${row(btn('rafE1', 'Giusta', 'ok', 'si'), btn('rafE1', 'Sbagliata', '', 'no'), R.coda.length > 1 ? btn('rafE1', 'Passo', '', 'passo') : '', R.prima && segnaQui(R, rafPorta(R)) ? altro(btn('rafU', ico('undo-2') + 'Annulla l’ultima', 'sm')) : '')}`;
    const restano = rafRestano(R);
    return `<div class="rafturno">${chi}<p class="rafvoto"><b>${rafPunti(R)}</b> ${R.meno ? (rafPunti(R) === 1 ? 'punto' : 'punti') : `su ${R.L.length}`}</p></div><div class="raflista">${R.L.map(
      (i, k) => {
        const x = TESTI.raffica[i],
          com = { si: 'giusta', no: 'sbagliata' }[R.e[k]] || 'non risposta';
        return `<button class="${R.e[k] || 'nulla'}" data-a="rafX" data-v="${k}" data-tel="${esc(x.c)}: ${com}" aria-label="${esc(x.t)} ${esc(x.c)}. Segnata come ${com}. Tocca per cambiare">${ico({ si: 'check', no: 'x' }[R.e[k]] || 'minus')}<span>${esc(x.t)}<b>${esc(x.c)}</b></span></button>`;
      },
    ).join(
      '',
    )}</div>${mid(`${R.uso < R.len * 10 ? `Finite in ${rafOra(R.uso)}. ` : ''}Non siete d’accordo? Toccate la domanda per correggerla`, 'mu')}${btn('rafN', restano ? 'Avanti' : 'Chi ha vinto?', 'pri')}`;
  },
  // senza TV: a che punto è e com'è andata l'ultima; alla fine tutte le risposte
  tavola: R => {
    if (R.s === 9 || (R.s === 0 && R.cat == null)) return null;
    const cat = ['su', RAF_K[R.cat][0]];
    if (R.s === 3)
      return [
        ['p', `\u0002${rafPunti(R)}\u0003 ${R.meno ? 'punti' : `su ${R.L.length}`}`],
        ['esiti', R.L.map((i, k) => [TESTI.raffica[i].t, TESTI.raffica[i].c, R.e[k] === 'si' ? 1 : 0])],
      ];
    if (R.s < 2) return [cat, ['m', `Legge \u0002${name(R.ps[0])}\u0003`]];
    const x = R.scorsa == null ? null : TESTI.raffica[R.L[R.scorsa]];
    return [
      cat,
      ['passi', R.e.map((e, k) => e || (k === R.coda[0] ? 'ora' : ''))],
      ...(x ? [['esiti', [[x.t, x.c, R.e[R.scorsa] === 'si' ? 1 : 0]]]] : []),
    ];
  },
  tel: (R, id) => {
    if (R.s > 2)
      return R.s === 9
        ? null
        : attendi(`${name(R.chi)}: ${rafPunti(R)} ${R.meno ? 'punti' : `su ${R.L.length}`}`, 'Le risposte sono sulla TV.');
    const suoi = rafPersone(R),
      f = rafPorta(R),
      legge = !!f?.su.includes(id);
    if (R.s === 0 && R.cat == null)
      return (R.sceglie ? legge : suoi.includes(id))
        ? {
            v: 'catego',
            k: `rc${R.id}.${R.q}`,
            t: R.sceglie ? `Scegli per ${name(R.chi)}` : R.aSq ? 'Scegliete una categoria' : 'Scegli una categoria',
            b: R.tav.map(k => ['rafC', String(k), RAF_K[k][0], RAF_K[k][1], COL[k % COL.length]]),
          }
        : attendi(`Tocca a ${name(R.chi)}`, legge ? 'Tra poco leggi tu le domande.' : 'Si sceglie la categoria.');
    if (!f) return null;
    if (!legge)
      return suoi.includes(id)
        ? attendi(R.s === 2 ? 'Rispondi a voce!' : 'Pronti?', `Legge ${name(R.ps[0])}. Se non lo sai di’ «passo».`)
        : attendi(`Risponde ${name(R.chi)}`, `${RAF_K[R.cat][0]}${/[?!]$/.test(RAF_K[R.cat][0]) ? '' : '.'} Non suggerire!`);
    if (R.s < 2)
      return (
        portaPassa(f, id, [R.ps[0]]) ||
        pronto(
          R,
          'rafVia',
          '',
          `Leggi per ${name(R.chi)}`,
          'Leggi ad alta voce e segna subito. La risposta giusta è sotto la domanda.',
        )
      );
    const k = R.coda[0],
      x = TESTI.raffica[R.L[k]];
    return {
      v: 'leggi',
      k: `ra${R.id}.${R.q}.${R.mosse}`,
      n: `${k + 1} di ${R.L.length}`,
      t: x.t,
      c: x.c,
      b: [
        ['rafE1', 'si', 'Giusta', 'ok'],
        ['rafE1', 'no', 'Sbagliata', 'pri'],
      ],
      b2: [
        ...(R.coda.length > 1 ? [['rafE1', 'passo', 'Passo', '']] : []),
        ...(R.prima ? [['rafU', '', 'Annulla l’ultima', 'lieve']] : []),
      ],
    };
  },
  mio: (R, id) => classTMio(R, id),
  senza: R => {
    if (R.cat != null) portaSenza(R);
  },
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      portaTempo(R, tempoDi('raffica'));
      R.len = tempoDi('raffica');
      beep(880);
    } else if (R.s === 2) {
      rafChiude(R);
      buzz();
    }
  },
  pulisci: R => {
    if (R.s === 0 && R.cat == null) rafTavola(R);
    else if (R.s < 3 && !R.L.every(i => adatta(TESTI.raffica[i]))) {
      basta(R);
      R.q--;
      rafNuovo(R);
    }
  },
  corrNota: 'Il numero sono i punti di questa partita.',
  uscito: (R, via) => {
    if (R.s === 9) return;
    if (rafLati(R).length < 2) return start('raffica');
    if (R.s === 3) return;
    if (!rafLati(R).includes(R.chi)) {
      basta(R);
      return rafDopo(R) ? rafNuovo(R) : rafFine(R);
    }
    // se manca chi legge ne arriva un altro, e il tempo riparte da dov’era
    if (via(R.ps[0]) || rafPersone(R).includes(R.ps[0])) {
      if (R.s === 2) R.resto = Math.max(1, left());
      if (R.s > 0) basta(R);
      R.s = 0;
      R.pre = R.cam = null;
      R.ps = [chiLegge(R, rafPersone(R))];
    }
  },
};
const rafFine = R => classTFine(R);

/* azioni dei pulsanti */
Object.assign(ACT, {
  rafM: v => {
    S.raf.m = v;
  },
  rafG: v => {
    S.raf.g = +v;
  },
  rafS: v => {
    S.raf.c = +v;
  },
  rafE: v => {
    S.raf.e = +v;
  },
  rafC: k => {
    const R = S.R;
    if (R.g !== 'raffica' || R.s !== 0 || R.cat != null || !R.tav.includes(+k)) return;
    R.cat = +k;
    R.L = rafPesca(R.cat);
    R.e = R.L.map(() => null);
    R.coda = R.L.map((_, i) => i);
    R.mosse = 0;
    beep(620, 0.12);
  },
  rafAltra: () => {
    const R = S.R;
    if (R.s !== 0 || R.resto) return;
    S.used.raffica = S.used.raffica.filter(i => !R.L.includes(i)); // non le ha viste nessuno
    R.cat = null;
  },
  rafVia: () => {
    const R = S.R;
    if (R.s !== 0 || R.cat == null || mancaTel(R)) return;
    R.s = 1;
    clock(3);
  },
  rafE1: e => {
    const R = S.R;
    if (R.g !== 'raffica' || R.s !== 2 || (e === 'passo' && R.coda.length < 2)) return;
    R.prima = [[...R.e], [...R.coda], R.scorsa];
    R.mosse++;
    const k = R.coda.shift();
    if (e === 'passo') {
      R.coda.push(k);
      return void beep(420, 0.08);
    }
    R.e[k] = e;
    R.scorsa = k;
    e === 'si' ? good() : buzz();
    if (!R.coda.length) rafChiude(R);
  },
  rafU: () => {
    const R = S.R;
    if (R.s !== 2 || !R.prima) return;
    [R.e, R.coda, R.scorsa] = R.prima;
    R.prima = null;
    R.mosse++;
  },
  rafX: k => {
    const R = S.R;
    if (R.s === 3) R.e[+k] = R.e[+k] === 'si' ? 'no' : 'si';
  },
  rafN: () => {
    const R = S.R;
    if (R.s !== 3) return;
    R.pt[R.chi] = rafDel(R, R.chi);
    R.tm[R.chi] = (R.tm[R.chi] || 0) + R.uso;
    R.giri[R.chi] = (R.giri[R.chi] || 0) + 1;
    // la categoria giocata lascia il posto a una nuova
    S.raf.via.push(R.cat);
    R.tav = R.tav.filter(k => k !== R.cat);
    rafDopo(R) ? rafNuovo(R) : rafFine(R);
  },
});
