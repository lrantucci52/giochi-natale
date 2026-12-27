// La pista della corsa dei cavalli in 3D: cavalli, fantini, staccionate, ripresa e telecronaca. Le regole stanno in js/giochi/cavalli.js, il 3D di base in js/tv/scena.js.
// Pista.box resta sempre lo stesso anche se la pagina si ridisegna. Senza 3D, o con le animazioni ridotte, si corre visti dall’alto.
const PISTA_L = 190, // quanto è lunga
  PISTA_T = 19, // in quanti secondi la fa il vincitore
  CORSIA = 1,
  CAV_MUSO = 1.2, // quanto il muso sta davanti al centro del cavallo
  // [manto, criniera e zampe, balzane, maniche e berretto]
  CAV_MANTI = [
    ['#6b3a1c', '#140d0b', '#e6e0d6', '#f2f2f2'],
    ['#1d1715', '#0d0a0a', '#1d1715', '#f2f2f2'],
    ['#b07a45', '#e8d3ab', '#efe7da', '#15161a'],
    ['#b9b6b4', '#5a5658', '#8d898a', '#f2f2f2'],
    ['#8a4320', '#6e3318', '#eee6da', '#15161a'],
    ['#3f2a20', '#120d0b', '#d9d2c8', '#1f2f52'],
    ['#8c8b90', '#2b2a2e', '#e4e2e0', '#ffffff'],
    ['#c39a63', '#17110d', '#17110d', '#123b40'],
  ];
/* IL COPIONE: l’arrivo è già deciso, qui si inventa come ci si arriva. Per ogni cavallo t il tempo al traguardo e d quanto sta
   avanti o indietro rispetto a un passo regolare, in sette punti della corsa, f in quanto si ferma. Chi vince quasi sempre rimonta da dietro. */
