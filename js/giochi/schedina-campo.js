// La partita della Schedina: undici contro undici in 3D, ripresi come in TV. Le regole stanno in js/giochi/schedina.js, stadio e giocatori in
// js/giochi/schedina-stadio.js. Il copione (R.via) dice già che cosa succede: qui si mette in scena un'azione per volta, sulla partita dove sta succedendo.
// Ogni azione è una funzione del tempo: da u secondi si ricava dove sono palla e giocatori, quindi si può riprendere da qualunque punto.
// Campo.box resta sempre lo stesso anche se la pagina si ridisegna. Senza 3D, o con le animazioni ridotte, lo stesso campo visto dall'alto.
const MINUTI = 9, // quanti minuti di partita passano in un secondo, tra un'azione e l'altra
  MINUTI_TANTE = 5, // e con sei partite o più, quando i gol sono tanti
  TIRO = 2.8, // quando la palla arriva: si sa com'è finita
  SALE = 2.8, // quanto dura la salita da centrocampo, prima dell'azione vera (u = 0)
  STACCO = -1, // sul rigore: quando si passa dal fallo al dischetto
  FALLO = 4.4, // un rigore comincia con un'azione come le altre, spostata indietro di tanto
  DURA = { gol: 5.3, palo: 3.9, para: 3.9, fuori: 3.8, var: 7 };
/* chi sta dove a centrocampo, visto da chi attacca verso destra, e di quanto si sposta quando parte l'azione */
const CAM_NOI = [[-20, 0, 2], [-7, -10, 7], [-9, -3.5, 4], [-9, 3.5, 4], [-7, 10, 7], [0, -6, 9], [-2, 0, 9], [0, 6, 9], [8, -9.5, 9], [10, 0.6, 8], [8, 9.5, 9]], // prettier-ignore
  CAM_LORO = [[24, 0, 0.3], [13, -8, 6.4], [15, -2.6, 5.6], [15, 2.8, 5.6], [13, 8, 6.4], [7, -5, 9], [5.5, 0.5, 9.5], [7, 5.5, 9], [-1, -4, 6], [0, 1, 7], [-1, 6, 6]]; // prettier-ignore
