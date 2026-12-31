// Lo stadio della Schedina: i giocatori con le ossa, il prato, la porta, gli spalti con il pubblico, i cartelloni. Il 3D di base è in js/tv/scena.js.
// Un'unità sono due metri veri: il campo è 100 × 68, l'area, il dischetto e la porta hanno le misure del regolamento.
const CAMPO_L = 25, // metà della lunghezza del campo
  CAMPO_W = 17,
  PORTA_W = 1.83, // metà della porta
  PORTA_H = 1.22,
  UOMO = 0.96; // quanto è alto un giocatore
/* IL GIOCATORE. Una pelle sola su tredici ossa: 0 bacino, 1 busto, 2 testa, 3 4 cosce, 5 6 gambe, 7 8 braccia, 9 10 avambracci,
   11 12 piedi. Guarda verso x, a riposo sta in piedi con le braccia lungo i fianchi. */
const OSSA = 13,
  ANCA = 0.52,
  GINOCCHIO = 0.24,
  STINCO = 0.215,
  SPALLA = 0.29,
  GOMITO = 0.155,
  ST_LARGO = 0.054, // quanto le gambe stanno lontane dal centro
  ST_SPALLE = 0.128;
// dove sta ogni giuntura a riposo
const ST_GIUNTE = (() => {
  const L = [[0, ANCA, 0], [0, ANCA + 0.03, 0], [0.004, ANCA + 0.36, 0]]; // prettier-ignore
  for (const [k, l] of [-1, 1].entries()) {
    L[3 + k] = [0, ANCA - 0.01, l * ST_LARGO];
    L[5 + k] = [0, ANCA - 0.01 - GINOCCHIO, l * ST_LARGO];
    L[11 + k] = [0, ANCA - 0.01 - GINOCCHIO - STINCO, l * ST_LARGO];
    L[7 + k] = [0, ANCA + 0.03 + SPALLA, l * ST_SPALLE];
    L[9 + k] = [0, ANCA + 0.03 + SPALLA - GOMITO, l * ST_SPALLE];
  }
  return L;
})();
// i colori che cambiano da uno all'altro: 1 la maglia; -1 calzoncini, -2 pelle, -3 capelli, -4 calzettoni, -5 scarpe, -6 colletto e bordi
const stTinta = n => [1, 1, 1, n],
  stOsso = (f, k) => {
    for (let i = 0; i < f.u.length; i += 2) f.u[i] = k;
    return f;
  },
  stSposta = (f, x, y, z) => {
    for (let i = 0; i < f.p.length; i += 3) {
      f.p[i] += x;
      f.p[i + 1] += y;
      f.p[i + 2] += z;
    }
    return f;
  };
