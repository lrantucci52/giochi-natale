// L’ippodromo sulla neve: montagne, abeti, cartelloni, gabbie di partenza, traguardo. Il cavallo è in js/giochi/cavalli-cavallo.js, la corsa in js/giochi/cavalli-pista.js.
// Gli spalti con il pubblico sono quelli della Schedina (js/giochi/schedina-stadio.js). Tutto è fatto a pezzi uguali che si ripetono: sembra infinito ed è sempre lo stesso.
const IPPO = { pezzo: 12, bosco: 40, cime: 90 }; // quanto è lungo un tratto di pista, di bosco, di montagne
// di giorno con il tema chiaro, all’imbrunire sotto i fari con quello scuro
const IPPO_LUCE = {
  giorno: {
    alto: '#5b9bd8',
    basso: '#dcebf7',
    neve: '#c3d1e2',
    cime: '#b9cbe0',
    luce: { sole: [0.86, 0.79, 0.68], cielo: [0.34, 0.39, 0.47], terra: [0.24, 0.26, 0.31] },
    buio: 0.5,
    soffio: [1, 1, 1],
  },
  sera: {
    alto: '#0d1430',
    basso: '#4a5688',
    neve: '#a9b8d6',
    cime: '#8597c4',
    luce: { sole: [0.66, 0.62, 0.56], cielo: [0.13, 0.16, 0.26], terra: [0.09, 0.1, 0.16] },
    buio: 0.6,
    soffio: [0.82, 0.86, 0.97],
  },
};
/* IL FOGLIO, 1024 × 1024: la neve battuta, i numeri, il traguardo, i cartelloni */
const ippoFoglio = () => {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    dado = dadoSuo(31);
  c.width = c.height = 1024;
  // neve battuta: le strisce della macchina, più chiare e più scure ogni tre metri, e le impronte
  for (let i = 0; i < 4; i++) {
    x.fillStyle = i % 2 ? '#d3dfec' : '#c2d1e2';
    x.fillRect(i * 256, 0, 257, 512);
  }
  for (let i = 0; i < 128; i++) {
    x.fillStyle = i % 2 ? '#9fb4cf38' : '#ffffff30';
    x.fillRect(0, i * 4, 1024, 2);
  }
  for (let i = 0; i < 900; i++) {
    const [a, b, r] = [dado() * 1024, dado() * 512, 3 + dado() * 4];
    x.fillStyle = '#6f8bb040';
    x.beginPath();
    x.ellipse(a, b, r * 1.5, r * 0.7, 0, 0, 7);
    x.fill();
    x.fillStyle = '#ffffff60';
    x.beginPath();
    x.ellipse(a - r * 1.2, b, r, r * 0.6, 0, 0, 7);
    x.fill();
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#111';
  x.font = '800 104px Inter, system-ui, sans-serif';
  for (let k = 0; k < 8; k++) x.fillText(k + 1, k * 128 + 64, 584);
  // il traguardo
  x.fillStyle = '#c8232c';
  x.fillRect(0, 640, 1024, 128);
  for (let i = 0; i < 32; i++)
    for (const j of [0, 1, 6, 7]) {
      x.fillStyle = (i + j) % 2 ? '#17171a' : '#fff';
      if (i < 8 || i > 23) x.fillRect(i * 32, 640 + j * 16, 32, 16);
    }
  x.fillStyle = '#fff';
  x.font = '800 92px Inter, system-ui, sans-serif';
  x.fillText('ARRIVO', 512, 708);
  ST_SPONSOR.forEach(([t, k], i) => {
    const [X, Y] = [(i % 2) * 512, 768 + (i >> 1) * 64];
    x.fillStyle = k;
    x.fillRect(X, Y, 512, 64);
    x.fillStyle = '#fff';
    x.font = '800 40px Inter, system-ui, sans-serif';
    x.fillText(t, X + 256, Y + 34, 480);
  });
  return c;
};
// un abete: cinque giri di rami, verdi sotto e bianchi dove si è posata la neve
const ippoAbete = (f, x, y, z, s, dado) => {
  const verdi = [0.02 + dado() * 0.015, 0.07 + dado() * 0.03, 0.05, 0],
    neve = [0.8, 0.85, 0.92, 0],
    giro = dado() * 6,
    lati = 9,
    anello = (r, h, c, su) => {
      const da = f.p.length / 3;
      for (let i = 0; i <= lati; i++) {
        const g = giro + (i / lati) * 2 * Math.PI,
          q = r * (i % 2 ? 1 : 0.86);
        f.p.push(x + Math.cos(g) * q * s, y + h * s, z + Math.sin(g) * q * s);
        f.n.push(Math.cos(g) * 0.8, su, Math.sin(g) * 0.8);
        f.u.push(0, 0);
        f.c.push(...c);
      }
      return da;
    },
    unisci = (a, b) => {
      for (let i = 0; i < lati; i++) f.i.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1);
    };
  unisci(anello(0.09, 0, [0.06, 0.035, 0.02, 0], 0), anello(0.08, 0.7, [0.06, 0.035, 0.02, 0], 0));
  for (let k = 0; k < 5; k++) {
    const h = 0.45 + k * 0.5,
      r = 0.98 - k * 0.185,
      meta = r * 0.6;
    unisci(anello(r * 0.35, h + 0.1, verdi, -0.8), anello(r, h - 0.05, verdi, -0.2));
    unisci(anello(r, h - 0.05, verdi, 0.3), anello(meta, h + 0.3, verdi, 0.5));
    unisci(anello(meta * 1.12, h + 0.27, neve, 0.7), anello(k === 4 ? 0.01 : 0.1, h + 0.78, neve, 0.6));
  }
};
// un pendio fatto di quadrati: alto(x, z) dice quanto sale, tinta di che colore è; nudo = facce piatte, come la roccia
const ippoPendio = (x0, x1, z0, z1, nx, nz, alto, tinta, nudo) => {
  const f = Forma.nuova(),
    X = i => x0 + ((x1 - x0) * i) / nx,
    Z = j => z0 + ((z1 - z0) * j) / nz,
    P = (i, j) => [X(i), alto(X(i), Z(j), i, j), Z(j)],
    norma = (a, b, c) => {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        l = Math.hypot(...m) * (m[1] < 0 ? -1 : 1) || 1;
      return m.map(q => q / l);
    },
    metti = (p, n, c) => {
      f.p.push(...p);
      f.n.push(...n);
      f.u.push(0, 0);
      f.c.push(...c);
    };
  if (!nudo) {
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const p = P(i, j);
        metti(p, norma(p, P(i, j + 1), P(i + 1, j)), tinta(p));
      }
    Forma.griglia(f, nz, nx);
    return f;
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i, j + 1), P(i + 1, j + 1)];
      for (const t of (i + j) % 2
        ? [
            [a, c, b],
            [b, c, d],
          ]
        : [
            [a, c, d],
            [a, d, b],
          ]) {
        // prettier-ignore
        const n = norma(...t),
          k = tinta([0, 1, 2].map(q => (t[0][q] + t[1][q] + t[2][q]) / 3), n);
        for (const p of t) {
          f.i.push(f.p.length / 3);
          metti(p, n, k);
        }
      }
    }
  return f;
};
// le cime: si ripetono ogni 90 metri, quindi sono somme di onde che ci stanno dentro intere
const ippoCime = (alte, seme) => {
  const G = (2 * Math.PI) / IPPO.cime,
    dado = dadoSuo(seme),
    fasi = Array.from({ length: 6 }, () => dado() * 7),
    scarti = Array.from({ length: 45 }, () => [0, 1, 2, 3, 4, 5, 6].map(() => dado() - 0.5)),
    cresta = x =>
      0.62 +
      0.3 * Math.sin(2 * G * x + fasi[0]) +
      0.24 * Math.abs(Math.sin(1.5 * 2 * G * x + fasi[1])) +
      0.16 * Math.sin(5 * G * x + fasi[2]) +
      0.1 * Math.sin(11 * G * x + fasi[3]);
  return ippoPendio(
    -IPPO.cime / 2,
    IPPO.cime / 2,
    0,
    18,
    45,
    6,
    (x, z, i, j) => {
      const q = 1 - z / 18;
      return alte * (cresta(x) * q ** 1.25 + (j && j < 6 ? scarti[i % 45][j] * 0.16 : 0));
    },
    ([, y], n) => (n[1] > 0.55 || y > alte * 0.72 ? [0.78, 0.84, 0.92, 0] : [0.2, 0.25, 0.34, 0]),
    true,
  );
};
const ippoBosco = seme => {
  const dado = dadoSuo(seme),
    alto = (x, z) => 0.035 * -z + Math.sin((x / IPPO.bosco) * 4 * Math.PI) * 0.25 * Math.min(1, -z / 6),
    f = ippoPendio(-IPPO.bosco / 2, IPPO.bosco / 2, -34, 0, 16, 10, alto, () => [0.74, 0.8, 0.88, 0]),
    alberi = Forma.nuova();
  for (let i = 0; i < 26; i++) {
    const x = (dado() - 0.5) * IPPO.bosco,
      z = -7 - (i % 3) * 5.5 - dado() * 4.5;
    ippoAbete(alberi, x, alto(x, z) - 0.05, z, 1.1 + dado() * 0.9, dado);
  }
  return Forma.insieme(f, alberi);
};
// un tratto di bordo pista: staccato di plastica bianca, paletti e una bandierina
const ippoBordo = () => {
  const bianco = [0.86, 0.88, 0.92, 0],
    L = [];
  for (const y of [0.92, 0.6]) L.push(stSposta(Forma.scatola(IPPO.pezzo, y > 0.8 ? 0.1 : 0.05, 0.07, 0.024, 1), 0, y, 0));
  for (let i = 0; i < 5; i++) L.push(stTrave((i - 2) * 2.4, 0.46, 0, 0.06, 0.92, 0.06, bianco));
  for (const f of L) for (let i = 0; i < f.c.length; i += 4) [0, 1, 2, 3].forEach(k => (f.c[i + k] = bianco[k]));
  return Forma.insieme(...L);
};
const ippoBandiera = () => {
  const f = Forma.insieme(stTrave(0, 1.6, 0, 0.045, 3.2, 0.045, [0.5, 0.52, 0.56, 0])),
    b = ippoPendio(0, 1.1, -0.01, 0.01, 6, 1, () => 0, () => [1, 1, 1, 1]); // prettier-ignore
  // la stoffa, un’onda ferma: da lontano basta
  for (let i = 0; i < b.p.length; i += 3) {
    const [x, z] = [b.p[i], b.p[i + 2]];
    b.p[i + 1] = 2.8 + (z > 0 ? 0.33 : -0.33) * (1 - x * 0.35);
    b.p[i + 2] = Math.sin(x * 5) * 0.07;
    b.n.splice(i, 3, -0.35 * Math.cos(x * 5), 0.25, 0.9);
  }
  return Forma.insieme(f, b);
};
/* LE GABBIE: un divisorio tra un cavallo e l’altro, e per ognuno due sportelli che si aprono di scatto */
const ippoGabbia = () => {
  const verde = [0.015, 0.13, 0.075, 0],
    bianco = [0.82, 0.84, 0.86, 0],
    L = [
      stTrave(1.45, 1.1, 0, 0.1, 2.2, 0.1, verde),
      stTrave(-1.15, 1.1, 0, 0.1, 2.2, 0.1, verde),
      stTrave(0.15, 2.16, 0, 2.7, 0.1, 0.08, verde),
    ];
  for (const y of [0.45, 0.85]) L.push(stTrave(0.15, y, 0, 2.5, 0.05, 0.05, bianco));
  return Forma.insieme(...L);
};
const ippoSportello = () => {
  const verde = [0.02, 0.17, 0.095, 0],
    L = [];
  for (const y of [0.55, 0.9, 1.3]) L.push(stTrave(0, y, 0.22, 0.045, 0.05, 0.42, verde));
  for (const z of [0.02, 0.22, 0.42]) L.push(stTrave(0, 0.92, z, 0.04, 0.8, 0.04, verde));
  return Forma.insieme(...L);
};
const ippoForme = s => {
  const dado = dadoSuo(4242);
  s.foglio(ippoFoglio());
  return Object.fromEntries(
    Object.entries({
      cavallo: cavPelle(senzaVetro ? 0.7 : 1),
      cavalloOmbra: cavPelle(0.55),
      numero: cavNumeroForma(),
      piano: Forma.piano(0.5),
      disco: Forma.tubo([[-1, 0, 0.01], [-0.9, 0, 0.3], [0, 0, 0.5], [0.9, 0, 0.3], [1, 0, 0.01]], [1, 1, 1, 1], { giri: 14, passi: 8 }), // prettier-ignore
      pannello: stPannello(1, 1),
      cime: ippoCime(15, 5),
      lontane: ippoCime(25, 11),
      bosco: ippoBosco(3),
      bordo: ippoBordo(),
      bandiera: ippoBandiera(),
      palo: stTrave(0, 0.5, 0, 0.1, 1, 0.1, [1, 1, 1, 1]),
      gabbia: ippoGabbia(),
      sportello: ippoSportello(),
      gradoni: stGradoni(),
      gente0: stGente(0, dado),
      gente1: stGente(1, dado),
    }).map(([k, f]) => [k, s.forma(f)]),
  );
};
/* Tutto quello che non è un cavallo, intorno al punto x dove guarda la ripresa. n quanti cavalli, L dov’è il traguardo, t i secondi dal via,
   salta quanto salta il pubblico, vede quanto si vede di largo, poco = TV lenta: solo l’essenziale */
