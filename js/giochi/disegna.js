// Gioco: Disegna e indovina. Le parole: js/testi/disegna.js. Il disegno: js/giochi/disegna-foglio.js.
// R.turno a che punto si è, R.w la parola, R.tre le tre tra cui scegliere, R.pt i punti. S.dis le scelte fatte prima.
// Chi prova da solo e senza telefono disegna su carta e legge la parola qui. In gruppo serve un telefono.
const disK = R => `ds${R.id}.${R.turno}`,
  disRound = R => Math.floor(R.turno / R.per) + 1,
  disTempo = r => Math.max(30, S.dis.t - 15 * (r - 1)); // ogni round 15 secondi in meno, mai sotto i 30
const disSu = R => porta([R.ps[0]])?.su[0] || null; // chi ha in mano il telefono su cui si disegna
const disNuovo = R => {
  // si disegna sul telefono: se c'è un telefono solo, in prova, tocca a chi ce l'ha
  const con = here().filter(p => tel(p.id));
  R.ps = draw('disegna', 1, S.prova && con.length ? con : here());
  R.tre = [deal('disegna'), deal('disegna'), deal('disegna')];
  Object.assign(R, { s: 'scegli', w: null, win: null, cambiate: 0, sel: [], pre: null, pronto: 0, spin: 1 });
  basta(R);
};
const disScelta = (R, i) => {
  R.w = TESTI.disegna[i].t;
  R.s = 'disegna';
  R.meta = 0;
  clock(disTempo(disRound(R)));
  beep(880, 0.25);
};
// le lettere della parola, una lineetta a testa; a metà tempo appare la prima
const disLettere = R =>
  R.w
    .split(' ')
    .map(
      w => `<span>${[...w].map((x, i) => (/[a-zà-ù]/i.test(x) ? (R.meta && !i ? x.toUpperCase() : '_') : x)).join(' ')}</span>`,
    )
    .join(' ');
