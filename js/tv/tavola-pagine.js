// SERATA SENZA TV: quello che dicono le pagine fuori dai giochi (ruota, dadi, parole, premi, Secret Santa, squadre). Le righe: js/tv/tavola.js.
const TavolaPagine = {
  squadre: () =>
    S.teams.length
      ? [
          [
            'lati',
            S.teams.map(t => [
              t.name,
              volti(
                presenti()
                  .filter(p => p.team === t.id)
                  .map(p => p.id),
              ),
            ]),
          ],
        ]
      : [],
  // la fine della serata: chi ha vinto, la penitenza, i punti delle squadre
  fine: () => {
    const m = Math.max(...S.people.map(p => p.pts)),
      primi = S.people.filter(p => p.pts === m).map(p => p.id),
      F = S.fin,
      sq = S.teams.map(t => [
        t.name,
        puntiS(t.id),
        volti(
          presenti()
            .filter(p => p.team === t.id)
            .map(p => p.id),
        ),
      ]);
    return [
      primi.length === S.people.length ? ['t', 'Pareggio generale!'] : ['vince', 'Vince la serata', names(primi), volti(primi)],
      ...(F
        ? [
            ['chi', F.tie ? 'Pari in fondo, la sorte dà la penitenza a' : 'Ultimo posto, penitenza per', volti([F.id])],
            ...(F.ch != null
              ? [['carta', [['t', TESTI.finale[F.ch].t]]]]
              : [
                  ['voci', F.p.map(i => TESTI.finale[i].t)],
                  ['m', `${name(F.id)} ne sceglie una`],
                ]),
          ]
        : []),
      ...(sq.length ? [['voti', sq.sort((a, b) => b[1] - a[1]).map(x => [x[0], punti(x[1]), x[2]])]] : []),
    ];
  },
  // si manda dov'è ferma la ruota: ogni telefono la fa girare da solo, e il nome si legge alla fine
  ruota: () => {
    const L = giraLista(),
      e = S.gir.e;
    return L.length > 1 ? [['ruota', L.map(x => [x.t, x.q]), Math.round(S.gir.a * 100) / 100, e ? e.t : '']] : [];
  },
  dadi: () => (S.dadi.e.length === S.dadi.n ? [['dadi', S.dadi.e, S.dadi.k]] : []),
  parole: id => {
    const { L, chi } = S.par;
    if (!L.length) return [];
    if (!parNascosta()) return L.map(t => ['t', t]);
    return chi === id || !parChi()
      ? []
      : [['p', `${L.length > 1 ? 'Le parole sono' : 'La parola è'} sul telefono di ${name(chi)}`]];
  },
  premi: () => {
    const { tot, v } = premiDividi('gioco');
    return [
      ['t', `${euro(tot)} in palio`],
      ['voti', v.map((x, i) => [premioNome('gioco', i), euro(x), []])],
    ];
  },
  regali: s =>
    Object.entries(s.v)
      .sort((a, b) => b[1].v - a[1].v)
      .map(([r, x]) => [
        `${x.g ? `Regalo di ${name(x.g)}` : 'Regalo misterioso'}, scartato da ${name(r)}`,
        String(x.v),
        x.g ? volti([x.g]) : [],
      ]),
  santa: () => {
    const s = S.santa,
      chi = name(Comando.admin());
    if (!s) return [['p', `${chi} prepara il Secret Santa`]];
    if (s.ph === 'read') {
      const L = s.o.filter(P),
        letto = L.filter(i => s.vis[i]);
      if (letto.length === L.length)
        return [
          ['t', 'Tutti sanno a chi fare il regalo'],
          ['p', 'Quando i pacchi sono pronti, si scarta.'],
        ];
      return letto.length ? [['chi', 'Hanno già letto', volti(letto)]] : [];
    }
    if (s.k < 0) return [['t', 'Pronti sotto l’albero?']];
    const L = TavolaPagine.regali(s),
      cl = L.length ? [['voti', L]] : [];
    if (s.k >= s.o.length) {
      const b = Object.values(s.v),
        m = Math.max(...b.map(x => x.v)),
        w = [...new Set(b.filter(x => x.v === m && x.g).map(x => x.g))];
      return [['t', w.length ? `Miglior regalo: ${names(w)}, ${m} su 100` : 'I pacchi sono finiti. Buon Natale!'], ...cl];
    }
    const id = s.o[s.k],
      g = s.from?.[id],
      x = s.v[id],
      pacco = ['su', `Pacco ${s.k + 1} di ${s.o.length}`];
    if (s.st === 0)
      return [
        pacco,
        ['t', `${name(id)} va sotto l’albero`],
        ...(s.m === 'pacco' ? [['p', `Scarta il pacco portato da ${name(g)}`]] : []),
      ];
    if (s.st === 1)
      return S.santaT
        ? [pacco, ['m', `Hanno votato in ${presenti().filter(p => p.id in s.vt).length} su ${presenti().length}`]]
        : [pacco, ['p', `${name(id)} dà un voto al regalo`]];
    if (s.st === 2) return [pacco, ['t', 'Chi l’aveva portato?']];
    return [
      pacco,
      ['t', `${x.v} su 100`],
      ['p', `${x.g ? `Al regalo di ${name(x.g)}` : 'Al regalo misterioso'}${x.n > 1 ? `, media di ${x.n} voti` : ''}`],
      ...(L.length > 1 ? cl : []),
    ];
  },
};
