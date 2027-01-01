// Il Sic Bo: il vassoio dove cadono i tre dadi (js/tv/scena.js, js/tv/dadi.js) e, sotto, i dadi letti uno per uno.
// Il risultato è già deciso: il lancio lo fa vedere. I dadi si fermano uno dopo l'altro, l'ultimo più tardi.
// Vassoio.box resta sempre lo stesso anche se la pagina si ridisegna. Qui stanno anche i tempi: chi va avanti da solo e quando.
const SB_DUR = [1500, 2200, 3100]; // quando si ferma ogni dado, in millesimi
const Vassoio = {
  box: null,
  k: null, // il momento che si sta mostrando
  L: null, // il lancio, dado per dado
  t0: 0,
  LATO: 1.4, // quanto è grande un dado rispetto al vassoio
  poi(R, ms, fa) {
    const k = Vassoio.k;
    traPoco(R, calm ? Math.min(ms, 900) : ms, () => Vassoio.k === k, fa);
  },
  // un solido fatto girando un profilo [raggio, altezza, colore del tratto che arriva qui] attorno all'asse in piedi
  tornito(P, giri = 96) {
    const f = Forma.nuova();
    for (let i = 1; i < P.length; i++) {
      const [r0, y0] = P[i - 1],
        [r1, y1, col] = P[i],
        l = Math.hypot(r1 - r0, y1 - y0),
        nr = -(y1 - y0) / l,
        ny = (r1 - r0) / l,
        da = f.p.length / 3;
      for (let g = 0; g <= giri; g++) {
        const a = (g / giri) * 2 * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a);
        for (const [r, y] of [
          [r0, y0],
          [r1, y1],
        ]) {
          f.p.push(r * c, y, r * s);
          f.n.push(nr * c, ny, nr * s);
          f.u.push(0, 0);
          f.c.push(...lineare(col), 0);
        }
      }
      for (let g = 0; g < giri; g++) {
        const a = da + g * 2;
        f.i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
    return f;
  },
  // panno rosso con un cerchio giallo, sponda viola, bordo giallo
  profilo: [
    [0, 0],
    [2.5, 0, '#ff4b3e'],
    [2.72, 0, '#ffc51f'],
    [3.05, 0, '#ff4b3e'],
    [3.12, 0.05, '#c92a2a'],
    [3.3, 0.55, '#5a3fb8'],
    [3.42, 0.72, '#7a5ae0'],
    [3.52, 0.79, '#ffc51f'],
    [3.72, 0.79, '#ffc51f'],
    [3.82, 0.7, '#ffc51f'],
    [3.88, 0.5, '#7a5ae0'],
    [3.9, 0.1, '#7a5ae0'],
    [3.8, -0.25, '#5a3fb8'],
    [0, -0.25, '#5a3fb8'],
  ],
  crea() {
    const b = (Vassoio.box = document.createElement('div'));
    b.className = 'sbvassoio';
    b.innerHTML = '<div class="sbpiatto"></div><p class="sbletti" aria-hidden="true"></p>';
    new ResizeObserver(() => Vassoio.fai()).observe(b);
  },
  scena() {
    const p = Vassoio.box.firstChild;
    if (Vassoio.s && !Vassoio.s.fine()) return;
    if (Vassoio.s === null) return; // questo computer non disegna in 3D
    const t = document.createElement('canvas');
    Vassoio.s = Scena(t);
    p.classList.toggle('piano', !Vassoio.s);
    p.replaceChildren(...(Vassoio.s ? [t] : []));
    if (Vassoio.s)
      Vassoio.f = {
        dado: Vassoio.s.forma(Dado.forma()),
        vassoio: Vassoio.s.forma(Vassoio.tornito(Vassoio.profilo)),
        piano: Vassoio.s.forma(Forma.piano(30)),
      };
  },
  // i tre dadi cadono in punti lontani tra loro. Il primo a fermarsi va più lontano e gli altri gli restano dietro: non si toccano mai
  prepara(d) {
    const giro = Math.random() * 2 * Math.PI,
      Q = [0, 1, 2]
        .map(i => giro + (i * 2 * Math.PI) / 3)
        .map(a => [Math.cos(a) * 1.32, Math.sin(a) * 1.32])
        .sort((a, b) => b[0] - b[1] - a[0] + a[1]);
    Vassoio.L = d.map((v, i) => {
      const q = Q[i],
        [x] = Dado.lancio([v], [q], { da: [q[0] - 5.5, q[1] + 5.5], dur: 1 });
      return Object.assign(x, { ritardo: i * 110, dur: SB_DUR[i] - i * 110, alto: 2.3 + i * 0.25 });
    });
  },
  fai() {
    if (!Vassoio.s || !Vassoio.box?.isConnected || !Vassoio.s.misura()) return;
    const ms = performance.now() - Vassoio.t0,
      { s, f, LATO, L } = Vassoio,
      largo = s.gl.canvas.width / s.gl.canvas.height,
      d = 24 * Math.max(1, 1.12 / largo);
    s.disegna({
      cose: [
        ...(L || []).map(x => ({ f: f.dado, m: Dado.dove(x, ms, LATO), c: DADO_TINTA, t: 1 })),
        { f: f.vassoio, m: Mat.da(FERMO3, [0, 0, 0]) },
        { f: f.piano, m: Mat.da(FERMO3, [0, -0.25, 0]), t: 2 },
      ],
      occhio: [0, d * 0.86, d * 0.51],
      mira: [0, 0, 0.1],
      buio: 0.4,
    });
  },
  // quanti dadi si leggono già: il resto resta coperto
  leggi(R, n) {
    const p = Vassoio.box.lastChild,
      h = [0, 1, 2]
        .map(i => (n > i ? Bugia.dado(R.d[i]) : '<i></i>'))
        .concat(n > 2 ? `<b>${SicBo.tot(R.d)}</b>` : '<b class="sbforse">?</b>')
        .join('');
    if (Vassoio.scritto === h) return;
    p.innerHTML = Vassoio.scritto = h;
    // senza 3D i dadi cadono nel vassoio uno per volta
    if (Vassoio.s === null) {
      const v = Vassoio.box.firstChild;
      while (v.children.length > n) v.lastChild.remove();
      for (let i = v.children.length; i < n; i++) v.insertAdjacentHTML('beforeend', `<span>${Bugia.dado(R.d[i])}</span>`);
    }
  },
  lancia(R) {
    Vassoio.prepara(R.d);
    Vassoio.t0 = performance.now();
    Dado.suono(Vassoio.L);
    const k = Vassoio.k;
    let prima = 0;
    const passo = () => {
      if (Vassoio.k !== k || S.view !== 'game') return;
      const ora = performance.now(),
        ms = ora - Vassoio.t0;
      if (prima) Vassoio.s?.ritmo((ora - prima) / 1000);
      prima = ora;
      Vassoio.fai();
      Vassoio.leggi(R, SB_DUR.filter(x => ms > x).length);
      if (ms < SB_DUR[2] + 80) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    Vassoio.poi(R, SB_DUR[2] + 500, () => sbConta(R));
  },
  monta(R) {
    const posto = $('#sbPosto');
    if (!posto) return;
    if (!Vassoio.box) Vassoio.crea();
    if (Vassoio.box.parentNode !== posto) posto.append(Vassoio.box);
    Vassoio.scena();
    const k = `${R.id}.${R.q}.${R.s}`;
    if (Vassoio.k === k) return Vassoio.fai();
    const { poi } = Vassoio;
    Vassoio.k = k;
    if (R.s === 'lancia' && !calm) return Vassoio.lancia(R);
    // fermi: il lancio appena fatto, o quello di prima. All'inizio il vassoio è vuoto
    if (R.s === 'lancia' || !R.d) Vassoio.L = null;
    else if (!Vassoio.L || Vassoio.di !== `${R.id}${R.d}`) Vassoio.prepara(R.d);
    if (R.d) Vassoio.di = `${R.id}${R.d}`;
    Vassoio.t0 = -1e6;
    Vassoio.fai();
    Vassoio.leggi(R, sbFerma(R) ? 3 : 0);
    if (R.s === 'via') poi(R, 12000, () => sbLancia(R)); // nessuno li lancia: partono da soli
    if (R.s === 'lancia') poi(R, 600, () => sbConta(R));
    if (R.s === 'conta') poi(R, 5000, () => sbEsito(R));
    if (R.s === 'esito') poi(R, 10000, () => sbAvanti(R));
  },
};
