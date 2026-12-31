// Il tabellone dell’oca: caselle, oche, dadi e ripresa. Le regole stanno in js/giochi/oca.js, il disegno di base in js/tv/scena.js.
// Oca.box resta sempre lo stesso anche se la pagina si ridisegna. Se il computer non ce la fa c’è una versione piatta.
const OCA_TIPI = {
  // colore della casella, icona, come si chiama il tipo
  beve: ['#ffa92e', 'beer', 'Si beve'],
  scegli: ['#4db8ff', 'megaphone', 'Decidi tu'],
  sfida: ['#ff6a58', 'swords', 'Sfida'],
  confessa: ['#c79bff', 'message-circle', 'Confessa'],
  regola: ['#fffaf0', 'gavel', 'Nuova regola'],
  muovi: ['#3fd077', 'footprints', 'Ci si muove'],
  fissa: ['#ff8db4', 'flag', 'Casella speciale'],
};
const OCA_FISSE = {
  oca: 'bird',
  taxi: 'car',
  after: 'cloud-moon',
  fila: 'timer',
  auto: 'milestone',
  posto: 'ban',
  ex: 'smartphone',
  arrivo: 'house',
};
const ocaColore = x => (x.p === 'oca' || x.p === 'arrivo' ? '#ffd84d' : OCA_TIPI[x.k][0]),
  ocaIcona = x => (x.p ? OCA_FISSE[x.p] : OCA_TIPI[x.k][1]);
/* DOVE STANNO LE CASELLE: una spirale che parte in basso a sinistra e finisce al centro. L’arrivo occupa tutto il posto che resta. */
const OCA_LATI = { 50: [9, 6], 30: [8, 4] },
  CASA = [1.36, 1.5], // larghezza e profondità di una casella
  PASSO = [1.45, 1.63];
