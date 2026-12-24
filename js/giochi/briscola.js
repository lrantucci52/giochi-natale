// Gioco: Briscola. In 2, in 3, in 4 a coppie o in 6 a squadre di tre. Chi si siede e i punti finali: js/tv/tavolo.js.
// R.nr la mano, R.vv le mani vinte da ogni lato, R.maz chi dà le carte. In una mano: R.mz il mazzo (la briscola è la prima, si pesca
// dalla fine), R.br la briscola, R.mani le carte di ognuno, R.tav le carte giocate [posto, carta], R.prese le carte prese da ogni lato,
// R.p il momento: 'tira' tocca a R.t, 'presa' si guarda chi prende, 'conta' si contano i punti, 'dopo' si sa chi ha vinto la mano.
const BRI_PUNTI = [11, 0, 10, 0, 0, 0, 0, 2, 3, 4], // asso, due, tre… fante, cavallo, re
  BRI_FORZA = [9, 0, 8, 1, 2, 3, 4, 5, 6, 7];
const briVal = c => BRI_PUNTI[c % 10],
  briForza = c => BRI_FORZA[c % 10],
  briSomma = L => L.reduce((a, c) => a + briVal(c), 0);
// chi sta prendendo: vince la briscola più alta, se non c'è la più alta del seme della prima carta
const briPrende = (tav, br) => {
  let m = tav[0];
  for (const x of tav.slice(1)) {
    const a = Mazzo.seme(x[1]),
      b = Mazzo.seme(m[1]);
    if (a === b ? briForza(x[1]) > briForza(m[1]) : a === Mazzo.seme(br)) m = x;
  }
  return m;
};
// le carte che si usano: in 3 si toglie un due, in 6 si tolgono tutti
const briMazzo = n => {
  const L = Array.from({ length: 40 }, (_, c) => c),
    via = n === 3 ? [1] : n === 6 ? [1, 11, 21, 31] : [];
  return L.filter(c => !via.includes(c));
};
// che cosa giocherebbe il computer: guarda solo le sue carte e quelle sul tavolo
const briPensa = (R, k = R.t) => {
  const n = R.po.length,
    H = R.mani[k],
    bri = c => Mazzo.seme(c) === Mazzo.seme(R.br),
    tiene = c => (bri(c) ? 3.2 + briForza(c) * 0.9 : 0),
    meglio = f => H.reduce((a, c) => (f(c) > f(a) ? c : a));
  if (!R.tav.length) return meglio(c => -(briVal(c) * 1.6 + tiene(c) + briForza(c) * 0.05));
  const p = briSomma(R.tav.map(x => x[1])),
    ora = briPrende(R.tav, R.br),
    amico = R.cop && latoT(R, ora[0]) === latoT(R, k),
    dopo = n - R.tav.length - 1;
  return meglio(c => {
    const prendo = briPrende([...R.tav, [k, c]], R.br)[1] === c,
      v = p + briVal(c),
      // quanto è probabile che resti nostra, se deve ancora giocare qualcuno
      sicuro = dopo ? (bri(prendo ? c : ora[1]) ? 0.85 : 0.5) ** Math.ceil(dopo / (R.cop ? 2 : 1)) : 1,
      nostra = prendo || amico;
    return (nostra ? v * sicuro - v * (1 - sicuro) : -v) - tiene(c) - briForza(c) * 0.05;
  });
};
const briMano = R => {
  const n = R.po.length;
  let mz = mix(briMazzo(n));
  // c'è chi non vuole un asso o un tre come carta di briscola: si rimischia finché non esce altro
  if (sceltaT('briscola', 'car')) while (briVal(mz[0]) > 9) mz = mix(mz);
  R.nr++;
  R.maz = (R.maz + 1) % n;
  Object.assign(R, {
    p: 'tira',
    f: 0,
    br: mz[0],
    mani: Array.from({ length: n }, () => mz.splice(-3)),
    mz,
    tav: [],
    prese: Array.from({ length: lati(R) }, () => []),
    ult: null,
    t: (R.maz + 1) % n,
  });
  R.mosse = 0;
  mischia(n * 3 + 2, 0.09);
  toccaT(R, 2.6);
  // il tempo di vedere le carte che arrivano
  if (R.end) R.end += calm ? 0 : n * 270 + 600;
};
const briGioca = (R, c) => {
  const k = R.t,
    i = R.mani?.[k]?.indexOf(c);
  if (R.g !== 'briscola' || R.s !== 'gioco' || R.p !== 'tira' || !(i >= 0)) return;
  R.mani[k].splice(i, 1);
  R.tav.push([k, c]);
  R.mosse++;
  R.pesca = null;
  cartaGiu();
  if (R.tav.length < R.po.length) {
    R.t = (k + 1) % R.po.length;
    return toccaT(R);
  }
  R.p = 'presa';
  R.ult = [briPrende(R.tav, R.br)[0], briSomma(R.tav.map(x => x[1]))];
  if (R.ult[1] >= 10) beep(660, 0.25, 'triangle', 0.2, 0.35);
  clock(2.3);
};
// chi ha preso raccoglie, poi si pesca a cominciare da lui
const briRaccogli = R => {
  if (R.p !== 'presa') return;
  const n = R.po.length,
    k = R.ult[0];
  R.prese[latoT(R, k)].push(...R.tav.map(x => x[1]));
  R.tav = [];
  R.mosse++;
  R.t = k;
  fruscio(0.05, 0.6, 0.18, 1500);
  if (R.nr === 0 && R.prese.flat().length >= n * 3) R.tifaOk = 0;
  if (R.mz.length) {
    R.pesca = [];
    for (let j = 0; j < n; j++) {
      const q = (k + j) % n,
        c = R.mz.pop();
      R.mani[q].push(c);
      R.pesca.push(c);
      fruscio(0.5 + j * 0.16, 0.45);
    }
    if (!R.mz.length) say('Il mazzo è finito: ultime tre carte');
  }
  if (R.mani[k].length) {
    R.p = 'tira';
    return toccaT(R);
  }
  briConta(R);
};
const briConta = R => {
  R.p = 'conta';
  R.f = 1;
  R.punti = R.prese.map(briSomma);
  const m = Math.max(...R.punti),
    primi = R.punti.flatMap((p, l) => (p === m ? [l] : []));
  R.vinta = primi.length === 1 ? primi[0] : null;
  if (R.vinta != null) R.vv[R.vinta]++;
  rullo(calm ? 0 : 1.6);
  clock(calm ? 0.5 : 3.2); // prima si vedono i punti salire, poi si dice chi ha vinto
};
const briContati = R => {
  R.p = 'dopo';
  if (R.vinta != null && R.vv[R.vinta] === R.serve) return tavPremia(R, R.vinta);
  good();
  clock(12);
};
const briChi = (R, l) => (R.cop ? nomeLato(R, l) : name(delLato(R, l)[0]));
/* il tavolo */
const briScena = (R, t) => {
  const n = R.po.length,
    ch = Math.min(t.h * 0.235, t.w * 0.2),
    c = ch * Mazzo.FORMA.n,
    sm = n > 4 ? 0.62 : 0.7, // le carte in mano sono più piccole di quelle giocate
    cx = t.w / 2,
    cy = t.h / 2,
    carte = [],
    pezzi = [];
  if (R.p === 'conta' || R.p === 'dopo') return { c, ...briScenaConta(R, t, c, ch) };
  const mz = { 2: [0.17, 0.5], 3: [0.17, 0.76], 4: [0.21, 0.24], 6: [0.15, 0.5] }[n],
    mx = mz[0] * t.w,
    my = mz[1] * t.h,
    apre = R.mosse === 0,
    daMazzo = { x: mx, y: my, r: 0, s: 0.86, giu: 1 },
    S0 = Array.from({ length: n }, (_, i) => sedia(t, n, i, { alta: ch * sm, larga: c * sm, carte: Math.max(1, R.mani[i].length) }));
  S0.forEach((q, i) => {
    const id = R.po[i],
      tocca = R.p === 'tira' && R.t === i;
    pezzi.push({
      id: 's' + i,
      x: q.px,
      y: q.py,
      k: `sedia ${q.lat ? 'lat' : ''} ${tocca ? 'tocca' : ''} ${R.p === 'presa' && R.ult[0] === i ? 'prende' : ''}`,
      h: `<span class="chi">${av(id)}<b>${N(id)}</b></span>`,
      z: 60,
    });
    R.mani[i].forEach((x, j) => {
      const nuova = R.pesca?.indexOf(x) ?? -1;
      carte.push({
        id: x,
        ...q.mano(j),
        s: sm,
        giu: 1,
        z: 10 + j,
        da: daMazzo,
        // all'inizio una carta a testa per tre giri; dopo ognuno pesca a turno
        rit: apre ? (j * n + ((i - R.maz - 1 + n) % n)) * 0.09 + 0.25 : nuova >= 0 ? 0.5 + nuova * 0.16 : 0,
      });
    });
  });
  // il mazzo, con la briscola sotto di traverso
  R.mz.forEach((x, i) => {
    if (!i)
      carte.push({
        id: x,
        c: x,
        x: mx + ch * 0.4,
        y: my,
        r: 90,
        s: 0.86,
        z: 2,
        k: 'bri',
        da: { ...daMazzo, r: 0 },
        rit: apre ? n * 0.27 + 0.45 : 0,
      });
    else carte.push({ id: x, x: mx - i * 0.35, y: my - i * 0.5, s: 0.86, giu: 1, z: 3, k: 'nel', da: daMazzo });
  });
  if (R.mz.length > 1) pezzi.push({ id: 'n', x: mx - c * 0.2, y: my + ch * 0.55, k: 'quante', h: `${R.mz.length} carte`, z: 4 });
  // le carte giocate, davanti a chi le ha messe
  R.tav.forEach(([i, x], j) => {
    const q = S0[i],
      l = n > 4 ? 1.35 : 1;
    carte.push({
      id: x,
      c: x,
      x: n > 2 ? cx - q.nx * c * 0.95 * l : cx + (i ? 1 : -1) * c * 0.56,
      y: cy - q.ny * ch * (n > 2 ? 0.4 : 0.08) * l,
      r: ((x * 37) % 9) - 4,
      s: n > 4 ? 0.88 : 1,
      z: 30 + j,
      k: R.p === 'presa' ? (R.ult[0] === i ? 'vince' : 'perde') : '',
      v: 0.42,
    });
  });
  // le carte prese, coperte accanto a chi le tiene
  R.prese.forEach((L, l) =>
    L.forEach((x, i) =>
      carte.push({
        id: x,
        c: x,
        x: S0[l].mucchio.x + (((x * 13) % 7) - 3) * 0.4,
        y: S0[l].mucchio.y - i * 0.4,
        r: S0[l].mucchio.r + ((x * 31) % 13) - 6,
        s: sm * 0.86,
        giu: 1,
        z: 5,
        k: i < L.length - 6 ? 'sotto' : '',
      }),
    ),
  );
  return { c, carte, pezzi, apre };
};
// fine della mano: ogni lato mette in fila le carte che valgono, e i punti salgono
const briScenaConta = (R, t, c, ch) => {
  const n = lati(R),
    righe = n > 4 ? 6 : n,
    alta = t.h / righe,
    s = Math.min(0.92, (alta * 0.62) / ch),
    carte = [],
    pezzi = [];
  for (let l = 0; l < n; l++) {
    const L = [...R.prese[l]].filter(briVal).sort((a, b) => briVal(b) - briVal(a) || a - b),
      y = alta * (l + 0.5),
      sx = t.rem * 17.4,
      dx = t.w - sx - t.rem * 1.5 - c * s,
      passo = Math.min(c * s * 0.78, dx / Math.max(1, L.length - 1));
    pezzi.push({
      id: 'l' + l,
      x: t.rem * 1.8,
      y,
      k: `conto ${R.p === 'dopo' && R.vinta === l ? 'su' : ''}`,
      h: `<span><span class="facce">${delLato(R, l).map(av).join('')}</span><b>${esc(briChi(R, l))}</b></span><strong class="cifre" data-conta="${R.punti[l]}">${R.punti[l]}</strong>`,
    });
    [...R.prese[l].filter(x => !briVal(x)), ...L].forEach(x => {
      const i = L.indexOf(x);
      carte.push(
        i < 0
          ? { id: x, c: x, x: -c * 2, y, s, giu: 1, o: 0 }
          : { id: x, c: x, x: sx + (c * s) / 2 + i * passo, y, r: 0, s, z: 10 + i, rit: 0.15 + i * 0.07 },
      );
    });
  }
  return { carte, pezzi };
};
const briLato = R => {
  const conta = R.p !== 'tira' && R.p !== 'presa',
    n = lati(R),
    seme = `<div class="tavinfo">${Mazzo.semino(Mazzo.seme(R.br))}<p><small>Briscola</small><b>${Mazzo.SEMI[Mazzo.seme(R.br)]}</b></p></div>`,
    vista = sceltaT('briscola', 'pt') && !conta,
    // un elenco solo: i punti di adesso, se si è scelto di vederli, e le mani vinte
    partita =
      R.serve > 1 || vista
        ? `<div class="tavvinte">${Array.from(
            { length: n },
            (_, l) =>
              `<p><span>${esc(briChi(R, l))}${tifoView(R, l)}</span>${R.serve > 1 ? `<i>${Array.from({ length: R.serve }, (_, j) => `<u class="${j < R.vv[l] ? 'si' : ''}"></u>`).join('')}</i>` : ''}${vista ? `<b class="cifre">${briSomma(R.prese[l])}</b>` : ''}</p>`,
          ).join('')}</div>`
        : '';
  if (R.s === 'fine')
    return `${big(R.vince == null ? 'Pari!' : `${R.cop ? 'Vincono' : 'Vince'} ${esc(briChi(R, R.vince))}!`, 'l')}${partita}${tavFine(R)}`;
  if (conta)
    return R.p === 'conta'
      ? `${big('Contiamo i punti', 'l')}${partita}`
      : `${big(R.vinta == null ? 'Pari: la mano non conta' : `La mano è di ${esc(briChi(R, R.vinta))}`, 'l')}${partita}${btn('briA', 'Prossima mano', 'pri')}`;
  const sopra =
    R.p === 'tira'
      ? turnoT(R)
      : `<div class="tavturno">${av(R.po[R.ult[0]])}<p><small>Prende</small><b>${N(R.po[R.ult[0]])}</b></p>${R.ult[1] ? `<b class="cifre orat">+${R.ult[1]}</b>` : ''}</div>`;
  return `${sopra}${manoTv(R, 'briG', R.mani[R.t])}${seme}${partita}`;
};
const briQuanti = () => [2, 3, 4, 6].filter(n => n <= Math.max(2, here().length));

const briTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano le carte. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id),
    conta = R.p === 'conta' || R.p === 'dopo',
    tav = R.tav.map(([j, c]) => [c, name(R.po[j])]),
    comune = {
      m: 'n',
      g: ['briscola', G.briscola.c],
      tav,
      br: R.mz.length ? R.br : null,
      sm: Mazzo.seme(R.br),
      aiuto: 'briscola',
      re: R.mz.length,
    };
  if (R.s === 'fine') {
    const l = k < 0 ? R.tifo[id] : latoT(R, k),
      vinto = l != null && l === R.vince;
    return attendi(
      vinto ? 'Hai vinto!' : `${R.cop ? 'Vincono' : 'Vince'} ${briChi(R, R.vince)}`,
      `${R.punti.map((p, x) => `${briChi(R, x)} ${p}`).join(', ')}.`,
    );
  }
  if (conta) return attendi('Si contano i punti', 'Guarda la TV.');
  if (k < 0) return pubblicoTel(R, id, { ...comune, t: `Tocca a ${name(R.po[R.t])}`, s: 'Guarda la TV.' });
  const mio = R.p === 'tira' && R.t === k,
    H = R.mani[k],
    amici =
      R.cop &&
      !R.mz.length &&
      sceltaT('briscola', 'amico') &&
      R.po.flatMap((i, j) => (j !== k && j % 2 === k % 2 ? [[name(i), R.mani[j]]] : []));
  return {
    ...comune,
    v: 'mano',
    k: `br${R.id}.${R.nr}.${H.length}.${R.mz.length}.${mio ? 1 : 0}`,
    t: mio
      ? 'Tocca a te'
      : R.p === 'presa'
        ? R.ult[0] === k
          ? 'Prendi tu!'
          : `Prende ${name(R.po[R.ult[0]])}`
        : `Tocca a ${name(R.po[R.t])}`,
    h: H,
    ...(amici?.length ? { ami: amici } : {}),
    ...(mio ? { na: 'briG', o: H.map(c => [c, '']) } : { lib: 1 }),
  };
};

