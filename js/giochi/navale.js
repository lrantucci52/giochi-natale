// Gioco: Battaglia navale. Ogni lato spara a quello dopo. Regole delle navi: js/comune/flotta.js. Chi gioca: js/tv/sfidanti.js.
// R.navi le flotte, R.tiri i colpi ricevuti da ogni lato, R.t di chi è il turno, R.n quale tiro del turno, R.f tira | esito.
const FORMATI = [
  { n: 'Veloce', lato: 8, navi: Flotta.tipi },
  { n: 'Classica', lato: 10, navi: Flotta.tipi },
];
const navVede = (R, b, tutto) => Flotta.stato(R.navi[b], R.tiri[b], R.lato, tutto);
const navGiu = (R, b) => !navVede(R, b, true).includes('n');
const navTurno = R => R.sq[R.t];
const navGriglia = (R, b, tocca, tutto) => {
  const g = navVede(R, b, tutto),
    n = R.lato,
    nome = { '.': 'libera', a: 'acqua', c: 'colpita', f: 'affondata', n: 'nave' };
  // le navi affondate si vedono intere; alla fine si vedono tutte
  const giu = Flotta.giu(R.navi[b], R.tiri[b], n),
    navi = R.navi[b]
      .map((x, k) =>
        tutto || giu.includes(k)
          ? `<b class="nave ${giu.includes(k) ? 'giu' : ''}" style="${Flotta.area(x)}">${Flotta.svg(k, x[3])}</b>`
          : '',
      )
      .join('');
  return `<div class="mare" style="--n:${n}"><i></i>${[...'ABCDEFGHIJ'.slice(0, n)].map(x => `<i>${x}</i>`).join('')}${[...g]
    .map(
      (x, i) =>
        `${i % n ? '' : `<i>${i / n + 1}</i>`}${tocca && x === '.' ? `<button class="o-" data-a="navT" data-v="${i}" aria-label="Spara in ${Flotta.nome(i, n)}"></button>` : `<span class="${x === '.' ? 'o-' : x} ${R.ult?.b === b && R.ult.i === i ? 'ult' : ''}" role="img" aria-label="${Flotta.nome(i, n)} ${nome[x]}"></span>`}`,
    )
    .join('')}${navi}</div>${Flotta.fila(giu)}`;
};
// quanti tiri può avere chi è di turno: finché colpisce, uno solo, oppure a salve (tanti quante navi ha ancora a galla)
const navTiri = R =>
  ({ fino: R.lato * R.lato, uno: 1 })[S.nav.tira] ||
  Math.max(1, R.navi[navTurno(R)].length - Flotta.giu(R.navi[navTurno(R)], R.tiri[navTurno(R)], R.lato).length);
const navAvanti = R => {
  R.ult = null;
  if (R.vinti.length) {
    // la prima flotta tutta affondata chiude la partita
    R.s = 'fine';
    basta(R);
    give(R.vinti, 3);
    vittoria();
    return;
  }
  if (R.ancora) {
    R.ancora = 0;
    R.n++;
  } else {
    R.n = 1;
    R.t = (R.t + 1) % R.sq.length;
  }
  if (R.n === 1) R.max = navTiri(R);
  R.f = 'tira';
  R.m = ++R.mosse;
  clock(tempoDi('navale'));
};
const navSpara = (R, i) => {
  const a = navTurno(R),
    b = dopo(R, a),
    tiri = R.tiri[b];
  if (R.s !== 'gioco' || R.f !== 'tira' || !Number.isInteger(i) || i < 0 || i >= R.lato * R.lato || tiri.includes(i)) return;
  tiri.push(i);
  const x = navVede(R, b)[i];
  R.ult = { b, i, x, k: R.navi[b].findIndex(n => Flotta.celle(n).some(([p, q]) => q * R.lato + p === i)) };
  R.f = 'esito';
  R.pen = x === 'f' ? unoDi(TESTI.penitenze).t : '';
  if (navGiu(R, b)) R.vinti.push(a);
  R.ancora = (x !== 'a' || S.nav.tira === 'salve') && R.n < R.max && !navGiu(R, b) ? 1 : 0;
  if (x === 'a') beep(200, 0.4, 'sine', 0.3);
  else scoppio(x === 'c' ? 0.45 : 1.1);
  if (x === 'f')
    basta(R); // c'è una penitenza: si va avanti quando siete pronti
  else clock(3);
};
const navPronte = R => R.sq.every(i => R.vis[i]);

