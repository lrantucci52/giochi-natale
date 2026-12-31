// Gioco: Film e serie in emoji. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/emoji.js.
G.emoji = {
  n: 'Film e serie in emoji',
  cerca: 'film serie tv cinema netflix titolo indovina',
  min: 2,
  sub: 'Il primo che lo sa vince',
  ic: 'clapperboard',
  c: '#3d7dff',
  tv: 'Il primo che dice il titolo giusto vince.',
  how: [
    'Guardate le emoji: che titolo è?',
    'Con il telefono: il primo che tocca «La so!» lo dice ad alta voce, poi controlla se era giusto. Se sbaglia, tocca al secondo.',
    'Senza telefono si urla il titolo, e alla fine toccate chi l’ha detto per primo.',
    '1 punto al primo che indovina.',
  ],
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
  init: R => {
    R.i = deal('emoji');
    R.no = []; // chi ha già sbagliato questo titolo
    Buzzer.apri(R);
  },
  buz: {
    vale: R => !R.s,
    chi: R =>
      here()
        .map(p => p.id)
        .filter(i => !R.no.includes(i)),
    primo: (R, x) => {
      R.pr = x.id;
      R.ve = 0;
    },
  },
  view: R => {
    const x = tx(R),
      p = emoChi(R);
    return `${S.emo === 't' ? mid(x.s ? 'Serie TV' : 'Film', 'mu') : ''}<div class="card frase"><p style="font-size:clamp(56px,${here().length > 20 ? 5.5 : 8}rem,320px);line-height:1.15">${x.c}</p></div>${
      R.s === 0 && p
        ? `${volto(p)}${mid('Dillo ad alta voce!')}${R.bz.L.length > 1 ? Buzzer.fila(R, 5, true) : ''}${row(btn('emoR', 'Giusto', 'ok', 1), btn('emoR', 'Sbagliato', '', 0))}`
        : R.s === 0
          ? `${
              R.h
                ? mid(
                    x.t
                      .split(' ')
                      .map(w => esc(w[0]) + ' _'.repeat(w.length - 1))
                      .join(' &emsp; '),
                  )
                : ''
            }${row(btn('step', 'Mostra il titolo', 'pri', 2), R.h ? '' : btn('help', 'Un aiuto'))}`
          : `${big(esc(x.t))}${R.vince ? `<div class="row"><span class="mid mu">L’ha detto</span>${tag(R.vince)}</div>` : ''}${R.s === 2 ? mid('Chi l’ha detto per primo?') + pick(here(), 'uno') + btn('step', 'Nessuno', '', 3) : again()}`
    }`;
  },
  // chi tocca per primo «La so!» risponde a voce; il titolo lo vede solo lui, così se sbaglia gli altri vanno avanti
  tel: (R, id) => {
    const p = emoChi(R);
    R.no ||= [];
    if (R.s) return R.vince === id ? attendi('Giusto!', tx(R).t) : null;
    if (p === id)
      return {
        v: 'parola',
        k: `er${R.id}.${R.i}.${R.no.length}.${R.ve ? 1 : 0}`,
        t: R.ve ? 'Era' : 'Dillo ad alta voce',
        w: R.ve ? tx(R).t : 'Che titolo è?',
        s: R.ve ? 'L’hai detto giusto?' : 'Poi controlla qui se era giusto.',
        b: R.ve
          ? [
              ['emoR', 1, 'Giusto', 'ok'],
              ['emoR', 0, 'Sbagliato', ''],
            ]
          : [['emoV', '', 'L’ho detto, controlla', 'pri']],
        lib: 1,
      };
    if (R.no.includes(id)) return attendi('Stavolta no', 'Aspetta il prossimo titolo.');
    return Buzzer.tel(R, id, { w: tx(R).c, etichetta: 'La so!' });
  },
  suo: R => (R.s === 0 && emoChi(R) ? [[emoChi(R), 'emoR']] : []),
  fa: R => R.s === 0 && emoChi(R) && 'controlla il titolo',
};
// chi sta rispondendo adesso (se è uscito, nessuno)
const emoChi = R => (R.pr && P(R.pr) && !P(R.pr).off ? R.pr : null);

/* azioni dei pulsanti */
Object.assign(ACT, {
  emoC: v => (S.emo = v),
  emoV: () => {
    S.R.ve = 1;
  },
  emoR: v => {
    const R = S.R,
      p = emoChi(R);
    if (R.s || !p) return;
    ripensabile(R);
    R.pr = null;
    if (!+v) {
      R.no.push(p);
      buzz();
      return void Buzzer.sbaglia(R); // se un altro ha già toccato, adesso prova lui
    }
    R.vince = p;
    good();
    give([p], 1);
    R.s = 3;
  },
});