const disFine = (R, chi) => {
  // chi l'ha detta si può sempre rivedere: anche se il tempo è finito prima del tocco
  ripensabile({ ...R, s: 'chi' });
  R.win = chi || null;
  if (chi) {
    segnaP(R, chi, 2);
    segnaP(R, R.ps[0], 1);
    good();
  } else buzz();
  basta(R);
  R.s = 'ris';
  Quadro.conserva(R);
};
G.disegna = {
  n: 'Disegna e indovina',
  parola: 'ruolo',
  sub: 'Dal telefono alla TV',
  cerca: 'pictionary disegno disegnare parola',
  ic: 'brush',
  c: '#ff6a3d',
  tv: 'Uno disegna sul telefono, gli altri urlano la parola.',
  telefoni: 1,
  stessa: { chi: 'disegna', ris: 'disegna' },
  how: [
    'Una persona alla volta. Sul suo telefono appaiono tre parole: ne sceglie una, senza dirla.',
    'Disegna con il dito e tutti vedono il disegno sulla TV. Vietati lettere, numeri e gesti.',
    'Gli altri urlano. Chi disegna tocca «Hanno indovinato» e sceglie chi l’ha detta per primo: può farlo solo dal suo telefono. Per le scenette basta il senso, non le parole esatte.',
    '2 punti a chi indovina, 1 a chi ha disegnato. A ogni round il tempo cala, fino a 30 secondi.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
  ],
  opz: () => {
    const n = here().length;
    return [
      [
        'Quanti round',
        Array.from({ length: S.dis.r }, (_, i) => disTempo(i + 1) + ' s').join(', poi '),
        seg(
          'disR',
          [1, 2, 3, 4].map(x => [x, x]),
          S.dis.r,
        ),
      ],
      [
        'Tempo del primo round',
        'Poi 15 secondi in meno ogni volta',
        seg(
          'disT',
          [60, 75, 90].map(x => [x, x + ' s']),
          S.dis.t,
        ),
      ],
      ...(n > 1 ? [quantiOpz('disegna', 'Quanti disegnano in ogni round', 'Uno alla volta')] : []),
    ];
  },
  init: R => {
    Quadro.galleria = [];
    Object.assign(R, { turno: 0, per: quanti('disegna'), pt: {} });
    R.tot = R.per * S.dis.r;
    disNuovo(R);
  },
  view: R => {
    const a = R.ps[0],
      p = porta([a]),
      r = disRound(R);
    if (R.s === 'fine')
      return garaFine(
        R,
        'Altra partita',
        Quadro.galleria.length
          ? `<div class="galleria">${Quadro.galleria
              .slice(-10)
              .map(g => `<figure><img src="${g.src}" alt=""><figcaption><b>${esc(g.w)}</b> ${N(g.id)}</figcaption></figure>`)
              .join('')}</div>`
          : '',
      );
    if (R.s === 'scegli') {
      const giro = mid(
        `${S.dis.r > 1 ? `Round ${r} di ${S.dis.r}, ` : ''}disegno ${R.turno + 1} di ${R.tot}, ${disTempo(r)} secondi`,
        'mu',
      );
      if (p)
        return `${giro}${cast(['Disegna'])}${p.presta ? portaView(p) : mid('Sceglie una parola sul telefono')}${row(btn('disS', 'Salta il turno', 'sm'), altro(btn('disX', 'Finiamo qui', 'sm')))}`;
      if (!daSoli())
        return `${giro}${serveTel(R)}${row(btn('disS', 'Salta il turno', 'sm'), altro(btn('disX', 'Finiamo qui', 'sm')))}`;
      return `${giro}${cast(['Disegna su un foglio'])}${avviso('Da soli si prova anche qui. In gruppo appare sul telefono')}<div class="card" id="role">${mid('Nascosto', 'mu')}</div><button class="btn hold" id="hold" data-chi="${a}">Tieni premuto per vedere la parola</button>${row(btn('disV', 'Via al tempo', 'pri'), btn('disC', ico('shuffle') + 'Un’altra', 'sm'), btn('disS', 'Salta il turno', 'sm'))}`;
    }
    const carta = R.carta,
      lato =
        R.s === 'disegna'
          ? `<div class="row"><span class="mid mu">Disegna</span>${tag(a)}</div>${time()}<p class="lettere" aria-hidden="true">${disLettere(R)}</p>${btn('disOk', 'Hanno indovinato', carta ? 'pri' : '')}${row(btn('disN', 'Mostra la parola', 'sm'))}`
          : R.s === 'chi'
            ? `${mid('Chi l’ha detta per primo?')}${pick(others(a), 'disChi', [])}${btn('disNo', R.rest == null ? 'Nessuno' : 'Nessuno, si continua', 'sm')}`
            : `${mid('Era', 'mu')}${big(esc(R.w), R.w.length > 14 ? 'l' : '')}${R.win ? `<div class="row">${tag(R.win, '<b>+2</b>')}${tag(a, '<b>+1</b>')}</div>` : mid('Non l’ha presa nessuno')}${row(btn('disA', R.turno + 1 < R.tot ? 'Avanti' : 'Chi ha vinto?', 'pri'), ripTasto(R.win ? 'È un’altra persona' : 'L’avevano indovinata'))}${graduatoria(R, 5)}`;
    return carta
      ? lato
      : `<div class="quadro"><canvas id="foglio" aria-label="Il disegno di ${N(a)}"></canvas><div class="pila">${lato}</div></div>`;
  },
  dopo: R => Quadro.monta(R),
  // il disegno torna in galleria quando si sceglie di nuovo
  ripreso: R => Quadro.galleria.at(-1)?.w === R.w && Quadro.galleria.pop(),
  segreto: R => ({ l: 'Disegna', w: R.w || TESTI.disegna[R.tre[0]].t }),
  // senza TV: gli altri vedono il disegno mentre nasce
  tavola: (R, id) => {
    if (R.s === 'fine' || R.s === 'scegli' || R.carta) return R.s === 'scegli' ? [] : null;
    const tela = [['tela', disK(R)]];
    if (R.s === 'disegna') return id === disSu(R) ? [] : [...tela, ...Tavola.leggi().filter(r => r[0] === 't')];
    if (R.s === 'chi') return id === disSu(R) ? [] : [['m', 'Chi l’ha detta per primo?'], ...tela];
    return [
      ['t', R.w],
      ...tela,
      R.win
        ? [
            'righe',
            [
              [Tavola.faccia(R.win), '+2'],
              [Tavola.faccia(R.ps[0]), '+1'],
            ],
          ]
        : ['m', 'Non l’ha presa nessuno'],
    ];
  },
  tel: (R, id) => {
    const a = R.ps[0],
      p = porta([a]),
      su = p?.su[0] === id;
    if (R.s === 'fine' || R.s === 'ris')
      return { v: 'attesa', t: miaPosizione(R, id), s: R.s === 'fine' ? 'Partita finita.' : `Era: ${R.w}` };
    if (!su || R.carta)
      return id === a
        ? { v: 'attesa', t: 'Tocca a te!', s: 'Disegna su un foglio.' }
        : { v: 'attesa', t: `Disegna ${name(a)}`, s: 'Guarda la TV e urla la parola.' };
    if (R.s === 'scegli')
      return p.presta && !R.pronto
        ? { v: 'parola', k: disK(R) + 'p', t: 'Passa il telefono a', w: name(a), b: [['disP', '', `Sono ${name(a)}`, 'pri']] }
        : {
            v: 'scegli',
            k: `${disK(R)}s${R.cambiate}`,
            t: 'Che cosa disegni?',
            s: 'Scegli una parola e non dirla a nessuno. Appena la tocchi parte il tempo.',
            o: R.tre.map(i => [i, TESTI.disegna[i].t]),
            my: null,
            b: R.cambiate ? [] : [['disC', '', 'Altre tre parole', '']],
          };
    if (R.s === 'chi')
      return {
        v: 'scegli',
        k: disK(R) + 'c',
        t: 'Chi l’ha detta per primo?',
        nomi: 1,
        o: [...gente(others(a)), ['no', R.rest == null ? 'Nessuno' : 'Nessuno, continuo']],
        my: null,
      };
    return {
      v: 'tela',
      k: disK(R),
      w: R.w,
      n: Quadro.k === disK(R) ? Quadro.n : 0,
      fine: R.end || 0,
      b: [['disOk', '', 'Hanno indovinato', 'pri']],
    };
  },
  voto: (R, id, k, v) => {
    if (id !== disSu(R)) return;
    if (R.s === 'scegli' && k === `${disK(R)}s${R.cambiate}` && R.tre.includes(v)) disScelta(R, v);
    else if (R.s === 'chi' && k === disK(R) + 'c') v === 'no' ? ACT.disNo() : P(v) && v !== R.ps[0] && ACT.disChi(v);
  },
  tic: R => {
    if (!R.meta && R.end - Date.now() < (R.len * 1000) / 2 && R.s === 'disegna') {
      R.meta = 1;
      const e = $('.lettere');
      if (e) e.innerHTML = disLettere(R);
    }
  },
  // chi disegna ha perso il telefono e si è deciso di andare avanti
  fa: R => ({ scegli: 'sceglie che cosa disegnare', disegna: 'disegna' })[R.s],
  suo: R => [[disSu(R), R.s === 'scegli' ? 'disC' : 'disOk disN disChi disNo', 'disS disX']],
  senza: R => ['scegli', 'disegna', 'chi'].includes(R.s) && !tel(R.ps[0]) && ACT.disS(),
  uscito: (R, via) => {
    if (R.s !== 'fine' && R.s !== 'ris' && via(R.ps[0])) disNuovo(R);
  },
  end: R => disFine(R),
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  disR: v => {
    S.dis.r = +v;
  },
  disT: v => {
    S.dis.t = +v;
  },
  disP: () => {
    S.R.pronto = 1;
  },
  disC: () => {
    const R = S.R;
    R.cambiate++;
    R.tre = [deal('disegna'), deal('disegna'), deal('disegna')];
  },
  // senza telefoni: la parola l'ha vista solo chi disegna
  disV: () => {
    const R = S.R;
    R.carta = 1;
    disScelta(R, R.tre[0]);
  },
  disOk: () => {
    const R = S.R;
    if (R.s !== 'disegna') return;
    stop();
    R.s = 'chi';
    beep(880, 0.3);
  },
  disNo: () => {
    // il tempo era già finito, si stava solo rivedendo chi l'ha detta
    if (S.R.rest == null) return disFine(S.R);
    S.R.s = 'disegna';
    play();
  },
  disChi: v => disFine(S.R, v),
  disN: () => disFine(S.R),
  disS: () => disNuovo(S.R),
  disX: () => premia(S.R),
  disA: () => {
    const R = S.R;
    ripBasta();
    R.turno++;
    R.carta = 0;
    if (R.turno >= R.tot) return premia(R);
    disNuovo(R);
  },
});
