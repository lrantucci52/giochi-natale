// Gioco: Sfide lampo. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/sfide.js.
G.sfide = {
  n: 'Sfide lampo',
  sub: 'Un minuto, oggetti di casa, tifo',
  ic: 'trophy',
  c: ['#c86bff', '#7421ad'],
  tv: 'Uno contro uno, un minuto.',
  need: 'Servono oggetti di casa: cambia prova se manca qualcosa',
  how: [
    'Due sfidanti, la stessa prova, 60 secondi.',
    'Prima controllate di avere gli oggetti: se mancano, cambiate prova.',
    '2 punti a chi vince, 1 a testa se è parità.',
  ],
  init: R => {
    const t = S.teams.filter(t => team(t.id).length);
    R.ps = t.length > 1 ? draw('sfideT', 2, t).map(x => fair('sfide', team(x))) : draw('sfide', 2);
    R.i = deal('sfide');
  },
  view: R => {
    const x = tx(R),
      c = card(
        x.t,
        mid(x.p) + (R.s ? '' : `<p class="mu">${x.c === 'niente' ? 'Non serve niente' : 'Serve: ' + x.c}</p>${info(R)}`),
        'l',
      );
    return R.s === 0
      ? `${cast(['Sfidante', 'Sfidante'])}${c}${row(btn('timer', 'Via, 60 secondi', 'pri', 60), btn('hint', 'Cambia prova'))}`
      : R.s === 1
        ? `${c}${time()}${row(btn('step', 'Finita prima', '', 2), pausa())}`
        : R.s === 2
          ? `${big('Chi ha vinto?')}${pick(R.ps.map(P), 'sfide')}${btn('sfide', 'Parità', '', 'x')}`
          : `${big(R.top ? `Vince ${N(R.top)}` : 'Parità')}${again()}`;
  },
  end: R => {
    R.s = 2;
    buzz();
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sfide: v => {
    if (v === 'x') give(S.R.ps, 1);
    else {
      give([v], 2);
      S.R.top = v;
    }
    S.R.s = 3;
  },
});
