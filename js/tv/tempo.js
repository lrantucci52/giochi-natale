// Conto alla rovescia e pause.
const clock = s => {
  S.R.len = s;
  S.R.end = s ? Date.now() + s * 1000 : 0;
  S.R.rest = null;
};
const stop = () => {
  const R = S.R;
  if (R?.end) {
    R.rest = Math.max(0, R.end - Date.now());
    R.end = 0;
  }
};
const play = () => {
  const R = S.R;
  // nell'Intesa vincente, dopo lo Stop, il tempo riparte solo quando si è segnata la risposta
  if (R && R.rest != null && !R.hold) {
    R.end = Date.now() + R.rest;
    R.rest = null;
  }
};
// una serata salvata si riapre: il tempo va avanti da dov’era, se non era in pausa
const tempoRipreso = () => {
  stop();
  if (S.R?.rest != null && !S.R.man2) play();
};
const basta = R => {
  R.end = 0;
  R.rest = null;
  R.man2 = 0;
};
// il tempo di un gioco: si sceglie nella pagina prima, tra quelli di G[g].tempi = { s: a che cosa serve, L: secondi, base }
const tempoDi = g => S.tempi[g] || (typeof G[g].tempi.base === 'function' ? G[g].tempi.base() : G[g].tempi.base),
  // -1 = senza limite: «si discute per quanto volete»
  aParole = s =>
    s < 0 ? 'quanto volete' : s >= 120 ? `${Math.floor(s / 60)} minuti${s % 60 ? ' e mezzo' : ''}` : `${s} secondi`,
  conTempo = (g, t) => t.replaceAll('{tempo}', G[g].tempi ? aParole(tempoDi(g)) : '');
const left = () => Math.max(0, Math.ceil((S.R.rest ?? S.R.end - Date.now()) / 1000));
// la riga per scegliere il tempo: quelli pronti e, dove tempi.altro = [minimo, massimo], «Senza limite» e uno a scelta
const tempoRiga = g => {
  const { s, L, altro } = G[g].tempi,
    t = tempoDi(g),
    suo = altro && (S.tempoSuo[g] || !(t < 0 || L.includes(t)));
  return [
    'Tempo',
    s,
    seg(
      'tempoG',
      [
        ...L.map(x => [x, x < 120 ? `${x} s` : `${x / 60} min`]),
        ...(altro
          ? [
              [-1, 'Senza limite'],
              ['altro', 'Altro'],
            ]
          : []),
      ],
      suo ? 'altro' : t,
    ),
    ...(suo
      ? [
          `<div class="row l"><button class="tondo" data-a="tempoP" data-v="-1" aria-label="Meno tempo" ${t <= altro[0] ? 'disabled' : ''}>${ico('minus')}</button><b class="quanti">${aParole(t)}</b><button class="tondo" data-a="tempoP" data-v="1" aria-label="Più tempo" ${t >= altro[1] ? 'disabled' : ''}>${ico('plus')}</button></div>`,
        ]
      : []),
  ];
};
// un'attesa breve prima di andare avanti da soli: con la pausa, un pannello o lo shottino aperti aspetta anche lei.
// vale() dice se il momento è ancora quello: se intanto sono cambiati partita, domanda o risposte non succede niente
const traPoco = (R, ms, vale, fa) =>
  setTimeout(() => {
    if (S.R !== R || S.view !== 'game' || !vale()) return;
    if (inPausa() || side || shotOn) return traPoco(R, 300, vale, fa);
    fa();
    render({});
  }, ms);
let lastS = -1;
const onTick = () => {
  if (SOLO && Casa.risveglio()) return;
  if (OCCHIO) occhioTempo();
  if (!S.R?.end) return clearInterval(tick); // fermato da un telefono: non è scaduto
  const R = S.R,
    l = left(),
    c = $('#clock');
  if (c) {
    if (c.textContent !== String(l)) {
      c.textContent = l;
      if (c.classList.contains('conta') && !calm)
        c.animate(
          [
            { transform: 'scale(1.35)', opacity: 0.2 },
            { transform: 'none', opacity: 1 },
          ],
          260,
        );
    }
    c.classList.toggle('fine', l <= 5 && R.len > 5);
  }
  if (l !== lastS) {
    lastS = l;
    // sul tavolo da gioco si sente solo quando il tempo si vede: è quello di una persona
    if (l && l <= 5 && R.len >= 3 && !G[R.g].tic && (c || !G[R.g].scena)) beep(l === 1 ? 760 : 560, 0.12);
  }
  const barra = $('#barra');
  if (barra) barra.style.transform = `scaleX(${Math.max(0, (R.end - Date.now()) / (R.len * 1000))})`;
  if (R.end - Date.now() > 0) return G[R.g].tic?.(R);
  clearInterval(tick);
  basta(R);
  if (R.b?.corre) chiudiVoto();
  else if (R.s === 'svela') ACT[R.poi]();
  else if (R.s === 'pari' && R.pari?.presi) pariFine(R);
  else G[R.g].end(R);
  render({});
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  timer: v => {
    const R = S.R;
    R.s = { cinque: 2 }[R.g] || 1;
    clock(+v);
    if (R.g === 'cinque') beep(880);
  },
  pausa: () => {
    const R = S.R;
    if (!R || !siFerma(R)) return;
    if (inPausa()) {
      R.man2 = 0;
      if (!R.att) play();
    } else {
      stop();
      R.man2 = 1;
    }
  },
  tempoG: v => {
    const g = S.R.g;
    S.tempoSuo[g] = v === 'altro' ? 1 : 0;
    if (v !== 'altro') S.tempi[g] = +v;
    else if (tempoDi(g) < 0) delete S.tempi[g]; // da «Senza limite» si riparte dal tempo consigliato
  },
  // mezzo minuto alla volta, da 5 minuti in su uno
  tempoP: v => {
    const g = S.R.g,
      t = tempoDi(g),
      [min, max] = G[g].tempi.altro;
    S.tempi[g] = Math.min(max, Math.max(min, t + v * (t + (v < 0 ? -1 : 0) >= 300 ? 60 : 30)));
  },
  sec: v => {
    S.sec = +v;
  },
});