const dadoSuo = z => () => (z = (z * 16807) % 2147483647) / 2147483647; // sempre gli stessi numeri per la stessa azione
const morbida = (u, a, b) => {
  const k = Math.max(0, Math.min(1, (u - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const tra = (a, b, k) => a + (b - a) * k;
const CAM_R = 0.09; // la palla per terra
/* IL COPIONE DI UN'AZIONE: chi tocca la palla, dove, e quando. x è l'evento.
   Si sale un pezzo alla volta: centrocampo, trequarti, area. u va da A.da (prima di zero) al tiro */
const camAzione = x => {
  const d = dadoSuo(x.z + 7),
    s = d() < 0.5 ? -1 : 1, // da che parte si attacca
    lato = d() < 0.5 ? -1 : 1, // da che parte si tira
    ala = s < 0 ? 8 : 10,
    rete = x.e === 'gol' || x.e === 'var',
    zt =
      lato * (rete ? 0.75 + d() * 0.8 : x.e === 'para' ? 0.6 + d() * 0.8 : x.e === 'palo' ? PORTA_W : PORTA_W + 0.6 + d() * 0.9),
    ht = x.e === 'palo' ? 0.6 : x.e === 'fuori' ? 0.5 + d() * 1.7 : 0.2 + d() * 0.75,
    mossi = {}, // numero di maglia: { da: quando parte, v: [[quando, x, z]…] }
    calci = [], // [chi, quando, 1 se è di testa]
    k = []; // la palla: [quando arriva, x, z, altezza della parabola, altezza all'arrivo]
  const o = x.r ? -FALLO : 0; // di quanto è spostata l'azione
  // chi porta palla le sta un passo dietro
  const porta = (chi, t, [ax, az], [bx, bz], da) => {
      const l = Math.hypot(bx - ax, bz - az) || 1,
        dietro = ([X, Z], q) => [X - ((bx - ax) / l) * q, Z - ((bz - az) / l) * q],
        L = (mossi[chi] ||= { da, v: [] }).v;
      L.push([t[0], ...dietro([ax, az], 0.3)], [t[1], ...dietro([bx, bz], 0.3)]);
      k.push([t[1], bx, bz, 0, CAM_R]);
    },
    palla = (t, [X, Z], arco = 0.05, h = CAM_R) => k.push([t, X, Z, arco, h]);
  let tira = 9,
    via = 2.36,
    testa = 0;
  // la salita: la mezzala riceve e avanza, poi la dà al centrale che la porta sulla trequarti
  const p0 = [7.5 + d() * 2, s * d() * 2.5],
    mezzala = s < 0 ? 5 : 7,
    m1 = [0.4, s * 6.2],
    m2 = [3.6, s * (6.8 + d())],
    m3 = [4.6, s * (1.4 + d())],
    T = o - SALE;
  palla(T, m1);
  palla(T + 0.55, m1);
  porta(mezzala, [T + 0.55, T + 1.45], m1, m2, T);
  calci.push([mezzala, T + 1.47]);
  palla(T + 2, m3);
  porta(6, [T + 2, o], m3, p0, T + 0.7);
  mossi[6].v.push([o + 0.12, p0[0] - 0.3, p0[1]], [o + 1.2, p0[0] + 2.4, p0[1]]);
  calci.push([6, o + 0.12]);
  palla(o + 0.12, p0);
  const tipo = x.r ? 0.5 : d();
  if (tipo < 0.4) {
    // palla larga, corsa sulla fascia, cross e colpo di testa
    const a = [16.2 + d(), s * 11.4],
      b = [21 + d(), s * (11 + d())],
      c = [20.6 + d() * 1.4, -s * (0.4 + d() * 1.4)];
    palla(0.85, a, 0.9);
    porta(ala, [0.85, 1.62], a, b, -0.9);
    calci.push([ala, 1.64]);
    palla(2.38, c, 1.5, 0.99);
    mossi[9] = { da: 0.1, v: [[2.3, c[0] - 0.12, c[1]], [2.7, c[0] + 0.5, c[1] * 0.9]] }; // prettier-ignore
    via = 2.38;
    testa = 1;
  } else if (tipo < 0.75) {
    // palla dentro per la punta, che si gira e tira
    const a = [16 + d(), s * (2.5 + d() * 2)],
      b = [18.8 + d() * 1.4, s * (0.8 + d() * 2.6)];
    palla(o + 0.95, a);
    porta(9, [o + 0.95, o + 2.3], a, b, o - 0.6);
    via = 2.34;
  } else {
    // tiro da fuori
    const a = [12.6 + d(), s * (4.5 + d() * 2)],
      b = [15.4 + d(), s * (1.5 + d() * 2)];
    palla(0.95, a);
    porta(ala, [0.95, 2.1], a, b, -0.6);
    tira = ala;
    via = 2.16;
  }
  if (x.r) {
    // la punta viene stesa in area: fischio, stacco, poi rincorsa e tiro dal dischetto
    const [, X, Z] = k.at(-1),
      V = mossi[9].v;
    via = 2.4;
    k.push([STACCO, X + 0.5, Z, 0, CAM_R], [STACCO + 0.01, CAMPO_L - 5.5, 0, 0, CAM_R]);
    V.push([o + 2.7, X + 0.3, Z], [STACCO, X + 0.35, Z], [STACCO + 0.01, CAMPO_L - 7.6, -0.7], [1.45, CAMPO_L - 7.6, -0.7], [via, CAMPO_L - 5.8, -0.08]); // prettier-ignore
  }
  calci.push([tira, via, testa]);
  const p = k.at(-1);
  if (p[0] < via) k.push([via, p[1], p[2], 0, p[4]]);
  palla(
    TIRO,
    [rete ? CAMPO_L + 0.3 : x.e === 'fuori' ? CAMPO_L + 0.9 : x.e === 'palo' ? CAMPO_L - 0.12 : CAMPO_L - 0.75, zt],
    0.1,
    ht,
  );
  if (rete) k.push([TIRO + 0.12, CAMPO_L + 0.85, zt, 0, ht * 0.9], [TIRO + 0.5, CAMPO_L + 0.62, zt * 0.96, 0, CAM_R], [TIRO + 1.1, CAMPO_L + 0.5, zt * 0.9, 0, CAM_R]); // prettier-ignore
  if (x.e === 'palo') k.push([TIRO + 0.7, 20.6, zt + lato * 4, 0.7, CAM_R], [TIRO + 1.3, 18.4, zt + lato * 7, 0, CAM_R]);
  if (x.e === 'para') k.push([TIRO + 0.7, 23.2, zt + lato * 4.6, 0.5, CAM_R], [TIRO + 1.3, 22.4, zt + lato * 7, 0, CAM_R]);
  if (x.e === 'fuori') k.push([TIRO + 0.45, CAMPO_L + 3.1, zt * 1.6, 0.1, 0.4], [TIRO + 1, CAMPO_L + 2.6, zt * 1.8, 0.2, CAM_R]);
  // il portiere: para, sfiora o si butta dall'altra parte
  const tuffo = x.e === 'para' ? zt - lato * 0.55 : d() < 0.35 ? -lato * 1.3 : lato * Math.min(1.25, Math.abs(zt) * 0.6);
  return {
    k,
    mossi,
    calci,
    tira,
    via,
    rete,
    zt,
    ht,
    tuffo,
    s,
    testa,
    rig: x.r,
    o,
    da: T,
    corsa: [21.6 + d(), s * (8.5 + d() * 1.5)],
  };
};
const camPalla = (A, u) => {
  const K = A.k;
  if (u <= K[0][0]) return [K[0][1], K[0][4], K[0][2]];
  for (let i = 1; i < K.length; i++) {
    if (u > K[i][0]) continue;
    const [a, b] = [K[i - 1], K[i]],
      q = (u - a[0]) / (b[0] - a[0] || 1),
      f = b[0] <= TIRO + 0.13 ? q : 1 - (1 - q) ** 1.6; // dopo il tiro la palla rallenta
    return [tra(a[1], b[1], f), tra(a[4], b[4], f) + 4 * b[3] * q * (1 - q), tra(a[2], b[2], f)];
  }
  const z = K.at(-1);
  return [z[1], z[4], z[2]];
};
/* dove sono tutti e che cosa fanno. u molto sotto zero: si gioca a centrocampo. t 0 chi attacca, 1 chi difende; i il numero, 0 il portiere */
const camGente = (A, x, u, ora) => {
  const L = [],
    dopo = u - TIRO,
    esulta = A.rete && dopo > 0.3 && !(x.e === 'var' && dopo > 2.4),
    dritto = A.rig && u > STACCO, // tutti fermi ad aspettare il rigore
    // la squadra sale insieme alla palla: metà strada durante la salita, il resto nell'azione
    avanti = 0.5 * morbida(u, A.da, A.o + 0.3) + 0.5 * morbida(u, A.o - 0.3, A.o + 2.1),
    qui = camPalla(A, u),
    // chi difende corre dove la palla è stata nell'ultimo secondo: su un lancio non vola insieme a lei
    prima = [0.2, 0.5, 0.8, 1.1].map(q => camPalla(A, u - q)).reduce((a, q) => a.map((v, n) => v + q[n] / 4), [0, 0, 0]),
    marca = A.s < 0 ? 2 : 3; // il difensore che insegue chi porta palla
  for (const [t, F] of [
    [0, CAM_NOI],
    [1, CAM_LORO],
  ])
    F.forEach(([bx, bz, corre], i) => {
      const n = i * 7.3 + t * 3.1 + (x.z % 97),
        o = { t, i, calcio: null, w: 0, ali: 0, g: 0, tuffo: 0, salto: 0, testa: 0, giu: 0, guarda: null };
      let px = bx + corre * avanti + (i ? Math.sin(ora * 0.55 + n) * 0.8 : 0),
        pz = bz * (1 - 0.18 * avanti) + Math.sin(ora * 0.43 + n * 1.7) * (i ? 0.9 : 0.3);
      if (dritto && i && !(t === 0 && i === 9)) {
        // sul rigore stanno tutti fuori area
        px = Math.min(px, CAMPO_L - 8.7 - (i % 3) * 0.7);
        if (dopo > 0) px += Math.min(3, dopo * 3) * (i % 2);
      }
      const M = !t && !(dritto && i !== 9) && A.mossi[i];
      if (M && u > M.da) {
        let [a, da] = [[px, pz], M.da];
        let q = null;
        for (const [quando, X, Z] of M.v) {
          if (u <= quando) {
            const k = (u - da) / (quando - da);
            q = [tra(a[0], X, k), tra(a[1], Z, k)];
            break;
          }
          [a, da] = [[X, Z], quando];
        }
        if (!q) {
          // finito il suo compito continua per inerzia, poi si ferma
          const e = 1 - Math.exp(-(u - da) * 2);
          q = [a[0] + e * 0.8, a[1] * (1 - e * 0.05)];
        }
        [px, pz] = q;
      }
      if (!t)
        for (const [chi, quando, diTesta] of A.calci)
          if (chi === i && Math.abs(u - quando) < 0.6) {
            if (diTesta) {
              o.testa = Math.max(0, 1 - Math.abs(u - quando - 0.04) / 0.16);
              o.salto = Math.max(0, 1 - ((u - quando) / 0.34) ** 2) * 0.2;
            } else o.calcio = u - quando;
          }
      if (!t && i && esulta) {
        // chi ha segnato corre verso la bandierina a braccia larghe, gli altri gli vanno dietro
        const io = i === A.tira,
          k = morbida(dopo, io ? 0.3 : 0.45, io ? 2.2 : 2.5),
          cx = A.corsa[0],
          casa = x.l ? -1 : 1,
          cz = casa * Math.abs(A.corsa[1]), // verso chi guarda, così si vedono in faccia
          q = io ? [cx, cz] : i > 4 ? [cx - 0.7 - (i % 3) * 0.55, cz - casa * (0.35 + ((i * 5) % 4) * 0.45)] : null;
        if (q) {
          px = tra(px, q[0], k);
          pz = tra(pz, q[1], k);
          o.ali = io ? morbida(dopo, 0.3, 0.6) * (1 - morbida(dopo, 1.7, 1.95)) : 0;
          o.w = io ? morbida(dopo, 1.75, 2) : morbida(dopo, 0.3, 0.6);
          if (k > 0.8) o.guarda = -Math.PI / 2 + (casa < 0 ? Math.PI : 0) + (i - 7) * 0.12;
          if (k > 0.93) o.salto = Math.abs(Math.sin(dopo * 6.5 + i)) * 0.16;
        } else o.w = morbida(dopo, 0.3, 0.6);
      } else if (!t && dopo > 0.25 && i === A.tira) o.giu = morbida(dopo, 0.25, 0.7); // mani nei capelli
      if (t && !i) {
        // il portiere: pronto sulle gambe, poi il tuffo
        const k = morbida(u, TIRO - 0.42, TIRO + 0.03);
        o.g = morbida(u, 0.6, 1.4);
        pz = tra(tra(pz, qui[2] * 0.08, o.g), A.tuffo, k);
        o.tuffo = k * (1 - morbida(dopo, 1.1, 1.7));
        o.verso = Math.sign(A.tuffo);
        o.salto = o.tuffo * (Math.min(0.55, A.ht * 0.6) * (1 - morbida(dopo, 0.05, 0.4)));
        o.guarda = Math.PI;
      } else if (!t && A.rig && i === 9 && u < STACCO) {
        // steso dal difensore
        o.tuffo = morbida(u, A.o + 2.28, A.o + 2.6) * 0.9;
        o.verso = A.s;
      } else if (t && i && !dritto) {
        // la difesa scivola verso la palla, e uno le corre addosso
        const m = i === marca,
          k =
            (m ? 0.92 : i < 5 ? 0.22 : 0.3) *
            morbida(u, A.o - (m ? 0.6 : 1.6), A.o + (m ? 1 : 1.5)) *
            (1 - morbida(dopo, -0.1, 0.5));
        px = tra(px, Math.min(prima[0] + (m ? 1.15 : i < 5 ? 2.2 : -1), CAMPO_L - 1.6), k);
        pz = tra(pz, prima[2] * (m ? 0.94 : 0.8), k);
        if (esulta && i < 5) o.giu = morbida(dopo, 0.5, 1.2);
      }
      L.push(Object.assign(o, { x: px, z: pz }));
    });
  // nessuno sale sopra un altro: chi si incrocia si scansa di lato, sempre dalla stessa parte, così non scatta da un lato all'altro
  for (let g = 0; g < 2; g++)
    for (let a = 0; a < L.length; a++)
      for (let b = a + 1; b < L.length; b++) {
        const dx = L[b].x - L[a].x,
          dz = L[b].z - L[a].z,
          h = Math.hypot(dx, dz);
        if (h > 0.6) continue;
        const forza = ((0.6 - h) / 0.6) * 0.32,
          lato = dz + (0.62 - h) * ((a + b) % 2 ? 1 : -1),
          v = forza / (Math.hypot(dx, lato) || 1);
        L[a].x -= dx * v;
        L[a].z -= lato * v;
        L[b].x += dx * v;
        L[b].z += lato * v;
      }
  return L;
};
// i portieri: due colori che non si confondono con le maglie della partita
const camPortieri = m =>
  ['#ff9f0a', '#d7f03c', '#ff6fae', '#e9e9ee', '#17b8c4'].filter(c => !m.cc.some(x => schSimili(x, c))).slice(0, 2);
// calzoncini, pelle, capelli, calzettoni, scarpe e bordi di un giocatore: sempre gli stessi per la stessa maglia e lo stesso numero
const CAM_PELLI = ['#e2ac86', '#c98d63', '#8b5a3a', '#efc3a0', '#5f3b26', '#d79c72'].map(lineare),
  CAM_SCARPE = ['#17181c', '#f2f2f4', '#ff5a36', '#17181c', '#3df0c0', '#ffe14a'].map(lineare),
  CAM_CAPELLI = ['#1a120c', '#2f1d12', '#5a3a1f', '#b08a4a', '#0e0c0b', '#7a4a24'].map(lineare);
const camTinte = (maglia, i, squadra) => {
  const chiara = schRgb(maglia).reduce((a, b) => a + b) > 2.1,
    sotto = lineare(chiara ? '#2a1f66' : '#ffffff'),
    n = i * 5 + squadra * 3;
  return new Float32Array([
    ...sotto,
    ...CAM_PELLI[(n * 7 + 1) % CAM_PELLI.length],
    ...CAM_CAPELLI[(n * 11 + 2) % CAM_CAPELLI.length],
    ...lineare(i ? maglia : '#2a1f66'),
    ...CAM_SCARPE[(n * 13 + 3) % CAM_SCARPE.length],
    ...sotto,
  ]);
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
  poco: false, // TV lenta: niente ombre
  monta(R) {
    const posto = $('#schCampo');
    if (!posto) return;
    if (!Campo.box || Campo.s?.fine()) {
      Campo.box = document.createElement('div');
      Campo.box.innerHTML =
        '<canvas></canvas><p class="schtab"></p><b class="schmin cifre"></b><strong class="schgol" aria-hidden="true"></strong><b class="schstacco" aria-hidden="true"></b>';
      [Campo.tela, Campo.tab, Campo.orol, Campo.urlo] = Campo.box.children;
      Campo.s = calm ? null : Scena(Campo.tela);
      Campo.f = Campo.s && stForme(Campo.s);
      // i cartelloni e i numeri hanno il carattere dell’insegna: se arriva dopo si ridipingono
      if (Campo.s)
        document.fonts?.load?.('40px Insegna').then(
          L => L.length && Campo.s.foglio(stFoglio()),
          () => {},
        );
      Object.assign(Campo, { lato: 0, tinte: {}, corpi: [] });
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
    else Campo.scrivi($('#cronaca'));
    Campo.muovi();
  },
  muovi() {
    Campo.chiesto ||= requestAnimationFrame(Campo.passo);
  },
  // una frase lunga si scrive più piccola, così sta nelle sue due righe
  scrivi(e) {
    e.textContent = Campo.dice;
    e.style.setProperty('--n', Campo.dice.length);
  },
  dici(t) {
    Campo.dice = t;
    const e = $('#cronaca');
    if (!e || e.textContent === t) return;
    Campo.scrivi(e);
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
  // cambio d'inquadratura come in TV: una fascia passa sullo schermo e dietro è già un altro momento
  stacca(colore, t) {
    if (calm) return;
    const e = Campo.box.querySelector('.schstacco');
    e.textContent = t;
    e.style.color = schRgb(colore).reduce((a, b) => a + b) > 1.5 ? '#1d1545' : '#fff';
    e.style.background = `linear-gradient(90deg, #1d1545 0 1%, #fff 1% 4%, #1d1545 4% 5%, ${colore} 5% 95%, #1d1545 95% 96%, #fff 96% 99%, #1d1545 99%)`;
    e.animate([{ transform: 'translateX(-115%) skewX(-14deg)' }, { transform: 'translateX(-4%) skewX(-14deg)', offset: 0.45 }, { transform: 'translateX(4%) skewX(-14deg)', offset: 0.55 }, { transform: 'translateX(115%) skewX(-14deg)' }], 860); // prettier-ignore
  },
  passo(ora) {
    Campo.chiesto = 0;
    const R = S.R;
    if (S.view !== 'game' || R?.g !== 'schedina' || `${R.id}.${R.q}` !== Campo.per || R.s !== 'gioca' || !Campo.box.isConnected)
      return;
    const vero = Math.min(0.5, (ora - Campo.ora) / 1000 || 0.016),
      ferma = side || shotOn || $('#regole').open; // un pannello copre la partita: la si aspetta
    Campo.ora = ora;
    // una TV che non ce la fa: prima via le ombre, poi il campo visto dall’alto (js/tv/scena.js)
    const grado = Campo.s && !ferma ? Campo.s.ritmo(vero) : 0;
    Campo.poco = grado > 0;
    if (grado > 1) {
      Campo.s.chiudi();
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
      passo = schTante(R) ? MINUTI_TANTE : MINUTI,
      nome = (e, l) => [R.m[e.k].c, R.m[e.k].o][l ?? e.l];
    if (Campo.u == null || Campo.u < 0) {
      // il tempo corre anche mentre si sale: arriva al minuto giusto quando comincia l'azione
      Campo.min = Math.min(Campo.min + dt * passo, x && (Campo.u != null || Campo.min < x.t) ? x.t : 99);
    } else if (x && Campo.esito < 1) Campo.min = Math.max(Campo.min, x.t);
    // gol da un altro campo: lo dice la telecronaca e si accende la scheda
    for (let y; (y = R.via[R.e])?.f && Campo.min >= y.t;) {
      R.e++;
      Campo.dici(`Gol anche per ${nome(y)}: ${schPunteggio(R, y.k).join('\u2060-\u2060')} con ${nome(y, 1 - y.l)}`);
      boato(0.9, 0.12);
      Campo.segnato(y);
    }
    if (Campo.u == null) {
      if (x && Campo.min >= x.t - SALE * passo && Campo.att > 0.5) {
        const A = camAzione(x);
        Object.assign(Campo, { x, A, u: A.da, esito: 0, calcio: 0, fallo: 0, cambio: 0 });
        Campo.dici(`${nome(x)} attacca${x.t > 84 ? ', ultimi minuti' : ''}`);
      } else if (x) return;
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
    const A = Campo.A;
    if (!x || !A) return void (Campo.u = null);
    // un po' più piano mentre si costruisce, a velocità piena sul tiro
    const u = (Campo.u += dt * (Campo.u > A.o && Campo.u < Math.min(A.via, A.o + 2.3) - 0.25 ? 0.82 : 1));
    if (x.r && Campo.fallo < 1 && u > A.o + 2.35) {
      Campo.fallo = 1;
      fischio();
      Campo.dici(`Rigore per ${nome(x)}!`);
      Campo.grida('RIGORE!');
      boato(1.2, 0.2);
    }
    if (x.r && Campo.fallo < 2 && u > STACCO - 0.42) {
      Campo.fallo = 2;
      Campo.stacca(R.m[x.k].cc[x.l], 'Rigore');
    }
    if (x.r && Campo.fallo < 3 && u > STACCO + 0.5) {
      Campo.fallo = 3;
      Campo.grida('');
    }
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
    if (!Campo.cambio && u > (DURA[x.e] || 3.5) - 0.42) {
      Campo.cambio = 1;
      const y = R.via.slice(R.via.indexOf(x) + 1).find(y => !y.f) || x;
      Campo.stacca(R.m[y.k].cc[y.l], `${R.m[y.k].c} - ${R.m[y.k].o}`);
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
      e?.animate?.([{ transform: 'none' }, { transform: 'scale(1.045)' }, { transform: 'none' }], {
        duration: 420,
        iterations: 2,
      });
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
      gente = camGente(A, x, u, t),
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
    if (corre || u < A.da + 0.5) {
      const g = t * 0.8,
        i = 5 + (Math.floor(g) % 3),
        j = 5 + ((Math.floor(g) + 1) % 3),
        k = morbida(g % 1, 0.3, 0.95),
        q = [tra(gente[i].x, gente[j].x, k) + 0.3, CAM_R, tra(gente[i].z, gente[j].z, k)],
        w = corre ? 0 : morbida(u, A.da, A.da + 0.5);
      palla = q.map((v, n) => tra(v, palla[n], w));
      if (corre && g % 1 < 0.5) gente[i].calcio = (g % 1) / 0.8 - 0.36;
    }
    if (!Campo.s) return Campo.piatta(m, x, gente, palla, verso);
    if (!Campo.s.misura()) return;
    const F = Campo.f,
      prop = Campo.tela.width / Campo.tela.height,
      dopo = u - TIRO,
      vicino = u > 1.7 || (A.rig && u > A.o + 1.7),
      festa1 = A.rete && dopo > 0.6 && !corre,
      chiSegna = gente.find(o => !o.t && o.i === A.tira),
      // la telecamera sta in tribuna e segue la palla; sul tiro stringe, dopo il gol va su chi ha segnato
      dischetto = A.rig && !corre && dopo < 0.3, // si devono vedere chi tira e il portiere
      meta = festa1
        ? { x: chiSegna.x * verso, z: chiSegna.z * verso, d: 7, h: 0.14, y: 0.8 }
        : corre
          ? { x: palla[0] * verso, z: palla[2] * verso * 0.45, d: 20, h: 0.25 }
          : {
              x: Math.min(palla[0] + (dischetto ? 1.9 : vicino ? 3.4 : 1.8), 22) * verso,
              z: palla[2] * verso * 0.72,
              d: dischetto ? 13 : vicino ? 11.5 : u < A.o ? 17 : 15,
              h: vicino ? 0.17 : 0.22, // quanto guarda dall’alto
            },
      c = (Campo.cam = !Campo.cam || (A.rig && !corre && u > STACCO && Campo.taglio !== x) ? { ...meta } : Campo.cam),
      largo = Math.max(1, 1.6 / prop); // schermo stretto: ci si allontana
    meta.y ??= 0.75;
    c.y ??= 0.75;
    if (A.rig && !corre && u > STACCO) Campo.taglio = x; // sul dischetto si arriva con uno stacco
    for (const k of ['x', 'z', 'd', 'h', 'y'])
      c[k] += (meta[k] - c[k]) * (1 - Math.exp(-dt * (k === 'd' || k === 'h' ? 1.8 : 3.2)));
    if (Campo.lato !== verso) {
      Campo.lato = verso;
      Campo.fermo = stFermo(F, verso);
      Campo.corpi = [];
    }
    const cose = [...Campo.fermo],
      maglie = m.cc.map(lineare),
      portieri = camPortieri(m);
    // il pubblico salta quando segna la sua squadra
    const gioia = A.rete && dopo > 0.1 && !(x.e === 'var' && dopo > 2.4) && !corre;
    stSpalti(verso).forEach(([g, dove, tifo], n) => {
      if (Math.abs(dove[0] - c.x) > (g ? 24 : 9 + c.d * 0.75)) return; // non si vede: non si disegna
      const r = Mat.giro([0, 1, 0], g);
      cose.push({ f: F.gradoni, m: Mat.da(r, dove), c: [1, 1, 1], piatto: 1 });
      for (const p of [0, 1]) {
        const su =
          gioia && tifo === x.l ? Math.abs(Math.sin(t * 7 + n * 1.3 + p * 1.7)) * 0.24 : Math.sin(t * 1.6 + n + p * 2) * 0.012;
        cose.push({ f: F[`gente${p}`], m: Mat.da(r, [dove[0], dove[1] + su, dove[2]]), c: maglie[tifo], piatto: 1 });
      }
    });
    // la rete si gonfia quando entra la palla
    const gonfia = A.rete && !corre && dopo > 0 ? Math.exp(-dopo * 3.2) * 0.42 * Math.min(1, dopo * 14) : 0;
    for (const l of [-1, 1])
      cose.push({
        f: F.rete,
        m: Mat.da(Mat.giro([0, 1, 0], l > 0 ? 0 : Math.PI), [l * CAMPO_L, 0, 0], [1 + (l === verso ? gonfia : 0), 1, 1]),
        c: [1, 1, 1],
        piatto: 1,
      });
    // a ognuno il suo passo: la velocità viene da quanto si è mosso, i piedi vanno con lei e il corpo guarda dove corre
    const tutti = (Campo.corpi ||= []);
    gente.forEach((o, n) => {
      let X = o.x * verso,
        Z = o.z * verso,
        k = tutti[n];
      if (!k || k.ev !== x || Math.hypot(k.x - X, k.z - Z) > 2.5)
        k = tutti[n] = {
          ev: x,
          x: X,
          z: Z,
          vx: 0,
          vz: 0,
          f: n * 1.7,
          g: (o.t ? Math.PI : 0) + (verso < 0 ? Math.PI : 0),
          ossa: new Float32Array(OSSA * 16),
        };
      const h = Math.max(dt, 0.004),
        // chi non ha la palla vicino si muove un po' più morbido: niente scatti quando due si scansano
        dolce = Math.hypot(o.x - palla[0], o.z - palla[2]) < 0.9 ? 1 : 1 - Math.exp(-h * 14),
        liscio = 1 - Math.exp(-h * 9);
      X = k.x + (X - k.x) * dolce;
      Z = k.z + (Z - k.z) * dolce;
      k.vx += ((X - k.x) / h - k.vx) * liscio;
      k.vz += ((Z - k.z) / h - k.vz) * liscio;
      Object.assign(k, { x: X, z: Z });
      const v = Math.hypot(k.vx, k.vz),
        verPalla = Math.atan2(-(palla[2] * verso - Z), palla[0] * verso - X),
        voglio = o.guarda != null ? o.guarda + (verso < 0 ? Math.PI : 0) : v > 0.7 ? Math.atan2(-k.vz, k.vx) : verPalla;
      k.g += Math.atan2(Math.sin(voglio - k.g), Math.cos(voglio - k.g)) * (1 - Math.exp(-h * 8));
      const r = o.tuffo || o.i === 0 ? Math.min(0.3, v / 4) : Math.min(1, v / 3.7);
      k.f += (h * v * 2 * Math.PI) / stFalcata(r); // i piedi vanno con i metri fatti: non scivolano
      stPosa(k.ossa, { f: k.f, r, t: o.calcio, w: o.w, ali: o.ali, g: o.g, tuffo: o.tuffo, testa: o.testa, giu: o.giu, ora: t });
      const mia = o.t ? 1 - x.l : x.l,
        maglia = o.i ? m.cc[mia] : portieri[mia],
        base = Mat.giro([0, 1, 0], k.g),
        // nel tuffo il corpo si stende di lato, verso la palla
        M = o.tuffo ? Mat.per3(base, Mat.giro([1, 0, 0], -o.tuffo * 1.32 * (o.verso || 1))) : base,
        chiave = `${maglia}${o.i}${mia}`;
      const posto = Mat.da(M, [X, o.salto + (o.tuffo ? o.tuffo * 0.1 : 0), Z], [UOMO, UOMO, UOMO]);
      cose.push({
        f: F['uomo' + ((o.i * 5 + mia) % 7 === 2 ? 2 : (o.i * 5 + mia) % 3 === 1 ? 1 : 0)],
        fo: F.uomoOmbra,
        m: posto,
        c: lineare(maglia),
        z: k.ossa,
        tinte: (Campo.tinte[chiave] ||= camTinte(maglia, o.i, mia)),
      });
      // il numero si disegna solo quando la schiena è girata verso chi guarda
      if (Math.sin(k.g) > -0.75)
        cose.push({
          f: F.numero,
          m: Mat.per(posto, k.ossa.subarray(16, 32)),
          c: lineare(maglia),
          q: [o.i / 16, (schRgb(maglia).reduce((a, b) => a + b) > 1.7 ? 1856 : 1728) / 2048, 1 / 16, 1 / 16],
          su: 1,
          piatto: 1,
        });
    });
    // la palla rotola di quanto si è spostata
    const px = palla[0] * verso,
      pz = palla[2] * verso;
    cose.push({
      f: F.palla,
      m: Mat.da(Mat.per3(Mat.giro([0, 0, 1], -px / CAM_R), Mat.giro([1, 0, 0], pz / CAM_R)), [px, palla[1], pz]),
      c: [1, 1, 1],
    });
    const d = c.d * largo;
    Campo.s.disegna({
      cose,
      campo: 0.38,
      occhio: [c.x * 0.96, d * c.h + 0.95, c.z + d * 0.97],
      mira: [c.x, c.y, c.z - 0.6],
      vicino: 1.5,
      raggio: Math.min(17, d * 0.66),
      centro: [c.x, 0, c.z - 1],
      buio: 0.3,
      tratto: Math.max(1.2, Campo.tela.height * 0.0042),
      ombre: !Campo.poco,
    });
  },
  // la versione piatta: il campo visto dall'alto, con le pedine
  piatta(m, x, gente, palla, verso) {
    const T = Campo.tela,
      d = Math.min(2, devicePixelRatio || 1),
      w = (T.width = Math.round(T.clientWidth * d)),
      h = (T.height = Math.round(T.clientHeight * d)),
      g = T.getContext('2d');
    if (!g || !w || !h) return;
    const q = Math.min(w / (CAMPO_L * 2 + 4), h / (CAMPO_W * 2 + 2)),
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
      g.fillStyle = i % 2 ? '#2fae5b' : '#3fc46a';
      g.fillRect(-CAMPO_L - 2 + i * ((CAMPO_L * 2 + 4) / 10), -CAMPO_W - 1, (CAMPO_L * 2 + 4) / 10 + 0.02, CAMPO_W * 2 + 2);
    }
    g.lineWidth = 0.12;
    g.strokeStyle = '#fffc';
    riga(-CAMPO_L, -CAMPO_W, CAMPO_L * 2, CAMPO_W * 2);
    riga(0, -CAMPO_W, 0, CAMPO_W * 2);
    tondo(0, 0, 4.57);
    for (const l of [-1, 1]) {
      riga(l * CAMPO_L, -10.08, -l * 8.25, 20.16);
      riga(l * CAMPO_L, -4.58, -l * 2.75, 9.16);
      riga(l * CAMPO_L, -PORTA_W, l * 1, PORTA_W * 2);
    }
    g.strokeStyle = '#1d1545';
    g.lineWidth = 0.18;
    for (const { x: px, z: pz, t: sq, i } of gente) {
      const mia = sq ? 1 - x.l : x.l;
      tondo(px * verso, pz * verso, 0.62, i ? m.cc[mia] : camPortieri(m)[mia]);
    }
    tondo(palla[0] * verso, palla[2] * verso, 0.34 + palla[1] * 0.12, '#fff');
  },
};
addEventListener('resize', () => S.view === 'game' && S.R?.g === 'schedina' && Campo.box?.isConnected && Campo.muovi());
