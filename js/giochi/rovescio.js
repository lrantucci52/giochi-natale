// Gioco: Tutto sbagliato. Come è fatto un gioco: vedi js/tv/partita.js. Domande: js/testi/rovescio.js.
// Una persona alla volta: domande facili con due risposte, si deve dire quella SBAGLIATA. Se scappa quella giusta si riparte dalla prima.
// Un altro legge: la domanda e le due risposte stanno solo sul suo telefono (porta, js/tv/segreti.js), e lui tocca quella che sente.
// R.s: 0 pronti, 1 conto alla rovescia, 2 si gioca, 3 com’è andata, 9 fine. Classifica: js/tv/classifica-tempo.js.
// R.chi: chi risponde. R.ps: chi legge. R.L: le domande del turno, R.or: quale delle due risposte si legge per prima.
// R.k: a che punto è la fila, R.top: la più lunga, R.topT: dopo quanti decimi di secondo ci è arrivato, R.giu: le domande dove è caduto.
const ROV_TEMPI = { 21: 150, 15: 110, 10: 70 }; // quante domande in quanti secondi
const rovN = () => (ROV_TEMPI[S.rov.n] ? S.rov.n : 21);
const rovPorta = R => porta([R.ps[0]], [R.chi]);
const rovDopo = R => R.ord.find(i => P(i) && !P(i).off && !(i in R.pt));
// quando le domande finiscono si ricomincia: nella stessa fila non ne torna una già messa
const rovPesca = n => {
  const L = [];
  for (let giri = 0; L.length < n; giri++) {
    const i = deal('rovescio');
    if (giri > n * 3 || !L.includes(i)) L.push(i);
  }
  return L;
};
const rovNuovo = R => {
  R.q++;
  Object.assign(R, { chi: rovDopo(R), s: 0, pre: null, resto: 0, cam: null, spin: 1, mosse: 0 });
  R.ps = [chiLegge(R, [R.chi])];
  Object.assign(R, { L: rovPesca(R.n), k: 0, top: 0, topT: 0, giu: [], ult: null, prima: null });
  R.or = R.L.map(() => rnd(2));
};
const rovUsati = R => Math.round((R.len * 1000 - (R.rest ?? Math.max(0, R.end - Date.now()))) / 100);
const rovChiude = R => {
  basta(R);
  R.s = 3;
};
const rovFila = R =>
  `<div class="rovfila" role="img" aria-label="${R.k} di fila su ${R.L.length}, la più lunga ${R.top}">${R.L.map(
    (_, i) =>
      `<i class="${i < (R.s === 3 ? R.top : R.k) ? 'si' : ''} ${i === R.top - 1 && R.s === 2 && R.k < R.top ? 'meta' : ''}"></i>`,
  ).join('')}</div>`;
