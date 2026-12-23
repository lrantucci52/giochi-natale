// Gioco: Questo o quello. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/lati.js.
G.lati = {
  n: 'Questo o quello',
  sub: 'Preferiresti… Schieratevi',
  ic: 'columns-2',
  c: ['#0a84ff', '#0048a8'],
  tv: 'Che cosa preferiresti? Scegliete un lato.',
  how: [
    'Appaiono due opzioni. Votate dal telefono, oppure al tre andate a sinistra o a destra della TV.',
    'Una persona per lato ha 10 secondi per difendere la scelta.',
    '1 punto a chi sta in maggioranza, niente se è parità. Chi resta completamente solo prende 3 punti per il coraggio.',
  ],
  init: R => (R.i = deal('lati')),
  view: R => {
    const x = tx(R),
      h = `<div class="halves"><div>${big(x.a)}</div><div>${big(x.b)}</div></div>`;
    return R.s === 0
      ? `${h}${info(R)}${row(btn('voti', anyTel() ? 'Si vota' : 'Conta fino a tre', 'pri'), btn('hint', 'Altra scelta'))}${livSeg('lati')}`
      : R.s === 1
        ? h + count()
        : R.s === 2
          ? h +
            (R.b
              ? votoView(R)
              : `${mid('Tocca chi è a <b>sinistra</b>. Gli altri contano a destra.')}${pick(here())}${btn('dueM', 'Conferma', 'pri')}`)
          : `${meta2(R, x.a, x.b)}${again()}`;
  },
  apri: R =>
    apriVoto(R, {
      t: 'Preferiresti…',
      who: here(),
      o: [
        ['a', tx(R).a],
        ['b', tx(R).b],
      ],
    }),
  chiuso: (R, b) => meta1(R, b.v, 3),
  end: R => {
    R.s = 2;
    beep(990, 0.4);
  },
};
