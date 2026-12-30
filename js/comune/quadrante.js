// Il quadrante di Sintonia, uguale sulla TV e sul telefono: mezzo cerchio, la lancetta e, quando si può vedere, il bersaglio.
// Le posizioni sono decimi di grado, da 0 (tutto a sinistra) a 1800 (tutto a destra). Il bersaglio sono cinque spicchi larghi uguali: 2 3 4 3 2.
const Quadrante = (() => {
  const FINE = 1800,
    X = 500,
    Y = 500,
    LARGHI = { stretto: 60, normale: 80, largo: 110 };
  const punto = (p, r) => {
    const a = (p / 1800) * Math.PI;
    return [X - r * Math.cos(a), Y - r * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
  };
  const spicchio = (da, a, r, classe) => {
    [da, a] = [Math.max(0, da), Math.min(FINE, a)];
    return a <= da ? '' : `<path class="${classe}" d="M${X} ${Y}L${punto(da, r)}A${r} ${r} 0 0 1 ${punto(a, r)}Z"/>`;
  };
  // la lancetta è larga: se la punta tocca due spicchi vale il più alto, perché è quello che si vede
  const FILO = 5;
  // quanto vale la lancetta in n con il bersaglio in t
  const punti = (n, t, w) => {
    const d = (Math.abs(n - t) - FILO) * 2;
    return d <= w ? 4 : d <= 3 * w ? 3 : d <= 5 * w ? 2 : 0;
  };
  // quale dei cinque spicchi, da sinistra: -1 fuori
  const quale = (n, t, w) => {
    const v = punti(n, t, w);
    return v ? 2 + (4 - v) * (n < t ? -1 : 1) : -1;
  };
  const STELLA = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 6 : 14;
    return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  }).join('L');
  // ins: si gioca tutti insieme, il centro vale 3 punti e (la stella) una coppia in più. preso: lo spicchio della lancetta, gli altri si spengono
  const bersaglio = (t, w, ins, preso) =>
    [2, 3, 4, 3, 2]
      .map((v, k) => {
        const c = t + (k - 2) * w,
          stella = ins && v === 4,
          [x, y] = punto(c, stella ? 388 : 405).split(' '),
          gira = `rotate(${c / 10 - 90} `;
        return `<g class="qs${preso == null ? '' : preso === k ? ' preso' : ' qspento'}">${spicchio(c - w / 2, c + w / 2, 452, `qv${v}`)}${
          c < 25 || c > FINE - 25
            ? ''
            : `<text class="qn${v}" x="${x}" y="${y}" transform="${gira}${x} ${y})">${stella ? 3 : v}</text>${
                stella ? `<path class="qstella" transform="translate(${punto(c, 430)}) ${gira}0 0)" d="M${STELLA}Z"/>` : ''
              }`
        }</g>`;
      })
      .join('');
  const gira = n => `rotate(${(n / 10 - 90).toFixed(2)}deg)`;
  // n la lancetta; t e w il bersaglio, solo a chi lo può vedere; nuovo: appare adesso, con l'animazione; ins: vedi sopra;
  // vale: i punti presi, scritti sul perno. La lancetta è un elemento a parte: si gira senza ridisegnare il quadrante, anche sulle TV lente
  const svg = ({ n, t, w, nuovo, ins, vale }) => {
    const tacche = Array.from({ length: 61 }, (_, i) => {
      const lunga = i % 10 === 0;
      return `<path class="qt ${lunga ? 'lunga' : ''}" d="M${punto(i * 30, 452)}L${punto(i * 30, lunga ? 418 : 434)}"/>`;
    }).join('');
    return `<div class="quad ${nuovo ? 'nuovo' : ''}"><svg class="quadrante" viewBox="0 0 1000 560" aria-hidden="true"><defs><linearGradient id="qbordo"><stop offset="0" stop-color="#3aa0ff"/><stop offset=".5" stop-color="#8f7bff"/><stop offset="1" stop-color="#ff7a45"/></linearGradient></defs><path class="qfondo" d="M${punto(0, 452)}A452 452 0 0 1 ${punto(FINE, 452)}Z"/>${t == null ? tacche : `<g class="qbers">${bersaglio(t, w, ins, vale == null ? null : quale(n, t, w))}</g>`}<path class="qbordo" d="M${punto(0, 470)}A470 470 0 0 1 ${punto(FINE, 470)}"/></svg><div class="qago" style="transform:${gira(n)}"><svg viewBox="450 50 100 500" aria-hidden="true"><path d="M494.500 500L496.300 64Q500 54 503.700 64L505.500 500Z"/><circle class="qperno" cx="${X}" cy="${Y}" r="46"/><circle class="qperno2" cx="${X}" cy="${Y}" r="17"/></svg></div>${
      vale == null
        ? ''
        : `<svg class="qvale" viewBox="0 0 1000 560" aria-hidden="true"><circle class="qperno" cx="${X}" cy="${Y}" r="50"/><text x="${X}" y="${Y}">${vale}</text></svg>`
    }</div>`;
  };
  // sposta la lancetta di un quadrante già disegnato
  const muovi = (e, n) => {
    const a = e && e.querySelector('.qago');
    if (a) a.style.transform = gira(n);
  };
  // un punto dello schermo sul quadrante: { a: la posizione, null vicino al perno o sotto; r: quanto è largo mezzo quadrante }
  const dove = (e, x, y) => {
    const r = e.querySelector('.quadrante').getBoundingClientRect(),
      s = r.width / 1000,
      dx = x - r.left - X * s,
      dy = r.top + Y * s - y;
    return {
      r: 470 * s,
      sotto: dy < 0,
      a: Math.hypot(dx, dy) < 100 * s ? null : dy < 0 ? (dx < 0 ? 0 : FINE) : (Math.atan2(dy, -dx) / Math.PI) * FINE,
    };
  };
  const lim = n => Math.max(0, Math.min(FINE, Math.round(n)));
  /* Una lancetta che insegue i movimenti che arrivano dalla rete. Arrivano a scatti e mai regolari: qui parte e si ferma dolcemente,
     e il ritardo si adatta a ogni quanto arrivano (pochissimo con il filo diretto, un decimo di secondo con i messaggi). */
  const insegui = scrivi => {
    const f = { x: 900, meta: 900, ogni: 90 };
    let v = 0,
      ult = 0,
      gira = 0,
      prima = 0;
    const passo = t => {
      const dt = Math.min(0.1, Math.max(0.001, (t - prima) / 1000)),
        T = Math.min(0.15, Math.max(0.045, (f.ogni * 1.1) / 1000)),
        k = (2 / T) * dt,
        e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k),
        manca = f.x - f.meta,
        c = (v + (2 / T) * manca) * dt;
      prima = t;
      v = (v - (2 / T) * c) * e;
      const x = f.meta + (manca + c) * e;
      // arrivata, o l'ha appena passata: si ferma esattamente lì
      gira = 0;
      if (Math.abs(x - f.meta) < 0.6 || x > f.meta !== manca > 0) {
        f.x = f.meta;
        v = 0;
      } else {
        f.x = x;
        gira = requestAnimationFrame(passo);
      }
      scrivi(f.x);
    };
    // subito lì
    f.metti = n => {
      cancelAnimationFrame(gira);
      gira = v = 0;
      f.x = f.meta = n;
      scrivi(n);
    };
    f.va = n => {
      const ora = performance.now();
      if (n === f.meta && !gira) return scrivi((f.x = n));
      if (ora - ult < 400) f.ogni += (ora - ult - f.ogni) * 0.25;
      ult = ora;
      f.meta = n;
      if (gira) return;
      prima = ora;
      gira = requestAnimationFrame(passo);
    };
    return f;
  };
  return { FINE, FILO, LARGHI, punti, quale, svg, muovi, dove, lim, insegui };
})();
/* Trascinare la lancetta. Sta sotto il dito: presa vicino resta dov'è presa, toccata altrove lo raggiunge in un attimo.
   Dal perno in giù, dove l'angolo non vuol dire niente, conta di quanto ci si sposta a destra o a sinistra. Un tocco secco la porta lì.
   Il dito si segue sulla finestra, perché intanto la pagina può ridisegnare il quadrante; si scrive una volta per fotogramma.
   o: { e: dove si tocca, qui: () => il quadrante di adesso, ora: () => posizione, puo: () => si può adesso, muove: (n, fine) => fatto, via: () => finito senza lasciarla } */
