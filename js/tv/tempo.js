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
  aParole = s => (s >= 120 ? `${s / 60} minuti` : `${s} secondi`),
  conTempo = (g, t) => t.replaceAll('{tempo}', G[g].tempi ? aParole(tempoDi(g)) : '');
const left = () => Math.max(0, Math.ceil((S.R.rest ?? S.R.end - Date.now()) / 1000));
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
  else G[R.g].end(R);
  render({});
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  timer: v => {
    const R = S.R;
    R.s = { impostore: 1.5, cinque: 2 }[R.g] || 1;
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
    S.tempi[S.R.g] = +v;
  },
  sec: v => {
    S.sec = +v;
  },
});
