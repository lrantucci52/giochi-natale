// Il cavallo e il fantino della corsa: una pelle sola su uno scheletro, che piega senza spezzarsi. La pista è in js/giochi/cavalli-pista.js, il 3D di base in js/tv/scena.js.
// Il cavallo guarda verso x, sta fermo in piedi con gli zoccoli a terra; un’unità è circa un metro e trenta. Ogni osso gira solo nel piano della corsa.
/* LE OSSA. [x, y] è la giuntura a riposo */
const CO = { tronco: 0, bacino: 1, collo: 2, gola: 3, testa: 4, coda: 5, codina: 6, davanti: [7, 10], dietro: [13, 17], busto: 21, capo: 22, braccia: [23, 25], coscia: 27, stivale: 28 }, // prettier-ignore
  CAV_OSSA = 29,
  CG = {
    lombi: [-0.24, 1.06],
    collo: [0.42, 1.04],
    gola: [0.66, 1.33],
    nuca: [0.84, 1.54],
    coda: [-0.66, 1.12],
    codina: [-0.79, 0.86],
    gomito: [0.335, 0.7],
    ginocchio: [0.36, 0.375],
    nodello: [0.355, 0.135], // la caviglia davanti
    anca: [-0.46, 1],
    grassella: [-0.33, 0.73], // il ginocchio dietro
    garretto: [-0.55, 0.43],
    pastoia: [-0.525, 0.135], // la caviglia dietro
    sella: [-0.13, 1.5], // il sedere del fantino, che sta sollevato
    collotto: [0.23, 1.64],
    spalla: [0.18, 1.6],
    gomitino: [0.23, 1.4],
    mano: [0.42, 1.36],
    ginocchietto: [0.14, 1.35],
    staffa: [-0.03, 1.08],
  };
