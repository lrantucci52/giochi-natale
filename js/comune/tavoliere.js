// Il tavoliere di forza 4, dama e scacchi: lo stesso disegno, le stesse animazioni e lo stesso modo di scegliere una mossa sulla TV e sul telefono.
// Non sa le regole: quelle stanno in js/giochi/*-regole.js, girano solo sulla TV e al telefono arrivano le mosse già pronte.
// Una casella è un numero, dall'alto a sinistra. gira: 1 se si guarda dalla parte del Nero.
// Una mossa fatta (u) è { n: quale, p: [da, dove si posa…], via: [[casella, pezzo mangiato]…], torre: [da, a] }.
const Tavoliere = {
  // righe, colonne, il bordo in centesimi della larghezza e dell'altezza, i nomi dei pezzi per chi ascolta la pagina
  TIPI: {
    forza4: { R: 6, C: 7, bx: 3.402, by: 3.925, nomi: { 0: 'rosso', 1: 'giallo' } },
    dama: {
      R: 8,
      C: 8,
      bx: 5.3125,
      by: 5.3125,
      nomi: { b: 'pedina bianca', n: 'pedina nera', B: 'dama bianca', N: 'dama nera' },
    },
    scacchi: {
      R: 8,
      C: 8,
      bx: 5.3125,
      by: 5.3125,
      nomi: { k: 're', q: 'donna', r: 'torre', b: 'alfiere', n: 'cavallo', p: 'pedone' },
    },
  },
  figura(g, x) {
    if (g === 'forza4') return `tavoliere/gettone${x}.webp`;
    if (g === 'dama') return `tavoliere/${x.toLowerCase()}${'BN'.includes(x) ? 'D' : 'P'}-dama.webp`;
    return `tavoliere/${x < 'a' ? 'b' : 'n'}${x.toUpperCase()}.webp`;
  },
  img: (g, x) => `<img src="${Tavoliere.figura(g, x)}" alt="" draggable="false">`,
  // si caricano prima che servano: la prima mossa non deve aspettare le figure
  pronte: {},
  prepara(g) {
    if (Tavoliere.pronte[g]) return;
    const L = { forza4: '01', dama: 'bnBN', scacchi: 'KQRBNPkqrbnp' }[g];
    Tavoliere.pronte[g] = [`tavoliere/${g}.webp`, ...[...L].map(x => Tavoliere.figura(g, x))].map(u =>
      Object.assign(new Image(), { src: u }),
    );
  },
  // il nome di una casella: e4, la 18 della dama, la colonna 3
  casella: (g, i) =>
    g === 'scacchi' ? 'abcdefgh'[i % 8] + (8 - (i >> 3)) : g === 'dama' ? String((i >> 1) + 1) : `colonna ${(i % 7) + 1}`,
  nome(g, x) {
    const n = Tavoliere.TIPI[g].nomi;
    return g === 'scacchi' ? `${n[x.toLowerCase()]} ${x < 'a' ? 'bianco' : 'nero'}` : n[x];
  },
  // la casella dove si vede: [riga, colonna]
  vista(g, i, gira) {
    const { R, C } = Tavoliere.TIPI[g],
      r = Math.floor(i / C),
      c = i % C;
    return gira ? [R - 1 - r, C - 1 - c] : [r, c];
  },
  posto(g, i, gira) {
    const { R, C, bx, by } = Tavoliere.TIPI[g],
      [r, c] = Tavoliere.vista(g, i, gira);
    return `left:${(bx + (c * (100 - 2 * bx)) / C).toFixed(3)}%;top:${(by + (r * (100 - 2 * by)) / R).toFixed(3)}%`;
  },
  // quale casella c'è in un punto dello schermo, o -1
  sotto(g, e, X, Y, gira) {
    const { R, C, bx, by } = Tavoliere.TIPI[g],
      q = e.getBoundingClientRect(),
      c = Math.floor((((X - q.left) / q.width) * 100 - bx) / ((100 - 2 * bx) / C)),
      r = Math.floor((((Y - q.top) / q.height) * 100 - by) / ((100 - 2 * by) / R));
    if (r < 0 || c < 0 || r >= R || c >= C) return -1;
    return gira ? (R - 1 - r) * C + C - 1 - c : r * C + c;
  },
  /* SCEGLIERE: L sono le mosse [{ id, p }], presa le caselle già toccate. Torna la presa nuova, oppure { fatta: [mosse] }: più di una solo
     per la promozione. Nella dama una presa lunga si fa un salto alla volta, e se la strada è una sola va avanti da sé; vale anche
     toccare subito la casella d'arrivo, se ci si arriva in un modo solo. null: lì non si può */
  tocca(L, presa, i) {
    const inizia = () => (L.some(m => m.p[0] === i) ? { presa: [i] } : null);
    if (!presa.length) return inizia();
    const ora = L.filter(m => presa.every((x, k) => m.p[k] === x)),
      k = presa.length,
      passo = ora.filter(m => m.p[k] === i);
    if (passo.length) {
      const [m] = passo;
      return passo.every(x => x.p.join() === m.p.join()) ? { fatta: passo } : { presa: [...presa, i] };
    }
    const fine = ora.filter(m => m.p[m.p.length - 1] === i);
    if (fine.length && fine.every(x => x.p.join() === fine[0].p.join())) return { fatta: fine };
    if (i === presa[0]) return { presa: [] };
    return inizia();
  },
  arrivi: (L, presa) =>
    presa.length ? [...new Set(L.filter(m => presa.every((x, k) => m.p[k] === x)).map(m => m.p[presa.length]))] : [],
  // le caselle dopo la mossa, senza sapere le regole: serve al telefono per muovere subito, la TV poi manda quelle vere
  dopo(g, c, m, k) {
    const L = [...c],
      [da] = m.p,
      a = m.p[m.p.length - 1];
    if (g === 'forza4') return ((L[a] = String(k)), L.join(''));
    const x = L[da];
    L[da] = '.';
    for (const v of m.via || []) L[v] = '.';
    L[a] = g === 'scacchi' && m.id[4] ? (k ? m.id[4] : m.id[4].toUpperCase()) : x;
    if (m.torre) {
      L[m.torre[1]] = L[m.torre[0]];
      L[m.torre[0]] = '.';
    }
    return L.join('');
  },
  /* IL DISEGNO. o: g il gioco, c le caselle, gira, u l'ultima mossa, mossa: 1 se si sta ancora muovendo (allora si vedono anche i pezzi mangiati),
     presa le caselle toccate, al dove si può andare, ob i pezzi che devono mangiare, sc il re sotto scacco, li le quattro in fila,
     tasti [[casella, attributi]…] quello che si può toccare, chi 0 o 1 il colore di chi muove (il gettone che si affaccia) */
  html(o) {
    const { g, c, gira, u } = o,
      { R, C } = Tavoliere.TIPI[g],
      p = i => Tavoliere.posto(g, i, gira),
      segno = (i, k, dentro = '') => `<i class="tvlc ${k}" style="${p(i)}">${dentro}</i>`,
      presa = o.presa || [],
      r = [];
    if (g !== 'forza4') {
      if (u) [u.p[0], u.p[u.p.length - 1]].forEach(i => r.push(segno(i, 'ult')));
      if (o.sc != null) r.push(segno(o.sc, 'scacco'));
      presa.forEach(i => r.push(segno(i, 'presa')));
      (o.ob || []).forEach(i => presa.length || r.push(segno(i, 'deve')));
    }
    if (o.mossa && u)
      for (const [i, x] of u.via || []) r.push(`<b class="tvlp mangiato" style="${p(i)}">${Tavoliere.img(g, x)}</b>`);
    [...c].forEach((x, i) => {
      if (x !== '.')
        r.push(
          `<b class="tvlp ${o.li?.includes(i) ? 'vince' : o.li ? 'tvlspento' : ''} ${presa[0] === i ? 'su' : ''}" data-i="${i}" style="${p(i)}">${Tavoliere.img(g, x)}</b>`,
        );
    });
    (o.al || []).forEach(i => r.push(segno(i, c[i] === '.' ? 'puoi' : 'puoi mangia')));
    if (g === 'forza4') r.push('<i class="tvlfronte"></i>');
    if (g === 'forza4' && o.li) o.li.forEach(i => r.push(segno(i, 'fila')));
    if (g === 'scacchi')
      for (let k = 0; k < 8; k++) {
        const x = 5.3125 + (k + 0.5) * 11.172;
        r.push(`<span class="tvln" style="left:${x}%;top:97.4%">${'abcdefgh'[gira ? 7 - k : k]}</span>`);
        r.push(`<span class="tvln" style="top:${x}%;left:2.6%">${gira ? k + 1 : 8 - k}</span>`);
      }
    // sopra a tutto quello che si tocca: nella dama e negli scacchi una casella, in forza 4 tutta la colonna, con il gettone che si affaccia
    for (const [i, a] of o.tasti || [])
      r.push(
        g === 'forza4'
          ? `<button class="tvlb" ${a} style="${Tavoliere.posto(g, i % C)}"><b class="tvlombra" style="top:${((Math.floor(i / C) * 100) / R).toFixed(3)}%">${Tavoliere.img(g, o.chi)}</b></button>`
          : `<button class="tvlb" ${a} style="${p(i)}"></button>`,
      );
    return `<div class="tvl tvl-${g} ${o.classe || ''}">${r.join('')}</div>`;
  },
  // il pedone in fondo: che cosa diventa. fa(pezzo) dà gli attributi del tasto
  promozione: (k, fa) =>
    `<div class="tvlprom" role="group" aria-label="Il pedone diventa">${[...'qrbn'].map(x => `<button ${fa(x)} aria-label="${Tavoliere.TIPI.scacchi.nomi[x]}">${Tavoliere.img('scacchi', k ? x : x.toUpperCase())}</button>`).join('')}</div>`,
  /* I MOVIMENTI. Quanto dura una mossa, in millisecondi: più strada, più tempo; un gettone cade come cadrebbe davvero */
  durata(g, u) {
    if (!u) return 0;
    const { C } = Tavoliere.TIPI[g];
    if (g === 'forza4') return Tavoliere.cade(Math.floor(u.p[0] / C) + 1.15) * 1.75;
    if (u.via?.length > 1 || (g === 'dama' && u.via?.length)) return u.via.length * 330;
    const [da, a] = [u.p[0], u.p[u.p.length - 1]];
    return 230 + 32 * Math.max(Math.abs(((da / C) | 0) - ((a / C) | 0)), Math.abs((da % C) - (a % C)));
  },
  cade: righe => Math.sqrt(righe) * 205, // la caduta fino al fondo; poi due rimbalzi
  // fa partire (o riprende da passati ms, se intanto la pagina si è ridisegnata) l'ultima mossa sul tavoliere e
  anima(e, g, u, gira, passati) {
    const tutto = Tavoliere.durata(g, u);
    if (!e || !e.animate || e.di === u.n) return;
    e.di = u.n;
    const { C } = Tavoliere.TIPI[g],
      fine = u.p[u.p.length - 1],
      cerca = i => e.querySelector(`.tvlp[data-i="${i}"]`),
      va = (x, passi, opz) => {
        if (!x) return;
        const a = x.animate(passi, { duration: tutto, fill: 'backwards', ...opz });
        a.currentTime = passati;
        return a;
      },
      sposta = (i, poi = '') => {
        const [r, c] = Tavoliere.vista(g, i, gira),
          [R, K] = Tavoliere.vista(g, fine, gira);
        return `translate(${(c - K) * 100}%,${(r - R) * 100}%) ${poi}`;
      };
    if (g === 'forza4') {
      const h = Math.floor(fine / C) + 1.15,
        t = 1 / 1.75,
        giu = 'cubic-bezier(0.33,0,0.67,0.33)', // cade sempre più svelto
        su = 'cubic-bezier(0.33,0.67,0.67,1)';
      return va(cerca(fine), [
        { transform: `translateY(${-h * 100}%)`, easing: giu },
        { transform: 'none', offset: t, easing: su },
        { transform: `translateY(${-h * 5.5}%)`, offset: t + 0.15, easing: giu },
        { transform: 'none', offset: t + 0.3, easing: su },
        { transform: `translateY(${-h * 1.2}%)`, offset: t + 0.36, easing: giu },
        { transform: 'none' },
      ]);
    }
    const x = cerca(fine),
      salti = u.p.length - 1,
      salta = g === 'dama' && u.via?.length;
    if (x) x.style.zIndex = 5;
    const a = va(
      x,
      salta
        ? u.p.flatMap((i, k) => [
            { transform: sposta(i, 'scale(1)'), offset: k / salti, easing: 'cubic-bezier(0.3,0,0.6,1)' },
            ...(k < salti
              ? [
                  {
                    // a metà del salto il pezzo è più vicino a chi guarda
                    transform: (() => {
                      const [r1, c1] = Tavoliere.vista(g, i, gira),
                        [r2, c2] = Tavoliere.vista(g, u.p[k + 1], gira),
                        [R, K] = Tavoliere.vista(g, fine, gira);
                      return `translate(${((c1 + c2) / 2 - K) * 100}%,${((r1 + r2) / 2 - R) * 100 - 14}%) scale(1.24)`;
                    })(),
                    offset: (k + 0.5) / salti,
                    easing: 'cubic-bezier(0.4,0,0.7,1)',
                  },
                ]
              : []),
          ])
        : [
            { transform: sposta(u.p[0], 'scale(1)') },
            { transform: sposta(u.p[0], 'scale(1.1)'), offset: 0.12, easing: 'cubic-bezier(0.35,0,0.2,1)' },
            { transform: 'translate(0,0) scale(1.08)', offset: 0.85 },
            { transform: 'none' },
          ],
    );
    if (a) a.onfinish = () => (x.style.zIndex = '');
    if (u.torre) {
      const [r1, c1] = Tavoliere.vista(g, u.torre[0], gira),
        [r2, c2] = Tavoliere.vista(g, u.torre[1], gira);
      va(cerca(u.torre[1]), [{ transform: `translate(${(c1 - c2) * 100}%,${(r1 - r2) * 100}%)` }, { transform: 'none' }], {
        easing: 'ease-in-out',
      });
    }
    // chi viene mangiato sparisce quando gli si passa sopra
    [...e.querySelectorAll('.mangiato')].forEach((y, k) => {
      const da = salta ? ((k + 0.5) / salti) * tutto : tutto * 0.6,
        b = va(
          y,
          [
            { transform: 'none', opacity: 1 },
            { transform: 'scale(0.55)', opacity: 0 },
          ],
          {
            duration: 190,
            delay: da,
            fill: 'both',
            easing: 'ease-in',
          },
        );
      if (b) b.onfinish = () => y.remove();
    });
  },
};