const rovUltima = R => {
  const x = TESTI.rovescio[R.L[R.ult.i]],
    giu = R.ult.e === 'si';
  return `<p class="rafscorsa ${giu ? 'no' : 'si'}">${ico(giu ? 'undo-2' : 'check')}<span>${esc(x.t)} <b>${esc(giu ? x.c : x.x)}</b>${giu ? '. Giusta: si riparte!' : ''}</span></p>`;
};
G.rovescio = {
  n: 'Tutto sbagliato',
  min: 2,
  sub: 'Vietato rispondere bene',
  cerca: 'avanti un altro finale risposte sbagliate al contrario quiz a tempo domande facili',
  ic: 'ban',
  c: '#a3335c',
  tv: 'Di’ sempre la risposta sbagliata. Se dici quella giusta riparti da capo.',
  parola: 1,
  porta: R => rovPorta(R),
  nonLegge: R => [R.chi], // chi risponde non può leggere
  get how() {
    const n = rovN();
    return [
      'Domande facilissime con due risposte: devi dire quella sbagliata.',
      `Ne servono ${n} di fila in ${aParole(ROV_TEMPI[n])}.`,
      'Se ti scappa quella giusta riparti dalla prima domanda, e il tempo non si ferma.',
      'Un altro legge ad alta voce dal suo telefono e tocca la risposta che dici.',
      'Conta la fila più lunga. Se è uguale, sta davanti chi ci è arrivato prima.',
      'In classifica 3 punti al primo, 2 al secondo, 1 al terzo.',
    ];
  },
  opz: () => [
    quantiOpz('rovescio', 'Quanti rispondono', 'Uno alla volta, estratti a caso'),
    [
      'Domande di fila',
      `${aParole(ROV_TEMPI[rovN()])} per farcela${rovN() === 21 ? ', come in TV' : ''}`,
      seg(
        'rovS',
        [21, 15, 10].map(x => [x, x]),
        rovN(),
      ),
    ],
  ],
  // quante di fila: si legge nella classifica al posto dei punti
  conta: n => `${n} di fila`,
  init: R => {
    Object.assign(R, { n: rovN(), pt: {}, tm: {}, q: -1 });
    R.ord = draw('rovGioca', quanti('rovescio'));
    rovNuovo(R);
  },
  fa: R => (R.s === 2 ? 'legge e segna' : R.s === 0 ? 'dà il via' : 'va avanti'),
  view: R => {
    if (R.s === 9) return classTView(R);
    const chi = `<div class="rafchi">${av(R.chi)}<b>${N(R.chi)}</b></div>`;
    if (R.s === 0)
      return `${chi}${big('Di’ quella sbagliata', 'l')}${cast(['Legge'])}${leggeView(R, rovPorta(R))}${btn('rovVia', R.resto ? 'Si riprende' : `Via, ${aParole(ROV_TEMPI[R.n])}`, 'pri')}${Object.keys(R.pt).length ? classT(R, 8) : ''}`;
    if (R.s === 1) return `${chi}${big('Di’ quella sbagliata', 'l')}${count()}`;
    if (R.s === 2)
      return `<div class="rafturno">${chi}</div>${time()}<p class="rafvoto rovk"><b>${R.k}</b> di fila su ${R.L.length}</p>${rovFila(R)}${R.ult ? rovUltima(R) : mid(`Legge <b>${N(R.ps[0])}</b>`, 'mu')}${row(btn('rovE', 'Ha detto quella sbagliata', 'ok', 'no'), btn('rovE', 'Ha detto quella giusta', '', 'si'), R.prima && segnaQui(R, rovPorta(R)) ? altro(btn('rovU', ico('undo-2') + 'Annulla l’ultima', 'sm')) : '')}`;
    const L = [...new Set(R.giu)].slice(0, 4);
    return `<div class="rafturno">${chi}<p class="rafvoto"><b>${R.top}</b> di fila su ${R.L.length}</p>${rovFila(R)}${mid(R.top === R.L.length ? `Tutte in ${oreT(R.topT)}!` : R.giu.length ? `${R.giu.length === 1 ? 'Una volta' : `${R.giu.length} volte`} da capo` : 'Mai una risposta giusta', 'mu')}</div>${
      L.length
        ? `<div class="raflista ${L.length < 2 ? 'una' : ''}">${L.map(i => {
            const x = TESTI.rovescio[R.L[i]];
            return `<div class="no">${ico('undo-2')}<span>${esc(x.t)}<b>${esc(x.c)}</b></span></div>`;
          }).join('')}</div>`
        : ''
    }${btn('rovA', rovDopo({ ...R, pt: { ...R.pt, [R.chi]: 0 } }) ? 'Avanti' : 'Chi ha vinto?', 'pri')}`;
  },
  // senza TV: quante di fila, e l'ultima risposta
  tavola: R => {
    if (R.s === 9) return null;
    if (R.s < 2) return [['m', `Legge \u0002${name(R.ps[0])}\u0003`]];
    const fila = ['passi', R.L.map((_, i) => (i < (R.s === 3 ? R.top : R.k) ? 'si' : ''))];
    if (R.s === 3)
      return [
        fila,
        [
          'p',
          R.top === R.L.length
            ? `Tutte in ${oreT(R.topT)}!`
            : R.giu.length
              ? `${R.giu.length === 1 ? 'Una volta' : `${R.giu.length} volte`} da capo`
              : 'Mai una risposta giusta',
        ],
        ...(R.giu.length
          ? [['esiti', [...new Set(R.giu)].slice(0, 4).map(i => [TESTI.rovescio[R.L[i]].t, TESTI.rovescio[R.L[i]].c, 0])]]
          : []),
      ];
    const x = R.ult && TESTI.rovescio[R.L[R.ult.i]],
      giu = R.ult?.e === 'si';
    return [
      ['p', `\u0002${R.k}\u0003 di fila su ${R.L.length}`],
      fila,
      ...(x ? [['esiti', [[x.t, giu ? `${x.c}. Giusta: si riparte!` : x.x, giu ? 0 : 1]]]] : []),
    ];
  },
  tel: (R, id) => {
    if (R.s > 2) return R.s === 9 ? null : attendi(`${name(R.chi)}: ${R.top} di fila`, `Ne servivano ${R.L.length}.`);
    const f = rovPorta(R);
    if (!f) return null;
    if (!f.su.includes(id))
      return id === R.chi
        ? attendi('Di’ quella sbagliata!', `Legge ${name(R.ps[0])}. Se dici quella giusta riparti da capo.`)
        : attendi(`Risponde ${name(R.chi)}`, 'Deve dire sempre quella sbagliata. Non suggerire!');
    if (R.s < 2)
      return (
        portaPassa(f, id, [R.ps[0]]) ||
        pronto(R, 'rovVia', '', `Leggi per ${name(R.chi)}`, 'Leggi la domanda e le due risposte, poi tocca quella che dice.')
      );
    const x = TESTI.rovescio[R.L[R.k]],
      b = [
        ['rovE', 'si', x.c, 'pri'],
        ['rovE', 'no', x.x, 'ok'],
      ];
    return {
      v: 'leggi',
      k: `rv${R.id}.${R.q}.${R.mosse}`,
      n: `${R.k + 1} di ${R.L.length}`,
      t: x.t,
      s: 'Tocca quella che dice. Verde va avanti, rossa si riparte.',
      b: R.or[R.k] ? b.reverse() : b,
      b2: R.prima ? [['rovU', '', 'Annulla l’ultima', 'lieve']] : [],
    };
  },
  mio: (R, id) => classTMio(R, id),
  senza: R => portaSenza(R),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      R.len = ROV_TEMPI[R.n];
      portaTempo(R, R.len);
      beep(880);
    } else if (R.s === 2) {
      rovChiude(R);
      buzz();
    }
  },
  pulisci: R => {
    if (R.s < 3 && !R.L.every(i => adatta(TESTI.rovescio[i]))) {
      basta(R);
      R.q--;
      rovNuovo(R);
    }
  },
  corrNota: 'Il numero è la fila più lunga.',
  uscito: (R, via) => {
    if (R.s === 9) return;
    if (here().length < 2) return start('rovescio');
    if (R.s === 3) return;
    if (via(R.chi)) {
      basta(R);
      return rovDopo(R) ? rovNuovo(R) : classTFine(R);
    }
    // se manca chi legge ne arriva un altro, e il tempo riparte da dov’era
    if (via(R.ps[0])) {
      if (R.s === 2) R.resto = Math.max(1, left());
      if (R.s > 0) basta(R);
      R.s = 0;
      R.pre = R.cam = null;
      R.ps = [chiLegge(R, [R.chi])];
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  rovS: v => {
    S.rov.n = +v;
  },
  rovVia: () => {
    const R = S.R;
    if (R.g !== 'rovescio' || R.s !== 0 || mancaTel(R)) return;
    R.s = 1;
    clock(3);
  },
  // e = 'no' ha detto quella sbagliata e va avanti, 'si' ha detto quella giusta e riparte
  rovE: e => {
    const R = S.R;
    if (R.g !== 'rovescio' || R.s !== 2) return;
    R.prima = [R.k, R.top, R.topT, [...R.giu], R.ult];
    R.mosse++;
    R.ult = { i: R.k, e };
    if (e === 'si') {
      R.giu.push(R.k);
      R.k = 0;
      return void buzz();
    }
    R.k++;
    if (R.k > R.top) {
      R.top = R.k;
      R.topT = rovUsati(R);
    }
    if (R.k < R.L.length) return void beep(520 + R.k * 22, 0.08);
    vittoria();
    rovChiude(R);
  },
  rovU: () => {
    const R = S.R;
    if (R.g !== 'rovescio' || R.s !== 2 || !R.prima) return;
    [R.k, R.top, R.topT, R.giu, R.ult] = R.prima;
    R.prima = null;
    R.mosse++;
  },
  rovA: () => {
    const R = S.R;
    if (R.g !== 'rovescio' || R.s !== 3) return;
    R.pt[R.chi] = R.top;
    R.tm[R.chi] = R.topT;
    rovDopo(R) ? rovNuovo(R) : classTFine(R);
  },
});
