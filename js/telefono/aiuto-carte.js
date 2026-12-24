// Telefono: «Quanto valgono le carte». Un foglio che si apre sopra la mano e non si chiude quando il gioco va avanti.
// AIUTI: b il pulsante, t il titolo, r i pezzi: ['carte', [[carta, nome, valore]]], ['elenco', titolo, [[a, b]]] o ['testo', frase].
const AIUTI = {
  briscola: {
    b: 'Valori',
    t: 'Quanto valgono le carte',
    m: 'n',
    r: [
      ['testo', 'Dalla più forte alla più debole. Vale per ogni seme.'],
      [
        'carte',
        [
          [0, 'Asso', '11 punti'],
          [2, 'Tre', '10 punti'],
          [9, 'Re', '4 punti'],
          [8, 'Cavallo', '3 punti'],
          [7, 'Fante', '2 punti'],
        ],
      ],
      ['testo', 'Poi 7, 6, 5, 4 e 2: non danno punti, e il 2 è il più debole.'],
      [
        'elenco',
        'Chi prende',
        [
          ['C’è una briscola', 'Vince la briscola più alta'],
          ['Nessuna briscola', 'Vince la più alta del seme uscito per primo'],
          ['Per vincere', '61 punti su 120'],
        ],
      ],
      [
        'elenco',
        'Parole da tavolo',
        [
          ['Carico', 'Un asso o un tre: tanti punti'],
          ['Liscio', 'Una carta che non vale niente'],
          ['Strozzare', 'Prendere con una carta più alta dello stesso seme'],
        ],
      ],
      [
        'elenco',
        'I segni con il compagno, per le briscole',
        [
          ['Asso', 'Labbra strette sopra i denti'],
          ['Tre', 'Bocca storta da un lato'],
          ['Re', 'Occhi al cielo'],
          ['Cavallo', 'Punta della lingua'],
          ['Fante', 'Alzata di spalle'],
        ],
      ],
    ],
  },
};
const Aiuto = {
  apri(k) {
    const a = AIUTI[k],
      d = el('dialog', { class: 'aiutoc', 'aria-label': a.t });
    d.append(
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, a.t),
        el('button', { class: 'btn sm2', on: { click: () => d.close() } }, 'Chiudi'),
      ),
      ...a.r.map(([tipo, x, y]) =>
        tipo === 'testo'
          ? el('p', { class: 's' }, x)
          : tipo === 'carte'
            ? el('div', { class: 'valori' }, ...x.map(([c, n, v]) => el('div', {}, cartina(c, a.m), el('b', {}, n), el('small', {}, v))))
            : el('section', {}, el('h2', {}, x), el('dl', {}, ...y.flatMap(([p, q]) => [el('dt', {}, p), el('dd', {}, q)]))),
      ),
    );
    d.addEventListener('click', e => e.target === d && d.close());
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  },
};
