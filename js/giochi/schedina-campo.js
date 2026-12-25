// Il campo della Schedina: calcio da tavolo in 3D, con le figurine sulla base. Le regole stanno in js/giochi/schedina.js, il 3D di base in js/tv/scena.js.
// Il copione (R.via) dice già che cosa succede: qui si mette in scena un'azione per volta, sulla partita dove sta succedendo.
// Ogni azione è una funzione del tempo: da u secondi si ricava dove sono palla e giocatori, quindi si può riprendere da qualunque punto.
// Campo.box resta sempre lo stesso anche se la pagina si ridisegna. Senza 3D, o con le animazioni ridotte, lo stesso campo visto dall'alto.
const CAM_L = 13, // metà della lunghezza del tavolo
  CAM_W = 8.2, // metà della larghezza
  PORTA_W = 1.75, // metà della porta
  PORTA_H = 1.5,
  MINUTI = 7.5, // quanti minuti di partita passano in un secondo, tra un'azione e l'altra
  TIRO = 2.25, // quando la palla arriva: si sa com'è finita
  DURA = { gol: 4.1, palo: 3.5, para: 3.5, fuori: 3.4, var: 6.6 };
/* chi sta dove, visto da chi attacca verso destra */
const CAM_NOI = [[-12.1, 0], [-1.5, -5], [-2.6, -1.8], [-2.6, 1.8], [-1.5, 5], [3.2, -3.7], [2.4, 0], [3.2, 3.7], [7.6, -5.3], [8.3, 0.6], [7.6, 5.3]], // prettier-ignore
  CAM_LORO = [[12.35, 0], [8.7, -4.3], [9.8, -1.5], [9.8, 1.7], [8.7, 4.4], [5.4, -3], [4.7, 0.5], [5.4, 3.4], [-3.4, -3.2], [-2.6, 0.9], [-3.4, 4]]; // prettier-ignore
