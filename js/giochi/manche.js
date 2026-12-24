// Gioco: Tre manche. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/manche.js.
// Regole di partenza: quelle del gioco in scatola (Time's Up). Le altre si scelgono prima, in S.manR.
const mancheNome = r => ['', 'Spiega senza dire la parola', 'Una sola parola', S.manR.rumori ? 'Mimo e rumori' : 'Solo mimo'][r];
const manchePar = () => S.manR.n || (here().length > 10 ? 40 : 25);
// la parola che non va torna in fondo al mazzo: saltata, sbagliata o scappata di bocca
const mancheAvanti = R => (R.r > 1 ? (S.manR.uno ? 'Sbagliata' : 'Salta') : S.manR.salta ? 'Salta' : 'È scappata');
G.manche = {
  n: 'Tre manche',
  sub: 'Spieghi, poi mimi',
  ic: 'layers',
  c: '#12a08c',
  tv: 'Prima spieghi, poi una parola sola, poi mimi.',
  teams: 1,
  tempi: { s: 'Quanto dura un turno', L: [30, 45, 60], base: 45 },
  how: [
    'Le stesse parole per tutte e tre le manche, a turni da {tempo}. Le vede solo il telefono di chi fa indovinare.',
    'Manche 1: spieghi senza dire la parola. Manche 2: una sola parola. Manche 3: solo mimo.',
    'Se scappa la parola, o un suo pezzo, non vale: va in fondo al mazzo e si passa alla prossima.',
    '1 punto in partita per parola. Alla fine 3 punti in classifica alla squadra vincente e a ognuno dei suoi.',
  ],
  opz: () => [
    [
      'Quante parole',
      `Di solito 25, oppure 40 se siete più di 10`,
      seg(
        'manR',
        [25, 40].map(n => ['n|' + n, n]),
        'n|' + manchePar(),
      ),
    ],
    [
      'Tentativi',
      S.manR.uno ? 'Nelle manche 2 e 3 chi indovina ha una risposta sola' : 'Si può sempre rispondere quanto si vuole',
      seg(
        'manR',
        [
          ['uno|1', 'Uno per parola'],
          ['uno|0', 'Liberi'],
        ],
        'uno|' + S.manR.uno,
      ),
    ],
    [
      'Saltare nella prima manche',
      S.manR.salta ? 'Le parole difficili si rimandano' : 'Nella 2 e nella 3 si può sempre',
      seg(
        'manR',
        [
          ['salta|0', 'Non si può'],
          ['salta|1', 'Si può'],
        ],
        'salta|' + S.manR.salta,
      ),
    ],
    [
      'La terza manche',
      S.manR.rumori ? 'Gesti e rumori, ma niente parole' : 'Bocca chiusa',
      seg(
        'manR',
        [
          ['rumori|1', 'Mimo e rumori'],
          ['rumori|0', 'Solo mimo'],
        ],
        'rumori|' + S.manR.rumori,
      ),
    ],
  ],
  init: R => {
    manchePesca(R);
    R.r = 1;
    R.pt = {};
    R.q = -1;
    mancheTurn(R);
  },
  parola: 1,
  view: R => {
    const M = mancheNome(R.r),
      f = porta([R.ps[0]]),
      sc = row(
        ...S.teams.map(
          t => `<span class="chip nudo t" style="--h:${t.col}">${esc(t.name)}&ensp;<b>${R.pt[t.id] || 0}</b></span>`,
        ),
      );
    return R.s === 0
      ? `${avviso(`Manche ${R.r}: ${M}`, 'layers')}${cast(['Fa indovinare'])}${mid(`Indovina la squadra <b>${N(R.team)}</b>. Parole rimaste: ${R.lf.length}`)}${portaView(f, '')}${btn('mancheVia', `Via, ${aParole(tempoDi('manche'))}`, 'pri')}${sc}`
      : R.s === 1
        ? `${portaView(f, '')}${count()}`
        : R.s === 2
          ? `${time()}${mid(`${N(R.ps[0])} fa indovinare alla squadra <b>${N(R.team)}</b>`)}${big(punti(R.n))}${row(btn('manche', 'Presa', 'ok', 1), R.lf.length > 1 ? btn('manche', mancheAvanti(R), '', 0) : '')}${mid(`${M}. Rimaste: ${R.lf.length}`, 'mu')}`
          : R.s === 3
            ? `${mid(R.fine ? `Manche ${R.r - 1} finita!` : 'Tempo!', 'mu')}${big(punti(R.n))}${mid(`alla squadra ${N(R.team)}`)}${sc}${mid(`Preparatevi, squadra <b>${N(mancheDopo(R))}</b>`, 'mu')}${btn('mancheN', 'Tocca a loro', 'pri')}`
            : `${mid(R.w.length > 1 ? 'Pareggio tra' : 'Vince la squadra', 'mu')}${big(NN(R.w))}${sc}${again('Altra partita')}`;
  },
  tel: (R, id) => {
    const f = R.s < 3 && porta([R.ps[0]]);
    if (!f || !f.su.includes(id)) {
      if (R.s > 2) return null;
      const chi = name(R.ps[0]);
      if (P(id)?.team !== R.team) return attendi(`Tocca a ${chi}`, 'Zitti: la vostra squadra gioca dopo.');
      return R.s < 2
        ? attendi('Indovini tu', `Parla ${chi}. ${mancheNome(R.r)}.`)
        : attendi(
            'Indovina!',
            [
              '',
              `Ascolta ${chi}.`,
              `${chi} può dire una sola parola.`,
              `Guarda ${chi}: ${S.manR.rumori ? 'gesti e rumori' : 'solo gesti'}.`,
            ][R.r],
          );
    }
    if (R.s < 2) return portaPassa(f, id, [R.ps[0]]) || pronto(R, 'mancheVia', '', 'Fai indovinare tu', 'La parola appare qui.');
    const x = TESTI.manche[R.lf[0]];
    return {
      v: 'parola',
      k: `m${R.id}.${R.r}.${R.n}.${R.lf[0]}`,
      t: R.r === 1 ? 'Spiega senza dirla' : mancheNome(R.r),
      s: R.r === 1 ? '' : S.manR.uno ? 'Un tentativo solo: se sbagliano, avanti' : '',
      w: x.t,
      es: x.es,
      b: [['manche', 1, 'Presa', 'ok'], ...(R.lf.length > 1 ? [['manche', 0, mancheAvanti(R), '']] : [])],
    };
  },
  senza: R => portaSenza(R),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      portaTempo(R, tempoDi('manche'));
      beep(880);
    } else {
      R.s = 3;
      R.lf = mix(R.lf);
      buzz();
    }
  },
  // quello che deve ancora uscire e non va bene per una serata Soft
  pulisci: R => {
    const ok = i => adatta(TESTI.manche[i]);
    if (!R.deck?.some(i => !ok(i))) return;
    R.deck = R.deck.filter(ok);
    R.lf = R.lf.filter(ok);
    if (R.lf.length) return;
    R.lf = [deal('manche')];
    R.deck.push(...R.lf);
  },
};
const manchePesca = R => {
  R.deck = Array.from({ length: manchePar() }, () => deal('manche'));
  R.lf = mix(R.deck);
};
const mancheDopo = R => {
  const t = S.teams.filter(t => team(t.id).length > 1);
  return t[(R.q + 1) % t.length]?.id;
};
const mancheTurn = R => {
  R.team = mancheDopo(R);
  R.q++;
  R.ps = [fair('manche', team(R.team))];
  R.s = 0;
  R.n = 0;
  R.fine = 0;
  R.spin = 1;
  R.pre = null;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  manR: v => {
    const [k, n] = v.split('|');
    S.manR[k] = +n;
  },
  mancheVia: () => {
    S.R.s = 1;
    clock(3);
  },
  mancheN: () => {
    mancheTurn(S.R);
  },
  manche: v => {
    const R = S.R,
      w = R.lf.shift();
    if (!+v) {
      R.lf.push(w);
      return;
    }
    R.n++;
    R.pt[R.team] = (R.pt[R.team] || 0) + 1;
    good();
    if (R.lf.length) return;
    basta(R);
    if (R.r === 3) {
      const m = Math.max(...Object.values(R.pt));
      R.w = S.teams.filter(t => R.pt[t.id] === m).map(t => t.id);
      give(R.w, 3);
      R.s = 9;
      vittoria();
    } else {
      R.r++;
      R.lf = mix(R.deck);
      R.s = 3;
      R.fine = 1;
    }
  },
});
