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
  opz: () => [
    [
      'A che cifra cambi idea?',
      S.ril
        ? 'Dopo il voto, chi ha detto no sceglie dal telefono quanto ci vorrebbe. Non dà punti'
        : 'Un’altra domanda a chi ha detto no',
      sw('solR', S.ril, 'Chiedi la cifra a chi ha detto no'),
    ],
    sorsoOpz('soldi', 'La minoranza', 'Un sorso a chi è in minoranza, se ha scelto di bere'),
  ],
  init: R => (R.i = deal('soldi')),
  view: R => {
    const x = tx(R),
      t = card(euro(x.c), mid(x.t) + (R.s ? '' : info(R)));
    if (R.s === 'ril') return `${card(euro(x.c), mid(x.t))}${mid('Avete detto no. E per quanto, invece?')}${votoView(R)}`;
    if (R.s === 'cifre')
      return `${mid(x.t, 'mu')}<div class="rilanci">${RILANCI.map(([k, t]) => [
        t(x.c),
        Object.keys(R.cif).filter(i => R.cif[i] === k),
      ])
        .filter(([, L]) => L.length)
        .map(([t, L]) => `<div>${big(t, 'l')}<div class="row">${arrivano(L)}</div></div>`)
        .join('')}</div>${again()}`;
    return R.s === 0
      ? `${t}${row(btn('voti', 'Si vota', 'pri'), unaltra())}`
      : R.s === 2
        ? `${t}${R.b ? votoView(R) : `${mid('Al tre alzate la mano. Tocca chi dice <b>sì</b>, gli altri contano come no.')}${pick(here())}${btn('dueM', 'Conferma', 'pri')}`}`
        : `${mid(x.t, 'mu')}${meta2(R, 'Sì', 'No')}${S.ril && R.B.some(tel) ? row(btn('solC', 'A che cifra cambiate idea?', 'pri'), btn('next', 'Avanti')) : again()}`;
  },
  apri: R =>
    apriVoto(R, {
      t: `Per ${euro(tx(R).c)}`,
      s: tx(R).t,
      who: here(),
      barre: 2,
      o: [
        ['a', 'Sì, lo farei'],
        ['b', 'No, mai'],
      ],
    }),
  svela: R => suspense(`${tx(R).t}: e quindi?`),
  mio: metaMio,
  chiuso: (R, b) => {
    if (b.ril) {
      R.cif = b.v;
      R.s = 'cifre';
      return;
    }
    R.vt = b.v;
    svela(R, 'metaS');
  },
};
// quanto ci vorrebbe per far cambiare idea a chi ha detto no
const RILANCI = [
  ['x2', c => euro(c * 2)],
  ['x5', c => euro(c * 5)],
  ['x10', c => euro(c * 10)],
  ['x100', c => euro(c * 100)],
  ['mai', () => 'Mai'],
];

/* azioni dei pulsanti */
Object.assign(ACT, {
  solR: () => (S.ril = !S.ril),
  solC: () => {
    const R = S.R,
      c = tx(R).c;
    R.s = 'ril';
    apriVoto(R, {
      ril: 1,
      t: 'Per quanto lo faresti?',
      s: tx(R).t,
      who: R.B.filter(tel).map(P),
      o: RILANCI.map(([k, t]) => [k, k === 'mai' ? 'Mai nella vita' : t(c)]),
    });
  },
});
