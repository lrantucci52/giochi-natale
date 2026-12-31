// Gioco: Sintonia. Come è fatto un gioco: vedi js/tv/partita.js. Le coppie: js/testi/sintonia.js, { a: a sinistra, b: a destra }.
// Uno vede dov'è il bersaglio tra due estremi e dà un indizio; la sua squadra sposta la lancetta; le altre dicono se il centro è più a sinistra
// o più a destra. Il bersaglio sta solo sul telefono di chi dà l'indizio, mai sulla TV prima di scoprirlo.
// R.s: 0 chi dà l'indizio, 1 sceglie la coppia, 2 vede il bersaglio e dà l'indizio, 3 si sposta la lancetta, 4 si sta per fermare,
// 5 ferma: sinistra o destra, poi si scopre, 6 com'è andata, 9 fine.
// R.t il centro del bersaglio e R.lan la lancetta, in decimi di grado (js/comune/quadrante.js); R.w quanto è largo ogni spicchio.
// R.tv in questo turno il bersaglio si vede sulla TV per qualche secondo, con gli altri girati, e poi si copre: chi gioca senza telefoni, o chi lo sceglie.
// R.occhi: 0 da vedere, 1 ci si gira, 2 scoperto, 3 di nuovo coperto. R.ult chi ha dato l'indizio nel turno prima.
// R.su il telefono che ha in mano chi dà l'indizio; R.lr { squadra: 's' | 'd' }; R.esito { v: quanto vale, d: { squadra: punti } }.
// R.ins si gioca tutti insieme: R.carte quante coppie, R.fatte quelle giocate, R.tot i punti.
const sinPochi = () => {
    const n = veri().filter(p => !p.off).length;
    return n === 2 || n === 3;
  },
  // in due o tre le squadre non si possono fare: si gioca tutti insieme
  sinInsieme = () => S.sin.m === 'insieme' || sinPochi(),
  sinSquadre = () => S.teams.filter(t => team(t.id).length > 1),
  sinK = R => `si${R.id}.${R.q}`,
  // chi sposta la lancetta: i compagni di chi ha dato l'indizio
  sinGira = R => (R.ins ? here() : team(R.team)).filter(p => p.id !== R.ps[0]),
  // chi dice sinistra o destra: le altre squadre, allo spareggio solo quelle che lo giocano
  sinAltri = R => (R.ins || !R.lato ? [] : sinSquadre().filter(t => t.id !== R.team && (!R.spa || R.spa.includes(t.id)))),
  sinPorta = R =>
    porta(
      [R.ps[0]],
      sinGira(R).map(p => p.id),
    ),
  // il bersaglio si vede sulla TV: scelto prima della partita, o perché non c'è nemmeno un telefono
  sinSullaTv = () => S.sin.dove === 'tv' || !anyTel(),
  // chi ha il telefono può prendersi il turno finché non è cominciato; dopo un centro in rimonta tocca a un altro
  sinPuo = (R, id) => R.s === 0 && sinGira(R).some(p => p.id === id) && !(R.ancora && id === R.ult),
  // il telefono che in questo momento può mostrare il bersaglio
  sinSu = R => {
    const su = sinPorta(R)?.su[0];
    return su && su === R.su ? su : null;
  };
// in prova si vede tutto anche con un telefono solo: l'indizio lo dà una persona d'esempio, la lancetta la sposta chi c'è davvero
const sinChiDa = (R, L) => {
  const finte = S.prova && L.some(p => tel(p.id)) ? L.filter(p => p.f) : [],
    altri = R.ancora ? L.filter(p => p.id !== R.ps[0]) : [];
  return fair('sintonia', finte.length ? finte : altri.length ? altri : L);
};
const sinCarta = R => {
  Object.assign(R, {
    due: [deal('sintonia'), deal('sintonia')],
    t: rnd(Quadrante.FINE + 1),
    lan: 900,
    ind: '',
    lr: {},
    esito: null,
  });
  R.i = R.due[0];
  R.resto = 0;
  basta(R);
};
const sinNuovo = (R, sq, ancora) => {
  if (ancora) R.ancora = 1;
  R.ult = R.ps?.[0];
  for (const t of sinSquadre()) {
    if (!R.ord.includes(t.id)) R.ord.push(t.id);
    R.pt[t.id] ??= 0;
  }
  Object.assign(R, { q: R.q + 1, s: 0, team: sq, spin: 1, su: null, pre: null, cam: null, cambi: 0, tv: 0, occhi: 0 });
  R.ps = [sinChiDa(R, R.ins ? here() : team(sq))];
  R.ancora = ancora ? 1 : 0;
  sinCarta(R);
};
// a chi tocca dopo: la prossima squadra nell'ordine estratto, tra quelle in L
const sinDopo = (R, L) => {
  const ids = L.map(t => t.id),
    i = R.ord.indexOf(R.team);
  return [...R.ord.slice(i + 1), ...R.ord.slice(0, i + 1)].find(x => ids.includes(x)) || ids[0];
};
// dopo questo turno: { w: chi ha vinto } | { spa: squadre pari } | { team, ancora }
const sinPoi = R => {
  if (R.ins) return R.fatte < R.carte ? {} : { w: [] };
  const L = sinSquadre(),
    pt = t => R.pt[t.id] || 0,
    prime = X => {
      const m = Math.max(...X.map(pt));
      return X.filter(t => pt(t) === m).map(t => t.id);
    };
  if (R.spa) {
    const pari = L.filter(t => R.spa.includes(t.id)),
      manca = pari.filter(t => !R.spaF.includes(t.id));
    if (!pari.length) return { w: prime(L) };
    if (manca.length && pari.length > 1) return { team: sinDopo(R, manca) };
    const w = prime(pari);
    return w.length > 1 ? { spa: w } : { w };
  }
  const w = prime(L);
  if (L.some(t => pt(t) >= R.max)) return w.length > 1 ? { spa: w } : { w };
  if (R.rec && R.esito?.v === 4 && L.some(t => t.id === R.team) && !w.includes(R.team)) return { team: R.team, ancora: 1 };
  return { team: sinDopo(R, L) };
};
const sinFerma = R => {
  basta(R);
  R.s = 5;
  R.resto = 0;
  Lancetta.chi = null;
  beep(520, 0.12);
  // in prova le squadre d'esempio scelgono da sole
  if (S.prova) for (const t of sinAltri(R)) if (!conTel(team(t.id)).length) R.lr[t.id] = rnd(2) ? 's' : 'd';
};
const sinValore = R => Quadrante.punti(R.lan, R.t, R.w);
// i punti che si prendono davvero: tutti insieme il centro ne vale 3, più una coppia
const sinPresi = R => (R.ins && R.esito.v === 4 ? 3 : R.esito.v);
const SIN_FINE = [
  [3, 'Vi leggete nel pensiero'],
  [2.2, 'Vi finite le frasi a vicenda'],
  [1.5, 'C’è intesa, si vede'],
  [0.8, 'Ogni tanto vi capite'],
  [0, 'Ma vi conoscete?'],
];
const SIN_LATO = { s: 'a sinistra', d: 'a destra' };

