// Gioco: Chi va più vicino. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/numero.js.
G.numero = {
  n: 'Chi va più vicino',
  min: 2,
  sub: 'Spara un numero',
  ic: 'target',
  c: '#1f9bd8',
  tv: 'Ognuno dice un numero: vince chi va più vicino.',
  how: [
    'Ognuno scrive il suo numero dal telefono, oppure lo dice e lo segnate accanto al nome.',
    '1 punto a chi si avvicina di più. Se lo scegliete prima, senza superare la risposta giusta.',
  ],
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'Chi vince',
      S.numS
        ? 'Il più vicino tra chi non supera la risposta. Se la superano tutti, nessun punto'
        : 'Il più vicino, sopra o sotto',
      seg(
        'numS',
        [
          [0, 'Il più vicino'],
          [1, 'Senza superare'],
        ],
        S.numS,
      ),
    ],
  ],
  init: R => {
    R.i = deal('numero');
    R.v = {};
  },
  view: R => {
    const { t: q, c: a, u } = tx(R),
      f = numScritto(u);
    return `${R.s === 3 ? mid(esc(q)) : card(esc(q), numUnita(u), 'l')}${
      R.s === 0
        ? row(btn('numeroV', anyTel() ? 'Tutti rispondono' : 'Segna i numeri', 'pri'), unaltra())
        : R.s === 2
          ? R.b
            ? votoView(R)
            : `<div class="nums">${here()
                .map(
                  u =>
                    `<label for="n${u.id}">${esc(u.name)}<input type="number" step="any" id="n${u.id}" data-num="${u.id}" value="${esc(R.v[u.id] ?? '')}"></label>`,
                )
                .join('')}</div>${btn('numero', 'Mostra la risposta', 'pri')}`
          : `${card(f(a) + numDopo(u))}${numRiga(R, a, f)}${S.numS && !R.sel.length && Object.values(R.v).some(v => v !== '') ? mid('L’avete superata tutti: nessun punto.') : ''}${R.sel.length && Object.values(R.v).some(v => v !== '' && numOltre(v, a)) ? mid(`Chi ha superato ${f(a)} non poteva vincere`, 'mu') : ''}${again()}`
    }`;
  },
  svela: R => `${card(esc(tx(R).t), '', 'l')}${suspense('La risposta è')}`,
  mio: (R, id) => {
    if (R.s !== 3 || (R.v[id] ?? '') === '') return null;
    const { c, u } = tx(R),
      f = numScritto(u);
    return [
      R.sel.includes(id)
        ? S.numS
          ? `Il più vicino senza superare ${f(c)}!`
          : 'Nessuno più vicino!'
        : numOltre(R.v[id], c)
          ? 'Hai superato la risposta'
          : 'Stavolta no',
      `Hai detto ${f(+R.v[id])}, la risposta è ${f(c)}${numDopo(u)}.`,
    ];
  },
  chiuso: (R, b) => {
    R.v = b.v;
    if (Object.keys(b.v).length) svela(R, 'numero');
    else R.s = 3;
  },
};

// i decimali al computer non sono esatti: 6 − 3,9 e 8,1 − 6 devono risultare pari. Quanto possono sbagliare due conti così
const numSoffio = (x, a) => 8 * Number.EPSILON * Math.max(1, Math.abs(x), Math.abs(a));
// «Senza superare»: chi va oltre la risposta non può vincere
const numOltre = (x, a) => !!S.numS && +x > a;
// i numeri detti, in fila dal più piccolo al più grande, con la risposta al suo posto. In tanti non ci stanno: allora dal più vicino,
// e in fondo chi ha superato la risposta quando non si poteva
const numRiga = (R, a, f) => {
  const L = Object.entries(R.v).filter(x => x[1] !== '' && P(x[0]));
  if (L.length > 12)
    return `<div class="row many">${L.sort(
      (x, y) => numOltre(x[1], a) - numOltre(y[1], a) || Math.abs(x[1] - a) - Math.abs(y[1] - a),
    )
      .map(
        ([k, v]) =>
          `<span class="chip ${numOltre(v, a) ? 'oltre' : ''}" aria-pressed="${R.sel.includes(k)}">${av(k)}${N(k)}&ensp;${f(+v)}</span>`,
      )
      .join('')}</div>`;
  const qui = `<div class="qui"><b>${f(a)}</b></div>`,
    uno = ([k, v]) =>
      `<div class="${R.sel.includes(k) ? 'si' : numOltre(v, a) ? 'oltre' : ''}">${av(k)}<b>${f(+v)}</b><small>${N(k)}</small></div>`;
  L.sort((x, y) => x[1] - y[1]);
  const prima = L.filter(x => +x[1] < a),
    dopo = L.filter(x => +x[1] >= a);
  return L.length ? `<div class="riganum">${prima.map(uno).join('')}${qui}${dopo.map(uno).join('')}</div>` : '';
};
// l’unità (campo u della domanda) si legge ovunque ci sia da scrivere o da leggere un numero.
// Gli anni si scrivono senza il punto e l’unità va prima: «anno 1994», «330 metri»
const numScritto = u => n => (u === 'anno' ? n : n.toLocaleString('it-IT'));
const numDopo = u => (u && u !== 'anno' ? ' ' + u : '');
const numUnita = u =>
  u ? `<p class="unita">${u === 'anno' ? 'anno <span class="buco"></span>' : `<span class="buco"></span> ${esc(u)}`}</p>` : '';

/* azioni dei pulsanti */
Object.assign(ACT, {
  numS: v => {
    S.numS = +v;
  },
  numeroV: () => {
    const R = S.R;
    R.s = 2;
    if (anyTel()) apriVoto(R, { type: 'numero', t: tx(R).t, u: tx(R).u, who: here() });
  },
  numero: () => {
    const R = S.R,
      a = tx(R).c;
    // «89 sotto zero» si può scrivere anche -89: nessuna risposta è negativa, il meno non conta
    for (const k in R.v) if (R.v[k] < 0) R.v[k] = Math.abs(R.v[k]);
    const tutti = Object.entries(R.v).filter(x => x[1] !== '' && isFinite(x[1])),
      sotto = S.numS ? tutti.filter(x => +x[1] <= a) : [],
      e = S.numS ? sotto : tutti,
      lontano = x => Math.abs(x[1] - a),
      m = Math.min(...e.map(lontano));
    if (!tutti.length) return say('Scrivete almeno un numero');
    ripensabile(R);
    R.sel = e.filter(x => lontano(x) - m <= numSoffio(x[1], a)).map(x => x[0]);
    give(R.sel, 1);
    R.s = 3;
  },
});
