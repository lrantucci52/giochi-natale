// Telefono: chi legge le domande a voce (Otto al volo, Tutto sbagliato) e chi sceglie la categoria.
// La domanda è grande, da leggere d’un fiato; sotto ci sono la risposta e i due tasti per segnare.
Object.assign(V, {
  leggi: s => (
    (m.className = 'leggo'),
    [
      el('p', { class: 'numero' }, s.n),
      el('p', { class: `daleggere ${s.t.length > 75 ? 'fitta' : ''}` }, s.t),
      s.c ? el('p', { class: 'giustaE' }, el('small', {}, 'Risposta'), s.c) : null,
      s.s ? el('p', { class: 's' }, s.s) : null,
      el('div', { class: 'segna' }, ...pulsanti(s)),
      s.b2?.length ? el('div', { class: 'segna2' }, ...pulsanti({ ...s, b: s.b2 })) : null,
    ]
  ),
  catego: s => [
    el('h1', {}, s.t),
    el(
      'div',
      { class: 'catego' },
      ...s.b.map(([a, v, t, i, c]) => {
        const e = el(
          'button',
          { style: `--h:${c}`, on: { click: () => (vibra(15), manda({ t: 'act', k: s.k, a, v })) } },
          el('span', { class: 'segnetto' }),
          el('b', {}, t),
        );
        e.firstChild.innerHTML = ico(i);
        return e;
      }),
    ),
  ],
});
