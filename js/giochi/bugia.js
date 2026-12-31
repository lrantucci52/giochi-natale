// Gioco: Bugiardo con le carte. A ogni mano si gioca a re, a donne o ad assi: ognuno mette da una a tre carte coperte e dice che sono quelle.
// Chi viene dopo ci crede e gioca, o dice «Bugiardo!». Chi ha torto rischia: il tamburo, o una vita (js/giochi/bugia-tavolo.js).
// Le carte sono in js/comune/bugiardo.js. R.ty la carta della mano (0 assi, 1 donne, 2 re), R.mani, R.mu il mucchio [{ k chi, c carte }],
// R.last l'ultima giocata, R.sv { da chi è accusato, chi accusa, c le carte, e 'bugia' | 'vero' | 20 Diavolo | 21 Boss | 22 Caos }.
// R.p il momento: 'tira' tocca a R.t, 'svela' si girano le carte, 'esito' si vede chi aveva ragione, poi 'pena', 'gira' e 'colpo'.
// R.re.va la variante: 0 classica, 1 con il Diavolo, 2 Caos (tre carte a testa, una alla volta, e si spara agli altri). In due si gioca sempre la classica.
const bugVa = R => (bugVivi(R).length > 2 ? R.re.va : 0);
// se nessun avversario ha più carte non si può che dubitare
const bugObbligo = (R, k = R.t) => !!R.last && !bugVivi(R).some(j => bugContro(R, j, k) && R.mani[j].length);
const bugQuante = R => (R.va === 2 ? 1 : 3);
const bugMazzo = (va, n) => {
  const mazzi = Math.ceil(n / 4);
  return Array.from({ length: mazzi }, (_, d) =>
    (va === 2 ? [6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 21, 22] : Array.from({ length: 20 }, (_, i) => i)).map(c => c + d * 24),
  ).flat();
};
const bugMano = (R, k) => {
  R.nr++;
  R.va = bugVa(R);
  R.ty = R.va === 2 ? 1 + rnd(2) : rnd(3);
  let mz = bugMazzo(R.va, bugVivi(R).length);
  // il Diavolo prende il posto di una delle carte buone: ce n'è uno solo
  if (R.va === 1) mz = mz.map(c => (c === R.ty * 6 + 5 ? Bugia.DIAVOLO : c));
  mz = mix(mz);
  Object.assign(R, {
    mani: R.po.map((_, j) => (bugVivo(R, j) ? mz.splice(-(R.va === 2 ? 3 : 5)) : [])),
    mu: [],
    last: null,
    sv: null,
    sce: [],
    p: 'tira',
    t: k,
    mosse: 0,
    ev: '',
  });
  if (R.nr) R.tifaOk = 0;
  mischia(12, 0.06);
  toccaT(R, 4);
  if (R.end && !calm) R.end += 1800;
};
const bugLecite = (R, L, k = R.t) =>
  R.p === 'tira' &&
  !bugObbligo(R, k) &&
  L.length > 0 &&
  L.length <= bugQuante(R) &&
  new Set(L).size === L.length &&
  L.every(c => R.mani[k].includes(c)) &&
  // il Diavolo si gioca da solo
  (L.length === 1 || !L.some(c => c % 24 === Bugia.DIAVOLO));
