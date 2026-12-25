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
    const { t: q, c: a } = tx(R),
      f = numScritto(q);
    return `${big(esc(q), 'l')}${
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
          : `${card(f(a))}<div class="row many">${Object.entries(R.v)
              .filter(x => x[1] !== '')
              .sort((x, y) => Math.abs(x[1] - a) - Math.abs(y[1] - a))
              .map(([k, v]) => `<span class="chip" aria-pressed="${R.sel.includes(k)}">${av(k)}${N(k)}&ensp;${f(+v)}</span>`)
              .join(
                '',
              )}</div>${S.numS && !R.sel.length && Object.values(R.v).some(v => v !== '') ? mid('L’avete superata tutti: nessun punto.') : ''}${again()}`
    }`;
  },
  svela: R => `${big(esc(tx(R).t), 'l')}${suspense('La risposta è')}`,
  mio: (R, id) => {
    if (R.s !== 3 || (R.v[id] ?? '') === '') return null;
    const f = numScritto(tx(R).t);
    return [R.sel.includes(id) ? 'Nessuno più vicino!' : 'Stavolta no', `Hai detto ${f(+R.v[id])}, la risposta è ${f(tx(R).c)}.`];
  },
  chiuso: (R, b) => {
    R.v = b.v;
    if (Object.keys(b.v).length) svela(R, 'numero');
    else R.s = 3;
  },
};

// gli anni si scrivono senza il punto
const numScritto = q => n => (q.includes('anno ') ? n : n.toLocaleString('it-IT'));

/* azioni dei pulsanti */
Object.assign(ACT, {
  numS: v => {
    S.numS = +v;
  },
  numeroV: () => {
    const R = S.R;
    R.s = 2;
    if (anyTel()) apriVoto(R, { type: 'numero', t: tx(R).t, who: here() });
  },
  numero: () => {
    const R = S.R,
      a = tx(R).c,
      tutti = Object.entries(R.v).filter(x => x[1] !== '' && isFinite(x[1])),
      sotto = S.numS ? tutti.filter(x => +x[1] <= a) : [],
      e = S.numS ? sotto : tutti,
      m = Math.min(...e.map(x => Math.abs(x[1] - a)));
    if (!tutti.length) return say('Scrivete almeno un numero');
    R.sel = e.filter(x => Math.abs(x[1] - a) === m).map(x => x[0]);
    give(R.sel, 1);
    R.s = 3;
  },
});
