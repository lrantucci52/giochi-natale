// Gioco: Stress quiz. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/stress.js.
G.stress = {
  n: 'Stress quiz',
  min: 2,
  sub: 'Rispondi sotto pressione',
  ic: 'zap',
  c: '#e08600',
  tv: 'Cinque domande facili, mentre qualcuno ti disturba.',
  tempi: { s: 'Per rispondere a cinque domande', L: [20, 30, 45], base: 30 },
  how: [
    '5 domande facili in {tempo}. Se c’è un giudice con il telefono, le legge e segna lui le risposte.',
    'Chi disturba può parlare, cantare, fare domande. Non può toccare né urlare nelle orecchie.',
    '4 o 5 giuste: 2 punti. 3 giuste: 1 punto. 2 o meno: 2 punti a chi disturba.',
  ],
  init: R => {
    R.ps = draw('stress', 2);
    const j = conTel(here()).filter(p => !R.ps.includes(p.id));
    if (j.length) R.ps.push(fair('stressG', j));
    R.qs = Array.from({ length: 5 }, () => deal('stress'));
    R.k = 0;
    R.ok = [];
  },
  view: R => {
    const q = i => TESTI.stress[R.qs[i]];
    return R.s === 0
      ? `${cast(['Risponde', 'Disturba', ...(R.ps[2] ? ['Fa le domande'] : [])])}${btn('timer', `Via, ${aParole(tempoDi('stress'))}`, 'pri', tempoDi('stress'))}`
      : R.s === 1
        ? `${time()}${card(esc(q(R.k).t))}${row(btn('stress', 'Giusta', 'ok', 1), btn('stress', 'Sbagliata', '', 0))}<p class="rule">Domanda ${R.k + 1} di 5${R.k ? `. La risposta di prima era: ${esc(q(R.k - 1).c)}` : ''}</p>`
        : `${mid(R.s === 2 ? (tel(R.ps[2]) ? `Controllate: se una è sbagliata la corregge ${N(R.ps[2])}` : 'Controllate: toccate per correggere') : `${R.ok.length} ${R.ok.length === 1 ? 'giusta' : 'giuste'} su 5`)}<div class="lista" style="max-width:60rem">${R.qs.map((_, i) => `<div><span class="g">${esc(q(i).t)}<small>${esc(q(i).c)}</small></span>${R.s === 2 ? btn('stressF', R.ok.includes(i) ? 'Giusta' : 'Sbagliata', R.ok.includes(i) ? 'ok sm' : 'sm', i) : ''}</div>`).join('')}</div>${R.s === 2 ? btn('stressP', 'Conferma', 'pri') : again()}`;
  },
  tel: (R, id) => {
    const [a, b, g] = R.ps,
      q = i => TESTI.stress[R.qs[i]];
    if (R.s > 2 || !R.ps.includes(id)) return null;
    if (id !== g) {
      if (R.s === 2) return null;
      return id === a
        ? attendi('Rispondi tu', 'Cinque domande di fila. Non ascoltare chi ti disturba.')
        : attendi(`Disturba ${name(a)}`, 'Parla, canta, fai domande. Vietato toccare e urlare nelle orecchie.');
    }
    if (R.s === 0)
      return pronto(
        R,
        'timer',
        tempoDi('stress'),
        'Fai le domande tu',
        `Leggi, ${name(a)} risponde e tu segni. ${name(b)} disturba.`,
      );
    if (R.s === 2)
      return {
        v: 'guida',
        k: 'sf' + R.id,
        t: `${R.ok.length} ${R.ok.length === 1 ? 'giusta' : 'giuste'} su 5`,
        fai: 'Verdi quelle giuste. Toccane una per correggerla.',
        na: 'stressF',
        o: R.qs.map((_, i) => [i, `${q(i).t} ${q(i).c}`]),
        sel: R.ok,
        verdi: 1,
        b: [['stressP', '', 'Conferma', 'pri']],
      };
    return {
      v: 'parola',
      k: `s${R.id}.${R.k}`,
      t: `Domanda ${R.k + 1} di 5`,
      w: q(R.k).t,
      s: 'Risposta: ' + q(R.k).c,
      b: [
        ['stress', 1, 'Giusta', 'ok'],
        ['stress', 0, 'Sbagliata', ''],
      ],
    };
  },
  end: R => {
    R.s = 2;
    buzz();
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  stress: v => {
    const R = S.R;
    if (+v) {
      R.ok.push(R.k);
      beep(880, 0.08);
    } else beep(200, 0.1);
    if (++R.k > 4) {
      basta(R);
      R.s = 2;
    }
  },
  stressF: v => toggle(S.R.ok, +v),
  stressP: () => {
    const R = S.R,
      n = R.ok.length;
    award([n > 2 ? [R.ps[0], n > 3 ? 2 : 1] : [R.ps[1], 2]]);
    R.s = 3;
  },
});
