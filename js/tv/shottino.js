// Shottino a sorpresa: chi può berlo, quando esce e a chi tocca.
const drinkers = () => presenti().filter(p => p.beve && p.shots < S.cap);
const fissa = () => {
  const [, a, b] = FREQ[S.freq];
  S.prossimo = Date.now() + (a + Math.random() * (b - a)) * 6e4;
};
// Vale in ogni gioco e nel Secret Santa, ma solo nel passaggio tra un turno e l'altro (dopo uno di questi pulsanti):
// mai mentre si vota, si guarda un segreto o cammina una pedina. Se il turno nuovo ha già il tempo avviato, il tempo si ferma e riparte dopo.
const CONFINI =
  'avvia next libera binN conosciN tabuN mimN sinN rafN rovA compN compF sapA nomA chiN navA carA disA linA memA triA trisA ocaF tomOk tomNo lupNotte santaNext santaOpen'.split(
    ' ',
  );
const maybeShot = () => {
  const [, a, b] = FREQ[S.freq],
    ora = Date.now();
  if (!a || shotOn || side || !['game', 'santa', 'libero'].includes(S.view) || S.R?.s === 'anda' || !drinkers().length) return;
  if (!S.prossimo || ora - S.prossimo > 72e5 || S.prossimo - ora > b * 6e4) return fissa(); // inizio serata, o computer rimasto spento
  if (ora > S.prossimo) shot();
};
// dopo un pulsante, dalla TV o da un telefono: prima si guarda se c'è una missione da votare
const passaggio = a => {
  if (CONFINI.includes(a) && !misTv(true)) maybeShot();
};
const shot = () => {
  let d = drinkers();
  if (!d.length) return say(presenti().some(p => p.beve) ? 'Chi beve è già al massimo scelto' : 'Nessuno ha scelto di bere');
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
    [8, 'Salvo! Niente shottino per', () => ids([d[rnd(n)]]), unoDi(TESTI.penitenze).t],
  ];
  let r = Math.random() * casi.reduce((a, c) => a + c[0], 0);
  const c = casi.find(x => (r -= x[0]) < 0) || casi[0],
    chi = c[2](),
    k = [c[1], chi, c[3]];
  shotOn = { t: k[0], ids: k[1], pen: k[2], spin: k[1].length === 1 };
  S.lastShot = k[1].length === 1 ? k[1][0] : '';
  fissa();
  stop();
  jingle();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  shot: () => {
    if (side) ACT.side();
    shot();
  },
  penN: () => {
    shotOn.pen = unoDi(TESTI.penitenze.filter(x => x.t !== shotOn.pen)).t;
    shotOn.spin = 0;
  },
  freq: v => {
    S.freq = v;
    fissa();
  },
  cap: v => (S.cap = Math.min(10, Math.max(1, S.cap + +v))),
  drank: v => {
    if (+v) shotOn.ids.forEach(i => P(i) && P(i).shots++);
    shotOn = null;
    if (S.R && !S.R.man2 && !S.R.att) play();
  },
});
