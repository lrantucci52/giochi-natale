// Gioco: Chi è più probabile che…. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/probabile.js.
G.probabile = {
  n: 'Chi è più probabile che…',
  sub: 'Tutti indicano qualcuno',
  ic: 'pointer',
  c: ['#ffb300', '#b86a00'],
  tv: 'Chi di voi è il più adatto? Votate.',
  how: [
    'La frase la inventa la persona estratta. Se non le viene in mente niente, «Suggerisci».',
    'Ognuno vota la persona più adatta, anche se stesso: dal telefono, oppure indicandola al tre.',
    'Chi è più votato ha 15 secondi per difendersi. In caso di parità sono colpevoli tutti.',
    '1 punto a chi ha indicato la persona più votata, 2 se quella persona si è votata da sola.',
  ],
  init: R => {
    R.ps = draw('probabile', 1);
  },
  view: R => {
    const f = R.i == null ? '' : card(tx(R).t + '?', R.s ? '' : info(R), R.s ? 'l' : ''),
      v = R.ct && Object.entries(R.ct).sort((a, b) => b[1] - a[1]);
    return `${R.s === 0 && R.i == null ? cast(['Inventa la frase']) : ''}${R.s < 4 || R.i != null ? mid('Chi è più probabile che…') : ''}${f}${
      R.s === 0
        ? `${row(btn('prob', anyTel() ? 'Si vota' : 'Conta fino a tre', 'pri'), btn('hint', R.i == null ? 'Suggerisci' : 'Altra frase'))}${livSeg('probabile')}`
        : R.s === 1
          ? count()
          : R.s === 2
            ? R.b
              ? votoView(R)
              : `${mid('Chi ha più dita puntate addosso?')}${pick(here())}${R.sel.length ? btn('dita', 'Conferma', 'pri') : btn('next', 'Salta')}`
            : R.s === 3
              ? `${mid(`<b>${NN(R.top)}</b>, 15 secondi per difendersi! E chi l’ha indicato?`)}${pick(here())}${btn('dita2', R.sel.length ? 'Assegna i punti' : 'Nessuno', 'pri')}`
              : `${R.top.length ? big(NN(R.top)) : big('Nessun voto')}${
                  v
                    ? `<div class="row many">${v
                        .slice(0, 8)
                        .map(([i, n]) => tag(i, ` <b>${n}</b>`))
                        .join('')}</div>`
                    : ''
                }${R.top.length ? mid('15 secondi per difendersi!', 'mu') : ''}${again()}`
    }`;
  },
  chiuso: (R, b) => {
    R.ct = conta(b);
    R.top = primi(R.ct);
    R.s = 4;
    R.top.forEach(i => (S.dita[i] = (S.dita[i] || 0) + 1));
    award(
      Object.entries(b.v)
        .filter(([, v]) => R.top.includes(v))
        .map(([i, v]) => [i, v === i ? 2 : 1]),
    );
  },
  end: R => {
    R.s = 2;
    beep(990, 0.4);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  prob: () => {
    const R = S.R;
    if (anyTel()) {
      R.s = 2;
      apriVoto(R, {
        t: R.i == null ? 'Chi è più probabile che…' : `Chi è più probabile che ${tx(R).t}?`,
        s: 'Puoi scegliere anche te.',
        who: here(),
        nomi: 1,
        o: gente(here()),
      });
    } else {
      R.s = 1;
      clock(3);
    }
  },
  dita: () => {
    const R = S.R;
    R.top = R.sel;
    R.sel = [];
    R.top.forEach(i => (S.dita[i] = (S.dita[i] || 0) + 1));
    R.s = 3;
  },
  dita2: () => {
    const R = S.R;
    award(R.sel.map(i => [i, R.top.includes(i) ? 2 : 1]));
    R.s = 4;
  },
});
