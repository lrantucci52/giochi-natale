// I dadi: da uno a sei, disegnati da js/tv/scena.js. Il risultato si decide prima, a caso; il lancio lo fa vedere.
// Il volo è calcolato: parabole sempre più basse, il dado gira mentre avanza e si ferma sulla faccia giusta.
const DADI_MAX = 6;
const DADO_TINTA = [1, 0.957, 0.87]; // il panna del sito
const SU = {
  // come va girato il dado per avere quel numero in alto
  1: [[1, 0, 0], 0],
  6: [[1, 0, 0], Math.PI],
  2: [[1, 0, 0], -Math.PI / 2],
  5: [[1, 0, 0], Math.PI / 2],
  3: [[0, 0, 1], Math.PI / 2],
  4: [[0, 0, 1], -Math.PI / 2],
};
const dadiTira = n => Array.from({ length: n }, () => 1 + rnd(6));
const Dado = {
  forma: () => Forma.scatola(1, 1, 1, 0.17, 6),
  // un lancio: dove si ferma ogni dado (fine: [x, z]) e da dove arriva
  lancio: (valori, fine, { da = [-7, 5], dur = 1500 } = {}) =>
    valori.map((v, i) => {
      const [x, z] = fine[i],
        dx = x - da[0],
        dz = z - da[1],
        l = Math.hypot(dx, dz);
      return {
        x,
        z,
        dx,
        dz,
        asse: [dz / l, 0, -dx / l],
        giri: l * 1.15 + Math.random() * 1.2,
        r: Mat.per3(Mat.giro([0, 1, 0], (Math.random() - 0.5) * 1.1), Mat.giro(...SU[v])),
        dur: dur * (0.86 + Math.random() * 0.14),
        ritardo: i * 45,
        alto: 2.2 + Math.random() * 0.8,
      };
    }),
  // posizione e giro di un dado dopo ms dal lancio; suolo: a che altezza sta il piano
  dove: (d, ms, lato = 1, suolo = 0) => {
    const k = Math.min(1, Math.max(0, (ms - d.ritardo) / d.dur)),
      e = 1 - (1 - k) ** 2.6,
      // tre rimbalzi: il primo grande, poi quasi niente
      [a, b, h] =
        k < 0.42
          ? [-0.2, 0.42, d.alto]
          : k < 0.7
            ? [0.42, 0.7, d.alto * 0.26]
            : k < 0.86
              ? [0.7, 0.86, d.alto * 0.06]
              : [0, 1, 0],
      q = (k - a) / (b - a),
      r = Mat.per3(Mat.giro(d.asse, -d.giri * (1 - e)), d.r),
      // quanto sporge verso il basso il dado girato: così non entra mai nel piano
      sotto = 0.17 + 0.33 * (Math.abs(r[3]) + Math.abs(r[4]) + Math.abs(r[5]));
    return Mat.da(
      r,
      [d.x - d.dx * (1 - e), suolo + (sotto + h * 4 * q * (1 - q)) * lato, d.z - d.dz * (1 - e)],
      [lato, lato, lato],
    );
  },
  dura: L => Math.max(...L.map(d => d.ritardo + d.dur)),
  // il rumore dei dadi sul tavolo, a ogni rimbalzo
  suono: L =>
    L.slice(0, 4).forEach(d =>
      [0.42, 0.7, 0.86].forEach((k, i) =>
        beep(190 - i * 25 + Math.random() * 50, 0.045, 'square', 0.16 / (i + 1), (d.ritardo + k * d.dur) / 1000),
      ),
    ),
};
// dove si fermano n dadi: in fila, un po' disordinati e mai uno sopra l'altro
const dadiPosti = n => {
  const righe = n > 3 ? 2 : 1,
    per = Math.ceil(n / righe);
  return Array.from({ length: n }, (_, i) => {
    const riga = Math.floor(i / per),
      qui = riga ? n - per : per;
    return [
      (i % per) * 1.75 - ((qui - 1) * 1.75) / 2 + (Math.random() - 0.5) * 0.3,
      riga * 1.75 - (righe - 1) * 0.875 + (Math.random() - 0.5) * 0.3,
    ];
  });
};
// la tela resta la stessa anche se la pagina si ridisegna
const Dadi = {
  tela: null,
  s: null,
  L: null,
  t0: 0,
  gira: false,
  monta() {
    const box = $('#dadi');
    if (!box) return;
    if (!Dadi.tela || Dadi.s?.fine()) {
      Dadi.tela = document.createElement('canvas');
      Dadi.s = Scena(Dadi.tela);
      if (Dadi.s) Dadi.f = { dado: Dadi.s.forma(Dado.forma()), piano: Dadi.s.forma(Forma.piano(30)) };
    }
    if (!Dadi.s)
      return (box.innerHTML = `<div class="dadipiatti">${dadiFacce()
        .map(v => ico('dice-' + v))
        .join('')}</div>`);
    if (Dadi.tela.parentNode !== box) box.append(Dadi.tela);
    if (Dadi.L?.length !== S.dadi.n || !Dadi.L) {
      Dadi.L = Dado.lancio(dadiFacce(), dadiPosti(S.dadi.n));
      Dadi.t0 = -1e6;
    }
    Dadi.fai();
  },
  fai() {
    if (!Dadi.s.misura()) return;
    const ms = performance.now() - Dadi.t0,
      n = Dadi.L.length,
      largo = Dadi.tela.width / Dadi.tela.height,
      lontano = Math.max(n > 3 ? 8 : 5.6, ((n > 3 ? 6.6 : n * 2 + 0.6) / largo) * 2.3);
    Dadi.s.disegna({
      cose: [
        ...Dadi.L.map(d => ({ f: Dadi.f.dado, m: Dado.dove(d, ms), c: DADO_TINTA, t: 1 })),
        { f: Dadi.f.piano, m: Mat.da([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]), t: 2 },
      ],
      occhio: [0, lontano * 0.82, lontano * 0.57],
      mira: [0, 0.3, -0.35],
      tratto: Dadi.tela.height * 0.012,
      buio: 0.4,
    });
  },
  lancia(poi) {
    S.dadi.e = dadiTira(S.dadi.n);
    S.dadi.k = (S.dadi.k || 0) + 1; // due lanci uguali restano due lanci: lo guardano i telefoni nella serata senza TV
    if (!Dadi.s || calm) return poi();
    Dadi.L = Dado.lancio(S.dadi.e, dadiPosti(S.dadi.n));
    Dadi.t0 = performance.now();
    Dadi.gira = true;
    Dado.suono(Dadi.L);
    const passo = () => {
      if (S.view !== 'dadi') return (Dadi.gira = false);
      Dadi.fai();
      if (performance.now() - Dadi.t0 < Dado.dura(Dadi.L) + 60) return requestAnimationFrame(passo);
      Dadi.gira = false;
      poi();
    };
    requestAnimationFrame(passo);
  },
};
// prima del primo lancio si vedono comunque dei dadi, fermi
const dadiFacce = () => (S.dadi.e.length === S.dadi.n ? S.dadi.e : [6, 5, 3, 4, 2, 1].slice(0, S.dadi.n));
Object.assign(VIEW, {
  dadi: () => {
    const { n, e } = S.dadi,
      si = !Dadi.gira && e.length === n;
    return `<div class="stage dadipag"><button class="tavolino" id="dadi" data-a="lanciaD" data-v="tavolo" aria-label="Lancia i dadi"></button><p class="big ${si || Dadi.gira ? '' : 'mu l'}" role="status">${si ? e.reduce((a, x) => a + x, 0) : Dadi.gira ? '&nbsp;' : n > 1 ? 'Quanto fanno?' : 'Che numero esce?'}</p>${mid(si && n > 1 ? e.join(' + ') : '&nbsp;', 'mu')}${btn('lanciaD', e.length ? 'Lancia ancora' : 'Lancia', 'pri grande')}<div class="row"><span class="mu">Quanti dadi</span>${seg(
      'dadiN',
      Array.from({ length: DADI_MAX }, (_, i) => [i + 1, i + 1]),
      n,
    )}</div></div>`;
  },
});
addEventListener('resize', () => S.view === 'dadi' && Dadi.s && !Dadi.gira && Dadi.fai());

/* azioni dei pulsanti */
Object.assign(ACT, {
  lanciaD: () => {
    if (Dadi.gira) return 2;
    Dadi.lancia(() => render({ a: 'lanciaD', v: '' }));
  },
  dadiN: v => {
    if (Dadi.gira) return 2;
    S.dadi = { n: +v, e: [] };
    Dadi.L = null;
  },
});
