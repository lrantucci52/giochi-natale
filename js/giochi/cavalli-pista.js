// La pista della corsa dei cavalli in 3D: cavalli, fantini, staccionate, ripresa e telecronaca. Le regole stanno in js/giochi/cavalli.js, il 3D di base in js/tv/scena.js.
// Pista.box resta sempre lo stesso anche se la pagina si ridisegna. Senza 3D, o con le animazioni ridotte, si corre visti dall’alto.
const PISTA_L = 150, // quanto è lunga
  PISTA_T = 19, // in quanti secondi la fa il vincitore
  CORSIA = 0.95,
  CAV_MANTI = ['#7a4524', '#2b2320', '#b98a5a', '#d8d0c4', '#94552c', '#4c3a31', '#a39f9d', '#c9a27a'];
/* IL COPIONE: l’arrivo è già deciso, qui si inventa come ci si arriva. Per ogni cavallo t il tempo al traguardo e d quanto sta
   avanti o indietro rispetto a un passo regolare, in sette punti della corsa, f in quanto si ferma. Chi vince quasi sempre rimonta da dietro. */
const pistaCopione = ord => {
  const r = [],
    a = (x, y) => x + Math.random() * (y - x),
    rimonta = Math.random() < 0.7,
    duello = 1 + rnd(Math.min(3, ord.length - 1)); // chi è davanti a poco dalla fine
  let t = PISTA_T;
  ord.forEach((k, posto) => {
    if (posto) t += posto === 1 ? a(0.05, 0.32) : a(0.08, 1.5 / ord.length);
    const d = [0, a(-1.2, 1.4), a(-3.4, 3.4), a(-4, 4), a(-3.4, 3.4), a(-1.6, 1), 0];
    if (!posto) [d[4], d[5]] = rimonta ? [a(-4.4, -2.2), a(-2, -0.8)] : [a(0.5, 2), a(0.2, 0.9)];
    else if (posto === duello) [d[4], d[5]] = [a(1.5, 3.4), a(1.2, 2)];
    r[k] = { t: +t.toFixed(3), d: d.map(x => +x.toFixed(2)), f: posto ? +a(0.6, 1).toFixed(2) : 1.6 };
  });
  return r;
};
const PUNTI_D = [0, 0.14, 0.32, 0.5, 0.7, 0.88, 1];
// a che punto è un cavallo dopo t secondi
const pistaDove = (x, t) => {
  if (t <= 0) return 0;
  const dentro = u => {
    // parte da fermo e in un attimo è al galoppo
    const passo = (u - (1 - Math.exp(-16 * u)) / 16) / (1 - (1 - Math.exp(-16)) / 16);
    let k = 0;
    while (k < 5 && u > PUNTI_D[k + 1]) k++;
    const h = PUNTI_D[k + 1] - PUNTI_D[k],
      q = (u - PUNTI_D[k]) / h,
      m = j => (j < 1 || j > 5 ? 0 : (x.d[j + 1] - x.d[j - 1]) / (PUNTI_D[j + 1] - PUNTI_D[j - 1])),
      [q2, q3] = [q * q, q * q * q];
    return (
      passo * PISTA_L +
      (2 * q3 - 3 * q2 + 1) * x.d[k] +
      (q3 - 2 * q2 + q) * h * m(k) +
      (3 * q2 - 2 * q3) * x.d[k + 1] +
      (q3 - q2) * h * m(k + 1)
    );
  };
  if (t < x.t) return dentro(t / x.t);
  // dopo il traguardo rallenta fino a fermarsi: chi ha vinto più avanti degli altri, da solo
  return PISTA_L + ((PISTA_L * 1.05) / x.t) * x.f * (1 - Math.exp(-(t - x.t) / x.f));
};
/* LE FORME */
const cavForme = s => {
  const mio = [1, 1, 1, 1],
    scuro = [0.02, 0.014, 0.012, 0],
    nero = [0.008, 0.008, 0.01, 0],
    pelle = [0.72, 0.42, 0.28, 0],
    bianco = [0.85, 0.85, 0.83, 0],
    di = (f, z) => {
      for (let i = 2; i < f.p.length; i += 3) f.p[i] += z;
      return f;
    },
    corpo = [
      // groppa, pancia e petto
      Forma.tubo(
        [
          [-0.66, 1.02, 0.01],
          [-0.6, 1.01, 0.16],
          [-0.42, 0.99, 0.255],
          [-0.12, 0.95, 0.245],
          [0.16, 0.95, 0.25],
          [0.4, 0.99, 0.23],
          [0.55, 1.03, 0.13],
          [0.6, 1.04, 0.01],
        ],
        mio,
        { giri: 18, passi: 24, schiaccia: 0.82 },
      ),
      // collo
      Forma.tubo(
        [
          [0.3, 1.02, 0.2],
          [0.5, 1.2, 0.165],
          [0.68, 1.38, 0.115],
          [0.8, 1.52, 0.095],
          [0.84, 1.56, 0.03],
        ],
        mio,
        { giri: 14, passi: 14, schiaccia: 0.62 },
      ),
      // testa
      Forma.tubo(
        [
          [0.74, 1.54, 0.05],
          [0.82, 1.5, 0.112],
          [0.94, 1.4, 0.095],
          [1.06, 1.28, 0.062],
          [1.14, 1.2, 0.058],
          [1.17, 1.17, 0.01],
        ],
        mio,
        { giri: 14, passi: 14, schiaccia: 0.72 },
      ),
      // criniera e coda
      Forma.tubo(
        [
          [0.24, 1.2, 0.02],
          [0.42, 1.31, 0.075],
          [0.6, 1.47, 0.075],
          [0.74, 1.6, 0.06],
          [0.84, 1.61, 0.02],
        ],
        scuro,
        { giri: 10, passi: 12, schiaccia: 0.45 },
      ),
      Forma.tubo(
        [
          [-0.6, 1.08, 0.03],
          [-0.76, 1.1, 0.055],
          [-0.94, 0.98, 0.075],
          [-1.06, 0.8, 0.06],
          [-1.12, 0.64, 0.01],
        ],
        scuro,
        { giri: 10, passi: 12, schiaccia: 0.7 },
      ),
    ];
  for (const l of [-1, 1])
    corpo.push(
      di(
        Forma.tubo(
          [
            [0.78, 1.57, 0.034],
            [0.77, 1.64, 0.03],
            [0.79, 1.71, 0.004],
          ],
          mio,
          { giri: 8, passi: 5, schiaccia: 0.6 },
        ),
        l * 0.05,
      ),
      Forma.palla([0.885, 1.475, l * 0.07], 0.018, nero, 6),
    );
  // fantino: gualdrappa, casacca e berretto del colore del cavallo
  const fantino = [
    Forma.tubo(
      [
        [-0.2, 0.965, 0.262],
        [0, 0.955, 0.262],
        [0.2, 0.96, 0.262],
      ],
      mio,
      { giri: 18, passi: 4, schiaccia: 0.83 },
    ),
    Forma.tubo(
      [
        [-0.2, 1.36, 0.02],
        [-0.14, 1.38, 0.105],
        [0.06, 1.5, 0.12],
        [0.2, 1.6, 0.09],
        [0.25, 1.63, 0.02],
      ],
      mio,
      { giri: 14, passi: 12 },
    ),
    Forma.palla([0.31, 1.71, 0], 0.085, pelle, 10),
    Forma.tubo(
      [
        [0.24, 1.73, 0.055],
        [0.29, 1.78, 0.095],
        [0.33, 1.81, 0.06],
        [0.345, 1.82, 0.004],
      ],
      mio,
      { giri: 14, passi: 8 },
    ),
  ];
  for (const l of [-1, 1])
    fantino.push(
      // braccio
      di(
        Forma.tubo(
          [
            [0.17, 1.55, 0.045],
            [0.3, 1.42, 0.04],
            [0.45, 1.37, 0.028],
          ],
          mio,
          { giri: 8, passi: 6 },
        ),
        l * 0.1,
      ),
      // gamba piegata e stivale
      di(
        Forma.tubo(
          [
            [-0.14, 1.36, 0.07],
            [0.1, 1.27, 0.065],
            [0.16, 1.2, 0.05],
          ],
          bianco,
          { giri: 8, passi: 6 },
        ),
        l * 0.17,
      ),
      di(
        Forma.tubo(
          [
            [0.16, 1.21, 0.045],
            [0.02, 1.02, 0.04],
            [0, 0.93, 0.03],
            [0.1, 0.91, 0.02],
          ],
          nero,
          { giri: 8, passi: 8 },
        ),
        l * 0.24,
      ),
    );
  const zampa = (r, piede) =>
    Forma.insieme(
      Forma.tubo(
        r.map(([y, q], i) => [i ? 0 : 0.01, y, q]),
        mio,
        { giri: 10, passi: 8 },
      ),
      ...(piede
        ? [
            Forma.tubo(
              [
                [0, -0.42, 0.036],
                [0.02, -0.47, 0.055],
                [0.035, -0.52, 0.06],
              ],
              nero,
              { giri: 10, passi: 5 },
            ),
          ]
        : []),
    );
  // un pezzo di staccionata, lungo 6
  const stecca = [Forma.scatola(6, 0.09, 0.07, 0.03, 1)];
  for (const [f] of stecca.map(f => [f])) for (let i = 1; i < f.p.length; i += 3) f.p[i] += 0.78;
  for (const x of [-2.4, 0, 2.4]) {
    const f = Forma.scatola(0.09, 0.8, 0.07, 0.03, 1);
    for (let i = 0; i < f.p.length; i += 3) {
      f.p[i] += x;
      f.p[i + 1] += 0.4;
    }
    stecca.push(f);
  }
  // un abete con la neve
  const verde = [0.03, 0.12, 0.075, 0],
    neve = [0.78, 0.82, 0.88, 0],
    abete = Forma.insieme(
      Forma.tubo(
        [
          [0, 0, 0.09],
          [0, 0.5, 0.08],
        ],
        [0.09, 0.05, 0.03, 0],
        { giri: 8, passi: 2 },
      ),
      ...[
        [0.4, 0.75, 0.95],
        [1, 0.58, 0.8],
        [1.5, 0.4, 0.75],
      ].flatMap(([y, r, h]) => [
        Forma.tubo(
          [
            [0, y, 0.02],
            [0, y + 0.02, r],
            [0, y + h * 0.55, r * 0.5],
            [0, y + h, 0.01],
          ],
          verde,
          { giri: 12, passi: 8 },
        ),
        Forma.tubo(
          [
            [0, y + h * 0.52, r * 0.56],
            [0, y + h * 0.7, r * 0.42],
            [0, y + h + 0.03, 0.01],
          ],
          neve,
          { giri: 12, passi: 5 },
        ),
      ]),
    );
  return {
    corpo: s.forma(Forma.insieme(...corpo)),
    fantino: s.forma(Forma.insieme(...fantino)),
    dietro: s.forma(
      zampa([
        [0.12, 0.17],
        [-0.06, 0.16],
        [-0.26, 0.095],
        [-0.42, 0.055],
        [-0.46, 0.03],
      ]),
    ),
    davanti: s.forma(
      zampa([
        [0.1, 0.13],
        [-0.08, 0.115],
        [-0.28, 0.07],
        [-0.42, 0.052],
        [-0.46, 0.03],
      ]),
    ),
    sotto: s.forma(
      zampa(
        [
          [0.02, 0.05],
          [-0.12, 0.045],
          [-0.3, 0.034],
          [-0.42, 0.04],
          [-0.46, 0.036],
        ],
        1,
      ),
    ),
    stecca: s.forma(Forma.insieme(...stecca)),
    abete: s.forma(abete),
    palo: s.forma(Forma.scatola(0.12, 2.9, 0.12, 0.04, 2)),
    quadro: s.forma(Forma.scatola(0.4, 0.02, 0.4, 0.005, 1)),
    piano: s.forma(Forma.piano(60)),
  };
};
// le quattro zampe: [attacco x, y, lato, posteriore, ritardo nel galoppo]
const ZAMPE = [
  [-0.44, 0.94, 0.13, 1, 0],
  [-0.44, 0.94, -0.13, 1, 0.55],
  [0.36, 0.94, 0.12, 0, 2.6],
  [0.36, 0.94, -0.12, 0, 3.2],
];
const sposta4 = (x, y, z) => Mat.da(FERMO3, [x, y, z]),
  gira4 = g => Mat.da(Mat.giro([0, 0, 1], g), [0, 0, 0]);
