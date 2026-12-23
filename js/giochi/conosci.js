// Gioco: Quanto mi conosci?. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/conosci.js.
G.conosci = {
  n: 'Quanto mi conosci?',
  min: 2,
  sub: 'Che cosa risponde?',
  ic: 'heart-handshake',
  c: '#f0468a',
  tv: 'Uno risponde in segreto, gli altri provano a dire la stessa cosa.',
  how: [
    'Una persona viene estratta e risponde in segreto a una domanda su di sé.',
    'Gli altri scelgono la risposta che secondo loro ha dato.',
    'Potete anche inventare voi la domanda: si risponde a parole e decide la persona estratta.',
    'La persona estratta può sempre cambiare domanda. Dopo 3 domande tocca a un’altra.',
    '1 punto a chi indovina, 1 alla persona estratta se indovina almeno metà del gruppo.',
  ],
  telefoni: 1,
  opz: () => [quantiOpz('conosci', 'Persone da indovinare', 'Tre domande su ognuna')],
  svela: R => suspense(`${N(R.ps[0])} ha risposto`),
  init: R => {
    R.ps = draw('conosci', 1);
    R.i = deal('conosci');
    R.giro = 1;
  },
  view: R => {
    const x = tx(R),
      a = R.ps[0],
      q = R.own ? 'La vostra domanda' : esc(x.t.replaceAll('{nome}', name(a))),
      op = `<div class="opts">${x.o
        .map(o => o.replaceAll('{nome}', name(a)))
        .map(
          (t, i) =>
            `<div class="opt ${R.s === 4 && !R.own && R.giu === i ? 'giusta' : ''}"><b>${esc(t)}</b>${R.s === 4 && R.vt ? NN(Object.keys(R.vt).filter(j => j !== a && R.vt[j] === i)) || '&nbsp;' : ''}</div>`,
        )
        .join('')}</div>`;
    return R.s === 0
      ? `${cast(['Parliamo di'])}${R.own ? mid('Fate una domanda a voce, poi si risponde.') : card(q, info(R), 'l')}${row(btn('voti', 'Si risponde', 'pri'), btn('hint', R.own ? 'Suggerisci' : 'Altra domanda'), R.own ? '' : btn('own', 'La inventiamo noi'))}${R.giro > 1 ? mid(`Domanda ${R.giro} di 3`, 'mu') : giroView('conosci')}`
      : R.s === 2
        ? `${big(q, 'l')}${R.own || R.b ? '' : op}${R.b ? votoView(R) : `${mid(`${N(a)} pensa la risposta, gli altri dicono la loro. Poi ${N(a)} svela: chi ha indovinato?`)}${pick(others(a))}${btn('conosciM', R.sel.length ? seGara('Assegna i punti', 'Conferma') : 'Nessuno', 'pri')}`}`
        : R.s === 3
          ? `${mid(`${N(a)} ha risposto`)}${card(esc(R.vt[a] ?? 'Niente'))}${mid('Tocca chi ha detto la stessa cosa', 'mu')}<div class="risp">${Object.entries(
              R.vt,
            )
              .filter(e => e[0] !== a)
              .map(([i, t]) => `<p>${chip(i, 'sel', R.sel.includes(i))}<br>${esc(t)}</p>`)
              .join('')}</div>${btn('conosciM', R.sel.length ? seGara('Assegna i punti', 'Conferma') : 'Nessuno', 'pri')}`
          : `${R.own ? '' : mid(q, 'mu')}${!R.own && R.vt ? (R.giu == null ? mid(`${N(a)} non ha risposto`) : '') + op : big(R.sel.length ? NN(R.sel) : 'Nessuno', 'l')}${R.giro < 3 ? row(btn('conosciN', `Altra domanda su ${N(a)}`, 'pri'), btn('next', 'Cambia persona')) : giroFine('conosci', 'Prossima persona')}`;
  },
  apri: R => {
    const a = R.ps[0],
      x = tx(R);
    apriVoto(
      R,
      R.own
        ? {
            type: 'testo',
            t: `La domanda su ${name(a)}`,
            s: 'Scrivi la risposta. Se la domanda è su di te, scrivi la verità.',
            who: here(),
          }
        : {
            t: x.t.replaceAll('{nome}', name(a)),
            s: `${name(a)} dice la verità, gli altri indovinano.`,
            who: here(),
            o: x.o.map((t, i) => [i, t.replaceAll('{nome}', name(a))]),
          },
    );
  },
  chiuso: (R, b) => {
    const a = R.ps[0];
    R.vt = b.v;
    if (R.own) {
      R.s = 3;
      return;
    }
    R.giu = b.v[a];
    R.sel = R.giu == null ? [] : Object.keys(b.v).filter(i => i !== a && b.v[i] === R.giu);
    svela(R, 'conosciM');
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  conosciM: () => {
    const R = S.R,
      a = R.ps[0],
      n = R.vt ? Object.keys(R.vt).filter(i => i !== a).length : others(a).length;
    award([...R.sel.map(i => [i, 1]), ...(R.sel.length && R.sel.length >= n / 2 ? [[a, 1]] : [])]);
    R.s = 4;
  },
  conosciN: () => {
    const R = S.R;
    Object.assign(R, { s: 0, giro: R.giro + 1, vt: null, giu: null, own: 0, sel: [], i: deal('conosci') });
  },
});
