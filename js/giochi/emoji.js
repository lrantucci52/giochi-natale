// Gioco: Film e serie in emoji. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/emoji.js.
G.emoji = {
  n: 'Film e serie in emoji',
  cerca: 'film serie tv cinema netflix titolo indovina',
  min: 2,
  sub: 'Il primo che lo urla vince',
  ic: 'clapperboard',
  c: '#3d7dff',
  tv: 'Urlate il titolo: il primo vince.',
  how: ['Guardate le emoji e urlate il titolo.', '1 punto al primo che indovina.'],
  filtro: x => S.emo === 't' || (S.emo === 's') === !!x.s,
  opz: () => [
    [
      'Che cosa si indovina',
      '',
      seg(
        'emoC',
        [
          ['f', 'Solo film'],
          ['s', 'Solo serie TV'],
          ['t', 'Tutti e due'],
        ],
        S.emo,
      ),
    ],
  ],
  init: R => (R.i = deal('emoji')),
  view: R => {
    const x = tx(R);
    return `${S.emo === 't' ? mid(x.s ? 'Serie TV' : 'Film', 'mu') : ''}<div class="card"><p style="font-size:clamp(56px,${here().length > 20 ? 5.5 : 8}rem,320px);line-height:1.15">${x.c}</p></div>${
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

/* azioni dei pulsanti */
Object.assign(ACT, { emoC: v => (S.emo = v) });
