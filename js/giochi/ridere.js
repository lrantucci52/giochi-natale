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
    'L’altro prova a farlo ridere con l’idea che appare solo sul suo telefono. Se non gli piace, ne chiede un’altra.',
    'Se ride si preme «Ha riso!» e il punto va a chi ce l’ha fatta. Se il tempo finisce, va a chi ha resistito.',
  ],
  init: R => {
    R.ps = draw('ridere', 2);
    R.i = deal('ridere');
  },
  view: R => {
    const f = R.s < 2 && ridePorta(R);
    return R.s === 0
      ? `${cast(['Non deve ridere', 'Lo fa ridere'])}${f?.presta ? avviso(`${N(R.ps[1])}, fatti prestare il telefono di <b>${N(f.presta)}</b>: l’idea appare lì`, 'smartphone') : ''}${btn('timer', `Via, ${aParole(tempoDi('ridere'))}`, 'pri', tempoDi('ridere'))}`
      : R.s === 1
        ? `${mid(`<b>${N(R.ps[1])}</b>, fai ridere <b>${N(R.ps[0])}</b>`)}${f ? avviso(`L’idea è solo sul telefono di <b>${N(f.su[0])}</b>`, 'smartphone') : card(tx(R).t)}${time()}${btn('riso', 'Ha riso!', 'pri grande')}${row(unaltra())}`
        : `${mid(R.riso ? `${N(R.ps[0])} ha riso` : `${N(R.ps[0])} ha resistito`)}${big(`Vince ${N(R.ps[R.riso ? 1 : 0])}`)}${R.riv ? '' : btn('rivincita', 'Ora al contrario', 'sm')}${again()}`;
  },
  tel: (R, id) => {
    const f = R.s < 2 && ridePorta(R);
    return R.s > 1 || (!R.ps.includes(id) && !f?.su.includes(id))
      ? null
      : id === R.ps[1] || f?.su.includes(id)
        ? R.s
          ? segreta(R, id, `Fai ridere ${name(R.ps[0])}`, tx(R).t, 'Vale tutto, tranne toccare.', [
              ['riso', '', 'Ha riso!', 'pri grande'],
              ['hint', '', 'Un’altra idea', ''],
            ])
          : portaPassa(f, id, [R.ps[1]]) ||
            pronto(
              R,
              'timer',
              tempoDi('ridere'),
              `Fai ridere ${name(R.ps[0])}`,
              'Parti quando ha l’acqua in bocca. Qui arriva un’idea.',
            )
        : R.s
          ? attendi('Non ridere!', 'Guarda chi hai davanti e resisti.')
          : attendi('Tu non devi ridere', 'Prendi un sorso d’acqua e tienilo in bocca.');
  },
  mio: (R, id) =>
    R.s === 2 && R.ps.includes(id)
      ? [R.ps[R.riso ? 1 : 0] === id ? 'Hai vinto!' : R.riso ? 'Hai riso!' : `${name(R.ps[0])} ha resistito`, '']
      : null,
  end: R => risoFine(R, false),
};

// l’idea la legge solo chi fa ridere: se non ha il telefono, su quello di un altro
const ridePorta = R => porta([R.ps[1]], [R.ps[0]]);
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