const CAV_LATO = 0.125; // quanto le zampe stanno lontane dal centro
/* LA PELLE. I colori: 1 il manto; -1 la casacca, -2 criniera, coda e zampe, -3 le balzane e la stella, -4 le maniche e il berretto */
// quanto è fitta: 1 da vicino, meno per l’ombra e per le TV; 0 solo i pezzi, per il disegno piatto qui sotto
const cavPezzi = fitto => {
  const [casacca, crini, bianche, maniche] = [-1, -2, -3, -4].map(n => [1, 1, 1, n]),
    manto = [0.01, 0.006, 0.005, 1],
    muso = [0.03, 0.022, 0.02, 0.35],
    nero = [0.012, 0.011, 0.012, 0],
    cuoio = [0.09, 0.035, 0.015, 0],
    calzoni = [0.8, 0.8, 0.78, 0],
    pelle = [0.62, 0.34, 0.22, 0],
    zoccolo = [0.05, 0.04, 0.035, 0],
    L = [],
    meno = (n, minimo) => Math.max(minimo, Math.round(n * fitto)),
    carne = (anelli, ossa, col, o = {}) =>
      L.push(
        !fitto
          ? { anelli, ossa, col }
          : Forma.carne(anelli, ossa, col, {
              ...o,
              giri: meno(o.giri || 12, 4),
              passi: meno(o.passi || anelli.length * 2, Math.min(o.passi || 4, anelli.length - 1)),
            }),
      ),
    palla = ([x, y, z], r, col, osso, k = 8, [sx, sy, sz] = [1, 1, 1]) => {
      if (!fitto) return void L.push({ palla: [x, y, z, r], ossa: [osso], col });
      const f = Forma.palla([0, 0, 0], r, col, meno(k, 4));
      for (let i = 0; i < f.p.length; i += 3) {
        f.p[i] = f.p[i] * sx + x;
        f.p[i + 1] = f.p[i + 1] * sy + y;
        f.p[i + 2] = f.p[i + 2] * sz + z;
      }
      for (let i = 0; i < f.u.length; i++) f.u[i] = osso;
      L.push(f);
    };
  // tronco: groppa, fianchi, costato, petto
  carne(
    [
      [-0.71, 1.02, 0, 0.03, 0.03, 1],
      [-0.675, 1.02, 0, 0.14, 0.11, 1],
      [-0.57, 1.015, 0, 0.215, 0.185, 1],
      [-0.42, 1.01, 0, 0.24, 0.212, 1],
      [-0.24, 0.985, 0, 0.215, 0.2, 0.5],
      [-0.04, 0.95, 0, 0.222, 0.208, 0.05],
      [0.17, 0.94, 0, 0.243, 0.2, 0],
      [0.34, 0.96, 0, 0.268, 0.178, 0],
      [0.48, 0.97, 0, 0.215, 0.155, 0],
      [0.57, 0.955, 0, 0.125, 0.1, 0],
      [0.61, 0.95, 0, 0.02, 0.02, 0],
    ],
    [CO.tronco, CO.bacino],
    manto,
    { giri: 20, passi: 26, uovo: 0.16 },
  );
  // collo, dalla spalla alla nuca
  carne(
    [
      [0.24, 0.98, 0, 0.16, 0.1, 0],
      [0.36, 1.05, 0, 0.225, 0.125, 0.3],
      [0.5, 1.17, 0, 0.18, 0.1, 1],
      [0.63, 1.31, 0, 0.138, 0.078, 1.6],
      [0.745, 1.44, 0, 0.112, 0.066, 2],
      [0.82, 1.525, 0, 0.09, 0.06, 2.5],
      [0.86, 1.565, 0, 0.02, 0.02, 3],
    ],
    [CO.tronco, CO.collo, CO.gola, CO.testa],
    manto,
    { giri: 16, passi: 18, uovo: 0.22 },
  );
  // testa: guance larghe, canna dritta, muso
  carne(
    [
      [0.8, 1.595, 0, 0.02, 0.02],
      [0.83, 1.555, 0, 0.082, 0.062],
      [0.9, 1.478, 0, 0.108, 0.077],
      [0.985, 1.385, 0, 0.084, 0.06],
      [1.065, 1.295, 0, 0.06, 0.045],
      [1.13, 1.222, 0, 0.056, 0.046],
      [1.175, 1.17, 0, 0.046, 0.042],
      [1.195, 1.148, 0, 0.008, 0.008],
    ],
    [CO.testa],
    [manto, manto, manto, manto, manto, muso, muso, muso],
    { giri: 14, passi: 20, uovo: -0.12 },
  );
  // la lista bianca sul muso
  carne(
    [
      [0.93, 1.535, 0, 0.004, 0.008],
      [0.975, 1.475, 0, 0.02, 0.028],
      [1.05, 1.383, 0, 0.024, 0.02],
      [1.12, 1.295, 0, 0.022, 0.022],
      [1.16, 1.24, 0, 0.004, 0.008],
    ],
    [CO.testa],
    bianche,
    { giri: 8, passi: 8 },
  );
  for (const l of [-1, 1]) {
    // orecchie, occhi, narici
    carne(
      [
        [0.815, 1.585, l * 0.036, 0.022, 0.02],
        [0.822, 1.64, l * 0.046, 0.026, 0.018],
        [0.838, 1.7, l * 0.048, 0.015, 0.011],
        [0.852, 1.735, l * 0.045, 0.002, 0.002],
      ],
      [CO.testa],
      manto,
      { giri: 8, passi: 6 },
    );
    palla([0.925, 1.503, l * 0.062], 0.02, nero, CO.testa, 6);
    palla([1.165, 1.2, l * 0.036], 0.012, nero, CO.testa, 5);
  }
  // criniera: ciocche dalla nuca al garrese, più il ciuffo
  for (let i = 0; i < 11; i++) {
    const q = i / 10,
      x = 0.35 + q * 0.43,
      y = 1.265 + q * 0.315 + Math.sin(q * 3) * 0.018,
      s = 0.6 + q * 2.1,
      lungo = 0.1 + Math.sin(q * 9) * 0.02;
    carne(
      [
        [x + 0.05, y + 0.02, 0, 0.004, 0.006, s],
        [x + 0.015, y + 0.028, 0.008, 0.045, 0.02, s],
        [x - lungo * 0.6, y - 0.005, 0.03, 0.038, 0.016, s],
        [x - lungo * 1.3, y - 0.055, 0.042, 0.004, 0.004, s],
      ],
      [CO.tronco, CO.collo, CO.gola, CO.testa],
      crini,
      { giri: 6, passi: 5 },
    );
  }
  carne(
    [
      [0.81, 1.6, 0, 0.01, 0.012],
      [0.87, 1.612, 0, 0.022, 0.025],
      [0.935, 1.545, 0, 0.004, 0.006],
    ],
    [CO.testa],
    crini,
    { giri: 6, passi: 5 },
  );
  // coda
  carne(
    [
      [-0.62, 1.14, 0, 0.03, 0.03, 0],
      [-0.7, 1.12, 0, 0.042, 0.04, 0.6],
      [-0.76, 1.02, 0, 0.058, 0.05, 1],
      [-0.79, 0.86, 0, 0.074, 0.06, 1.5],
      [-0.8, 0.66, 0, 0.07, 0.05, 2],
      [-0.79, 0.48, 0, 0.045, 0.03, 2],
      [-0.775, 0.36, 0, 0.004, 0.004, 2],
    ],
    [CO.bacino, CO.coda, CO.codina],
    crini,
    { giri: 10, passi: 14 },
  );
  for (const [k, l] of [-1, 1].entries()) {
    const z = l * CAV_LATO,
      d = CO.davanti[k],
      p = CO.dietro[k];
    // zampa davanti: spalla, avambraccio, ginocchio, stinco, nodello, pastoia
    carne(
      [
        [0.4, 1.06, l * 0.07, 0.05, 0.03, 0],
        [0.4, 0.95, l * 0.095, 0.135, 0.07, 0],
        [0.365, 0.8, l * 0.112, 0.115, 0.07, 0.5],
        [0.338, 0.68, z, 0.08, 0.058, 1],
        [0.345, 0.55, z, 0.057, 0.047, 1],
        [0.357, 0.44, z, 0.042, 0.038, 1.1],
        [0.362, 0.375, z, 0.046, 0.041, 1.5],
        [0.356, 0.31, z, 0.034, 0.032, 1.95],
        [0.352, 0.22, z, 0.026, 0.025, 2],
        [0.354, 0.135, z, 0.037, 0.032, 2.5],
        [0.385, 0.075, z, 0.029, 0.029, 3],
        [0.398, 0.05, z, 0.02, 0.02, 3],
      ],
      [CO.tronco, d, d + 1, d + 2],
      [manto, manto, manto, manto, manto, crini, crini, crini, crini, bianche, bianche, bianche],
      { giri: 10, passi: 24 },
    );
    // zampa dietro: coscia, gamba, garretto, stinco, nodello, pastoia
    carne(
      [
        [-0.47, 1.14, l * 0.09, 0.06, 0.03, 0],
        [-0.46, 1.03, l * 0.11, 0.18, 0.078, 0.25],
        [-0.425, 0.88, l * 0.122, 0.17, 0.09, 0.8],
        [-0.375, 0.75, z, 0.128, 0.077, 1.4],
        [-0.42, 0.62, z, 0.085, 0.056, 2],
        [-0.49, 0.51, z, 0.054, 0.04, 2],
        [-0.548, 0.43, z, 0.052, 0.037, 2.5],
        [-0.543, 0.35, z, 0.038, 0.033, 3],
        [-0.532, 0.23, z, 0.029, 0.027, 3],
        [-0.526, 0.135, z, 0.039, 0.033, 3.5],
        [-0.495, 0.075, z, 0.03, 0.03, 4],
        [-0.482, 0.05, z, 0.02, 0.02, 4],
      ],
      [CO.bacino, p, p + 1, p + 2, p + 3],
      [manto, manto, manto, manto, manto, manto, crini, crini, crini, bianche, bianche, bianche],
      { giri: 10, passi: 24 },
    );
    for (const [x, osso] of [
      [0.4, d + 2],
      [-0.48, p + 3],
    ])
      carne(
        [
          [x - 0.018, 0.075, z, 0.006, 0.006],
          [x - 0.014, 0.07, z, 0.036, 0.034],
          [x + 0.012, 0.004, z, 0.052, 0.046],
          [x + 0.013, 0, z, 0.004, 0.004],
        ],
        [osso],
        zoccolo,
        { giri: 10, passi: 6 },
      );
    /* il fantino: coscia, stivale, braccio, mano */
    carne(
      [
        [-0.17, 1.5, l * 0.06, 0.05, 0.04],
        [-0.12, 1.5, l * 0.085, 0.092, 0.07],
        [0.02, 1.42, l * 0.15, 0.074, 0.06],
        [0.12, 1.36, l * 0.185, 0.056, 0.05],
        [0.17, 1.335, l * 0.19, 0.02, 0.02],
      ],
      [CO.coscia],
      calzoni,
      { giri: 10, passi: 9 },
    );
    carne(
      [
        [0.16, 1.375, l * 0.19, 0.02, 0.02],
        [0.13, 1.345, l * 0.19, 0.055, 0.048],
        [0.05, 1.215, l * 0.208, 0.05, 0.042],
        [-0.015, 1.11, l * 0.222, 0.035, 0.032],
        [-0.02, 1.075, l * 0.225, 0.032, 0.03],
        [0.03, 1.05, l * 0.225, 0.027, 0.028],
        [0.1, 1.045, l * 0.225, 0.02, 0.022],
        [0.12, 1.046, l * 0.225, 0.004, 0.004],
      ],
      [CO.stivale],
      [cuoio, cuoio, nero, nero, nero, nero, nero, nero],
      { giri: 10, passi: 14 },
    );
    // staffile
    carne(
      [
        [0.02, 1.2, l * 0.205, 0.008, 0.004],
        [-0.005, 1.07, l * 0.252, 0.008, 0.004],
        [0.02, 1.02, l * 0.25, 0.012, 0.02],
      ],
      [CO.tronco],
      cuoio,
      { giri: 6, passi: 4 },
    );
    const b = CO.braccia[k];
    carne(
      [
        [0.13, 1.63, l * 0.09, 0.03, 0.03, 0],
        [0.18, 1.6, l * 0.128, 0.06, 0.055, 0.1],
        [0.205, 1.5, l * 0.15, 0.047, 0.044, 0.2],
        [0.23, 1.41, l * 0.155, 0.04, 0.038, 0.5],
        [0.31, 1.38, l * 0.12, 0.035, 0.032, 1],
        [0.385, 1.365, l * 0.08, 0.026, 0.026, 1],
        [0.4, 1.362, l * 0.072, 0.024, 0.024, 1],
        [0.44, 1.355, l * 0.06, 0.028, 0.024, 1],
        [0.46, 1.352, l * 0.056, 0.004, 0.004, 1],
      ],
      [b, b + 1],
      [maniche, maniche, maniche, maniche, maniche, maniche, pelle, pelle, pelle],
      { giri: 9, passi: 18 },
    );
    // le redini, dalla bocca alla mano
    carne(
      [
        [1.1, 1.2, l * 0.05, 0.006, 0.004, 0],
        [0.89, 1.225, l * 0.075, 0.006, 0.004, 0.33],
        [0.66, 1.29, l * 0.085, 0.006, 0.004, 0.67],
        [0.44, 1.35, l * 0.06, 0.006, 0.004, 1],
      ],
      [CO.testa, b + 1],
      cuoio,
      { giri: 4, passi: 6 },
    );
    // le briglie sulla guancia
    carne(
      [
        [0.835, 1.6, l * 0.05, 0.007, 0.006],
        [0.93, 1.44, l * 0.078, 0.007, 0.006],
        [1.09, 1.215, l * 0.05, 0.007, 0.006],
      ],
      [CO.testa],
      cuoio,
      { giri: 5, passi: 6 },
    );
  }
  // capezzina e sottopancia
  carne(
    [
      [1.045, 1.317, 0, 0.066, 0.052],
      [1.062, 1.298, 0, 0.064, 0.051],
    ],
    [CO.testa],
    cuoio,
    { giri: 14, passi: 2, uovo: -0.12 },
  );
  carne(
    [
      [0.1, 0.945, 0, 0.243, 0.212],
      [0.15, 0.942, 0, 0.247, 0.21],
    ],
    [CO.tronco],
    calzoni,
    { giri: 20, passi: 2, uovo: 0.16 },
  );
  // la gualdrappa bianca sotto la sella, e la sella
  carne(
    [
      [-0.2, 0.978, 0, 0.226, 0.214],
      [-0.02, 0.95, 0, 0.232, 0.218],
      [0.17, 0.942, 0, 0.253, 0.213],
      [0.25, 0.95, 0, 0.262, 0.205],
    ],
    [CO.tronco],
    casacca,
    { giri: 18, passi: 8, uovo: 0.16, arco: [-2.15, 2.15] },
  );
  carne(
    [
      [-0.16, 1.19, 0, 0.01, 0.02],
      [-0.12, 1.185, 0, 0.035, 0.09],
      [0.02, 1.17, 0, 0.03, 0.1],
      [0.16, 1.19, 0, 0.035, 0.06],
      [0.2, 1.21, 0, 0.004, 0.01],
    ],
    [CO.tronco],
    cuoio,
    { giri: 12, passi: 8 },
  );
  // busto: calzoni dietro, casacca gonfia d’aria
  carne(
    [
      [-0.235, 1.47, 0, 0.01, 0.02],
      [-0.2, 1.485, 0, 0.082, 0.1],
      [-0.12, 1.52, 0, 0.1, 0.122],
      [-0.03, 1.555, 0, 0.088, 0.112],
      [0, 1.565, 0, 0.02, 0.03],
    ],
    [CO.busto],
    calzoni,
    { giri: 14, passi: 10 },
  );
  carne(
    [
      [-0.115, 1.525, 0, 0.09, 0.11],
      [-0.08, 1.545, 0, 0.112, 0.125],
      [0.02, 1.585, 0, 0.108, 0.13],
      [0.13, 1.615, 0, 0.1, 0.14],
      [0.21, 1.632, 0, 0.076, 0.118],
      [0.255, 1.645, 0, 0.01, 0.02],
    ],
    [CO.busto],
    casacca,
    { giri: 14, passi: 14 },
  );
  // testa: collo, viso, occhiali, berretto con la visiera
  carne(
    [
      [0.21, 1.63, 0, 0.045, 0.045],
      [0.28, 1.69, 0, 0.042, 0.042],
    ],
    [CO.capo],
    pelle,
    { giri: 9, passi: 2 },
  );
  palla([0.325, 1.735, 0], 0.075, pelle, CO.capo, 10, [1, 1.08, 0.86]);
  carne(
    [
      [0.352, 1.752, 0, 0.026, 0.066],
      [0.385, 1.752, 0, 0.024, 0.056],
      [0.402, 1.752, 0, 0.004, 0.01],
    ],
    [CO.capo],
    nero,
    { giri: 12, passi: 5 },
  );
  palla([0.31, 1.772, 0], 0.092, maniche, CO.capo, 12, [1.06, 0.9, 0.95]);
  carne(
    [
      [0.34, 1.785, 0, 0.014, 0.07],
      [0.42, 1.778, 0, 0.01, 0.055],
      [0.455, 1.772, 0, 0.002, 0.01],
    ],
    [CO.capo],
    maniche,
    { giri: 10, passi: 5 },
  );
  // il frustino, nella mano verso chi guarda
  carne(
    [
      [0.46, 1.38, 0.06, 0.01, 0.01],
      [0.3, 1.33, 0.1, 0.008, 0.008],
      [0.06, 1.27, 0.16, 0.005, 0.005],
    ],
    [CO.braccia[1] + 1],
    nero,
    { giri: 5, passi: 3 },
  );
  return L;
};
const cavPelle = (fitto = 1) => Forma.insieme(...cavPezzi(fitto));
// il numero sulla gualdrappa, dal lato di chi guarda: un pezzo di foglio appoggiato sul fianco
const cavNumeroForma = () =>
  Forma.carne(
    [
      [-0.155, 0.972, 0, 0.231, 0.221],
      [-0.02, 0.95, 0, 0.236, 0.222],
      [0.095, 0.945, 0, 0.247, 0.219],
    ],
    [0],
    [1, 1, 1, 1],
    { giri: 8, passi: 6, uovo: 0.16, arco: [1.12, 2.1], foglio: true },
  );