const dadoSuo = z => () => (z = (z * 16807) % 2147483647) / 2147483647; // sempre gli stessi numeri per la stessa azione
const morbida = (u, a, b) => {
  const k = Math.max(0, Math.min(1, (u - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const tra = (a, b, k) => a + (b - a) * k;
/* IL COPIONE DI UN'AZIONE: chi tocca la palla, dove, e quando. x è l'evento */
const camAzione = x => {
  const d = dadoSuo(x.z + 7),
    s = d() < 0.5 ? -1 : 1, // da che parte si attacca
    lato = d() < 0.5 ? -1 : 1, // da che parte si tira
    ala = s < 0 ? 8 : 10,
    rete = x.e === 'gol' || x.e === 'var',
    zt =
      lato * (rete ? 0.7 + d() * 0.75 : x.e === 'para' ? 0.5 + d() * 0.7 : x.e === 'palo' ? PORTA_W : PORTA_W + 0.7 + d() * 0.9),
    ht = x.e === 'palo' ? 0.75 : x.e === 'fuori' ? 0.7 + d() * 1.6 : 0.25 + d() * 0.95,
    mossi = {}, // numero di maglia: [parte, arriva, dove]
    k = []; // la palla: [quando arriva, x, z, altezza della parabola, altezza all'arrivo]
  let tira = 9,
    via = 1.86;
  if (x.r) {
    // rigore
    via = 1.75;
    k.push([0, 9.3, 0, 0, 0.18]);
    mossi[9] = [0.9, via, [9, -0.05]];
  } else {
    const tipo = d(),
      p0 = [3.4 + d(), (d() - 0.5) * 2.4],
      p1 = [tipo < 0.4 ? 10.3 : 7.6 + d(), s * (tipo < 0.4 ? 5.2 : 3.4)],
      p2 = tipo < 0.75 ? [9.4 + d() * 1.3, (d() - 0.5) * 2.6] : null;
    k.push([0.15, p0[0], p0[1], 0, 0.18]);
    mossi[6] = [-0.6, 0.15, [p0[0] - 0.42, p0[1]]];
    k.push([0.8, p1[0], p1[1], tipo < 0.4 ? 0.7 : 0.1, 0.18]);
    if (p2) {
      mossi[ala] = [0, 0.8, [p1[0] - 0.42, p1[1]]];
      k.push([1.05, p1[0] + 0.1, p1[1], 0, 0.18], [1.62, p2[0], p2[1], tipo < 0.4 ? 1.7 : 0.15, tipo < 0.4 ? 0.85 : 0.18]);
      mossi[9] = [0.7, 1.62, [p2[0] - 0.42, p2[1]]];
    } else {
      // tiro da lontano
      tira = ala;
      mossi[ala] = [0, 0.8, [p1[0] - 0.42, p1[1]]];
      mossi[9] = [0.6, 1.8, [10.4, -s * 1.6]];
      via = 1.7;
      k.push([1.5, p1[0] + 0.5, p1[1] - s * 0.8, 0, 0.18]);
      mossi[ala + 0.5] = [1.0, 1.5, [p1[0] + 0.08, p1[1] - s * 0.8]];
    }
  }
  k.push([via, k.at(-1)[1], k.at(-1)[2], 0, k.at(-1)[4]]);
  k.push([TIRO, rete ? CAM_L + 0.45 : x.e === 'fuori' ? CAM_L + 1.2 : x.e === 'palo' ? CAM_L - 0.12 : 12.1, zt, 0.12, ht]);
  if (rete) k.push([TIRO + 0.3, CAM_L + 0.85, zt * 0.94, 0, 0.18], [TIRO + 0.7, CAM_L + 0.7, zt * 0.9, 0, 0.18]);
  if (x.e === 'palo') k.push([TIRO + 0.65, 10.2, zt + lato * 2.4, 0.9, 0.18], [TIRO + 1.3, 8, zt + lato * 4, 0, 0.18]);
  if (x.e === 'para') k.push([TIRO + 0.55, 10.6, zt + lato * 3.2, 0.8, 0.18], [TIRO + 1.2, 9.6, zt + lato * 5, 0, 0.18]);
  if (x.e === 'fuori') k.push([TIRO + 0.5, CAM_L + 3, zt * 1.5, 0.2, 0.18]);
  // il portiere: para, sfiora o si butta dall'altra parte
  const tuffo = x.e === 'para' ? zt * 0.9 : d() < 0.4 ? -lato * 1.1 : zt * 0.42;
  return { k, mossi, tira, via, rete, zt, tuffo, s, rig: x.r, corsa: [10.2 + d(), s * 6.2] };
};
const camPalla = (A, u) => {
  const K = A.k;
  if (u <= K[0][0]) return [K[0][1], K[0][4], K[0][2]];
  for (let i = 1; i < K.length; i++) {
    if (u > K[i][0]) continue;
    const [a, b] = [K[i - 1], K[i]],
      q = (u - a[0]) / (b[0] - a[0] || 1),
      f = i > 1 && b[0] <= TIRO ? q : 1 - (1 - q) ** 1.5; // i passaggi rallentano, il tiro no
    return [tra(a[1], b[1], f), tra(a[4], b[4], f) + 4 * b[3] * q * (1 - q), tra(a[2], b[2], f)];
  }
  const z = K.at(-1);
  return [z[1], z[4], z[2]];
};
/* dove sono tutti: indietro = quanto si è ancora a centrocampo (1) o già in attacco (0). [x, z, inclinazione avanti, di lato, giro, salto] */
const camGente = (A, x, u, indietro, ora) => {
  const L = [],
    dopo = u - TIRO,
    esulta = A.rete && dopo > 0.25 && !(x.e === 'var' && dopo > 2.2);
  for (const [t, F] of [
    [0, CAM_NOI],
    [1, CAM_LORO],
  ])
    F.forEach(([bx, bz], i) => {
      const n = i * 7.3 + t * 3.1 + (x.z % 97),
        giocano = i > 0;
      let px = bx + (giocano ? Math.sin(ora * 0.7 + n) * 0.35 - indietro * (t ? 4.2 : 4.6) : 0),
        pz = bz + Math.sin(ora * 0.55 + n * 1.7) * (giocano ? 0.4 : 0.25),
        su = 0,
        fianco = 0,
        giro = 0,
        salto = 0;
      if (A.rig && giocano && !(t === 0 && i === 9)) px = Math.min(px, 6.2 - (i % 3) * 0.5); // sul rigore stanno tutti fuori area
      if (!t && i) {
        for (const m of [A.mossi[i], A.mossi[i + 0.5]])
          if (m) {
            const k = morbida(u, m[0], m[1]);
            px = tra(px, m[2][0], k);
            pz = tra(pz, m[2][1], k);
          }
        if (i === A.tira) su = Math.max(0, 1 - Math.abs(u - A.via) / 0.16) * 0.5;
        if (esulta) {
          // chi ha segnato va alla bandierina, gli altri dietro
          const k = morbida(dopo, 0.25, 1.1),
            [cx, cz] = A.corsa,
            q = i === A.tira ? [cx, cz] : i > 4 ? [cx - 1.1 - (i % 3) * 0.75, cz - A.s * (0.5 + ((i * 5) % 4) * 0.62)] : null;
          if (q) {
            px = tra(px, q[0], k);
            pz = tra(pz, q[1], k);
            if (k > 0.9) {
              salto = Math.abs(Math.sin(dopo * 7 + i)) * 0.32;
              if (i === A.tira) giro = dopo * 7;
            }
          }
        }
      }
      if (t && !i) {
        const k = morbida(u, TIRO - 0.38, TIRO + 0.05);
        pz = tra(pz, A.tuffo, k);
        px = tra(px, 12.3, k);
        fianco = k * 1.15 * Math.sign(A.tuffo) * (1 - morbida(dopo, 0.7, 1.2));
      } else if (t && giocano && i < 5 && !A.rig) {
        // la difesa segue la palla
        const [qx, , qz] = camPalla(A, u - 0.25),
          k = 0.34 * morbida(u, 0.2, 1.4) * (1 - morbida(dopo, 0, 0.8));
        px = tra(px, Math.min(qx + 0.9, 11.4), k);
        pz = tra(pz, qz, k * 0.8);
      }
      L.push([px, pz, su, fianco, giro, salto, t, i]);
    });
  // nessuno sale sopra un altro
  for (let g = 0; g < 3; g++)
    for (let a = 0; a < L.length; a++)
      for (let b = a + 1; b < L.length; b++) {
        const dx = L[b][0] - L[a][0],
          dz = L[b][1] - L[a][1],
          h = Math.hypot(dx, dz) || 0.01;
        if (h > 0.84) continue;
        const v = (0.84 - h) / 2 / h;
        L[a][0] -= dx * v;
        L[a][1] -= dz * v;
        L[b][0] += dx * v;
        L[b][1] += dz * v;
      }
  return L;
};
// i portieri: due colori che non si confondono con le maglie della partita
const camPortieri = m =>
  ['#ff9f0a', '#d7f03c', '#ff6fae', '#e9e9ee', '#17b8c4'].filter(c => !m.cc.some(x => schSimili(x, c))).slice(0, 2);
/* LE FORME */
const camAnello = (r, w, da = 0, a = 2 * Math.PI) => {
  const f = Forma.nuova(),
    n = 48;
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
const camForme = s => {
  const mio = [1, 1, 1, 1],
    pelle = [0.72, 0.42, 0.28, 0],
    capelli = [0.05, 0.03, 0.02, 0],
    calzoni = [0.82, 0.83, 0.85, 0],
    base = [0.86, 0.86, 0.84, 0],
    su = (f, x, y, z) => {
      for (let i = 0; i < f.p.length; i += 3) {
        f.p[i] += x;
        f.p[i + 1] += y;
        f.p[i + 2] += z;
      }
      return f;
    },
    tubo = (p, c, o) => Forma.tubo(p, c, { giri: 14, passi: 8, ...o }),
    uomo = [
      // la base: mezza sfera bianca con il bordo della maglia
      tubo([[0, 0, 0.3], [0, 0.03, 0.4], [0, 0.1, 0.4], [0, 0.16, 0.32], [0, 0.2, 0.02]], base, { giri: 20 }), // prettier-ignore
      tubo([[0, 0.07, 0.4], [0, 0.1, 0.42], [0, 0.13, 0.385]], mio, { giri: 20, passi: 4 }), // prettier-ignore
      ...[-0.09, 0.09].flatMap(z => [
        su(tubo([[0, 0.16, 0.055], [0, 0.42, 0.06]], mio, { giri: 8, passi: 3 }), 0, 0, z), // prettier-ignore
        su(tubo([[0, 0.4, 0.075], [0, 0.6, 0.1]], calzoni, { giri: 8, passi: 3 }), 0, 0, z), // prettier-ignore
        su(Forma.palla([0.05, 0.19, 0], 0.075, capelli, 8), 0, 0, z),
      ]),
      tubo([[0, 0.52, 0.1], [0, 0.58, 0.15], [0, 0.8, 0.165], [0, 0.97, 0.175], [0, 1.05, 0.08], [0, 1.08, 0.02]], mio, { passi: 12, schiaccia: 1.25 }), // prettier-ignore
      Forma.palla([0, 1.2, 0], 0.135, pelle, 12),
      Forma.palla([-0.025, 1.235, 0], 0.137, capelli, 12),
    ];
  // braccia: spalla, gomito, mano
  for (const l of [-1, 1])
    uomo.push(
      su(tubo([[0, 1, 0.06], [0.04, 0.8, 0.055]], mio, { giri: 8, passi: 4 }), 0, 0, l * 0.24), // prettier-ignore
      su(tubo([[0.04, 0.8, 0.045], [0.14, 0.64, 0.035]], pelle, { giri: 8, passi: 4 }), 0, 0, l * 0.24), // prettier-ignore
    );
  // la palla: bianca con le toppe scure
  const palla = [Forma.palla([0, 0, 0], 0.2, [0.9, 0.9, 0.88, 0], 16)];
  for (const [x, y, z] of [
    [0, 1, 0],
    [0.894, 0.447, 0],
    [0.276, 0.447, 0.851],
    [-0.724, 0.447, 0.526],
    [-0.724, 0.447, -0.526],
    [0.276, 0.447, -0.851],
  ])
    for (const v of [1, -1])
      palla.push(Forma.palla([x * v * 0.145, y * v * 0.145, z * v * 0.145], 0.066, [0.02, 0.02, 0.025, 0], 7));
  // la porta, con la rete
  const bianco = [0.9, 0.9, 0.9, 0],
    corda = [0.62, 0.64, 0.68, 0],
    filo = (x, y, z, w, h, p, c = corda) => {
      const f = Forma.scatola(w, h, p, 0.006, 1);
      for (let i = 0; i < f.c.length; i += 4) f.c.splice(i, 4, ...c);
      return su(f, x, y, z);
    },
    G2 = PORTA_W * 2,
    PR = 1.15,
    porta = [
      filo(0, PORTA_H / 2, -PORTA_W, 0.12, PORTA_H, 0.12, bianco),
      filo(0, PORTA_H / 2, PORTA_W, 0.12, PORTA_H, 0.12, bianco),
      filo(0, PORTA_H, 0, 0.12, 0.12, G2 + 0.12, bianco),
    ];
  for (let i = 0; i <= 12; i++)
    porta.push(
      filo(PR, PORTA_H / 2, -PORTA_W + (G2 * i) / 12, 0.018, PORTA_H, 0.018),
      filo(PR / 2, PORTA_H, -PORTA_W + (G2 * i) / 12, PR, 0.018, 0.018),
    );
  for (let i = 0; i < 5; i++) {
    const y = (PORTA_H * i) / 5 + 0.04,
      x = (PR * (i + 1)) / 5;
    porta.push(filo(PR, y, 0, 0.018, 0.018, G2), filo(x, PORTA_H, 0, 0.018, 0.018, G2));
    for (const l of [-1, 1])
      porta.push(filo(PR / 2, y, l * PORTA_W, PR, 0.018, 0.018), filo(x, PORTA_H / 2, l * PORTA_W, 0.018, PORTA_H, 0.018));
  }
  // le righe del campo
  const riga = (x, z, w, d) => su(Forma.scatola(w, 0.02, d, 0.004, 1), x, 0, z),
    q = 0.1,
    alto = f => su(f, 0, 0.01, 0),
    righe = [
      riga(0, 0, q, CAM_W * 2),
      riga(0, -CAM_W, CAM_L * 2 + q, q),
      riga(0, CAM_W, CAM_L * 2 + q, q),
      alto(camAnello(2.1, q)),
      alto(camAnello(0.09, 0.18)),
    ];
  for (const l of [-1, 1]) {
    righe.push(riga(l * CAM_L, 0, q, CAM_W * 2));
    for (const [w, d] of [
      [4.1, 4.9],
      [1.6, 2.9],
    ])
      righe.push(riga(l * (CAM_L - w), 0, q, d * 2), riga(l * (CAM_L - w / 2), -d, w, q), riga(l * (CAM_L - w / 2), d, w, q));
    const g = l > 0 ? Math.PI : 0;
    righe.push(
      su(camAnello(1.7, q, g - 0.79, g + 0.79), l * (CAM_L - 2.9), 0.01, 0),
      su(camAnello(0.08, 0.16), l * (CAM_L - 2.9), 0.01, 0),
    );
  }
  return {
    uomo: s.forma(Forma.insieme(...uomo)),
    palla: s.forma(Forma.insieme(...palla)),
    porta: s.forma(Forma.insieme(...porta)),
    righe: s.forma(Forma.insieme(...righe)),
    striscia: s.forma(Forma.scatola((CAM_L * 2 + 3) / 10, 0.1, CAM_W * 2 + 2.4, 0.01, 1)),
    tavolo: s.forma(Forma.scatola(CAM_L * 2 + 5.4, 0.7, CAM_W * 2 + 4.6, 0.3, 4)),
    sponda: s.forma(Forma.scatola(CAM_L * 2 + 4.4, 0.75, 0.32, 0.12, 3)),
    spondina: s.forma(Forma.scatola(0.32, 0.75, CAM_W * 2 + 3.5, 0.12, 3)),
  };
};
// il pubblico: un soffio che sale e scende. verso: 1 di gioia, 0 di delusione
const boato = (dura, forza, verso = 1) => {
  if (!S.sound) return;
  try {
    audio();
    const n = Math.floor(ac.sampleRate * dura),
      b = ac.createBuffer(1, n, ac.sampleRate),
      x = b.getChannelData(0),
      q = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain(),
      t = ac.currentTime + 0.01;
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    q.buffer = b;
    f.type = 'bandpass';
    f.Q.value = 0.7;
    f.frequency.setValueAtTime(verso ? 620 : 760, t);
    f.frequency.linearRampToValueAtTime(verso ? 1150 : 380, t + dura * 0.35);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(forza, t + (verso ? 0.12 : 0.2));
    g.gain.exponentialRampToValueAtTime(0.001, t + dura);
    q.connect(f).connect(g).connect(uscita);
    q.start(t);
  } catch {}
};
const fischio = (volte = 1) => {
  for (let i = 0; i < volte; i++) for (const f of [2350, 2480]) beep(f, i === volte - 1 ? 0.55 : 0.2, 'sine', 0.14, i * 0.32);
};
const Campo = {
  box: null,
  s: null,
  per: null, // di quale giornata è il campo montato
  min: 0,
  u: null, // secondi dentro l'azione; null mentre il tempo corre
  att: 0, // da quanto si guarda questa partita
  ora: 0,
  chiesto: 0,
  piano: 0,
  monta(R) {
    const posto = $('#schCampo');
    if (!posto) return;
    if (!Campo.box || Campo.s?.fine()) {
      Campo.box = document.createElement('div');
      Campo.box.innerHTML =
        '<canvas></canvas><p class="schtab"></p><b class="schmin cifre"></b><strong class="schgol" aria-hidden="true"></strong>';
      [Campo.tela, Campo.tab, Campo.orol, Campo.urlo] = Campo.box.children;
      Campo.s = calm ? null : Scena(Campo.tela);
      Campo.f = Campo.s && camForme(Campo.s);
      Campo.per = null;
    }
    if (Campo.box.parentNode !== posto) posto.append(Campo.box);
    const per = `${R.id}.${R.q}`;
    if (Campo.per !== per)
      // anche dopo aver ricaricato la pagina: si riparte dall'ultima cosa successa
      Object.assign(Campo, {
        per,
        min: R.e ? R.via[R.e - 1].t : 0,
        u: null,
        att: R.e ? 0 : -1.6,
        cam: null,
        dice: '',
        fine: 0,
        x: null,
        A: null,
        k: null,
      });
    if (!Campo.dice) Campo.dici(R.e ? 'Si riprende' : 'Fischio d’inizio');
    else $('#cronaca').textContent = Campo.dice;
    Campo.muovi();
  },
  muovi() {
    Campo.chiesto ||= requestAnimationFrame(Campo.passo);
  },
  dici(t) {
    Campo.dice = t;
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
  grida(t) {
    Campo.urlo.textContent = t;
    if (t && !calm)
      Campo.urlo.animate(
        [
          { opacity: 0, transform: 'scale(0.5)' },
          { opacity: 1, transform: 'scale(1.06)', offset: 0.7 },
          { opacity: 1, transform: 'none' },
        ],
        300,
      );
  },
  passo(ora) {
    Campo.chiesto = 0;
    const R = S.R;
    if (S.view !== 'game' || R?.g !== 'schedina' || `${R.id}.${R.q}` !== Campo.per || R.s !== 'gioca' || !Campo.box.isConnected)
      return;
    const vero = Math.min(0.5, (ora - Campo.ora) / 1000 || 0.016),
      ferma = side || shotOn || $('#regole').open; // un pannello copre la partita: la si aspetta
    Campo.ora = ora;
    // troppo lento per il 3D anche alla risoluzione più bassa: si passa al campo visto dall'alto
    Campo.piano = Campo.s && !ferma && vero > 0.2 ? Campo.piano + 1 : 0;
    if (Campo.piano > 7) {
      const t = document.createElement('canvas');
      Campo.tela.replaceWith(t);
      Campo.tela = t;
      Campo.s = null;
    }
    if (!ferma) Campo.avanti(R, vero);
    if (S.R !== R || R.s !== 'gioca') return;
    Campo.disegna(R, vero);
    ferma ? setTimeout(Campo.muovi, 300) : Campo.muovi();
  },
  // il prossimo evento da far vedere, e quello che succede intanto sugli altri campi
  avanti(R, dt) {
    const prima = Campo.att;
    Campo.att += dt;
    if (prima < 0 && Campo.att >= 0) fischio();
    if (Campo.att < 0) return;
    // dopo il gol R.e è già avanti, ma l'azione in corso resta la sua finché non finisce l'esultanza
    const x = Campo.u == null ? R.via.slice(R.e).find(x => !x.f) : Campo.x,
      nome = (e, l) => [R.m[e.k].c, R.m[e.k].o][l ?? e.l];
    if (Campo.u == null) {
      Campo.min += dt * MINUTI;
      const y = R.via[R.e];
      if (y?.f && Campo.min >= y.t) {
        // gol da un altro campo: lo dice la telecronaca e si accende la scheda
        R.e++;
        Campo.dici(`Gol anche per ${nome(y)}: ${schPunteggio(R, y.k).join('-')} con ${nome(y, 1 - y.l)}`);
        boato(0.9, 0.12);
        return Campo.segnato(y);
      }
      if (x && Campo.min >= x.t && Campo.att > 0.9) {
        Campo.min = x.t;
        Campo.u = -0.4;
        Object.assign(Campo, { x, A: camAzione(x), esito: 0, calcio: 0 });
        Campo.dici(x.r ? `Rigore per ${nome(x)}!` : `${nome(x)} attacca${x.t > 84 ? ', ultimi minuti' : ''}`);
        if (x.r) fischio();
      } else if (x) Campo.min = Math.min(Campo.min, x.t);
      else if (Campo.min >= 94) {
        Campo.min = 94;
        if (!Campo.fine) {
          fischio(3);
          Campo.dici('Triplice fischio, è finita');
        }
        if ((Campo.fine += dt) > 1.9) {
          schFinale(R);
          render({});
        }
      }
      return;
    }
    const u = (Campo.u += dt),
      A = Campo.A;
    if (!x || !A) return void (Campo.u = null);
    if (!Campo.calcio && u > A.via) {
      Campo.calcio = 1;
      beep(150, 0.09, 'triangle', 0.35);
    }
    const chi = P(x.p) ? name(x.p) : '';
    if (Campo.esito < 1 && u >= TIRO) {
      Campo.esito = 1;
      if (x.e === 'gol') {
        R.e = R.via.indexOf(x) + 1;
        const r = schPunteggio(R, x.k),
          pari = r[0] === r[1];
        Campo.dici(
          `${chi ? `Segna ${chi}! ` : 'Gol! '}${nome(x)} ${pari ? 'pareggia' : r[x.l] - r[1 - x.l] === 1 ? 'in vantaggio' : r[x.l] > r[1 - x.l] ? 'dilaga' : 'accorcia'}`,
        );
        Campo.grida('GOL!');
        boato(2.6, 0.32);
        good();
        Campo.segnato(x);
      } else if (x.e === 'var') {
        Campo.dici(chi ? `Segna ${chi}!` : 'Gol!');
        Campo.grida('GOL!');
        boato(1.8, 0.32);
        good();
      } else {
        if (x.e === 'palo') beep(1240, 0.5, 'triangle', 0.3);
        Campo.dici(
          {
            palo: `Palo${chi ? ` di ${chi}` : ''}!`,
            para: x.r ? 'Rigore parato!' : 'Parata!',
            fuori: `Fuori di poco${chi ? `, che occasione per ${chi}` : ''}`,
          }[x.e],
        );
        Campo.grida({ palo: 'PALO!', para: 'PARATA!', fuori: 'FUORI!' }[x.e]);
        boato(1.5, 0.2, 0);
      }
    }
    if (x.e === 'var' && Campo.esito === 1 && u > TIRO + 1.7) {
      Campo.esito = 2;
      Campo.dici('Un momento: il VAR sta controllando');
      Campo.grida('VAR…');
      rullo(1.6);
    }
    if (x.e === 'var' && Campo.esito === 2 && u > TIRO + 3.3) {
      Campo.esito = 3;
      Campo.dici(`Gol annullato: ${nome(x)} non ci crede`);
      Campo.grida('ANNULLATO!');
      buzz();
    }
    if (u > (DURA[x.e] || 3.5)) {
      R.e = Math.max(R.e, R.via.indexOf(x) + 1);
      Campo.grida('');
      Object.assign(Campo, { u: null, att: 0, cam: null, A: null });
    }
  },
  // cambia un punteggio: si aggiornano schede, telefoni e chi sta vincendo
  segnato(x) {
    render({}, true);
    const e = app.querySelector(`.schpart[data-k="${x.k}"]`);
    if (!calm)
      e?.animate?.([{ boxShadow: 'inset 0 0 0 0.25rem var(--gn)' }, { boxShadow: 'inset 0 0 0 0.25rem transparent' }], 1900);
  },
  disegna(R, dt) {
    const x = (Campo.u == null && R.via.slice(R.e).find(x => !x.f)) || Campo.x || R.via.at(-1);
    if (Campo.x !== x) Object.assign(Campo, { x, A: null });
    const A = (Campo.A ||= camAzione(x)),
      m = R.m[x.k],
      [ris, minuto] = [schPunteggio(R, x.k), Math.floor(Campo.min)],
      u = Campo.u ?? -9,
      t = Campo.ora / 1000,
      corre = Campo.u == null,
      indietro = corre ? 1 : 1 - morbida(u, -0.4, 1.1),
      gente = camGente(A, x, u, indietro, t),
      verso = x.l ? -1 : 1; // chi gioca in casa attacca verso destra
    const tab = `${m.c}|${ris}|${m.o}`;
    if (Campo.tab.dice !== tab) {
      Campo.tab.dice = tab;
      Campo.tab.innerHTML = `${Sch.maglia(m.cc[0])}<span>${esc(m.c)}</span><b class="cifre">${ris[0]}<i>-</i>${ris[1]}</b><span>${esc(m.o)}</span>${Sch.maglia(m.cc[1])}`;
    }
    const min = minuto > 90 ? `90+${minuto - 90}’` : `${Math.max(1, minuto)}’`;
    if (Campo.orol.textContent !== min) Campo.orol.textContent = min;
    // la palla: a centrocampo gira tra i tre di mezzo, poi comincia l'azione
    let palla = camPalla(A, u);
    if (corre || u < 0.15) {
      const g = t * 0.9,
        i = 5 + (Math.floor(g) % 3),
        j = 5 + ((Math.floor(g) + 1) % 3),
        k = morbida(g % 1, 0.35, 0.9),
        q = [tra(gente[i][0], gente[j][0], k) + 0.45, 0.18, tra(gente[i][1], gente[j][1], k)],
        w = corre ? 0 : morbida(u, -0.4, 0.15);
      palla = A.rig && !corre ? palla : q.map((v, n) => tra(v, palla[n], w));
    }
    if (!Campo.s) return Campo.piatta(m, x, gente, palla, verso);
    if (!Campo.s.misura()) return;
    Campo.s.ritmo(dt);
    const chiaro = S.tema === 'light',
      F = Campo.f,
      cose = [],
      prop = Campo.tela.width / Campo.tela.height,
      m4 = (px, y, z, f, col) => cose.push({ f, m: sposta4(px, y, z), c: lineare(col) }),
      dopo = u - TIRO,
      festa1 = A.rete && dopo > 0.5 && !corre,
      meta = festa1
        ? { x: (A.corsa[0] - 0.8) * verso, z: A.corsa[1] * verso * 0.55, d: 12.5 }
        : corre
          ? { x: palla[0] * 0.8 * verso, z: 0.2, d: 19 }
          : { x: (Math.min(palla[0], CAM_L) * 0.72 + 2.2) * verso, z: palla[2] * verso * 0.25, d: u > 0.9 ? 13.5 : 16 },
      c = (Campo.cam ||= { ...meta }),
      largo = Math.max(1, 1.75 / prop); // schermo stretto: ci si allontana
    for (const k of ['x', 'z', 'd']) c[k] += (meta[k] - c[k]) * (1 - Math.exp(-dt * (corre ? 2 : 3.4)));
    m4(0, -0.47, 0, F.tavolo, chiaro ? '#b98d5f' : '#5d4128');
    for (let i = 0; i < 10; i++) m4((i - 4.5) * ((CAM_L * 2 + 3) / 10), -0.065, 0, F.striscia, i % 2 ? '#2f8f4e' : '#37a058');
    m4(0, 0, 0, F.righe, '#f2f7f0');
    for (const l of [-1, 1]) {
      m4(0, 0.1, l * (CAM_W + 1.55), F.sponda, chiaro ? '#a87b4c' : '#7a5535');
      m4(l * (CAM_L + 2.05), 0.1, 0, F.spondina, chiaro ? '#a87b4c' : '#7a5535');
      cose.push({ f: F.porta, m: Mat.da(Mat.giro([0, 1, 0], l > 0 ? 0 : Math.PI), [l * CAM_L, 0, 0]), c: [1, 1, 1] });
    }
    const maglie = m.cc.map(lineare),
      portieri = camPortieri(m).map(lineare);
    for (const [px, pz, su, fianco, giro, salto, sq, i] of gente) {
      // sq 0 è chi attacca: la maglia dipende da chi sta attaccando
      const mia = sq ? 1 - x.l : x.l,
        g = (sq ? Math.PI : 0) + (verso < 0 ? Math.PI : 0) + giro,
        M = Mat.per3(Mat.per3(Mat.giro([1, 0, 0], fianco * verso), Mat.giro([0, 1, 0], g)), Mat.giro([0, 0, 1], -su));
      cose.push({
        f: F.uomo,
        m: Mat.da(M, [px * verso, salto + Math.abs(fianco) * 0.22, pz * verso]),
        c: i ? maglie[mia] : portieri[mia],
      });
    }
    const rot = (palla[0] * verso) / 0.2,
      rz = (palla[2] * verso) / 0.2;
    cose.push({
      f: F.palla,
      m: Mat.da(Mat.per3(Mat.giro([0, 0, 1], -rot), Mat.giro([1, 0, 0], rz)), [
        palla[0] * verso,
        palla[1] + 0.03,
        palla[2] * verso,
      ]),
      c: [1, 1, 1],
    });
    const d = c.d * largo;
    Campo.s.disegna({
      cose,
      occhio: [c.x * 0.94, d * 0.52, c.z + d * 0.854],
      mira: [c.x, 0.35, c.z - 0.3],
      raggio: d * 0.85,
      centro: [c.x, 0, c.z - 1],
      buio: 0.3,
    });
  },
  // senza 3D: il campo visto dall'alto, con le pedine
  piatta(m, x, gente, palla, verso) {
    const T = Campo.tela,
      d = Math.min(2, devicePixelRatio || 1),
      w = (T.width = Math.round(T.clientWidth * d)),
      h = (T.height = Math.round(T.clientHeight * d)),
      g = T.getContext('2d');
    if (!g || !w || !h) return;
    const q = Math.min(w / (CAM_L * 2 + 3.4), h / (CAM_W * 2 + 1.4)),
      riga = (a, b, c, e) => g.strokeRect(a, b, c, e),
      tondo = (a, b, r, c) => {
        g.beginPath();
        g.arc(a, b, r, 0, 7);
        if (c) {
          g.fillStyle = c;
          g.fill();
        }
        g.stroke();
      };
    g.setTransform(q, 0, 0, q, w / 2, h / 2);
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 ? '#2f8f4e' : '#37a058';
      g.fillRect(-CAM_L - 1.5 + i * ((CAM_L * 2 + 3) / 10), -CAM_W - 0.6, (CAM_L * 2 + 3) / 10 + 0.02, CAM_W * 2 + 1.2);
    }
    g.lineWidth = 0.1;
    g.strokeStyle = '#fffc';
    riga(-CAM_L, -CAM_W, CAM_L * 2, CAM_W * 2);
    riga(0, -CAM_W, 0, CAM_W * 2);
    tondo(0, 0, 2.1);
    for (const l of [-1, 1]) {
      riga(l * CAM_L, -4.9, -l * 4.1, 9.8);
      riga(l * CAM_L, -PORTA_W, l * 1.1, PORTA_W * 2);
    }
    g.strokeStyle = '#0006';
    for (const [px, pz, , , , , sq, i] of gente) {
      const mia = sq ? 1 - x.l : x.l;
      tondo(px * verso, pz * verso, 0.44, i ? m.cc[mia] : camPortieri(m)[mia]);
    }
    tondo(palla[0] * verso, palla[2] * verso, 0.24 + palla[1] * 0.1, '#fff');
  },
};
addEventListener('resize', () => S.view === 'game' && S.R?.g === 'schedina' && Campo.box?.isConnected && Campo.muovi());
