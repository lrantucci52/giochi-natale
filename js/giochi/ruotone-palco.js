// Il Ruotone: quello che si vede sulla TV. La ruota, i pacchi, la pallina tra i chiodi, le renne e la slitta sono disegnati una volta e poi
// li muove la scheda video (animazioni di solo transform e opacity): il programma non fa niente a ogni fotogramma.
// Palco.box resta sempre lo stesso anche se la pagina si ridisegna. Qui stanno anche i tempi: chi va avanti da solo e quando.
const RN_DUR = 7600, // quanto gira la ruota, in millesimi
  RN_PASSO = 250, // da una fila di chiodi alla prossima
  RN_SIPARIO = 3900, // dalla ruota ferma al bonus
  RN_CORSA = 7600, // la corsa delle renne
  RN_ARRIVO = [44, 36, 26, 16], // dove sono le renne alla fine, in centesimi della corsia, dalla prima alla quarta
  RN_PIANO = 13; // gli ultimi spicchi, quando la ruota va piano: il mozzo dice qual è quello sotto la freccia
const Palco = {
  box: null,
  k: null, // il momento che si sta mostrando
  scena: null, // quale scena c'è: ruota, pacchi, pallina, renne, slitta
  voce: '', // il titolo mentre le renne corrono
  fondo: null, // nei bonus: il mondo a tutto schermo dietro la pagina (si vede solo con body.rnbonus)
  poi(R, ms, fa) {
    const k = Palco.k;
    traPoco(R, calm ? Math.min(ms, 900) : ms, () => Palco.k === k, fa);
  },
  // una cosa da fare tra poco, se si è ancora lì (un suono, una luce)
  tra(ms, fa) {
    const k = Palco.k;
    setTimeout(() => Palco.k === k && S.view === 'game' && fa(), ms);
  },
  // l'angolo in cui la ruota si ferma: lo spicchio uscito sotto la freccia
  fermo: R => (((-(R.f + 0.5 + R.o) * 7.5) % 360) + 360) % 360,
  crea() {
    const b = (Palco.box = document.createElement('div'));
    b.className = 'palco';
    new ResizeObserver(() => Palco.scena === 'ruota' && Palco.disegna()).observe(b);
  },
  metti(scena, html, fondo = '') {
    Palco.scena = scena;
    Palco.box.dataset.scena = scena;
    Palco.box.classList.toggle('entrarn', !calm && scena !== 'ruota');
    clearTimeout(Palco.entrata);
    Palco.entrata = setTimeout(() => Palco.box.classList.remove('entrarn'), 1700);
    Palco.box.innerHTML = html;
    if (!Palco.fondo) {
      Palco.fondo = document.createElement('div');
      Palco.fondo.setAttribute('aria-hidden', 'true');
      document.body.append(Palco.fondo);
    }
    Palco.fondo.className = `rnfondo m${scena}`;
    Palco.fondo.innerHTML = fondo;
  },
  // le lampadine lungo il bordo del tabellone: 15 sopra e sotto, 9 per lato
  luci() {
    const L = [];
    for (let i = 0; i < 15; i++)
      for (const c of ['', 'giu']) L.push(`<i class="${c}" style="--x:${(i / 14) * 97.4}%;--y:0"></i>`);
    for (let i = 1; i < 9; i++) for (const c of ['', 'dx']) L.push(`<i class="${c}" style="--x:0;--y:${(i / 9) * 96.8}%"></i>`);
    return L.join('');
  },
  neve: '<div class="rnneve"></div><div class="rnneve vicina"></div>',
  // il passaggio dalla ruota al bonus: il colore dello spicchio esce dalla freccia e riempie lo schermo, cade il nome del bonus,
  // poi ci si passa attraverso e si è dentro
  sipario(R) {
    const p = Ruotone.POSTI[rnPosto(R)],
      e = document.createElement('div'),
      q = Palco.q('.rnfreccia').getBoundingClientRect(),
      via = 1300, // si parte dopo aver visto dove si è fermata
      den = rnDentro(R),
      quota = Math.min(...den.map(i => R.den[i])),
      ricco = den.filter(i => R.den[i] === Math.max(...den.map(j => R.den[j]))),
      tot = RN_SIPARIO + 450,
      fai = (sel, K, o) => e.querySelectorAll(sel).forEach((x, i) => x.animate(K, { fill: 'both', ...o, delay: o.delay + i * (o.passo || 0) })); // prettier-ignore
    e.className = 'rnsipario';
    e.setAttribute('aria-hidden', 'true');
    e.style.cssText = `--t:${p.t};--x:${q.x + q.width / 2}px;--y:${q.bottom}px`;
    e.innerHTML = `<div class="tondo"></div><div class="raggi"></div><div class="nome"><div class="figu">${Ruotone.figura(p.f)}</div><b>${[...p.n].map(x => `<i>${x}</i>`).join('')}</b><span>${
      quota < Math.max(...den.map(i => R.den[i])) && ricco.length < 3
        ? `Dentro tutti, ${NN(ricco)} con <b>${Ruotone.numero(R.den[ricco[0]])}</b> punti`
        : den.length === 1
          ? `Gioca ${NN(den)}`
          : `Si gioca in ${den.length}, fino a <b>×${p.a}</b>`
    }</span></div>`;
    document.body.append(e);
    fai('.tondo', [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { delay: via, duration: 480, easing: 'cubic-bezier(0.6, 0, 0.8, 0.5)' }); // prettier-ignore
    fai('.raggi', [{ opacity: 0, transform: 'rotate(0deg)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: 'rotate(30deg)' }], { delay: via + 420, duration: 2400 }); // prettier-ignore
    fai('.figu', [{ opacity: 0, transform: 'translateY(-70vh) rotate(-24deg)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' }, { opacity: 1, transform: 'translateY(0) rotate(4deg) scale(1.12, 0.86)', offset: 0.5 }, { opacity: 1, transform: 'translateY(-9%) scale(0.95, 1.06)', offset: 0.72 }, { opacity: 1, transform: 'none' }], { delay: via + 380, duration: 760 }); // prettier-ignore
    fai('.nome i', [{ opacity: 0, transform: 'translateY(50%) scale(0.3)' }, { opacity: 1, transform: 'translateY(-14%) scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { delay: via + 760, passo: 45, duration: 380, easing: 'ease-out' }); // prettier-ignore
    fai('.nome > span', [{ opacity: 0 }, { opacity: 1 }], { delay: via + 1250, duration: 300 });
    fai('.nome', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(2.6)' }], { delay: tot - 480, duration: 420, easing: 'ease-in' }); // prettier-ignore
    const fine = e.animate([{ opacity: 1 }, { opacity: 0 }], { delay: tot - 380, duration: 380, fill: 'forwards' });
    fine.onfinish = fine.oncancel = () => e.remove();
    Palco.tra(via - 100, () => rullo(0.9));
    Palco.tra(via + 760, () => [523, 659, 784, 1047].forEach((f, i) => beep(f, i > 2 ? 0.5 : 0.16, 'triangle', 0.32, i * 0.1)));
  },
  // una scritta grande sopra al campo, per un attimo
  grido(t) {
    const e = document.createElement('div');
    e.className = 'rnfinale rngridotv';
    e.setAttribute('aria-hidden', 'true');
    e.innerHTML = `<div class="nome"><b>${t}</b></div>`;
    Palco.box.append(e);
    e.animate([{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.16 }, { opacity: 1, transform: 'none', offset: 0.24 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 1700, fill: 'both' }).onfinish = () => e.remove(); // prettier-ignore
  },
  // il finale di un bonus: chi ha vinto di più, per quanto ha moltiplicato, e i punti che salgono
  finale(R) {
    const { meglio, chi } = rnMeglio(R),
      mul = Math.max(...chi.map(i => R.mul[i] || 0));
    if (!meglio || !chi.length) return;
    const e = document.createElement('div'),
      grande = mul >= 12,
      dura = grande ? 3600 : 2600;
    e.className = `rnfinale ${grande ? 'grandefn' : ''}`;
    e.setAttribute('aria-hidden', 'true');
    e.innerHTML = `<div class="raggi"></div><div class="nome"><div class="facce">${chi.slice(0, 5).map(av).join('')}${chi.length > 5 ? `<small>+${chi.length - 5}</small>` : ''}</div><b>×${mul}</b><span class="cifre">+0</span></div>`;
    Palco.box.append(e);
    const fai = (sel, K, o) => e.querySelector(sel).animate(K, { fill: 'both', ...o });
    e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: dura, fill: 'both' }).onfinish = () => e.remove(); // prettier-ignore
    fai('.raggi', [{ transform: 'rotate(0deg) scale(0.7)' }, { transform: 'rotate(40deg) scale(1)' }], { duration: dura });
    fai('.facce', [{ opacity: 0, transform: 'translateY(60%)' }, { opacity: 1, transform: 'none' }], { delay: 120, duration: 350, easing: 'ease-out' }); // prettier-ignore
    fai('.nome > b', [{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 1, transform: 'scale(0.9)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { delay: 260, duration: 420, easing: 'ease-in' }); // prettier-ignore
    const conta = e.querySelector('.cifre'),
      PASSI = 16;
    for (let k = 1; k <= PASSI; k++)
      Palco.tra(700 + k * 55, () => {
        conta.textContent = `+${Ruotone.numero(Math.round((meglio * k) / PASSI / 10) * 10)}`;
        if (k % 2) beep(500 + k * 45, 0.05, 'triangle', 0.18);
      });
    if (grande) Palco.tra(620, () => (festa(), scoppio(0.8)));
  },
  q: s => Palco.box.querySelector(s),
  qq: s => [...Palco.box.querySelectorAll(s)],

  /* LA RUOTA */
  ruota(R) {
    if (Palco.scena !== 'ruota') {
      Palco.w = 0;
      Palco.metti(
        'ruota',
        `<div class="rnruota" aria-hidden="true"><canvas class="rndisco"></canvas><canvas class="rnsopra"></canvas><div class="rnluci">${Array.from({ length: 24 }, (_, i) => `<i style="--a:${i * 15}deg"></i>`).join('')}</div><div class="rnbuio"></div><div class="rnlampo"></div><div class="rnmozzo"></div><div class="rnfreccia"></div></div>`,
      );
      Palco.disegna();
    }
    if (R.s !== 'gira') Palco.q('.rndisco').style.transform = `rotate(${R.ang}deg)`;
    Palco.q('.rnruota').classList.toggle('corre', R.s === 'gira');
    Palco.q('.rnruota').classList.toggle('arrivata', R.s === 'esce' || R.s === 'esito');
    const uscito = R.s === 'esce' || R.s === 'esito';
    if (uscito) Palco.mozzo(rnPosto(R));
    else if (R.s !== 'gira') Palco.mozzo(null);
    Palco.q('.rnmozzo').classList.toggle('preso', uscito);
    // lo spicchio uscito si accende: comincia lì, rispetto alla freccia
    Palco.q('.rnlampo').style.cssText = uscito ? `--da:${(-(0.5 + R.o) * 7.5).toFixed(2)}deg` : 'display:none';
  },
  // il mozzo è uno schermo: quando la ruota va piano dice quale spicchio c'è sotto la freccia, e a destra si accende il suo posto
  mozzo(s) {
    const e = Palco.q('.rnmozzo');
    if (!e || e.dataset.s === String(s)) return;
    e.dataset.s = s;
    const p = Ruotone.POSTI[s];
    e.innerHTML = p
      ? `<div style="--t:${p.t}">${p.x ? `<b>${p.n}</b>` : `${Ruotone.figura(p.f)}<small>${p.n}</small>`}</div>`
      : '';
    document.querySelectorAll('.rntab > *').forEach((x, i) => x.classList.toggle('sfiora', i === s));
  },
  // la ruota e la cornice si disegnano una volta per misura
  async disegna() {
    const e = Palco.q('.rnruota'),
      w = Math.min(1500, Math.round((e?.clientWidth || 0) * Math.min(2, devicePixelRatio || 1)));
    if (!w || w === Palco.w) return;
    Palco.w = w;
    const [disco, sopra] = Palco.qq('canvas');
    Palco.cornice(sopra, w);
    await Ruotone.disegna(disco, Math.round(w * 0.9));
    const I = await Ruotone.carica(),
      x = sopra.getContext('2d'),
      d = w * 0.12;
    if (sopra.isConnected && I.stella.naturalWidth) x.drawImage(I.stella, -d / 2, -d / 2, d, d);
  },
  cornice(c, w) {
    const x = c.getContext('2d'),
      R = w / 2,
      giro = 2 * Math.PI,
      oro = (r, a, b) => {
        const g = x.createLinearGradient(-r, -r, r, r);
        for (const [p, t] of [
          [0, '#fff0bd'],
          [0.22, '#e2aa3c'],
          [0.45, '#8c5a12'],
          [0.62, '#f2c661'],
          [0.82, '#a06c1a'],
          [1, '#f9dc92'],
        ])
          g.addColorStop(p, t);
        x.beginPath();
        x.arc(0, 0, a, 0, giro);
        if (b) x.arc(0, 0, b, giro, 0, true);
        x.fillStyle = g;
        x.fill();
      };
    c.width = c.height = w;
    x.translate(R, R);
    // la luce che scende dall'alto, ferma mentre la ruota gira
    let g = x.createLinearGradient(0, -R, 0, R);
    g.addColorStop(0, '#ffffff3d');
    g.addColorStop(0.42, '#fff0');
    g.addColorStop(1, '#0006');
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, R * 0.9, 0, 7);
    x.fill();
    // la cornice: due anelli d'oro e in mezzo il rosso con le lampadine
    oro(R, R * 0.998, R * 0.89);
    x.beginPath();
    x.arc(0, 0, R * 0.982, 0, giro);
    x.arc(0, 0, R * 0.91, giro, 0, true);
    g = x.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 0.985);
    g.addColorStop(0, '#5d0a12');
    g.addColorStop(0.5, '#c01f2b');
    g.addColorStop(1, '#6b0c15');
    x.fillStyle = g;
    x.fill();
    // il mozzo
    x.shadowColor = '#000a';
    x.shadowBlur = R * 0.05;
    oro(R * 0.2, R * 0.2, 0);
    x.shadowBlur = 0;
    g = x.createRadialGradient(-R * 0.05, -R * 0.07, 0, 0, 0, R * 0.17);
    g.addColorStop(0, '#d8323d');
    g.addColorStop(1, '#650a13');
    x.beginPath();
    x.arc(0, 0, R * 0.165, 0, 7);
    x.fillStyle = g;
    x.fill();
  },
  gira(R) {
    const da = R.ang,
      a = Palco.fermo(R) + 360 * 6 + (Palco.fermo(R) < da ? 360 : 0),
      m = slancio({ da, a, dur: RN_DUR, chiodi: Array.from({ length: 48 }, (_, i) => i * 7.5) }),
      gira = (sel, K) =>
        Palco.q(sel).animate(
          K.map(g => ({ transform: `rotate(${g.toFixed(3)}deg)` })),
          { duration: RN_DUR, fill: 'forwards' },
        );
    gira('.rndisco', m.R);
    gira('.rnfreccia', m.L.map(g => -g)); // prettier-ignore
    Palco.q('.rnfreccia').style.transform = `rotate(${-m.L.at(-1)}deg)`; // ferma può restare appoggiata a un chiodino
    let prima = -99;
    const piano = m.tic[m.tic.length - RN_PIANO] ?? 0;
    for (const t of m.tic) {
      if (t < piano && t - prima < 45) continue;
      prima = t;
      // lo spicchio che sta passando, subito dopo il chiodino
      const g = m.R[Math.min(m.R.length - 1, Math.ceil((t / 1000) * 60) + 1)],
        s = Ruotone.SPICCHI[Math.floor((((360 - g) % 360) + 360) / 7.5) % 48];
      Palco.tra(t, () => {
        // da qui la ruota va piano: un bonus suona più alto di un numero
        if (t >= piano) Palco.mozzo(s);
        beep(t >= piano && s > 3 ? 1350 : 900, 0.028, 'square', 0.13);
      });
    }
    const buio = RN_DUR - piano;
    Palco.q('.rnbuio').animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }], { delay: piano, duration: buio, fill: 'both' }); // prettier-ignore
    for (let t = piano, k = 0; t < RN_DUR - 300; t += 620 - Math.min(260, k++ * 40))
      Palco.tra(t, () => (beep(58, 0.12, 'sine', 0.5), beep(52, 0.14, 'sine', 0.4, 0.16))); // un cuore che batte
    Palco.poi(R, RN_DUR + 60, () => rnEsce(R));
  },
  // finita la corsa la ruota resta dov'è, senza animazioni appese
  ferma() {
    Palco.qq('.rndisco,.rnfreccia,.rnbuio').forEach(e => e.getAnimations().forEach(a => a.cancel()));
  },

  /* I PACCHI */
  pacchi(R) {
    if (Palco.scena !== 'pacchi')
      Palco.metti(
        'pacchi',
        `<div class="rnpacchi">${Array.from({ length: 15 }, (_, i) => `<button class="rnpacco" data-v="${i}" aria-label="Pacco ${i + 1}" style="--i:${i};--h:${[0, 325, 205, 95, 268][(i + Math.floor(i / 5) * 2) % 5]}deg"><span class="rnbagliore"></span><span class="rnscat">${Ruotone.figura('pacco')}<b>${i + 1}</b></span><span class="rnpremio"></span><span class="rndi"></span></button>`).join('')}</div>`,
        `<div class="rnluce"></div><div class="rnbokeh"></div><div class="rnbokeh due"></div>${Ruotone.figura('abete', 'rnquinta')}${Ruotone.figura('abete', 'rnquinta destra')}`,
      );
    const voce = R.s === 'pacchi' && rnVoce(R),
      scelti = R.sc || R.b?.v || {},
      tutti = rnDentro(R);
    Palco.qq('.rnpacco').forEach((e, i) => {
      const L = tutti.filter(id => scelti[id] === i),
        h = L.slice(0, 3).map(av).join('') + (L.length > 3 ? `<small>+${L.length - 3}</small>` : ''),
        di = e.lastChild;
      e.disabled = !voce;
      if (voce) e.dataset.a = 'rnK';
      else delete e.dataset.a;
      e.classList.toggle('mio', L.length > 0);
      if (di.innerHTML !== h) di.innerHTML = h;
    });
  },
  apri(R, subito) {
    const P0 = Palco.qq('.rnpacco'),
      scelti = [...new Set(Object.values(R.sc))].sort((a, b) => R.pac[a] - R.pac[b]), // il più ricco per ultimo
      passo = Math.min(900, 5200 / scelti.length),
      quando = n => 1700 + n * passo + (n && n === scelti.length - 1 ? 800 : 0); // l'ultimo, il più ricco, si fa aspettare
    // che cosa c’è dentro si scrive solo quando si apre
    const scarta = i => {
      P0[i].children[2].textContent = `×${R.pac[i]}`;
      P0[i].classList.add('aperto');
    };
    if (subito) return P0.forEach((_, i) => scarta(i));
    // prima quelli che non ha preso nessuno, poi gli altri uno per uno
    P0.forEach((_, i) => !scelti.includes(i) && Palco.tra(500 + (i % 5) * 90, () => scarta(i)));
    Palco.tra(500, () => beep(330, 0.2, 'triangle', 0.2));
    scelti.forEach((i, n) => {
      const attesa = Math.min(passo, 700) + (quando(n) > 1700 + n * passo ? 800 : 0);
      Palco.tra(quando(n) - attesa, () => {
        // il pacco trema prima di aprirsi
        P0[i].children[1].animate([{ transform: 'none' }, { transform: 'rotate(-7deg) scale(1.06)' }, { transform: 'rotate(7deg) scale(1.08)' }, { transform: 'none' }], { duration: 170, iterations: Math.floor(attesa / 170) }); // prettier-ignore
        if (attesa > 1000) rullo(attesa / 1000);
      });
      Palco.tra(quando(n), () => {
        scarta(i);
        beep(520 + Math.min(25, R.pac[i]) * 26, 0.22, 'triangle', 0.3);
        if (R.pac[i] > 9) beep(1320, 0.4, 'sine', 0.2, 0.12);
      });
    });
    Palco.poi(R, quando(scelti.length - 1) + 1700, () => rnConti(R));
  },

  /* LA PALLINA: x in mezze caselle (0 la parete sinistra, 24 la destra), y in file */
  pallina(R) {
    if (Palco.scena !== 'pallina') {
      const F = Ruotone.FILE,
        chiodi = [];
      for (let r = 0; r < F; r++) for (let x = r % 2 ? 0 : 1; x <= 24; x += 2) chiodi.push([x, r]);
      Palco.metti(
        'pallina',
        `<div class="rnchiodi"><div class="rnbordi">${Palco.luci()}</div><div class="rncampo">${chiodi.map(([x, r]) => `<i data-c="${x}.${r}" style="left:${(x / 24) * 100}%;top:${((r + 1) / (F + 1)) * 100}%"></i>`).join('')}<div class="rnpalla">${Ruotone.figura('pallina')}</div></div><div class="rncaselle">${'<b></b>'.repeat(12)}</div></div>`,
        `<div class="rnluce"></div><div class="rnbokeh"></div>${Ruotone.figura('abete', 'rnquinta')}${Ruotone.figura('abete', 'rnquinta destra')}${Palco.neve}`,
      );
    }
    const dove = R.per && R.s !== 'lascia' ? (R.per.at(-1) - 1) / 2 : -1;
    Palco.qq('.rncaselle b').forEach((e, i) => {
      const v = R.val[i],
        t = v ? `×${v}` : 'Doppio';
      if (e.textContent !== t) e.textContent = t;
      e.style.setProperty(
        '--t',
        v ? `hsl(${188 + 44 * Math.log2(v / 2 ** R.dop / 2)} 62% 40%)` : 'linear-gradient(#ffe08a, #d99a1f)',
      );
      e.classList.toggle('doppio', !v);
      e.classList.toggle('presa', R.s === 'esito' && i === dove);
    });
  },
  // dove sta la palla: sopra un chiodo, o sul fondo
  alt: r => ((r + 1) / (Ruotone.FILE + 1)) * 100,
  mettiPalla(x, y) {
    const c = Palco.q('.rncampo'),
      w = c.clientWidth,
      h = c.clientHeight;
    return `translate(${((x / 24) * w).toFixed(1)}px,${((y / 100) * h).toFixed(1)}px)`;
  },
  aspetta() {
    // in attesa la pallina va avanti e indietro in cima: da dove cade lo decide il caso
    const p = Palco.q('.rnpalla');
    p.getAnimations().forEach(a => a.cancel());
    p.animate([{ transform: Palco.mettiPalla(1, 0) }, { transform: Palco.mettiPalla(23, 0) }], {
      duration: 1700,
      iterations: Infinity,
      direction: 'alternate',
      easing: 'ease-in-out',
    });
  },
  cade(R) {
    const p = Palco.q('.rnpalla'),
      ora = getComputedStyle(p).transform,
      L = R.per,
      F = Ruotone.FILE,
      K = [],
      // le ultime file più piano: è lì che si decide
      dopo = Array.from({ length: F + 1 }, (_, r) => 420 + r * RN_PASSO + Math.max(0, r - 7) * (r - 6) * 32),
      tot = dopo[F] + 260,
      a = (ms, x, y, easing = 'linear') => K.push({ transform: Palco.mettiPalla(x, y), offset: Math.min(1, ms / tot), easing });
    p.getAnimations().forEach(x => x.cancel());
    // prima va sopra la sua casella, poi un saltello per ogni chiodo: di lato piano, in giù sempre più veloce
    K.push({ transform: ora === 'none' ? Palco.mettiPalla(12, 0) : ora, offset: 0, easing: 'ease-in-out' });
    a(300, L[0], 0, 'ease-in');
    a(420, L[0], Palco.alt(0) - 3.4);
    for (let r = 0; r < F; r++) {
      const da = Palco.alt(r) - 3.4,
        fine = r === F - 1 ? 100 : Palco.alt(r + 1) - 3.4,
        t0 = dopo[r],
        lungo = dopo[r + 1] - t0;
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        // un arco: sale poco e poi scende
        a(
          t0 + u * lungo,
          L[r] + (L[r + 1] - L[r]) * u,
          da + (fine - da) * u * u - 1.9 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (u < 0.667 ? 1 : 0),
        );
      }
      Palco.tra(t0, () => {
        beep(700 + ((L[r] * 37) % 220), 0.05, 'triangle', 0.22);
        Palco.q(`[data-c="${L[r]}.${r}"]`)?.animate([{ transform: 'translate(-50%,-50%) scale(2)', opacity: 1 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 320); // prettier-ignore
      });
    }
    a(tot, L.at(-1), 103);
    p.animate(K, { duration: tot, fill: 'forwards' });
    Palco.tra(tot - 200, () => {
      Palco.qq('.rncaselle b')[(L.at(-1) - 1) / 2].classList.add('presa');
      beep(150, 0.2, 'triangle', 0.5);
    });
    Palco.poi(R, tot + 1100, () => rnCaduta(R));
  },

  /* LE RENNE: quattro corsie. La telecamera corre con loro: si spostano una rispetto all'altra, e il traguardo arriva da destra */
  renne(R) {
    if (Palco.scena !== 'renne') {
      const F = Ruotone.figura,
        fila = (f, n, c) => `<div class="rnfila ${c}">${[0, 1].map(() => `<div>${f.repeat(n)}</div>`).join('')}</div>`,
        // la figura è una sola: le zampe sono quattro ritagli che si muovono da soli, dietro al corpo
        renna = `<div class="rncorpo">${['za', 'zb', 'zc', 'zd', 'tronco'].map(c => `<span class="${c}">${F('renna')}</span>`).join('')}<i class="num"></i></div>`;
      Palco.metti(
        'renne',
        `<div class="rnpista"><ol class="rnarrivi">${Ruotone.ARRIVO.map((x, i) => `<li><small>${i + 1}ª</small> ×${x}</li>`).join('')}</ol>${Ruotone.RENNE.map((x, i) => `<button class="rncorsia" data-v="${i}" aria-label="${x.n}" style="--t:${x.t};--i:${i}"><span class="rnchie"><b>${x.n}</b><span class="rndi"></span></span><span class="rnrenna">${renna.replace('num">', `num">${i + 1}`)}</span><span class="rnposa"></span></button>`).join('')}<div class="rntraguardo"></div></div>`,
        `<div class="rnstelle"></div>${F('luna', 'rnluna')}${fila(F('abete') + F('abete', 'alto') + F('casa') + F('abete'), 4, 'lontana')}<div class="rnneveterra"></div>${Palco.neve}`,
      );
    }
    const voce = R.s === 'renne' && rnVoce(R),
      scelti = R.sc || R.b?.v || {},
      tutti = rnDentro(R);
    Palco.box.classList.toggle('sicorre', R.s === 'corsa');
    Palco.fondo.classList.toggle('immobile', R.s !== 'corsa');
    Palco.qq('.rncorsia').forEach((e, i) => {
      const L = tutti.filter(id => scelti[id] === i),
        h = L.slice(0, 5).map(av).join('') + (L.length > 5 ? `<small>+${L.length - 5}</small>` : ''),
        di = e.querySelector('.rndi'),
        k = R.s === 'esito' ? R.arr.indexOf(i) : -1;
      e.disabled = !voce;
      if (voce) e.dataset.a = 'rnK';
      else delete e.dataset.a;
      if (di.innerHTML !== h) di.innerHTML = h;
      if (k >= 0) {
        Palco.posa(i, k);
        e.querySelector('.rnrenna').style.transform = `translateX(${(RN_ARRIVO[k] / 100) * e.clientWidth}px)`;
      }
    });
  },
  posa(i, k) {
    const e = Palco.qq('.rnposa')[i];
    if (e.textContent) return;
    e.textContent = `×${Ruotone.ARRIVO[k]}`;
    e.parentNode.classList.toggle('prima1', !k);
    e.parentNode.classList.add('arrivata1');
  },
  // chi arriva quando è già deciso: qui si inventa solo come ci arriva. x è quanto è avanti, in centesimi della corsia
  corsa(R) {
    const N = 76,
      liscio = x => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x),
      onda = () => [3 + Math.random() * 4, Math.random() * 7, 7 + Math.random() * 5, Math.random() * 7],
      X = R.arr.map((_, k) => {
        const [f, a, g, b] = onda();
        return Array.from({ length: N + 1 }, (_, i) => {
          const u = i / N,
            verso = liscio((u - 0.52) / 0.36); // il posto vero si prende solo nell'ultimo tratto
          return (
            36 * liscio(u / 0.28) +
            (1 - verso) * liscio(u / 0.2) * (9 * Math.sin(f * u * 3 + a) + 4 * Math.sin(g * u * 3 + b)) +
            verso * (RN_ARRIVO[k] - 36)
          );
        });
      }),
      post = Palco.q('.rntraguardo'),
      largo = Palco.q('.rncorsia').clientWidth,
      da = 5600, // quando si vede il traguardo
      passo = 46, // centesimi al secondo
      muso = (100 * (Palco.q('.rnrenna').offsetLeft + Palco.q('.rnrenna').clientWidth * 0.94)) / largo;
    Palco.voce = '';
    X.forEach((x, k) =>
      Palco.qq('.rnrenna')[R.arr[k]].animate(
        x.map(v => ({ transform: `translateX(${((v / 100) * largo).toFixed(1)}px)` })),
        { duration: RN_CORSA, fill: 'forwards' },
      ),
    );
    post.animate(
      [
        { transform: `translateX(${largo * 1.06}px)`, opacity: 1 },
        { transform: `translateX(${largo * (1.06 - (passo * (RN_CORSA - da)) / 1e5)}px)`, opacity: 0 },
      ],
      { delay: da, duration: RN_CORSA - da, fill: 'both' },
    );
    // il momento in cui ognuna passa il traguardo
    X.forEach((x, k) => {
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * RN_CORSA;
        if (t > da && 106 - (passo * (t - da)) / 1000 <= x[i] + muso) {
          Palco.tra(t, () => {
            Palco.posa(R.arr[k], k);
            k ? beep(520 - k * 60, 0.16, 'triangle', 0.25) : (beep(1047, 0.5, 'triangle', 0.35), scoppio(0.6));
            if (!k) Palco.titolo(`<b>${Ruotone.RENNE[R.arr[0]].n}</b> vince!`);
          });
          return;
        }
      }
    });
    // la cronaca: chi è davanti
    for (const t of [1500, 2700, 3900, 5000]) {
      const i = Math.round((t / RN_CORSA) * N),
        primo = [0, 1, 2, 3].sort((a, b) => X[b][i] - X[a][i])[0];
      Palco.tra(t, () => Palco.titolo(`<b>${Ruotone.RENNE[R.arr[primo]].n}</b> è davanti`));
    }
    for (let t = 250; t < RN_CORSA - 700; t += 210) Palco.tra(t, () => (beep(95, 0.05, 'triangle', 0.3), beep(80, 0.05, 'triangle', 0.22, 0.07))); // prettier-ignore
    Palco.poi(R, RN_CORSA + 300, () => rnArriva(R));
  },
  titolo(t) {
    Palco.voce = t;
    const e = app.querySelector('.rndx > .big');
    if (e) e.innerHTML = t;
  },

  /* LA SLITTA */
  slitta(R) {
    if (Palco.scena !== 'slitta') {
      const fila = (f, n, c) => `<div class="rnfila ${c}">${[0, 1].map(() => `<div>${f.repeat(n)}</div>`).join('')}</div>`,
        F = Ruotone.figura;
      Palco.metti(
        'slitta',
        `<div class="rncielo"><p class="rnquanto cifre"></p><div class="rnvolo"><div class="rntiro">${F('slitta')}<div class="rnbordo"></div>${F('renna')}${F('renna')}</div></div><div class="rnscesi"></div>${F('botto', 'rnbotto')}<ol class="rntappe">${Ruotone.TAPPE.map(x => `<li>×${x}</li>`).join('')}</ol></div>`,
        `<div class="rnstelle"></div><div class="rnaurora"></div>${F('luna', 'rnluna')}${fila(F('abete') + F('abete', 'alto') + F('casa') + F('abete'), 4, 'lontana')}<div class="rncolle"></div>${fila(F('abete', 'alto') + F('casa') + F('abete') + F('casa', 'alto'), 2, '')}<div class="rnterra"></div>${Palco.neve}`,
      );
    }
    const T0 = Ruotone.TAPPE,
      su = rnBordo(R),
      facce = (L, n) => L.slice(0, n).map(av).join('') + (L.length > n ? `<small>+${L.length - n}</small>` : ''),
      scrivi = (q, h) => Palco.q(q).innerHTML !== h && (Palco.q(q).innerHTML = h);
    for (const e of [Palco.box, Palco.fondo]) e.style.setProperty('--k', R.k);
    scrivi('.rnbordo', facce(R.giu ? [] : su, 5));
    scrivi('.rnscesi', facce(rnDentro(R).filter(i => i in R.cash).sort((a, b) => R.cash[b] - R.cash[a]), 8)); // prettier-ignore
    const quanto = Palco.q('.rnquanto'),
      ora = `×${R.giu ? Ruotone.CADE : T0[R.k]}`;
    if (quanto.textContent && quanto.textContent !== ora && !calm) quanto.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(0.3, 1.6, 0.6, 1)' }); // prettier-ignore
    quanto.textContent = ora;
    Palco.qq('.rntappe li').forEach((e, i) => {
      e.className = i < R.k ? 'fatta' : i === R.k && !R.giu ? 'ora' : '';
    });
    Palco.q('.rncielo').classList.toggle('caduta', !!R.giu);
    Palco.fondo.classList.toggle('immobile', R.s === 'esito');
  },
  // chi è appena sceso cade piano con il paracadute
  lancia(R) {
    const L = rnDentro(R).filter(i => i in R.cash && R.cash[i] === Ruotone.TAPPE[R.k] && !P(i).off);
    L.slice(0, 6).forEach((i, n) => {
      const e = document.createElement('div');
      e.className = 'rnpara';
      e.innerHTML = Ruotone.figura('paracadute') + av(i);
      Palco.q('.rncielo').append(e);
      const x = -18 - n * 46;
      e.animate(
        [
          { opacity: 0, transform: 'scale(0.3)' },
          { opacity: 1, transform: `translate(${x * 0.3}%, 10%) rotate(9deg)`, offset: 0.2 },
          { opacity: 1, transform: `translate(${x * 0.6}%, 90%) rotate(-9deg)`, offset: 0.55 },
          { opacity: 1, transform: `translate(${x * 0.85}%, 150%) rotate(6deg)`, offset: 0.85 },
          { opacity: 0, transform: `translate(${x}%, 185%)` },
        ],
        { duration: 2100, delay: n * 110, fill: 'both', easing: 'ease-in-out' },
      ).onfinish = () => e.remove();
    });
  },
  vola(R) {
    const t = Palco.q('.rntiro');
    Palco.lancia(R);
    rullo(2);
    // un vuoto d'aria, uguale che vada bene o male: non si capisce prima
    t.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(9%) rotate(-7deg)', offset: 0.2 },
        { transform: 'translateY(-7%) rotate(6deg)', offset: 0.42 },
        { transform: 'translateY(12%) rotate(-9deg)', offset: 0.66 },
        { transform: 'translateY(-4%) rotate(4deg)', offset: 0.86 },
        { transform: 'none' },
      ],
      { duration: 2300, easing: 'ease-in-out' },
    );
    Palco.poi(R, 2350, () => {
      if (R.su) {
        beep(660, 0.14, 'triangle', 0.3);
        beep(990, 0.3, 'triangle', 0.3, 0.12);
      }
      rnTappa(R);
    });
  },

  monta(R) {
    const posto = $('#rnPosto');
    if (!posto) return;
    if (!Palco.box) Palco.crea();
    if (Palco.box.parentNode !== posto) posto.append(Palco.box);
    const k = `${R.id}.${R.q}.${R.s}.${R.dop}.${R.k}`,
      nuovo = Palco.k !== k,
      prima = Palco.scena;
    Palco[R.m || 'ruota'](R);
    if (!nuovo) return;
    Palco.k = k;
    const { poi } = Palco;
    if (Palco.scena === 'ruota' && prima && prima !== 'ruota' && !calm) Palco.box.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], 450); // prettier-ignore
    if (Palco.scena === 'ruota' && R.s !== 'gira') Palco.ferma();
    if (R.s === 'via') poi(R, 12000, () => rnGira(R)); // nessuno la gira: parte da sola
    if (R.s === 'gira') calm ? poi(R, 600, () => rnEsce(R)) : Palco.gira(R);
    if (R.s === 'esce') {
      const bonus = rnBonus(R);
      if (bonus && !calm) Palco.sipario(R);
      poi(R, bonus ? RN_SIPARIO : 1700, () => rnDopo(R));
    }
    if (R.s === 'apre') calm ? (Palco.apri(R, true), poi(R, 900, () => rnConti(R))) : Palco.apri(R);
    if (R.s === 'corsa') calm ? poi(R, 600, () => rnArriva(R)) : Palco.corsa(R);
    if (R.s === 'lascia') {
      if (!calm) Palco.aspetta();
      if (!calm && R.dop) Palco.grido('Tutto doppio!');
      poi(R, 12000, () => rnCade(R));
    }
    if (R.s === 'cade') calm ? poi(R, 600, () => rnCaduta(R)) : Palco.cade(R);
    if (R.s === 'vola') calm ? poi(R, 600, () => rnTappa(R)) : Palco.vola(R);
    if (R.s === 'esito') {
      if (Palco.scena === 'pacchi') Palco.apri(R, true);
      if (Palco.scena === 'pallina') {
        Palco.q('.rnpalla').getAnimations().forEach(a => a.cancel()); // prettier-ignore
        Palco.q('.rnpalla').style.transform = Palco.mettiPalla(R.per.at(-1), 103);
      }
      if (R.giu && !calm && Palco.scena === 'slitta' && prima === 'slitta') {
        Palco.q('.rntiro').animate([{ transform: 'none' }, { transform: 'translateY(-14%) rotate(-10deg)', offset: 0.2, easing: 'ease-in' }, { transform: 'translate(24%,210%) rotate(38deg)' }], { duration: 900, fill: 'forwards' }); // prettier-ignore
        Palco.q('.rnbotto').animate([{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 900, delay: 780 }); // prettier-ignore
      }
      if (Palco.scena === 'renne') Palco.qq('.rnrenna').forEach(e => e.getAnimations().forEach(a => a.cancel()));
      if (rnBonus(R) && prima === Palco.scena && !calm) Palco.tra(R.giu ? 1500 : 800, () => Palco.finale(R));
      poi(R, rnBonus(R) ? 13000 : 9000, () => rnAvanti(R));
    }
  },
};
