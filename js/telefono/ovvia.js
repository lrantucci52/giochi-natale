// Telefono: La più ovvia. La lista delle risposte ce l’ha solo chi presenta, e tocca quella che ha sentito.
Object.assign(V, {
  // s.r le risposte in ordine [testo, punti, che cosa vale lo stesso, 0 coperta | 1 già scoperta | 2 già detta dal primo],
  // s.b i pulsanti: quelli con il numero di una risposta stanno sulla sua riga, gli altri in fondo
  ovvia: s => {
    m.className = 'ovvt';
    const premi = (a, v) => e => {
      m.querySelectorAll('button').forEach(x => (x.disabled = true));
      e.currentTarget.classList.add('presa');
      vibra(15);
      manda({ t: 'act', k: s.k, a, v });
      setTimeout(() => m.querySelectorAll('button.viva').forEach(x => (x.disabled = false)), 1500);
    };
    const suRiga = b => b.length < 3;
    return [
      el('div', {}, el('h1', {}, s.t), el('p', { class: 's' }, s.s)),
      el(
        'div',
        { class: 'ovvl' },
        ...s.r.map(([t, n, vale, stato], i) => {
          const b = s.b.find(x => suRiga(x) && x[1] === i),
            dentro = [
              el(
                'span',
                {},
                el('b', {}, t),
                vale && !stato ? el('small', {}, `anche ${vale}`) : null,
                stato === 2 ? el('small', {}, 'già detta') : null,
              ),
              el('i', {}, String(n)),
            ];
          return b
            ? el('button', { class: 'viva', on: { click: premi(b[0], b[1]) } }, ...dentro)
            : el('div', { class: stato ? 'fatta' : '' }, ...dentro);
        }),
      ),
      el(
        'div',
        { class: 'ovvb' },
        ...s.b
          .filter(b => !suRiga(b))
          .map(([a, v, t, c]) => el('button', { class: `btn viva ${c}`, on: { click: premi(a, v) } }, t)),
      ),
    ];
  },
});
