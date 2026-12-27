// Gioco: Completa la frase. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/completa.js.
G.completa = {
  n: 'Completa la frase',
  sub: 'Chi l’ha scritta?',
  ic: 'pencil-line',
  c: '#5e5ce6',
  tv: 'Ognuno completa la frase in segreto. Poi si indovina chi ha scritto cosa.',
  how: [
    'Appare una frase da completare. Tutti rispondono in segreto dal telefono, oppure su un bigliettino.',
    'Le risposte appaiono sulla TV mescolate e senza nome.',
    'Per 3 o 4 risposte si vota chi le ha scritte.',
    'Alla fine si vota la risposta più divertente, mai la propria.',
    '1 punto per ogni autore indovinato. 1 punto all’autore se lo scopre meno di metà del gruppo. 2 punti alla risposta più divertente.',
  ],
  telefoni: 1,
  opz: () => [quantiOpz('completa', 'Frasi da leggere', 'Le altre restano segrete')],
  init: R => (R.i = deal('completa')),
  view: R => {
    const q = esc(tx(R).t),
      c = R.q?.[R.k];
    return R.s === 0
      ? `${card(q, info(R))}${row(btn('voti', anyTel() ? 'Tutti scrivono' : 'Scrivete sui bigliettini', 'pri'), unaltra())}`
      : R.s === 2
        ? `${card(q, '', 'l')}${R.b ? votoView(R) : `${mid('Mescolate i bigliettini e leggetene uno. Chi ha indovinato l’autore?')}${pick(here())}${row(btn('compM', R.sel.length ? 'Conferma e leggi un altro' : 'Nessuno, leggi un altro', 'pri'), btn('next', 'Avanti'))}`}`
        : R.s === 3
          ? `${mid(q, 'mu')}${R.tot > R.a.length ? mid(`${R.a.length} frasi estratte su ${R.tot}`, 'mu') : ''}<div class="risp ${R.a.length > 12 ? 'fitta' : ''}">${R.a.map(i => `<p>${esc(R.vt[i])}</p>`).join('') || mid('Nessuno ha risposto')}</div>${R.q.length ? btn('compN', 'Chi l’ha scritto? Si indovina', 'pri') : again()}`
          : R.s === 4
            ? `${mid(`Chi ha scritto questa? ${R.k + 1} di ${R.q.length}`, 'mu')}${card(esc(R.vt[c]), '', 'l')}${votoView(R)}`
            : R.s === 5
              ? `${card(esc(R.vt[c]), '', 'l')}${mid('L’ha scritta', 'mu')}${volto(c)}${mid(R.win.length ? `Indovinato da ${NN(R.win)}` : 'Non l’ha scoperto nessuno')}${R.k < R.q.length - 1 ? btn('compN', 'Prossima risposta', 'pri') : R.a.length > 2 ? btn('compF', 'Qual è la più divertente?', 'pri') : again()}`
              : R.s === 6
                ? `${big('La più divertente?', 'l')}${R.a.length > 9 ? mid('Leggetele sul telefono e votate', 'mu') : `<div class="risp">${R.a.map(i => `<p>${esc(R.vt[i])}</p>`).join('')}</div>`}${votoView(R)}`
                : `${mid(R.w.length > 1 ? 'Le più divertenti' : 'La più divertente', 'mu')}${
                    R.w.length > 3
                      ? `<div class="risp">${R.w.map(i => `<p>${esc(R.vt[i])}<small>di ${N(i)}</small></p>`).join('')}</div>`
                      : R.w
                          .map(i =>
                            card(
                              esc(R.vt[i]),
                              R.w.length > 1 ? `<div class="row">${tag(i)}</div>` : `<div class="difronte">${volto(i)}</div>`,
                              'l',
                            ),
                          )
                          .join('') || big('Nessun voto')
                  }${again()}`;
  },
  apri: R =>
    apriVoto(R, {
      type: 'testo',
      t: tx(R).t,
      s: 'Completa la frase. Resta anonima finché non la indovinano.',
      who: here(),
      es: tx(R).es,
    }),
  chiuso: (R, b) => {
    if (R.s === 2) {
      R.vt = b.v;
      // si leggono solo quelle scelte: prima chi è uscito meno volte
      const L = Object.keys(b.v).map(P).filter(Boolean);
      R.a = draw('completaA', Math.min(quanti('completa'), L.length), L);
      R.q = mix(R.a);
      R.tot = L.length;
      R.k = -1;
      R.s = 3;
    } else if (R.s === 6) {
      R.w = primi(conta(b));
      give(R.w, 2);
      R.s = 7;
    } else {
      R.bv = b.v;
      svela(R, 'compS');
    }
  },
  mio: (R, id) => {
    if (R.s === 7) return R.w.includes(id) ? ['La tua è piaciuta!', ''] : null;
    if (R.s !== 5) return null;
    const c = R.q[R.k];
    if (id === c) return [R.win.length ? 'Ti hanno scoperto!' : 'Nessuno ti ha scoperto!', ''];
    return id in R.bv ? [R.win.includes(id) ? 'Indovinato!' : 'Stavolta no', `L’ha scritta ${name(c)}.`] : null;
  },
  svela: R => `${card(esc(R.vt[R.q[R.k]]), '', 'l')}${suspense('L’ha scritta')}`,
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  compS: () => {
    const R = S.R,
      b = { v: R.bv };
    const c = R.q[R.k];
    const n = Object.keys(b.v).filter(i => i !== c).length;
    R.win = Object.keys(b.v).filter(i => i !== c && b.v[i] === c);
    award([...R.win.map(i => [i, 1]), ...(n && R.win.length < n / 2 ? [[c, 1]] : [])]);
    R.s = 5;
  },
  compM: () => {
    ripensabile(S.R);
    give(S.R.sel, 1);
    S.R.sel = [];
  },
  compN: () => {
    const R = S.R;
    R.k++;
    R.s = 4;
    apriVoto(R, {
      t: 'Chi l’ha scritto?',
      s: `«${R.vt[R.q[R.k]]}»\nSe è la tua, fai finta di niente e vota un nome a caso.`,
      who: here(),
      nomi: 1,
      o: gente(here()),
    });
  },
  compF: () => {
    const R = S.R;
    R.s = 6;
    apriVoto(R, {
      t: 'La più divertente?',
      s: 'La tua non c’è.',
      who: here(),
      barre: 3,
      noself: 1,
      o: R.a.map(i => [i, R.vt[i]]),
    });
  },
});