// una trave: una scatola senza spigoli tondi, dodici triangoli. Rete e gradoni ne hanno tante
const stTrave = (x, y, z, w, h, d, c) => {
  const f = Forma.nuova();
  for (const [asse, v] of [
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [2, 1],
    [2, -1],
  ]) {
    const [a, b] = v > 0 ? [(asse + 1) % 3, (asse + 2) % 3] : [(asse + 2) % 3, (asse + 1) % 3],
      da = f.p.length / 3;
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const n = [0, 0, 0],
        p = [0, 0, 0];
      n[asse] = p[asse] = v;
      p[a] = i;
      p[b] = j;
      f.p.push(x + (p[0] * w) / 2, y + (p[1] * h) / 2, z + (p[2] * d) / 2);
      f.n.push(...n);
      f.u.push(0, 0);
      f.c.push(...c);
    }
    f.i.push(da, da + 1, da + 2, da + 1, da + 3, da + 2);
  }
  return f;
};
// il busto dal bordo della maglia al collo: [altezza, profondità, larghezza]. Serve anche al numero sulla schiena
const ST_BUSTO = [
  [0.482, 0.084, 0.118],
  [0.53, 0.078, 0.111],
  [0.62, 0.064, 0.099],
  [0.72, 0.075, 0.12],
  [0.8, 0.076, 0.134],
  [0.85, 0.058, 0.108],
  [0.876, 0.036, 0.05],
];
// taglio: 0 capelli corti, 1 ricci, 2 cresta. fitto: 1 da vicino, meno per l’ombra e per le TV
const stUomo = (taglio = 0, fitto = 1) => {
  const [maglia, calzoni, pelle, capelli, calze, scarpe, bordi] = [1, -1, -2, -3, -4, -5, -6].map(stTinta),
    nero = [0.03, 0.03, 0.035, 0],
    L = [],
    meno = (n, minimo) => Math.max(minimo, Math.round(n * fitto)),
    carne = (anelli, ossa, col, o = {}) =>
      L.push(Forma.carne(anelli, ossa, col, { ...o, giri: meno(o.giri || 10, 5), passi: meno(o.passi || anelli.length * 2, anelli.length - 1) })), // prettier-ignore
    palla = ([x, y, z], r, col, osso, k = 8, [sx, sy, sz] = [1, 1, 1]) => {
      const f = Forma.palla([0, 0, 0], r, col, meno(k, 4));
      for (let i = 0; i < f.p.length; i += 3) {
        f.p[i] = f.p[i] * sx + x;
        f.p[i + 1] = f.p[i + 1] * sy + y;
        f.p[i + 2] = f.p[i + 2] * sz + z;
      }
      L.push(stOsso(f, osso));
    };
  // maglia, un po’ larga in vita, e colletto
  carne(
    ST_BUSTO.map(([y, a, b], i) => [i > 4 ? 0.003 : 0, y, 0, a, b, y < 0.5 ? 0.1 : y < 0.6 ? 0.45 : 1]),
    [0, 1],
    maglia,
    { giri: 16, passi: 14, uovo: -0.08 },
  );
  carne([[0.002, 0.862, 0, 0.044, 0.062], [0.004, 0.888, 0, 0.034, 0.04]], [1], bordi, { giri: 12, passi: 2 }); // prettier-ignore
  // calzoncini: il bacino e due gambe larghe
  carne([[0, 0.43, 0, 0.03, 0.04], [0, 0.46, 0, 0.07, 0.094], [0, 0.52, 0, 0.062, 0.092], [0, 0.55, 0, 0.06, 0.09]], [0], calzoni, { giri: 14, passi: 6 }); // prettier-ignore
  // collo e testa: mento, zigomi, fronte
  carne([[-0.004, 0.85, 0, 0.034, 0.036, 0], [0.002, 0.9, 0, 0.03, 0.031, 0.6], [0.008, 0.935, 0, 0.028, 0.03, 1]], [1, 2], pelle, { giri: 10, passi: 4 }); // prettier-ignore
  carne(
    [
      [0.03, 0.905, 0, 0.004, 0.006],
      [0.026, 0.918, 0, 0.03, 0.026],
      [0.014, 0.95, 0, 0.053, 0.043],
      [0.006, 0.99, 0, 0.062, 0.05],
      [0, 1.03, 0, 0.056, 0.047],
      [0, 1.055, 0, 0.004, 0.004],
    ],
    [2],
    pelle,
    { giri: 14, passi: 12, uovo: -0.1 },
  );
  palla([0.07, 0.962, 0], 0.012, pelle, 2, 5, [0.9, 1.2, 0.8]); // il naso
  for (const l of [-1, 1]) {
    palla([0.058, 0.985, l * 0.019], 0.0075, nero, 2, 5);
    palla([0.004, 0.97, l * 0.049], 0.013, pelle, 2, 5, [0.8, 1.2, 0.5]);
  }
  // i capelli: una calotta che lascia libera la faccia, poi il taglio
  const nuca = (gonfio, su) =>
    carne(
      [
        [-0.03, 0.935, 0, 0.012, 0.03],
        [-0.026, 0.96, 0, 0.042 + gonfio, 0.049 + gonfio],
        [-0.014, 1, 0, 0.058 + gonfio, 0.054 + gonfio],
        [-0.004, 1.035, 0, 0.058 + gonfio, 0.052 + gonfio],
        [0, 1.062 + su, 0, 0.036 + gonfio, 0.034 + gonfio],
        [0, 1.074 + su, 0, 0.004, 0.004],
      ],
      [2],
      capelli,
      { giri: 14, passi: 11 },
    );
  if (taglio === 1) nuca(0.013, 0.014);
  else nuca(0.002, 0);
  if (taglio === 2) carne([[-0.06, 1.0, 0, 0.004, 0.008], [-0.045, 1.05, 0, 0.022, 0.018], [0, 1.085, 0, 0.022, 0.017], [0.045, 1.075, 0, 0.018, 0.014], [0.062, 1.045, 0, 0.003, 0.006]], [2], capelli, { giri: 8, passi: 9 }); // prettier-ignore
  else carne([[-0.02, 1.06, 0, 0.004, 0.02], [0.02, 1.066, 0, 0.014, 0.04], [0.054, 1.04, 0, 0.013, 0.036], [0.064, 1.02, 0, 0.002, 0.02]], [2], capelli, { giri: 8, passi: 6 }); // prettier-ignore
  for (const [k, l] of [-1, 1].entries()) {
    const z = l * ST_LARGO,
      s = l * ST_SPALLE;
    // la gamba dei calzoncini, più larga in fondo
    carne([[0, 0.54, l * 0.04, 0.03, 0.03, 0], [0, 0.5, l * 0.05, 0.07, 0.056, 0.4], [0, 0.42, z, 0.073, 0.06, 1], [0.002, 0.335, z, 0.071, 0.061, 1], [0.002, 0.33, z, 0.05, 0.045, 1]], [0, 3 + k], calzoni, { giri: 12, passi: 9 }); // prettier-ignore
    // coscia, ginocchio, calzettone fin sotto al ginocchio, polpaccio, caviglia
    carne(
      [
        [0, 0.42, z, 0.052, 0.046, 0],
        [0.002, 0.35, z, 0.05, 0.043, 0],
        [0.004, 0.3, z, 0.041, 0.036, 0.15],
        [0.003, 0.268, z, 0.037, 0.034, 0.5],
        [0, 0.236, z, 0.033, 0.031, 0.95],
        [0, 0.226, z, 0.037, 0.034, 1],
        [-0.007, 0.185, z, 0.041, 0.036, 1],
        [-0.004, 0.13, z, 0.033, 0.029, 1],
        [0, 0.075, z, 0.024, 0.022, 1.2],
        [0.002, 0.045, z, 0.024, 0.022, 2],
      ],
      [3 + k, 5 + k, 11 + k],
      [pelle, pelle, pelle, pelle, pelle, bordi, calze, calze, calze, calze],
      { giri: 10, passi: 20 },
    );
    // lo scarpino e la suola
    carne([[-0.038, 0.034, z, 0.004, 0.006], [-0.03, 0.034, z, 0.026, 0.024], [0.01, 0.038, z, 0.03, 0.026], [0.055, 0.024, z, 0.02, 0.028], [0.09, 0.016, z, 0.012, 0.02], [0.104, 0.014, z, 0.002, 0.004]], [11 + k], scarpe, { giri: 10, passi: 11 }); // prettier-ignore
    carne([[-0.036, 0.008, z, 0.003, 0.012], [0.02, 0.006, z, 0.007, 0.024], [0.07, 0.006, z, 0.007, 0.026], [0.1, 0.01, z, 0.002, 0.008]], [11 + k], nero, { giri: 6, passi: 5 }); // prettier-ignore
    // spalla e manica corta, poi braccio, gomito, polso, mano
    carne(
      [
        [0, 0.86, l * 0.07, 0.022, 0.03, 0],
        [0, 0.852, l * 0.105, 0.045, 0.04, 0.45],
        [0, 0.815, l * 0.13, 0.05, 0.043, 1],
        [0, 0.76, l * 0.133, 0.046, 0.041, 1],
        [0, 0.722, l * 0.133, 0.046, 0.042, 1],
        [0, 0.708, l * 0.133, 0.044, 0.04, 1],
        [0, 0.706, l * 0.133, 0.026, 0.026, 1],
      ],
      [1, 7 + k],
      [maglia, maglia, maglia, maglia, maglia, bordi, bordi],
      { giri: 10, passi: 13 },
    );
    carne(
      [
        [0, 0.74, s, 0.03, 0.028, 0],
        [0, 0.7, s, 0.028, 0.026, 0.25],
        [0, 0.68, s, 0.026, 0.025, 0.55],
        [0.002, 0.65, s, 0.027, 0.025, 1],
        [0.002, 0.59, s, 0.02, 0.018, 1],
        [0.002, 0.55, s, 0.015, 0.017, 1],
        [0.004, 0.525, s, 0.021, 0.013, 1],
        [0.008, 0.495, s, 0.019, 0.011, 1],
        [0.01, 0.472, s, 0.003, 0.004, 1],
      ],
      [7 + k, 9 + k],
      pelle,
      { giri: 8, passi: 14 },
    );
  }
  return Forma.insieme(...L);
};
// il numero sulla schiena: un rettangolo piegato come la maglia, appena staccato
const stNumero = () => {
  const f = Forma.nuova(),
    [alto, basso, giro] = [0.815, 0.64, 0.95],
    misura = (y, c) => {
      const i = Math.max(
          1,
          ST_BUSTO.findIndex(r => r[0] >= y),
        ),
        [a, b] = [ST_BUSTO[i - 1], ST_BUSTO[i]];
      return tra(a[c], b[c], (y - a[0]) / (b[0] - a[0]));
    };
  for (let j = 0; j <= 4; j++)
    for (let i = 0; i <= 6; i++) {
      const y = tra(alto, basso, j / 4),
        w = tra(-giro, giro, i / 6);
      f.p.push(-(misura(y, 1) + 0.005) * Math.cos(w), y, (misura(y, 2) + 0.004) * Math.sin(w) * (1 + 0.08 * Math.cos(w)));
      f.n.push(-Math.cos(w), 0.1, Math.sin(w) * 0.6);
      f.u.push(i / 6, j / 4);
      f.c.push(1, 1, 1, 1);
    }
  Forma.griglia(f, 4, 6);
  return f;
};
// mette nell'osso k il figlio di un altro: dove sta l'articolazione, quanto gira in avanti (z), di lato (x) e su se stesso (y)
const stFiglio = (o, k, da, x, y, z, avanti, lato = 0, gira = 0) => {
  const d = da * 16,
    e = k * 16,
    c = Math.cos(avanti),
    s = Math.sin(avanti),
    p = Math.cos(lato),
    q = Math.sin(lato);
  // la rotazione è Rx(lato) · Rz(avanti), scritta per colonne
  const R = [c, p * s, q * s, -s, p * c, q * c, 0, -q, p];
  if (gira) {
    const [cg, sg] = [Math.cos(gira), Math.sin(gira)];
    for (let i = 0; i < 3; i++) [R[i], R[6 + i]] = [R[i] * cg - R[6 + i] * sg, R[i] * sg + R[6 + i] * cg];
  }
  for (let i = 0; i < 3; i++) {
    const [a, b, g] = da < 0 ? [+(i === 0), +(i === 1), +(i === 2)] : [o[d + i], o[d + 4 + i], o[d + 8 + i]];
    for (let j = 0; j < 3; j++) o[e + j * 4 + i] = a * R[j * 3] + b * R[j * 3 + 1] + g * R[j * 3 + 2];
    o[e + 12 + i] = a * x + b * y + g * z + (da < 0 ? 0 : o[d + 12 + i]);
  }
  o[e + 3] = o[e + 7] = o[e + 11] = 0;
  o[e + 15] = 1;
};
/* LA CORSA. Per ogni gamba q va da 0 a 1: finché è a terra il piede resta fermo sull’erba, poi il tallone sale verso il sedere, il ginocchio
   passa davanti e la gamba si allunga. r quanto corre. Risponde [coscia, gamba, piede] come angoli, il piede rispetto al terreno. */