const trascinaLancetta = o => {
  const VICINO = 160,
    qui = o.qui || (() => o.e);
  let id = null,
    x = 0,
    y = 0, // dov'è il dito
    da = null, // { x, y, t, n, riga }
    a = 0, // l'ultimo angolo buono
    tieni = 0, // quanto era lontana la lancetta dal dito che l'ha presa
    salto = 0, // quello che manca per raggiungerlo, finisce in un attimo
    mosso = false,
    n = 0,
    gira = 0,
    prima = 0;
  const calcola = dt => {
    const d = Quadrante.dove(qui(), x, y);
    let v;
    if (da.riga) v = da.n + ((x - da.x) / (d.r * 2)) * Quadrante.FINE;
    else {
      if (d.a != null) {
        // girando sotto al perno resta dalla parte dov'era
        const b = d.sotto ? (a < 900 ? 0 : Quadrante.FINE) : d.a;
        if (Math.abs(b - a) > 150) salto += a - b;
        a = b;
      }
      salto *= Math.exp(-dt / 55);
      if (Math.abs(salto) < 1) salto = 0;
      // oltre la fine non si accumula: tornando indietro riparte subito
      if (!salto) tieni = Math.max(-a, Math.min(Quadrante.FINE - a, tieni));
      v = a + tieni + salto;
    }
    return Quadrante.lim(v);
  };
  const passo = t => {
    gira = 0;
    if (id == null) return;
    // un altro l'ha presa mentre si trascinava, o il tempo è finito
    if (!o.puo()) return basta(false);
    const v = calcola(Math.min(60, t - prima));
    prima = t;
    if (v !== n) o.muove((n = v), false);
    if (salto) gira = requestAnimationFrame(passo);
  };
  const chiedi = () => {
    if (gira) return;
    prima = performance.now() - 16;
    gira = requestAnimationFrame(passo);
  };
  const su = ev => {
    if (ev.pointerId !== id) return;
    x = ev.clientX;
    y = ev.clientY;
    if (!mosso) {
      if (Math.hypot(x - da.x, y - da.y) < 5) return;
      mosso = true;
    }
    chiedi();
  };
  const fine = ev => {
    if (ev.pointerId !== id) return;
    if (!o.puo()) return basta(false);
    if (mosso) {
      // lasciando il dito il sistema manda a volte un punto un po' spostato: vale l'ultimo dove si è vista
      calcola(16);
      salto = 0;
      n = calcola(16);
    } else {
      const d = Quadrante.dove(qui(), ev.clientX, ev.clientY);
      if (ev.type !== 'pointerup' || Date.now() - da.t > 500 || d.a == null || d.sotto) return basta(false);
      n = Quadrante.lim(d.a);
    }
    basta(true);
  };
  const basta = buono => {
    id = null;
    cancelAnimationFrame(gira);
    gira = 0;
    removeEventListener('pointermove', su, true);
    removeEventListener('pointerup', fine, true);
    removeEventListener('pointercancel', fine, true);
    if (buono) o.muove(n, true);
    else o.via?.();
  };
  // su iPhone, partendo dal bordo, il dito farebbe tornare alla pagina di prima
  o.e.addEventListener('touchstart', ev => o.puo() && ev.cancelable && ev.preventDefault(), { passive: false });
  o.e.addEventListener('pointerdown', ev => {
    if (id != null || ev.button || !o.puo()) return;
    ev.preventDefault();
    id = ev.pointerId;
    try {
      o.e.setPointerCapture(id);
    } catch {}
    x = ev.clientX;
    y = ev.clientY;
    n = o.ora();
    const d = Quadrante.dove(qui(), x, y);
    da = { x, y, t: Date.now(), n, riga: d.a == null || d.sotto };
    mosso = false;
    salto = tieni = 0;
    if (!da.riga) {
      a = d.a;
      if (Math.abs(n - a) < VICINO) tieni = n - a;
      else salto = n - a;
    }
    addEventListener('pointermove', su, true);
    addEventListener('pointerup', fine, true);
    addEventListener('pointercancel', fine, true);
  });
};
