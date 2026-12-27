// Come gira una ruota vera con i chiodini e la linguetta: un piccolo caricamento all'indietro, la spinta, poi rallenta. Alla fine ogni
// chiodino la frena e, passato quello, riparte; si ferma e torna indietro di un soffio. L'esito è già deciso: qui si calcola solo il moto.
// da e a: gli angoli di partenza e di arrivo; dur in millesimi; chiodi: dove sono sulla ruota, in gradi da 0 a 360; dove: l'angolo della linguetta.
// Dà la ruota e la linguetta a ogni fotogramma (R e L, in gradi) e i momenti dei tic, tutti calcolati prima.
const slancio = ({ da, a, dur, chiodi, dove = 0, piega = 19 }) => {
  const FPS = 60,
    N = Math.round((dur / 1000) * FPS),
    TORNA = 620 / dur, // l'ultimo pezzo: torna indietro
    liscio = x => x * x * (3 - 2 * x),
    // i giri interi non contano: un chiodino passa sotto la linguetta quando la ruota è a (dove - c)
    passi = chiodi.map(c => (((dove - c) % 360) + 360) % 360).sort((x, y) => x - y),
    n = passi.length,
    chiodo = k => passi[((k % n) + n) % n] + 360 * Math.floor(k / n), // il k-esimo, anche oltre un giro
    ultimo = g => {
      // l'ultimo chiodino passato quando la ruota è a g
      const giri = Math.floor(g / 360);
      let k = 0;
      while (k < n && passi[k] <= g - giri * 360) k++;
      return giri * n + k - 1;
    },
    // frena a ridosso del chiodino e corre dopo averlo passato: forte 0 niente, verso 1 quasi si ferma
    frena = (g, forte) => {
      const k = ultimo(g),
        da = chiodo(k),
        largo = chiodo(k + 1) - da,
        u = (g - da) / largo;
      return da + largo * (u - (forte * Math.sin(2 * Math.PI * u)) / (2 * Math.PI));
    },
    // il punto più avanti in cui arriva, prima di tornare: mai oltre il chiodino dopo
    oltre = a + Math.min(1.3, 0.55 * (chiodo(ultimo(a) + 1) - a)),
    FORTE = 0.86;
  // da dove partire perché dopo la frenata si arrivi proprio lì
  let [basso, alto] = [chiodo(ultimo(oltre)), chiodo(ultimo(oltre) + 1)];
  for (let i = 0; i < 40; i++) {
    const m = (basso + alto) / 2;
    if (frena(m, FORTE) < oltre) basso = m;
    else alto = m;
  }
  // la velocità, da 0 a 1, dopo una parte x del tempo
  const vai = x => {
      const t = x * dur;
      if (t < 380) return -0.045 * Math.sin((Math.PI * t) / 380);
      if (t < 1050) return liscio((t - 380) / 670);
      return Math.max(0, 1 - (x - 1050 / dur) / (1 - TORNA - 1050 / dur)) ** 1.75;
    },
    V = Array.from({ length: N + 1 }, (_, i) => vai(i / N)),
    somma = V.reduce((s, v) => s + v, 0),
    R = [];
  let g = 0;
  for (let i = 0; i <= N; i++) {
    g += V[i];
    const x = i / N,
      dritto = da + ((basso - da) * g) / somma,
      // la frenata dei chiodini si sente solo quando la ruota va piano
      forte = x < 0.3 ? 0 : FORTE * liscio(Math.max(0, Math.min(1, 1 - V[i] / 0.16)));
    let r = forte ? frena(dritto, forte) : dritto;
    if (x > 1 - TORNA) r = oltre + (a - oltre) * liscio((x - 1 + TORNA) / TORNA);
    R.push(r);
  }
  R[N] = a;
  // la linguetta: il chiodino la spinge, poi lei scatta indietro e trema un attimo
  const L = [],
    tic = [],
    tocco = Math.min(2.2, 0.42 * Math.min(...passi.map((p, i) => chiodo(i + 1) - p))),
    M = 6;
  let l = 0,
    vl = 0,
    prima = ultimo(R[0]);
  for (let i = 0; i <= N; i++) {
    for (let q = 1; q <= M; q++) {
      const r = i ? R[i - 1] + ((R[i] - R[i - 1]) * q) / M : R[0],
        k = ultimo(r),
        manca = chiodo(k + 1) - r,
        spinta = manca < tocco ? (1 - manca / tocco) * piega : 0,
        dt = 1 / FPS / M;
      vl += (-2600 * l - 34 * vl) * dt;
      l += vl * dt;
      if (l < spinta) {
        l = spinta;
        vl = 0;
      }
      if (k > prima) tic.push(((i - 1 + q / M) / FPS) * 1000);
      prima = k;
    }
    L.push(l);
  }
  return { R, L, tic };
};