/* pezzi della schermata */
const sinChi = () => {
  const R = S.R,
    c = Lancetta.chi;
  if (P(c)) return `${av(c)}<span>La sposta <b>${N(c)}</b></span>`;
  // chi può spostarla dal telefono lo dice già la riga accanto
  return R.g === 'sintonia' && conTel(sinGira(R)).some(attivo) ? '' : `<span>Trascinate la lancetta</span>`;
};
// quanto tempo c'è per girarsi. Quanto resta scoperto il bersaglio è R.vedi, scelto prima: 0 finché chi guarda non lo copre
const SIN_GIRATI = 4;
const sinCopri = R => {
  basta(R);
  R.occhi = 3;
  beep(880, 0.35); // si può tornare a guardare
};
const sinIndizio = R => (R.ind ? `<p class="sinind ${R.ind.length > 26 ? 'lungo' : ''}">«${esc(R.ind)}»</p>` : '');
// il quadrante con i due estremi. Il bersaglio entra nella pagina solo quando si scopre
const sinQuadro = (R, coppia = true) => {
  const x = tx(R),
    // sulla TV solo a risultato, o per i pochi secondi in cui gli altri sono girati. Mai in pausa
    ora = R.s === 2 && R.tv && R.occhi === 2 && !inPausa(),
    su = R.s >= 6 || ora,
    // mentre si muove, dove sta la lancetta lo scrive Lancetta: se qui non cambia niente, la pagina non si ridisegna
    n = R.s === 3 || R.s === 4 ? 900 : R.lan;
  return `<div class="sinquadro ${su ? 'aperto' : ''}"><div id="sinq" class="${R.s === 3 || R.s === 4 ? 'viva' : ''}">${Quadrante.svg({ n, ...(su ? { t: R.t, w: R.w, ins: R.ins, ...(ora ? {} : { vale: sinPresi(R), nuovo: Date.now() - R.quando < 2500 }) } : {}) })}</div>${
    coppia ? `<div class="sinest"><b>${esc(x.a)}</b><b>${esc(x.b)}</b></div>` : ''
  }</div>`;
};
const sinLatoTv = (R, t) => {
  const v = R.lr[t.id],
    // con due squadre la scelta è davanti a tutti, come nella scatola; in di più si vede solo chi ha deciso, se no si copia
    vedi = sinSquadre().length < 3;
  return `<div class="sinsc" style="--h:${t.col}"><span class="chip nudo t">${esc(t.name)}${v ? ico('check') : ''}</span>${btn('sinLato', ico('arrow-left') + 'Sinistra', vedi && v === 's' ? 'ok' : '', `${t.id}|s`)}${btn('sinLato', 'Destra' + ico('arrow-right'), vedi && v === 'd' ? 'ok' : '', `${t.id}|d`)}${vedi && v ? `<b class="sindetto">${SIN_LATO[v]}</b>` : ''}</div>`;
};
const sinPunti = R => (R.esito ? R.esito.d : {});
const sinSq = (R, t, gente) => {
  const su = R.s < 9 ? t.id === R.team : R.w9?.includes(t.id),
    L = team(t.id),
    n = R.pt[t.id] || 0,
    piu = R.s === 6 ? sinPunti(R)[t.id] : 0,
    fuori = R.spa && R.s < 9 && !R.spa.includes(t.id);
  return `<div class="mimsq ${su ? 'su' : ''} ${fuori ? 'sinfuori' : ''}" style="--h:${t.col}"><h3>${esc(t.name)}</h3><p class="mimn">${n}${piu ? `<i class="sinpiu">+${piu}</i>` : ''}</p><small>${R.spa ? 'spareggio' : `su ${R.max}`}</small>${
    !gente
      ? ''
      : L.length > 6
        ? `<div class="mimfacce">${L.map(p => av(p.id)).join('')}</div>`
        : `<ul>${L.map(p => `<li class="${R.s < 6 && p.id === R.ps[0] ? 'ora' : ''}">${av(p.id)}<span>${N(p.id)}</span></li>`).join('')}</ul>`
  }</div>`;
};
// le squadre di qua e di là, il quadrante in mezzo. Da tre squadre in su stanno in fila sotto, così resta grande
const sinCampo = (R, dentro) => {
  const L = R.ins ? [] : sinSquadre();
  if (!L.length)
    return `<div class="sint solo"><div class="mimc sinc">${dentro}</div><p class="mid mu">${R.s === 9 ? '' : `Coppia ${Math.min(R.carte, R.fatte + (R.s === 6 ? 0 : 1))} di ${R.carte}, <b>${punti(R.tot)}</b>`}</p></div>`;
  if (L.length > 2)
    return `<div class="mimi sint tante"><div class="mimc sinc">${dentro}</div><div class="mimfila">${L.map(t => sinSq(R, t)).join('')}</div></div>`;
  const lato = t => `<div class="mimlato">${sinSq(R, t, 1)}</div>`;
  return `<div class="mimi sint">${lato(L[0])}<div class="mimc sinc">${dentro}</div>${lato(L[1])}</div>`;
};
const sinTitolo = R => {
  const v = R.esito.v,
    n = sinPresi(R);
  return `<p class="big l sinris v${v}">${v === 4 ? `Centro! ${n} punti` : v ? `${n} punti` : 'Fuori dal bersaglio'}</p>${
    R.ins
      ? v === 4
        ? mid('E una coppia in più da giocare', 'mu')
        : ''
      : v === 4
        ? sinAltri(R).length
          ? mid('Con il centro gli altri non prendono punti', 'mu')
          : ''
        : sinAltri(R).length > 3
          ? mid(
              Object.keys(R.esito.d).length - (v ? 1 : 0)
                ? '1 punto a chi ha scelto il lato giusto'
                : 'Nessuno ha scelto il lato giusto',
              'mu',
            )
          : sinAltri(R)
              .map(t => {
                const l = R.lr[t.id];
                return `<span class="chip nudo t ${R.esito.d[t.id] ? '' : 'sinno'}" style="--h:${t.col}">${esc(t.name)}: ${l ? SIN_LATO[l] : 'niente'}${R.esito.d[t.id] ? '&ensp;<b>+1</b>' : ''}</span>`;
              })
              .join('')
              .replace(/^(.+)$/s, '<div class="row">$1</div>')
  }`;
};

