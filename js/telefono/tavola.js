// Telefono, serata senza TV: le cose di tutti che di solito si vedono sulla TV (che righe sono: js/tv/tavola.js).
const Tavola = {
  facce: L => el('div', { class: 'tbfacce' }, ...L.map(([n, i, a]) => el('span', {}, av(n, i, a), n))),
  righe: {
    su: t => el('p', { class: 'tbsu' }, t),
    p: t => el('p', { class: 's' }, t),
    chi: (t, L) => el('section', { class: 'tb' }, el('h2', {}, t), Tavola.facce(L)),
    lati: L =>
      el(
        'section',
        { class: 'tb tblati' },
        ...L.map(([t, F]) => el('div', {}, el('h2', {}, t, el('b', {}, String(F.length))), Tavola.facce(F))),
      ),
    cl: (L, t) =>
      el(
        'section',
        { class: 'tb' },
        t ? el('h2', {}, t) : null,
        el(
          'ol',
          {},
          ...L.map(([pos, n, i, a, x]) =>
            el(
              'li',
              { class: `${pos === 1 && x > 0 ? 'primo' : ''} ${i === schermo.me?.id ? 'io' : ''}` },
              el('b', {}, String(pos)),
              av(n, i, a),
              el('span', {}, n),
              el('b', {}, String(x)),
            ),
          ),
        ),
      ),
  },
  // dentro la pagina: quello che sta in cima, e il resto prima dei pulsanti di chi comanda
  metti(parti, s) {
    const fa = ([k, ...x]) => Tavola.righe[k](...x),
      k = parti.findIndex(e => e.matches?.('.cm,.qrinvito'));
    parti.splice(k < 0 ? parti.length : k, 0, ...s.tb.filter(r => r[0] !== 'su').map(fa));
    parti.unshift(...s.tb.filter(r => r[0] === 'su').map(fa));
  },
};
// fuori dai giochi: far entrare gli altri. Finché si è soli il codice è già aperto
const invito = s => {
  const su = bozza.inv ?? s.inv < 2;
  return [
    el(
      'section',
      { class: 'qrinvito' },
      ...(su ? Invito.parti() : []),
      s.inv > 1 || !su
        ? el(
            'button',
            {
              class: `btn ${su ? 'sm2' : ''}`,
              on: {
                click: () => {
                  bozza.inv = !su;
                  disegna();
                },
              },
            },
            su ? 'Chiudi il codice' : 'Fai entrare gli amici',
          )
        : null,
    ),
  ];
};
