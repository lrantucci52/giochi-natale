// Gioco: Film in emoji. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/emoji.js.
G.emoji = {
  n: 'Film in emoji',
  sub: 'Il primo che lo urla vince',
  ic: 'clapperboard',
  c: ['#4c8dff', '#2340a8'],
  tv: 'Urlate il titolo del film: il primo vince.',
  how: ['Guardate le emoji e urlate il titolo.', '1 punto al primo che indovina.'],
  init: R => (R.i = deal('emoji')),
  view: R => {
    const x = tx(R);
    return `<div class="card"><p style="font-size:clamp(56px,8rem,320px);line-height:1.15">${x.c}</p></div>${
      R.s === 0
        ? `${
            R.h
              ? mid(
                  x.t
                    .split(' ')
                    .map(w => esc(w[0]) + ' _'.repeat(w.length - 1))
                    .join(' &emsp; '),
                )
              : ''
          }${row(btn('step', 'Mostra il titolo', 'pri', 2), R.h ? '' : btn('help', 'Un aiutino'))}`
        : `${big(esc(x.t))}${R.s === 2 ? mid('Chi l’ha detto per primo?') + pick(here(), 'uno') + btn('step', 'Nessuno', '', 3) : again()}`
    }`;
  },
};
