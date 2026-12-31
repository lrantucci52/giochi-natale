// Il tavoliere di forza 4, dama e scacchi: lo stesso disegno, le stesse animazioni e lo stesso modo di scegliere una mossa sulla TV e sul telefono.
// Non sa le regole: quelle stanno in js/giochi/*-regole.js, girano solo sulla TV e al telefono arrivano le mosse già pronte.
// Una casella è un numero, dall'alto a sinistra. gira: 1 se si guarda dalla parte del Nero.
// Una mossa fatta (u) è { n: quale, p: [da, dove si posa…], via: [[casella, pezzo mangiato]…], torre: [da, a] }.
const Tavoliere = {
  // righe, colonne, i nomi dei pezzi per chi ascolta la pagina. La tavola è vista un po' dall'alto, quindi le caselle sono più larghe che alte:
  // a quanto è alta rispetto alla larghezza, bx by dove comincia il campo, cw ch quanto è grande una casella, tutto in centesimi.
  // tel: sul telefono si guarda più da sopra, perché le caselle si toccano con il dito. I numeri li stampa il programma che disegna le tavole
  TIPI: {
    forza4: { R: 6, C: 7, a: 0.8079, bx: 7.0025, by: 4.6424, cw: 12.285, ch: 15.0191, nomi: { 0: 'rosso', 1: 'giallo' } },
    dama: {
      R: 8,
      C: 8,
      a: 0.817,
      bx: 5.157,
      by: 4.974,
      cw: 11.2108,
      ch: 10.813,
      tel: { a: 0.9817, by: 5.097, ch: 11.0807 },
      nomi: { b: 'pedina bianca', n: 'pedina nera', B: 'dama bianca', N: 'dama nera' },
    },
    scacchi: {
      R: 8,
      C: 8,
      a: 0.817,
      bx: 5.157,
      by: 4.974,
      cw: 11.2108,
      ch: 10.813,
      tel: { a: 0.9817, by: 5.097, ch: 11.0807 },
      nomi: { k: 're', q: 'donna', r: 'torre', b: 'alfiere', n: 'cavallo', p: 'pedone' },
    },
  },
  telefono: false,
  tipo: g =>
    Tavoliere.telefono && Tavoliere.TIPI[g].tel ? { ...Tavoliere.TIPI[g], ...Tavoliere.TIPI[g].tel } : Tavoliere.TIPI[g],
  figura(g, x) {
    if (g === 'forza4') return `tavoliere/gettone${x}.webp`;
    if (g === 'dama') return `tavoliere/${x.toLowerCase()}${'BN'.includes(x) ? 'D' : 'P'}-dama.webp`;
    return `tavoliere/${x < 'a' ? 'b' : 'n'}${x.toUpperCase()}.webp`;
  },
  // l'ombra resta sulla tavola quando il pezzo si alza: ce n'è una per ogni sagoma
  ombra: (g, x) => (g === 'dama' ? ('BN'.includes(x) ? 'D' : 'P-dama') : { k: 'K', q: 'K', p: 'P' }[x.toLowerCase()] || 'R'),
  img: (g, x) => `<img src="${Tavoliere.figura(g, x)}" alt="" draggable="false">`,
  // un pezzo fuori dalla tavola: accanto ai nomi, tra i mangiati, nella promozione. È grande quanto la scritta
  icona: (g, x) => `<span class="tvli tvli-${g}">${Tavoliere.img(g, x)}</span>`,
  // si caricano prima che servano: la prima mossa non deve aspettare le figure
  pronte: {},
  prepara(g) {
    if (Tavoliere.pronte[g]) return;
    const L = { forza4: '01', dama: 'bnBN', scacchi: 'KQRBNPkqrbnp' }[g];
    Tavoliere.pronte[g] = [
      ...new Set(
        [...L].flatMap(x => [
          Tavoliere.figura(g, x),
          ...(g === 'forza4' ? [] : [`tavoliere/ombra-${Tavoliere.ombra(g, x)}.webp`]),
        ]),
      ),
    ].map(u => Object.assign(new Image(), { src: u }));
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
    const { bx, by, cw, ch } = Tavoliere.tipo(g),
      [r, c] = Tavoliere.vista(g, i, gira);
    return `left:${(bx + c * cw).toFixed(3)}%;top:${(by + r * ch).toFixed(3)}%`;
  },
  // quale casella c'è in un punto dello schermo, o -1
  sotto(g, e, X, Y, gira) {
    const { R, C, bx, by, cw, ch } = Tavoliere.tipo(g),
      q = e.getBoundingClientRect(),
      c = Math.floor((((X - q.left) / q.width) * 100 - bx) / cw),
      r = Math.floor((((Y - q.top) / q.height) * 100 - by) / ch);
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
     matto la casella del re caduto, tasti [[casella, attributi]…] quello che si può toccare, chi 0 o 1 il colore di chi muove (il gettone che si affaccia) */
  html(o) {
    const { g, c, gira, u } = o,
      { R, C, a: alta, bx, by, cw, ch } = Tavoliere.tipo(g),
      p = i => Tavoliere.posto(g, i, gira),
      segno = (i, k, dentro = '') => `<i class="tvlc ${k}" style="${p(i)}">${dentro}</i>`,
      presa = o.presa || [],
      terra = [], // le ombre, tutte insieme sotto ai pezzi e ai segni: non escono dalla tavola
      // un pezzo: chi sta più vicino a chi guarda copre chi sta dietro
      pezzo = (i, x, k, dentro = '') => {
        if (g !== 'forza4')
          terra.push(
            `<i class="tvlo ${k}" ${k === 'mangiato' ? '' : `data-o="${i}"`} style="${p(i)}"><img src="tavoliere/ombra-${Tavoliere.ombra(g, x)}.webp" alt=""></i>`,
          );
        return `<b class="tvlp ${k}" ${dentro} style="${p(i)};z-index:${2 + Tavoliere.vista(g, i, gira)[0]}">${Tavoliere.img(g, x)}</b>`;
      },
      r = [];
    if (g !== 'forza4') {
      if (u) [u.p[0], u.p[u.p.length - 1]].forEach(i => r.push(segno(i, 'ult')));
      if (o.sc != null) r.push(segno(o.sc, 'scacco'));
      presa.forEach(i => r.push(segno(i, 'presa')));
      (o.ob || []).forEach(i => presa.length || r.push(segno(i, 'deve')));
    }
    if (o.mossa && u) for (const [i, x] of u.via || []) r.push(pezzo(i, x, 'mangiato'));
    [...c].forEach((x, i) => {
      if (x !== '.')
        r.push(
          pezzo(
            i,
            x,
            (o.li?.includes(i) ? 'vince' : o.li ? 'tvlspento' : '') +
              (presa[0] === i ? 'su' : '') +
              (o.matto === i ? 'cade' : ''),
            `data-i="${i}"`,
          ),
        );
    });
    (o.al || []).forEach(i => r.push(segno(i, c[i] === '.' ? 'puoi' : 'puoi mangia')));
    if (g === 'forza4') r.push('<i class="tvlfronte"></i>');
    if (g === 'forza4' && o.li) o.li.forEach(i => r.push(segno(i, 'fila')));
    if (g === 'scacchi')
      for (let k = 0; k < 8; k++) {
        r.push(
          `<span class="tvln" style="left:${bx + (k + 0.5) * cw}%;top:${by + 8 * ch + by * 0.44}%">${'abcdefgh'[gira ? 7 - k : k]}</span>`,
        );
        r.push(`<span class="tvln" style="top:${by + (k + 0.5) * ch}%;left:${bx * 0.42}%">${gira ? k + 1 : 8 - k}</span>`);
      }
    // sopra a tutto quello che si tocca: nella dama e negli scacchi una casella, in forza 4 tutta la colonna, con il gettone che si affaccia
    for (const [i, a] of o.tasti || [])
      r.push(
        g === 'forza4'
          ? `<button class="tvlb" ${a} style="${Tavoliere.posto(g, i % C)}"><b class="tvlombra" style="top:${((Math.floor(i / C) * 100) / R).toFixed(3)}%">${Tavoliere.img(g, o.chi)}</b></button>`
          : // un pezzo alto si tocca anche sulla testa, che copre la casella dietro
            `<button class="tvlb" ${a} style="${p(i)};z-index:${20 + Tavoliere.vista(g, i, gira)[0]}">${g === 'scacchi' && !(o.al || []).includes(i) && c[i] !== '.' ? `<i class="${'pP'.includes(c[i]) ? 'basso' : ''}"></i>` : ''}</button>`,
      );
    return `<div class="tvl tvl-${g} ${Tavoliere.telefono ? 'tvl-tel' : ''} ${o.classe || ''}" style="--a:${alta};--cw:${cw}%;--ch:${ch}%">${terra.length ? `<div class="tvlterra">${terra.join('')}</div>` : ''}${r.join('')}</div>`;
  },
  // il pedone in fondo: che cosa diventa. fa(pezzo) dà gli attributi del tasto
  promozione: (k, fa) =>
    `<div class="tvlprom" role="group" aria-label="Il pedone diventa">${[...'qrbn'].map(x => `<button ${fa(x)} aria-label="${Tavoliere.TIPI.scacchi.nomi[x]}">${Tavoliere.icona('scacchi', k ? x : x.toUpperCase())}</button>`).join('')}</div>`,
  /* I MOVIMENTI. Quanto dura una mossa, in millisecondi: più strada, più tempo; un gettone cade come cadrebbe davvero */
  durata(g, u) {
    if (!u) return 0;
    const { C } = Tavoliere.TIPI[g];
    if (g === 'forza4') return Tavoliere.cade(Math.floor(u.p[0] / C) + 1.15) * 1.75;
    if (g === 'dama' && u.via?.length) return u.via.length * 400;
    const [da, a] = [u.p[0], u.p[u.p.length - 1]];
    return 400 + 42 * Math.max(Math.abs(((da / C) | 0) - ((a / C) | 0)), Math.abs((da % C) - (a % C)));
  },
  cade: righe => Math.sqrt(righe) * 205, // la caduta fino al fondo; poi due rimbalzi
  /* fa partire (o riprende da passati ms, se intanto la pagina si è ridisegnata) l'ultima mossa sul tavoliere e.
     Il pezzo e la sua ombra vanno insieme sulla tavola; l'immagine dentro al pezzo si alza e si posa, l'ombra resta giù e si allarga */
  anima(e, g, u, gira, passati) {
    const tutto = Tavoliere.durata(g, u);
    if (!e || !e.animate || e.di === u.n) return;
    e.di = u.n;
    const { C } = Tavoliere.TIPI[g],
      fine = u.p[u.p.length - 1],
      cerca = i => e.querySelector(`.tvlp[data-i="${i}"]`),
      ombraDi = i => e.querySelector(`.tvlo[data-o="${i}"]`),
      va = (x, passi, opz) => {
        if (!x) return;
        const a = x.animate(passi, { duration: tutto, fill: 'backwards', ...opz });
        a.currentTime = passati;
        return a;
      },
      lontano = (i, da) => {
        const [r, c] = Tavoliere.vista(g, i, gira),
          [R, K] = Tavoliere.vista(g, da, gira);
        return `translate(${(c - K) * 100}%,${(r - R) * 100}%)`;
      };
    if (g === 'forza4') {
      const h = Math.floor(fine / C) + 1.15,
        t = 1 / 1.75,
        giu = 'cubic-bezier(0.33,0,0.67,0.33)', // cade sempre più svelto
        su = 'cubic-bezier(0.33,0.67,0.67,1)';
      // quando tocca il fondo, tutto il pannello sente il colpo
      va(
        e,
        [
          { transform: 'none' },
          { transform: `translateY(${0.12 + h * 0.05}%)` },
          { transform: 'none' },
          { transform: 'translateY(0.08%)' },
          { transform: 'none' },
        ],
        { duration: 260, delay: tutto * t, fill: 'none' },
      );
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
      dentro = x?.firstElementChild,
      salti = u.p.length - 1,
      salta = g === 'dama' && u.via?.length,
      cavallo = g === 'scacchi' && u.p.length === 2 && /N\./i.test(dentro?.getAttribute('src') || ''),
      z = x?.style.zIndex;
    if (x) x.style.zIndex = 12;
    if (salta) {
      // un salto dopo l'altro: ogni volta il pezzo si stacca, passa sopra e batte sulla tavola
      const strada = u.p.map((i, k) => ({ transform: lontano(i, fine), offset: k / salti, easing: 'cubic-bezier(0.4,0,0.6,1)' })),
        arco = u.p.flatMap((_, k) => [
          { transform: 'none', offset: k / salti, easing: 'cubic-bezier(0.2,0.7,0.5,1)' },
          ...(k < salti
            ? [{ transform: 'translateY(-34%) scale(1.09)', offset: (k + 0.5) / salti, easing: 'cubic-bezier(0.5,0,0.8,0.4)' }]
            : []),
        ]);
      va(x, strada);
      va(ombraDi(fine), strada);
      va(dentro, arco);
    } else {
      // si alza, scivola e si posa; il cavallo passa sopra agli altri
      const strada = [
          { transform: lontano(u.p[0], fine) },
          { transform: lontano(u.p[0], fine), offset: 0.1, easing: 'cubic-bezier(0.45,0,0.2,1)' },
          { transform: 'none', offset: 0.84 },
          { transform: 'none' },
        ],
        alto = cavallo ? '-38%' : g === 'dama' ? '-9%' : '-13%';
      va(x, strada);
      va(ombraDi(fine), strada);
      va(dentro, [
        { transform: 'none', easing: 'cubic-bezier(0.2,0.7,0.4,1)' },
        { transform: `translateY(${cavallo ? '-24%' : alto}) scale(1.05)`, offset: 0.24, easing: 'ease-in-out' },
        { transform: `translateY(${alto}) scale(1.07)`, offset: cavallo ? 0.5 : 0.72, easing: 'cubic-bezier(0.6,0,0.9,0.5)' },
        { transform: 'none', offset: 0.93 },
        { transform: 'none' },
      ]);
    }
    if (x) setTimeout(() => (x.style.zIndex = z), Math.max(0, tutto - passati));
    // l'arrocco: la torre passa dopo il re
    if (u.torre) {
      const p = [{ transform: lontano(u.torre[0], u.torre[1]) }, { transform: 'none' }],
        o = { easing: 'cubic-bezier(0.45,0,0.2,1)', duration: tutto * 0.7, delay: tutto * 0.3 };
      va(cerca(u.torre[1]), p, o);
      va(ombraDi(u.torre[1]), p, o);
      va(
        cerca(u.torre[1])?.firstElementChild,
        [{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.05)' }, { transform: 'none' }],
        o,
      );
    }
    // la pedina arrivata in fondo: le cade sopra la seconda, ed è dama
    if (u.dama && dentro) {
      const vero = dentro.getAttribute('src'),
        uno = Tavoliere.figura('dama', vero.includes('/b') ? 'b' : 'n'),
        due = Object.assign(new Image(), { src: uno, alt: '' });
      dentro.src = uno;
      due.className = 'tvldue';
      x.append(due);
      const a = va(
        due,
        [
          { transform: 'translateY(-130%)', opacity: 0, easing: 'cubic-bezier(0.5,0,0.9,0.5)' },
          { transform: 'translateY(-60%)', opacity: 1, offset: 0.5, easing: 'cubic-bezier(0.5,0.3,0.9,0.7)' },
          { transform: 'none' },
        ],
        { duration: 300, delay: tutto },
      );
      a.onfinish = () => {
        dentro.src = vero;
        due.remove();
      };
    }
    // chi viene mangiato: negli scacchi cade quando l'altro gli arriva addosso, nella dama salta via
    e.querySelectorAll('.tvlp.mangiato').forEach((y, k) => {
      const o = { duration: salta ? 260 : 300, delay: salta ? ((k + 0.55) / salti) * tutto : tutto * 0.62, fill: 'both' },
        b = va(
          y.firstElementChild,
          salta
            ? [
                { transform: 'none', opacity: 1, easing: 'ease-out' },
                { transform: 'translateY(-26%) scale(0.9)', opacity: 0 },
              ]
            : [
                { transform: 'none', opacity: 1, easing: 'ease-in' },
                { transform: 'rotate(52deg)', opacity: 1, offset: 0.6 },
                { transform: 'rotate(80deg)', opacity: 0 },
              ],
          o,
        ),
        ombra = e.querySelectorAll('.tvlo.mangiato')[k];
      va(ombra, [{ opacity: 1 }, { opacity: 0 }], o);
      if (b)
        b.onfinish = () => {
          y.remove();
          ombra?.remove();
        };
    });
  },
};