const ST_FALCATA = 1.62, // due passi alla massima velocità
  stFalcata = r => ST_FALCATA * (0.42 + 0.58 * r),
  stTerra = r => 0.6 - 0.27 * r; // quanta parte del passo il piede sta giù
const stGamba = (q, r, giu) => {
  q -= Math.floor(q);
  const terra = stTerra(r),
    lungo = stFalcata(r) * terra,
    avanti = lungo * 0.46;
  let x, y, piede;
  if (q < terra) {
    const k = q / terra;
    x = avanti - lungo * k;
    y = 0.075 * Math.max(0, k - 0.62) ** 1.6 * 4;
    piede = 0.16 * r * Math.max(0, 1 - k * 5) - 1.15 * Math.max(0, k - 0.6) ** 1.3 * 2.2;
  } else {
    const k = (q - terra) / (1 - terra),
      v = -(lungo / terra) * (1 - terra) * 0.4,
      [k2, k3] = [k * k, k * k * k];
    x = (2 * k3 - 3 * k2 + 1) * (avanti - lungo) + (k3 - 2 * k2 + k) * v + (3 * k2 - 2 * k3) * avanti + (k3 - k2) * v;
    y = 0.07 * (1 - k) ** 3 + (0.05 + 0.27 * r) * Math.sin(Math.PI * k ** 0.72) ** 1.25;
    piede = tra(-0.75, 0.16, morbida(k, 0.15, 0.95)) * (0.35 + 0.65 * r);
  }
  // due ossa: dall’anca alla caviglia, con il ginocchio in avanti
  const h = ANCA - 0.01 + giu - 0.055 - y,
    d = Math.max(0.1, Math.min(GINOCCHIO + STINCO - 0.004, Math.hypot(x, h))),
    a = Math.acos((GINOCCHIO ** 2 + d * d - STINCO ** 2) / (2 * GINOCCHIO * d)),
    b = Math.acos((GINOCCHIO ** 2 + STINCO ** 2 - d * d) / (2 * GINOCCHIO * STINCO));
  return [Math.atan2(x, h) + a, b - Math.PI, piede];
};
/* LA POSA: f a che punto è il passo, r quanto corre (0 fermo, 1 di scatto), t secondi dal tocco di palla (null se non calcia),
   w quanto esulta, ali braccia larghe, g quanto è portiere pronto, tuffo quanto è steso, testa colpo di testa, ora per respirare */
