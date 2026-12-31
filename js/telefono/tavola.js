// Telefono, serata senza TV: le cose di tutti che di solito si vedono sulla TV (che righe sono: js/tv/tavola.js).
const Tavola = {
  facce: L => el('div', { class: 'tbfacce' }, ...L.map(([n, i, a]) => el('span', {}, av(n, i, a), n))),
  // un testo con le parti in grassetto
  frase: t => t.split(/\u0002|\u0003/).map((x, k) => (k % 2 ? el('b', {}, x) : x)),
  tanti: L => L.map(r => Tavola.righe[r[0]](...r.slice(1))),
  righe: {
    su: t => el('p', { class: 'tbsu' }, t),
    t: t => el('p', { class: `tbt ${t.length > 60 ? 'lunga' : /[\p{L}\p{N}]/u.test(t) ? '' : 'emo'}` }, ...Tavola.frase(t)),
    p: t => el('p', { class: 'tbp' }, ...Tavola.frase(t)),
    m: t => el('p', { class: 's' }, ...Tavola.frase(t)),
    h: t => el('h2', { class: 'tbh' }, t),
    chi: (t, L) =>
      t
        ? el('section', { class: 'tb' }, el('h2', {}, t), Tavola.facce(L))
        : L.length < 3
          ? el('div', { class: 'tbvolti' }, ...L.map(([n, i, a]) => el('span', {}, av(n, i, a), el('b', {}, n))))
          : el('section', { class: 'tb' }, Tavola.facce(L)),
    ruoli: L =>
      el(
        'section',
        { class: 'tb tbruoli' },
        ...L.map(([c, [n, i, a]]) =>
          el('div', {}, i ? av(n, i, a) : null, el('span', {}, el('b', {}, n), el('small', {}, ...Tavola.frase(c)))),
        ),
      ),
    lati: L =>
      el(
        'section',
        { class: 'tb tblati' },
        ...L.map(([t, F]) =>
          el('div', {}, el('h2', {}, el('span', {}, ...Tavola.frase(t)), el('b', {}, String(F.length))), Tavola.facce(F)),
        ),
      ),
    voti: L => {
      const n = x => parseInt(x, 10) || 0,
        max = Math.max(1, ...L.map(x => n(x[1])));
      return el(
        'section',
        { class: 'tb tbvoti' },
        ...L.map(([t, v, F, si]) =>
          el(
            'div',
            { class: si ? 'si' : '' },
            F.length ? el('span', { class: 'tbmazzo' }, ...F.slice(0, 3).map(x => av(...x))) : null,
            el('span', {}, ...Tavola.frase(t)),
            el('b', {}, v),
            n(v) ? el('i', { style: `width:${Math.round((n(v) / max) * 100)}%` }) : null,
          ),
        ),
      );
    },
    punti: L =>
      el(
        'section',
        { class: `tbpunti ${L.length > 2 ? 'tre' : ''}` },
        ...L.map(([n, p, c, su, nota]) =>
          el(
            'div',
            { class: su ? 'su' : '', style: `--h:${c}` },
            el('span', {}, n),
            el('b', {}, ...Tavola.frase(p)),
            nota ? el('small', {}, ...Tavola.frase(nota)) : null,
          ),
        ),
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
    vince: (t, n, F) =>
      el(
        'section',
        { class: 'tbvince' },
        el('img', { src: 'figure/coppa.webp', alt: '', width: 480, height: 475 }),
        el('p', { class: 's' }, ...Tavola.frase(t)),
        el('p', { class: 'tbt' }, ...Tavola.frase(n)),
        F.length > 1 ? Tavola.facce(F) : null,
      ),
    righe: L =>
      el(
        'section',
        { class: 'tb tbrighe' },
        ...L.map(([f, t, su]) =>
          el(
            'div',
            { class: su ? 'su' : '' },
            f ? av(...f) : null,
            f ? el('span', {}, f[0]) : null,
            t ? el('b', {}, ...Tavola.frase(t)) : null,
          ),
        ),
      ),
    voci: L =>
      L.length < 2
        ? el('p', { class: 'tbp' }, ...Tavola.frase(L[0]))
        : el('section', { class: 'tb tbvoci' }, ...L.map(t => el('p', {}, ...Tavola.frase(t)))),
    // [[testo, sotto, 1 giusta 0 sbagliata]]
    esiti: L =>
      el(
        'section',
        { class: 'tb tbesiti' },
        ...L.map(([t, x, si]) =>
          el(
            'div',
            { class: si ? 'si' : 'no' },
            el('span', {}, t, x ? el('small', {}, x) : null),
            el('b', { 'aria-label': si ? 'Giusta' : 'Sbagliata' }, si ? '✓' : '✗'),
          ),
        ),
      ),
    puntini: () => el('div', { class: 'tbpunt', 'aria-hidden': 'true' }, el('i'), el('i'), el('i')),
    timbro: (t, si) => el('p', { class: `timbrata ${si ? '' : 'no'}` }, ...Tavola.frase(t)),
    carta: L => el('section', { class: 'tbcarta' }, ...Tavola.tanti(L)),
  },
  // dentro la pagina: quello che sta in cima, e il resto prima dei pulsanti di chi comanda
  metti(parti, s) {
    const domande = (s.cm?.v || []).map(g => g.t), // chi comanda la legge già sopra i suoi tasti
      L = Tavola.tanti(s.tb.filter(r => r[0] !== 'su' && !domande.includes(r[1])));
    // chi aspetta guarda la partita: la figura e il nome del gioco lasciano il posto
    if (s.v === 'attesa' && s.g) {
      const via = parti.filter(e => e.matches?.('.disegno,.icona,.posto') || (e.matches?.('h1,.s') && !e.textContent));
      via.forEach(e => parti.splice(parti.indexOf(e), 1));
      m.className = 'tavola';
    }
    const q = parti.findIndex(e => e.matches?.('.cm,.qrinvito,.reaz,.ruolo'));
    parti.splice(q < 0 ? parti.length : q, 0, ...L);
    parti.unshift(...Tavola.tanti(s.tb.filter(r => r[0] === 'su')));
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
