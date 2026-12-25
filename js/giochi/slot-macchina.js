// La slot: la macchina sulla TV. I tre rulli sono strisce già disegnate che scorrono: le muove la scheda video (animazioni di solo
// transform e opacity), il programma non fa niente a ogni fotogramma. Così gira liscia anche su un computer lento.
// Macchina.box resta sempre lo stesso anche se la pagina si ridisegna. Qui stanno anche i tempi: chi va avanti da solo e quando.
const SLOT_N = 45, // caselle disegnate in una striscia: le 20 vere, ripetute quanto basta per frenare senza salti
  SLOT_GIRO = 600; // millesimi per un giro intero di 20 caselle
const Macchina = {
  box: null,
  k: null, // il momento che si sta mostrando
  gira: [], // le animazioni dei rulli che girano
  // la striscia scende: x sono le caselle già passate; in mezzo alla finestra c'è la casella SLOT_N - 2 - x
  a: x => `translateY(${((x - SLOT_N + 3) / SLOT_N) * 100}%)`,
  // dove deve essere la striscia per avere la casella f in mezzo, dopo almeno d caselle
  meta: (f, d) => d + ((((SLOT_N - 2 - f - d) % 20) + 20) % 20),
  crea() {
    const b = (Macchina.box = document.createElement('div'));
    b.className = 'macchina';
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = `<div class="corpo"><div class="luci">${'<i></i>'.repeat(9)}</div><div class="finestra">${'<div class="rullo"><div class="striscia"><canvas></canvas><canvas class="mossa"></canvas></div><b></b></div>'.repeat(3)}</div><div class="luci">${'<i></i>'.repeat(9)}</div></div><div class="manico"><i></i><b></b></div>`;
    Macchina.rulli = [...b.querySelectorAll('.rullo')];
    Macchina.figure ||= Promise.all(
      Slot.SIMBOLI.map(s => {
        const i = new Image();
        i.src = `slot/${s.f}.webp`;
        return i.decode().then(
          () => i,
          () => null,
        );
      }),
    );
    new ResizeObserver(() => Macchina.disegna()).observe(b);
  },
  // le strisce si disegnano una volta per misura: una nitida e una mossa, che si vede mentre il rullo corre
  async disegna() {
    const w = Math.round(Macchina.rulli[0].clientWidth * Math.min(2, devicePixelRatio || 1));
    if (!w || w === Macchina.w) return;
    Macchina.w = w;
    const I = await Macchina.figure,
      h0 = Macchina.rulli[0].clientHeight / 3 / Macchina.rulli[0].clientWidth, // una casella: un terzo della finestra
      q = Math.min(1, 8000 / (SLOT_N * w * h0)); // più alta di così molte schede video non la tengono
    if (w !== Macchina.w) return;
    Macchina.rulli.forEach((r, n) =>
      r.querySelectorAll('canvas').forEach((c, mossa) => {
        const W = Math.round((w * q) / (mossa ? 4 : 1)),
          H = (W * h0 * SLOT_N) / 1,
          x = c.getContext('2d');
        c.width = W;
        c.height = Math.round(H);
        const h = c.height / SLOT_N,
          d = Math.min(h, W) * 0.8,
          passi = mossa ? 14 : 1;
        for (let k = 0; k < passi; k++) {
          x.globalAlpha = mossa ? 0.16 : 1;
          for (let j = -1; j <= SLOT_N; j++) {
            const i = I[Slot.RULLI[n][(j + 20) % 20]];
            if (i) x.drawImage(i, (W - d) / 2, (j + (mossa ? k / passi - 0.5 : 0)) * h + (h - d) / 2, d, d);
          }
        }
      }),
    );
  },
  striscia: n => Macchina.rulli[n].firstChild,
  via(n) {
    const s = Macchina.striscia(n);
    Macchina.gira[n]?.cancel();
    Macchina.gira[n] = s.animate([{ transform: Macchina.a(0) }, { transform: Macchina.a(20) }], {
      duration: SLOT_GIRO,
      iterations: Infinity,
    });
    s.lastChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'forwards' });
    s.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
  },
  fermo(n, f) {
    const s = Macchina.striscia(n);
    for (const e of [s, ...s.children]) e.getAnimations().forEach(a => a.cancel());
    Macchina.gira[n] = null;
    s.style.transform = Macchina.a(Macchina.meta(f, 0));
  },
  // frena partendo dalla casella giusta, così arriva dove deve senza salti: d caselle in ms millesimi, e un piccolo rimbalzo
  frena(n, f, d, ms) {
    const s = Macchina.striscia(n),
      x = Macchina.meta(f, d),
      g = Macchina.gira[n],
      ora = (((g?.currentTime || 0) % SLOT_GIRO) / SLOT_GIRO) * 20,
      k = Macchina.k;
    return new Promise(ok =>
      setTimeout(
        () => {
          if (Macchina.k !== k) return ok();
          g?.cancel();
          const pendenza = Math.min(0.96, ((20 / SLOT_GIRO) * ms * 0.9 * 0.22) / d); // parte alla velocità che aveva
          const a = s.animate(
            [
              { transform: Macchina.a(x - d), easing: `cubic-bezier(0.22, ${pendenza.toFixed(3)}, 0.4, 1)` },
              { transform: Macchina.a(x + 0.14), offset: 0.9, easing: 'ease-in-out' },
              { transform: Macchina.a(x) },
            ],
            { duration: ms, fill: 'forwards' },
          );
          s.lastChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * 0.25, delay: ms * 0.12, fill: 'both' });
          s.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * 0.25, delay: ms * 0.12, fill: 'both' });
          setTimeout(() => Macchina.k === k && S.R?.g === 'slot' && Macchina.tonfo(), ms * 0.86);
          setTimeout(() => {
            a.cancel();
            if (Macchina.k === k) Macchina.fermo(n, f);
            ok();
          }, ms);
        },
        ((((x - d - ora) % 20) + 20) % 20) * (SLOT_GIRO / 20),
      ),
    );
  },
  tonfo() {
    beep(96, 0.13, 'triangle', 0.5);
    beep(420, 0.05, 'square', 0.08);
  },
  // la musichetta mentre girano, tutta programmata in una volta
  suona(s) {
    for (let t = 0, i = 0; t < s; t += 0.1, i++) beep([523, 659, 784, 1047][i % 4], 0.08, 'triangle', 0.07, t);
  },
  leva() {
    if (calm || !Macchina.box) return;
    const [asta, pomo] = Macchina.box.querySelector('.manico').children,
      come = { duration: 720, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' };
    asta.animate([{ transform: 'none' }, { transform: 'scaleY(-0.8)', offset: 0.45 }, { transform: 'none' }], come);
    pomo.animate([{ transform: 'none' }, { transform: 'translateY(var(--giu))', offset: 0.45 }, { transform: 'none' }], come);
    beep(180, 0.2, 'sawtooth', 0.12, 0.12);
  },
  // si va avanti da soli dopo un po', se il momento è ancora quello
  poi(R, ms, fa) {
    const k = Macchina.k;
    traPoco(R, calm ? Math.min(ms, 900) : ms, () => Macchina.k === k, fa);
  },
  // le caselle uguali in mezzo si accendono
  accendi(R) {
    const n = { terzo: 2, ferma: 2, esito: 3 }[R.s] || 0,
      L = n ? R.f.slice(0, n).map((f, r) => slotCasella(r, f)) : [],
      suo = R.uno ? R.gio?.[R.coda[0]]?.[0] : null; // se gira uno solo si accende soltanto il suo simbolo
    Macchina.rulli.forEach((r, i) =>
      r.classList.toggle('acceso', i < n && (R.uno ? L[i] === suo : L.filter(x => x === L[i]).length > 1)),
    );
    Macchina.box.classList.toggle('festasl', R.s === 'esito' && slotFesta(R));
    Macchina.box.classList.toggle('corre', ['gira', 'terzo', 'ferma'].includes(R.s));
  },
  monta(R) {
    const posto = $('#slotPosto');
    if (!posto) return;
    if (!Macchina.box) Macchina.crea();
    if (Macchina.box.parentNode !== posto) {
      posto.append(Macchina.box);
      Macchina.disegna();
    }
    Macchina.accendi(R);
    const k = `${R.id}.${R.q}.${R.gi}.${R.s}`;
    if (Macchina.k === k) return;
    Macchina.k = k;
    const { fermo, frena, via, poi } = Macchina;
    if (['punta', 'leva', 'conta'].includes(R.s)) {
      R.ul.forEach((f, n) => fermo(n, f));
      // nessuno la tira: parte da sola. A turno si aspetta meno, se no in tanti non si finisce più
      if (R.s === 'leva') poi(R, !R.uno ? 12000 : tel(R.ps[0]) ? 8000 : 5000, () => slotTira(R));
      if (R.s === 'conta') poi(R, 9000, () => slotAvanti(R));
    }
    if (R.s === 'gira') {
      if (calm) {
        R.f.slice(0, 2).forEach((f, n) => fermo(n, f));
        return poi(R, 500, () => slotDue(R));
      }
      [0, 1, 2].forEach(via);
      Macchina.suona(R.uno ? 2.1 : 2.6);
      setTimeout(
        async () => {
          if (Macchina.k !== k) return;
          await frena(0, R.f[0], 13, R.uno ? 850 : 1000);
          if (Macchina.k !== k) return;
          await frena(1, R.f[1], 13, R.uno ? 850 : 1000);
          poi(R, 150, () => slotDue(R));
        },
        R.uno ? 450 : 700,
      );
    }
    if (R.s === 'terzo') {
      R.f.slice(0, 2).forEach((f, n) => fermo(n, f));
      if (!calm && !Macchina.gira[2]) via(2);
    }
    if (R.s === 'ferma') {
      R.f.slice(0, 2).forEach((f, n) => fermo(n, f));
      if (calm) {
        fermo(2, R.f[2]);
        return poi(R, 500, () => slotConti(R));
      }
      if (!Macchina.gira[2]) via(2);
      rullo(2);
      // qualcuno ci spera ancora: l'ultimo rullo si fa aspettare
      const L = R.f.map((f, r) => slotCasella(r, f)),
        sperano = R.uno ? slotUsciti(R, R.gio[R.coda[0]]?.[0], 2) > 1 : L[0] === L[1];
      frena(2, R.f[2], sperano ? 22 : 16, sperano ? 2900 : R.uno ? 1400 : 1700).then(() => poi(R, 250, () => slotConti(R)));
    }
    if (R.s === 'esito') {
      R.f.forEach((f, n) => fermo(n, f));
      // a turno: più tempo per guardare solo se è successo qualcosa
      const mio = R.uno && R.coda[0];
      poi(R, !R.uno ? 9000 : slotFesta(R) || slotBeve(R).chi.length ? 5000 : R.vin[mio] > R.gio[mio]?.[1] ? 3200 : 2200, () =>
        slotAvanti(R),
      );
    }
  },
};
