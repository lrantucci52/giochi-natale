// Gioco: Canticchiala. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/canta.js.
G.canta = {
  n: 'Canticchiala',
  min: 2,
  sub: 'Solo «mmm», niente parole',
  ic: 'music',
  c: '#e8416f',
  tv: 'Canticchia a bocca chiusa: gli altri indovinano il titolo.',
  how: [
    'Una persona vede il titolo e canticchia a bocca chiusa per 30 secondi. Con il telefono lo vede solo lei, senza gli altri girati.',
    'A squadre: 2 punti se la sua squadra indovina. Se no la prima squadra avversaria che risponde può rubarla e vale 1 punto.',
    'Senza squadre: 1 punto a chi canticchia e 1 a chi indovina.',
  ],
  init: R => {
    const ok = S.teams.filter(t => team(t.id).length > 1);
    if (ok.length > 1) R.team = fair('cantaT', ok);
    R.ps = draw('canta', 1, R.team ? team(R.team) : here());
    R.i = deal('canta');
  },
  diff: R => R.s < 2,
  view: R => {
    const x = tx(R),
      f = tel(R.ps[0]);
    return R.s === 0
      ? `${cast(['Canticchia'])}${avviso(f ? 'Il titolo appare solo sul suo telefono' : R.team ? `Squadra ${N(R.team)}, di spalle alla TV` : 'Tutti gli altri di spalle alla TV', f ? 'smartphone' : 'eye')}${R.team && f ? mid(`Deve indovinare la squadra <b>${N(R.team)}</b>`) : ''}${btn('timer', 'Via, 30 secondi', 'pri', 3)}`
      : R.s === 1
        ? `${avviso(f ? 'Pronti!' : 'Giratevi!')}${count()}`
        : R.s < 5
          ? `${R.s === 2 ? time() : ''}${f && R.s < 4 ? big('Mmm mmm mmm…', 'l') : card(esc(x.t), mid(esc(x.c)))}${R.s === 2 ? row(btn('canta', 'Indovinata', 'ok', 'si'), btn('hint', 'Cambia canzone')) : R.s === 3 ? (R.team ? mid('Tempo! Un tentativo per rubarla') + row(...S.teams.filter(t => t.id !== R.team).map(t => btn('ruba', 'Rubata da ' + esc(t.name), 'pri', t.id)), btn('step', 'Nessuno', '', 5)) : mid('Tempo!') + row(btn('canta', 'Indovinata all’ultimo', '', 'si'), btn('step', 'Nessuno', 'pri', 5))) : mid('Chi l’ha indovinata?') + pick(others(R.ps[0]), 'cantaP')}`
          : `${card(esc(x.t), mid(esc(x.c)))}${again()}`;
  },
  tel: (R, id) =>
    id !== R.ps[0] || R.s > 2
      ? null
      : R.s < 2
        ? { v: 'attesa', t: 'Canticchi tu', s: 'Il titolo appare qui. A bocca chiusa!' }
        : segreta(R, id, 'Canticchia', tx(R).t, tx(R).c, [['hint', '', 'Non la so, cambia', '']]),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      clock(30);
      beep(880);
    } else {
      R.s = 3;
      buzz();
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  canta: () => {
    const R = S.R;
    basta(R);
    if (R.team) {
      give([R.team], 2);
      R.s = 5;
    } else R.s = 4;
  },
  cantaP: v => {
    give([S.R.ps[0], v], 1);
    S.R.s = 5;
  },
  ruba: v => {
    give([v], 1);
    S.R.s = 5;
  },
});
