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
  // quanto vale la lancetta in n con il bersaglio in t: sul confine tra due spicchi vale il più alto
  const punti = (n, t, w) => {
    const d = Math.abs(n - t) * 2;
    return d <= w ? 4 : d <= 3 * w ? 3 : d <= 5 * w ? 2 : 0;
  };
  const gira = n => `rotate(${(n / 10 - 90).toFixed(2)} ${X} ${Y})`;
  const bersaglio = (t, w) =>
    [2, 3, 4, 3, 2]
      .map((v, k) => {
        const c = t + (k - 2) * w,
          [x, y] = punto(c, 405).split(' ');
        return (
          spicchio(c - w / 2, c + w / 2, 452, `qv${v}`) +
          (c < 25 || c > FINE - 25 ? '' : `<text x="${x}" y="${y}" transform="rotate(${c / 10 - 90} ${x} ${y})">${v}</text>`)
        );
      })
      .join('');
  // n la lancetta; t e w il bersaglio, solo a chi lo può vedere; nuovo: appare adesso, con l'animazione
  const svg = ({ n, t, w, nuovo }) => {
    const tacche = Array.from({ length: 61 }, (_, i) => {
      const lunga = i % 10 === 0;
      return `<path class="qt ${lunga ? 'lunga' : ''}" d="M${punto(i * 30, 452)}L${punto(i * 30, lunga ? 418 : 434)}"/>`;
    }).join('');
    return `<svg class="quadrante" viewBox="0 0 1000 560" aria-hidden="true"><defs><linearGradient id="qbordo"><stop offset="0" stop-color="#3aa0ff"/><stop offset=".5" stop-color="#8f7bff"/><stop offset="1" stop-color="#ff7a45"/></linearGradient></defs><path class="qfondo" d="M${punto(0, 452)}A452 452 0 0 1 ${punto(FINE, 452)}Z"/>${t == null ? tacche : `<g class="qbers ${nuovo ? 'nuovo' : ''}">${bersaglio(t, w)}</g>`}<path class="qbordo" d="M${punto(0, 470)}A470 470 0 0 1 ${punto(FINE, 470)}"/><g class="qago" transform="${gira(n)}"><path d="M494 500L497.500 62Q500 52 502.500 62L506 500Z"/></g><circle class="qperno" cx="${X}" cy="${Y}" r="46"/><circle class="qperno2" cx="${X}" cy="${Y}" r="17"/></svg>`;
  };
  // sposta la lancetta di un quadrante già disegnato
  const muovi = (e, n) => e?.querySelector('.qago')?.setAttribute('transform', gira(n));
  // la posizione di un punto dello schermo sul quadrante e, sotto il perno, il lato più vicino
  const dove = (e, x, y) => {
    const r = e.querySelector('.quadrante').getBoundingClientRect(),
      s = r.width / 1000,
      dx = x - r.left - X * s,
      dy = Math.max(0, r.top + Y * s - y);
    return Math.hypot(dx, dy) < 24 ? null : Math.round((Math.atan2(dy, -dx) / Math.PI) * 1800);
  };
  const lim = n => Math.max(0, Math.min(FINE, Math.round(n)));
  return { FINE, LARGHI, punti, svg, muovi, dove, lim };
})();
/* Trascinare la lancetta: conta di quanto gira il dito, da qualunque punto si parta, così non salta. Un tocco secco la porta lì.
   o: { e: dove si tocca, ora: () => posizione, puo: () => si può adesso, muove: (n, fine) => fatto } */
const trascinaLancetta = o => {
  let id = null,
    ult = null,
    n = 0,
    mosso = 0,
    da = 0;
  const e = o.e,
    fine = ev => {
      if (ev.pointerId !== id) return;
      id = null;
      if (!o.puo()) return;
      const p = Quadrante.dove(e, ev.clientX, ev.clientY);
      if (ev.type === 'pointerup' && mosso < 8 && Date.now() - da < 350 && p != null) n = p;
      else if (mosso < 8) return;
      o.muove(Quadrante.lim(n), true);
    };
  e.addEventListener('pointerdown', ev => {
    if (id != null || ev.button || !o.puo()) return;
    ev.preventDefault();
    id = ev.pointerId;
    e.setPointerCapture?.(id);
    ult = [ev.clientX, ev.clientY];
    n = o.ora();
    mosso = 0;
    da = Date.now();
  });
  e.addEventListener('pointermove', ev => {
    if (ev.pointerId !== id) return;
    // un altro l'ha presa mentre si trascinava
    if (!o.puo()) return void (id = null);
    const a = Quadrante.dove(e, ...ult),
      b = Quadrante.dove(e, ev.clientX, ev.clientY);
    mosso += Math.hypot(ev.clientX - ult[0], ev.clientY - ult[1]);
    ult = [ev.clientX, ev.clientY];
    if (a == null || b == null) return;
    n = Math.max(0, Math.min(Quadrante.FINE, n + b - a));
    if (mosso >= 8) o.muove(Quadrante.lim(n), false);
  });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, fine);
};