const pistaCopione = ord => {
  const r = [],
    a = (x, y) => x + Math.random() * (y - x),
    rimonta = Math.random() < 0.7,
    duello = 1 + rnd(Math.min(3, ord.length - 1)); // chi è davanti a poco dalla fine
  let t = PISTA_T;
  ord.forEach((k, posto) => {
    if (posto) t += posto === 1 ? a(0.04, 0.26) : a(0.07, 1.2 / ord.length);
    const d = [0, a(-1.2, 1.4), a(-3.4, 3.4), a(-4, 4), a(-3.4, 3.4), a(-1.6, 1), 0];
    if (!posto) [d[4], d[5]] = rimonta ? [a(-4.4, -2.2), a(-2, -0.8)] : [a(0.5, 2), a(0.2, 0.9)];
    else if (posto === duello) [d[4], d[5]] = [a(1.5, 3.4), a(1.2, 2)];
    r[k] = { t: +t.toFixed(3), d: d.map(x => +x.toFixed(2)), f: posto ? +a(0.75, 1.1).toFixed(2) : 1.7 };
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
const Pista = {
  box: null,
  s: null,
  per: null, // di quale partita è la pista montata
  t: 0, // secondi dal via; sotto zero si aspetta la partenza
  ora: 0,
  chiesto: 0,
  piano: 0, // fotogrammi lenti di fila
  poco: false, // TV lenta: niente ombre e meno sfondo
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
      Pista.f = Pista.s && ippoForme(Pista.s);
      Pista.soffi = Pista.s?.nube(140);
      Pista.per = null;
    }
    if (Pista.box.parentNode !== posto) posto.append(Pista.box);
    if (Pista.per !== R.id) {
      Object.assign(Pista, {
        per: R.id,
        t: R.s === 'arrivo' ? 99 : 0,
        via: false,
        cam: null,
        posti: '',
        detto: {},
        lento: 1,
        prima: null,
        vince: 0,
      });
      Pista.corpi = R.c.map((_, k) => ({ f: k * 0.37, z: new Float32Array(16 * CAV_OSSA), a: 0 }));
      Pista.neve = [];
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
    /* troppo lento anche alla risoluzione più bassa: prima si tolgono le ombre e una parte dello sfondo; se non basta si passa alle corsie
       viste dall’alto. I telefoni hanno bisogno della TV libera: meglio una corsa più semplice che uno che si scollega */
    const scatti = vero > 0.25 ? 4 : vero > 0.07 && Pista.s?.alMinimo() ? 1 : -2;
    Pista.piano = Pista.s && Pista.via && !ferma ? Math.max(0, Pista.piano + scatti) : 0;
    if (Pista.piano > (Pista.poco ? 30 : 14)) {
      Pista.piano = 0;
      if (!Pista.poco) Pista.poco = true;
      else {
        Pista.s = null;
        Pista.box.classList.add('piatta');
        for (const e of Pista.nomi.children) e.style.transform = '';
        Pista.nomi.hidden = false;
      }
    }
    if (Pista.via && !ferma) {
      const [k] = R.ord,
        manca = PISTA_L - (Pista.t > 0 ? pistaDove(R.via[k], Pista.t) : 0),
        secondo = R.via[R.ord[1]].t - R.via[k].t,
        // testa a testa: gli ultimi metri al rallentatore
        meta = secondo < 0.2 && manca < 3 && Pista.t < R.via[k].t + 0.12 ? 0.3 : 1;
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
    if (ancora || (Pista.via && Pista.t < PISTA_T + 9)) return Pista.muovi();
    // fermi alle gabbie o al traguardo: respirano e scuotono la testa, con pochi disegni al secondo e solo se la TV ce la fa
    Pista.riposo = vero > 0.16 ? (Pista.riposo || 0) + 1 : 0;
    if (Pista.s && !Pista.poco && Pista.riposo < 6) setTimeout(Pista.muovi, 50);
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
      dici(R.via[R.ord[1]].t - fine < 0.2 ? `Per un soffio: ${nome(R.ord[0])}!` : `${nome(R.ord[0])}!`);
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
  /* quanto bisogna allontanarsi perché una scatola [x0, x1, y0, y1, z0, z1] stia tutta nell’inquadratura, guardando il punto c da girata a e
     dall’alto h: si provano gli otto spigoli */
  serve([x0, x1, y0, y1, z0, z1], c, a, h, prop) {
    const T = Math.tan(0.25) * 0.94,
      [sa, ca, sh, ch] = [Math.sin(a), Math.cos(a), Math.sin(h), Math.cos(h)];
    let d = 0;
    for (const x of [x0 - c[0], x1 - c[0]])
      for (const y of [y0 - c[1], y1 - c[1]])
        for (const z of [z0 - c[2], z1 - c[2]]) {
          const verso = (x * sa + z * ca) * ch + y * sh,
            alto = y * ch - (x * sa + z * ca) * sh,
            largo = x * ca - z * sa;
          d = Math.max(d, verso + Math.abs(alto) / T, verso + Math.abs(largo) / (T * prop));
        }
    return d;
  },
  // dove si mette la ripresa: il punto che guarda, d quanto è lontana, a quanto è girata verso il muso, h quanto guarda dall’alto
  regia(R, X, prop) {
    const n = R.c.length,
      t = Pista.t,
      m = (n * CORSIA) / 2,
      ord = [...X].sort((a, b) => b - a),
      ferma = (x, y, z, a, h, v, scatola) => ({ x, y, z, a, h, v, d: Pista.serve(scatola, [x, y, z], a, h, prop) });
    if (R.s === 'arrivo') {
      const w = R.ord[0],
        [x, z] = [X[w], (w - (n - 1) / 2) * CORSIA],
        a = 0.62 - 0.2 * Math.min(1, Pista.vince) + 0.1 * Math.sin(Pista.ora / 4000);
      return ferma(x + 0.2, 1.25, z, a, 0.13, 1.7, [x - 0.9, x + 1.3, 0, 2.55, z - 0.3, z + 0.3]);
    }
    if (R.s === 'punta' || t <= 0) return ferma(0.4, 1.05, m * 0.2, 0.62, 0.2, 4, [-1, 1.5, 0.1, 2.3, -m, m]);
    // si guardano i primi: chi resta troppo indietro esce dall’inquadratura, come in televisione
    const coda = Math.max(ord[n - 1], ord[0] - 9),
      fine = morbida(ord[0] - PISTA_L, -34, -13), // sul traguardo ci si mette esattamente di fianco: chi è davanti si vede davvero
      via = 1 - morbida(t, 0.4, 3.4),
      a = tra(tra(0.3 + 0.2 * Math.sin(t * 0.55 + 0.6), 0.62, via), 0, fine),
      h = tra(0.11 + n * 0.011 + 0.03 * Math.sin(t * 0.4), 0.1 + n * 0.014, fine),
      x = Math.min(PISTA_L + 2, (ord[0] + coda) / 2 + 0.7);
    return ferma(x, 0.95, m * 0.25, a, h, 5, [Math.min(x - 2, coda - 0.4), Math.max(x + 2, ord[0] + 1.6), 0, 2.2, -m, m - 0.25]);
  },
  // la neve che schizza dagli zoccoli: nasce quando una zampa si stacca e svanisce in mezzo secondo
  schizzi(dt) {
    const L = Pista.neve;
    for (const p of L) {
      p.e += dt / p.d;
      p.x += p.vx * dt;
      p.y = Math.max(0.02, p.y + p.vy * dt);
      p.z += p.vz * dt;
      p.vy -= (p.r < 0.05 ? 6.5 : 1.6) * dt;
      p.vx *= 1 - 2.2 * dt;
    }
    Pista.neve = L.filter(p => p.e < 1);
    if (Pista.neve.length > 140) Pista.neve.splice(0, Pista.neve.length - 140);
    return Pista.soffi.scrivi(
      Pista.neve.map(p => [
        p.x,
        p.y,
        p.z,
        p.r < 0.05 ? p.r : p.r * (0.5 + 1.1 * p.e),
        Pista.bianco,
        (p.r < 0.05 ? 0.95 : 0.5) * (1 - p.e) ** 1.3,
      ]),
    );
  },
  zolla(x, z, v) {
    const a = (p, q) => p + Math.random() * (q - p);
    for (let i = 0; i < (Pista.poco ? 1 : 4); i++)
      Pista.neve.push({ x: x + a(-0.1, 0.1), y: 0.05, z: z + a(-0.07, 0.07), vx: v * a(0.05, 0.4), vy: a(0.5, 1.9), vz: a(-0.35, 0.35), r: i > 1 ? a(0.02, 0.04) : a(0.13, 0.24), d: a(0.35, 0.65), e: 0 }); // prettier-ignore
  },
  disegna(R, X, dt) {
    const s = Pista.s;
    if (!s.misura()) return false;
    if (Pista.via && Pista.t > 0) s.ritmo(dt);
    const luce = IPPO_LUCE[S.tema === 'light' ? 'giorno' : 'sera'],
      n = R.c.length,
      F = Pista.f,
      prop = Pista.tela.width / Pista.tela.height,
      arrivo = R.s === 'arrivo',
      ora = Pista.ora / 1000,
      meta = Pista.regia(R, X, prop),
      c = (Pista.cam ||= { ...meta });
    if (arrivo) Pista.vince = Math.min(1, Pista.vince + dt * 0.8);
    let resta = 0;
    for (const k of ['x', 'y', 'z', 'd', 'a', 'h']) {
      const v = meta[k] - c[k];
      let e = 1 - Math.exp(-dt * (k === 'd' || k === 'a' ? Math.min(2.2, meta.v) : meta.v));
      // in corsa si segue da vicino: la ripresa va già alla velocità del gruppo e corregge solo il resto
      if (k === 'x' && !arrivo && Pista.t > 0) {
        const passo = Pista.prima ? meta.x - (Pista.mira ?? meta.x) : 0;
        c.x += passo;
        c.x += (meta.x - c.x) * (1 - Math.exp(-dt * 1.6));
        continue;
      }
      c[k] += v * e;
      resta += Math.abs(v * (1 - e));
    }
    Pista.mira = meta.x;
    const vede = c.d * 0.5 * prop,
      fine =
        Pista.t > PISTA_T - 3 ? morbida(Pista.t, PISTA_T - 3, PISTA_T - 1) * (1 - morbida(Pista.t, PISTA_T + 5, PISTA_T + 8)) : 0,
      cose = ippoFermo(F, { x: c.x, n, L: PISTA_L, t: Pista.t, ora, salta: Pista.poco ? 0 : fine, vede, luce, poco: Pista.poco }),
      teste = [];
    let corrono = 0;
    R.c.forEach((_, k) => {
      const v = Pista.prima ? Math.max(0, X[k] - (Pista.prima[k] ?? X[k])) / Math.max(0.001, dt) : 0,
        io = Pista.corpi[k],
        x = X[k],
        z = (k - (n - 1) / 2) * CORSIA;
      // quanto galoppa cambia piano, così la falcata non trema se un fotogramma arriva tardi
      io.a += (Math.min(1, v / 8.5) - io.a) * Math.min(1, dt * 7);
      if (io.a < 0.01) io.a = 0;
      const da = io.f;
      // la falcata segue i metri fatti: gli zoccoli non scivolano
      if (io.a) io.f += (v * dt) / (CAV_FALCATA * (0.35 + 0.65 * io.a));
      if (v > 0.05 || io.a) corrono = 1;
      cavPosa(io.z, {
        f: io.f,
        r: io.a,
        ora: ora + k * 1.7,
        vince: arrivo && k === R.ord[0] ? morbida(Pista.vince, 0.1, 0.7) : 0,
        spinge: fine,
      });
      if (io.a > 0.3)
        for (const [q, l, dx] of [
          [CAV_TOCCA.dietro[0], -1, -0.5],
          [CAV_TOCCA.dietro[1], 1, -0.5],
          [CAV_TOCCA.davanti[0], -1, 0.3],
          [CAV_TOCCA.davanti[1], 1, 0.3],
        ]) {
          // prettier-ignore
          const via = q + CAV_TERRA * 0.8;
          if (Math.floor(io.f - via) > Math.floor(da - via)) Pista.zolla(x + dx - 0.35, z + l * CAV_LATO, v);
        }
      const M = Mat.da(FERMO3, [x, 0, z]),
        [manto, crini, balze, maniche] = CAV_MANTI[k],
        colore = CAV_COLORI[k];
      cose.push({
        f: F.cavallo,
        m: M,
        c: lineare(manto),
        z: io.z,
        tinte: (io.tinte ||= [colore, crini, balze, maniche].flatMap(lineare)),
        lucido: 0.3,
      });
      cose.push({
        f: F.numero,
        m: Mat.per(M, io.z.subarray(0, 16)),
        c: [0.86, 0.86, 0.84],
        q: [k * 0.125, 0.5, 0.125, 0.125],
        su: 1,
        piatto: 1,
      });
      if (Pista.poco) cose.push({ f: F.disco, m: Mat.da(FERMO3, [x, 0.004, z], [1.15, 0.01, 0.6]), c: lineare(luce.neve).map(q => q * 0.62), piatto: 1 }); // prettier-ignore
      const [tx, ty] = cavVa(io.z, CO.capo, [0.3, 1.95]);
      teste.push([x + tx, ty, z]);
    });
    Pista.prima = X;
    Pista.bianco = lineare(luce.neve).map(q => Math.min(1, q * 1.25) ** (1 / 2.2));
    const largo = Math.min(vede * 1.15 + 1, 12),
      V = s.disegna({
        cose,
        occhio: [c.x + Math.sin(c.a) * Math.cos(c.h) * c.d, c.y + Math.sin(c.h) * c.d, c.z + Math.cos(c.a) * Math.cos(c.h) * c.d],
        mira: [c.x, c.y, c.z],
        raggio: Math.max((n * CORSIA) / 2 + 1.5, largo),
        centro: [c.x, 0, 0],
        sole: [-0.5, 0.68, 0.54],
        buio: luce.buio,
        luce: luce.luce,
        nebbia: [...lineare(luce.basso), 0.0098],
        soffi: Pista.schizzi(dt),
        ombre: !Pista.poco,
        profondo: 170,
      });
    Pista.nomi.hidden = arrivo;
    if (!arrivo) Pista.etichette(teste, V);
    return resta > 0.004 || !!corrono;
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