// i telefoni quando il bersaglio si guarda sulla TV: chi dà l'indizio fa tutto dal suo, agli altri si dice quando girarsi e quando no
const sinTelTv = (R, id, base) => {
  const da = R.ps[0],
    k = sinK(R);
  if (id !== da)
    return R.s === 1
      ? attendi(
          R.ins || P(id)?.team === R.team ? 'Tu sposti la lancetta' : `Tocca a ${name(R.team)}`,
          `${name(da)} sceglie una coppia.`,
        )
      : R.occhi < 3
        ? attendi('Girati!', `La TV adesso la guarda solo ${name(da)}. Qui leggi quando è di nuovo coperta.`)
        : attendi('Puoi guardare', `Il bersaglio è coperto. ${name(da)} pensa a un indizio.`);
  if (R.s === 1)
    return {
      v: 'sintonia',
      k: `${k}c${R.cambi}`,
      f: 'coppia',
      tv: 1,
      o: R.due.map(i => [i, TESTI.sintonia[i].a, TESTI.sintonia[i].b]),
      my: null,
      b: R.cambi ? [] : [['sinAltre', '', 'Altre due', '']],
    };
  if (R.occhi === 0)
    return {
      v: 'parola',
      k: `${k}g${R.cambi}`,
      t: 'Fai girare tutti',
      w: 'Poi guarda la TV',
      s: R.vedi
        ? `Il bersaglio resta scoperto ${R.vedi} secondi, poi si copre da solo.`
        : 'Il bersaglio resta scoperto finché non lo copri tu.',
      b: [['sinMostra', '', 'Mostra il bersaglio', 'pri']],
    };
  if (R.occhi < 3)
    return {
      ...attendi('Guarda la TV', R.vedi ? 'Ricordati dov’è il bersaglio.' : 'Quando sei pronto, coprilo.'),
      b: R.occhi === 2 ? [['sinCopri', '', 'Pronto, copri', 'pri']] : [],
    };
  return {
    ...base,
    k: `${k}i${R.cambi}`,
    f: 'indizio',
    my: null,
    b: [
      ['sinDetta', '', 'L’ho detto a voce', ''],
      ['sinMostra', '', 'Rivedere il bersaglio', ''],
    ],
  };
};

