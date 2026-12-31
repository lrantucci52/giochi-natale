// Burraco: il tavolo sulla TV, quello che va sui telefoni e la voce G.burraco. Il motore è in js/giochi/burraco.js.
// Sul panno ogni lato ha la sua striscia: a sinistra chi gioca con le carte in mano coperte, a destra i giochi calati. In mezzo il tallone,
// i pozzetti e il monte aperto.
const BUR_PASSI = 0.36; // quanto si vede di una carta coperta dalla successiva
// quante carte vanno di traverso, come nel codice di gara: così si riconosce il burraco da lontano
const BUR_TRAVERSO = { pulito: 2, sporco: 1, semipulito: 1, super: 3, reale: 3 };
const burLargo = (n, c, tr) => c * (1 + BUR_PASSI * (n - 1)) + (tr ? c / Mazzo.FORMA.f - c : 0);
// la carta più grande con cui tutti i giochi stanno in un riquadro, andando a capo, e dove va ognuno
const burImpagina = (R, G, W, H, grande, nota) => {
  const tr = G.map(g => (Bur.tipo(g, R.gara) ? 1 : 0));
  for (let c = grande; ; c = Math.floor(c - 1)) {
    const alta = c / Mazzo.FORMA.f + nota,
      spazio = Math.max(10, c * 0.32),
      pos = [];
    let x = 0,
      y = 0;
    G.forEach((g, i) => {
      const w = burLargo(g.L.length, c, tr[i]);
      if (x && x + w > W) {
        x = 0;
        y += alta + 4;
      }
      pos.push([x, y, w]);
      x += w + spazio;
    });
    if (c < 26 || (y + alta <= H && pos.every(p => p[0] + p[2] <= W))) return { c, pos, alta: y + alta };
  }
};
// il monte: tutte le carte si leggono, su una o due file
const burFila = (n, W, H, grande) => {
  for (let c = grande; ; c -= 1) {
    const alta = c / Mazzo.FORMA.f,
      per = Math.max(1, Math.floor((W - c) / (c * BUR_PASSI)) + 1),
      file = Math.ceil(n / per) || 1;
    if (c < 24 || file * (alta + 4) <= H + 4) return { c, per, file, alta };
  }
};
const burScena = (R, t) => {
  if (R.voci) {
    const c = t.h * 0.12;
    return {
      c,
      carte: Array.from({ length: 108 }, (_, x) => ({ id: x, x: t.w / 2, y: -c * 2, s: 1, o: 0 })),
      pezzi: [{ id: 'foglio', x: 0, y: 0, h: burFoglio(R, t) }],
    };
  }
  const L = burLati(R),
    { rem, w, h } = t,
    bordo = (h > w ? 1.2 : 1.5) * rem,
    alto = h - 2 * bordo,
    F = Mazzo.FORMA.f,
    mezzo = Math.min(alto * (L.length > 2 ? 0.18 : 0.21), (w * 0.075) / F + 1.7 * rem),
    media = (alto - mezzo - 2 * rem) / L.length,
    colonna = Math.min(13 * rem, w * 0.2),
    // su telefoni e tablet la colonna dei nomi è stretta: i nomi vanno in fila sopra i giochi,
    // o, se manca anche l'altezza, restano a lato senza faccia
    piccolo = colonna < 11 * rem,
    riga = piccolo && (media > 9 * rem || h > w),
    testa = riga ? 2.4 * rem : 0,
    X0 = riga ? bordo : bordo + colonna + rem,
    nota = (piccolo ? 1.35 : 1.9) * rem,
    // in tre su uno schermo piccolo ognuno ha il posto che gli serve, e il resto si divide
    serve = L.map(l =>
      piccolo && L.length > 2 ? testa + Math.max(2 * rem, burImpagina(R, R.giu[l], w - X0 - bordo, 0, 25, nota).alta + 4) : 0,
    ),
    strisce = serve.map(q => q + media - serve.reduce((a, b) => a + b, 0) / L.length),
    c = Math.min((mezzo - 1.6 * rem) * F, w * 0.075),
    ch = c / F,
    carte = [],
    pezzi = [],
    // con due lati il monte sta in mezzo, con tre in fondo
    ordine = L.length > 2 ? L : [L[1], L[0]],
    cimaDi = i => bordo + strisce.slice(0, i).reduce((a, b) => a + b, 0) + (L.length > 2 ? 0 : i * (mezzo + 2 * rem)),
    yM = L.length > 2 ? bordo + 3 * media + 1.6 * rem + mezzo / 2 : bordo + media + rem + mezzo / 2,
    xT = bordo + c * 0.75,
    daMazzo = { x: xT, y: yM, r: 0, s: 1, giu: 1 };
  ordine.forEach((l, i) => {
    const y0 = cimaDi(i),
      chi = burChi(R, l),
      striscia = strisce[i],
      alta = striscia / chi.length;
    chi.forEach((id, j) => {
      const k = seduto(R, id),
        H = R.mani[k],
        tocca = R.p === 'tira' && R.t === k,
        y = y0 + alta * (j + 0.5),
        s = riga ? 0 : Math.min(0.62, (alta - 3.6 * rem) / ch),
        posto = (w - 2 * bordo) / chi.length,
        visto = s > 0.22,
        sc = Math.max(0.3, s),
        passo = Math.min(c * sc * 0.4, (colonna - rem - c * sc) / Math.max(1, H.length - 1)),
        xs = riga ? bordo + j * posto : bordo,
        x = xs + (c * sc) / 2 + 0.3 * rem,
        yc = riga ? y0 + rem : visto ? y - alta / 2 + 1.7 * rem : y;
      pezzi.push({
        id: 's' + k,
        x: xs,
        y: yc,
        k: `sedia bursed ${tocca ? 'tocca' : ''} ${riga ? 'bassa' : piccolo ? 'senzafaccia' : ''}`,
        h: `<span class="chi">${av(id)}<b${piccolo ? ` style="max-width:${((riga ? posto - 6.5 * rem : colonna - 3.2 * rem) / rem).toFixed(1)}rem"` : ''}>${N(id)}</b><em class="cifre">${H.length}</em></span>`,
        z: 60,
      });
      H.forEach((q, m) =>
        carte.push({
          id: q,
          x: x + (visto ? m * passo : 0),
          y: visto ? yc + 1.7 * rem + (ch * sc) / 2 : yc,
          s: sc,
          giu: 1,
          o: visto ? 1 : 0,
          z: 10 + m,
          k: 'sotto',
          da: daMazzo,
          rit: R.nuove ? (m * R.po.length + ((k - R.maz - 1 + R.po.length) % R.po.length)) * BUR_DAI : 0,
        }),
      );
    });
    // i giochi calati, uno accanto all'altro
    const G = R.giu[l],
      y1 = y0 + testa,
      libera = striscia - testa,
      q = burImpagina(R, G, w - X0 - bordo, libera - 0.4 * rem, Math.min(c * (riga ? 1.4 : 1.1), (libera - nota) * F), nota),
      s = q.c / c,
      salta = Math.max(0, (libera - q.alta) / 2);
    G.forEach((g, i) => {
      const [x, y] = q.pos[i],
        tipo = Bur.tipo(g, R.gara),
        tr = BUR_TRAVERSO[tipo] || 0,
        n = g.L.length,
        yc = y1 + salta + y + q.c / F / 2,
        nuovo = ['cala', 'burraco'].includes(R.fatto?.[0]) && R.fatto[2] === g.id;
      g.L.forEach((a, j) => {
        // semipulito: la penultima, gli altri le ultime
        const gira = tipo === 'semipulito' ? j === n - 2 : j >= n - tr;
        carte.push({
          id: a,
          c: a,
          x:
            X0 +
            x +
            j * q.c * BUR_PASSI +
            (gira ? q.c / F / 2 : q.c / 2 + (tipo === 'semipulito' && j === n - 1 ? q.c / F - q.c : 0)),
          y: yc,
          r: gira ? 90 : 0,
          s,
          z: 20 + j,
          k: nuovo ? 'vince' : '',
          v: 0.45,
          da: daMazzo,
        });
      });
      pezzi.push({
        id: `g${l}_${g.id}`,
        x: X0 + x,
        y: yc + q.c / F / 2 + 0.25 * rem,
        k: 'burnota',
        h: tipo ? `<span class="burseg ${tipo}">${Bur.NOMI[tipo]}${n > 7 ? `, ${n}` : ''}</span>` : `<span>${n} di 7</span>`,
        z: 50,
      });
    });
    if (!G.length)
      pezzi.push({
        id: 'v' + l,
        x: X0 + (w - X0 - bordo) / 2,
        y: y1 + libera / 2,
        k: 'burvuoto',
        h: '<span>Ancora nessun gioco</span>',
      });
  });
  // il tallone
  R.mz.forEach((x, i) =>
    carte.push({ id: x, x: xT - i * 0.12, y: yM - 0.6 * rem - i * 0.16, s: 1, giu: 1, z: 3, k: 'nel', da: daMazzo }),
  );
  pezzi.push({
    id: 'n',
    x: xT,
    y: yM + ch / 2 + 0.2 * rem,
    k: 'burnota mezzo',
    h: `<span>${R.mz.length <= BUR_FINE ? 'Finito' : `${R.mz.length - BUR_FINE}${piccolo ? '' : ' da pescare'}`}</span>`,
    z: 4,
  });
  // i pozzetti: uno di traverso sull'altro
  const xP = xT + c * 2.1;
  R.poz.forEach((P, i) => {
    const tr = i === 0 && R.poz.length > 1;
    P.forEach((x, j) =>
      carte.push({
        id: x,
        x: xP - j * 0.2,
        y: yM - 0.6 * rem - j * 0.2,
        r: tr ? 90 : 0,
        s: 0.86,
        giu: 1,
        z: tr ? 5 : 4,
        k: 'nel',
        da: daMazzo,
      }),
    );
  });
  if (R.poz.length)
    pezzi.push({
      id: 'p',
      x: xP,
      y: yM + ch / 2 + 0.2 * rem,
      k: 'burnota mezzo',
      h: `<span>${R.poz.length > 1 ? 'Pozzetti' : 'Un pozzetto'}</span>`,
      z: 6,
    });
  // il monte, tutto aperto
  const xM = R.poz.length ? xP + ch * 0.75 + rem : xT + c + rem,
    f = burFila(R.monte.length, w - xM - bordo, ch, c),
    su = yM - 0.6 * rem - (f.file * (f.alta + 4) - 4) / 2;
  R.monte.forEach((x, i) =>
    carte.push({
      id: x,
      c: x,
      x: xM + (i % f.per) * f.c * BUR_PASSI + f.c / 2,
      y: su + Math.floor(i / f.per) * (f.alta + 4) + f.alta / 2,
      s: f.c / c,
      z: 30 + i,
      k: R.fatto?.[0] === 'scarta' && R.fatto[2] === x ? 'vince' : '',
      v: 0.42,
      da: daMazzo,
      rit: R.nuove ? burDura(R) - 0.4 : 0,
    }),
  );
  pezzi.push({
    id: 'm',
    x: xM,
    y: yM + ch / 2 + 0.2 * rem,
    k: 'burnota',
    h: `<span>${R.monte.length ? `Monte degli scarti, ${R.monte.length > 1 ? R.monte.length + ' carte' : 'una carta'}` : 'Il monte è vuoto'}</span>`,
    z: 4,
  });
  return { c, carte, pezzi, apre: !!R.nuove };
};
/* il foglio dei punti, come nella scopa: una riga alla volta */
const burSegno = v => (v > 0 ? '+' : '') + String(v).replace('-', '−');
const burFoglio = (R, t) => {
  const n = R.lv.length,
    u = Math.min(t.w / (n > 2 ? 104 : 92), t.h / 66),
    da = i => `--rr:${(1.6 + i * BUR_PASSO).toFixed(2)}s`,
    perche = {
      chiude: `Ha chiuso ${N(R.po[R.chiude])}`,
      tallone: 'Tallone finito: nessuno ha chiuso',
      stallo: 'Nessuno pesca più: smazzata finita',
    }[R.perche];
  return `<div class="scofoglio burfoglio ${n > 2 ? 'stretto' : ''}" style="width:${t.w}px;height:${t.h}px;--u:${u.toFixed(2)}px;--n:${n}"><p class="burperche">${perche}</p><div class="scoriga testa"><span></span>${R.lv
    .map(
      l =>
        `<div><span class="facce">${burChi(R, l).map(av).join('')}</span><b>${esc(R.cop ? nomeLato(R, l) : names(burChi(R, l)))}</b></div>`,
    )
    .join('')}</div>${R.voci
    .map(
      (x, i) =>
        `<div class="scoriga" style="${da(i)}"><span>${x.t}</span>${x.v
          .map(
            (v, l) =>
              `<div class="${v ? 'suo' : ''}"><b class="cifre">${v ? burSegno(v) : '0'}</b>${x.s?.[l] ? `<small class="burpiu">${x.s[l]}</small>` : ''}</div>`,
          )
          .join('')}</div>`,
    )
    .join('')}<div class="scoriga totale" style="${da(R.voci.length)}"><span>In tutto</span>${R.pv
    .map((v, i) => {
      const due = !R.cop && burChi(R, R.lv[i]).length > 1;
      return `<div><b class="cifre">${String(v).replace('-', '−')}</b>${due ? `<small class="burpiu">${R.punti[R.lv[i]]} a testa</small>` : ''}</div>`;
    })
    .join('')}</div></div>`;
};
/* a destra: chi tocca, che cosa è appena successo, i punti */
const burDetto = R => {
  const [che, k, x] = R.fatto || [],
    chi = k != null && `<b>${N(R.po[k])}</b>`;
  return {
    pesca: () => `${chi} ha pescato`,
    monte: () => `${chi} ha preso il monte: ${x > 1 ? `${x} carte` : 'una carta'}`,
    cala: () => `${chi} ha calato`,
    burraco: () => `Burraco di ${chi}!`,
    pozzetto: () => `${chi} ha preso il pozzetto`,
    scarta: () => `${chi} ha scartato ${Mazzo.il(x, 'f')}`,
  }[che]?.();
};
const burLatoTv = R => {
  const n = lati(R),
    vince = [R.vince].flat(),
    dice = l => {
      if (R.voci) return '';
      const x = R.li[l],
        b = R.giu[x].filter(g => g.L.length > 6).length;
      return [R.pz[x] == null ? 'Senza pozzetto' : 'Pozzetto preso', b ? (b > 1 ? `${b} burrachi` : 'un burraco') : '']
        .filter(Boolean)
        .join(', ');
    },
    partita = `<div class="tavvinte tre"><small>${
      R.serve > 9
        ? `Vince chi arriva a ${R.serve}`
        : R.serve > 1
          ? `Smazzata ${Math.min(R.nr + 1, R.serve)} di ${R.serve}`
          : 'Una smazzata'
    }</small>${Array.from(
      { length: n },
      (_, l) =>
        `<p><span>${esc(chiLato(R, l))}${tifoView(R, l)}<small>${dice(l)}</small></span>${R.p === 'dopo' ? `<em class="cifre">${burSegno(R.punti[l])}</em>` : ''}<b class="cifre">${String(R.tot[l]).replace('-', '−')}</b></p>`,
    ).join('')}</div>`;
  if (R.s === 'fine')
    return `${big(`${R.cop || vince.length > 1 ? 'Vincono' : 'Vince'} ${vince.length > 1 ? NN(vince.map(l => R.po[l])) : esc(chiLato(R, vince[0]))}!`, 'l')}${partita}${tavFine(R)}`;
  if (R.p === 'conta') return `${big('Contiamo i punti', 'l')}${partita}`;
  if (R.p === 'dopo') {
    const pari = R.serve < 10 ? R.nr + 1 >= R.serve : R.serve <= Math.max(...R.tot);
    return `${big(pari ? 'Pari: un’altra smazzata' : 'Smazzata finita', 'l')}${partita}${btn('burN', 'Prossima smazzata', 'pri')}`;
  }
  const detto = burDetto(R);
  return `${turnoT(R)}${R.ultimo ? mid('Tallone finito: è l’ultimo turno', 'mu') : detto ? `<p class="mid mu l">${detto}</p>` : ''}${burManoTv(R)}${partita}`;
};
// da soli davanti alla TV, senza telefono: si toccano le carte qui e poi si dice che cosa farne
const burManoTv = R => {
  const id = R.po[R.t];
  if (!sullaTv(id)) return '';
  if (manoSegreta(R)) return manoTv(R, 'burT', []);
  const H = Bur.ordina(R.mani[R.t]),
    sel = R.scel || [],
    d = burDati(R),
    G = R.giu[burLato(R)],
    ok = R.pe && sel.length > 0,
    cala = ok && !Bur.cala(G, sel, H, d).no,
    dove = ok ? G.map((g, i) => (Bur.lega(G, i, sel, H, d).no ? null : g)).filter(Boolean) : [];
  return `<div class="tvmano">${
    R.pe
      ? mid(
          !ok
            ? 'Toccate le carte da calare, o quella da scartare'
            : cala || dove.length || sel.length === 1
              ? `${sel.length} ${sel.length > 1 ? 'carte scelte' : 'carta scelta'}`
              : Bur.cala(G, sel, H, d).no,
          'mu',
        )
      : ''
  }${
    R.pe
      ? row(
          cala ? btn('burC', 'Cala', 'pri', sel.join()) : '',
          ...dove.map(g => btn('burA', `Aggiungi a ${Bur.nome(g)}`, '', `${g.id}|${sel.join()}`)),
          sel.length === 1 ? btn('burS', 'Scarta', dove.length ? '' : 'pri', sel.join()) : '',
          R.snap && R.snap.mano.length > H.length ? btn('burU', ico('undo-2') + 'Indietro') : '',
        )
      : row(btn('burP', 'Pesca', 'pri', 't'), R.monte.length ? btn('burP', `Prendi il monte, ${R.monte.length}`, '', 'm') : '')
  }<div class="tvcarte burmano ${H.length > 12 ? 'fitta' : ''}">${H.map(
    c =>
      `<button data-a="burT" data-v="${c}" aria-pressed="${sel.includes(c)}" aria-label="${Mazzo.nome(c, 'f')}">${Mazzo.faccia(c, 'f')}</button>`,
  ).join('')}</div></div>`;
};
/* i telefoni */
const burTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano le carte. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id);
  if (R.s === 'fine') {
    const v = [R.vince].flat(),
      l = k < 0 ? R.tifo[id] : latoT(R, k);
    return attendi(
      v.includes(l)
        ? 'Hai vinto!'
        : `${R.cop || v.length > 1 ? 'Vincono' : 'Vince'} ${v.length > 1 ? names(v.map(x => R.po[x])) : chiLato(R, v[0])}`,
      `${R.tot.map((p, x) => `${chiLato(R, x)} ${p}`).join(', ')}.`,
    );
  }
  if (R.voci) return attendi('Si contano i punti', 'Guarda la TV.');
  const tocca = R.t === k,
    chi = name(R.po[R.t]);
  if (k < 0)
    return pubblicoTel(R, id, {
      m: 'f',
      g: ['burraco', G.burraco.c],
      tav: R.monte.slice(-5).map(c => [c, '']),
      tx: 'Il monte è vuoto',
      aiuto: 'burraco',
      ar: { ga: R.gara },
      t: `Tocca a ${chi}`,
      s: 'Guarda la TV.',
    });
  if (R.cieco[k])
    return attendi('Hai preso il pozzetto', `Lo guardi quando ha scartato ${name(R.po[burCompagno(R, k)])}: è la regola.`);
  const l = burLato(R, k),
    amico = burCompagno(R, k);
  return {
    v: 'burraco',
    k: `bu${R.id}.${R.nr}.${R.mosse}`,
    m: 'f',
    g: ['burraco', G.burraco.c],
    aiuto: 'burraco',
    ar: { ga: R.gara },
    t: tocca ? (R.pe ? 'Cala o scarta' : 'Tocca a te') : `Tocca a ${chi}`,
    lib: tocca ? undefined : 1,
    h: Bur.ordina(R.mani[k]),
    // i giochi del tuo lato, e tutti e due i lati per chi vuole guardarli
    giu: R.giu[l],
    loro: burLati(R)
      .filter(x => x !== l)
      .map(x => [names(burChi(R, x)), R.giu[x]]),
    noi: amico < 0 ? '' : name(R.po[amico]),
    gara: R.gara,
    mon: R.monte,
    tal: Math.max(0, R.mz.length - BUR_FINE),
    pz: R.pz[l] != null,
    ...(tocca
      ? {
          pe: R.pe,
          d: burDati(R),
          pr: R.presi,
          ...(R.pe ? { ca: ['burC', 'burA', 'burS'] } : {}),
          b: R.pe
            ? R.snap && R.snap.mano.length > R.mani[k].length
              ? [['burU', 1, 'Indietro', '']]
              : []
            : [
                ...(R.mz.length > BUR_FINE ? [['burP', 't', 'Pesca', 'pri']] : []),
                ...(R.monte.length ? [['burP', 'm', 'Prendi il monte', '']] : []),
              ],
        }
      : {}),
  };
};
const burQuanti = () => [2, 3, 4].filter(n => n <= Math.max(2, here().length));
G.burraco = {
  n: 'Burraco',
  min: 2,
  prep: 1,
  prepT: () => dopoT('burraco', G.burraco.quanti() > 3),
  telefoni: 1,
  sub: 'Scale, gruppi e pozzetti',
  cerca: 'carte francesi pinella jolly pozzetto matta scala canasta ramino monte tallone',
  ic: 'burraco',
  c: '#2456a6',
  mazzo: 'f',
  parola: 'carte',
  tv: 'Le carte in mano sul telefono, i giochi calati sulla TV.',
  tempi: { s: 'Per un turno con tante carte. Con meno di 11 il tempo è di meno', L: [40, 80, 120], base: 80 },
  base: {
    n: () => {
      const v = veri().filter(p => !p.off).length;
      return v > 3 ? 4 : v === 3 ? 3 : 2;
    },
    m: 1,
    ga: 0,
  },
  how: [
    'Undici carte a testa sul telefono. A turno si pesca una carta, oppure si prende tutto il monte degli scarti; poi si cala quello che si vuole e si scarta una carta.',
    'Si calano almeno tre carte: in fila dello stesso seme, oppure tutte dello stesso numero. Ai giochi del proprio lato si possono aggiungere carte.',
    'Un gioco di sette carte o più è un burraco: 200 punti se è pulito, 100 se è sporco, cioè con una matta. Le matte sono i jolly e i due.',
    'Chi finisce le carte prende il pozzetto, altre undici. Se le finisce senza scartare continua subito, se no le usa dal turno dopo.',
    'Per chiudere servono il pozzetto, almeno un burraco e un’ultima carta da scartare, che non sia una matta: vale 100 punti.',
    'Alla fine si contano le carte calate e si tolgono quelle rimaste in mano. Chi non ha preso il pozzetto perde 100 punti.',
    'In 2 ognuno gioca per sé, in 4 a coppie. In 3 chi prende il primo pozzetto gioca da solo contro gli altri due.',
    'Se il tempo finisce il computer pesca e scarta, senza calare niente. Gioca lui anche al posto di chi è in pausa.',
    'Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince la partita, 1 a chi ha tifato giusto.',
  ],
  quanti: () => Math.max(...burQuanti().filter(n => n <= sceltaT('burraco', 'n')), 2),
  opz: () => {
    const n = G.burraco.quanti(),
      m = sceltaT('burraco', 'm');
    return [
      [
        'Al tavolo',
        { 2: 'Uno contro uno', 3: 'Chi prende il primo pozzetto gioca contro gli altri due', 4: 'A coppie, due contro due' }[n],
        seg(
          'tavS',
          burQuanti().map(x => [`burraco|n|${x}`, `In ${x}`]),
          `burraco|n|${n}`,
        ),
      ],
      [
        'Quanto si gioca',
        m > 9
          ? `Più smazzate: vince chi arriva a ${m} punti`
          : m > 1
            ? 'Due smazzate, poi si sommano i punti'
            : 'Una smazzata, 10 o 15 minuti',
        segT('burraco', 'm', [
          [1, 'Una smazzata'],
          [2, 'Due'],
          [1005, 'A 1005'],
          [2005, 'A 2005'],
        ]),
      ],
      [
        'I burrachi',
        sceltaT('burraco', 'ga')
          ? 'Anche semipulito 150, super 250 e reale 300, come nel codice di gara'
          : 'Pulito 200 punti, sporco 100',
        segT('burraco', 'ga', [
          [0, 'Pulito e sporco'],
          [1, 'Come in gara'],
        ]),
      ],
    ];
  },
  init: R => {
    const n = G.burraco.quanti();
    siSiede(R, n, n > 3);
  },
  via: R => {
    const n = R.po.length;
    Object.assign(R, {
      nr: -1,
      tot: Array(lati(R)).fill(0),
      serve: sceltaT('burraco', 'm'),
      gara: sceltaT('burraco', 'ga'),
      vince: null,
      tifaOk: 1,
    });
    R.primo = R.primo == null ? rnd(n) : (R.primo + 1) % n;
    R.maz = (R.primo + n - 2) % n;
    burMano(R);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, burLatoTv(R))),
  scena: burScena,
  // senza TV: quante carte restano agli altri, per capire chi sta per chiudere
  tavola: (R, id) =>
    R.s !== 'gioco' || R.p === 'conta' || R.p === 'dopo'
      ? null
      : Tavola.tavolo(R, id, i => [R.mani[i].length === 1 ? '\u0002Una carta\u0003' : `${R.mani[i].length} carte`]),
  dopo: R => Panno.monta(R),
  tel: (R, id) => prestito(R, id, i => burTel(R, i)),
  uscito: tavUscito,
  decide: ['tira'],
  senza: R => R.p === 'tira' && burTempo(R),
  end: R => {
    if (R.p === 'conta') return burContati(R);
    if (R.p === 'dopo') return burMano(R);
    return robot(R.po[R.t]) ? burRobot(R) : burForza(R);
  },
};

/* azioni dei pulsanti */
const burCarte = v => String(v).split(',').map(Number);
Object.assign(ACT, {
  burP: v => burPesca(S.R, v),
  burC: v => burGiu(S.R, burCarte(v)),
  burA: v => {
    if (!burTocca(S.R)) return;
    const [g, L] = v.split('|'),
      i = S.R.giu[burLato(S.R)].findIndex(x => x.id === +g);
    if (i >= 0) burGiu(S.R, burCarte(L), i);
  },
  burS: v => burScarta(S.R, burCarte(v)[0]),
  burU: () => burIndietro(S.R),
  burN: () => S.R.s === 'gioco' && S.R.p === 'dopo' && burMano(S.R),
  // solo da soli davanti alla TV
  burT: v => {
    const R = S.R;
    if (burTocca(R)) R.scel = R.scel.includes(+v) ? R.scel.filter(c => c !== +v) : [...R.scel, +v];
  },
});
