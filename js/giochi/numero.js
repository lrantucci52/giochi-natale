// Gioco: Chi va più vicino. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/numero.js.
G.numero = {
  n: 'Chi va più vicino',
  sub: 'Spara un numero',
  ic: 'target',
  c: ['#32ade6', '#075f91'],
  tv: 'Ognuno dice un numero: vince chi va più vicino.',
  how: [
    'Ognuno scrive il suo numero dal telefono, oppure lo dice e lo segnate accanto al nome.',
    '1 punto a chi si avvicina di più.',
  ],
  init: R => {
    R.i = deal('numero');
    R.v = {};
  },
  view: R => {
    const { t: q, c: a } = tx(R),
      f = n => (q.includes('anno ') ? n : n.toLocaleString('it-IT'));
    return `${big(esc(q), 'l')}${
      R.s === 0
        ? row(btn('numeroV', anyTel() ? 'Tutti rispondono' : 'Segna i numeri', 'pri'), btn('hint', 'Altra domanda'))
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
              .join('')}</div>${again()}`
    }`;
  },
  chiuso: (R, b) => {
    R.v = b.v;
    ACT.numero();
    R.s = 3;
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  numeroV: () => {
    const R = S.R;
    R.s = 2;
    if (anyTel()) apriVoto(R, { type: 'numero', t: tx(R).t, who: here() });
  },
  numero: () => {
    const R = S.R,
      a = tx(R).c,
      e = Object.entries(R.v).filter(x => x[1] !== '' && isFinite(x[1])),
      m = Math.min(...e.map(x => Math.abs(x[1] - a)));
    if (!e.length) return say('Scrivete almeno un numero');
    R.sel = e.filter(x => Math.abs(x[1] - a) === m).map(x => x[0]);
    give(R.sel, 1);
    R.s = 3;
  },
});