const bugGioca = (R, L) => {
  const k = R.t;
  if (R.g !== 'bugia' || R.s !== 'gioco' || !bugLecite(R, L)) return;
  R.mani[k] = R.mani[k].filter(c => !L.includes(c));
  R.last = { k, c: L };
  R.mu.push(R.last);
  R.ult[latoT(R, k)] = k;
  R.sce = [];
  R.ev = '';
  R.mosse++;
  L.forEach((_, i) => fruscio(0.1 + i * 0.09, 0.6, 0.06, 1900));
  beep(130, 0.07, 'sine', 0.22, 0.15);
  R.t = bugDopo(R, k, j => R.mani[j].length);
  toccaT(R, 1.6 + Math.random() * 1.6);
};
const bugPuoDubitare = (R, k) => R.p === 'tira' && !!R.last && k === R.t && bugVivo(R, k) && bugContro(R, k, R.last.k);
const bugDubita = (R, k) => {
  if (R.g !== 'bugia' || R.s !== 'gioco' || !bugPuoDubitare(R, k)) return;
  const { k: da, c } = R.last,
    s = c.map(x => x % 24).find(x => x > 19);
  R.sv = { da, chi: k, c, e: s || (c.every(x => Bugia.vera(x, R.ty)) ? 'vero' : 'bugia') };
  R.t = k;
  R.p = 'svela';
  R.mosse++;
  R.tifaOk = 0;
  beep(420, 0.1, 'square', 0.2);
  beep(300, 0.22, 'square', 0.2, 0.1);
  clock(calm ? 0.4 : 1.5 + c.length * 0.45);
};
const bugEsito = R => {
  const { e } = R.sv;
  R.p = 'esito';
  R.mosse++;
  clock(calm ? 1.6 : 2.8);
  if (e === 'bugia') good();
  else buzz();
};
const bugChiRischia = R => {
  const { da, chi, e } = R.sv,
    vivi = bugVivi(R);
  if (e === 'bugia') return R.va === 2 ? [[chi, null]] : [[da, da]];
  if (e === 'vero') return [[chi, chi]];
  if (e === Bugia.BOSS) return [[da, null]];
  if (e === Bugia.CAOS) return vivi.map(k => [k, null]);
  // il Diavolo: chi ha dubitato, e ogni altro avversario che ha ancora carte
  return [chi, ...vivi.filter(k => k !== chi && bugContro(R, k, da) && R.mani[k].length)].map(k => [k, k]);
};
// ricomincia chi è stato beccato; se diceva la verità, chi viene dopo di lui
const bugRiparte = R => (R.sv.e === 'bugia' && bugVivo(R, R.sv.da) ? R.sv.da : (bugDopo(R, R.sv.da) ?? R.sv.da));
/* il computer: conta le carte buone che vede e quante ne hanno già dette gli altri */
const bugSospetto = (R, k) => {
  const { c, k: da } = R.last,
    n = c.length,
    mie = [...R.mani[k], ...R.mu.filter(x => x.k === k).flatMap(x => x.c)],
    buona = x => Bugia.vera(x, R.ty) || x % 24 > 19,
    tutte = bugMazzo(R.va, bugVivi(R).length).filter(x => buona(x)).length,
    altre = tutte - mie.filter(buona).length,
    dette = R.mu.filter(x => x.k !== k).reduce((a, x) => a + x.c.length, 0),
    fuori = bugMazzo(R.va, bugVivi(R).length).length - mie.length;
  if (n > altre) return 1;
  let p = 1;
  for (let i = 0; i < n; i++) p *= (altre - i) / Math.max(1, fuori - i);
  // chi gioca di solito dice la verità quando può
  p = p ** 0.45;
  return Math.min(0.97, 1 - p + Math.max(0, dette - altre) * 0.12 + (R.mani[da].length ? 0 : 0.12));
};
const bugScegli = (R, k) => {
  const H = mix(R.mani[k]),
    D = H.filter(c => c % 24 === Bugia.DIAVOLO),
    V = H.filter(c => Bugia.vera(c, R.ty) || c % 24 > Bugia.DIAVOLO),
    F = H.filter(c => !V.includes(c) && !D.includes(c)),
    max = bugQuante(R);
  if (D.length && (Math.random() < 0.35 || H.length === 1)) return D;
  if (V.length && (!F.length || Math.random() < 0.6)) return V.slice(0, 1 + rnd(Math.min(max, V.length)));
  const L = F.length ? F : V;
  return L.slice(0, Math.min(max, L.length, Math.random() < 0.7 ? 1 : 2));
};
const bugPensa = R => {
  const k = R.t;
  if (bugObbligo(R)) return bugDubita(R, k);
  if (R.last && Math.random() < (bugSospetto(R, k) - 0.42) * 1.25) return bugDubita(R, k);
  bugGioca(R, bugScegli(R, k));
};
/* il tavolo */
const bugScena = (R, t) => {
  const n = R.po.length,
    stretto = t.w < 420 && t.w < t.h && n < 5,
    ch = Math.min(t.h * (n > 6 ? 0.2 : 0.23), t.w * (t.w < 420 && !stretto ? 0.125 : 0.17)),
    c = ch * Mazzo.FORMA.b,
    alto = t.w < t.h * 1.25, // un tablet o un telefono in verticale: la scritta sta sopra le carte invece che accanto
    sm = n > 6 ? 0.56 : 0.66,
    cx = t.w / 2,
    cy = t.h / 2,
    apre = R.mosse === 0,
    pena = ['pena', 'gira', 'colpo'].includes(R.p),
    svela = R.p === 'svela' || R.p === 'esito',
    carte = [],
    pezzi = [],
    px = alto ? cx : cx + c * 0.95,
    py = alto ? cy + ch * 0.35 : cy,
    folla = pena && R.pen.length > 2,
    vivi = bugVivi(R),
    giro = [...vivi.filter(j => j >= R.t), ...vivi.filter(j => j < R.t)];
  R.po.forEach((_, i) => {
    const H = R.mani[i],
      q = sedia(t, n, i, {
        alta: ch * sm,
        larga: c * sm,
        carte: Math.max(1, H.length),
        orario: 1,
        stretta: 0.42,
        piedi: piediT(t, n),
      }),
      tocca = R.p === 'tira' ? R.t === i : pena ? R.pen.some(x => x.k === i && !x.ok) : svela ? R.sv.da === i : false;
    pezzi.push({ ...bugNome(R, i, q, tocca && R.s !== 'fine', t.w < 420 && n > 5), o: folla && t.w < 420 ? 0 : 1 });
    if (R.s === 'fine') return;
    H.forEach((x, j) =>
      carte.push({
        id: x,
        ...q.mano(j),
        s: sm,
        ...((stretto && q.lat) || folla ? { x: q.px, y: q.py, o: 0 } : {}),
        giu: 1,
        z: 10 + j,
        da: { x: cx, y: cy, r: 0, s: 1, giu: 1 },
        rit: apre ? 0.2 + (j * giro.length + giro.indexOf(i)) * Math.min(0.06, 2 / (giro.length * 5)) : 0,
      }),
    );
  });
  if (R.s === 'fine') return { c, carte, pezzi: [...pezzi, bugVincePezzo(R, t, cx, cy)], apre: false };
  // la scritta accesa: a che carta si gioca
  pezzi.push({
    id: 'neon',
    x: alto ? cx : cx - c * 1.35,
    y: alto ? cy - ch * 0.95 : cy,
    o: pena || svela ? 0 : 1,
    k: `bugneon ${apre ? 'accende' : ''}`,
    h: `<span><small>Si gioca a</small><b>${Bugia.TIPI[R.ty][1]}</b></span>`,
    z: 5,
  });
  const L = R.last?.c || [],
    su = R.mu.slice(-9);
  su.forEach(({ k, c: M }, g) =>
    M.forEach((x, i) => {
      // il posto nel mucchio dipende da quando è stata messa, non da che carta è
      const q = (R.mu.length - su.length + g) * 3 + i;
      const ultima = M === L || (R.last?.k === k && L.includes(x));
      if (svela && ultima) {
        const s = Math.min(1.35, (t.w * 0.32) / (c * L.length));
        return carte.push({
          id: x,
          c: x,
          x: cx + (i - (L.length - 1) / 2) * c * s * 1.1,
          y: cy - ch * 0.22,
          r: 0,
          s,
          z: 40 + i,
          giu: R.p === 'svela' ? 1 : 0,
          k: R.p === 'esito' ? (Bugia.vera(x, R.ty) ? 'buggiusta' : x % 24 > 19 ? 'bugspeciale' : 'bugfalsa') : 'bugsu',
          rit: R.p === 'esito' ? i * 0.12 : 0,
        });
      }
      carte.push({
        id: x,
        x: px + (ultima ? (i - (L.length - 1) / 2) * c * 0.42 : (((q * 7) % 11) - 5) * 0.03 * c),
        y: py + (ultima ? 0 : (((q * 5) % 9) - 4) * 0.02 * ch),
        r: ultima ? (i - (L.length - 1) / 2) * 9 : ((q * 37) % 90) - 45,
        s: ultima ? 0.92 : 0.8,
        o: pena || svela ? 0 : ultima ? 1 : 0.75,
        z: ultima ? 30 + i : 12,
        giu: 1,
        v: 0.42,
        rit: ultima ? i * 0.07 : 0,
      });
    }),
  );
  if (R.last && !pena)
    pezzi.push({
      id: 'dice',
      x: svela ? cx : px,
      y: svela ? cy + ch * 0.76 : py + ch * 0.74,
      k: `bugdice ${R.p === 'esito' ? (R.sv.e === 'bugia' ? 'no' : 'si') : ''}`,
      h: `<span>${R.p === 'esito' ? `<b>${{ bugia: 'Era una bugia', vero: 'Era la verità', 20: 'Il Diavolo!', 21: 'Il Boss!', 22: 'Il Caos!' }[R.sv.e]}</b>` : `<small>${N(R.po[R.last.k])}:</small><b>${Bugia.quante(L.length, R.ty)}</b>`}</span>`,
      z: 50,
    });
  if (pena) pezzi.push(bugPenaPezzo(R, t, cx, cy));
  return { c, carte, pezzi, apre };
};
// le carte di chi gioca da solo davanti alla TV: si toccano una alla volta, poi si mettono
const bugManoTv = R => {
  if (!sullaTv(R.po[R.t])) return '';
  if (manoSegreta(R)) return manoTv(R, 'bugS', []);
  const L = R.sce.filter(c => R.mani[R.t].includes(c)),
    obb = bugObbligo(R);
  return `<div class="tvmano">${
    obb
      ? ''
      : `<div class="tvcarte bugscelte">${bugOrdina(R, R.mani[R.t])
          .map(
            c =>
              `<button data-a="bugS" data-v="${c}" aria-pressed="${L.includes(c)}" aria-label="${Mazzo.nome(c, 'b')}">${Mazzo.faccia(c, 'b')}</button>`,
          )
          .join('')}</div>`
  }${row(
    obb
      ? ''
      : L.length
        ? btn('bugV', `Metti ${Bugia.quante(L.length, R.ty)}`, 'pri')
        : mid(`Tocca ${bugQuante(R) > 1 ? 'da una a tre carte' : 'una carta'}`, 'mu'),
    bugPuoDubitare(R, R.t) ? btn('bugD', 'Bugiardo!', obb ? 'pri' : '', R.t) : '',
  )}</div>`;
};
// in mano: prima le carte buone per questa mano, poi le altre
const bugOrdina = (R, H) => [...H].sort((a, b) => Bugia.vera(b, R.ty) - Bugia.vera(a, R.ty) || a - b);
const bugLatoV = R => {
  if (R.s === 'fine') return bugFineLato(R);
  if (['pena', 'gira', 'colpo'].includes(R.p)) return bugPenaLato(R);
  if (R.p === 'svela')
    return `${big(`${N(R.po[R.sv.chi])} non ci crede`, 'l')}${mid(`${N(R.po[R.sv.da])} ha detto ${Bugia.quante(R.sv.c.length, R.ty)}`, 'mu')}`;
  if (R.p === 'esito') {
    const { da, chi, e } = R.sv,
      a = N(R.po[da]),
      b = N(R.po[chi]);
    return `${big({ bugia: `${a} mentiva`, vero: `${a} diceva la verità`, 20: `${a} aveva messo il Diavolo`, 21: `${a} aveva messo il Boss`, 22: `${a} aveva messo il Caos` }[e], 'l')}${mid(
      e === 'bugia'
        ? R.va === 2
          ? `${b} sceglie a chi sparare`
          : `Rischia ${a}`
        : e === 'vero'
          ? `Rischia ${b}`
          : e === 21
            ? `${a} sceglie a chi sparare`
            : e === 22
              ? 'Tutti sparano a qualcuno'
              : `Rischia ${b}, e con ${R.lt ? 'gli avversari' : 'tutti gli altri'} che hanno ancora carte`,
      'mu',
    )}`;
  }
  const obb = bugObbligo(R);
  return `${turnoT(R)}${
    R.last
      ? R.mani[R.last.k].length
        ? ''
        : `<p class="mid evento">${N(R.po[R.last.k])} ha finito le carte</p>`
      : `<p class="mid evento">${R.va === 1 ? 'Nel mazzo c’è un Diavolo' : R.va === 2 ? 'Una carta alla volta' : 'Comincia la mano'}</p>`
  }${obb ? mid('Gli altri non hanno più carte: deve dubitare', 'mu') : ''}${bugManoTv(R)}`;
};
/* il telefono (js/telefono/bugia.js) */
const bugTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano le carte. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id);
  if (R.s === 'fine') {
    const l = k < 0 ? R.tifo[id] : latoT(R, k);
    return attendi(
      R.vince == null ? 'Tutti fuori' : l === R.vince ? 'Hai vinto!' : `Vince ${chiLato(R, R.vince)}`,
      'Bella partita.',
    );
  }
  const chi = R.p === 'tira' ? `Tocca a ${name(R.po[R.t])}` : 'Guarda la TV',
    detto = R.last ? `${name(R.po[R.last.k])}: ${Bugia.quante(R.last.c.length, R.ty)}` : 'Comincia la mano',
    comune = {
      m: 'b',
      g: [G.bugia.ic, G.bugia.c, 'bugia'],
      tav: [],
      tx: detto,
      ty: R.ty,
      aiuto: 'bugia',
      ar: { va: R.va, te: R.re.pe === 't' ? 1 : 0 },
    };
  if (k < 0) return pubblicoTel(R, id, { ...comune, t: chi, s: `Si gioca a ${Bugia.TIPI[R.ty][1]}.` });
  const pena = bugPenaTel(R, k);
  if (pena) return pena;
  if (!bugVivo(R, k)) return attendi('Sei fuori', `${chi}. Guarda la TV.`);
  const H = bugOrdina(R, R.mani[k]),
    mio = R.p === 'tira' && R.t === k,
    puo = bugPuoDubitare(R, k),
    obb = mio && bugObbligo(R),
    f = {
      ...comune,
      v: 'bugia',
      h: H,
      pr: H.filter(c => Bugia.vera(c, R.ty)),
      vt: R.re.pe === 't' ? [R.tam[k].n] : [R.vite[k], R.re.pe],
      b: puo ? [['bugD', k, 'Bugiardo!', obb ? 'pri' : '']] : [],
    };
  if (!mio)
    return {
      ...f,
      k: `bn${R.id}.${R.nr}.${R.mosse}`,
      t:
        R.p === 'tira'
          ? chi
          : R.sv.da === k
            ? `${name(R.po[R.sv.chi])} non ti crede`
            : R.sv.chi === k
              ? 'Non ci credi'
              : `${name(R.po[R.sv.chi])} non ci crede`,
      s: R.p === 'tira' ? (H.length ? '' : 'Hai finito le carte: questa mano sei al sicuro.') : 'Guarda la TV.',
      lib: 1,
    };
  return {
    ...f,
    k: `bm${R.id}.${R.nr}.${R.mosse}`,
    t: 'Tocca a te',
    s: obb ? 'Gli altri non hanno più carte: devi dubitare.' : R.last ? 'Ci credi? Allora gioca.' : 'Cominci tu.',
    ...(obb ? {} : { ca: ['bugG'], mx: bugQuante(R) }),
    tu: 1,
  };
};

