// Il bersaglio delle freccette, uguale sulla TV e sul telefono: misure, quanto vale un punto, disegno del bersaglio e della freccetta.
// Le misure sono quelle della World Darts Federation, in millimetri dal centro. x va a destra, y in alto, z verso chi guarda.
const Bersaglio = (() => {
  const NUMERI = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5],
    // fino a dove arrivano: centro, 25, spicchio dentro, triplo, spicchio fuori, doppio, bordo nero
    RAGGI = [6.35, 15.9, 99.4, 107.4, 162, 170, 225.5],
    FILO = 1.3, // quanto sta lontana la punta da un filo
    BORDO = 212, // le freccette fuori dai punti si piantano al massimo qui
    GRADI = 180 / Math.PI;
  // in quale anello e in quale spicchio
  const dove = (x, y) => {
    const r = Math.hypot(x, y),
      a = (Math.atan2(x, y) * GRADI + 360) % 360;
    return { r, a, anello: RAGGI.findIndex(k => r <= k), i: Math.floor((a + 9) / 18) % 20 };
  };
  // { n: numero (0 fuori, 25 il centro), m: 1 singolo, 2 doppio, 3 triplo, p: punti }. Il centro rosso è il doppio di 25
  const vale = (x, y) => {
    const { anello, i } = dove(x, y);
    if (anello === 0) return { n: 25, m: 2, p: 50 };
    if (anello === 1) return { n: 25, m: 1, p: 25 };
    if (anello < 0 || anello > 5) return { n: 0, m: 0, p: 0 };
    const n = NUMERI[i],
      m = { 3: 3, 5: 2 }[anello] || 1;
    return { n, m, p: n * m };
  };
  // dove si pianta davvero. Come su un bersaglio vero il filo sposta la punta: resta nello stesso spicchio, ma si vede bene da che parte è
  const posa = (x, y) => {
    let { r, a, anello, i } = dove(x, y);
    if (anello < 0) anello = 6;
    const lo = anello ? RAGGI[anello - 1] + FILO : 0,
      hi = anello === 6 ? BORDO : RAGGI[anello] - FILO;
    r = Math.min(hi, Math.max(lo, r));
    if (anello > 1 && anello < 6) {
      const largo = 9 - Math.asin(FILO / r) * GRADI,
        d = ((a - i * 18 + 540) % 360) - 180;
      a = i * 18 + Math.max(-largo, Math.min(largo, d));
    }
    return [r * Math.sin(a / GRADI), r * Math.cos(a / GRADI)].map(v => Math.round(v * 10) / 10);
  };
  const corto = d => (!d.n ? 'Fuori' : d.n === 25 ? (d.m === 2 ? 'Bull' : '25') : `${['', '', 'D', 'T'][d.m]}${d.n}`),
    nome = d =>
      !d.n ? 'Fuori' : d.n === 25 ? (d.m === 2 ? 'Centro' : 'Venticinque') : `${['', '', 'Doppio ', 'Triplo '][d.m]}${d.n}`;
  // il centro di un settore: dove mirare per prenderlo
  const mira = (n, m) => {
    if (n === 25) return m === 2 ? [0, 0] : [0, 11];
    const a = (NUMERI.indexOf(n) * 18) / GRADI,
      r = { 1: 134, 2: 166, 3: 103.4 }[m];
    return [r * Math.sin(a), r * Math.cos(a)];
  };

  /* come chiudere: la strada più corta, e tra quelle corte la più comoda. doppia: l'ultima deve essere un doppio */
  const TUTTE = [];
  for (let n = 1; n < 21; n++) for (const m of [1, 2, 3]) TUTTE.push({ n, m, p: n * m });
  TUTTE.push({ n: 25, m: 1, p: 25 }, { n: 25, m: 2, p: 50 });
  const COMODI = { 20: 0, 16: 0, 18: 1, 12: 1, 10: 1, 8: 1, 4: 2, 14: 2, 6: 2, 2: 2 },
    peso = d => (d.n === 25 ? 5 + 2 * d.m : (d.m === 3 ? 3 + (20 - d.n) * 0.4 : d.m === 2 ? 7 : 1) + (20 - d.n) * 0.05),
    ultima = (d, doppia) => (doppia || d.m === 2 ? (d.n === 25 ? 6 : (COMODI[d.n] ?? 3)) : peso(d)),
    fatte = {};
  const chiudi = (resta, frecce, doppia) => {
    const k = `${resta}.${frecce}.${doppia ? 1 : 0}`;
    if (k in fatte) return fatte[k];
    let best = null,
      costo = 1e9;
    for (let quante = 1; quante <= frecce && !best; quante++) {
      const prova = (manca, L, c) => {
        if (c >= costo) return;
        for (const d of TUTTE) {
          const dopo = manca - d.p;
          if (L.length === quante - 1) {
            if (dopo || (doppia && d.m !== 2)) continue;
            const t = c + ultima(d, doppia);
            if (t < costo) [best, costo] = [[...L, d], t];
          } else if (dopo > 0 && !(L.length && d.p > L.at(-1).p)) prova(dopo, [...L, d], c + peso(d));
        }
      };
      if (resta <= quante * 60) prova(resta, [], 0);
    }
    return (fatte[k] = best);
  };

  /* disegno */
  const INK = '#1d1545',
    NERO = '#3a2d78',
    CREMA = '#fffaf0',
    ROSSO = '#ff4b3e',
    VERDE = '#3fc46a',
    ANELLO = '#5a3fb8';
  const settore = (c, i, da, a) => {
    const t0 = ((i * 18 - 99) * Math.PI) / 180,
      t1 = t0 + Math.PI / 10;
    c.beginPath();
    c.arc(0, 0, a, t0, t1);
    c.arc(0, 0, da, t1, t0, true);
    c.closePath();
  };
  // il bersaglio intero, una volta sola: lato in punti veri, mm quanti millimetri ci stanno in larghezza
  const dipingi = (tela, lato, mm = 456) => {
    tela.width = tela.height = lato;
    const c = tela.getContext('2d'),
      s = lato / mm;
    c.setTransform(s, 0, 0, s, lato / 2, lato / 2);
    const giro = (r, col) => {
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.fillStyle = col;
      c.fill();
    };
    giro(225.5, INK);
    giro(213, ANELLO);
    giro(175, INK);
    for (let i = 0; i < 20; i++) {
      const pari = i % 2 === 0;
      for (const [da, a, col] of [
        [15.9, 99.4, pari ? NERO : CREMA],
        [99.4, 107.4, pari ? ROSSO : VERDE],
        [107.4, 162, pari ? NERO : CREMA],
        [162, 170, pari ? ROSSO : VERDE],
      ]) {
        settore(c, i, da, a);
        c.fillStyle = col;
        c.fill();
      }
    }
    giro(15.9, VERDE);
    giro(6.35, ROSSO);
    // i fili: tutti dello stesso contorno blu notte
    c.lineWidth = Math.max(1.7, 1.6 / s);
    c.strokeStyle = INK;
    for (const r of RAGGI.slice(0, 6)) {
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const t = ((i * 18 + 9) * Math.PI) / 180;
      c.beginPath();
      c.moveTo(15.9 * Math.sin(t), -15.9 * Math.cos(t));
      c.lineTo(174 * Math.sin(t), -174 * Math.cos(t));
      c.stroke();
    }
    // i numeri, col carattere dell’insegna
    c.font = '27px Insegna, Inter, system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 7;
    c.fillStyle = '#fff';
    NUMERI.forEach((n, i) => {
      const t = (i * 18 * Math.PI) / 180,
        x = 194 * Math.sin(t),
        y = -194 * Math.cos(t) + 1.6;
      c.strokeText(n, x, y);
      c.fillText(n, x, y);
    });
  };
  // accende il settore preso
  const accendi = (c, d, i, forza = 1) => {
    c.save();
    c.globalAlpha = forza;
    c.fillStyle = '#ffc51f';
    c.strokeStyle = INK;
    c.lineWidth = 2.6;
    const zone =
      d.n === 25
        ? [d.m === 2 ? [0, 6.35] : [6.35, 15.9]]
        : [{ 3: [99.4, 107.4], 2: [162, 170] }[d.m] || (d.r < 99.4 ? [15.9, 99.4] : [107.4, 162])];
    for (const [da, a] of zone) {
      if (d.n === 25) {
        c.beginPath();
        c.arc(0, 0, a, 0, 7);
        if (da) c.arc(0, 0, da, 7, 0, true);
      } else settore(c, i, da, a);
      c.fill();
      c.stroke();
    }
    c.restore();
  };

  /* la freccetta, dove sta nello spazio. punta: dov'è la punta [x, y, z]; coda: la direzione verso la coda, lunga uno; rulla: quanto è girata;
     vista(x, y, z) → [X, Y, ingrandimento]. Si disegna dalla punta alla coda, che è la parte più vicina a chi guarda */
  const G = 1.18, // un po' più grande del vero, per chi guarda dal divano
    CORPO = [
      // [da, a, raggio all'inizio, raggio alla fine, colore, colore dalla parte in ombra]
      [0, 30, 0.6, 1.5, '#fffaf0', '#c9c3e6'],
      [30, 36, 2.4, 3.8, '#ffc51f', '#e09000'],
      [36, 76, 4, 4, '#ffc51f', '#e09000'],
      [76, 82, 3.8, 2.6, '#ffc51f', '#e09000'],
      [82, 128, 2.5, 2.1, '#5a3fb8', '#3a2d78'],
    ];
  const croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unita = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(x => x / l);
    };
  const tinta = (hex, k) => {
    // k da -1 (nero) a 1 (bianco)
    const n = parseInt(hex.slice(1), 16),
      f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };
  const freccia = (c, { punta, coda, rulla = 0.6, col = '#e3262e' }, vista) => {
    if (col === '#7a6a58') col = '#a8551c'; // il marrone degli avatar, più acceso: sul bersaglio si perdeva
    const su = Math.abs(coda[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0],
      u = unita(croce(su, coda)),
      v = croce(coda, u),
      // un punto della freccetta: lungo l'asse, e di lato
      p = (l, a = 0, b = 0) => vista(...[0, 1, 2].map(i => punta[i] + G * (coda[i] * l + u[i] * a + v[i] * b)));
    const pezzi = CORPO.map(([da, a, r0, r1, chiaro, scuro]) => {
      const A = p(da),
        B = p(a),
        l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      // n: di lato. La luce sta in alto a sinistra: dall'altra parte c'è una striscia d'ombra
      return {
        da,
        a,
        A,
        B,
        chiaro,
        scuro,
        l,
        r0,
        n: [(A[1] - B[1]) / l, (B[0] - A[0]) / l],
        w0: r0 * G * A[2],
        w1: r1 * G * B[2],
      };
    });
    // le quattro alette: prima quelle dietro
    const ali = [0, 1, 2, 3]
      .map(k => {
        const t = rulla + (k * Math.PI) / 2,
          x = Math.cos(t),
          y = Math.sin(t),
          alette = [
            [102, 1.5],
            [118, 19],
            [142, 21],
            [152, 13],
            [150, 0],
          ].map(([l, h]) => p(l, x * h, y * h)),
          // quanto guarda la luce
          n = [0, 1, 2].map(i => -y * u[i] + x * v[i]);
        return { alette, vicino: alette[2][2], lume: Math.abs(n[0] * 0.45 + n[1] * 0.75 + n[2] * 0.35) };
      })
      .sort((a, b) => a.vicino - b.vicino);
    const fusto = ({ A, B, n: [nx, ny], w0, w1 }, da = -1, a = 1) => {
      c.beginPath();
      c.moveTo(A[0] + nx * w0 * da, A[1] + ny * w0 * da);
      c.lineTo(B[0] + nx * w1 * da, B[1] + ny * w1 * da);
      c.lineTo(B[0] + nx * w1 * a, B[1] + ny * w1 * a);
      c.lineTo(A[0] + nx * w0 * a, A[1] + ny * w0 * a);
      c.closePath();
    };
    const ala = L => {
      const [a, b, d, e, f] = L;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0], b[1]);
      for (const q of [d, e, f]) c.lineTo(q[0], q[1]);
      c.closePath();
    };
    // prima il contorno di tutto, poi i colori: resta solo la riga di fuori
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = INK;
    for (const x of pezzi) {
      fusto(x);
      c.lineWidth = 5 * x.B[2];
      c.stroke();
    }
    for (const x of pezzi) {
      fusto(x);
      c.fillStyle = x.chiaro;
      c.fill();
      const giu = x.n[0] + x.n[1] > 0;
      fusto(x, giu ? 0.25 : -1, giu ? 1 : -0.25);
      c.fillStyle = x.scuro;
      c.fill();
      // le righe dell'impugnatura
      if (x.da === 36 && x.l > 8 * x.B[2])
        for (let k = 1; k < 6; k++) {
          const q = p(x.da + ((x.a - x.da) * k) / 6),
            z = x.r0 * G * q[2];
          c.lineWidth = 1.7 * q[2];
          c.beginPath();
          c.moveTo(q[0] + x.n[0] * z, q[1] + x.n[1] * z);
          c.lineTo(q[0] - x.n[0] * z, q[1] - x.n[1] * z);
          c.stroke();
        }
    }
    for (const { alette, lume } of ali) {
      ala(alette);
      c.lineWidth = 5 * alette[2][2];
      c.stroke();
      c.fillStyle = tinta(col, lume > 0.5 ? 0 : -0.24);
      c.fill();
    }
  };
  // l'ombra sul bersaglio: si allontana dalla freccetta finché vola, e la raggiunge quando si pianta
  const ombra = (c, { punta, coda }, vista) => {
    const a = l => {
      const [x, y, z] = [0, 1, 2].map(i => punta[i] + G * coda[i] * l);
      return vista(x + z * 0.34, y - z * 0.46, 0);
    };
    const lontana = Math.min(1, punta[2] / 420),
      A = a(0),
      B = a(108),
      F = a(130);
    c.save();
    c.globalAlpha = 0.32 * (1 - lontana * 0.7);
    c.lineCap = 'round';
    c.strokeStyle = c.fillStyle = INK;
    c.beginPath();
    c.moveTo(A[0], A[1]);
    c.lineTo(B[0], B[1]);
    c.lineWidth = 6 * (1 + lontana);
    c.stroke();
    c.beginPath();
    c.arc(F[0], F[1], 17 * (1 + lontana * 0.6), 0, 7);
    c.fill();
    c.restore();
  };
  // come sta una freccetta piantata: la coda un po' in su, ognuna diversa ma sempre uguale a sé stessa
  const posizione = (x, y, scossa = 0) => {
    const k = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1,
      alza = 0.2 + k * 0.1 + scossa,
      gira = (k - 0.5) * 0.24;
    return { punta: [x, y, 0], coda: unita([Math.sin(gira), Math.sin(alza), Math.cos(alza)]), rulla: 0.35 + k * 1.1 };
  };
  return {
    NUMERI,
    RAGGI,
    TINTE: { nero: NERO, crema: CREMA, rosso: ROSSO, verde: VERDE, fuori: ANELLO },
    dove,
    vale,
    posa,
    corto,
    nome,
    mira,
    chiudi,
    dipingi,
    accendi,
    freccia,
    ombra,
    posizione,
    unita,
  };
})();
