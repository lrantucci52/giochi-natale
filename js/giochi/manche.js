// Gioco: Tre manche. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/manche.js.
G.manche = {
  n: 'Tre manche',
  sub: 'Spieghi, poi mimi',
  ic: 'layers',
  c: '#12a08c',
  tv: 'Prima spieghi, poi una parola sola, poi mimi.',
  teams: 1,
  how: [
    '25 parole, le stesse per tutte e tre le manche. Turni da 45 secondi.',
    'Se chi fa indovinare ha il telefono la parola appare solo lì. Se no la sua squadra dà le spalle alla TV.',
    'Manche 1: spieghi senza dire la parola. Manche 2: una sola parola. Manche 3: solo mimo.',
    '1 punto in partita per parola. Alla fine 3 punti in classifica alla squadra vincente e a ognuno dei suoi.',
  ],
  init: R => {
    manchePesca(R);
    R.r = 1;
    R.pt = {};
    R.q = -1;
    mancheTurn(R);
  },
  // si può cambiare finché nessuno ha visto le parole
  diff: R => {
    if (R.q || R.s) return false;
    manchePesca(R);
    return true;
  },
  view: R => {
    const M = ['', 'Spiega senza dire la parola', 'Una sola parola', 'Solo mimo'][R.r],
      f = tel(R.ps[0]),
      sc = row(
        ...S.teams.map(
          t => `<span class="chip nudo t" style="--h:${t.col}">${esc(t.name)}&ensp;<b>${R.pt[t.id] || 0}</b></span>`,
        ),
      );
    return R.s === 0
      ? `${avviso(`Manche ${R.r}: ${M}`, 'layers')}${cast(['Fa indovinare'])}${mid(`Squadra <b>${N(R.team)}</b>${f ? ': la parola appare solo sul telefono' : ', tutti di spalle alla TV'}`)}${btn('mancheVia', 'Via, 45 secondi', 'pri')}${sc}<p class="rule">Parole rimaste: ${R.lf.length}</p>`
      : R.s === 1
        ? `${avviso(f ? 'Pronti!' : `Squadra ${N(R.team)}, di spalle!`)}${count()}`
        : R.s === 2
          ? `${time()}${f ? big(punti(R.n), 'l') : card(TESTI.manche[R.lf[0]].t)}${row(btn('manche', 'Presa', 'ok', 1), R.lf.length > 1 ? btn('manche', 'Salta', '', 0) : '')}${mid(`${M}. Rimaste: ${R.lf.length}`, 'mu')}`
          : R.s === 3
            ? `${mid(R.fine ? `Manche ${R.r - 1} finita!` : 'Tempo!', 'mu')}${big(punti(R.n))}${mid(`alla squadra ${N(R.team)}`)}${sc}${mid(`Preparatevi, squadra <b>${N(mancheDopo(R))}</b>`, 'mu')}${btn('mancheN', 'Tocca a loro', 'pri')}`
            : `${mid(R.w.length > 1 ? 'Pareggio tra' : 'Vince la squadra', 'mu')}${big(NN(R.w))}${sc}${again('Altra partita')}`;
  },
  tel: (R, id) =>
    id !== R.ps[0] || R.s > 2
      ? null
      : R.s < 2
        ? { v: 'attesa', t: 'Fai indovinare tu', s: 'La parola appare qui.' }
        : {
            v: 'parola',
            k: `m${R.id}.${R.r}.${R.n}.${R.lf[0]}`,
            t: ['', 'Spiega senza dirla', 'Una sola parola', 'Solo mimo'][R.r],
            w: TESTI.manche[R.lf[0]].t,
            b: [['manche', 1, 'Presa', 'ok'], ...(R.lf.length > 1 ? [['manche', 0, 'Salta', '']] : [])],
          },
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      clock(45);
      beep(880);
    } else {
      R.s = 3;
      R.lf = mix(R.lf);
      buzz();
    }
  },
};
// 25 parole, le stesse per tutte e tre le manche
const manchePesca = R => {
  R.deck = Array.from({ length: 25 }, () => deal('manche'));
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
};

/* azioni dei pulsanti */
Object.assign(ACT, {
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
