// Gioco: L’intesa vincente. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/intesa.js.
G.intesa = {
  n: 'L’intesa vincente',
  sub: 'Una parola a testa',
  ic: 'link',
  c: ['#12b5cb', '#00687a'],
  tv: 'Una parola a testa per farla indovinare al terzo.',
  how: [
    'In due vedono la parola e costruiscono una domanda, una parola a testa, alternandosi. Il terzo indovina.',
    'Se chi suggerisce ha il telefono la parola appare solo lì. Se no appare sulla TV e chi indovina si gira.',
    'Chi indovina dice «stop» e ha 3 secondi per rispondere.',
    'Vietato dire la parola, un suo pezzo o una sua variante: vale come sbagliata.',
    'Giusta +1, sbagliata −1, mai sotto zero. 3 passi per turno: sul passo il tempo si ferma. A fine partita 3 punti in classifica al terzetto migliore.',
  ],
  init: R => {
    const ok = S.teams.filter(t => team(t.id).length >= 3);
    if (ok.length > 1) R.team = fair('intesaT', ok);
    R.ps = draw('intesa', 3, R.team ? team(R.team) : here());
    R.n = 0;
    R.skip = 3;
  },
  view: R => {
    const f = tel(R.ps[0]) && tel(R.ps[1]);
    return R.s === 0
      ? `${cast(['Suggerisce', 'Suggerisce', 'Indovina'])}${avviso(f ? 'La parola appare solo sui telefoni di chi suggerisce' : `${N(R.ps[2])} si gira di spalle alla TV`, f ? 'smartphone' : 'eye')}${row(
          '<span class="mu">Tempo</span>',
          seg(
            'sec',
            [
              [45, '45 s'],
              [60, '60 s'],
              [90, '90 s'],
              [0, 'Libero'],
            ],
            S.sec,
          ),
        )}${btn('turno', 'Via al turno', 'pri')}${tabella('intesa')}`
      : R.s === 1
        ? `${avviso(f ? 'Guardate i telefoni' : 'Chi indovina si gira!', f ? 'smartphone' : 'eye')}${count()}`
        : R.s === 2
          ? `${R.len ? time() : ''}${R.hold ? `${big('Passo')}${mid('Il tempo è fermo', 'mu')}${btn('nuova', 'Parola nuova', 'pri')}` : `${f ? mid(`${N(R.ps[0])} e ${N(R.ps[1])} hanno la parola sul telefono`, 'mu') : card(esc(tx(R).t))}${row(btn('hit', 'Giusta', 'ok', 1), btn('hit', 'Sbagliata', '', -1), R.skip ? btn('passo', `Passo, ne restano ${R.skip}`) : '')}`}${big(punti(R.n), 'l')}${R.len ? '' : btn('fineT', 'Fine del turno')}`
          : `${mid('Fine del turno', 'mu')}${big(punti(R.n))}${mid(`per ${NN(R.ps)}`)}${tabella('intesa')}${again('Prossimo terzetto')}`;
  },
  tel: (R, id) => {
    const i = R.ps.indexOf(id);
    if (i < 0 || R.s > 2) return null;
    if (i === 2) return { v: 'attesa', t: 'Indovini tu', s: 'Di’ «stop» quando la sai: hai 3 secondi per rispondere.' };
    return !(tel(R.ps[0]) && tel(R.ps[1]))
      ? null
      : R.s < 2
        ? { v: 'attesa', t: 'Suggerisci tu', s: 'La parola appare qui. Una parola a testa, alternandovi.' }
        : R.hold
          ? segreta(R, id, 'Passo', 'Tempo fermo', '', [['nuova', '', 'Parola nuova', 'pri']])
          : segreta(R, id, 'Fai indovinare', tx(R).t, punti(R.n), [
              ['hit', 1, 'Giusta', 'ok'],
              ['hit', -1, 'Sbagliata', ''],
              ...(R.skip ? [['passo', '', `Passo (${R.skip})`, '']] : []),
            ]);
  },
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      R.i = deal('intesa');
      clock(S.sec);
      beep(880);
    } else {
      buzz();
      ACT.fineT();
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  nuova: () => {
    S.R.hold = 0;
    S.R.i = deal('intesa');
    if (S.R.len && !side) play();
  },
  hit: v => {
    const R = S.R;
    R.n = Math.max(0, R.n + +v);
    +v > 0 ? good() : beep(180, 0.3, 'sawtooth');
    R.i = deal('intesa');
  },
  passo: () => {
    S.R.skip--;
    S.R.hold = 1;
    stop();
  },
  fineT: () => {
    const R = S.R;
    R.s = 3;
    basta(R);
    (S.tab.intesa ||= []).push({ ids: R.ps, n: R.n });
  },
});