G.briscola = {
  regolamento: {
    fonte: ['Briscola, pagat.com', 'https://www.pagat.com/it/aceten/briscola.html'],
    parti: [
      [
        'Il mazzo e i punti',
        [
          'Quaranta carte in quattro semi: denari, coppe, spade e bastoni.',
          'Dalla più forte alla più debole: asso, tre, re, cavallo, fante, 7, 6, 5, 4, 2.',
          'Asso 11 punti, tre 10, re 4, cavallo 3, fante 2, le altre niente. In tutto 120.',
        ],
      ],
      [
        'Si comincia',
        [
          'Tre carte a testa. Poi se ne scopre una, che resta sotto il mazzo: il suo seme è la briscola.',
          'Si gioca in senso antiorario. Comincia chi sta dopo il mazziere, e a ogni mano il mazziere cambia.',
        ],
      ],
      [
        'Il giro',
        [
          'Ognuno gioca una carta. Non c’è obbligo di rispondere al seme: si gioca quello che si vuole.',
          'Prende la briscola più alta. Se non ce ne sono, prende la carta più alta del seme giocato per primo.',
          'Chi ha preso pesca per primo, poi gli altri a turno, e gioca per primo il giro dopo. La carta scoperta si pesca per ultima.',
        ],
      ],
      [
        'In quanti si gioca',
        [
          'In 2 uno contro uno. In 3 ognuno per sé, e si toglie un due.',
          'In 4 a coppie, uno di fronte all’altro. In 6 tre contro tre, seduti alternati, e si tolgono i quattro due.',
          'I punti di una squadra si sommano.',
        ],
      ],
      [
        'Parole e segni',
        [
          'A coppie non si parla delle carte che si hanno, ma i segni con il viso sono ammessi: asso, labbra strette sui denti; tre, bocca storta; re, occhi al cielo; cavallo, punta della lingua; fante, alzata di spalle.',
        ],
      ],
      [
        'Chi vince',
        [
          'Con 61 punti si vince la mano. A 60 pari non vince nessuno e si rigioca. In 3 vince chi ha più punti.',
          'Di solito si gioca al meglio di tre o di cinque: vince chi arriva a 2 o a 3 mani.',
        ],
      ],
      [
        'Le regole che potete cambiare',
        [
          'Si scelgono prima di iniziare. Se non toccate niente giocate con quelle qui sopra.',
          'Se la carta scoperta è un asso o un tre: resta, oppure si rimette nel mazzo e se ne gira un’altra.',
          'Finito il mazzo, i compagni si possono vedere le ultime tre carte, oppure no. È un’usanza di casa, già accesa.',
          'I punti: contati alla fine, oppure sempre in vista.',
        ],
      ],
    ],
  },
  n: 'Briscola',
  min: 2,
  prep: 1,
  telefoni: 1,
  sub: 'Carte napoletane',
  cerca: 'carte napoletane asso tre carico coppie seme mazzo',
  ic: 'briscola',
  c: '#1f7a4d',
  mazzo: 'n',
  parola: 'carte',
  tv: 'Le carte in mano sul telefono, il tavolo sulla TV.',
  tempi: { s: 'Per giocare una carta', L: [15, 30, 60], base: 30 },
  base: {
    n: () => {
      const v = veri().filter(p => !p.off).length;
      return v > 3 ? 4 : v === 3 ? 3 : 2;
    },
    m: 1,
    pt: 0,
    amico: 1,
    car: 0,
  },
  how: [
    'Tre carte a testa sul telefono. A turno se ne gioca una, senza obbligo di seme; poi si pesca. La carta scoperta sotto il mazzo dice qual è il seme di briscola.',
    'Prende la briscola più alta; se non ce ne sono, la carta più alta del seme giocato per primo. Chi prende gioca per primo il giro dopo.',
    'Contano i punti delle carte prese: asso 11, tre 10, re 4, cavallo 3, fante 2, le altre niente. In tutto sono 120: con 61 si vince.',
    'Dalla più forte alla più debole: asso, tre, re, cavallo, fante, 7, 6, 5, 4, 2. Dal telefono l’elenco si apre in ogni momento.',
    'In 2 e in 3 ognuno gioca per sé, e in 3 si toglie un due. In 4 si gioca a coppie, seduti uno di fronte all’altro. In 6 si gioca tre contro tre, senza i due.',
    'Con 60 pari la mano non conta e si rigioca. In 3 vince chi ha più punti.',
    'A coppie parlare delle carte non vale, ma i segni sì: sono nell’aiuto sul telefono. A mazzo finito i compagni si vedono le ultime tre carte.',
    'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
    'Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince la partita, 1 a chi ha tifato giusto.',
  ],
  quanti: () => {
    const L = briQuanti();
    return Math.max(...L.filter(n => n <= sceltaT('briscola', 'n')), 2);
  },
  opz: () => [
    [
      'Al tavolo',
      { 2: 'Uno contro uno', 3: 'Ognuno per sé', 4: 'A coppie, due contro due', 6: 'A squadre, tre contro tre' }[G.briscola.quanti()],
      seg(
        'tavS',
        briQuanti().map(n => [`briscola|n|${n}`, `In ${n}`]),
        `briscola|n|${G.briscola.quanti()}`,
      ),
    ],
    [
      'Quanto si gioca',
      { 1: 'Una mano e basta, circa 5 minuti', 2: 'Vince chi arriva a 2 mani', 3: 'Vince chi arriva a 3 mani' }[sceltaT('briscola', 'm')],
      segT('briscola', 'm', [
        [1, 'Una mano'],
        [2, '2 vinte'],
        [3, '3 vinte'],
      ]),
    ],
    [
      'I punti',
      sceltaT('briscola', 'pt') ? 'Si vedono sempre sulla TV' : 'Si contano alla fine, come al tavolo',
      segT('briscola', 'pt', [
        [0, 'Alla fine'],
        [1, 'Sempre in vista'],
      ]),
    ],
    [
      'Se la briscola è un asso o un tre',
      sceltaT('briscola', 'car') ? 'Si rimette nel mazzo e se ne gira un’altra' : 'Resta quella, come nel regolamento',
      segT('briscola', 'car', [
        [0, 'Resta'],
        [1, 'Si cambia'],
      ]),
    ],
    ...(G.briscola.quanti() > 3
      ? [
          [
            'A mazzo finito',
            sceltaT('briscola', 'amico') ? 'I compagni si vedono le ultime tre carte' : 'Ognuno vede solo le sue',
            segT('briscola', 'amico', [
              [1, 'Carte scoperte tra compagni'],
              [0, 'No'],
            ]),
          ],
        ]
      : []),
  ],
  init: R => {
    Mazzo.prendi('n');
    const n = G.briscola.quanti();
    siSiede(R, n, n > 3);
  },
  via: R => {
    R.nr = -1;
    R.vv = Array(lati(R)).fill(0);
    R.serve = sceltaT('briscola', 'm');
    R.vince = null;
    R.tifaOk = 1;
    // comincia uno a caso; nella rivincita quello dopo
    const n = R.po.length;
    R.primo = R.primo == null ? rnd(n) : (R.primo + 1) % n;
    R.maz = (R.primo + n - 2) % n;
    briMano(R);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, briLato(R))),
  scena: briScena,
  dopo: R => {
    Panno.monta(R);
    if (R.p === 'conta' && R.f) {
      R.f = 0;
      Panno.box?.querySelectorAll('[data-conta]').forEach(sali);
    }
  },
  tel: (R, id) => prestito(R, id, i => briTel(R, i)),
  uscito: tavUscito,
  senza: R => R.p === 'tira' && toccaT(R),
  end: R => {
    if (R.p === 'tira') {
      if (!robot(R.po[R.t])) say('Tempo scaduto: ha giocato il computer');
      return briGioca(R, briPensa(R));
    }
    if (R.p === 'presa') return briRaccogli(R);
    if (R.p === 'conta') return briContati(R);
    if (R.p === 'dopo') briMano(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  briG: v => briGioca(S.R, +v),
  briA: () => S.R.s === 'gioco' && S.R.p === 'dopo' && briMano(S.R),
});
