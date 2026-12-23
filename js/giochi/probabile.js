// Gioco: Chi è più probabile che…. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/probabile.js.
// R.ct i voti di ognuno, R.top i più votati. La classifica si svela dal basso (js/tv/rivela.js), poi chi è primo si difende.
G.probabile = {
  n: 'Chi è più probabile che…',
  sub: 'Votate uno di voi',
  cerca: 'propenso più probabile voto classifica',
  ic: 'pointer',
  c: '#e08600',
  tv: 'Chi di voi è il più adatto? Votate.',
  telefoni: 1,
  how: [
    'Sulla TV appare una frase. Se vi va, potete inventarla voi.',
    'Ognuno vota in segreto la persona più adatta, anche se stesso, dal telefono. Senza telefoni si indica al tre.',
    'La TV svela la classifica dal basso, fino al primo posto.',
    'Chi è primo ha 15 secondi per difendersi.',
    '1 punto a chi ha votato la persona più votata, 2 se quella persona si è votata da sola.',
  ],
  init: R => (R.i = deal('probabile')),
  view: R => {
    const f = R.i == null ? big('La frase la dite voi', 'l') : card(tx(R).t + '?', R.s ? '' : info(R), R.s ? 'l' : ''),
      testa =
        R.s === 4 && R.i != null
          ? mid(`Chi è più probabile che <b>${esc(tx(R).t)}</b>?`)
          : `${mid('Chi è più probabile che…', 'mu')}${f}`;
    if (R.s === 0)
      return `${testa}${row(btn('prob', anyTel() ? 'Si vota' : 'Conta fino a tre', 'pri'), btn('hint', R.i == null ? 'Una frase pronta' : 'Altra frase'), R.i == null ? '' : btn('probN', 'La inventiamo noi'))}`;
    if (R.s === 1) return testa + count();
    if (R.s === 2)
      return R.b
        ? testa + votoView(R)
        : `${testa}${mid('Chi ha più dita puntate addosso?')}${pick(here())}${R.sel.length ? btn('dita', 'Conferma', 'pri') : btn('next', 'Salta')}`;
    if (R.s === 'podio') return `${testa}${podioView(R)}`;
    if (R.s === 3)
      return `${testa}${mid(`<b>${NN(R.top)}</b> ha più dita addosso. Chi l’ha indicato?`)}${difesa(R)}${pick(here())}${btn('dita2', R.sel.length ? seGara('Assegna i punti', 'Conferma') : 'Nessuno', 'pri')}`;
    if (R.s === 'riepilogo') return probRiepilogo();
    const fine = `${again('Altra frase')}${S.frasi.length > 2 ? btn('probR', ico('trophy') + 'Il riepilogo', 'sm') : ''}`;
    if (!R.top.length) return `${testa}${big('Nessun voto')}${fine}`;
    return R.ct
      ? `${testa}<div class="verdetto"><div class="eletto"><div class="facce f${Math.min(R.top.length, 3)}">${R.top.slice(0, 3).map(av).join('')}</div><p class="big ${R.top.length > 1 ? 'l' : ''}">${NN(R.top)}</p>${mid(`${R.ct[R.top[0]]} ${R.ct[R.top[0]] === 1 ? 'voto' : 'voti'} su ${R.tot}`, 'mu')}${difesa(R)}</div>${R.fila.length > 1 ? podioView(R, 5) : ''}</div>${fine}`
      : `${testa}${big(NN(R.top))}${difesa(R)}${fine}`;
  },
  chiuso: (R, b) => {
    R.ct = conta(b);
    R.vt = b.v;
    R.tot = Object.keys(b.v).length;
    R.top = primi(R.ct);
    if (R.top.length) podioInizia(R);
    else R.s = 4;
  },
  end: R => {
    if (R.s === 'podio') {
      if (podioAvanti(R)) return;
      R.s = 4;
      probSegna(R);
      festa();
      award(
        Object.entries(R.vt)
          .filter(([, v]) => R.top.includes(v))
          .map(([i, v]) => [i, v === i ? 2 : 1]),
      );
      return clock(15);
    }
    if (R.s > 2) return buzz(); // finita la difesa: si resta qui
    R.s = 2;
    beep(990, 0.4);
  },
};
const probSegna = R => {
  R.top.forEach(i => (S.dita[i] = (S.dita[i] || 0) + 1));
  S.frasi = [...S.frasi, { t: R.i == null ? '' : tx(R).t, top: R.top, n: R.ct?.[R.top[0]] || 0 }].slice(-60);
};
// 15 secondi a chi è stato votato, che partono da soli
const difesa = R =>
  !R.top.length
    ? ''
    : R.end || R.rest != null
      ? mid(R.top.length > 1 ? 'Difendetevi!' : 'Difenditi!') + time('breve')
      : mid('Tempo!', 'mu');
// chi è stato il più votato, quante volte e per che cosa
const probRiepilogo = () => {
  const chi = [...new Set(S.frasi.flatMap(x => x.top))]
    .filter(P)
    .map(i => [i, S.frasi.filter(x => x.top.includes(i))])
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 5);
  return `${big('Che cosa pensano di voi', 'l')}<div class="riepilogo">${chi
    .map(
      ([i, L]) =>
        `<div>${av(i)}<div><b>${N(i)}</b><span class="mu"> ${L.length === 1 ? 'una volta' : L.length + ' volte'} al primo posto</span><p>${
          [...L]
            .filter(x => x.t)
            .sort((a, b) => b.n - a.n)
            .slice(0, 2)
            .map(x => `…${esc(x.t)}`)
            .join('<br>') || 'Per una frase vostra'
        }</p></div></div>`,
    )
    .join('')}</div>${again('Altra frase')}`;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  probN: () => (S.R.i = null),
  probR: () => {
    basta(S.R);
    S.R.s = 'riepilogo';
  },
  prob: () => {
    const R = S.R;
    if (anyTel() || S.prova) {
      R.s = 2;
      apriVoto(R, {
        t: R.i == null ? 'Chi è più probabile che…' : `Chi è più probabile che ${tx(R).t}?`,
        s: 'Il voto è segreto. Puoi scegliere anche te.',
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
    probSegna(R);
    R.s = 3;
    clock(15);
  },
  dita2: () => {
    const R = S.R;
    award(R.sel.map(i => [i, R.top.includes(i) ? 2 : 1]));
    R.s = 4;
  },
});
