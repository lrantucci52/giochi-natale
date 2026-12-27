// La ruota della roulette sulla TV: disegnata una volta, poi la muove la scheda video (animazioni di solo transform): il programma
// non fa niente a ogni fotogramma. Cilindro.box resta sempre lo stesso anche se la pagina si ridisegna. Qui stanno anche i tempi.
const RO_DUR = 9000, // quanto dura un lancio, in millesimi
  RO_FERMA = 6640; // quando la pallina non salta più
const Cilindro = {
  box: null,
  k: null, // il momento che si sta mostrando
  poi(R, ms, fa) {
    const k = Cilindro.k;
    traPoco(R, calm ? Math.min(ms, 900) : ms, () => Cilindro.k === k, fa);
  },
  tra(ms, fa) {
    const k = Cilindro.k;
    setTimeout(() => Cilindro.k === k && S.view === 'game' && fa(), ms);
  },
  q: s => Cilindro.box.querySelector(s),
  passo: 360 / 37,
  // l'angolo in cui la ruota si ferma: il numero uscito in alto
  fermo: f => (((-Roulette.RUOTA.indexOf(f) * 360) / 37) % 360 + 360) % 360, // prettier-ignore
  // dov'è la pallina dentro la sua corsia, dal centro (0) al bordo (1): il foglio della pallina è grande come la ruota
  // e quanto è saltata, da 0 a 1: da sopra si vede più grande
  alta: (r, su = 0) => `translateY(${(-r * 50).toFixed(2)}%) scale(${(1 + 0.4 * su).toFixed(3)})`,
  crea() {
    const b = (Cilindro.box = document.createElement('div'));
    b.className = 'rocil';
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = `<div class="roscena"><div class="ropiano"><canvas class="rolegno"></canvas><canvas class="rodisco"></canvas><div class="roluce"></div><div class="roballo"><i></i></div></div></div>`;
    new ResizeObserver(() => Cilindro.disegna()).observe(b);
  },
  async disegna() {
    const w = Math.min(1700, Math.round(Cilindro.box.clientWidth * 1.5 * Math.min(2, devicePixelRatio || 1)));
    if (!w || Math.abs(w - (Cilindro.w || 0)) < 8) return;
    Cilindro.w = w;
    await document.fonts?.load?.('750 40px Inter').catch(() => {});
    if (Cilindro.w !== w) return;
    Roulette.cornice(Cilindro.q('.rolegno'), w);
    Roulette.disco(Cilindro.q('.rodisco'), w);
  },
  // la caduta: urta un rombo, poi salta tra le caselle. [quando tocca, quante caselle mancano, a che distanza dal centro, quanto salta dopo].
  // Tre modi diversi: nel primo va oltre il numero e torna indietro, nel terzo sembra ferma e riparte
  SALTI: [
    [[4950, 23, 0.735, 0.45], [5420, 13, 0.6, 1], [5860, 6, 0.575, 0.75], [6190, 2, 0.55, 0.5], [6430, -1, 0.53, 0.25], [RO_FERMA, 0, 0.52, 0]],
    [[5000, 21, 0.735, 0.3], [5400, 13, 0.62, 0.9], [5810, 7, 0.59, 0.9], [6160, 3, 0.555, 0.5], [6420, 1, 0.53, 0.3], [RO_FERMA, 0, 0.52, 0]],
    [[4900, 24, 0.735, 0.6], [5380, 14, 0.6, 1], [5800, 7, 0.565, 0.4], [6020, 5, 0.53, 0.12], [6200, 4, 0.525, 0.7], [RO_FERMA, 0, 0.52, 0]],
  ], // prettier-ignore
  // dov'è la ruota dopo t millesimi
  ruota(da, a, t) {
    const u = 1 - t / RO_DUR;
    return da + (a - da) * (1 - u * u);
  },
  // dov'è la pallina: angolo rispetto alla ruota, distanza dal centro e quanto è in aria. k: la casella; extra: i gradi da fare perché parta dall'alto
  palla(k, extra, t) {
    const A = Cilindro.passo,
      S0 = Cilindro.SALTI[k % 3],
      { palla, ferma } = Roulette.R,
      [T, prima, r0] = S0[0];
    if (t < T) {
      const v = 1 - t / T,
        giu = Math.max(0, (t - 3700) / (T - 3700));
      return [(k + prima) * A + 0.2 * (T - t) + extra * v * v, palla - (palla - r0) * giu ** 2.2, 0];
    }
    for (let i = 0; i < S0.length - 1; i++) {
      const [da, c, r, su] = S0[i],
        [a, c2, r2] = S0[i + 1];
      if (t >= a) continue;
      const u = (t - da) / (a - da),
        arco = 4 * u * (1 - u) * su;
      return [(k + c + (c2 - c) * u) * A, r + (r2 - r) * u + 0.045 * arco, arco];
    }
    return [k * A, ferma, 0];
  },
  lancia(R) {
    const da = R.ang,
      a = Cilindro.fermo(R.f) + 720 + (Cilindro.fermo(R.f) < da ? 360 : 0),
      k = Roulette.RUOTA.indexOf(R.f),
      [senza] = Cilindro.palla(k, 0, 0),
      // la pallina parte da dov'è, in alto: si aggiunge quello che manca a un giro tondo
      extra = 360 * 5 + (((-(da + senza)) % 360) + 360) % 360, // prettier-ignore
      N0 = 360,
      come = { duration: RO_DUR, fill: 'forwards' },
      Kd = [],
      Kb = [],
      Ki = [];
    for (let i = 0; i <= N0; i++) {
      const t = (i / N0) * RO_DUR,
        w = Cilindro.ruota(da, a, t),
        [g, r, su] = Cilindro.palla(k, extra, t);
      if (i % 4 === 0) Kd.push({ transform: `rotate(${w.toFixed(3)}deg)`, offset: i / N0 });
      Kb.push({ transform: `rotate(${(w + g).toFixed(3)}deg)` });
      Ki.push({ transform: Cilindro.alta(r, su) });
    }
    Cilindro.q('.rodisco').animate(Kd, come);
    Cilindro.q('.roballo').animate(Kb, come);
    Cilindro.q('.roballo i').animate(Ki, come);
    // il rumore: la pallina che corre sul legno, sempre più lenta, poi i salti
    for (let t = 0, n = 0; t < 4900; t += 90 + t * 0.022, n++) Cilindro.tra(t, () => beep(n % 2 ? 1500 : 1380, 0.03, 'sine', 0.07 + 0.05 * (1 - t / 4900))); // prettier-ignore
    Cilindro.SALTI[k % 3].forEach(([t], i) => Cilindro.tra(t, () => beep(2100 - i * 110, 0.05, 'triangle', 0.4 - i * 0.055)));
    Cilindro.tra(6200, () => Cilindro.box.classList.add('vicina'));
    Cilindro.poi(R, RO_DUR + 80, () => roEsce(R));
  },
  // ferma, senza animazioni appese: la pallina nella casella, o in cima alla pista se si deve ancora lanciare
  metti(R) {
    const dentro = R.f != null;
    for (const e of ['.rodisco', '.roballo', '.roballo i'])
      Cilindro.q(e)
        .getAnimations()
        .forEach(a => a.cancel());
    Cilindro.q('.rodisco').style.transform = `rotate(${R.ang}deg)`;
    Cilindro.q('.roballo').style.transform = 'none';
    Cilindro.q('.roballo i').style.transform = Cilindro.alta(dentro ? Roulette.R.ferma : Roulette.R.palla);
    Cilindro.box.classList.toggle('vicina', dentro);
  },
  monta(R) {
    const posto = $('#roPosto');
    if (!posto) return;
    if (!Cilindro.box) Cilindro.crea();
    if (Cilindro.box.parentNode !== posto) {
      posto.append(Cilindro.box);
      Cilindro.disegna();
    }
    const k = `${R.id}.${R.q}.${R.s}`;
    if (Cilindro.k === k) return;
    Cilindro.k = k;
    const { poi } = Cilindro;
    if (R.s === 'gira') {
      if (!calm) return Cilindro.lancia(R);
      return poi(R, 600, () => roEsce(R));
    }
    Cilindro.metti(R);
    if (R.s === 'via') poi(R, 12000, () => roLancia(R)); // nessuno la lancia: parte da sola
    if (R.s === 'esce') poi(R, R.alc ? 2600 : 4200, () => roDopo(R));
    if (R.s === 'esito') poi(R, 9000, () => roAvanti(R));
  },
};
