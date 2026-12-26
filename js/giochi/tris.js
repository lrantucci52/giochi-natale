// Gioco: Tris. Due persone o due squadre: gioca il capitano. Chi gioca: js/tv/sfidanti.js.
// R.c le nove caselle (null, 0 o 1: il lato di R.sq), R.fila le mosse in ordine, R.t chi tocca, R.nr quale tris, R.pt i tris vinti.
// S.tris.m: al meglio di 3, 5, 7, oppure 0 senza fine. S.tris.tre: ognuno tiene solo tre segni, al quarto sparisce il suo più vecchio.
const TRIS_FILE = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const trisServe = R => (R.m ? (R.m + 1) / 2 : 0); // quanti tris bastano per vincere la partita
// il segno che sta per sparire: il più vecchio di chi tocca, se ne ha già tre
const trisVecchio = R => {
  const L = R.fila.filter(i => R.c[i] === R.t);
  return R.tre && R.s === 'gioco' && L.length > 2 ? L[0] : null;
};
// il campo in una riga, «casella:lato» in ordine di mossa e poi a chi tocca: serve a tornare indietro di una mossa (js/tv/correggi.js)
const trisStato = R => `${R.fila.map(i => `${i}:${R.c[i]}`).join()}/${R.t}`;
const trisNuovo = R => {
  R.storia = [];
  R.nr++;
  Object.assign(R, { s: 'gioco', c: Array(9).fill(null), fila: [], linea: null, t: R.nr % 2 });
  R.mosse++;
  clock(tempoDi('tris'));
};
const trisPartita = R => {
  Object.assign(R, { sq: mix(R.sel), m: S.tris.m, tre: S.tris.tre, pt: [0, 0], pari: 0, nr: -1, mosse: 0, vince: null });
  trisNuovo(R);
};
const trisFine = R => {
  const [a, b] = R.pt;
  R.vince = a === b ? null : a > b ? 0 : 1;
  R.s = 'fine';
  basta(R);
  if (R.vince == null) return;
  give([R.sq[R.vince]], 2);
  vittoria();
};
const trisMossa = (R, i) => {
  if (R.g !== 'tris' || R.s !== 'gioco' || !Number.isInteger(i) || i < 0 || i > 8 || R.c[i] != null) return;
  (R.storia ||= []).push(trisStato(R));
  const via = trisVecchio(R);
  if (via != null) {
    R.c[via] = null;
    R.fila = R.fila.filter(x => x !== via);
  }
  R.c[i] = R.t;
  R.fila.push(i);
  R.mosse++;
  R.linea = TRIS_FILE.find(L => L.every(k => R.c[k] === R.t)) || null;
  if (R.linea) {
    R.pt[R.t]++;
    if (R.pt[R.t] === trisServe(R)) return trisFine(R);
    good();
  } else if (R.c.includes(null)) {
    beep(R.t ? 520 : 660, 0.12);
    R.t = 1 - R.t;
    return clock(tempoDi('tris'));
  } else {
    R.pari++;
    beep(200, 0.35, 'sine', 0.3);
  }
  R.s = 'esito';
  clock(4);
};
const TRIS_SEGNI = ['<path d="M24 24 76 76M76 24 24 76"/>', '<circle cx="50" cy="50" r="28"/>'];
const trisSegno = (k, c = '') => `<svg class="segno s${k} ${c}" viewBox="0 0 100 100" aria-hidden="true">${TRIS_SEGNI[k]}</svg>`;
// tra squadre ogni segno ha il colore della sua squadra; tra persone rosso e blu
const trisColori = R => (R.sq.every(T) ? R.sq.map(col) : null);
const trisCampo = R => {
  const vecchio = trisVecchio(R);
  return `<div class="tris">${R.c
    .map((x, i) =>
      x == null
        ? R.s === 'gioco'
          ? `<button data-a="trisT" data-v="${i}" aria-label="Casella ${i + 1}"></button>`
          : '<span></span>'
        : `<span class="${R.linea ? (R.linea.includes(i) ? 'vinta' : 'spenta') : ''}" role="img" aria-label="Casella ${i + 1}: ${N(R.sq[x])}">${trisSegno(x, i === vecchio ? 'via' : '')}</span>`,
    )
    .join('')}</div>`;
};
const trisLato = (R, k) =>
  `<div class="lato ${R.s === 'gioco' && R.t === k ? 'tocca' : ''}">${trisSegno(k)}<b>${N(R.sq[k])}</b>${T(R.sq[k]) ? `<small>${N(capo(R.sq[k]))}</small>` : ''}<p class="n">${R.pt[k]}</p></div>`;

