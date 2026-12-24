// Gioco: Canticchiala. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/canta.js.
G.canta = {
  n: 'Canticchiala',
  min: 2,
  sub: 'Solo «mmm», niente parole',
  ic: 'music',
  c: '#e8416f',
  tv: 'Canticchia a bocca chiusa: gli altri indovinano il titolo.',
  tempi: { s: 'Per indovinare la canzone', L: [20, 30, 60], base: 30 },
  how: [
    'Una persona vede il titolo e canticchia a bocca chiusa per {tempo}. Il titolo appare solo sul suo telefono, o su quello che le prestate.',
    'A squadre: 2 punti se la sua squadra indovina. Se no la prima squadra avversaria che risponde può rubarla e vale 1 punto.',
    'Senza squadre: 1 punto a chi canticchia e 1 a chi indovina.',
  ],
  init: R => {
    const ok = S.teams.filter(t => team(t.id).length > 1);
    if (ok.length > 1) R.team = fair('cantaT', ok);
    R.ps = draw('canta', 1, R.team ? team(R.team) : here());
    R.i = deal('canta');
  },
  parola: 1,
  sqPuo: 1,
  view: R => {
    const x = tx(R),
      f = porta([R.ps[0]]);
    return R.s === 0
      ? `${cast(['Canticchia'])}${portaView(f, R.team ? `Squadra ${N(R.team)}, di spalle alla TV` : 'Tutti gli altri di spalle alla TV')}${R.team ? mid(`Deve indovinare la squadra <b>${N(R.team)}</b>`) : ''}${btn('timer', `Via, ${aParole(tempoDi('canta'))}`, 'pri', 3)}`
      : R.s === 1
        ? `${portaView(f, 'Giratevi!')}${count()}`
        : R.s < 5
          ? `${R.s === 2 ? time() : ''}${f && R.s < 4 ? `<div class="eletto">${av(R.ps[0])}${big('Mmm mmm mmm…', 'l')}</div>` : card(esc(x.t), mid(esc(x.c)))}${R.s === 2 ? row(btn('canta', 'Indovinata', 'ok', 'si'), unaltra()) : R.s === 3 ? (R.team ? mid('Tempo! Un tentativo per rubarla') + row(...S.teams.filter(t => t.id !== R.team).map(t => btn('ruba', 'Rubata da ' + esc(t.name), 'pri', t.id)), btn('step', 'Nessuno', '', 5)) : mid('Tempo!') + row(btn('canta', 'Indovinata all’ultimo', '', 'si'), btn('step', 'Nessuno', 'pri', 5))) : mid('Chi l’ha indovinata?') + pick(others(R.ps[0]), 'cantaP')}`
          : `${card(esc(x.t), mid(esc(x.c)))}${again()}`;
  },
  tel: (R, id) => {
    const f = R.s < 5 && porta([R.ps[0]]);
    if (!f || !f.su.includes(id)) {
      const mia = !R.team || P(id)?.team === R.team,
        chi = name(R.ps[0]);
      if (R.s === 4) return null;
      if (!mia)
        return R.s === 3
          ? attendi('Potete rubarla!', 'Dite il titolo ad alta voce: vale il primo.')
          : attendi('Ascolta e basta', `Se la squadra di ${chi} non la indovina, potete rubarla.`);
      return R.s < 2
        ? attendi('Indovini tu', `${chi} canticchia a bocca chiusa.`)
        : R.s === 2
          ? attendi('Che canzone è?', 'Dillo ad alta voce.')
          : null;
    }
    if (R.s < 2)
      return portaPassa(f, id, [R.ps[0]]) || pronto(R, 'timer', 3, 'Canticchi tu', 'Il titolo appare qui. A bocca chiusa!');
    if (R.s === 4)
      return { v: 'guida', k: 'cp' + R.id, t: 'Chi l’ha indovinata?', o: gente(others(R.ps[0])), nomi: 1, na: 'cantaP', sel: [] };
    if (R.s === 3 && R.team)
      return {
        v: 'guida',
        k: 'cr' + R.id,
        t: 'Chi l’ha rubata?',
        fai: `Era ${tx(R).t}. Un tentativo per squadra: vale la prima che lo dice.`,
        o: S.teams.filter(t => t.id !== R.team && team(t.id).length).map(t => [t.id, t.name]),
        na: 'ruba',
        sel: [],
        b: [['step', 5, 'Nessuno', '']],
        lib: 1,
      };
    return {
      ...segreta(R, id, R.s === 2 ? 'Canticchia a bocca chiusa' : 'Tempo!', tx(R).t, tx(R).c, [
        ['canta', 'si', R.s === 2 ? 'Indovinata' : 'Indovinata all’ultimo', 'ok'],
        R.s === 2 ? ['hint', '', 'Non la so, cambia', ''] : ['step', 5, 'Nessuno', ''],
      ]),
      lib: R.s === 3,
    };
  },
  senza: R => portaSenza(R, porta([R.ps[0]])),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      portaTempo(R, tempoDi('canta'));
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
    if (R.s !== 2 && R.s !== 3) return;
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
