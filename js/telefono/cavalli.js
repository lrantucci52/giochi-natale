// Telefono: la corsa dei cavalli. Si punta toccando un cavallo e finché non si parte si può cambiare. c: [colore, nome, probabilità, punti, numero scuro]
V.cavalli = s => [
  el('h1', {}, s.t),
  el(
    'div',
    { class: 'puntate' },
    ...s.c.map(([c, nome, p, pt, scuro], k) =>
      el(
        'button',
        {
          'aria-pressed': s.my === k,
          style: `--h:${c}`,
          on: {
            click: () => {
              vibra(12);
              rispondi(k);
            },
          },
        },
        el('span', { class: `cavnum ${scuro ? 'scuro' : ''}`, style: `--h:${c}` }, k + 1),
        el('b', {}, nome),
        el('span', { class: 'quota' }, el('b', {}, p + '%'), el('small', {}, pt === 1 ? '1 punto' : pt + ' punti')),
      ),
    ),
  ),
  s.my == null
    ? el('p', { class: 's' }, 'La percentuale è quante volte vince. Il favorito vale meno.')
    : inviato(`Punti su ${s.c[s.my][1]}. Puoi cambiare finché non si parte.`),
];
