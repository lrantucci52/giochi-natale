// Gioco: Questo o quello. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/lati.js.
G.lati = {
  n: 'Questo o quello',
  sub: 'Preferiresti…',
  ic: 'columns-2',
  c: '#0a84ff',
  tv: 'Che cosa preferiresti? Scegliete un lato.',
  how: [
    'Appaiono due opzioni. Votate dal telefono, oppure al tre andate a sinistra o a destra della TV.',
    'Una persona per lato ha 10 secondi per difendere la scelta.',
    '1 punto a chi sta in maggioranza, niente se è parità. Chi resta completamente solo prende 3 punti.',
  ],
  telefoni: 1,
  opz: () => [sorsoOpz('lati', 'La minoranza', 'Un sorso a chi è in minoranza, se ha scelto di bere')],
  init: R => (R.i = deal('lati')),
  view: R => {
    const x = tx(R),
      h = `<div class="halves"><div>${big(x.a)}</div><div>${big(x.b)}</div></div>`;
    return R.s === 0
      ? `${h}${info(R)}${row(btn('voti', anyTel() ? 'Si vota' : 'Conta fino a tre', 'pri'), unaltra())}`
      : R.s === 1
        ? h + count()
        : R.s === 2
          ? h +
            (R.b
              ? votoView(R)
              : `${mid('Tocca chi è a <b>sinistra</b>. Gli altri contano a destra.')}${pick(here())}${btn('dueM', 'Conferma', 'pri')}`)
          : `${meta2(R, x.a, x.b)}${again()}`;
  },
  tavola: R =>
    R.s === 0
      ? [
          ['t', tx(R).a],
          ['m', 'oppure'],
          ['t', tx(R).b],
        ]
      : R.s === 3
        ? [
            [
              'lati',
              [
                [tx(R).a, volti(R.A)],
                [tx(R).b, volti(R.B)],
              ],
            ],
            ...(R.txt ? [['p', R.txt]] : []),
          ]
        : R.s === 'svela'
          ? null
          : [],
  apri: R =>
    apriVoto(R, {
      t: 'Preferiresti…',
      who: here(),
      barre: 2,
      o: [
        ['a', tx(R).a],
        ['b', tx(R).b],
      ],
    }),
  svela: () => suspense('Da che parte sta il gruppo?'),
  mio: metaMio,
  chiuso: (R, b) => {
    R.vt = b.v;
    svela(R, 'metaS');
  },
  end: R => {
    R.s = 2;
    beep(990, 0.4);
  },
};