G.tris = {
  n: 'Tris',
  min: 2,
  prep: 1,
  sub: 'Tre in fila, uno contro uno',
  cerca: 'filetto croce cerchio x o tre in fila',
  ic: 'tris',
  capi: 1,
  c: '#e0559a',
  tv: 'Mettete tre segni in fila prima dell’altro.',
  tempi: { s: 'Per fare la mossa', L: [10, 20, 30], base: 20 },
  how: [
    'Giocano due persone, o due squadre con il capitano. Il campo è sulla TV e sul telefono di chi gioca: tocca la casella solo chi è di turno.',
    'Vince il tris chi mette tre segni in fila. Se il tempo finisce, la mossa esce a caso.',
    'Il pareggio non conta e si rigioca. A ogni tris comincia l’altro.',
    'Con «Solo tre segni» ognuno ne tiene tre: quando mette il quarto sparisce il suo più vecchio, che si vede sbiadito. Così non si pareggia mai.',
    '2 punti in classifica a chi vince la partita. Senza fine, si chiude quando volete e vince chi è avanti.',
  ],
  opz: () => [
    [
      'Quanto si gioca',
      S.tris.m ? `Vince chi arriva a ${(S.tris.m + 1) / 2}` : 'Si segna il punteggio finché volete',
      seg(
        'trisM',
        [
          [3, 'Al meglio di 3'],
          [5, 'Di 5'],
          [7, 'Di 7'],
          [0, 'Senza fine'],
        ],
        S.tris.m,
      ),
    ],
    [
      'Come si gioca',
      S.tris.tre ? 'Al quarto segno sparisce il tuo più vecchio: niente pareggi' : 'Il tris di sempre',
      seg(
        'trisR',
        [
          [0, 'Classico'],
          [1, 'Solo tre segni'],
        ],
        S.tris.tre,
      ),
    ],
  ],
  corrNota: 'Il numero sono i tris vinti.',
  corr: R => [
    ...(R.s === 'gioco' && R.storia?.length
      ? [
          {
            k: 'campo',
            id: '-',
            nome: 'Ultima mossa',
            sotto: `Di ${name(R.sq[1 - R.t])}`,
            tasto: [R.storia.at(-1), 'Riprendila'],
          },
        ]
      : []),
    ...(['gioco', 'esito'].includes(R.s)
      ? [0, 1].map(i => ({
          k: 'vinti',
          id: String(i),
          v: R.pt[i],
          min: 0,
          max: trisServe(R) ? trisServe(R) - 1 : 99,
          nome: name(R.sq[i]),
          cosa: 'tris vinti',
        }))
      : []),
  ],
  corrFa: (R, k, id, v) => {
    if (k === 'vinti') {
      const prima = R.pt[id];
      R.pt[id] = +v;
      return prima;
    }
    if (R.s !== 'gioco') return;
    const prima = trisStato(R),
      [mosse, t] = v.split('/');
    R.c = Array(9).fill(null);
    R.fila = mosse
      ? mosse.split(',').map(x => {
          const [i, k] = x.split(':').map(Number);
          R.c[i] = k;
          return i;
        })
      : [];
    R.t = +t;
    const da = R.storia.indexOf(v);
    if (da >= 0) R.storia.length = da;
    else R.storia.push(prima); // rimessa la mossa ripresa
    R.mosse++;
    return prima;
  },
  init: R => {
    sfidaInit(R, 2);
    if (R.sel.length < 2) R.sel = draw('tris', 2);
  },
  view: R => {
    if (R.s === 'set') return `${sfidaView(R)}${R.sel.length > 1 ? btn('trisV', 'Si gioca', 'pri') : ''}`;
    const [a, b] = R.sq,
      chi = N(R.sq[R.t]),
      serve = trisServe(R),
      sopra =
        R.s === 'gioco'
          ? `<div class="row"><p class="mid">Tocca a <b>${chi}</b></p><b class="mid cifre" id="clock" role="timer">${left()}</b></div>`
          : R.s === 'esito'
            ? big(R.linea ? `Tris di ${chi}!` : 'Pareggio: si rigioca', 'l')
            : big(R.vince == null ? `Pari tra ${NN([a, b])}` : `Vince ${N(R.sq[R.vince])}!`),
      sotto =
        R.s === 'fine'
          ? row(
              btn('trisV', 'Rivincita', 'pri'),
              btn('next', 'Cambia chi gioca'),
              S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso') : btn('go', 'Tutti i giochi', '', 'home'),
            )
          : R.s === 'esito'
            ? btn('trisA', 'Avanti', 'pri')
            : R.m
              ? ''
              : btn('trisB', 'Chiudi la partita', 'sm');
    return `${sopra}<div class="trisboard"${trisColori(R) ? ` style="--s0:${trisColori(R)[0]};--s1:${trisColori(R)[1]}"` : ''}>${trisLato(R, 0)}${trisCampo(R)}${trisLato(R, 1)}</div>${mid(
      R.m ? `Al meglio di ${R.m}: vince chi arriva a ${serve}` : `Tris numero ${R.nr + 1 - R.pari}, senza fine`,
      'mu',
    )}${sotto}`;
  },
  fa: R => R.s === 'gioco' && 'sceglie la casella',
  tel: (R, id) => {
    if (R.s === 'set') return null;
    const l = latoDi(R, id);
    if (!l)
      return attendi(
        R.s === 'fine' ? 'Tris' : `${name(R.sq[0])} contro ${name(R.sq[1])}`,
        `${R.pt[0]} a ${R.pt[1]}. Guarda la TV.`,
      );
    const k = R.sq.indexOf(l),
      mio = capo(l) === id,
      va = R.s === 'gioco' && mio && R.t === k,
      vince = R.s === 'fine' ? R.vince : R.linea ? R.t : null,
      t =
        R.s === 'gioco'
          ? va
            ? 'Tocca a te'
            : `Tocca a ${name(R.t === k && T(l) ? capo(l) : R.sq[R.t])}`
          : vince == null
            ? R.s === 'fine'
              ? 'Pari!'
              : 'Pareggio'
            : vince === k
              ? R.s === 'fine'
                ? 'Hai vinto!'
                : 'Tris!'
              : `${R.s === 'fine' ? 'Ha vinto' : 'Tris di'} ${name(R.sq[vince])}`;
    return {
      v: 'tris',
      k: `tr${R.id}.${R.nr}.${R.mosse}`,
      t,
      s: `${T(l) ? name(l) : 'Tu'} ${R.pt[k]}, ${name(R.sq[1 - k])} ${R.pt[1 - k]}`,
      io: k,
      c: R.c,
      cl: trisColori(R) || undefined,
      li: R.linea,
      ve: trisVecchio(R),
      ...(va ? { na: 'trisT', o: R.c.flatMap((x, i) => (x == null ? [[i, '']] : [])) } : { lib: 1 }),
    };
  },
  uscito: sfidaUscito,
  end: R => {
    if (R.s === 'esito') return trisNuovo(R);
    const L = R.c.flatMap((x, i) => (x == null ? [i] : []));
    say('Tempo scaduto: mossa a caso');
    trisMossa(R, L[rnd(L.length)]);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  trisM: v => {
    S.tris.m = +v;
  },
  trisR: v => {
    S.tris.tre = +v;
  },
  trisV: () => {
    if (!sfidaPochi(S.R)) trisPartita(S.R);
  },
  trisT: v => trisMossa(S.R, +v),
  trisA: () => {
    if (S.R.s === 'esito') trisNuovo(S.R);
  },
  trisB: () => trisFine(S.R),
});