const ippoFermo = (F, { x, n, L, t, ora, salta, vede, a, luce, poco }) => {
  const cose = [],
    mezza = (n * CORSIA) / 2,
    bordo = -mezza - 0.45,
    metti = (f, p, scala, col, altro) =>
      cose.push({ f, m: Mat.da(FERMO3, p, scala), c: typeof col === 'string' ? lineare(col) : col || [1, 1, 1], piatto: 1, lucido: 0.05, ...altro }), // prettier-ignore
    ripeti = (passo, quanto, f) => {
      for (let i = Math.floor((x - quanto) / passo + 0.5); i <= (x + quanto) / passo + 0.5; i++) f(i * passo, i);
    };
  // la neve fresca intorno, poi la pista battuta
  metti(F.piano, [x, -0.02, 0], [170, 1, 90], luce.neve);
  ripeti(IPPO.pezzo, vede * 0.7 + 4, X =>
    metti(F.piano, [X, 0, 0], [IPPO.pezzo, 1, mezza * 2 + 0.5], luce.neve, { q: [0, 0, 1, 0.5] }),
  );
  // le montagne stanno lontane: seguono in parte la ripresa, così scorrono piano
  ripeti(IPPO.cime, 120, X => metti(F.cime, [X, -1.5, -62], [1, 1, 1]));
  if (!poco) ripeti(IPPO.cime, 160, X => metti(F.lontane, [X + 40, -1.5, -88], [1, 1, 1]));
  ripeti(IPPO.bosco, poco ? 32 : 58, X => metti(F.bosco, [X, -0.03, bordo - 1.6], [1, 1, 1]));
  ripeti(IPPO.pezzo, vede * 0.8 + 6, (X, i) => {
    metti(F.bordo, [X, 0, bordo], [1, 1, 1], null, { piatto: poco ? 1 : 0 });
    for (const q of [-1, 1]) {
      const k = (((i * 2 + (q > 0 ? 1 : 0)) * 3) % 8 + 8) % 8; // prettier-ignore
      metti(F.pannello, [X + q * 3, 0.02, bordo - 0.75], [5.4, 0.68, 1], null, { q: [(k % 2) * 0.5, (768 + (k >> 1) * 64) / 1024, 0.5, 0.0625], su: 1 }); // prettier-ignore
    }
    if (!poco) metti(F.bandiera, [X, 0, bordo - 0.95], [1, 1, 1], CAV_COLORI[((i % 8) + 8) % 8]);
  });
  // quando la ripresa guarda indietro lungo la pista si vedono il bosco dall’altra parte e le montagne in fondo
  if (a > 0.36 && !poco) {
    const gira = (g, p) => Mat.da(Mat.giro([0, 1, 0], g), p);
    ripeti(
      IPPO.bosco,
      58,
      X => X < x && cose.push({ f: F.bosco, m: gira(Math.PI, [X, -0.03, mezza + 15]), piatto: 1, lucido: 0.05 }),
    );
    for (const z of [-0.5, 0.5])
      cose.push({ f: F.cime, m: gira(Math.PI / 2, [x - 78, -1.5, z * IPPO.cime]), piatto: 1, lucido: 0.05 });
    if (x < 30) cose.push({ f: F.bosco, m: gira(Math.PI / 2, [-26, -0.03, 6]), piatto: 1, lucido: 0.05 });
  }
  // le tribune, alla partenza e sul rettilineo d’arrivo
  for (const X of [-1.5, -0.5, 0.5].map(i => i * ST_PEZZO).concat([-3, -2, -1, 0, 1].map(i => L + 4 + i * ST_PEZZO))) {
    if (Math.abs(X - x) > vede + 16) continue;
    metti(F.gradoni, [X, 0.1, bordo - 2.3], [1, 1, 1]);
    for (const k of poco ? [0] : [0, 1])
      metti(F['gente' + k], [X, 0.1 + salta * 0.16 * Math.abs(Math.sin(ora * 7.5 + k * 1.9 + X)), bordo - 2.3], [1, 1, 1], k ? '#c4423c' : '#3c6cc4'); // prettier-ignore
  }
  // paletti rossi dal lato di chi guarda: danno la velocità
  ripeti(6, vede * 0.6 + 2, X => metti(F.palo, [X, 0, mezza + 0.5], [0.6, 0.34, 0.6], '#d8323a', { piatto: poco ? 1 : 0 }));
  if (x < vede + 6) {
    metti(F.piano, [1.62, 0.006, 0], [0.1, 1, mezza * 2], '#c8232c');
    const apre = t > 0 ? Math.min(1, t / 0.13) * 1.8 : 0;
    for (let k = 0; k <= n; k++) metti(F.gabbia, [0, 0, k * CORSIA - mezza], [1, 1, 1], null, { piatto: 0 });
    for (let k = 0; k < n; k++)
      for (const l of [-1, 1])
        cose.push({ f: F.sportello, m: Mat.da(Mat.giro([0, 1, 0], l > 0 ? Math.PI - apre : apre), [1.45, 0, (k + (l > 0 ? 1 : 0)) * CORSIA - mezza - l * 0.05]), c: [1, 1, 1] }); // prettier-ignore
  }
  if (x > L - vede - 6) {
    // il muso taglia il traguardo un metro più avanti del centro del cavallo
    const X = L + CAV_MUSO;
    const lati = Math.round((mezza * 2) / 0.35);
    for (let i = 0; i < lati; i++)
      for (const j of [0, 1])
        metti(F.piano, [X + (j - 0.5) * 0.3, 0.008, -mezza + (i + 0.5) * ((mezza * 2) / lati)], [0.3, 1, (mezza * 2) / lati], (i + j) % 2 ? '#17171a' : '#f4f4f6'); // prettier-ignore
    for (const l of [-1, 1]) metti(F.palo, [X + l * 2.6, 0, bordo - 0.35], [1, 3.35, 1], '#e9ebf0', { piatto: 0 });
    metti(F.pannello, [X, 2.35, bordo - 0.28], [5.4, 0.95, 1], null, { q: [0, 0.625, 1, 0.125], su: 1 });
    metti(F.palo, [X, 0, mezza + 0.3], [0.5, 0.95, 0.5], '#c8232c', { piatto: 0 });
  }
  return cose;
};
