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
  if (R && R.rest != null) {
    R.end = Date.now() + R.rest;
    R.rest = null;
  }
};
const basta = R => {
  R.end = 0;
  R.rest = null;
};
const left = () => Math.max(0, Math.ceil((S.R.rest ?? S.R.end - Date.now()) / 1000));
let lastS = -1;
const onTick = () => {
  const R = S.R,
    l = left(),
    c = $('#clock');
  if (c) {
    c.textContent = l;
    c.classList.toggle('fine', l <= 5 && R.len > 5);
  }
  if (l !== lastS) {
    lastS = l;
    if (R.g === 'bomba') beep(l % 2 ? 900 : 700, 0.05, 'square', 0.12);
    else if (l && l <= 5) beep(500, 0.08);
  }
  if (R.end - Date.now() > 0) return;
  clearInterval(tick);
  basta(R);
  G[R.g].end(R);
  render({});
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  timer: v => {
    const R = S.R;
    R.s = { impostore: 1.5, lupus: 'giorno', cinque: 2 }[R.g] || 1;
    clock(v === 'b' ? 20 + rnd(31) : +v);
    if (R.g === 'cinque') beep(880);
  },
  pausa: () => {
    if (S.R.rest != null) {
      S.R.man2 = 0;
      play();
    } else {
      S.R.man2 = 1;
      stop();
    }
  },
  sec: v => (S.sec = +v),
});