const stPosa = (o, { f, r, t = null, w = 0, ali = 0, g = 0, tuffo = 0, testa = 0, giu = 0, ora = 0 }) => {
  const q = f / (2 * Math.PI),
    va = Math.min(1, r * 5), // appena si muove le gambe camminano, anche piano
    s = Math.sin(f),
    fermo = 1 - Math.min(1, r * 3),
    // il calcio: si carica dietro, si colpisce, si accompagna
    carica = t == null ? 0 : morbida(t, -0.3, -0.1) * (1 - morbida(t, -0.1, 0.02)),
    colpo = t == null ? 0 : morbida(t, -0.08, 0.1) * (1 - morbida(t, 0.16, 0.42)),
    calcia = Math.max(carica, colpo),
    libero = (1 - calcia) * (1 - tuffo),
    respiro = Math.sin(ora * 2.1 + f) * 0.02,
    // si abbassa quando un piede prende il peso e vola tra un appoggio e l’altro
    alto =
      va * (-0.012 - 0.03 * r + 0.024 * r * Math.cos(2 * (f - 2 * Math.PI * (stTerra(r) / 2 + 0.25)))) - g * 0.05 * (1 - tuffo),
    busto = -0.03 - 0.24 * r + 0.1 * colpo + 0.16 * carica - g * 0.34 * (1 - tuffo) - testa * 0.5 - giu * 0.35 + w * 0.14,
    gira = (0.3 * Math.cos(f - 0.6) * (0.35 + 0.65 * r) * va - 0.55 * carica + 0.5 * colpo) * (1 - tuffo);
  stFiglio(o, 0, -1, 0, ANCA + alto, 0, 0, s * 0.03 * r, -gira * 0.4);
  stFiglio(o, 1, 0, 0, 0.03, 0, busto, s * 0.05 * r, gira);
  stFiglio(o, 2, 1, 0.004, 0.33, 0, -busto * 0.75 - giu * 0.5 + testa * 0.2 + respiro, 0, -gira * 0.6);
  for (const k of [0, 1]) {
    const l = k ? 1 : -1,
      [c0, g0, p0] = stGamba(q + (k ? 0.5 : 0), r, alto),
      // le gambe da fermi: una un poco avanti, ginocchia morbide
      v = Math.cos(f + (k ? 0 : Math.PI) - 0.75); // il braccio va con la gamba opposta
    let coscia = tra(0.05 * l * (1 - g) + 0.06, c0, va) * libero,
      gamba = tra(-0.12, g0, va) * libero,
      apre = -l * (0.035 + 0.09 * fermo * (1 - tuffo) + g * 0.2 - 0.02 * r),
      terra = tra(0, p0, va) * libero;
    if (g) {
      coscia += g * 0.55 * (1 - tuffo) * (1 - va * 0.6);
      gamba -= g * 0.85 * (1 - tuffo) * (1 - va * 0.6);
    }
    if (k) {
      coscia += -0.8 * carica + 1.15 * colpo;
      gamba += -1.55 * carica - 0.1 * colpo;
      terra += -1 * carica - 0.35 * colpo;
      apre -= 0.18 * calcia;
    } else {
      coscia += 0.14 * calcia;
      gamba -= 0.34 * calcia;
    }
    if (tuffo) {
      coscia += tuffo * (k ? 0.55 : -0.15);
      gamba -= tuffo * (k ? 1 : 0.25);
    }
    stFiglio(o, 3 + k, 0, 0, -0.01, l * ST_LARGO, coscia, apre);
    stFiglio(o, 5 + k, 3 + k, 0, -GINOCCHIO, 0, gamba);
    // il piede sta piatto a terra qualunque cosa faccia la gamba; in volo segue lo stinco
    stFiglio(o, 11 + k, 5 + k, 0, -STINCO, 0, tuffo > 0.3 ? -0.5 : terra - coscia - gamba, -apre * 0.8);
    // le braccia: gomiti piegati ad angolo retto in corsa, larghe quando si calcia
    const su = Math.max(w, tuffo),
      braccio =
        tra((0.95 * v * (0.3 + 0.7 * r) - 0.12 * r) * va * (1 - calcia) + (k ? -0.75 : 0.75) * calcia + g * 0.55, 2.75, su) *
        (1 - ali),
      largo = tra(0.13 + 0.05 * r + 0.75 * calcia + g * 0.6, 0.28, su) * (1 - ali) + ali * 1.45,
      piega =
        tra(0.2 + (1.25 + 0.35 * v) * Math.min(1, r * 1.6) * (1 - calcia * 0.7) + g * 0.7, w > tuffo ? 0.35 : 0.05, su) *
          (1 - ali) +
        0.1 * ali;
    stFiglio(o, 7 + k, 1, 0, SPALLA, l * ST_SPALLE, braccio, -l * largo);
    stFiglio(o, 9 + k, 7 + k, 0, -GOMITO, 0, piega);
  }
  // la pelle è disegnata tutta intera nella posa di riposo: ogni osso gira attorno alla sua giuntura
  for (let k = 0; k < OSSA; k++) {
    const e = k * 16,
      [x, y, z] = ST_GIUNTE[k];
    for (let i = 0; i < 3; i++) o[e + 12 + i] -= o[e + i] * x + o[e + 4 + i] * y + o[e + 8 + i] * z;
  }
};
/* IL PUBBLICO E GLI SPALTI */
const ST_FILE = 11, // file di posti
  ST_PEZZO = 12.5, // un pezzo di spalto: se ne mettono quattro in fila
  ST_ALZA = 0.36,
  ST_FONDO = 0.62;