/* IL MOVIMENTO */
// mette l’osso k: la sua giuntura a riposo [jx, jy] va in [x, y] e tutto quello che le sta attorno gira di g
const cavOsso = (o, k, [jx, jy], x, y, g) => {
  const c = Math.cos(g),
    s = Math.sin(g),
    e = k * 16;
  o.fill(0, e, e + 16);
  o[e] = o[e + 5] = c;
  o[e + 1] = s;
  o[e + 4] = -s;
  o[e + 10] = o[e + 15] = 1;
  o[e + 12] = x - c * jx + s * jy;
  o[e + 13] = y - s * jx - c * jy;
};
// dove finisce un punto a riposo mosso dall’osso k
const cavVa = (o, k, [x, y]) => {
  const e = k * 16;
  return [o[e] * x + o[e + 4] * y + o[e + 12], o[e + 1] * x + o[e + 5] * y + o[e + 13]];
};
const cavLungo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  cavAngolo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
// due ossa in fila che portano la punta dove si vuole: verso 1 la giuntura sporge in avanti, -1 indietro
const cavPiega = (o, k, [A, B, C], da, meta, verso) => {
  const a = cavLungo(A, B),
    b = cavLungo(B, C),
    d = Math.max(Math.abs(a - b) + 0.02, Math.min((a + b) * 0.997, cavLungo(da, meta))),
    w = cavAngolo(da, meta),
    g = w + verso * Math.acos((a * a + d * d - b * b) / (2 * a * d)),
    q = [da[0] + Math.cos(g) * a, da[1] + Math.sin(g) * a],
    punta = [da[0] + Math.cos(w) * d, da[1] + Math.sin(w) * d];
  cavOsso(o, k, A, ...da, g - cavAngolo(A, B));
  cavOsso(o, k + 1, B, ...q, cavAngolo(q, punta) - cavAngolo(B, C));
  return punta;
};
/* Il galoppo da corsa: dietro, dietro, davanti, davanti, poi un attimo tutto per aria con le zampe raccolte.
   Per ogni zampa, quando tocca terra in una falcata che va da 0 a 1; a terra lo zoccolo sta fermo sul terreno. */
