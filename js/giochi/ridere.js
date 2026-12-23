// Gioco: Prova a non ridere. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/ridere.js.
G.ridere = {
  n: 'Prova a non ridere',
  sub: 'Bocca piena d’acqua, faccia seria',
  ic: 'laugh',
  c: ['#ff7a45', '#bd3300'],
  tv: 'Chi ride è fuori.',
  need: 'Servono bicchieri d’acqua e un asciugamano',
  how: [
    'Due persone si siedono di fronte con un piccolo sorso d’acqua in bocca. Versione asciutta: senza acqua, perde chi mostra i denti.',
    'Il giullare ha 45 secondi per farle ridere con quello che appare in TV.',
    '1 punto a chi resiste, 1 al giullare per ognuno che cede.',
  ],
  init: R => {
    R.ps = draw('ridere', 3);
    R.i = deal('ridere');
  },
  view: R =>
    R.s === 0
      ? `${cast(['Resiste', 'Resiste', 'Giullare'])}${btn('timer', 'Via, 45 secondi', 'pri', 45)}${livSeg('ridere')}`
      : R.s === 1
        ? `${mid(`${N(R.ps[2])}, tocca a te`)}${card(tx(R).t, info(R))}${time()}${row(btn('step', 'Hanno riso tutti e due', '', 2), btn('hint', 'Cambia'), pausa())}`
        : R.s === 2
          ? `${big('Chi ha riso?')}${pick(R.ps.slice(0, 2).map(P))}${btn('ridere', R.sel.length ? 'Conferma' : 'Nessuno dei due', 'pri')}`
          : `${big(R.sel.length === 2 ? 'Vince il giullare' : R.sel.length ? 'Uno ha ceduto' : 'Facce di pietra')}${again()}`,
  end: R => {
    R.s = 2;
    buzz();
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  ridere: () => {
    const R = S.R;
    award([
      ...R.ps
        .slice(0, 2)
        .filter(i => !R.sel.includes(i))
        .map(i => [i, 1]),
      [R.ps[2], R.sel.length],
    ]);
    R.s = 3;
  },
});