// la gente di un pezzo di spalto, metà per volta: così quando si segna saltano a gruppi e non tutti insieme
const stGente = (parte, dado) => {
  const f = Forma.nuova(),
    vestiti = [
      '#8f95a3',
      '#3a4458',
      '#8d2f35',
      '#274b7a',
      '#b9a77e',
      '#4d5a4a',
      '#1f232c',
      '#b8862f',
      '#6d4a7a',
      '#2f6b62',
      '#a65a3a',
      '#4b5f8a',
    ].map(lineare),
    pelli = ['#e8b48f', '#c98a62', '#8a5a3c', '#f0c6a4'].map(lineare),
    capelli = ['#20160f', '#4a2e1a', '#a8793e', '#111'].map(x => lineare(x.length === 4 ? '#111111' : x)),
    // un prisma a sei lati che si stringe in alto, e una testa: a quella distanza bastano
    anello = (x, y, z, r, c, ny) => {
      const da = f.p.length / 3;
      for (let i = 0; i < 6; i++) {
        const g = (i / 6) * 2 * Math.PI;
        f.p.push(x + Math.cos(g) * r, y, z + Math.sin(g) * r * 0.75);
        f.n.push(Math.cos(g) * 0.8, ny, Math.sin(g) * 0.8);
        f.u.push(0, 0);
        f.c.push(...c);
      }
      return da;
    },
    unisci = (a, b) => {
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        f.i.push(a + i, b + i, a + j, a + j, b + i, b + j);
      }
    };
  for (let y = 0; y < ST_FILE; y++)
    for (let x = 0; x < ST_PEZZO / 0.5; x++) {
      const chi = dado();
      if ((x + y * 2 + (chi < 0.3 ? 1 : 0)) % 2 !== parte || dado() < 0.06) continue;
      const px = (x + 0.5) * 0.5 - ST_PEZZO / 2 + (dado() - 0.5) * 0.12,
        py = (y + 1) * ST_ALZA,
        pz = -(y + 0.5) * ST_FONDO + (dado() - 0.5) * 0.1,
        a = 0.92 + dado() * 0.2,
        v = dado() < 0.3 ? [1, 1, 1, 1] : [...vestiti[Math.floor(dado() * vestiti.length)], 0],
        pelle = [...pelli[Math.floor(dado() * pelli.length)], 0],
        testa = [...capelli[Math.floor(dado() * capelli.length)], 0];
      const L = [
        anello(px, py, pz, 0.13, v, 0),
        anello(px, py + 0.42 * a, pz, 0.17, v, 0.3),
        anello(px, py + 0.5 * a, pz, 0.05, v, 0.8),
        anello(px, py + 0.52 * a, pz, 0.075, pelle, 0),
        anello(px, py + 0.62 * a, pz, 0.085, pelle, 0.2),
        anello(px, py + 0.64 * a, pz, 0.09, testa, 0.4),
        anello(px, py + 0.72 * a, pz, 0.03, testa, 1),
      ];
      unisci(L[0], L[1]);
      unisci(L[1], L[2]);
      unisci(L[3], L[4]);
      unisci(L[5], L[6]);
    }
  return f;
};
const stGradoni = () => {
  const L = [],
    cemento = (w, h, d, c, x, y, z) => stTrave(x, y, z, w, h, d, c);
  for (let y = 0; y < ST_FILE; y++)
    L.push(cemento(ST_PEZZO, ST_ALZA + 0.02, ST_FONDO + 0.02, y % 2 ? [0.09, 0.1, 0.12, 0] : [0.11, 0.12, 0.145, 0], 0, (y + 0.5) * ST_ALZA, -(y + 0.5) * ST_FONDO)); // prettier-ignore
  const cima = ST_FILE * ST_ALZA,
    dietro = -ST_FILE * ST_FONDO;
  L.push(
    cemento(ST_PEZZO, 3.4, 0.2, [0.05, 0.056, 0.07, 0], 0, cima + 1.5, dietro - 0.1), // il muro in fondo
    cemento(ST_PEZZO, 0.22, 5.4, [0.16, 0.17, 0.2, 0], 0, cima + 3.1, dietro + 2.5), // la tettoia
  );
  return Forma.insieme(...L);
};
/* IL PRATO, LE RIGHE, LA PORTA */
const stAnello = (r, w, da = 0, a = 2 * Math.PI) => {
  const f = Forma.nuova(),
    n = 64;
  for (let i = 0; i <= n; i++)
    for (const q of [r - w / 2, r + w / 2]) {
      const g = da + ((a - da) * i) / n;
      f.p.push(Math.cos(g) * q, 0, Math.sin(g) * q);
      f.n.push(0, 1, 0);
      f.u.push(0, 0);
      f.c.push(1, 1, 1, 1);
    }
  for (let i = 0; i < n; i++) f.i.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  return f;
};
const stRighe = () => {
  const q = 0.1,
    riga = (x, z, w, d) => ({
      p: [x - w / 2, 0, z - d / 2, x + w / 2, 0, z - d / 2, x - w / 2, 0, z + d / 2, x + w / 2, 0, z + d / 2],
      n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      u: Array(8).fill(0),
      c: Array(16).fill(1),
      i: [0, 2, 1, 1, 2, 3],
    }),
    L = [
      riga(0, 0, q, CAMPO_W * 2),
      riga(0, -CAMPO_W, CAMPO_L * 2 + q, q),
      riga(0, CAMPO_W, CAMPO_L * 2 + q, q),
      stAnello(4.57, q),
      stAnello(0.07, 0.14),
    ];
  for (const l of [-1, 1]) {
    L.push(riga(l * CAMPO_L, 0, q, CAMPO_W * 2));
    for (const [w, d] of [
      [8.25, 10.08],
      [2.75, 4.58],
    ])
      L.push(riga(l * (CAMPO_L - w), 0, q, d * 2), riga(l * (CAMPO_L - w / 2), -d, w, q), riga(l * (CAMPO_L - w / 2), d, w, q));
    const g = l > 0 ? Math.PI : 0,
      a = Math.acos(2.75 / 4.57);
    L.push(
      stSposta(stAnello(4.57, q, g - a, g + a), l * (CAMPO_L - 5.5), 0, 0),
      stSposta(stAnello(0.045, 0.09), l * (CAMPO_L - 5.5), 0, 0),
    );
    for (const z of [-1, 1]) {
      const da = l > 0 ? (z > 0 ? Math.PI : Math.PI / 2) : z > 0 ? -Math.PI / 2 : 0;
      L.push(stSposta(stAnello(0.5, q, da, da + Math.PI / 2), l * CAMPO_L, 0, z * CAMPO_W));
    }
  }
  return Forma.insieme(...L);
};
const stPorta = () => {
  const bianco = [0.92, 0.92, 0.92, 0],
    corda = [0.6, 0.62, 0.66, 0],
    filo = stTrave,
    P = 0.95,
    W2 = PORTA_W * 2,
    pali = [
      filo(0, PORTA_H / 2, -PORTA_W, 0.085, PORTA_H, 0.085, bianco),
      filo(0, PORTA_H / 2, PORTA_W, 0.085, PORTA_H, 0.085, bianco),
      filo(0, PORTA_H, 0, 0.085, 0.085, W2 + 0.085, bianco),
    ],
    rete = [];
  for (let i = 0; i <= 16; i++) {
    const z = -PORTA_W + (W2 * i) / 16;
    rete.push(filo(P, PORTA_H / 2, z, 0.012, PORTA_H, 0.012, corda), filo(P / 2, PORTA_H, z, P, 0.012, 0.012, corda));
  }
  for (let i = 0; i <= 6; i++) {
    const y = (PORTA_H * i) / 6,
      x = (P * i) / 6;
    rete.push(filo(P, y, 0, 0.012, 0.012, W2, corda), filo(x, PORTA_H, 0, 0.012, 0.012, W2, corda));
    for (const l of [-1, 1])
      rete.push(
        filo(P / 2, y, l * PORTA_W, P, 0.012, 0.012, corda),
        filo(x, PORTA_H / 2, l * PORTA_W, 0.012, PORTA_H, 0.012, corda),
      );
  }
  return [Forma.insieme(...pali), Forma.insieme(...rete)];
};
const stPalla = r => {
  const L = [Forma.palla([0, 0, 0], r, [0.92, 0.92, 0.9, 0], 14)],
    q = 0.725 * r;
  for (const [x, y, z] of [
    [0, 1, 0],
    [0.894, 0.447, 0],
    [0.276, 0.447, 0.851],
    [-0.724, 0.447, 0.526],
    [-0.724, 0.447, -0.526],
    [0.276, 0.447, -0.851],
  ])
    for (const v of [1, -1]) L.push(Forma.palla([x * v * q, y * v * q, z * v * q], r * 0.33, [0.02, 0.02, 0.025, 0], 6));
  return Forma.insieme(...L);
};
/* IL FOGLIO: in alto l'erba tagliata a strisce, sotto i cartelloni */
const ST_SPONSOR = [
  ['BIRRA TIEPIDA', '#0b5d3b'],
  ['PARMIGIANA AVANZATA', '#8c1d2f'],
  ['SCUSE & SCUSE', '#14181f'],
  ['MATERASSI LUNEDÌ', '#1f4f9c'],
  ['PIZZA DI IERI', '#b5480f'],
  ['BANCA DEL SONNO', '#14181f'],
  ['MUTANDE VOLANTI', '#5a2a82'],
  ['CARBOIDRATI SPA', '#a67a00'],
];
const stFoglio = () => {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    dado = dadoSuo(77);
  c.width = c.height = 2048;
  for (let i = 0; i < 20; i++) {
    x.fillStyle = i % 2 ? '#2b7538' : '#358440';
    x.fillRect(i * 102.4, 0, 103, 1536);
  }
  // fili d'erba, poi le zone consumate davanti alle porte
  for (let i = 0; i < 60000; i++) {
    x.fillStyle = ['#1d5f2c30', '#0f4a2028', '#8fd07a20'][i % 3];
    x.fillRect(dado() * 2048, dado() * 1536, 1 + dado() * 1.6, 1 + dado() * 3.4);
  }
  for (const px of [90, 1958])
    for (const [r, a] of [
      [150, '#8a7a3a38'],
      [80, '#8a7a3a40'],
    ]) {
      const g = x.createRadialGradient(px, 768, 0, px, 768, r);
      g.addColorStop(0, a);
      g.addColorStop(1, '#8a7a3a00');
      x.fillStyle = g;
      x.fillRect(px - r, 768 - r, r * 2, r * 2);
    }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  ST_SPONSOR.forEach(([t, k], i) => {
    const X = (i % 4) * 512,
      Y = 1552 + Math.floor(i / 4) * 80;
    x.fillStyle = k;
    x.fillRect(X, Y, 512, 72);
    x.fillStyle = '#fff';
    x.font = '800 44px Inter, system-ui, sans-serif';
    x.fillText(t, X + 256, Y + 38, 480);
  });
  // i numeri di maglia: una riga bianca e una nera
  x.font = '800 118px Inter, system-ui, sans-serif';
  for (const [r, k] of ['#ffffff', '#15151a'].entries()) {
    x.fillStyle = k;
    for (let n = 1; n < 12; n++) x.fillText(n, (n - 1) * 128 + 64, 1792 + r * 128, 122);
  }
  return c;
};
// un cartellone: un rettangolo in piedi, che guarda verso z
const stPannello = (w, h) => ({
  p: [-w / 2, 0, 0, w / 2, 0, 0, -w / 2, h, 0, w / 2, h, 0],
  n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
  u: [0, 1, 1, 1, 0, 0, 1, 0],
  c: Array(16).fill(1),
  i: [0, 1, 2, 2, 1, 3],
});
const stForme = s => {
  const dado = dadoSuo(4242),
    [pali, rete] = stPorta(),
    prato = Forma.piano(1);
  s.foglio(stFoglio());
  return Object.fromEntries(
    Object.entries({
      ...Object.fromEntries([0, 1, 2].map(k => ['uomo' + k, stUomo(k, senzaVetro ? 0.7 : 1)])),
      uomoOmbra: stUomo(0, 0.5),
      numero: stNumero(),
      palla: stPalla(CAM_R),
      pali,
      rete,
      righe: stRighe(),
      prato,
      pannello: stPannello(5.2, 0.62),
      gradoni: stGradoni(),
      gente0: stGente(0, dado),
      gente1: stGente(1, dado),
    }).map(([k, f]) => [k, s.forma(f)]),
  );
};
// quello che sta fermo: prato, righe, porte, cartelloni, spalti. lato: la porta dove si attacca, 1 a destra
const stFermo = (F, lato) => {
  const L = [],
    ID = FERMO3,
    girato = g => Mat.giro([0, 1, 0], g),
    metti = (f, r, p, scala, altro) => L.push({ f, m: Mat.da(r, p, scala), c: [1, 1, 1], piatto: 1, ...altro });
  metti(F.prato, ID, [0, -0.03, 0], [CAMPO_L * 2, 1, CAMPO_W * 2], { c: lineare('#343a44') }); // la pista attorno
  metti(F.prato, ID, [0, 0, 0], [CAMPO_L + 3.4, 1, CAMPO_W + 3.4], { q: [0, 0, 1, 0.75] });
  metti(F.righe, ID, [0, 0.016, 0], [1, 1, 1], { c: lineare('#eef5ec') });
  for (const l of [-1, 1]) L.push({ f: F.pali, m: Mat.da(girato(l > 0 ? 0 : Math.PI), [l * CAMPO_L, 0, 0]), c: [1, 1, 1] });
  const sponsor = i => ({ q: [(i % 4) * 0.25, (1552 + Math.floor(i / 4) * 80) / 2048, 0.25, 72 / 2048], su: 1 });
  for (let i = 0; i < 10; i++) metti(F.pannello, ID, [(i - 4.5) * 5.3, 0, -CAMPO_W - 2.2], [1, 1, 1], sponsor((i * 3) % 8));
  for (let i = 0; i < 6; i++)
    metti(F.pannello, girato(lato > 0 ? -Math.PI / 2 : Math.PI / 2), [lato * (CAMPO_L + 2.4), 0, (i - 2.5) * 5.3], [1, 1, 1], sponsor((i * 5 + 1) % 8)); // prettier-ignore
  return L;
};
// gli spalti: dietro il campo e dietro la porta. [giro, dove, chi tifa: 0 la squadra di casa, 1 l'altra]
const stSpalti = lato => [
  ...[-1.5, -0.5, 0.5, 1.5, lato * 2.5].map(i => [0, [i * ST_PEZZO, 0.3, -CAMPO_W - 3.6], i < 0 ? 0 : 1]),
  ...[-1, 0, 1].map(i => [lato > 0 ? -Math.PI / 2 : Math.PI / 2, [lato * (CAMPO_L + 3.9), 0.3, i * ST_PEZZO], lato > 0 ? 1 : 0]),
];