const ocaPosti = n => {
  const [w, h] = OCA_LATI[n],
    L = [];
  let [x0, x1, y0, y1] = [0, w - 1, 0, h - 1];
  while (x0 <= x1 && y0 <= y1) {
    for (let x = x0; x <= x1; x++) L.push([x, y0]);
    for (let y = y0 + 1; y <= y1; y++) L.push([x1, y]);
    if (y1 > y0) for (let x = x1 - 1; x >= x0; x--) L.push([x, y1]);
    if (x1 > x0) for (let y = y1 - 1; y > y0; y--) L.push([x0, y]);
    x0++;
    x1--;
    y0++;
    y1--;
  }
  const qui = ([x, y]) => ({ x: (x - (w - 1) / 2) * PASSO[0], z: ((h - 1) / 2 - y) * PASSO[1], w: CASA[0] }),
    r = [{ ...qui([-1, 0]), via: 1 }, ...L.slice(0, n - 1).map(qui)],
    resto = L.slice(n - 1).map(qui),
    a = Math.min(...resto.map(p => p.x)),
    b = Math.max(...resto.map(p => p.x));
  return [...r, { x: (a + b) / 2, z: resto[0].z, w: b - a + CASA[0] }];
};
const OCA_OCCHIO = [0.875, 0.484]; // da che altezza si guarda il tabellone
const OCA_H = 0.2; // quanto è alta una casella
// l’oca: corpo, collo e testa del colore di chi gioca; becco, zampe e occhi sempre uguali
const ocaForma = cappello => {
  const mio = [1, 1, 1, 1],
    becco = [1, 0.25, 0.01, 0],
    nero = [0.012, 0.0075, 0.06, 0],
    rosso = [1, 0.07, 0.045, 0],
    di = (f, z) => {
      for (let i = 2; i < f.p.length; i += 3) f.p[i] += z;
      return f;
    },
    pezzi = [
      Forma.tubo(
        [
          [-0.58, 0.53, 0.004],
          [-0.44, 0.45, 0.07],
          [-0.27, 0.37, 0.17],
          [-0.08, 0.315, 0.25],
          [0.1, 0.31, 0.262],
          [0.25, 0.34, 0.2],
          [0.335, 0.365, 0.1],
          [0.36, 0.375, 0.002],
        ],
        mio,
        { giri: 24, passi: 34 },
      ),
      Forma.tubo(
        [
          [0.08, 0.34, 0.17],
          [0.19, 0.48, 0.135],
          [0.245, 0.62, 0.092],
          [0.26, 0.76, 0.08],
          [0.29, 0.88, 0.09],
        ],
        mio,
        { giri: 18, passi: 18 },
      ),
      Forma.palla([0.32, 0.92, 0], 0.145, mio),
      Forma.tubo(
        [
          [0.42, 0.915, 0.075],
          [0.52, 0.895, 0.055],
          [0.62, 0.88, 0.012],
        ],
        becco,
        { giri: 12, passi: 10, schiaccia: 1.15 },
      ),
    ];
  for (const s of [-1, 1])
    pezzi.push(
      Forma.palla([0.405, 0.955, s * 0.105], 0.024, nero, 8),
      di(
        Forma.tubo(
          [
            [-0.38, 0.42, 0.01],
            [-0.16, 0.37, 0.115],
            [0.08, 0.34, 0.12],
            [0.17, 0.35, 0.01],
          ],
          mio,
          { giri: 12, passi: 12, schiaccia: 0.5 },
        ),
        s * 0.235,
      ),
      di(
        Forma.tubo(
          [
            [-0.02, 0.012, 0.01],
            [0.08, 0.02, 0.05],
            [0.2, 0.012, 0.012],
          ],
          becco,
          { giri: 10, passi: 8, schiaccia: 1.3 },
        ),
        s * 0.11,
      ),
      di(
        Forma.tubo(
          [
            [0.03, 0.02, 0.022],
            [0.02, 0.14, 0.022],
          ],
          becco,
          { giri: 8, passi: 4 },
        ),
        s * 0.11,
      ),
    );
  // la bombetta
  if (cappello)
    pezzi.push(
      Forma.tubo(
        [
          [0.31, 1.0, 0.15],
          [0.305, 1.02, 0.24],
          [0.3, 1.045, 0.23],
          [0.3, 1.055, 0.1],
        ],
        nero,
        { giri: 24, passi: 10 },
      ),
      Forma.tubo(
        [
          [0.3, 1.04, 0.158],
          [0.29, 1.12, 0.156],
        ],
        rosso,
        { giri: 24, passi: 6 },
      ),
      Forma.tubo(
        [
          [0.295, 1.1, 0.15],
          [0.285, 1.2, 0.14],
          [0.275, 1.27, 0.09],
          [0.27, 1.29, 0.01],
        ],
        nero,
        { giri: 24, passi: 12 },
      ),
    );
  return Forma.insieme(...pezzi);
};
/* IL FOGLIO con numero, icona e nome di ogni casella */
const FOGLIO = { w: 300, h: 331, col: 8, righe: 7 };
const ocaFoglio = async R => {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    posti = ocaPosti(R.n);
  c.width = FOGLIO.w * FOGLIO.col;
  c.height = FOGLIO.h * (FOGLIO.righe + 1);
  const foto = {};
  await Promise.all(
    [...new Set([...R.tab.map(i => ocaIcona(TESTI.oca[i])), 'flag'])].map(async k => {
      const i = new Image();
      i.src =
        'data:image/svg+xml,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="#1d1545" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>`,
        );
      await i.decode().catch(() => {});
      foto[k] = i;
    }),
  );
  await document.fonts?.load?.('40px Insegna').catch(() => {});
  const F = (g, s) => `${g} ${s}px ${getComputedStyle(document.body).fontFamily}`,
    // le scritte dell’insegna: bianche col contorno
    grossa = (testo, px, py, s) => {
      x.font = `${s}px Insegna, sans-serif`;
      x.lineJoin = 'round';
      x.lineWidth = s * 0.26;
      x.strokeStyle = '#1d1545';
      x.strokeText(testo, px, py);
      x.fillStyle = '#fff';
      x.fillText(testo, px, py);
      x.fillStyle = '#1d1545';
    };
  x.fillStyle = '#1d1545';
  const pezzo = (px, py, w, h, num, ic, nome) => {
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    grossa(num, px + 24, py + 72, 62);
    if (foto[ic]?.width) x.drawImage(foto[ic], px + w / 2 - 52 + (num ? 14 : 0), py + (num ? 82 : 64), 104, 104);
    x.textAlign = 'center';
    let s = 37;
    const parole = nome.split(' '),
      righe = [''];
    x.font = F(700, s);
    for (const p of parole) {
      const t = (righe.at(-1) + ' ' + p).trim();
      if (x.measureText(t).width > w - 28 && righe.at(-1)) righe.push(p);
      else righe[righe.length - 1] = t;
    }
    while (s > 24 && righe.some(r => x.measureText(r).width > w - 24)) x.font = F(700, --s);
    righe.slice(0, 2).forEach((r, i) => x.fillText(r, px + w / 2, py + h - (righe.length > 1 ? 76 : 56) + i * 39));
  };
  R.tab.forEach((i, k) => {
    const t = TESTI.oca[i];
    if (k + 1 < R.n)
      pezzo((k % FOGLIO.col) * FOGLIO.w, Math.floor(k / FOGLIO.col) * FOGLIO.h, FOGLIO.w, FOGLIO.h, k + 1, ocaIcona(t), t.n);
  });
  // l’arrivo è più largo: sta da solo nell’ultima riga. A destra c’è l’oca con la bombetta
  const lw = Math.round((posti[R.n].w / CASA[0]) * FOGLIO.w);
  x.textAlign = 'left';
  grossa('Arrivo', 60, FOGLIO.righe * FOGLIO.h + 200, 110);
  // la partenza
  pezzo(FOGLIO.w * 6, FOGLIO.righe * FOGLIO.h, FOGLIO.w, FOGLIO.h, '', 'flag', 'Partenza');
  return [c, lw];
};
const ocaQ = (k, n, lw) => {
  const W = FOGLIO.w * FOGLIO.col,
    H = FOGLIO.h * (FOGLIO.righe + 1),
    p =
      k === 0
        ? [FOGLIO.w * 6, FOGLIO.righe * FOGLIO.h, FOGLIO.w]
        : k === n
          ? [0, FOGLIO.righe * FOGLIO.h, lw]
          : [((k - 1) % FOGLIO.col) * FOGLIO.w, Math.floor((k - 1) / FOGLIO.col) * FOGLIO.h, FOGLIO.w];
  return [p[0] / W, p[1] / H, p[2] / W, FOGLIO.h / H];
};
const Oca = {
  box: null,
  s: null,
  per: null, // di quale partita è il tabellone montato
  firma: '',
  mossa: null, // { t0, L: [{ id, via }], poi }
  tiro: null, // { t0, L, poi }
  dadi: [],
  cam: null,
  attesa: 0, // senza animazione: il timer di subito()
  occupato: () => !!(Oca.mossa || Oca.tiro || Oca.attesa),
  monta(R) {
    const posto = $('#ocaCampo');
    if (!posto) return;
    if (!Oca.box || Oca.s?.fine()) {
      Oca.box = document.createElement('div');
      Oca.tela = document.createElement('canvas');
      Oca.nomi = document.createElement('div');
      Oca.nomi.className = 'ocanomi';
      Oca.box.append(Oca.tela, Oca.nomi);
      Oca.s = Scena(Oca.tela);
      Oca.per = null;
      Oca.f = Oca.s && {
        casa: Oca.s.forma(Forma.scatola(CASA[0], OCA_H, CASA[1], 0.07, 3)),
        ponte: Oca.s.forma(Forma.scatola(0.34, 0.1, 0.34, 0.04, 2)),
        oca: Oca.s.forma(ocaForma()),
        statua: Oca.s.forma(ocaForma(1)),
        dado: Oca.s.forma(Dado.forma()),
        piano: Oca.s.forma(Forma.piano(40)),
      };
    }
    if (Oca.box.parentNode !== posto) posto.append(Oca.box);
    if (!Oca.s) return ocaPiatta(R);
    if (Oca.per !== R.id) {
      Object.assign(Oca, { per: R.id, posti: ocaPosti(R.n), firma: '', mossa: null, tiro: null, dadi: [], cam: null });
      const a = Oca.posti[R.n],
        [w, h] = OCA_LATI[R.n];
      Oca.f.arrivo = Oca.s.forma(Forma.scatola(a.w, OCA_H + 0.12, CASA[1], 0.07, 3));
      Oca.f.base = Oca.s.forma(Forma.scatola(w * PASSO[0] + 0.35, 0.3, h * PASSO[1] + 0.35, 0.14, 4));
      Oca.f.via = Oca.s.forma(Forma.scatola(PASSO[0] + 0.5, 0.3, PASSO[1] + 0.35, 0.14, 4));
    }
    const firma = R.tab.join();
    if (firma !== Oca.firma) {
      Oca.firma = firma;
      ocaFoglio(R).then(([c, lw]) => {
        if (Oca.firma !== firma || !Oca.s) return;
        Oca.lw = lw;
        Oca.s.foglio(c);
        Oca.muovi();
      });
    }
    Oca.muovi();
  },
  // un disegno per volta, finché qualcosa si muove
  chiesto: 0,
  ora: 0,
  muovi() {
    Oca.chiesto ||= requestAnimationFrame(Oca.passo);
  },
  passo(ora) {
    Oca.chiesto = 0;
    const R = S.R;
    if (S.view !== 'game' || R?.g !== 'oca' || R.id !== Oca.per || !Oca.box.isConnected) {
      Oca.mossa = Oca.tiro = null;
      return;
    }
    const dt = Math.min(0.05, (ora - Oca.ora) / 1000 || 0.016);
    if (Oca.occupato()) Oca.s.ritmo(dt);
    Oca.ora = ora;
    const ancora = Oca.disegna(R, ora, dt);
    let poi = null;
    if (Oca.tiro && ora - Oca.tiro.t0 > Dado.dura(Oca.tiro.L) + 350) {
      poi = Oca.tiro.poi;
      Oca.tiro = null;
    } else if (Oca.mossa && ora - Oca.mossa.t0 > Oca.mossa.dura + 260) {
      poi = Oca.mossa.poi;
      Oca.mossa = null;
    }
    if (poi) {
      poi();
      render({});
    }
    if (ancora || Oca.occupato()) Oca.muovi();
  },
  // dove sta un’oca ferma: se la casella è affollata si stringono in cerchio
  ferma(R, p) {
    const L = R.ped.filter(x => x.pos === p.pos),
      k = L.indexOf(p),
      q = Oca.posti[p.pos],
      m = L.length,
      fine = p.pos === R.n,
      g = (k / m) * 2 * Math.PI + 0.6,
      r = m > 1 ? (m > 4 ? 0.42 : 0.32) : 0;
    return {
      x: q.x + Math.cos(g) * r - (fine ? 0.4 : 0),
      y: fine ? OCA_H + 0.12 : OCA_H,
      z: q.z + Math.sin(g) * r * 0.8,
      s: m > 4 ? 0.62 : m > 2 ? 0.74 : m > 1 ? 0.84 : 1,
      a: Oca.verso(R, p.pos),
    };
  },
  // verso dove guarda: la casella dopo
  verso(R, k) {
    const a = Oca.posti[k],
      b = Oca.posti[Math.min(R.n, k + 1)];
    return k === R.n ? 0 : Math.atan2(-(b.z - a.z), b.x - a.x);
  },
  dove(R, p, ora) {
    const f = Oca.ferma(R, p),
      m = Oca.mossa?.L.find(x => x.id === p.id);
    if (!m) return f;
    const t = (ora - Oca.mossa.t0) / m.passo,
      n = m.via.length - 1,
      i = Math.floor(t);
    if (t >= n) return { ...f, giu: Math.max(0, 1 - (t - n) * 2.2) };
    if (t < 0) return { ...f, ...Oca.punto(R, m.da) };
    const a = i ? Oca.punto(R, m.via[i]) : m.da,
      b = i === n - 1 ? f : Oca.punto(R, m.via[i + 1]),
      k = t - i,
      e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    let giro = b.v ?? Math.atan2(-(b.z - a.z), b.x - a.x);
    if (Math.hypot(b.z - a.z, b.x - a.x) < 0.01) giro = f.a;
    if (m.suono !== i) {
      m.suono = i;
      beep(420 + (i % 12) * 24, 0.05, 'triangle', 0.16);
    }
    return {
      x: a.x + (b.x - a.x) * e,
      y: a.y + (b.y - a.y) * e + (m.volo ? 2.6 : 0.62) * 4 * k * (1 - k),
      z: a.z + (b.z - a.z) * e,
      s: i === n - 1 ? (a.s || 1) + (f.s - (a.s || 1)) * e : 1,
      a: giro,
      giu: Math.max(0, 0.16 - Math.min(k, 1 - k)) * 4,
    };
  },
  punto: (R, k) =>
    typeof k === 'object' ? k : { x: Oca.posti[k].x, y: k === R.n ? OCA_H + 0.12 : OCA_H, z: Oca.posti[k].z, s: 1 },
  disegna(R, ora, dt) {
    if (!Oca.s.misura() || !Oca.lw) return false;
    const cose = [],
      m = (x, y, z, f, c, q) => cose.push({ f, m: Mat.da(FERMO3, [x, y, z]), c: lineare(c), q });
    const fondo = '#7a5ae0';
    m(0, -0.15, 0, Oca.f.base, fondo);
    m(Oca.posti[0].x + 0.075, -0.16, Oca.posti[0].z, Oca.f.via, fondo);
    Oca.posti.forEach((p, k) => {
      const t = k && TESTI.oca[R.tab[k - 1]],
        q = Oca.posti[k + 1];
      m(
        p.x,
        k === R.n ? 0.16 : 0.1,
        p.z,
        k === R.n ? Oca.f.arrivo : Oca.f.casa,
        k ? ocaColore(t) : '#fffaf0',
        ocaQ(k, R.n, Oca.lw),
      );
      // il ponticello che porta alla casella dopo
      if (q && k + 1 < R.n) m((p.x + q.x) / 2, 0.04, (p.z + q.z) / 2, Oca.f.ponte, '#fffaf0');
    });
    const a = Oca.posti[R.n];
    cose.push({
      f: Oca.f.statua,
      m: Mat.da(Mat.giro([0, 1, 0], 2.7), [a.x + a.w / 2 - 0.75, OCA_H + 0.12, a.z], [1.55, 1.55, 1.55]),
      c: lineare('#ffffff'),
    });
    const punti = [];
    for (const p of R.ped) {
      const d = Oca.dove(R, p, ora),
        giu = 1 - (d.giu || 0) * 0.28;
      punti.push([p, d]);
      cose.push({
        f: Oca.f.oca,
        m: Mat.da(
          Mat.giro([0, 1, 0], d.a),
          [d.x, d.y, d.z],
          [d.s * (2 - giu), d.s * giu, d.s * (2 - giu)].map(x => x * 1.05),
        ),
        c: lineare(p.c),
      });
    }
    if (Oca.tiro || (R.s === 'anda' && Oca.dadi.length))
      for (const d of Oca.dadi)
        cose.push({
          f: Oca.f.dado,
          m: Dado.dove(d, Oca.tiro ? ora - Oca.tiro.t0 : 1e6, 0.78, OCA_H),
          c: DADO_TINTA,
          t: 1,
        });
    cose.push({ f: Oca.f.piano, m: Mat.da(FERMO3, [0, -0.31, 0]), t: 2 });
    /* la ripresa: tutto il tabellone quando si tira, vicino all’oca quando si muove e quando si legge la casella */
    const [w, h] = OCA_LATI[R.n],
      prop = Oca.tela.width / Oca.tela.height,
      W = ((w + 1) * PASSO[0]) / 2 + 0.3,
      tutto = Oca.intera(prop, w, h),
      primo = Oca.mossa && punti.find(([p]) => p.id === Oca.mossa.L[0].id),
      chi = primo || (R.s === 'casella' && punti.find(([p]) => p.id === R.t)),
      vicino = chi && !Oca.mossa?.L[1],
      meta = vicino
        ? { x: chi[1].x * 0.72 - PASSO[0] * 0.14, z: chi[1].z * 0.62, d: tutto.d * (R.s === 'casella' ? 0.6 : 0.7) }
        : tutto;
    const c = (Oca.cam ||= { x: meta.x, z: meta.z, d: meta.d }),
      e = calm ? 1 : 1 - Math.exp(-dt * 3.2);
    let resta = 0;
    for (const k of ['x', 'z', 'd']) {
      const v = meta[k] - c[k];
      c[k] += v * e;
      resta += Math.abs(v);
    }
    const V = Oca.s.disegna({
      cose,
      occhio: [c.x, c.d * OCA_OCCHIO[0], c.z + c.d * OCA_OCCHIO[1]],
      mira: [c.x, 0, c.z],
      raggio: W + 1.2,
      centro: [-PASSO[0] / 2, 0, 0],
      buio: 0.35,
    });
    Oca.etichette(R, punti, V);
    return resta > 0.004;
  },
  // da dove si vede tutto il tabellone, partenza compresa, grande quanto ci sta
  intera(prop, w, h) {
    const firma = `${prop.toFixed(3)},${w}`;
    if (Oca.vista?.firma === firma) return Oca.vista;
    const x0 = -(w / 2 + 1) * PASSO[0] - 0.1,
      x1 = (w / 2) * PASSO[0] + 0.2,
      z1 = (h / 2) * PASSO[1] + 0.2,
      angoli = [
        [x0, 1.7, z1 - 1],
        [x0, -0.3, z1],
        [x1, -0.3, z1],
        [-x1, 0.9, -z1],
        [x1, 0.9, -z1],
      ],
      lente = Mat.lente(0.5, prop, 0.5, 120);
    let v = { x: (x0 + x1) / 2, z: 0, d: 30 };
    for (let i = 0; i < 24; i++) {
      const V = Mat.per(lente, Mat.guarda([v.x, v.d * OCA_OCCHIO[0], v.z + v.d * OCA_OCCHIO[1]], [v.x, 0, v.z])),
        L = angoli.map(p => {
          const [x, y, q] = [0, 1, 3].map(k => V[k] * p[0] + V[4 + k] * p[1] + V[8 + k] * p[2] + V[12 + k]);
          return [x / q, y / q];
        }),
        X = L.map(q => q[0]),
        Y = L.map(q => q[1]),
        [a, b, s, t] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
      v = {
        x: v.x + ((a + b) / 2) * v.d * 0.2 * prop,
        z: v.z - ((s + t) / 2) * v.d * 0.2,
        d: v.d * (1 + (Math.max(b - a, t - s) / 2 / 0.97 - 1) * 0.8),
      };
    }
    return (Oca.vista = { ...v, firma });
  },
  // la faccia (o la squadra) sopra ogni oca
  etichette(R, punti, V) {
    const L = Oca.tela.clientWidth,
      A = Oca.tela.clientHeight,
      js = R.ped.map(p => p.id + name(p.id) + (P(p.id)?.av || '') + (p.id === R.t)).join();
    if (Oca.nomi.dataset.di !== js) {
      Oca.nomi.dataset.di = js;
      Oca.nomi.innerHTML = R.ped
        .map(p => `<span class="${p.id === R.t ? 'tocca' : ''}" style="--h:${p.c}">${T(p.id) ? N(p.id) : av(p.id)}</span>`)
        .join('');
    }
    punti.forEach(([, d], i) => {
      const y = d.y + 1.32 * d.s,
        v = [0, 1, 3].map(k => V[k] * d.x + V[4 + k] * y + V[8 + k] * d.z + V[12 + k]);
      Oca.nomi.children[i].style.transform =
        `translate(${((v[0] / v[2]) * 0.5 + 0.5) * L}px,${(0.5 - (v[1] / v[2]) * 0.5) * A}px) translate(-50%,-70%) scale(${0.75 + d.s * 0.25})`;
    });
  },
  // senza animazione: solo il tempo di leggere il numero, se nel frattempo non si è usciti dalla partita
  subito(R, poi, ms) {
    Oca.attesa = setTimeout(
      () => {
        Oca.attesa = 0;
        if (S.R === R && S.view === 'game') {
          poi();
          render({});
        }
      },
      Oca.s ? 0 : ms,
    );
  },
  // i dadi cadono dove non ci sono oche
  lancia(R, valori, poi) {
    if (!Oca.s || calm || !Oca.lw || document.hidden) return Oca.subito(R, poi, 900);
    const pieni = [...R.ped.map(p => Oca.posti[p.pos]), Oca.posti[R.n]],
      liberi = Oca.posti
        .slice(1, R.n)
        .map(q => [Math.min(3, ...pieni.map(p => Math.hypot(p.x - q.x, p.z - q.z))) - Math.hypot(q.x, q.z * 1.4) * 0.16, q]),
      [, q] = liberi.sort((a, b) => b[0] - a[0])[rnd(3)],
      g = Math.random() * 3;
    Oca.dadi = Dado.lancio(
      valori,
      valori.map((_, i) =>
        valori.length > 1 ? [q.x + Math.cos(g + i * Math.PI) * 0.72, q.z + Math.sin(g + i * Math.PI) * 0.6] : [q.x, q.z],
      ),
      { da: [q.x - 5, 9], dur: 1350 },
    );
    Dado.suono(Oca.dadi);
    Oca.tiro = { t0: performance.now(), L: Oca.dadi, poi };
    Oca.muovi();
  },
  // L: [{ id, da: casella, via: [caselle una dopo l’altra] }]. Le posizioni in R.ped sono già quelle nuove
  sposta(R, L, poi) {
    if (!Oca.s || calm || !Oca.lw || document.hidden) return Oca.subito(R, poi, 500);
    const m = L.map(x => {
      const volo = x.via.length > 13 || x.volo;
      return {
        id: x.id,
        volo,
        passo: volo ? 950 : x.via.length > 8 ? 235 : 285,
        da: x.dov,
        via: volo ? [x.da, x.via.at(-1)] : [x.da, ...x.via],
      };
    });
    Oca.mossa = { t0: performance.now(), L: m, dura: Math.max(...m.map(x => x.passo * (x.via.length - 1))), poi };
    Oca.muovi();
  },
};
addEventListener('resize', () => S.view === 'game' && S.R?.g === 'oca' && Oca.s && Oca.box?.isConnected && Oca.muovi());
// la versione piatta: le stesse caselle, viste dall’alto
const ocaPiatta = R => {
  const [w, h] = OCA_LATI[R.n],
    L = (w + 1) * PASSO[0],
    A = h * PASSO[1],
    dove = q =>
      `left:${((q.x + PASSO[0] / 2 + L / 2 - q.w / 2) / L) * 100}%;top:${((q.z + A / 2 - CASA[1] / 2) / A) * 100}%;width:${(q.w / L) * 100}%;height:${(CASA[1] / A) * 100}%`;
  Oca.box.innerHTML = `<div class="ocapiatta" style="--l:${(L / A).toFixed(3)}">${ocaPosti(R.n)
    .map((q, k) => {
      const t = k && TESTI.oca[R.tab[k - 1]];
      return `<div style="${dove(q)};background:${t ? ocaColore(t) : '#fffaf0'}"><b>${k || ''}</b>${ico(t ? ocaIcona(t) : 'flag')}<span>${R.ped
        .filter(p => p.pos === k)
        .map(p => (T(p.id) ? `<i style="background:${p.c}"></i>` : av(p.id)))
        .join('')}</span></div>`;
    })
    .join('')}</div>`;
};
