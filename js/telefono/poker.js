// Telefono: il poker. Le due carte in mano (js/telefono/mano.js, si coprono con l'occhio), quelle comuni in piccolo e le mosse.
// Per puntare si apre il pannello: le cifre pronte (s.pr [[nome, cifra]]) o le fiches da aggiungere, poi si conferma. s.n [azione, minimo, massimo, passo].
const Pok = { k: '', n: 0, via: '' }; // la schermata per cui è aperto il pannello, la cifra scelta, quella già mandata
const pannelloPok = s => {
  const [az, , max] = s.n,
    tutto = Pok.n === s.fi + s.met,
    metti = n => {
      Pok.n = n;
      vibra(10);
      disegna();
    },
    pila = el('div', { class: 'pokpila' });
  pila.innerHTML = Fiches.pila(Pok.n);
  return [
    el(
      'div',
      { class: 'panno1 pokpunta' },
      pila,
      el(
        'div',
        {},
        el('small', {}, s.pt ? 'Rilanci a' : 'Punti'),
        el('b', { class: 'cifram' }, Pok.n),
        el('small', {}, `Ti restano ${s.fi + s.met - Pok.n}`),
      ),
    ),
    el(
      'div',
      { class: 'segnali pokpronte' },
      ...s.pr.map(([t, n]) =>
        el(
          'button',
          { class: 'btn sm2', 'aria-pressed': Pok.n === n, on: { click: () => metti(n) } },
          el('b', {}, t),
          el('small', {}, n),
        ),
      ),
    ),
    el(
      'div',
      { class: 'tagli' },
      ...[10, 50, 100, 500].map(v => {
        const e = el('button', {
          'aria-label': `Aggiungi ${v}`,
          disabled: Pok.n + v > max ? '' : false,
          on: { click: () => metti(Pok.n + v) },
        });
        e.innerHTML = Fiches.svg(v);
        return e;
      }),
    ),
    el(
      'div',
      { class: 'tastim' },
      el('button', { class: 'btn', on: { click: () => ((Pok.k = ''), disegna()) } }, 'Indietro'),
      el(
        'button',
        {
          class: 'btn pri',
          disabled: Pok.via === s.k ? '' : false,
          on: {
            click: () => {
              Pok.via = s.k;
              vibra(20);
              manda({ t: 'act', k: s.k, a: az, v: Pok.n });
              disegna();
              // se la TV non risponde si può riprovare
              setTimeout(() => ((Pok.via = ''), schermo.k === s.k && disegna()), 5100);
            },
          },
        },
        tutto ? `All in, ${Pok.n}` : `${s.pt ? 'Rilancia a' : 'Punta'} ${Pok.n}`,
      ),
    ),
  ];
};
Object.assign(V, {
  poker: s => {
    m.className = 'mia';
    Mazzo.prendi('f');
    const cop = Mano.coperte,
      apre = s.n && Pok.k === s.k,
      W = Math.min(innerWidth - 32, 560),
      occhio = tastoCopri(!cop),
      tasti = (s.b?.length || 0) + (s.n ? 1 : 0);
    return [
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, s.t),
        el('div', { class: 'testab' }, occhio, tastoAiuto(s)),
        s.s ? el('p', { class: 's' }, s.s) : null,
      ),
      el(
        'div',
        { class: 'tavolino pokcom' },
        el(
          'div',
          { class: 'giocate' },
          ...[0, 1, 2, 3, 4].map(i => (s.bo[i] == null ? el('span', { class: 'cartina vuota' }) : cartina(s.bo[i], 'f'))),
        ),
        el('p', {}, el('small', {}, 'Piatto'), el('b', {}, s.pia)),
      ),
      ...(apre
        ? pannelloPok(s)
        : [
            el(
              'div',
              { class: `pokmie ${s.no ? 'via' : ''}` },
              Mano.ventaglio(s, W, Math.max(130, Math.min(290, innerHeight - 396 - (s.s ? 26 : 0))), 170),
            ),
            el('p', { class: 'pokho' }, cop ? 'Tieni premuto per sbirciare' : s.no ? '' : s.pu),
            el('p', { class: 'f pokfi' }, `Hai ${s.fi} fiches${s.met ? `, ${s.met} già sul tavolo` : ''}`),
            tasti
              ? el(
                  'div',
                  { class: `tastim ${tasti > 3 ? 'due' : ''}` },
                  ...pulsanti(s),
                  s.n
                    ? el(
                        'button',
                        {
                          class: 'btn',
                          on: {
                            click: () => {
                              Object.assign(Pok, { k: s.k, n: s.n[1] });
                              disegna();
                            },
                          },
                        },
                        s.pt ? 'Rilancia' : 'Punta',
                      )
                    : null,
                )
              : el('div', { class: 'giocam' }),
          ]),
    ];
  },
});
