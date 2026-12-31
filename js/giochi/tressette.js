// Gioco: Tressette. In 2 con il mazzo, in 3, in 4 a coppie, e «a perdere» da 3 a 5. Chi si siede e i punti finali: js/tv/tavolo.js.
// I punti si contano in terzi (treVal): asso 3 terzi, tre due e figure 1. R.tot i punti di ogni lato, R.bon le accuse di questa mano.
// In una mano: R.mz il mazzo (solo in 2), R.mani, R.tav le carte giocate [posto, carta], R.prese le carte prese da ogni lato, R.giro le
// prese fatte, R.pers quello che ha preso ogni persona { n, z }, R.scarto la carta messa da parte (in 3), R.sg il segnale di chi è uscito,
// R.acc le accuse [posto, testo, punti], R.nuova la carta pescata da ognuno. R.p: 'scarta' il mazziere mette via una carta, 'tira' tocca
// a R.t, 'presa', 'conta', 'dopo'. R.pe si gioca a perdere. R.re le regole scelte prima.
const TRE_FORZA = [7, 8, 9, 0, 1, 2, 3, 4, 5, 6], // asso, due, tre, quattro… sette, fante, cavallo, re
  TRE_VAL = [3, 1, 1, 0, 0, 0, 0, 1, 1, 1],
  TRE_RE = ['acc', 'seg', 'cap', 'mon', 'fu', 'pri', 'sco'],
  TRE_SEGNI = { b: 'Busso', s: 'Striscio', v: 'Volo' };
const treVal = c => TRE_VAL[c % 10],
  treForza = c => TRE_FORZA[c % 10],
  treTerzi = L => L.reduce((a, c) => a + treVal(c), 0),
  treStesso = (a, b) => Mazzo.seme(a) === Mazzo.seme(b),
  treOrdine = L => [...L].sort((a, b) => Mazzo.seme(a) - Mazzo.seme(b) || treForza(b) - treForza(a));
