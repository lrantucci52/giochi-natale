// Gioco: Prova a non ridere. Uno resiste, uno lo fa ridere, un pulsante solo. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/ridere.js.
G.ridere = {
  n: 'Prova a non ridere',
  min: 2,
  sub: 'Chi ride perde',
  ic: 'laugh',
  c: '#f2662b',
  tv: 'Resisti senza ridere, con l’acqua in bocca.',
  need: 'Servono un bicchiere d’acqua e un asciugamano, ma si può fare anche senz’acqua',
  tempi: { s: 'Quanto bisogna resistere', L: [30, 45, 60], base: 45 },
  how: [
    'Uno si mette in bocca un sorso d’acqua: per {tempo} non deve ridere.',
    'L’altro prova a farlo ridere con l’idea che appare sulla TV. Se non gli piace, ne chiede un’altra.',
    'Se ride, toccate «Ha riso!» e il punto va a chi ce l’ha fatta. Se il tempo finisce, va a chi ha resistito.',
  ],
  init: R => {
    R.ps = draw('ridere', 2);
    R.i = deal('ridere');
  },
  view: R =>
    R.s === 0
      ? `${cast(['Non deve ridere', 'Lo fa ridere'])}${btn('timer', `Via, ${aParole(tempoDi('ridere'))}`, 'pri', tempoDi('ridere'))}`
      : R.s === 1
        ? `${mid(`<b>${N(R.ps[1])}</b>, fai ridere <b>${N(R.ps[0])}</b>`)}${card(tx(R).t)}${time()}${btn('riso', 'Ha riso!', 'pri grande')}${row(unaltra(), pausa())}`
        : `${mid(R.riso ? `${N(R.ps[0])} ha riso` : `${N(R.ps[0])} ha resistito`)}${big(`Vince ${N(R.ps[R.riso ? 1 : 0])}`)}${R.riv ? '' : btn('rivincita', 'Ora al contrario', 'sm')}${again()}`,
  tel: (R, id) =>
    R.s !== 1 || !R.ps.includes(id)
      ? null
      : id === R.ps[1]
        ? segreta(R, id, `Fai ridere ${name(R.ps[0])}`, tx(R).t, 'Vale tutto, tranne toccare.', [['hint', '', 'Un’altra', '']])
        : { v: 'attesa', t: 'Non ridere!', s: 'Guarda chi hai davanti e resisti.' },
  end: R => risoFine(R, false),
};

const risoFine = (R, riso) => {
  basta(R);
  R.riso = riso;
  R.s = 2;
  if (riso) buzz();
  award([[R.ps[riso ? 1 : 0], 1]]);
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  riso: () => {
    if (S.R.s === 1) risoFine(S.R, true);
  },
  // gli stessi due, a parti scambiate
  rivincita: () => {
    const R = S.R;
    Object.assign(R, { id: ++S.bn, s: 0, ps: [R.ps[1], R.ps[0]], i: deal('ridere'), riv: 1 });
  },
});