const CAV_TOCCA = { dietro: [0, 0.12], davanti: [0.36, 0.5] },
  CAV_TERRA = 0.21,
  CAV_FALCATA = 4.1; // quanto è lunga una falcata a tutta velocità
const cavZampa = (f, lungo, avanti, alto) => {
  f -= Math.floor(f);
  if (f < CAV_TERRA) {
    const q = f / CAV_TERRA;
    // in piedi sullo zoccolo: il nodello cede un poco, poi il tacco si alza
    return [avanti - lungo * q, 0.135 - 0.035 * Math.sin(Math.PI * q), -0.5 * Math.max(0, q - 0.72) ** 1.2];
  }
  const u = (f - CAV_TERRA) / (1 - CAV_TERRA),
    v = -((lungo / CAV_TERRA) * (1 - CAV_TERRA)) * 0.34,
    [u2, u3] = [u * u, u * u * u],
    x = (2 * u3 - 3 * u2 + 1) * (avanti - lungo) + (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * avanti + (u3 - u2) * v,
    su = Math.sin(Math.PI * u ** 0.82);
  return [x, 0.135 + alto * su, -1.75 * Math.sin(Math.PI * Math.min(1, u ** 0.8 * 1.04)) - 0.12 * (1 - u)];
};
/* f la falcata, r quanto galoppa (0 fermo, 1 tutta), ora per respirare e scuotere la coda, vince da 0 a 1 il fantino che esulta,
   spinge quanto spinge sulle redini. Riempie o con le ossa e risponde con l’altezza del garrese. */
const cavPosa = (o, { f, r, ora = 0, vince = 0, spinge = 0 }) => {
  const g = f * 2 * Math.PI,
    onda = (fase, k = 1) => Math.sin(g * k + fase),
    respiro = Math.sin(ora * 1.7) * (1 - r),
    // il corpo sale quando è per aria e il davanti scende quando ci si appoggia sopra
    su = r * (-0.045 + 0.04 * Math.cos(g - 5.3)) + respiro * 0.004,
    becca = r * 0.075 * Math.sin(g + 1.75),
    schiena = r * (0.05 + 0.2 * Math.cos(g - 5.35)),
    centro = [0.05, 0.98];
  cavOsso(o, CO.tronco, centro, centro[0], centro[1] + su, becca);
  cavOsso(o, CO.bacino, CG.lombi, ...cavVa(o, CO.tronco, CG.lombi), becca + schiena);
  // collo e testa: bassi e tesi in corsa, vanno avanti a ogni falcata
  const collo = -0.36 * r + 0.13 * r * onda(0.9) + respiro * 0.02 + (1 - r) * 0.05 * Math.sin(ora * 0.6) + 0.12 * vince * (1 - r);
  cavOsso(o, CO.collo, CG.collo, ...cavVa(o, CO.tronco, CG.collo), becca * 0.4 + collo * 0.75);
  cavOsso(o, CO.gola, CG.gola, ...cavVa(o, CO.collo, CG.gola), becca * 0.3 + collo * 1.1);
  cavOsso(o, CO.testa, CG.nuca, ...cavVa(o, CO.gola, CG.nuca), 0.18 * r + collo * 0.55 + r * 0.05 * onda(0.2));
  // coda al vento
  const coda = -1.02 * r + 0.16 * r * onda(2.2) + (1 - r) * 0.13 * Math.sin(ora * 2.1);
  cavOsso(o, CO.coda, CG.coda, ...cavVa(o, CO.bacino, CG.coda), coda);
  cavOsso(
    o,
    CO.codina,
    CG.codina,
    ...cavVa(o, CO.coda, CG.codina),
    coda * 1.12 + 0.24 * r * onda(1.1) + (1 - r) * 0.1 * Math.sin(ora * 2.1 - 0.9),
  );
  const falcata = CAV_FALCATA * CAV_TERRA * (0.35 + 0.65 * r);
  for (const k of [0, 1]) {
    // davanti
    let [x, y, z] = cavZampa(f - CAV_TOCCA.davanti[k], falcata, falcata * 0.57, 0.3);
    let gomito = cavVa(o, CO.tronco, CG.gomito);
    gomito = [gomito[0] + r * x * 0.2, gomito[1] + r * 0.02 * Math.abs(x)];
    let fermo = CG.nodello,
      m = [fermo[0] + r * x, fermo[1] + r * (y - fermo[1])],
      b = CO.davanti[k];
    let punta = cavPiega(o, b, [CG.gomito, CG.ginocchio, CG.nodello], gomito, m, 1);
    cavOsso(o, b + 2, CG.nodello, ...punta, r * z);
    // dietro: la coscia segue lo zoccolo, il resto piega di conseguenza
    [x, y, z] = cavZampa(f - CAV_TOCCA.dietro[k], falcata, falcata * 0.64, 0.24);
    fermo = CG.pastoia;
    b = CO.dietro[k];
    const anca = cavVa(o, CO.bacino, CG.anca);
    cavOsso(o, b, CG.anca, ...anca, r * (0.72 * x + 0.08) + schiena * 0.3);
    m = [fermo[0] + 0.06 * r + r * x, fermo[1] + r * (y - fermo[1])];
    punta = cavPiega(o, b + 1, [CG.grassella, CG.garretto, CG.pastoia], cavVa(o, b, CG.grassella), m, -1);
    cavOsso(o, b + 3, CG.pastoia, ...punta, r * z);
  }
  /* il fantino: i piedi vanno col cavallo, il corpo sta quasi fermo per aria e le braccia accompagnano il collo */
  const molla = r * 0.03 * onda(2.6),
    dritto = vince * (0.62 + 0.03 * Math.sin(ora * 5)),
    sella = cavVa(o, CO.tronco, [CG.sella[0], CG.sella[1]]);
  sella[1] = CG.sella[1] + su * 0.4 + molla * 0.5 - 0.07 * (1 - r) * (1 - vince) + vince * 0.06;
  const busto = r * (-0.1 + 0.05 * onda(0.6)) + 0.16 * (1 - r) + dritto;
  cavOsso(o, CO.busto, CG.sella, ...sella, busto);
  cavOsso(o, CO.capo, CG.collotto, ...cavVa(o, CO.busto, CG.collotto), busto * 0.35 + r * 0.02 * onda(1));
  const staffa = cavVa(o, CO.tronco, CG.staffa);
  // coscia e stivale: dal sedere alla staffa, il ginocchio in avanti
  cavPiega(o, CO.coscia, [CG.sella, CG.ginocchietto, CG.staffa], sella, staffa, 1);
  const spalla = cavVa(o, CO.busto, CG.spalla),
    avanti = cavVa(o, CO.collo, CG.mano);
  for (const k of [0, 1]) {
    const b = CO.braccia[k],
      esulta = k ? vince : 0,
      mano = [avanti[0] + r * (0.03 + 0.055 * onda(0.9)) + spinge * 0.03, avanti[1]],
      alta = [spalla[0] + 0.1 + 0.05 * Math.sin(ora * 7), spalla[1] + 0.36];
    cavPiega(o, b, [CG.spalla, CG.gomitino, CG.mano], spalla, [tra(mano[0], alta[0], esulta), tra(mano[1], alta[1], esulta)], -1);
  }
  return o;
};
/* IL CAVALLO PIATTO, per gli schermi senza 3D: gli stessi pezzi visti di fianco e colorati con una tinta sola. Si disegna una volta sola per
   ogni momento della falcata, poi si incolla: anche una TV lenta ce la fa. tinte: manto, casacca, criniera e zampe, balzane, maniche */
const CAV_PASSI = 14; // i momenti della falcata, più quello da fermo
const cavFigurine = (tinte, alto) => {
  const k = alto / 2.15, // un cavallo con il fantino è alto due unità
    largo = Math.ceil(2.75 * k),
    pezzi = cavPezzi(0)
      .map(p => ({ ...p, z: p.palla ? p.palla[2] : p.anelli.reduce((a, r) => a + r[2], 0) / p.anelli.length }))
      .sort((a, b) => a.z - b.z),
    scuro = (c, q) =>
      `rgb(${c
        .slice(0, 3)
        .map(x => Math.round(255 * Math.min(1, Math.max(0, x)) ** (1 / 2.2) * q))
        .join()})`,
    colore = (c, z) => scuro(c[3] === 1 ? lineare(tinte[0]) : c[3] < 0 ? lineare(tinte[-c[3]]) : c, z < -0.04 ? 0.68 : 1),
    o = new Float32Array(16 * CAV_OSSA);
  return Array.from({ length: CAV_PASSI + 1 }, (_, i) => {
    const c = document.createElement('canvas'),
      x = c.getContext('2d'),
      va = (p, ossa, s = 0) => {
        const a = Math.min(ossa.length - 1, Math.floor(s)),
          b = Math.min(ossa.length - 1, a + 1),
          [A, B] = [cavVa(o, ossa[a], p), cavVa(o, ossa[b], p)],
          q = s - a;
        return [(A[0] + (B[0] - A[0]) * q + 1.5) * k, alto - (A[1] + (B[1] - A[1]) * q) * k];
      };
    c.width = largo;
    c.height = alto;
    cavPosa(o, { f: i / CAV_PASSI, r: i < CAV_PASSI ? 1 : 0 });
    x.lineJoin = 'round';
    for (const p of pezzi) {
      if (p.palla) {
        const [px, py, , r] = p.palla,
          [a, b] = va([px, py], p.ossa);
        x.fillStyle = colore(p.col, p.z);
        x.beginPath();
        x.arc(a, b, r * k, 0, 7);
        x.fill();
        continue;
      }
      // il contorno: sopra e sotto a ogni anello
      const bordo = p.anelli.map((r, j) => {
        const [a, b] = [p.anelli[Math.max(0, j - 1)], p.anelli[Math.min(p.anelli.length - 1, j + 1)]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          [nx, ny] = [(-(b[1] - a[1]) / l) * r[3], ((b[0] - a[0]) / l) * r[3]];
        return [va([r[0] + nx, r[1] + ny], p.ossa, r[5]), va([r[0] - nx, r[1] - ny], p.ossa, r[5])];
      });
      const tinta = j => (Array.isArray(p.col[0]) ? p.col[j] : p.col);
      for (let j = 1; j < bordo.length; j++) {
        // i pezzi vicini con lo stesso colore si riempiono insieme
        const da = j - 1;
        while (j < bordo.length - 1 && tinta(j + 1) === tinta(j)) j++;
        const giro = [...bordo.slice(da, j + 1).map(q => q[0]), ...bordo.slice(da, j + 1).map(q => q[1]).reverse()]; // prettier-ignore
        x.fillStyle = x.strokeStyle = colore(tinta(j), p.z);
        x.lineWidth = Math.max(0.6, 0.012 * k);
        x.beginPath();
        giro.forEach((q, n) => {
          const w = giro[(n + 1) % giro.length],
            m = [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2];
          n ? x.quadraticCurveTo(...q, ...m) : x.moveTo(...m);
        });
        x.closePath();
        x.fill();
        x.stroke();
      }
    }
    return c;
  });
};