// i punti con i terzi, come si leggono: 4 terzi → «1⅓»
const treDi = z => `${Math.floor(z / 3) || (z % 3 ? '' : 0)}${['', '⅓', '⅔'][z % 3]}`;
// prende la più alta del seme uscito per primo
const trePrende = tav => tav.reduce((m, x) => (treStesso(x[1], tav[0][1]) && treForza(x[1]) > treForza(m[1]) ? x : m));
// chi ha il seme uscito deve rispondere
const treLecite = (R, k = R.t) => {
  const H = R.mani[k],
    L = R.tav.length ? H.filter(c => treStesso(c, R.tav[0][1])) : [];
  return L.length ? L : H;
};
/* ACCUSE: tre o quattro 3, 2 o assi, e la napoletana (asso, due e tre dello stesso seme). Con «con» solo quelle che usano quella carta */
const treCombo = (H, con) => {
  const L = [];
  for (const v of [2, 1, 0]) {
    const C = H.filter(c => c % 10 === v),
      n = ['assi', '2', '3'][v];
    if (C.length < 3 || (con != null && con % 10 !== v)) continue;
    const manca = [0, 1, 2, 3].find(s => !H.includes(s * 10 + v));
    L.push(C.length > 3 ? [`Quattro ${n}`, 4] : [`Tris di ${n}, senza ${Mazzo.SEMI[manca]}`, 3]);
  }
  for (let s = 0; s < 4; s++)
    if ([0, 1, 2].every(v => H.includes(s * 10 + v)) && (con == null || (Mazzo.seme(con) === s && con % 10 < 3)))
      L.push([`Napoletana di ${Mazzo.SEMI[s]}`, 3]);
  return L;
};
// che cosa può accusare adesso: al primo giro quello che ha avuto, poi (in 2) solo quello che ha fatto con la carta appena pescata
const treAccuse = (R, k = R.t) => {
  if (R.pe || R.re.acc === 2 || R.p !== 'tira' || R.t !== k || R.detto === R.mosse) return [];
  if (!R.giro) return treCombo(R.mani[k]);
  return R.nuova?.[k] != null ? treCombo(R.mani[k], R.nuova[k]) : [];
};
const treAccusa = R => {
  const L = treAccuse(R),
    k = R.t;
  if (!L.length) return;
  R.detto = R.mosse;
  for (const [t, n] of L) {
    R.acc.push([k, t, n]);
    R.bon[latoT(R, k)] += n;
  }
  good();
};
const treTurno = (R, sec) => {
  R.fuo = null;
  toccaT(R, sec);
  if (robot(R.po[R.t]) || R.re.acc === 1) treAccusa(R);
};
/* SEGNALI, solo a coppie e solo per chi esce. Si può dire soltanto il vero */
const treSegni = (R, c) => {
  const H = R.mani[R.t].filter(x => x !== c && treStesso(x, c));
  return R.cop && R.re.seg && !R.tav.length && R.mani[R.t].length > 1
    ? ['b', ...(H.some(x => treForza(x) < 7) ? ['s'] : []), ...(H.length ? [] : ['v'])]
    : [];
};
/* CHIAMARSI FUORI: chi esce dice di essere già arrivato. Il pulsante c'è quando ci si può arrivare in questa mano, non quando è vero */
const treFuoriPuo = (R, k = R.t) => {
  const l = latoT(R, k);
  return !R.pe && R.re.fu && R.p === 'tira' && R.t === k && !R.tav.length && R.giro > 0 && R.tot[l] + R.bon[l] + 11 >= R.serve;
};
const treHa = (R, l) => R.tot[l] + R.bon[l] + Math.floor(treTerzi(R.prese[l]) / 3);
const treFuori = R => {
  if (!treFuoriPuo(R)) return;
  const l = latoT(R, R.t),
    si = treHa(R, l) >= R.serve,
    altri = Array.from({ length: lati(R) }, (_, x) => x).filter(x => x !== l),
    m = Math.max(...altri.map(x => treHa(R, x)));
  R.fuori = { k: R.t, n: treHa(R, l), si };
  R.vinta = si ? l : altri.filter(x => treHa(R, x) === m);
  if (R.vinta.length === 1) R.vinta = R.vinta[0];
  R.conti = R.prese.map((L, x) => ({ carte: Math.floor(treTerzi(L) / 3), ult: 0, acc: R.bon[x] }));
  treMostra(R);
};
/* che cosa giocherebbe il computer: guarda le sue carte, quelle sul tavolo e quelle già uscite */
const trePensa = (R, k = R.t) => {
  const H = R.mani[k],
    L = R.p === 'scarta' ? H : treLecite(R, k),
    viste = new Set([...R.prese.flat(), ...R.tav.map(x => x[1]), ...H]),
    sopra = c =>
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => Mazzo.seme(c) * 10 + v).filter(x => !viste.has(x) && treForza(x) > treForza(c))
        .length,
    quante = c => H.filter(x => treStesso(x, c)).length,
    meglio = f => L.reduce((a, c) => (f(c) > f(a) ? c : a));
  // da parte: a perdere una carta pericolosa, se no una che non serve
  if (R.p === 'scarta') return meglio(c => (R.pe ? treForza(c) + treVal(c) * 2 : -treForza(c) - treVal(c) * 3) - quante(c) * 0.6);
  if (R.sg?.s === 'b' && latoT(R, R.sg.k) === latoT(R, k) && R.sg.k !== k && treStesso(L[0], R.tav[0][1]))
    return meglio(treForza);
  const n = R.po.length,
    p = treTerzi(R.tav.map(x => x[1])) + (H.length === 1 && !R.mz.length ? 3 : 0),
    nemici = Array.from({ length: n - R.tav.length - 1 }, (_, i) => (k + i + 1) % n).filter(
      j => latoT(R, j) !== latoT(R, k),
    ).length;
  return meglio(c => {
    const v = treVal(c),
      ora = trePrende([...R.tav, [k, c]]),
      amico = latoT(R, ora[0]) === latoT(R, k),
      tiene = sopra(ora[1]) ? 0.45 ** nemici : 1,
      nostra = amico ? tiene : 0;
    if (R.pe) return -nostra * (p + v + 1.5) + (1 - nostra) * (treForza(c) * 0.25 + v) + (nostra === 1 ? treForza(c) * 0.3 : 0);
    if (!R.tav.length) return nostra * (v + 2) - (1 - nostra) * (v * 2 + treForza(c) * 0.25) + quante(c) * 0.2;
    return (2 * nostra - 1) * (p + v) - treForza(c) * 0.12 - (c % 10 === 1 || c % 10 === 2 ? 0.8 : 0);
  });
};
const treSegnaPensa = (R, c) => {
  const L = treSegni(R, c),
    forti = R.mani[R.t].some(x => x !== c && treStesso(x, c) && treForza(x) > 7);
  return L.includes('v') ? 'v' : L.length && forti && treForza(c) < 7 ? 'b' : '';
};
/* la mano */
const treMano = R => {
  const n = R.po.length,
    q = n === 2 ? 10 : Math.floor(40 / n);
  let mz, mani, povero;
  R.nr++;
  R.maz = (R.maz + 1) % n;
  // il regolamento manda a monte la mano se uno, con dieci carte, non arriva a un punto
  do {
    mz = mix(Array.from({ length: 40 }, (_, c) => c));
    mani = Array.from({ length: n }, (_, i) => mz.splice(-(n === 3 && i === R.maz ? 14 : q)));
    povero = !R.pe && R.re.mon && q === 10 ? mani.findIndex(H => treTerzi(H) < 3) : -1;
    if (povero >= 0) say(`${name(R.po[povero])} aveva meno di un punto in mano: carte ridate`);
  } while (povero >= 0);
  if (n === 4 && R.re.pri && !R.nr) R.maz = (mani.findIndex(H => H.includes(3)) + 3) % 4;
  Object.assign(R, {
    p: n === 3 ? 'scarta' : 'tira',
    f: 0,
    mz,
    mani,
    tav: [],
    prese: Array.from({ length: lati(R) }, () => []),
    pers: Array.from({ length: n }, () => ({ n: 0, z: 0 })),
    bon: Array(lati(R)).fill(0),
    acc: [],
    giro: 0,
    scarto: null,
    sg: null,
    ult: null,
    nuova: null,
    detto: null,
    fuori: null,
    capp: null,
    vinta: null,
    mosse: 0,
    t: n === 3 ? R.maz : (R.maz + 1) % n,
  });
  mischia(n * 5, 0.09);
  treTurno(R, 2.6);
  if (R.end && !calm) R.end += treArriva(n, n - 1, q - 1) * 1000 + 300;
};
// quando arriva la carta j di chi è il posto i dopo il mazziere: si danno cinque alla volta
const treArriva = (n, i, j) => 0.25 + (Math.floor(j / 5) * n + i) * 0.24 + (j % 5) * 0.035;
const treScarta = (R, c) => {
  const i = R.mani?.[R.t]?.indexOf(c);
  if (R.g !== 'tressette' || R.s !== 'gioco' || R.p !== 'scarta' || !(i >= 0)) return;
  R.scarto = R.mani[R.t].splice(i, 1)[0];
  R.p = 'tira';
  R.t = (R.maz + 1) % R.po.length;
  R.mosse++;
  fruscio(0.05, 0.5);
  treTurno(R);
};
const treGioca = (R, c, s = '') => {
  const k = R.t,
    i = R.mani?.[k]?.indexOf(c);
  if (R.g !== 'tressette' || R.s !== 'gioco' || R.p !== 'tira' || !(i >= 0) || !treLecite(R).includes(c)) return;
  if (!R.tav.length) R.sg = treSegni(R, c).includes(s) ? { k, s } : null;
  R.mani[k].splice(i, 1);
  R.tav.push([k, c]);
  R.mosse++;
  if (R.nuova) R.nuova[k] = null;
  R.fuo = null;
  if (R.tav.length === 1 && R.sg) treSuono(s);
  cartaGiu();
  if (R.tav.length < R.po.length) {
    R.t = (k + 1) % R.po.length;
    return treTurno(R);
  }
  R.p = 'presa';
  R.ult = [trePrende(R.tav)[0], treTerzi(R.tav.map(x => x[1]))];
  if (R.ult[1] >= 4) beep(660, 0.25, 'triangle', 0.2, 0.35);
  clock(2.3);
};
const treSuono = s => {
  if (s === 'b') [0.3, 0.48].forEach(t => beep(95, 0.09, 'sine', 0.5, t));
  if (s === 's') fruscio(0.2, 0.7, 0.4, 1200);
  if (s === 'v') [0, 1, 2].forEach(i => beep(620 + i * 170, 0.12, 'sine', 0.14, 0.25 + i * 0.08));
};
const treRaccogli = R => {
  if (R.p !== 'presa') return;
  const n = R.po.length,
    [k, z] = R.ult;
  R.prese[latoT(R, k)].push(...R.tav.map(x => x[1]));
  R.pers[k].n++;
  R.pers[k].z += z;
  R.tav = [];
  R.sg = null;
  R.giro++;
  R.mosse++;
  R.t = k;
  fruscio(0.05, 0.6, 0.18, 1500);
  if (!R.nr && R.giro > 2) R.tifaOk = 0;
  if (R.mz.length) {
    R.nuova = [];
    for (let j = 0; j < n; j++) {
      const q = (k + j) % n;
      R.nuova[q] = R.mz.pop();
      R.mani[q].push(R.nuova[q]);
      fruscio(0.5 + j * 0.3, 0.45);
    }
    if (!R.mz.length) say('Il mazzo è finito: ultime dieci carte');
  }
  if (!R.mani[k].length) return treConta(R);
  R.p = 'tira';
  treTurno(R, R.nuova && 2.2);
};
/* i conti: le frazioni si buttano, l'ultima presa vale un punto */
const treConta = R => {
  const l = latoT(R, R.ult[0]);
  if (R.scarto != null) {
    R.prese[l].push(R.scarto);
    R.scarto = null;
  }
  const z = R.prese.map(treTerzi),
    tutti = z.reduce((a, x) => a + x, 0),
    intero = x => Math.floor(x / 3);
  if (R.pe) {
    // a perdere chi fa l'ultima presa si prende tutto quello che manca a 11; chi ha tutto dà 11 agli altri
    const resto = 11 - z.reduce((a, x, i) => a + (i === l ? 0 : intero(x)), 0);
    if (resto === 11) R.capp = { l, t: 'Cappotto' };
    R.conti = z.map((x, i) => ({ carte: resto === 11 ? (i === l ? 0 : 11) : i === l ? resto : intero(x), ult: 0, acc: 0 }));
    const p = R.conti.map(x => x.carte);
    R.vinta = p.flatMap((x, i) => (x === Math.min(...p) ? [i] : []));
  } else {
    R.conti = z.map((x, i) => ({ carte: intero(x), ult: i === l ? intero(x + 3) - intero(x) : 0, acc: R.bon[i] }));
    // tutto o quasi a un lato solo; se ha fatto tutto una persona sola il nome cambia
    const c = z.findIndex(x => tutti - x < 3);
    if (c >= 0) {
      const k = R.cop ? R.pers.findIndex((x, i) => latoT(R, i) === c && tutti - x.z < 3) : -1,
        tutte = R.prese.every((L, i) => i === c || !L.length);
      R.capp = {
        l: c,
        t: tutte ? (R.pers[k]?.n === R.giro ? 'Cappottone' : 'Cappotto') : k >= 0 ? 'Stramazzone' : 'Stramazzo',
      };
      if (R.re.cap === 1) R.conti.forEach((x, i) => i !== c && (x.acc = 0));
    }
    const p = R.conti.map(x => x.carte + x.ult + x.acc);
    R.vinta = p.flatMap((x, i) => (x === Math.max(...p) ? [i] : []));
  }
  treMostra(R);
};
const treMostra = R => {
  R.p = 'conta';
  R.f = 1;
  R.punti = R.conti.map(x => x.carte + x.ult + x.acc);
  rullo(calm ? 0 : 1.6);
  clock(calm ? 0.5 : 3.6);
};
const treContati = R => {
  if (R.p !== 'conta') return;
  R.p = 'dopo';
  R.tot = R.tot.map((x, i) => x + R.punti[i]);
  R.bon = R.bon.map(() => 0);
  const chi = m => {
    const L = R.tot.flatMap((x, i) => (x === m ? [i] : []));
    return L.length > 1 ? L : L[0];
  };
  if (R.fuori) return tavPremia(R, R.vinta);
  if (!R.pe && R.capp && !R.re.cap) return tavPremia(R, R.capp.l);
  const m = Math.max(...R.tot);
  if (m >= R.serve) {
    if (R.pe) return tavPremia(R, chi(Math.min(...R.tot)));
    // pari sopra il traguardo: si gioca un'altra mano
    if (!Array.isArray(chi(m))) return tavPremia(R, chi(m));
  }
  good();
  clock(14);
};
/* il tavolo */
const treScena = (R, t) => {
  const n = R.po.length,
    ch = Math.min(t.h * 0.23, t.w * 0.19),
    c = ch * Mazzo.FORMA[mazzoIt()],
    sm = n > 4 ? 0.58 : 0.64,
    cx = t.w / 2,
    cy = t.h / 2,
    carte = [],
    pezzi = [];
  if (R.p === 'conta' || R.p === 'dopo') return { c, ...filePunti(R, t, c, ch, treVal) };
  const mx = 0.17 * t.w,
    apre = !R.mosse,
    daMazzo = n === 2 ? { x: mx, y: cy, r: 0, s: 0.86, giu: 1 } : { x: cx, y: cy, r: 0, s: 0.86, giu: 1 },
    S0 = Array.from({ length: n }, (_, i) =>
      sedia(t, n, i, { alta: ch * sm, larga: c * sm, carte: Math.max(1, R.mani[i].length), stretta: n === 2 ? 0.42 : 0.27 }),
    );
  S0.forEach((q, i) => {
    const id = R.po[i],
      tocca = R.p !== 'presa' && R.t === i;
    pezzi.push({
      id: 's' + i,
      x: q.px,
      y: q.py,
      k: `sedia ${q.lat ? 'lat' : ''} ${tocca ? 'tocca' : ''} ${R.p === 'presa' && R.ult[0] === i ? 'prende' : ''}`,
      h: `<span class="chi">${av(id)}<b>${N(id)}</b></span>`,
      z: 60,
    });
    R.mani[i].forEach((x, j) => {
      // la carta appena pescata si fa vedere a tutti, finché non si gioca
      const nuova = R.nuova?.[i] === x,
        vista = nuova && R.re.sco;
      carte.push({
        id: x,
        ...q.mano(j),
        ...(vista ? { c: x } : { giu: 1 }),
        s: vista ? sm * 1.12 : sm,
        z: 10 + j,
        da: daMazzo,
        rit: apre ? treArriva(n, (i - R.maz - 1 + 2 * n) % n, j) : nuova && !R.tav.length ? 0.5 + ((i - R.t + n) % n) * 0.3 : 0,
      });
    });
  });
  R.mz.forEach((x, i) => carte.push({ id: x, x: mx - i * 0.35, y: cy - i * 0.5, s: 0.86, giu: 1, z: 3, k: 'nel', da: daMazzo }));
  if (R.mz.length) pezzi.push({ id: 'n', x: mx - c * 0.2, y: cy + ch * 0.55, k: 'nmazzo', h: `${R.mz.length} carte`, z: 4 });
  if (R.scarto != null) {
    carte.push({ id: R.scarto, x: mx, y: t.h * 0.76, s: 0.7, giu: 1, z: 3 });
    pezzi.push({ id: 'd', x: mx - c * 0.32, y: t.h * 0.76 + ch * 0.45, k: 'nmazzo', h: 'Da parte', z: 4 });
  }
  R.tav.forEach(([i, x], j) => {
    const q = S0[i],
      X = n > 4 ? cx + (q.px - cx) * 0.36 : n > 2 ? cx - q.nx * c * 0.95 : cx + (i ? 1 : -1) * c * 0.56,
      Y = n > 4 ? cy + (q.py - cy) * 0.36 * Math.min(1, t.w / t.h) : cy - q.ny * ch * (n > 2 ? 0.48 : 0.08);
    carte.push({
      id: x,
      c: x,
      x: X,
      y: Y,
      r: ((x * 37) % 9) - 4,
      s: n > 4 ? 0.88 : 1,
      z: R.p === 'presa' && R.ult[0] === i ? 40 : 30 + j,
      k: R.p === 'presa' ? (R.ult[0] === i ? 'vince' : 'perde') : '',
      v: !j && R.sg?.s === 's' ? 0.9 : 0.42,
    });
    if (!j && R.sg)
      pezzi.push({ id: `g${R.giro}`, x: X, y: Y, k: 'segno', h: `<span class="${R.sg.s}">${TRE_SEGNI[R.sg.s]}!</span>`, z: 70 });
  });
  R.prese.forEach((L, l) =>
    L.forEach((x, i) =>
      carte.push({
        id: x,
        c: x,
        x: S0[l].mucchio.x + (((x * 13) % 7) - 3) * 0.4,
        y: S0[l].mucchio.y - i * 0.3,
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
const treLato = R => {
  const conta = R.p === 'conta' || R.p === 'dopo',
    n = lati(R),
    pezzi = x => [
      [x.carte, 'carte'],
      [x.ult, 'ultima presa'],
      [x.acc, 'accuse'],
    ],
    partita = `<div class="tavvinte tre"><small>${R.pe ? `Si finisce a ${R.serve}, vince chi ne ha meno` : `Si arriva a ${R.serve}`}</small>${Array.from(
      { length: n },
      (_, l) =>
        `<p><span>${esc(chiLato(R, l))}${tifoView(R, l)}${
          conta && !R.pe && (R.conti[l].ult || R.conti[l].acc)
            ? `<small>${pezzi(R.conti[l])
                .filter(x => x[0])
                .map(([a, b]) => `${b} ${a}`)
                .join(', ')}</small>`
            : ''
        }</span>${R.p === 'dopo' ? `<em class="cifre">+${R.punti[l]}</em>` : ''}<b class="cifre">${R.tot[l] + R.bon[l]}</b></p>`,
    ).join('')}</div>`;
  if (R.s === 'fine') {
    const V = [R.vince].flat(),
      come = R.fuori
        ? `${N(R.po[R.fuori.k])} ha detto «sono fuori» con ${punti(R.fuori.n)}${R.fuori.si ? '' : ': non bastavano'}`
        : R.capp && !R.re.cap && !R.pe
          ? `${R.capp.t}: vale la partita`
          : '';
    return `${big(`${R.cop || V.length > 1 ? 'Vincono' : 'Vince'} ${esc(R.cop ? chiLato(R, V[0]) : names(V.map(l => R.po[l])))}!`, 'l')}${
      come && mid(come, 'mu')
    }${partita}${tavFine(R)}`;
  }
  if (conta)
    return R.p === 'conta'
      ? `${big(R.fuori ? `${N(R.po[R.fuori.k])}: «Sono fuori!»` : 'Contiamo i punti', 'l')}${partita}`
      : `${big(R.capp ? `${R.capp.t} di ${esc(chiLato(R, R.capp.l))}!` : 'Mano finita', 'l')}${partita}${btn('treN', 'Prossima mano', 'pri')}`;
  const id = R.po[R.t],
    sopra =
      R.p === 'presa'
        ? `<div class="tavturno">${av(R.po[R.ult[0]])}<p><small>Prende</small><b>${N(R.po[R.ult[0]])}</b></p>${R.ult[1] ? `<b class="cifre orat">+${treDi(R.ult[1])}</b>` : ''}</div>`
        : turnoT(R, R.p === 'scarta' ? 'Mette via una carta' : 'Tocca a'),
    // da soli davanti alla TV, senza telefono, i pulsanti sono qui
    suoi = R.p !== 'presa' && sullaTv(id) && !manoSegreta(R),
    L = suoi ? treAccuse(R) : [],
    tasti = suoi
      ? R.fuo === R.mosse
        ? `${mid(`Avete già ${R.serve} punti? Se il conto è sbagliato si perde la partita.`)}${row(btn('treF', 'Sono fuori', 'pri', 'si'), btn('treF', 'No', '', 'no'))}`
        : row(
            L.length ? btn('treA', `Accusa +${L.reduce((a, x) => a + x[1], 0)}`, 'pri', R.t) : '',
            treFuoriPuo(R) ? btn('treF', 'Mi chiamo fuori', 'sm', 'chiedi') : '',
          )
      : '',
    acc = R.acc.length
      ? `<div class="tavacc">${R.acc.map(([k, x, p]) => `<p>${av(R.po[k])}<span><b>${N(R.po[k])}</b><small>${x}</small></span><b class="cifre">+${p}</b></p>`).join('')}</div>`
      : '';
  return `${sopra}${R.p === 'presa' ? '' : manoTv(R, R.p === 'scarta' ? 'treS' : 'treG', treOrdine(R.mani[R.t]), R.p === 'scarta' ? undefined : treLecite(R))}${tasti}${acc}${partita}`;
};
const treQuanti = () => [2, 3, 4, 5].filter(n => n <= Math.max(2, here().length));
// a perdere si gioca da 3 a 5: in 5 è l'unico modo, in 2 non si può
const trePerde = (n = G.tressette.quanti()) => n === 5 || (n > 2 && !!sceltaT('tressette', 'pe'));

const treTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano le carte. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id),
    punti = Array.from({ length: lati(R) }, (_, x) => `${chiLato(R, x)} ${R.tot[x]}`).join(', ');
  if (R.s === 'fine') {
    const l = k < 0 ? R.tifo[id] : latoT(R, k),
      V = [R.vince].flat();
    return attendi(
      V.includes(l)
        ? 'Hai vinto!'
        : `${R.cop || V.length > 1 ? 'Vincono' : 'Vince'} ${R.cop ? chiLato(R, V[0]) : names(V.map(x => R.po[x]))}`,
      `${punti}.`,
    );
  }
  if (R.p === 'conta' || R.p === 'dopo') return attendi('Si contano i punti', 'Guarda la TV.');
  const mostra =
      R.nuova &&
      R.re.sco &&
      R.nuova.flatMap((c, j) => (j !== k && c != null ? [`${name(R.po[j])} ha pescato ${Mazzo.il(c)}`] : [])).join('. '),
    comune = {
      m: mazzoIt(),
      g: ['tressette', G.tressette.c],
      tav: R.tav.map(([j, c]) => [c, name(R.po[j])]),
      tx:
        mostra ||
        (R.p === 'scarta'
          ? R.t === k
            ? 'La prende chi fa l’ultima presa'
            : `${name(R.po[R.t])} mette via una carta`
          : R.t === k
            ? 'Cominci tu: gioca la carta che vuoi'
            : `Comincia ${name(R.po[R.t])}`),
      aiuto: R.pe ? 'tressettep' : 'tressette',
      ar: { acc: R.re.acc, seg: R.cop && R.re.seg ? 1 : 0 },
    },
    accusa = R.acc.at(-1),
    segno = R.sg && `${name(R.po[R.sg.k])}: «${TRE_SEGNI[R.sg.s]}»`;
  if (k < 0) return pubblicoTel(R, id, { ...comune, t: `Tocca a ${name(R.po[R.t])}`, s: 'Guarda la TV.' });
  const H = treOrdine(R.mani[k]),
    mio = R.t === k && R.p !== 'presa',
    chiave = `tr${R.id}.${R.nr}.${R.mosse}.${R.acc.length}`,
    pronte =
      !R.pe && R.re.acc !== 2 && !R.giro && !R.acc.some(x => x[0] === k) && R.mani[k].length === (R.po.length === 3 ? 13 : 10)
        ? treCombo(H)
        : [],
    base = { ...comune, v: 'mano', h: H };
  if (!mio)
    return {
      ...base,
      k: chiave,
      t: R.p === 'presa' ? (R.ult[0] === k ? 'Prendi tu!' : `Prende ${name(R.po[R.ult[0]])}`) : `Tocca a ${name(R.po[R.t])}`,
      s:
        segno ||
        (pronte.length ? `Puoi accusare: ${pronte[0][0]}` : !R.giro && accusa ? `${name(R.po[accusa[0]])}: ${accusa[1]}` : ''),
      ...(pronte.length && !segno ? { sp: 1 } : {}),
      lib: 1,
    };
  if (R.p === 'scarta')
    return {
      ...base,
      k: chiave,
      t: 'Metti via una carta',
      fai: 'Metti via',
      na: 'treS',
      o: H.map(c => [c, '']),
    };
  if (R.fuo === R.mosse)
    return {
      v: 'parola',
      k: chiave + 'f',
      t: 'Ti chiami fuori?',
      w: `Avete già ${R.serve} punti?`,
      s: 'Se il conto è sbagliato si perde la partita.',
      b: [
        ['treF', 'si', 'Sono fuori', 'pri'],
        ['treF', 'no', 'No, continuo', ''],
      ],
      tu: 1,
    };
  const L = treLecite(R),
    A = treAccuse(R),
    segni = R.cop && R.re.seg && !R.tav.length && H.length > 1,
    b = [];
  if (A.length) b.push(['treA', k, `Accusa +${A.reduce((a, x) => a + x[1], 0)}`, 'ok']);
  else if (treFuoriPuo(R)) b.push(['treF', 'chiedi', 'Mi chiamo fuori', '']);
  return {
    ...base,
    k: chiave,
    t: 'Tocca a te',
    s: segno || (A.length ? A.map(x => x[0]).join('. ') : ''),
    ...(A.length && !segno ? { sp: 1 } : {}),
    na: 'treG',
    o: L.flatMap(c => [[c, ''], ...(segni ? treSegni(R, c).map(x => [`${c}|${x}`, '']) : [])]),
    ...(segni ? { sgn: Object.entries(TRE_SEGNI) } : {}),
    ...(R.nuova?.[k] != null && !R.tav.length ? { alza: R.nuova[k] } : {}),
    b,
  };
};

G.tressette = {
  n: 'Tressette',
  min: 2,
  prep: 1,
  prepT: () => dopoT('tressette', G.tressette.quanti() === 4 && !trePerde()),
  telefoni: 1,
  sub: 'Si risponde al seme',
  cerca: 'carte napoletane piacentine coppie buongioco napoletana busso striscio volo a perdere traversone',
  ic: 'tressette',
  c: '#1e6a5a',
  get mazzo() {
    return mazzoIt();
  },
  parola: 'carte',
  tv: 'Le carte in mano sul telefono, il tavolo sulla TV.',
  tempi: { s: 'Per giocare una carta', L: [15, 30, 60], base: 30 },
  base: {
    n: () => {
      const v = veri().filter(p => !p.off).length;
      return v > 3 ? 4 : v === 3 ? 3 : 2;
    },
    m: 21,
    // in 3, ognuno per sé, il gioco documentato è quello a perdere
    pe: () => (G.tressette.quanti() === 3 ? 1 : 0),
    acc: 0,
    seg: 1,
    cap: 0,
    mon: 1,
    fu: 1,
    pri: 0,
    sco: 1,
  },
  how: [
    'Dieci carte a testa sul telefono. Uno comincia con la carta che vuole; gli altri devono rispondere con lo stesso seme, se ce l’hanno. Se no giocano quello che vogliono.',
    'Prende la carta più alta del primo seme. Dalla più forte: 3, 2, asso, re, cavallo, fante, 7, 6, 5, 4. Chi prende comincia il giro dopo.',
    'L’asso vale 1 punto; 3, 2 e figure un terzo l’uno; l’ultima presa 1 punto. Ogni mano sono 11 punti: vince chi arriva per primo al traguardo scelto.',
    'In 4 si gioca a coppie, uno di fronte all’altro. In 2 si pesca dal mazzo dopo ogni presa. In 3 e in 5 si gioca di solito a perdere: vince chi fa meno punti.',
    'Al primo giro si accusa: tre assi, tre 2 o tre 3 valgono 3 punti; tutti e quattro 4; asso, 2 e 3 dello stesso seme 3. Chi non lo dice in tempo li perde.',
    'A coppie chi comincia il giro può dare un segnale. Busso: gioca la tua più alta. Striscio: ne ho altre, basse. Volo: di questo seme non ne ho più.',
    'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
    'Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince la partita, 1 a chi ha tifato giusto.',
  ],
  quanti: () => {
    const L = treQuanti();
    return Math.max(...L.filter(n => n <= sceltaT('tressette', 'n')), 2);
  },
  opz: () => {
    const n = G.tressette.quanti(),
      pe = trePerde(n),
      m = sceltaT('tressette', 'm');
    return [
      [
        'Al tavolo',
        {
          2: 'Uno contro uno, con il mazzo da cui si pesca',
          3: `Ognuno per sé, ${pe ? 'a perdere' : 'a vincere'}`,
          4: pe ? 'Ognuno per sé, a perdere' : 'A coppie, due contro due',
          5: 'Ognuno per sé, a perdere',
        }[n],
        seg(
          'tavS',
          treQuanti().map(x => [`tressette|n|${x}`, `In ${x}`]),
          `tressette|n|${n}`,
        ),
      ],
      [
        'Quanto si gioca',
        pe ? `Quando uno arriva a ${m} si finisce: vince chi ne ha meno` : `Vince chi arriva a ${m}. Ogni mano sono 11 punti`,
        segT('tressette', 'm', [
          [11, 'A 11'],
          [21, 'A 21'],
          [31, 'A 31'],
          [41, 'A 41'],
        ]),
      ],
      ...(n === 3 || n === 4
        ? [
            [
              'Come si vince',
              pe
                ? 'Le regole si rovesciano: chi prende punti va male'
                : n === 3
                  ? 'Ognuno per sé, e vince chi ne prende di più'
                  : 'Il classico: vince chi ne prende di più',
              seg(
                'tavS',
                [
                  ['tressette|pe|0', 'A vincere'],
                  ['tressette|pe|1', 'A perdere'],
                ],
                `tressette|pe|${pe ? 1 : 0}`,
              ),
            ],
          ]
        : []),
      ...(pe
        ? []
        : [
            [
              'Le accuse',
              [
                'Regolamento: ognuno le dichiara al primo giro, e se se ne dimentica perde i punti',
                'Le dichiara il gioco da solo: nessuno se le dimentica',
                'Non valgono: contano solo le carte prese',
              ][sceltaT('tressette', 'acc')],
              segT('tressette', 'acc', [
                [0, 'Si dichiarano'],
                [1, 'Automatiche'],
                [2, 'No'],
              ]),
            ],
            ...(n === 4
              ? [
                  [
                    'I segnali',
                    sceltaT('tressette', 'seg')
                      ? 'Chi comincia il giro può dire «busso», «striscio» o «volo» al compagno'
                      : 'Si gioca muti, come i più bravi',
                    segT('tressette', 'seg', [
                      [1, 'Sì'],
                      [0, 'Muti'],
                    ]),
                  ],
                ]
              : []),
            [
              'Il cappotto',
              [
                'Chi prende tutto vince subito la partita',
                'Chi lo subisce perde anche i punti delle accuse',
                'Vale come una mano normale',
              ][sceltaT('tressette', 'cap')],
              segT('tressette', 'cap', [
                [0, 'Vince tutto'],
                [1, 'Toglie le accuse'],
                [2, 'Normale'],
              ]),
            ],
            [
              'Chiamarsi fuori',
              sceltaT('tressette', 'fu')
                ? `Chi pensa di avere già ${m} punti può fermare il gioco. Se sbaglia il conto perde`
                : 'Si gioca sempre fino all’ultima carta',
              segT('tressette', 'fu', [
                [1, 'Si può'],
                [0, 'No'],
              ]),
            ],
            ...(n === 3
              ? []
              : [
                  [
                    'Chi non ha neanche un punto in mano',
                    sceltaT('tressette', 'mon') ? 'La mano va a monte e si ridanno le carte' : 'Si gioca lo stesso',
                    segT('tressette', 'mon', [
                      [1, 'Si ridanno'],
                      [0, 'Si gioca'],
                    ]),
                  ],
                ]),
          ]),
      ...(n === 4
        ? [
            [
              'Chi comincia',
              sceltaT('tressette', 'pri')
                ? 'La prima mano la comincia chi ha il 4 di denari'
                : 'Chi sta dopo il mazziere, come nel regolamento',
              segT('tressette', 'pri', [
                [0, 'Dopo il mazziere'],
                [1, 'Il 4 di denari'],
              ]),
            ],
          ]
        : []),
      ...(n === 2
        ? [
            [
              'La carta pescata',
              sceltaT('tressette', 'sco') ? 'Si fa vedere all’altro, come nel regolamento' : 'La vede solo chi la pesca',
              segT('tressette', 'sco', [
                [1, 'Si mostra'],
                [0, 'Resta coperta'],
              ]),
            ],
          ]
        : []),
      ...rigaMazzo(),
    ];
  },
  init: R => {
    Mazzo.prendi(mazzoIt());
    const n = G.tressette.quanti();
    R.pe = trePerde(n);
    siSiede(R, n, n === 4 && !R.pe);
  },
  via: R => {
    const n = R.po.length;
    Object.assign(R, {
      nr: -1,
      tot: Array(lati(R)).fill(0),
      serve: sceltaT('tressette', 'm'),
      re: Object.fromEntries(TRE_RE.map(k => [k, sceltaT('tressette', k)])),
      vince: null,
      tifaOk: 1,
    });
    R.primo = R.primo == null ? rnd(n) : (R.primo + 1) % n;
    R.maz = (R.primo + n - 2) % n;
    treMano(R);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, treLato(R))),
  scena: treScena,
  dopo: R => {
    Panno.monta(R);
    if (R.p === 'conta' && R.f) {
      R.f = 0;
      Panno.box?.querySelectorAll('[data-conta]').forEach(sali);
    }
  },
  tel: (R, id) => prestito(R, id, i => treTel(R, i)),
  uscito: R => {
    if (R.s === 'set') return tavUscito(R);
    if (R.s === 'gioco' && ['tira', 'scarta'].includes(R.p) && !R.po.every(robot) && robot(R.po[R.t]) && left() > 2) treTurno(R);
  },
  decide: ['tira', 'scarta'],
  senza: R => G.tressette.decide.includes(R.p) && toccaT(R),
  end: R => {
    if (R.p === 'presa') return treRaccogli(R);
    if (R.p === 'conta') return treContati(R);
    if (R.p === 'dopo') return treMano(R);
    if (!robot(R.po[R.t])) say('Tempo scaduto: ha giocato il computer');
    if (R.p === 'scarta') return treScarta(R, trePensa(R));
    treAccusa(R);
    // il computer il conto lo sa fare
    if (robot(R.po[R.t]) && treFuoriPuo(R) && treHa(R, latoT(R, R.t)) >= R.serve) return treFuori(R);
    const c = trePensa(R);
    treGioca(R, c, robot(R.po[R.t]) ? treSegnaPensa(R, c) : '');
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  treG: v => {
    const [c, s] = String(v).split('|');
    treGioca(S.R, +c, s);
  },
  treS: c => treScarta(S.R, +c),
  treA: k => S.R.t === +k && treAccusa(S.R),
  treF: v => {
    if (v === 'si') return S.R.fuo === S.R.mosse && treFuori(S.R);
    S.R.fuo = v === 'chiedi' && treFuoriPuo(S.R) ? S.R.mosse : null;
  },
  treN: () => S.R.s === 'gioco' && S.R.p === 'dopo' && treMano(S.R),
});