G.sintonia = {
  n: 'Sintonia',
  sub: 'Una lancetta, un indizio',
  cerca: 'lunghezza d’onda wavelength telepatia manopola lancetta quadrante ruota indizio squadre sintonizzarsi',
  ic: 'gauge',
  c: '#6a5ae0',
  tv: 'Un indizio solo, e la tua squadra deve capire dov’è il bersaglio.',
  // senza telefoni si gioca con la TV che si scopre un momento
  get parola() {
    return sinSullaTv() ? 0 : 1;
  },
  porta: R => sinPorta(R),
  get teams() {
    return sinInsieme() ? 0 : 1;
  },
  get min() {
    return S.sin.m === 'insieme' || sinPochi() ? 2 : 4;
  },
  // tutti insieme i punti sarebbero uguali per tutti: la classifica non cambia
  get senzaPunti() {
    return S.view === 'game' && S.R?.g === 'sintonia' && S.R.s !== 'prima' ? !!S.R.ins : sinInsieme();
  },
  stessa: { 4: 3, 5: 3, 6: 3 },
  tempi: { s: 'Per decidere dove mettere la lancetta', L: [60, 90, 120], base: -1, altro: [30, 300] },
  get how() {
    const ins = sinInsieme();
    return [
      `Uno vede ${sinSullaTv() ? 'sulla TV, mentre gli altri si girano un momento,' : 'sul suo telefono'} dov’è il bersaglio tra due estremi, per esempio «Sopravvalutato» e «Sottovalutato», e dà un solo indizio.`,
      `${ins ? 'Gli altri ne parlano' : 'La sua squadra ne parla'} per {tempo} e ${ins ? 'spostano' : 'sposta'} la lancetta${anyTel() ? ' dal telefono: sulla TV si muove in diretta' : ' sulla TV'}.`,
      ins
        ? 'Centro 3 punti e una coppia in più da giocare, poi 3 e 2 punti man mano che ci si allontana.'
        : `Centro 4 punti, poi 3 e 2.${S.sin.lato ? ' Le altre squadre dicono se il centro è più a sinistra o più a destra della lancetta: 1 punto a chi ha ragione, ma niente se avete fatto centro.' : ''}`,
      'L’indizio è un’idea sola: niente numeri, niente parole della coppia. Poi chi l’ha dato non dice e non fa capire più niente.',
      ins
        ? `Si giocano ${S.sin.carte} coppie, poi si vede quanto siete in sintonia.`
        : `Vince chi arriva prima a ${S.sin.p}: 3 punti in classifica a ognuno della squadra.`,
    ];
  },
  opz: () => {
    const ins = sinInsieme();
    return [
      [
        'Come si gioca',
        sinPochi()
          ? 'In due o tre si gioca tutti insieme'
          : ins
            ? 'Una squadra sola: si vede quanti punti fate'
            : 'Due o più squadre, una contro l’altra',
        seg(
          'sinM',
          [
            ['squadre', 'A squadre'],
            ['insieme', 'Tutti insieme'],
          ],
          ins ? 'insieme' : 'squadre',
        ),
      ],
      ins
        ? [
            'Quante coppie',
            'Ogni centro ne aggiunge una',
            seg(
              'sinC',
              [5, 7, 10].map(x => [x, x]),
              S.sin.carte,
            ),
          ]
        : [
            'Si vince a',
            { 5: 'Una partita veloce', 10: 'La partita di sempre', 15: 'Una partita lunga' }[S.sin.p],
            seg(
              'sinP',
              [5, 10, 15].map(x => [x, x]),
              S.sin.p,
            ),
          ],
      [
        'Dove si vede il bersaglio',
        !anyTel()
          ? 'Senza telefoni appare sulla TV per qualche secondo, mentre gli altri si girano'
          : S.sin.dove === 'tv'
            ? 'Appare sulla TV per qualche secondo, mentre gli altri si girano. Poi si copre'
            : 'Solo sul telefono di chi dà l’indizio: nessuno si deve girare',
        seg(
          'sinV',
          [
            ['tel', 'Sul telefono'],
            ['tv', 'Sulla TV'],
          ],
          sinSullaTv() ? 'tv' : 'tel',
        ),
      ],
      ...(sinSullaTv()
        ? [
            [
              'Quanto resta scoperto',
              S.sin.vedi ? 'Poi il bersaglio si copre da solo' : 'Senza tempo: lo copre chi dà l’indizio, quando è pronto',
              seg(
                'sinT',
                [
                  [5, '5 s'],
                  [8, '8 s'],
                  [15, '15 s'],
                  [0, 'Senza tempo'],
                ],
                S.sin.vedi,
              ),
            ],
          ]
        : []),
      ...(ins
        ? []
        : [
            [
              'Sinistra o destra',
              S.sin.lato
                ? 'Le altre squadre scelgono da che parte è il centro, per 1 punto'
                : 'Le altre squadre guardano e basta',
              seg(
                'sinS',
                [
                  [1, 'Sì'],
                  [0, 'No'],
                ],
                S.sin.lato,
              ),
            ],
            [
              'Rimonta',
              S.sin.rec ? 'Chi fa centro e resta dietro gioca subito un altro turno' : 'Un turno a testa, sempre',
              seg(
                'sinR',
                [
                  [1, 'Sì'],
                  [0, 'No'],
                ],
                S.sin.rec,
              ),
            ],
          ]),
      [
        'Bersaglio',
        { largo: 'Più facile da prendere', normale: 'La misura di sempre', stretto: 'Per chi si conosce bene' }[S.sin.w],
        seg(
          'sinW',
          [
            ['largo', 'Largo'],
            ['normale', 'Normale'],
            ['stretto', 'Stretto'],
          ],
          S.sin.w,
        ),
      ],
    ];
  },
  init: R => {
    const ins = sinInsieme() || sinSquadre().length < 2,
      L = mix(sinSquadre()).sort((a, b) => (S.prova ? conTel(team(b.id)).length - conTel(team(a.id)).length : 0));
    Object.assign(R, {
      ins: ins ? 1 : 0,
      q: -1,
      w: Quadrante.LARGHI[S.sin.w],
      max: S.sin.p,
      lato: S.sin.lato,
      rec: S.sin.rec,
      vedi: S.sin.vedi,
      carte: S.sin.carte,
      fatte: 0,
      tot: 0,
      ord: ins ? [] : L.map(t => t.id),
      // chi non comincia parte da 1, come nella scatola
      pt: ins ? {} : Object.fromEntries(L.map((t, i) => [t.id, i ? 1 : 0])),
    });
    sinNuovo(R, ins ? null : R.ord[0]);
  },
  fa: R =>
    ({
      0: 'comincia',
      1: 'sceglie la coppia',
      2: R.tv && R.occhi < 3 ? 'guarda il bersaglio' : 'pensa a un indizio',
      3: 'sposta la lancetta',
      4: 'può ripensarci',
      5: sinAltri(R).some(t => !R.lr[t.id]) ? 'sceglie il lato' : 'scopre il bersaglio',
    })[R.s],
  inTanti: R => ({ 3: 'Spostate la lancetta', 4: 'Potete ancora ripensarci', 5: 'Le altre squadre scelgono' })[R.s],
  // senza TV: il quadrante per tutti, il bersaglio solo quando è scoperto
  tavola: R => {
    if (R.s < 3 || R.s === 9) return null;
    const x = TESTI.sintonia[R.i],
      L = Tavola.leggi().filter(r => !(r[0] === 'voci' && r[1].includes(x.a)));
    return [['quadrante', R.lan, x.a, x.b, sinK(R), R.s < 6 ? null : { t: R.t, w: R.w, ins: R.ins, vale: sinPresi(R) }], ...L];
  },
  view: R => {
    const a = N(R.ps[0]),
      sq = R.ins ? '' : `la squadra <b>${N(R.team)}</b>`,
      nulla = altro(btn('sinNulla', 'L’indizio non vale: altra coppia', 'sm'));
    if (R.s === 9)
      return sinCampo(
        R,
        R.ins
          ? `${mid('In sintonia per', 'mu')}${big(punti(R.tot))}${big(SIN_FINE.find(x => R.tot / R.carte0 >= x[0])[1], 'l')}${mid(`${R.fatte} coppie, ${R.centri > 1 ? `${R.centri} centri` : R.centri ? 'un centro' : 'nessun centro'}`, 'mu')}${again('Altra partita')}`
          : `${vincitori(R.w9, punti(R.pt[R.w9[0]] || 0))}${again('Altra partita')}`,
      );
    if (R.s < 3) {
      const tv = R.s === 0 ? sinSullaTv() : R.tv,
        f = tv ? null : sinPorta(R),
        su = tv ? R.s > 0 : sinSu(R),
        dove = f
          ? portaView({ t: f.t.replace(/([Ll])a parola/, (_, l) => (l === 'L' ? 'Il' : 'il') + ' bersaglio') })
          : tv
            ? avviso(`Il bersaglio appare qui ${R.vedi ? `per ${R.vedi} secondi, ` : ''}quando gli altri si girano`)
            : '';
      if (R.s === 0 || !su)
        return sinCampo(
          R,
          `${R.spa ? avviso('Spareggio: un turno a testa', 'swords') : R.ancora ? avviso('Centro, ma siete ancora dietro: tocca di nuovo a voi', 'zap') : ''}${cast(['Dà l’indizio'])}${mid(R.ins ? 'Tutti gli altri spostano la lancetta' : `Sposta la lancetta ${sq}`)}${dove}${btn('sinVia', 'Pronto', 'pri', f?.su[0] || '')}`,
        );
      if (R.s === 1 && tv)
        return sinCampo(
          R,
          `${mid(`<b>${a}</b>, quale coppia usi?`)}<div class="sincoppie">${R.due
            .map(
              i =>
                `<button data-a="sinCop" data-v="${i}"><b>${esc(TESTI.sintonia[i].a)}</b><i></i><b>${esc(TESTI.sintonia[i].b)}</b></button>`,
            )
            .join(
              '',
            )}</div><div class="sinpie">${R.cambi ? '' : btn('sinAltre', 'Altre due')}${altro(btn('sinSalta', 'Cambia chi dà l’indizio', 'sm'))}</div>`,
        );
      if (R.s === 1)
        return sinCampo(
          R,
          `${mid(`<b>${a}</b> sceglie tra due coppie`)}${sinQuadro(R, false)}<div class="sinpie">${mid('Poi vede il bersaglio, e solo dopo dà l’indizio', 'mu')}${altro(btn('sinSalta', 'Cambia chi dà l’indizio', 'sm'))}</div>`,
        );
      if (tv && R.occhi < 3)
        return sinCampo(
          R,
          `${R.occhi === 2 ? mid(`<b>${a}</b>, guarda dov’è il bersaglio`) : `<p class="big l">Giratevi tutti, tranne ${a}</p>`}${sinQuadro(R)}<div class="sinpie">${
            R.occhi === 0
              ? btn('sinMostra', 'Siamo girati: mostra il bersaglio', 'pri')
              : R.occhi === 1
                ? `<p class="mid sinconto">Si scopre tra <b id="clock">${left()}</b></p>`
                : `${R.vedi ? `<p class="mid sinconto">Si copre tra <b id="clock">${left()}</b></p>` : ''}${btn('sinCopri', 'Pronto, copri', 'pri')}`
          }</div>`,
        );
      if (tv)
        return sinCampo(
          R,
          `${mid(`Potete guardare. <b>${a}</b> sa dov’è il bersaglio e pensa a un indizio`)}${sinQuadro(R)}<div class="sinpie">${btn('sinDetta', 'Indizio dato', 'pri')}${altro(btn('sinMostra', 'Rivedere il bersaglio', 'sm'), btn('sinSalta', 'Cambia chi dà l’indizio', 'sm'))}</div>`,
        );
      return sinCampo(
        R,
        `${mid(`<b>${a}</b> vede il bersaglio e pensa a un indizio`)}${sinQuadro(R)}<div class="sinpie">${btn('sinDetta', 'Indizio dato', 'pri')}${altro(btn('sinSalta', 'Cambia chi dà l’indizio', 'sm'))}</div>`,
      );
    }
    const testa = `${sinIndizio(R) || mid(`Indizio di <b>${a}</b>, detto a voce`)}`;
    if (R.s === 3 || R.s === 4) {
      const senza = !conTel(sinGira(R)).length;
      return sinCampo(
        R,
        `${testa}${sinQuadro(R)}<div class="sinpie">${
          R.s === 4
            ? `<p class="mid sinconto">Si ferma tra <b id="clock">${left()}</b></p>${btn('sinAsp', 'Aspettate!')}`
            : `${R.end || R.rest != null ? time('sintempo') : ''}<p class="mid sinchi" id="sinchi"></p>${
                senza
                  ? `<span class="row"><button class="tondo" data-a="sinSp" data-v="-30" aria-label="Un po’ a sinistra">${ico('arrow-left')}</button><button class="tondo" data-a="sinSp" data-v="30" aria-label="Un po’ a destra">${ico('arrow-right')}</button></span>`
                  : ''
              }${btn('sinConf', 'Fermiamola qui', 'pri')}`
        }${nulla}</div>`,
      );
    }
    if (R.s === 5) {
      const L = sinAltri(R),
        manca = L.filter(t => !R.lr[t.id]);
      return sinCampo(
        R,
        `${testa}${sinQuadro(R)}<div class="sinpie">${L.length ? `<p class="mid">Il centro è più a sinistra o più a destra della lancetta?</p><div class="row sinscelte ${L.length > 3 ? 'fitte' : ''}">${L.map(t => sinLatoTv(R, t)).join('')}</div>` : mid('La lancetta è ferma')}${
          manca.length ? btn('sinScopri', 'Scopri lo stesso', 'sm', 'ora') : btn('sinScopri', 'Scopri il bersaglio', 'pri')
        }${nulla}</div>`,
      );
    }
    const poi = sinPoi(R);
    return sinCampo(
      R,
      `${testa}${sinQuadro(R)}<div class="sinpie sinesito ${Date.now() - R.quando < 2500 ? 'nuovo' : ''}">${sinTitolo(R)}${btn('sinN', poi.w ? (R.ins ? 'Com’è andata?' : 'Chi ha vinto?') : poi.spa ? 'Pari: si va allo spareggio' : poi.ancora ? `Rimonta: ancora ${N(R.team)}` : 'Avanti', 'pri')}</div>`,
    );
  },
  dopo: R => Lancetta.monta(R),
  tel: (R, id) => {
    if (R.s > 5)
      return R.s === 6 && R.ins
        ? attendi(
            R.esito.v === 4 ? 'Centro! 3 punti e una coppia in più' : R.esito.v ? `${R.esito.v} punti` : 'Fuori dal bersaglio',
            'Guarda la TV.',
          )
        : null;
    const da = R.ps[0],
      mia = R.ins || P(id)?.team === R.team,
      x = tx(R),
      k = sinK(R),
      base = { v: 'sintonia', k, a: x.a, z: x.b, p: R.lan, ind: R.ind || undefined, ins: R.ins || undefined };
    if (R.s === 0 && sinSullaTv() && id === da)
      return {
        v: 'parola',
        k: `${k}v0`,
        t: 'Tocca a te',
        w: 'Dai tu l’indizio',
        s: 'Il bersaglio lo vedi sulla TV, mentre gli altri si girano.',
        b: [['sinVia', '', 'Pronto', 'pri']],
      };
    if (R.tv && (R.s === 1 || R.s === 2)) return sinTelTv(R, id, base);
    if (R.s < 3) {
      const su = sinSullaTv() ? da : sinPorta(R)?.su[0];
      if (su === id) {
        if (R.su !== id)
          return id === da
            ? {
                v: 'parola',
                k: `${k}v${R.s}`,
                t: 'Tocca a te',
                w: 'Dai tu l’indizio',
                s: 'Il bersaglio lo vedi solo tu: tieni il telefono verso di te.',
                b: [['sinVia', id, 'Pronto', 'pri']],
              }
            : {
                v: 'parola',
                k: `${k}v${R.s}`,
                t: 'Passa il telefono a',
                w: name(da),
                b: [['sinVia', id, `Sono ${name(da)}`, 'pri']],
              };
        if (R.s === 1)
          return {
            v: 'sintonia',
            k: `${k}c${R.cambi}`,
            f: 'coppia',
            o: R.due.map(i => [i, TESTI.sintonia[i].a, TESTI.sintonia[i].b]),
            my: null,
            b: R.cambi ? [] : [['sinAltre', '', 'Altre due', '']],
          };
        return {
          ...base,
          k: `${k}i${R.cambi}`,
          f: 'indizio',
          bt: R.t,
          w: R.w,
          my: null,
          b: [['sinDetta', '', 'L’ho detto a voce', '']],
        };
      }
      if (id === da) return attendi('Dai tu l’indizio', `Il bersaglio è sul telefono di ${name(su) || 'un altro'}.`);
      return mia
        ? {
            ...attendi(R.s === 2 ? 'Tra poco tocca a voi' : 'Tu sposti la lancetta', `${name(da)} dà l’indizio.`),
            ...(sinPuo(R, id) ? { b: [['sinIo', id, 'Lo do io l’indizio', '']] } : {}),
          }
        : attendi(
            `Tocca a ${name(R.team)}`,
            `${name(da)} dà l’indizio.${R.lato ? '\nPoi dite se il centro è più a sinistra o più a destra.' : ''}`,
          );
    }
    const mancano = sinAltri(R).some(t => !R.lr[t.id]);
    if (id === da)
      return {
        ...base,
        f: 'guarda',
        bt: R.t,
        w: R.w,
        t: R.s === 5 ? (mancano ? 'Lancetta ferma' : 'Scoprilo tu') : 'Non dire più niente',
        s:
          R.s === 5
            ? mancano
              ? 'Le altre squadre stanno scegliendo il lato.'
              : ''
            : 'Né parole, né smorfie: la lancetta la spostano loro.',
        b: R.s === 5 && !mancano ? [['sinScopri', '', 'Scopri il bersaglio', 'pri grande']] : [],
      };
    if (mia)
      return R.s === 5
        ? {
            ...base,
            f: 'ferma',
            t: 'Lancetta ferma',
            s: mancano ? 'Le altre squadre stanno scegliendo il lato.' : `Scopre ${name(da)}.`,
          }
        : {
            ...base,
            f: 'muove',
            io: id,
            da: name(da),
            si: R.s === 4 ? 1 : 0,
            fl: sinGira(R).filter(p => tel(p.id)).length < 5 ? 1 : 0, // in pochi il filo diretto si apre subito, prima di toccarla
            pn: Lancetta.f[P(id)?.tel],
            n: ['sinPos', 0, Quadrante.FINE, 1],
            b: R.s === 4 ? [['sinAsp', '', 'Aspettate!', '']] : [['sinConf', '', 'Fermiamola qui', 'pri']],
          };
    const t = sinAltri(R).find(t => t.id === P(id)?.team);
    if (!t) return attendi(`Tocca a ${name(R.team)}`, 'Guarda la TV.');
    if (R.s < 5)
      return attendi(
        'Pensateci anche voi',
        `Indizio di ${name(da)}${R.ind ? `: «${R.ind}»` : ''}.\nTra poco dite se il centro è più a sinistra o più a destra.`,
      );
    return {
      ...base,
      f: 'lato',
      my: R.lr[t.id] ?? null,
      b: [
        ['sinLato', `${t.id}|s`, 'A sinistra', ''],
        ['sinLato', `${t.id}|d`, 'A destra', ''],
      ],
    };
  },
  voto: (R, id, k, v) => {
    if ((R.tv ? R.ps[0] : sinSu(R)) !== id || (R.tv && R.s === 2 && R.occhi < 3)) return;
    if (R.s === 1 && k === `${sinK(R)}c${R.cambi}` && R.due.includes(v)) {
      R.i = v;
      R.s = 2;
      R.cambi++;
    } else if (R.s === 2 && k === `${sinK(R)}i${R.cambi}` && typeof v === 'string') {
      R.ind = v.replace(/\s+/g, ' ').trim().slice(0, 60);
      ACT.sinDetta();
    }
  },
  mio: (R, id) => {
    const t = T(id) ? id : P(id)?.team;
    if (R.ins) return null;
    if (R.s === 9) return finita(R.w9, t);
    if (R.s !== 6 || !T(t)) return null;
    const n = R.esito.d[t] || 0;
    if (t === R.team) return [n === 4 ? 'Centro! 4 punti' : n ? `${n} punti per voi` : 'Fuori dal bersaglio', ''];
    if (!sinAltri(R).some(x => x.id === t)) return null;
    return n
      ? ['1 punto per voi', 'Il lato era giusto.']
      : [R.esito.v === 4 ? 'Hanno fatto centro' : R.lr[t] ? 'Era dall’altra parte' : 'Non avete scelto', 'Niente punti per voi.'];
  },
  end: R => {
    if (R.s === 3 || R.s === 4) sinFerma(R);
    else if (R.s === 2 && R.occhi === 1) {
      R.occhi = 2;
      clock(R.vedi);
    } else if (R.s === 2 && R.occhi === 2) sinCopri(R);
  },
  pulisci: R => {
    if (R.s < 3 && !adatta(tx(R))) sinCarta(R);
  },
  uscito: (R, via) => {
    if (R.s === 9) return;
    if (R.ins) {
      if (here().length < 2) {
        S.view = 'home';
        S.R = null;
      } else if (R.s !== 6 && (via(R.ps[0]) || !sinGira(R).length)) sinNuovo(R, null);
      return;
    }
    if (sinSquadre().length < 2) return start('sintonia');
    if (R.s === 6) return;
    const L = sinSquadre(),
      viva = L.some(t => t.id === R.team),
      // a indizio dato chi lo ha dato può anche andarsene: il bersaglio c'è già
      perso = R.s < 3 && (via(R.ps[0]) || P(R.ps[0]).team !== R.team);
    if (!viva || perso) sinNuovo(R, viva ? R.team : sinDopo(R, R.spa ? L.filter(t => R.spa.includes(t.id)) : L));
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sinM: v => {
    S.sin.m = v;
    if (v === 'squadre' && sinPochi()) say('Per le squadre servono almeno quattro persone');
  },
  sinP: v => {
    S.sin.p = +v;
  },
  sinC: v => {
    S.sin.carte = +v;
  },
  sinS: v => {
    S.sin.lato = +v;
  },
  sinR: v => {
    S.sin.rec = +v;
  },
  sinW: v => {
    S.sin.w = v;
  },
  sinV: v => {
    S.sin.dove = v;
    if (v === 'tel' && !anyTel()) say('Prima collegate un telefono');
  },
  sinT: v => {
    S.sin.vedi = +v;
  },
  // «Lo do io»: un compagno si prende il turno, dal suo telefono
  sinIo: v => {
    const R = S.R;
    if (!sinPuo(R, v)) return;
    contaTurno(R, R.ps[0], v);
    R.ps = [v];
    cambiato(R);
  },
  // il bersaglio sulla TV: prima ci si gira, poi si scopre da solo e da solo si copre
  sinMostra: () => {
    const R = S.R;
    if (R.s !== 2 || !R.tv || (R.occhi && R.occhi !== 3)) return;
    R.occhi = 1;
    clock(SIN_GIRATI);
  },
  sinCopri: () => {
    const R = S.R;
    if (R.s === 2 && R.tv && R.occhi === 2) sinCopri(R);
  },
  sinCop: v => {
    const R = S.R;
    if (R.s !== 1 || !R.tv || !R.due.includes(+v)) return;
    R.i = +v;
    R.s = 2;
    R.cambi++;
  },
  // chi dà l'indizio ha in mano il telefono giusto
  sinVia: () => {
    const R = S.R;
    if (R.g !== 'sintonia' || R.s > 2 || mancaTel(R)) return;
    if (R.s === 0) {
      R.tv = sinSullaTv() ? 1 : 0;
      R.s = 1;
    } else if (!anyTel()) R.tv = 1; // l'ultimo telefono se n'è andato a metà: si continua con la TV
    R.su = R.tv ? null : sinPorta(R)?.su[0];
  },
  sinAltre: () => {
    const R = S.R;
    if (R.s !== 1 || R.cambi) return;
    R.cambi++;
    R.due = [deal('sintonia'), deal('sintonia')];
    R.i = R.due[0];
  },
  sinDetta: () => {
    const R = S.R;
    if (R.s !== 2 || (R.tv && R.occhi !== 3)) return;
    R.s = 3;
    Lancetta.n = {};
    Lancetta.f = {};
    Lancetta.chi = null;
    if (tempoDi('sintonia') > 0) clock(tempoDi('sintonia'));
    beep(880, 0.25);
  },
  sinSalta: () => {
    const R = S.R;
    if (R.s > 2) return;
    const rimonta = R.ancora;
    R.ancora = 1; // un'altra persona, non la stessa
    sinNuovo(R, R.team);
    R.ancora = rimonta;
  },
  // {persona o squadra}|{posizione}: dove il telefono ha lasciato la lancetta
  sinPos: v => {
    const [id, n] = v.split('|'),
      R = Lancetta.ora();
    if (!R || Lancetta.presa(id)) return;
    Lancetta.metti(R, id, +n);
    Lancetta.lascia(id);
  },
  sinSp: v => {
    const R = Lancetta.ora();
    if (!R) return;
    Lancetta.metti(R, 'tv', Quadrante.lim(R.lan + +v));
    Lancetta.lascia('tv');
  },
  sinConf: () => {
    const R = S.R;
    if (R.s !== 3) return;
    stop();
    R.resto = R.rest ? Math.ceil(R.rest / 1000) : 0;
    R.s = 4;
    clock(3);
  },
  sinAsp: () => {
    const R = S.R;
    if (R.s !== 4) return;
    basta(R);
    R.s = 3;
    if (R.resto) clock(R.resto);
  },
  sinLato: v => {
    const R = S.R,
      [t, l] = v.split('|');
    if (R.s === 5 && SIN_LATO[l] && sinAltri(R).some(x => x.id === t)) R.lr[t] = l;
  },
  sinScopri: v => {
    const R = S.R;
    if (R.s !== 5 || (v !== 'ora' && sinAltri(R).some(t => !R.lr[t.id]))) return;
    const x = sinValore(R),
      d = {};
    if (R.ins) {
      R.carte0 ||= R.carte;
      R.fatte++;
      R.tot += x === 4 ? 3 : x; // come in sinPresi
      if (x === 4) {
        R.carte++;
        R.centri = (R.centri || 0) + 1;
      }
    } else {
      if (x) d[R.team] = x;
      const giusto = R.t < R.lan ? 's' : 'd';
      if (x !== 4) for (const t of sinAltri(R)) if (R.lr[t.id] === giusto) d[t.id] = 1;
      for (const t in d) R.pt[t] = (R.pt[t] || 0) + d[t];
      if (R.spa) R.spaF.push(R.team);
    }
    Object.assign(R, { esito: { v: x, d }, s: 6, quando: Date.now() });
    rullo(0.9);
    setTimeout(() => S.R === R && R.s === 6 && (x === 4 ? vittoria() : x ? good() : buzz()), calm ? 0 : 1000);
  },
  // l'indizio non era valido: stessa persona, coppia e bersaglio nuovi
  sinNulla: () => {
    const R = S.R;
    if (R.s < 3 || R.s > 5) return;
    R.q++;
    R.cambi = 0;
    R.su = null;
    R.s = R.tv = R.occhi = 0;
    sinCarta(R);
  },
  sinN: () => {
    const R = S.R;
    if (R.s !== 6) return;
    const x = sinPoi(R);
    if (x.w) {
      R.w9 = x.w;
      R.s = 9;
      if (!R.ins) give(R.w9, 3);
      return vittoria();
    }
    if (x.spa) {
      R.spa = x.spa;
      R.spaF = [];
      return sinNuovo(
        R,
        sinDopo(
          R,
          sinSquadre().filter(t => x.spa.includes(t.id)),
        ),
      );
    }
    sinNuovo(R, R.ins ? null : x.team, x.ancora);
  },
});
