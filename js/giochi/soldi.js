// Gioco: Lo faresti per soldi?. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/soldi.js.
G.soldi = {
  n: 'Lo faresti per soldi?',
  sub: 'La minoranza perde',
  ic: 'banknote',
  c: '#30a14e',
  tv: 'Accetti la cifra? Votate sì o no: la minoranza perde.',
  how: [
    'Appare una proposta con una cifra.',
    'Ognuno vota in segreto se lo farebbe davvero.',
    'Una persona della minoranza spiega perché. È solo un’ipotesi: nessuno deve farlo davvero.',
    '1 punto a chi sta in maggioranza. Niente se è parità o se votano tutti uguale.',
  ],
  telefoni: 1,
  init: R => (R.i = deal('soldi')),
  view: R => {
    const x = tx(R),
      t = card(`${x.c.toLocaleString('it-IT')} €`, mid(x.t) + (R.s ? '' : info(R)));
    return R.s === 0
      ? `${t}${row(btn('voti', 'Si vota', 'pri'), btn('hint', 'Altra proposta'))}`
      : R.s === 2
        ? `${t}${R.b ? votoView(R) : `${mid('Al tre alzate la mano. Tocca chi dice <b>sì</b>, gli altri contano come no.')}${pick(here())}${btn('dueM', 'Conferma', 'pri')}`}`
        : `${mid(x.t, 'mu')}${meta2(R, 'Sì', 'No')}${again()}`;
  },
  apri: R =>
    apriVoto(R, {
      t: `Per ${tx(R).c.toLocaleString('it-IT')} €`,
      s: tx(R).t,
      who: here(),
      o: [
        ['a', 'Sì, lo farei'],
        ['b', 'No, mai'],
      ],
    }),
  svela: R => suspense(`${tx(R).t}: e quindi?`),
  chiuso: (R, b) => {
    R.vt = b.v;
    svela(R, 'metaS');
  },
};