G.bugia = {
  n: 'Bugiardo con le carte',
  min: 2,
  prep: 1,
  telefoni: 1,
  sub: 'Carte coperte e bugie',
  cerca: 'carte bluff dubito bugia roulette liar bar vite re donna asso',
  ic: 'bugia',
  c: '#9c2f36',
  mazzo: 'b',
  tv: 'Metti le carte coperte, di’ che cosa sono e non farti beccare.',
  tempi: { s: 'Per giocare o dubitare', L: [15, 30, 60], base: 30 },
  parola: 'carte',
  base: { n: bugMax, sq: 0, pe: 't', va: 0 },
  // le squadre si preparano solo se si è scelto di giocare così
  get teams() {
    return bugSq('bugia');
  },
  how: [
    'A ogni mano la TV dice a che carta si gioca: re, donne o assi. Hai cinque carte sul telefono. I jolly valgono sempre.',
    'Quando tocca a te metti da una a tre carte coperte: per tutti sono quelle giuste, ma puoi mentire. Chi viene dopo ci crede e gioca, oppure tocca «Bugiardo!».',
    'Si girano le carte. Se mentivi rischi tu, se dicevi la verità rischia chi ha dubitato: un colpo buono su sei. L’ultimo in piedi vince.',
    'Il tamburo è uno a testa e non si rimischia: ogni colpo a vuoto rende il prossimo più pericoloso.',
    'Chi finisce le carte senza essere scoperto è al sicuro fino alla mano dopo. Se le carte restano a uno solo, deve dubitare.',
    'Si gioca in 10 al massimo, anche a squadre. In classifica 3 punti a chi vince.',
  ],
  quanti: () => Math.min(bugMax(), Math.max(2, sceltaT('bugia', 'n'))),
  opz: () => [
    [
      'Che cosa si rischia',
      sceltaT('bugia', 'pe') === 't'
        ? 'Sei colpi, uno solo è buono: chi lo trova è fuori'
        : 'Chi ha torto perde una vita, senza fortuna',
      segT('bugia', 'pe', [
        ['t', 'Il tamburo'],
        [2, '2 vite'],
        [3, '3 vite'],
      ]),
    ],
    ...bugOpzSq('bugia'),
    [
      'Le carte speciali',
      [
        'Solo re, donne, assi e jolly',
        'Una carta buona diventa il Diavolo: se la scoprono rischiano gli altri',
        'Tre carte a testa, una alla volta. Chi scopre una bugia spara a chi vuole',
      ][sceltaT('bugia', 'va')] + (sceltaT('bugia', 'va') ? '. Quando restate in due si gioca senza' : ''),
      segT('bugia', 'va', [
        [0, 'Nessuna'],
        [1, 'Il Diavolo'],
        [2, 'Caos'],
      ]),
    ],
    sorsoOpz('bugia', 'Chi rischia', 'Un sorso a chi rischia, se ha scelto di bere'),
  ],
  init: bugSiede,
  via: R => {
    bugInizia(R);
    bugMano(R, R.primo);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, bugLatoV(R), 'bugbar')),
  posti: 1, // chi gioca sta in piedi intorno al tavolo
  scena: bugScena,
  tavola: (R, id) =>
    R.s !== 'gioco'
      ? null
      : Tavola.tavolo(R, id, i => {
          const n = R.mani[i].length;
          return [bugVivo(R, i) ? (n === 1 ? '1 carta' : n ? `${n} carte` : 'Nessuna carta') : '', bugRischio(R, i)];
        }),
  dopo: Panno.monta,
  tel: (R, id) => (R.p === 'tira' && R.s === 'gioco' ? prestito(R, id, i => bugTel(R, i)) : ridai(R, id) || bugTel(R, id)),
  fa: R => (R.p === 'pena' && R.pen.some(x => x.b == null) ? 'sceglie' : 'va avanti'),
  inTanti: () => 'Scegliete',
  uscito: tavUscito,
  decide: ['tira'],
  senza: R => R.p === 'tira' && toccaT(R),
  dubita: bugDubita,
  corr: bugCorr,
  corrFa: bugCorrFa,
  corrNota: 'Il numero sono le vite. Chi rientra prende le carte dalla prossima mano.',
  end: R => {
    if (R.p === 'svela') return bugEsito(R);
    if (R.p === 'esito') return bugPena(R, bugChiRischia(R));
    if (R.p === 'pena') return bugSpara(R);
    if (R.p === 'gira') return bugColpo(R);
    if (R.p === 'colpo') return bugAvanti(R, bugRiparte(R), bugMano);
    if (robot(R.po[R.t])) return bugPensa(R);
    // tempo scaduto: una carta a caso, ma non dubita nessuno al posto suo se non è obbligato
    say('Tempo scaduto: ha giocato il computer');
    if (bugObbligo(R)) return bugDubita(R, R.t);
    bugGioca(R, bugScegli(R, R.t));
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  bugG: v => bugGioca(S.R, String(v).split(',').map(Number)),
  bugS: c => {
    const R = S.R;
    toggle(R.sce, +c);
    if (!bugLecite(R, R.sce)) R.sce = [+c];
  },
  bugV: () => bugGioca(S.R, S.R.sce),
});