G.navale = {
  n: 'Battaglia navale',
  min: 2,
  prep: 1,
  sub: 'Affondate la flotta',
  cerca: 'navi squadre griglia',
  ic: 'ship',
  capi: 1,
  c: '#1a78e6',
  tv: 'Dite una casella e affondate la flotta avversaria.',
  tempi: { s: 'Per scegliere dove sparare', L: [15, 30, 60], base: 30 },
  how: [
    'Il capitano di ogni squadra trascina le navi dove vuole, e le gira toccandole. Può anche mischiarle a caso. Senza telefono le mette la TV e non le vede nessuno.',
    'A turno si dice una casella, per esempio C4. Il capitano la tocca sul telefono; se non ce l’ha, la toccate sulla TV.',
    'Chi colpisce tira ancora, finché non fa acqua. Poi tocca agli altri.',
    'Chi si fa affondare una nave fa una mini penitenza.',
    'Vince subito chi affonda per primo tutta la flotta.',
  ],
  opz: () => [
    [
      'I tiri',
      {
        fino: 'Chi colpisce tira ancora, finché non sbaglia',
        uno: 'Uno a testa, che si colpisca o no',
        salve: 'Ogni turno tanti tiri quante navi avete ancora a galla',
      }[S.nav.tira],
      seg(
        'navC',
        [
          ['fino', 'Finché colpisce'],
          ['uno', 'Uno'],
          ['salve', 'A salve'],
        ],
        S.nav.tira,
      ),
    ],
    [
      'Le navi',
      S.nav.largo ? 'Tra due navi c’è sempre un po’ di mare' : 'Si possono mettere anche attaccate',
      seg(
        'navL',
        [
          [0, 'Possono toccarsi'],
          [1, 'Non si toccano'],
        ],
        S.nav.largo,
      ),
    ],
  ],
  init: R => {
    sfidaInit(R, 4);
    R.fmt = 0;
  },
  view: R => {
    if (R.s === 'set')
      return `<div class="due pari">${sfidaView(R)}<div class="blocco"><h3>Quanto lunga?</h3>${seg(
        'navF',
        FORMATI.map((x, i) => [i, `${x.n}, ${x.lato} × ${x.lato}`]),
        R.fmt,
      )}${Flotta.fila([])}<p class="mu">Portaerei, corazzata, incrociatore, sottomarino e cacciatorpediniere</p></div></div>${R.sel.length > 1 ? btn('navM', 'Mettete le navi', 'pri') : ''}`;
    if (R.s === 'navi') {
      const ok = navPronte(R);
      return `${big(ok ? 'Tutti pronti' : 'I capitani mettono le navi', 'l')}${ok ? '' : mid('Dal telefono, in segreto', 'mu')}<div class="row">${R.sq.map(i => latoTag(i, R.vis[i] ? ico('check') : '')).join('')}</div>${btn('navV', ok ? 'Si comincia' : 'Comincia lo stesso', ok ? 'pri' : '')}`;
    }
    const a = navTurno(R),
      b = R.s === 'gioco' && dopo(R, a),
      mari = tocca =>
        `<div class="mari n${R.sq.length}">${R.sq.map(i => `<div class="${i === b ? 'mira' : ''}"><p style="--h:${col(i)}"><span class="pallino"></span>${N(i)}</p>${navGriglia(R, i, tocca && i === b, R.s === 'fine')}</div>`).join('')}</div>`;
    if (R.s === 'fine') return `${mid('Vince', 'mu')}${big(NN(R.vinti))}${mari()}${again('Altra partita')}`;
    if (R.f === 'esito') {
      const u = R.ult;
      return `${big({ a: 'Acqua', c: 'Colpito!', f: 'Affondata!' }[u.x], 'l')}${mid(`${N(a)} ha ${u.x === 'f' ? `affondato ${Flotta.nomi[u.k]}` : 'sparato'} in ${Flotta.nome(u.i, R.lato)}${R.ancora ? ' e tira ancora' : ''}${R.pen ? `. Mini penitenza per <b>${N(b)}</b>: ${R.pen}` : ''}`)}${mari()}${btn('navA', 'Avanti', 'pri')}`;
    }
    return `<div class="row"><p class="mid"><b>${N(a)}</b> spara a <b>${N(b)}</b>${S.nav.tira === 'salve' ? (R.max > 1 ? `, tiro ${R.n} di ${R.max}` : '') : R.n > 1 ? ': ha colpito e tira ancora' : ''}</p><b class="mid cifre" id="clock" role="timer">${left()}</b></div>${mari(true)}`;
  },
  tel: (R, id) => {
    const a = latoDi(R, id),
      mio = a && capo(a) === id;
    if (!a || R.s === 'set') return null;
    if (R.s === 'navi')
      return mio
        ? {
            v: 'flotta',
            k: 'nf' + R.id,
            n: R.lato,
            tipi: FORMATI[R.fmt].navi,
            largo: S.nav.largo,
            navi: R.navi[a],
            my: R.vis[a] ? R.navi[a] : null,
          }
        : { v: 'attesa', t: 'Quasi pronti', s: `${name(capo(a))} mette le navi della squadra.` };
    if (R.s !== 'gioco') return null;
    const t = navTurno(R),
      b = dopo(R, t);
    if (mio && a === t && R.f === 'tira')
      return {
        v: 'mira',
        k: `nt${R.id}.${R.m}`,
        n: R.lato,
        g: navVede(R, b),
        giu: Flotta.giu(R.navi[b], R.tiri[b], R.lato).map(k => [k, R.navi[b][k], 1]),
        t: `Spara a ${name(b)}`,
        s: R.n > 1 && S.nav.tira !== 'salve' ? 'Avete colpito: sparate ancora.' : 'Scegliete insieme la casella.',
      };
    const u = R.f === 'esito' && R.ult,
      x = u && { a: 'Acqua', c: 'Colpito!', f: 'Affondata!' }[u.x];
    return {
      v: 'attesa',
      t: x || (a === t ? 'Tocca alla tua squadra' : a === b ? 'Sparano a voi' : 'Battaglia navale'),
      s: 'Guarda la TV.',
    };
  },
  // senza TV: le griglie di tutti, con il bersaglio in evidenza. Le navi intere si vedono solo affondate, o alla fine
  tavola: R => {
    if (R.s === 'navi')
      return [['p', navPronte(R) ? 'Tutti pronti' : 'I capitani mettono le navi'], Tavola.lati(R, i => (R.vis[i] ? '✓' : '…'))];
    const fine = R.s === 'fine',
      a = navTurno(R),
      b = !fine && dopo(R, a),
      u = R.f === 'esito' && !fine && R.ult,
      mari = [
        'mari',
        R.lato,
        R.sq.map(i => {
          const giu = Flotta.giu(R.navi[i], R.tiri[i], R.lato);
          return [
            name(i),
            col(i),
            i === b ? 1 : 0,
            navVede(R, i, fine),
            R.navi[i].flatMap((x, k) => (giu.includes(k) || fine ? [[k, x, giu.includes(k) ? 1 : 0]] : [])),
            u && u.b === i ? u.i : -1,
          ];
        }),
      ];
    if (fine) return [['vince', 'Vince', names(R.vinti), []], mari];
    return [
      [
        'p',
        u
          ? `\u0002${name(a)}\u0003 in ${Flotta.nome(u.i, R.lato)}${u.x === 'f' ? `: giù ${Flotta.nomi[u.k]}` : ''}${R.ancora ? ', e tira ancora' : ''}`
          : `\u0002${name(a)}\u0003 spara a \u0002${name(b)}\u0003`,
      ],
      ...(R.pen && u
        ? [
            [
              'carta',
              [
                ['m', `Mini penitenza per ${name(b)}`],
                ['t', R.pen],
              ],
            ],
          ]
        : []),
      mari,
    ];
  },
  mio: (R, id) => (R.s === 'fine' ? finita(R.vinti, latoDi(R, id)) : null),
  fa: R => R.s === 'gioco' && 'spara',
  suo: R => (R.s === 'gioco' && R.f === 'tira' ? [[capo(navTurno(R)), 'navT']] : []),
  ruolo: (R, id) => {
    const a = latoDi(R, id);
    return a && R.s === 'gioco'
      ? { b: 'la nostra flotta', l: 'La vostra flotta', w: '', gr: [R.lato, navVede(R, a, true), R.navi[a]] }
      : null;
  },
  voto: (R, id, k, v) => {
    const a = latoDi(R, id);
    if (!a || capo(a) !== id) return;
    if (k === 'nf' + R.id && R.s === 'navi' && Flotta.ok(v, R.lato, FORMATI[R.fmt].navi, S.nav.largo)) {
      R.navi[a] = v;
      R.vis[a] = true;
    }
    if (R.s === 'gioco' && k === `nt${R.id}.${R.m}` && navTurno(R) === a) navSpara(R, v);
  },
  uscito: sfidaUscito,
  end: R => {
    if (R.f === 'esito') return navAvanti(R);
    const g = navVede(R, dopo(R, navTurno(R)));
    const L = [...g].map((x, i) => (x === '.' ? i : -1)).filter(i => i >= 0);
    say('Tempo scaduto: colpo a caso');
    navSpara(R, L[rnd(L.length)]);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  navC: v => {
    S.nav.tira = v;
  },
  navL: v => {
    S.nav.largo = +v;
  },
  navF: v => {
    S.R.fmt = +v;
  },
  navM: () => {
    const R = S.R,
      f = FORMATI[R.fmt];
    if (sfidaPochi(R)) return;
    Object.assign(R, { sq: mix(R.sel), lato: f.lato, navi: {}, tiri: {}, vis: {}, vinti: [], mosse: 0, s: 'navi' });
    for (const i of R.sq) {
      R.navi[i] = Flotta.caso(f.lato, f.navi, S.nav.largo);
      R.tiri[i] = [];
      R.vis[i] = !capoTel(i);
    }
    if (navPronte(R)) ACT.navV();
  },
  navV: () => {
    const R = S.R;
    Object.assign(R, { s: 'gioco', t: -1, n: 1, ancora: 0 });
    navAvanti(R);
  },
  navT: v => navSpara(S.R, +v),
  navA: () => navAvanti(S.R),
});