const Pista = {
  box: null,
  s: null,
  per: null, // di quale partita è la pista montata
  t: 0, // secondi dal via; sotto zero si aspetta la partenza
  ora: 0,
  chiesto: 0,
  piano: 0, // fotogrammi lenti di fila
  via: false, // la corsa è partita o sta per partire
  posti: '',
  monta(R) {
    const posto = $('#cavCampo');
    if (!posto) return;
    if (!Pista.box || Pista.s?.fine()) {
      Pista.box = document.createElement('div');
      Pista.box.innerHTML = '<canvas></canvas><div class="ocanomi"></div>';
      [Pista.tela, Pista.nomi] = Pista.box.children;
      Pista.s = calm ? null : Scena(Pista.tela);
      Pista.f = Pista.s && cavForme(Pista.s);
      Pista.per = null;
    }
    if (Pista.box.parentNode !== posto) posto.append(Pista.box);
    if (Pista.per !== R.id) {
      Object.assign(Pista, { per: R.id, t: R.s === 'arrivo' ? 99 : 0, via: false, cam: null, posti: '', detto: {}, lento: 1 });
      Pista.nomi.innerHTML = R.c.map((_, k) => `<span class="corsia">${cavNum(k)}</span>`).join('');
      Pista.box.classList.toggle('piatta', !Pista.s);
    }
    // la pagina si è ridisegnata a metà corsa: la telecronaca riprende da dov'era
    if (R.s === 'corsa' && Pista.detto.x) $('#cronaca').textContent = Pista.detto.x;
    // anche dopo aver ricaricato la pagina: si riparte dal via, l'arrivo è già scritto
    if (R.s === 'corsa' && !Pista.via) Object.assign(Pista, { via: true, t: -3.2, detto: {} });
    Pista.muovi();
  },
  muovi() {
    Pista.chiesto ||= requestAnimationFrame(Pista.passo);
  },
  // la telecronaca sta nel titolo, sopra la pista
  dici(t) {
    const e = $('#cronaca');
    if (!e || e.textContent === t) return;
    e.textContent = t;
    e.animate?.(
      [
        { opacity: 0, transform: 'translateY(0.6rem)' },
        { opacity: 1, transform: 'none' },
      ],
      220,
    );
  },
  passo(ora) {
    Pista.chiesto = 0;
    const R = S.R;
    if (S.view !== 'game' || R?.g !== 'cavalli' || R.id !== Pista.per || !Pista.box.isConnected) return;
    // il tempo della corsa è quello vero anche se il computer disegna piano
    const vero = Math.min(0.5, (ora - Pista.ora) / 1000 || 0.016),
      ferma = side || shotOn || $('#regole').open; // un pannello copre la corsa: la si aspetta
    Pista.ora = ora;
    // troppo lento per il 3D anche alla risoluzione più bassa: si passa alle corsie viste dall'alto
    const scatti = vero > 0.2 ? 5 : vero > 0.07 && Pista.s?.nitido < 0.55 ? 1 : -2;
    Pista.piano = Pista.s && Pista.via && !ferma ? Math.max(0, Pista.piano + scatti) : 0;
    if (Pista.piano > 35) {
      Pista.s = null;
      Pista.box.classList.add('piatta');
      for (const e of Pista.nomi.children) e.style.transform = '';
      Pista.nomi.hidden = false;
    }
    if (Pista.via && !ferma) {
      const [k] = R.ord,
        manca = PISTA_L - (Pista.t > 0 ? pistaDove(R.via[k], Pista.t) : 0),
        secondo = R.via[R.ord[1]].t - R.via[k].t,
        // testa a testa: gli ultimi metri al rallentatore
        meta = secondo < 0.24 && manca < 2.4 && Pista.t < R.via[k].t + 0.12 ? 0.3 : 1;
      Pista.lento += (meta - Pista.lento) * Math.min(1, vero * 9);
      const prima = Pista.t;
      Pista.t += vero * Pista.lento;
      Pista.racconta(R, prima);
    }
    const X = R.c.map((_, k) => (R.via ? pistaDove(R.via[k], Pista.t) : 0)),
      ancora = Pista.s ? Pista.disegna(R, X, vero) : Pista.piatta(X);
    if (R.s === 'corsa') {
      Pista.classifica(R, X);
      const e = $('#strada');
      if (e) e.style.transform = `scaleX(${Math.min(1, Math.max(...X) / PISTA_L)})`;
    }
    if (R.s === 'corsa' && Pista.t > R.via[R.ord[0]].t + 1.9) {
      cavArrivo(R);
      render({});
    }
    if (ferma) return void setTimeout(Pista.muovi, 300);
    if (ancora || (Pista.via && Pista.t < PISTA_T + 9)) Pista.muovi();
  },
  // il posto di ognuno, scritto sulle schede mentre corrono
  classifica(R, X) {
    if (Pista.t < 0.9) return;
    const L = X.map((x, k) => [x >= PISTA_L ? 1e4 - R.ord.indexOf(k) : x, k])
        .sort((a, b) => b[0] - a[0])
        .map(x => x[1]),
      js = L.join();
    if (js === Pista.posti || (Pista.ora - (Pista.quando || 0) < 220 && Pista.t < PISTA_T - 0.5)) return;
    Pista.posti = js;
    Pista.quando = Pista.ora;
    L.forEach((k, i) => {
      const e = $(`#app [data-posto="${k}"]`);
      if (!e) return;
      e.textContent = i + 1 + 'º';
      e.closest('.cavallo').classList.toggle('primo', !i);
    });
  },
  // telecronaca e suoni
  racconta(R, prima) {
    const t = Pista.t,
      passa = x => prima < x && t >= x,
      D = Pista.detto,
      nome = k => cavNome(R, k),
      dici = x => {
        D.t = t;
        D.x = x;
        Pista.dici(x);
      };
    for (const [x, y] of [
      [-3, '3'],
      [-2, '2'],
      [-1, '1'],
    ])
      if (passa(x)) {
        dici(y);
        beep(440, 0.14, 'sine', 0.4);
      }
    if (passa(0)) {
      dici('Via!');
      beep(880, 0.5, 'sine', 0.5);
    }
    if (t <= 0) return;
    const X = R.via.map((x, k) => [pistaDove(x, t), k]).sort((a, b) => b[0] - a[0]),
      [[x1, a], [x2, b]] = X,
      z = X.at(-1)[1],
      fine = R.via[R.ord[0]].t,
      ogni = (ms, f) => {
        if (t - (D.zoc || 0) > ms) {
          D.zoc = t;
          f();
        }
      };
    // gli zoccoli: tre colpi e una pausa, sempre più fitti
    if (t < fine + 0.6)
      ogni(0.42, () =>
        [0, 0.09, 0.18].forEach((q, i) => beep(92 + i * 12 + Math.random() * 14, 0.05, 'triangle', 0.1 + (t / fine) * 0.2, q)),
      );
    if (passa(fine)) {
      dici(R.via[R.ord[1]].t - fine < 0.24 ? `Per un soffio: ${nome(R.ord[0])}!` : `${nome(R.ord[0])}!`);
      rullo(0.1);
      jingle();
    }
    if (t >= fine || t - (D.t || 0) < 1.9) return;
    if (t < 3.4) return void (t > 2 && !D.via && ((D.via = 1), (D.a = a), dici(`${nome(a)} parte forte`)));
    if (t > fine - 4.2) {
      if (!D.ult) {
        D.ult = 1;
        D.a = a;
        dici(x1 - x2 < 1.6 ? `Ultimo rettilineo: ${nome(a)} e ${nome(b)} appaiati` : `Ultimo rettilineo: ${nome(a)} davanti`);
      }
      return;
    }
    if (a !== D.a) {
      D.a = a;
      return dici(['passa in testa', 'si prende il comando', 'ora è davanti a tutti'].map(x => `${nome(a)} ${x}`)[rnd(3)]);
    }
    if (!D.z && t > fine * 0.45) {
      D.z = 1;
      return dici(`${nome(z)} si gode il panorama`);
    }
    if (t - D.t > 3.2) dici(x1 - x2 < 0.7 ? `${nome(a)} e ${nome(b)} testa a testa` : `Sempre ${nome(a)}, ma dietro spingono`);
  },
  disegna(R, X, dt) {
    if (!Pista.s.misura()) return false;
    if (Pista.via && Pista.t > 0) Pista.s.ritmo(dt);
    const chiaro = S.tema === 'light',
      n = R.c.length,
      largo = n * CORSIA,
      zeta = k => (k - (n - 1) / 2) * CORSIA,
      F = Pista.f,
      cose = [],
      prop = Pista.tela.width / Pista.tela.height,
      ordine = [...X].sort((a, b) => b - a),
      fermo = R.s === 'punta' || Pista.t <= 0,
      arrivo = R.s === 'arrivo';
    /* la ripresa: di fianco e un po' dall'alto. Segue i primi, si ferma sul traguardo, poi va dal vincitore */
    const serve = largo * 0.7 + 1.25, // quanto deve entrare in altezza
      base = Math.max(serve / 0.52, 15 / (prop * 0.52)),
      w = arrivo ? R.ord[0] : -1,
      meta = arrivo
        ? { x: X[w] - 0.4, z: zeta(w), y: 1, d: Math.max(6, 8 / prop) }
        : fermo
          ? { x: 1.6 + Math.min(3, prop), z: -0.2, y: 0.55 + n * 0.05, d: base }
          : {
              x: Math.min(PISTA_L + 1.5, ordine[0] * 0.6 + ordine[Math.min(3, n - 1)] * 0.4 + 0.8),
              z: -0.2,
              y: 0.75,
              d: base * (Pista.t > PISTA_T - 4 ? 0.95 : 1.02),
            },
      c = (Pista.cam ||= { ...meta }),
      vel = arrivo ? 2 : 5;
    let resta = 0;
    for (const k of ['x', 'y', 'z', 'd']) {
      const v = meta[k] - c[k],
        // in corsa si segue da vicino: niente scatti quando cambia chi è davanti
        e = 1 - Math.exp(-dt * (k === 'x' && !arrivo && !fermo ? 6 : vel));
      c[k] += v * e;
      resta += Math.abs(v * (1 - e));
    }
    const m = (x, y, z, f, col) => cose.push({ f, m: sposta4(x, y, z), c: lineare(col) });
    // il prato e la pista si spostano a tratti: sembrano infiniti e sono sempre gli stessi pezzi
    const terra = Pista.terra(n),
      qui = Math.round(c.x / 6) * 6;
    m(c.x, -0.2, -1.1, terra.prato, chiaro ? '#e9eee6' : '#2f3b36');
    for (let k = 0; k < n; k++) m(c.x, 0.002, zeta(k), terra.corsia, k % 2 ? '#a9825a' : '#b48d64');
    for (let i = -3; i <= 3; i++) {
      m(qui + i * 6, 0, -largo / 2 - 0.3, F.stecca, '#f1f1ee');
      m(qui + i * 6, -0.1, largo / 2 + 0.34, F.stecca, '#f1f1ee');
    }
    for (let i = -4; i <= 4; i++) {
      const q = Math.round(c.x / 4.4) + i,
        a = Math.abs(Math.sin(q * 12.9898) * 43758.5453) % 1,
        s = 0.8 + a * 0.5;
      cose.push({
        f: F.abete,
        m: Mat.da(Mat.giro([0, 1, 0], a * 6), [q * 4.4 + a * 1.8, 0, -largo / 2 - 1.3 - ((a * 7) % 1) * 1.1], [s, s, s]),
        c: [1, 1, 1],
      });
    }
    // partenza e traguardo: una riga a scacchi, e all'arrivo due pali con lo striscione
    if (c.x < 14) m(0.95, 0.012, 0, terra.riga, '#f4f4f0');
    if (c.x > PISTA_L - 22) {
      const L = PISTA_L + 0.95;
      for (let i = 0; i < Math.ceil(largo / 0.4); i++)
        for (const j of [0, 1]) m(L + j * 0.4, 0.012, -largo / 2 + 0.2 + i * 0.4, F.quadro, (i + j) % 2 ? '#17171a' : '#f4f4f0');
      for (const l of [-1, 1]) m(L + 0.2, 1.45, l * (largo / 2 + 0.34), F.palo, '#e8483f');
      m(L + 0.2, 2.75, 0, terra.striscione, '#e8483f');
    }
    const teste = [];
    let corrono = 0;
    R.c.forEach((_, k) => {
      const v = Pista.prima ? Math.max(0, X[k] - (Pista.prima[k] ?? X[k])) / dt : 0,
        forza = Math.min(1, v / 6),
        g = (X[k] / 3.3) * 2 * Math.PI + R.c[k].i, // il galoppo segue i metri fatti: le zampe non scivolano
        x = X[k],
        z = zeta(k),
        M = Mat.per(sposta4(x, Math.sin(g + 1) * 0.07 * forza, z), gira4(Math.sin(g) * 0.075 * forza)),
        manto = lineare(CAV_MANTI[k]),
        casacca = lineare(CAV_COLORI[k]);
      if (v > 0.05) corrono = 1;
      cose.push({ f: F.corpo, m: M, c: manto });
      cose.push({
        f: F.fantino,
        m: Mat.per(M, Mat.da(Mat.giro([0, 0, 1], Math.sin(g + 2.4) * 0.05 * forza), [0, Math.sin(g + 2.2) * 0.03 * forza, 0])),
        c: casacca,
      });
      for (const [hx, hy, l, dietro, r] of ZAMPE) {
        const q = g - r,
          alza = Math.max(0, Math.cos(q)),
          su = (dietro ? 0.02 + 0.62 * Math.sin(q) : 0.08 + 0.7 * Math.sin(q)) * forza,
          giu = -(alza * 1.35 + 0.12) * forza,
          A = Mat.per(M, Mat.per(sposta4(hx, hy, l), gira4(su)));
        cose.push({ f: dietro ? F.dietro : F.davanti, m: A, c: manto });
        cose.push({ f: F.sotto, m: Mat.per(A, Mat.per(sposta4(0, -0.43, 0), gira4(giu))), c: manto });
      }
      teste.push([x + 0.2, 1.98, z]);
    });
    Pista.prima = X;
    const a = arrivo ? 0.3 : 0.52, // quanto si guarda dall'alto
      V = Pista.s.disegna({
        cose,
        occhio: [c.x - (arrivo ? -c.d * 0.35 : 0), c.y + c.d * a, c.z + c.d * Math.sqrt(1 - a * a)],
        mira: [c.x, c.y, c.z],
        raggio: Math.max(largo / 2 + 2, c.d * 0.27 * prop + 1),
        centro: [c.x, 0, 0],
        buio: chiaro ? 0.2 : 0.55,
      });
    Pista.nomi.hidden = arrivo;
    if (!arrivo) Pista.etichette(teste, V);
    return resta > 0.004 || !!corrono;
  },
  // i pezzi larghi quanto le corsie: si rifanno solo se cambia il numero di cavalli
  terra(n) {
    if (Pista.suolo?.n === n && Pista.suolo.s === Pista.s) return Pista.suolo;
    const w = n * CORSIA,
      s = Pista.s;
    return (Pista.suolo = {
      n,
      s,
      prato: s.forma(Forma.scatola(46, 0.38, w + 5.2, 0.1, 2)),
      corsia: s.forma(Forma.scatola(46, 0.02, CORSIA, 0.004, 1)),
      riga: s.forma(Forma.scatola(0.14, 0.02, w, 0.004, 1)),
      striscione: s.forma(Forma.scatola(0.1, 0.5, w + 0.8, 0.04, 2)),
    });
  },
  // il numero sopra ogni cavallo
  etichette(teste, V) {
    const L = Pista.tela.clientWidth,
      A = Pista.tela.clientHeight;
    teste.forEach(([x, y, z], i) => {
      const v = [0, 1, 3].map(k => V[k] * x + V[4 + k] * y + V[8 + k] * z + V[12 + k]);
      Pista.nomi.children[i].style.transform =
        `translate(${((v[0] / v[2]) * 0.5 + 0.5) * L}px,${(0.5 - (v[1] / v[2]) * 0.5) * A}px) translate(-50%,-100%)`;
    });
  },
  // senza 3D: le corsie viste dall'alto, con i numeri che corrono
  piatta(X) {
    const L = Pista.nomi.clientWidth,
      fine = PISTA_L + 14;
    X.forEach((x, k) => {
      const e = Pista.nomi.children[k].firstChild;
      e.style.transform = `translateX(${(Math.min(x, fine) / fine) * (L - e.offsetWidth - 16) + 8}px)`;
    });
    return false;
  },
};
addEventListener('resize', () => S.view === 'game' && S.R?.g === 'cavalli' && Pista.box?.isConnected && Pista.muovi());
