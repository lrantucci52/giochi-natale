// Shottino a sorpresa: chi può berlo, quando esce e a chi tocca.
const drinkers = () => here().filter(p => p.beve && p.shots < S.cap);
const setLeft = () => {
  const [, a, b] = FREQ[S.freq];
  S.left = a + rnd(b - a + 1);
};
const maybeShot = () => {
  const [, a, , min] = FREQ[S.freq];
  if (a && drinkers().length && --S.left <= 0 && Date.now() - S.lastAt > min * 6e4) shot();
};
const shot = () => {
  let d = drinkers();
  if (!d.length) return say(here().some(p => p.beve) ? 'Chi beve è già al massimo scelto' : 'Nessuno ha scelto di bere');
  if (d.length > 1) d = d.filter(p => p.id !== S.lastShot);
  const n = d.length,
    by = [...d].sort((a, b) => b.pts - a.pts),
    ids = L => L.map(p => p.id),
    tutti = drinkers(),
    sq = S.teams.map(t => [t, tutti.filter(p => p.team === t.id)]).filter(x => x[1].length > 1),
    cap = tutti.filter(p => S.teams.some(t => t.cap === p.id));
  // [peso, titolo, chi, penitenza]: più si è, più spesso tocca a un gruppo
  const casi = [
    [n > 7 ? 34 : 55, 'Shottino a sorpresa per', () => ids([d[rnd(n)]])],
    [
      n > 7 ? 30 : n > 2 ? 16 : 0,
      'Shottino in compagnia per',
      () => ids(mix(d).slice(0, 2 + rnd(Math.min(4, Math.max(1, Math.floor(n / 3)))))),
    ],
    [
      sq.length ? 14 : 0,
      '',
      () => {
        const x = sq[rnd(sq.length)];
        casi[2][1] = `Beve la squadra ${N(x[0].id)}`;
        return ids(x[1]);
      },
    ],
    [cap.length > 1 ? 6 : 0, 'Brindisi tra capitani! Bevono', () => ids(cap)],
    [n > 2 ? 6 : 0, 'Brindisi generale! Bevono', () => ids(tutti)],
    [n > 1 ? 6 : 0, 'Shottino al primo in classifica tra chi beve', () => [by[0].id]],
    [n > 1 ? 6 : 0, 'Shottino all’ultimo in classifica tra chi beve', () => [by.at(-1).id]],
    [8, 'Salvo! Niente shottino per', () => ids([d[rnd(n)]]), TESTI.penitenze[rnd(TESTI.penitenze.length)].t],
  ];
  let r = Math.random() * casi.reduce((a, c) => a + c[0], 0);
  const c = casi.find(x => (r -= x[0]) < 0) || casi[0],
    chi = c[2](),
    k = [c[1], chi, c[3]];
  shotOn = { t: k[0], ids: k[1], pen: k[2], spin: k[1].length === 1 };
  S.lastAt = Date.now();
  S.lastShot = k[1].length === 1 ? k[1][0] : '';
  setLeft();
  jingle();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  shot: () => {
    if (side) ACT.side();
    shot();
  },
  penN: () => {
    const L = TESTI.penitenze.filter(x => x.t !== shotOn.pen);
    shotOn.pen = L[rnd(L.length)].t;
    shotOn.spin = 0;
  },
  freq: v => {
    S.freq = v;
    setLeft();
  },
  cap: v => (S.cap = Math.min(10, Math.max(1, S.cap + +v))),
  drank: v => {
    if (+v) shotOn.ids.forEach(i => P(i) && P(i).shots++);
    shotOn = null;
  },
});
