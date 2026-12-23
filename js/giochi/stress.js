// Gioco: Stress quiz. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/stress.js.
G.stress = {
  n: 'Stress quiz',
  min: 2,
  sub: 'Rispondi sotto pressione',
  ic: 'zap',
  c: '#e08600',
  tv: 'Cinque domande in trenta secondi, mentre qualcuno ti disturba.',
  how: [
    '5 domande facili in 30 secondi. Se c’è un giudice con il telefono, le legge e segna lui le risposte.',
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
  diff: R => {
    if (R.s) return false;
    R.qs = R.qs.map(() => deal('stress'));
    return true;
  },
  view: R => {
    const q = i => TESTI.stress[R.qs[i]];
    return R.s === 0
      ? `${cast(['Risponde', 'Disturba', ...(R.ps[2] ? ['Fa le domande'] : [])])}${btn('timer', 'Via, 30 secondi', 'pri', 30)}`
      : R.s === 1
        ? `${time()}${card(esc(q(R.k).t))}${row(btn('stress', 'Giusta', 'ok', 1), btn('stress', 'Sbagliata', '', 0))}<p class="rule">Domanda ${R.k + 1} di 5${R.k ? `. La risposta di prima era: ${esc(q(R.k - 1).c)}` : ''}</p>`
        : `${mid(R.s === 2 ? 'Controllate: toccate per correggere' : `${R.ok.length} giuste su 5`)}<div class="lista" style="max-width:60rem">${R.qs.map((_, i) => `<div><span class="g">${esc(q(i).t)}<small>${esc(q(i).c)}</small></span>${R.s === 2 ? btn('stressF', R.ok.includes(i) ? 'Giusta' : 'Sbagliata', R.ok.includes(i) ? 'ok sm' : 'sm', i) : ''}</div>`).join('')}</div>${R.s === 2 ? btn('stressP', seGara('Assegna i punti', 'Conferma'), 'pri') : again()}`;
  },
  tel: (R, id) =>
    id === R.ps[2] && R.s === 1
      ? {
          v: 'parola',
          k: `s${R.id}.${R.k}`,
          t: `Domanda ${R.k + 1} di 5`,
          w: TESTI.stress[R.qs[R.k]].t,
          s: 'Risposta: ' + TESTI.stress[R.qs[R.k]].c,
          b: [
            ['stress', 1, 'Giusta', 'ok'],
            ['stress', 0, 'Sbagliata', ''],
          ],
        }
      : null,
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
