// Gioco: La bomba. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/bomba.js.
G.bomba = {
  n: 'La bomba',
  sub: 'Passa il mandarino prima del botto',
  ic: 'bomb',
  c: ['#ff453a', '#93150f'],
  tv: 'Di’ una parola della categoria e passa il mandarino.',
  need: 'Serve un mandarino da passare',
  how: [
    'Il mandarino è la bomba. Chi lo ha dice una parola della categoria e lo passa. Niente ripetizioni.',
    'Il tempo è segreto. Chi lo ha in mano al botto perde 1 punto.',
  ],
  init: R => (R.i = deal('bomba')),
  view: R =>
    R.s === 0
      ? `${mid('La categoria è', 'mu')}${card(tx(R).t)}${row(btn('timer', 'Accendi la miccia', 'pri', 'b'), btn('hint', 'Altra categoria'))}`
      : R.s === 1
        ? `${card(tx(R).t)}${big('Tic tac…')}`
        : R.s === 2
          ? `<p class="big boom">BOOM!</p>${mid('Chi ha il mandarino in mano?')}${pick(here(), 'bomba')}`
          : `${mid('È scoppiata in mano a', 'mu')}${big(N(R.top))}${again()}`,
  end: R => {
    R.s = 2;
    buzz();
    beep(60, 1, 'square', 0.3);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  bomba: v => {
    S.R.top = v;
    give([v], -1);
    S.R.s = 3;
  },
});
