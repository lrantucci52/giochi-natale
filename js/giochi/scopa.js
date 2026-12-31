// Gioco: Scopa (in 2, 3, 4 a coppie o 6 a squadre) e Scopone (in 4 a coppie). Un motore solo: cambia come si danno le carte.
// Chi si siede e i punti finali: js/tv/tavolo.js. Le regole vengono da pagat.com (scopa) e dalla federazione, FIGS (scopone).
// In una mano: R.mz il mazzo, R.mani, R.tav le carte in tavola e R.sl il posto di ognuna, R.prese le carte prese da ogni lato, R.sco le
// carte che hanno fatto scopa, lato per lato, R.ult il posto di chi ha preso per ultimo, R.gi la giocata in corso { k, c, pr, sc }.
// R.p: 'tira' tocca a R.t, 'presa' si vede che cosa prende, 'resto' le carte rimaste vanno a chi ha preso per ultimo, 'conta', 'dopo'.
// R.re le regole scelte prima: as asso piglia tutto (1 senza scopa, 2 con), nap napola, rb re bello, ul scopa anche con l'ultima carta.
const SCO_PRIMI = [16, 12, 13, 14, 15, 18, 21, 10, 10, 10],
  SCO_RE = ['as', 'nap', 'rb', 'ul'],
  SCO_SETTE = 6, // il sette di denari
  SCO_REBELLO = 9,
  // i posti in tavola, dal centro verso i lati: [colonna, riga]
  SCO_POSTI = [0, 1, -1, 2, -2, 3, -3].flatMap(x => [
    [x, 0],
    [x, 1],
  ]);
const scoNumeri = L =>
  [...L]
    .sort((a, b) => (b % 10) - (a % 10))
    .map(c => Mazzo.NUM[c % 10].toLowerCase())
    .reduce((t, x, i, a) => t + (i ? (i === a.length - 1 ? ' e ' : ', ') : '') + x, '');
// dopo «prende»: «un re», «sette e tre»
const scoChe = L => (L.length > 1 ? '' : 'un ') + scoNumeri(L);
/* CHE COSA PRENDE. Tutti i modi, ognuno una lista di carte: se c'è una carta uguale si prende quella, se no le somme */
const scoSomme = (tav, v) => {
  const L = [],
    cerca = (i, manca, pr) => {
      if (!manca) return pr.length > 1 && L.push(pr);
      for (let j = i; j < tav.length; j++) {
        const n = Mazzo.num(tav[j]);
        if (n <= manca) cerca(j + 1, manca - n, [...pr, tav[j]]);
      }
    };
  cerca(0, v, []);
  return L;
};
const scoModi = (R, c, tav = R.tav) => {
  const uguali = tav.filter(x => x % 10 === c % 10);
  if (uguali.length) return uguali.map(x => [x]);
  if (R.re.as && c % 10 === 0) return tav.length ? [[...tav]] : [];
  return scoSomme(tav, Mazzo.num(c));
};
// è l'ultima carta di tutta la mano, quella del mazziere
const scoUltima = R => !R.mz.length && R.mani.reduce((a, H) => a + H.length, 0) === 1;
const scoFaScopa = (R, c, pr, tav = R.tav, ultima = scoUltima(R)) =>
  pr.length > 0 && pr.length === tav.length && !(ultima && !R.re.ul) && !(R.re.as === 1 && c % 10 === 0);
// perché prende quelle carte: lo legge chi sta per giocare
const scoPerche = (R, c, M = scoModi(R, c)) => {
  if (!M.length) return R.tav.length ? 'Non prende niente: resta in tavola' : 'La tavola è vuota: resta lì';
  const n = Mazzo.NUM[c % 10].toLowerCase();
  if (M.length > 1)
    return M[0].length === 1
      ? `Ci sono ${M.length} carte uguali: se ne prende una`
      : `Si può prendere in ${M.length} modi: scegli`;
  if (scoFaScopa(R, c, M[0])) return 'Prende tutto: è scopa!';
  if (M[0].length === R.tav.length) {
    if (scoUltima(R) && !R.re.ul) return 'Prende tutto, ma con l’ultima carta non è scopa';
    if (R.re.as === 1 && c % 10 === 0) return 'Prende tutto, ma con l’asso non è scopa';
  }
  if (M[0].length === 1 && (scoSomme(R.tav, Mazzo.num(c)).length || (R.re.as && c % 10 === 0)))
    return `C’è un ${n} in tavola: si prende solo quello`;
  return `Prende ${scoChe(M[0])}`;
};
/* che cosa giocherebbe il computer: le sue carte, quelle in tavola e quelle già passate, mai le mani degli altri */
const scoVale = (R, c) =>
  0.07 +
  (c < 10 ? 0.2 : 0) +
  (c === SCO_SETTE ? 1 : 0) +
  ({ 6: 0.35, 5: 0.14, 0: 0.1 }[c % 10] || 0) +
  (R.re.rb && c === SCO_REBELLO ? 1 : 0) +
  (R.re.nap && c < 3 ? 0.4 : 0);
const scoPensa = (R, k = R.t) => {
  const H = R.mani[k],
    n = R.po.length,
    viste = new Set([...R.prese.flat(), ...R.tav, ...H]),
    restano = Array.from({ length: 10 }, (_, v) => [0, 1, 2, 3].map(s => s * 10 + v).filter(c => !viste.has(c))),
    ignote = 40 - viste.size,
    dopo = R.mani[(k + 1) % n].length || (R.mz.length ? 3 : 0),
    fine = !R.mz.length && R.mani.reduce((a, L) => a + L.length, 0) <= n + 1,
    vale = L => L.reduce((a, c) => a + scoVale(R, c), 0);
  let m = null;
  for (const c of H) {
    const M = scoModi(R, c);
    for (const [i, pr] of (M.length ? M : [[]]).entries()) {
      const resta = pr.length ? R.tav.filter(x => !pr.includes(x)) : [...R.tav, c],
        sc = scoFaScopa(R, c, pr),
        // il meglio che può fare chi viene dopo, con ogni carta che potrebbe avere
        rischi = restano
          .flatMap((L, v) => {
            if (!L.length || !dopo) return [];
            const bene = Math.max(
              0,
              ...scoModi(R, L[0], resta).map(q => vale(q) + scoVale(R, L[0]) + (scoFaScopa(R, L[0], q, resta, false) ? 1 : 0)),
            );
            return bene ? [[bene, 1 - (1 - L.length / ignote) ** dopo]] : [];
          })
          .sort((a, b) => b[0] - a[0]);
      let libero = 1,
        rischio = 0;
      for (const [b, p] of rischi) {
        rischio += libero * p * b;
        libero *= 1 - p;
      }
      const voto =
        (pr.length ? vale(pr) + scoVale(R, c) + (sc ? 1 : 0) : -scoVale(R, c) * 0.4) -
        rischio * 0.85 +
        (fine && pr.length ? vale(resta) * 0.6 : 0) -
        // un asso che piglia tutto si tiene per quando serve
        (R.re.as && c % 10 === 0 && pr.length < 3 ? 0.35 : 0);
      if (!m || voto > m.voto) m = { voto, c, i };
    }
  }
  return m;
};
/* la mano */
const scoDai = (R, q) => {
  const n = R.po.length;
  R.nuove = {};
  for (let j = 0; j < q; j++)
    for (let i = 0; i < n; i++) {
      const k = (R.maz + 1 + i) % n,
        c = R.mz.pop();
      R.mani[k].push(c);
      R.nuove[c] = scoArriva(R, i, j, q);
    }
  R.giro++;
  mischia(Math.min(24, q * n), 0.07);
};
// dopo quanto arriva la carta j di chi è il posto i dopo il mazziere: una alla volta, o cinque alla volta se sono tante
const scoArriva = (R, i, j, q) =>
  q > 3 ? 0.25 + (Math.floor(j / 5) * R.po.length + i) * 0.22 + (j % 5) * 0.035 : 0.3 + (j * R.po.length + i) * 0.08;
const scoDura = R => Math.max(0, ...Object.values(R.nuove || {})) + 0.5;
const scoTanti = R => (R.g === 'scopa' ? 3 : R.x10 ? 10 : 9);
const scoMano = R => {
  const n = R.po.length,
    q = scoTanti(R),
    in4 = !R.x10;
  R.nr++;
  R.maz = (R.maz + 1) % n;
  Object.assign(R, {
    p: 'tira',
    f: 0,
    giro: 0,
    prese: Array.from({ length: lati(R) }, () => []),
    sco: Array.from({ length: lati(R) }, () => []),
    ult: null,
    fresche: null,
    gi: null,
    sce: null,
    voci: null,
    vinta: null,
    mosse: 0,
  });
  // con tre o quattro re in tavola non si potrebbe quasi giocare: si ridanno le carte, e il mazziere è lo stesso
  for (let volte = 0; ; volte++) {
    R.mz = mix(Array.from({ length: 40 }, (_, c) => c));
    R.tav = in4 ? R.mz.splice(-4) : [];
    if (R.tav.filter(c => c % 10 === 9).length < 3) break;
    if (!volte) say('Tre re in tavola: carte ridate');
  }
  R.sl = Object.fromEntries(R.tav.map((c, i) => [c, i]));
  R.mani = Array.from({ length: n }, () => []);
  scoDai(R, q);
  R.t = (R.maz + 1) % n;
  scoTurno(R, 1);
};
const scoTurno = (R, dato) => {
  R.sce = null;
  toccaT(R, dato && !calm ? scoDura(R) + 1.2 : undefined);
  if (dato && !calm && !robot(R.po[R.t])) R.end += scoDura(R) * 1000;
};
const scoGioca = (R, c, i) => {
  const k = R.t,
    j = R.mani?.[k]?.indexOf(c);
  if (!['scopa', 'scopone'].includes(R.g) || R.s !== 'gioco' || R.p !== 'tira' || !(j >= 0)) return;
  const M = scoModi(R, c),
    pr = M[M.length > 1 ? i : 0] || [];
  // con più modi di prendere sceglie la persona
  if (M.length > 1 && !M[i]) return void (R.sce = R.sce === c ? null : c);
  const sc = scoFaScopa(R, c, pr);
  R.mani[k].splice(j, 1);
  R.mosse++;
  R.nuove = null;
  R.gi = { k, c, pr, sc };
  cartaGiu();
  if (!pr.length) {
    R.tav.push(c);
    R.sl[c] = SCO_POSTI.findIndex((_, x) => !R.tav.some(y => R.sl[y] === x));
    return scoAvanti(R);
  }
  R.p = 'presa';
  if (sc) {
    rullo(0.35);
    [0, 1, 2, 3].forEach(x => beep([523, 659, 784, 1047][x], 0.22, 'triangle', 0.24, 0.5 + x * 0.09));
  } else if ([c, ...pr].includes(SCO_SETTE)) beep(880, 0.25, 'triangle', 0.2, 0.5);
  clock(sc ? 2.9 : 1.9);
};
const scoRaccogli = R => {
  if (R.p !== 'presa') return;
  const { k, c, pr, sc } = R.gi,
    l = latoT(R, k);
  R.prese[l].push(...pr, c);
  R.fresche = [l, pr.length + 1];
  if (sc) R.sco[l].push(c);
  R.tav = R.tav.filter(x => !pr.includes(x));
  R.ult = k;
  fruscio(0.05, 0.6, 0.18, 1500);
  scoAvanti(R);
};
const scoAvanti = R => {
  R.mosse++;
  // il tifo si chiude dopo un terzo della prima mano, quando ancora non si capisce chi vince
  if (R.nr || R.prese.flat().length + R.tav.length > 14) R.tifaOk = 0;
  R.t = (R.t + 1) % R.po.length;
  if (R.mani.some(H => H.length)) {
    R.p = 'tira';
    return scoTurno(R);
  }
  if (R.mz.length) {
    scoDai(R, 3);
    if (!R.mz.length) say('Il mazzo è finito: ultime tre carte');
    R.p = 'tira';
    return scoTurno(R, 1);
  }
  R.gi = null;
  if (!R.tav.length) return scoConta(R);
  R.p = 'resto';
  clock(2.4);
};
const scoResto = R => {
  if (R.p !== 'resto') return;
  if (R.ult != null) R.prese[latoT(R, R.ult)].push(...R.tav);
  R.tav = [];
  scoConta(R);
};
/* IL CONTO: una voce per riga { t, v: che cosa ha ogni lato, p: i punti, pari } */
const scoPrimiera = L =>
  [0, 1, 2, 3].map(s =>
    L.filter(c => Mazzo.seme(c) === s).reduce((m, c) => (m == null || SCO_PRIMI[c % 10] > SCO_PRIMI[m % 10] ? c : m), null),
  );
// asso, due e tre di denari, e poi quelli in fila
const scoNapola = L => {
  let n = 0;
  while (n < 10 && L.includes(n)) n++;
  return n < 3 ? 0 : n;
};
const scoVoci = (prese, sco, re) => {
  const piu = v => {
      const m = Math.max(...v),
        uno = m > 0 && v.filter(x => x === m).length === 1;
      return { v, p: v.map(x => (uno && x === m ? 1 : 0)), pari: !uno };
    },
    chi = c => ({ v: prese.map(L => (L.includes(c) ? 1 : 0)), p: prese.map(L => (L.includes(c) ? 1 : 0)) }),
    pri = prese.map(scoPrimiera),
    // a chi manca un seme la primiera non spetta
    tot = pri.map(P => (P.includes(null) ? 0 : P.reduce((a, c) => a + SCO_PRIMI[c % 10], 0))),
    nap = prese.map(scoNapola),
    voci = [
      { t: 'Carte', ...piu(prese.map(L => L.length)) },
      { t: 'Denari', ...piu(prese.map(L => L.filter(c => c < 10).length)) },
      { t: 'Settebello', k: 'una', ...chi(SCO_SETTE) },
      ...(re.rb ? [{ t: 'Re bello', k: 'una', ...chi(SCO_REBELLO) }] : []),
      { t: 'Primiera', k: 'primiera', pri, ...piu(tot) },
      ...(re.nap ? [{ t: 'Napola', v: nap, p: nap }] : []),
      { t: 'Scope', v: sco.map(L => L.length), p: sco.map(L => L.length) },
    ];
  return voci;
};
const scoConta = R => {
  R.p = 'conta';
  R.f = 1;
  R.gi = null;
  R.voci = scoVoci(R.prese, R.sco, R.re);
  R.punti = R.prese.map((_, l) => R.voci.reduce((a, x) => a + x.p[l], 0));
  const m = Math.max(...R.punti);
  R.vinta = R.punti.flatMap((p, l) => (p === m ? [l] : []));
  if (!calm) R.voci.forEach((_, i) => beep(440 + i * 55, 0.12, 'triangle', 0.14, 0.5 + i * SCO_PASSO));
  clock(calm ? 0.5 : 1.6 + R.voci.length * SCO_PASSO);
};
const SCO_PASSO = 0.75;
const scoContati = R => {
  if (R.p !== 'conta') return;
  R.p = 'dopo';
  R.tot = R.tot.map((x, i) => x + R.punti[i]);
  // con tutti e dieci i denari la napola vince la partita
  R.tutti = R.re.nap ? R.prese.findIndex(L => scoNapola(L) === 10) : -1;
  if (R.tutti >= 0) return tavPremia(R, R.tutti);
  const m = Math.max(...R.tot),
    primi = R.tot.flatMap((x, i) => (x === m ? [i] : []));
  if (m >= R.serve && primi.length === 1) return tavPremia(R, primi[0]);
  good();
  clock(16);
};
/* il foglio dei punti, sul panno: una riga alla volta */
const scoFoglio = (R, t) => {
  const n = lati(R),
    u = Math.min(t.w / (n > 2 ? 104 : 92), t.h / ((R.voci.length > 5 ? 74 : 62) + (n > 2 ? 7 : 0))),
    riga = (x, i) =>
      `<div class="scoriga ${x.k || ''}" style="--rr:${(0.35 + i * SCO_PASSO).toFixed(2)}s"><span>${x.t}${x.pari ? `<small>${Math.max(...x.v) ? 'pari, niente' : 'nessuno'}</small>` : ''}</span>${x.v
        .map(
          (v, l) =>
            `<div class="${x.p[l] ? 'suo' : ''}">${
              x.k === 'primiera'
                ? `<i>${x.pri[l]
                    .map((c, s) =>
                      c == null
                        ? `<u class="manca">${Mazzo.semino(s)}<small>0</small></u>`
                        : `<u>${Mazzo.faccia(c, mazzoIt())}<small>${SCO_PRIMI[c % 10]}</small></u>`,
                    )
                    .join('')}</i>`
                : ''
            }<b class="cifre">${x.k === 'una' ? (v ? 'Sì' : '') : x.k === 'primiera' && !v ? '' : v}</b>${x.p[l] ? `<em class="cifre">+${x.p[l]}</em>` : ''}</div>`,
        )
        .join('')}</div>`;
  return `<div class="scofoglio ${n > 2 ? 'stretto' : ''} ${u < 5 ? 'minimo' : ''}" style="width:${t.w}px;height:${t.h}px;--u:${u.toFixed(2)}px;--n:${n}"><div class="scoriga testa"><span></span>${R.voci[0].v
    .map((_, l) => `<div><span class="facce">${delLato(R, l).map(av).join('')}</span><b>${esc(chiLato(R, l))}</b></div>`)
    .join(
      '',
    )}</div>${R.voci.map(riga).join('')}<div class="scoriga totale" style="--rr:${(0.35 + R.voci.length * SCO_PASSO).toFixed(2)}s"><span>In tutto</span>${R.punti
    .map(p => `<div><b class="cifre">${p}</b></div>`)
    .join('')}</div></div>`;
};
/* il tavolo */
const scoScena = (R, t) => {
  const n = R.po.length,
    ch = Math.min(t.h * 0.215, t.w * 0.165),
    c = ch * Mazzo.FORMA[mazzoIt()],
    sm = n > 4 ? 0.52 : n > 3 ? 0.46 : 0.62, // in quattro contano le carte in tavola: quelle in mano sono coperte
    cx = t.w / 2,
    cy = t.h / 2,
    carte = [],
    pezzi = [];
  if (R.voci)
    return {
      c,
      carte: R.prese.flatMap((L, l) =>
        L.map(x => ({ id: x, c: x, x: t.w * (l + 1) * (1 / (lati(R) + 1)), y: -ch, s: sm, giu: 1, o: 0 })),
      ),
      pezzi: [{ id: 'foglio', x: 0, y: 0, h: scoFoglio(R, t) }],
    };
  const apre = !R.mosse,
    mz = { 2: [0.12, 0.5], 3: [0.15, 0.78], 4: [0.17, 0.2], 6: [0.12, 0.5] }[n],
    mx = mz[0] * t.w,
    my = mz[1] * t.h,
    daMazzo = R.g === 'scopa' ? { x: mx, y: my, r: 0, s: 0.86, giu: 1 } : { x: cx, y: cy, r: 0, s: 0.86, giu: 1 },
    gi = R.p === 'presa' ? R.gi : null,
    tanti = scoTanti(R),
    S0 = Array.from({ length: n }, (_, i) =>
      sedia(t, n, i, {
        alta: ch * sm,
        larga: c * sm,
        carte: Math.max(1, R.mani[i].length),
        stretta: tanti > 3 ? 0.27 : 0.5,
        piedi: piediT(t, n),
      }),
    );
  S0.forEach((q, i) => {
    const tocca = R.p === 'tira' && R.t === i,
      prende = gi?.k === i || (R.p === 'resto' && R.ult === i);
    pezzi.push(inSedia(R, n, i, q, { tocca, prende }));
    R.mani[i].forEach((x, j) =>
      carte.push({ id: x, ...q.mano(j), s: sm, giu: 1, z: 10 + j, da: daMazzo, rit: R.nuove?.[x] ?? 0 }),
    );
  });
  R.mz.forEach((x, i) => carte.push({ id: x, x: mx - i * 0.35, y: my - i * 0.5, s: 0.86, giu: 1, z: 3, k: 'nel', da: daMazzo }));
  if (R.mz.length) pezzi.push({ id: 'n', x: mx - c * 0.2, y: my + ch * 0.55, k: 'nmazzo', h: `${R.mz.length} carte`, z: 4 });
  // le carte in tavola: ognuna tiene il suo posto finché qualcuno non la prende
  const col = R.tav.map(x => SCO_POSTI[R.sl[x]][0]),
    mezzo = col.length ? (Math.min(...col) + Math.max(...col)) / 2 : 0,
    larghe = col.length ? Math.max(...col) - Math.min(...col) + 1 : 1,
    libera = t.w - 2 * (7.9 * t.rem + ch * sm + c * 0.4),
    // sul telefono in verticale tra chi sta ai lati non c'è posto: una fila sopra e una sotto, con carte più grandi
    alta = t.w < t.h * 0.9,
    s = alta
      ? Math.min(1.4, (t.w * (n > 2 ? 0.55 : 0.66)) / (larghe * c * 1.1))
      : Math.min(
          1,
          n === 2 ? 1 : libera / (larghe * c * 1.1),
          n > 3 ? (S0[0].mano(0).y - cy - (ch * sm) / 2 - 0.4 * t.rem) / (ch * 1.06) : 1,
        ), // tra chi sta sopra e chi sta sotto
    dove = x => {
      const [a, b] = SCO_POSTI[R.sl[x]];
      return [cx + (a - mezzo) * c * 1.1 * s, cy + (b - 0.5) * (alta && n > 2 ? t.h * 0.39 : ch * 1.06 * s)];
    };
  R.tav.forEach((x, i) => {
    const [X, Y] = dove(x),
      va = gi?.pr.includes(x);
    carte.push({
      id: x,
      c: x,
      x: X,
      y: Y,
      r: ((x * 37) % 7) - 3,
      s,
      z: va ? 34 : 20 + i,
      k: gi ? (va ? 'vince' : 'perde') : R.p === 'resto' ? 'vince' : '',
      v: 0.42,
      da: daMazzo,
      rit: apre && R.nuove && i < 4 ? scoDura(R) - 0.2 + i * 0.12 : 0,
    });
  });
  // la carta che prende si appoggia sulla prima che porta via
  if (gi) {
    const [X, Y] = dove(gi.pr[0]);
    carte.push({ id: gi.c, c: gi.c, x: X + c * 0.24 * s, y: Y + ch * 0.2 * s, r: 5, s, z: 40, k: 'vince', v: 0.42 });
    // la scritta sta accanto alle carte prese; se non c'è posto, sopra
    const posto = cx + (larghe / 2) * c * 1.1 * s + 9.5 * t.rem,
      accanto = posto + 9 * t.rem < t.w - (n > 2 ? ch * sm + 6 * t.rem : 0);
    if (gi.sc)
      pezzi.push({
        id: `sc${R.mosse}`,
        x: accanto ? posto : cx,
        y: cy,
        k: 'segno',
        h: '<span class="scopafatta">Scopa!</span>',
        z: 80,
      });
  }
  // le carte prese: si disegnano solo le ultime, così il mucchietto non dice quante sono. Quelle delle scope restano scoperte, di traverso
  R.prese.forEach((L, l) => {
    const q = S0[l],
      m = q.mucchio;
    R.sco[l].forEach((x, f) =>
      carte.push({
        id: x,
        c: x,
        x: m.x + q.ny * c * sm * (0.5 + f * 0.24),
        y: m.y - q.nx * c * sm * (0.5 + f * 0.24),
        r: m.r + 90,
        s: sm * 0.86,
        z: 5 - f * 0.1,
      }),
    );
    // quelle appena prese arrivano sopra a quelle che c'erano
    L.filter(x => !R.sco[l].includes(x))
      .slice(-(3 + (R.fresche?.[0] === l ? R.fresche[1] : 0)))
      .reverse()
      .forEach((x, i) => {
        const j = i % 3;
        carte.push({
          id: x,
          c: x,
          x: m.x + [0, 1.5, -1][j],
          y: m.y - 2 + j,
          r: m.r + [2, -4, 3][j],
          s: sm * 0.86,
          giu: 1,
          z: 7 - i * 0.1,
          k: i > 2 ? 'sotto' : '',
        });
      });
  });
  return { c, carte, pezzi, apre };
};
const scoModoView = (R, c, i, pr) =>
  `<button class="scomodo" data-a="scoG" data-v="${c}|${i}" aria-label="Prendi ${pr.map(x => Mazzo.il(x)).join(' e ')}">${pr.map(x => Mazzo.faccia(x, mazzoIt())).join('')}</button>`;
const scoLato = R => {
  const conta = !!R.voci,
    n = lati(R),
    partita = `<div class="tavvinte tre"><small>${R.serve > 1 ? `Vince chi arriva a ${R.serve}` : 'Si gioca una mano'}</small>${Array.from(
      { length: n },
      (_, l) =>
        `<p><span>${esc(chiLato(R, l))}${tifoView(R, l)}${
          !conta && R.sco[l].length ? `<small>${R.sco[l].length} ${R.sco[l].length > 1 ? 'scope' : 'scopa'}</small>` : ''
        }</span>${R.p === 'dopo' ? `<em class="cifre">+${R.punti[l]}</em>` : ''}<b class="cifre">${R.tot[l]}</b></p>`,
    ).join('')}</div>`;
  if (R.s === 'fine')
    return `${big(`${R.cop ? 'Vincono' : 'Vince'} ${esc(chiLato(R, R.vince))}!`, 'l')}${
      R.tutti >= 0 ? mid('Tutti e dieci i denari: vale la partita', 'mu') : ''
    }${partita}${tavFine(R)}`;
  if (R.p === 'conta') return `${big('Contiamo i punti', 'l')}${partita}`;
  if (R.p === 'dopo') {
    const pari = R.serve <= Math.max(...R.tot);
    return `${big(pari ? 'Pari: un’altra mano' : 'Mano finita', 'l')}${partita}${btn('scoN', 'Prossima mano', 'pri')}`;
  }
  if (R.p === 'resto')
    return `<div class="tavturno">${av(R.po[R.ult])}<p><small>Le carte rimaste vanno a</small><b>${N(R.po[R.ult])}</b></p></div>${mid('Ha preso per ultimo', 'mu')}${partita}`;
  const id = R.po[R.t],
    gi = R.p === 'presa' && R.gi,
    sopra = gi
      ? `<div class="tavturno">${av(R.po[gi.k])}<p><small>${gi.sc ? 'Fa scopa' : `Prende ${scoChe(gi.pr)}`}</small><b>${N(R.po[gi.k])}</b></p>${gi.sc ? '<b class="cifre orat">+1</b>' : ''}</div>`
      : turnoT(R),
    // da soli davanti alla TV, senza telefono, la scelta è qui
    M = !gi && R.sce != null && sullaTv(id) && !manoSegreta(R) ? scoModi(R, R.sce) : [];
  return `${sopra}${gi ? '' : manoTv(R, 'scoG', scoOrdine(R.mani[R.t]))}${
    M.length > 1
      ? `${mid('Che cosa prendi?', 'mu')}<div class="scomodi">${M.map((pr, i) => scoModoView(R, R.sce, i, pr)).join('')}</div>`
      : ''
  }${partita}`;
};
const scoOrdine = L => [...L].sort((a, b) => (a % 10) - (b % 10) || a - b);

const scoTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano le carte. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id);
  if (R.s === 'fine') {
    const l = k < 0 ? R.tifo[id] : latoT(R, k);
    return attendi(
      l != null && l === R.vince ? 'Hai vinto!' : `${R.cop ? 'Vincono' : 'Vince'} ${chiLato(R, R.vince)}`,
      `${R.tot.map((p, x) => `${chiLato(R, x)} ${p}`).join(', ')}.`,
    );
  }
  if (R.voci) return attendi('Si contano i punti', 'Guarda la TV.');
  const gi = R.p === 'presa' && R.gi,
    comune = {
      m: mazzoIt(),
      g: [R.g, G[R.g].c],
      tav: R.tav.map(c => [c, '']),
      // le carte che sta prendendo qualcuno si accendono anche qui
      ...(gi ? { acc: gi.pr } : {}),
      tx: 'La tavola è vuota',
      aiuto: 'scopa',
      ar: { as: R.re.as, nap: R.re.nap, rb: R.re.rb },
    };
  if (k < 0) return pubblicoTel(R, id, { ...comune, t: `Tocca a ${name(R.po[R.t])}`, s: 'Guarda la TV.' });
  const H = scoOrdine(R.mani[k]),
    mio = R.t === k && R.p === 'tira',
    base = { ...comune, v: 'mano', h: H, k: `sc${R.id}.${R.nr}.${R.mosse}` };
  if (!mio)
    return {
      ...base,
      t: gi
        ? gi.sc
          ? gi.k === k
            ? 'Hai fatto scopa!'
            : `Scopa di ${name(R.po[gi.k])}`
          : gi.k === k
            ? 'Prendi tu!'
            : `Prende ${name(R.po[gi.k])}`
        : R.p === 'resto'
          ? 'Ultime carte'
          : `Tocca a ${name(R.po[R.t])}`,
      lib: 1,
    };
  const M = H.map(c => [c, scoModi(R, c)]);
  return {
    ...base,
    t: 'Tocca a te',
    na: 'scoG',
    o: M.flatMap(([c, L]) => [[c, ''], ...(L.length > 1 ? L.map((_, i) => [`${c}|${i}`, '']) : [])]),
    modi: Object.fromEntries(M.filter(([, L]) => L.length)),
    av: Object.fromEntries(M.map(([c, L]) => [c, scoPerche(R, c, L)])),
  };
};
const scoQuanti = () => [2, 3, 4, 6].filter(n => n <= Math.max(2, here().length));

// quello che Scopa e Scopone hanno uguale
const scoOpz = g => [
  [
    'Asso piglia tutto',
    [
      'L’asso prende solo un altro asso, come nel regolamento',
      'L’asso prende tutta la tavola, ma non è mai scopa. Se c’è già un asso prende solo quello',
      'L’asso prende tutta la tavola ed è scopa. Se c’è già un asso prende solo quello',
    ][sceltaT(g, 'as')],
    segT(g, 'as', [
      [0, 'No'],
      [1, 'Sì, senza scopa'],
      [2, 'Sì, ed è scopa'],
    ]),
  ],
  [
    'Napola',
    sceltaT(g, 'nap')
      ? 'Asso, 2 e 3 di denari: 3 punti, e 1 in più per ogni denaro in fila. Di solito si va a 21'
      : 'Asso, 2 e 3 di denari insieme non danno punti in più',
    segT(g, 'nap', [
      [0, 'Non vale'],
      [1, 'Vale'],
    ]),
  ],
  [
    'Re bello',
    sceltaT(g, 'rb') ? 'Il re di denari vale 1 punto, come il settebello' : 'Il re di denari è una carta come le altre',
    segT(g, 'rb', [
      [0, 'Non vale'],
      [1, 'Vale 1 punto'],
    ]),
  ],
];
const scoTraguardo = g => [
  'Quanto si gioca',
  sceltaT(g, 'm') > 1 ? `Vince chi arriva a ${sceltaT(g, 'm')} a fine mano` : 'Una mano e basta',
  segT(g, 'm', [
    [1, 'Una mano'],
    [11, 'A 11'],
    [16, 'A 16'],
    [21, 'A 21'],
  ]),
];
const scoGioco = {
  prep: 1,
  prepT: () => dopoT('scopa', G.scopa.quanti() > 3),
  telefoni: 1,
  c: '#a63d2f',
  get mazzo() {
    return mazzoIt();
  },
  parola: 'carte',
  tv: 'Le carte in mano sul telefono, la tavola sulla TV.',
  tempi: { s: 'Per giocare una carta', L: [15, 30, 60], base: 30 },
  via: R => {
    const n = R.po.length;
    Object.assign(R, {
      nr: -1,
      tot: Array(lati(R)).fill(0),
      serve: sceltaT(R.g, 'm'),
      x10: R.g === 'scopone' && sceltaT('scopone', 'd') === 10,
      re: Object.fromEntries(SCO_RE.map(k => [k, sceltaT(R.g, k) || 0])),
      vince: null,
      tutti: -1,
      tifaOk: 1,
    });
    if (!R.x10) R.re.ul = 0;
    R.primo = R.primo == null ? rnd(n) : (R.primo + 1) % n;
    R.maz = (R.primo + n - 2) % n;
    scoMano(R);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, scoLato(R))),
  posti: 1, // chi gioca sta in piedi intorno al tavolo
  scena: scoScena,
  dopo: R => Panno.monta(R),
  tel: (R, id) => prestito(R, id, i => scoTel(R, i)),
  uscito: tavUscito,
  decide: ['tira'],
  senza: R => R.p === 'tira' && toccaT(R),
  end: R => {
    if (R.p === 'presa') return scoRaccogli(R);
    if (R.p === 'resto') return scoResto(R);
    if (R.p === 'conta') return scoContati(R);
    if (R.p === 'dopo') return scoMano(R);
    if (!robot(R.po[R.t])) say('Tempo scaduto: ha giocato il computer');
    const { c, i } = scoPensa(R);
    scoGioca(R, c, i);
  },
};
G.scopa = Object.defineProperties(
  {
    n: 'Scopa',
    min: 2,
    sub: 'Si prende dalla tavola',
    cerca: 'carte napoletane piacentine settebello primiera asso piglia tutto scopa d’assi napola re bello denari',
    ic: 'scopa',
    base: {
      n: () => {
        const v = veri().filter(p => !p.off).length;
        return v > 3 ? 4 : v === 3 ? 3 : 2;
      },
      m: 11,
      as: 0,
      nap: 0,
      rb: 0,
    },
    how: [
      'Tre carte a testa sul telefono e quattro in tavola. A turno se ne gioca una; finite le tre se ne danno altre tre, fino alla fine del mazzo.',
      'Una carta prende dalla tavola una carta uguale, oppure più carte che sommate fanno il suo valore. Fante 8, cavallo 9, re 10. Se c’è la carta uguale si prende quella.',
      'Chi prende tutto quello che c’è in tavola fa scopa: 1 punto. Con l’ultima carta della mano la scopa non vale.',
      'A fine mano 1 punto a chi ha più carte, 1 a chi ha più denari, 1 a chi ha il settebello (il 7 di denari), 1 a chi ha la primiera.',
      'La primiera è la carta migliore di ogni seme: 7 vale 21, 6 vale 18, asso 16, poi 5, 4, 3, 2 e le figure 10. Il conto lo fa la TV.',
      'In 2 e in 3 ognuno gioca per sé, in 4 a coppie, in 6 tre contro tre.',
      'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
      'Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince la partita, 1 a chi ha tifato giusto.',
    ],
    quanti: () => Math.max(...scoQuanti().filter(n => n <= sceltaT('scopa', 'n')), 2),
    opz: () => {
      const n = G.scopa.quanti();
      return [
        [
          'Al tavolo',
          { 2: 'Uno contro uno', 3: 'Ognuno per sé', 4: 'A coppie, due contro due', 6: 'A squadre, tre contro tre' }[n],
          seg(
            'tavS',
            scoQuanti().map(x => [`scopa|n|${x}`, `In ${x}`]),
            `scopa|n|${n}`,
          ),
        ],
        scoTraguardo('scopa'),
        ...scoOpz('scopa'),
        ...rigaMazzo(),
      ];
    },
    init: R => {
      Mazzo.prendi(mazzoIt());
      const n = G.scopa.quanti();
      siSiede(R, n, n > 3);
    },
  },
  Object.getOwnPropertyDescriptors(scoGioco),
);
G.scopone = Object.defineProperties(
  {
    n: 'Scopone',
    min: 4,
    sub: 'La scopa a coppie, con tutte le carte',
    cerca: 'carte napoletane piacentine scientifico scopa coppie settebello primiera napola',
    ic: 'scopone',
    base: { m: 11, d: 9, as: 0, nap: 0, rb: 0, ul: 0 },
    how: [
      'In quattro, a coppie: i compagni siedono uno di fronte all’altro. Le carte si danno tutte subito, nove a testa e quattro in tavola.',
      'Una carta prende dalla tavola una carta uguale, oppure più carte che sommate fanno il suo valore. Fante 8, cavallo 9, re 10. Se c’è la carta uguale si prende quella.',
      'Chi prende tutto quello che c’è in tavola fa scopa: 1 punto. Con l’ultima carta della mano la scopa non vale.',
      'A fine mano 1 punto a chi ha più carte, 1 a chi ha più denari, 1 a chi ha il settebello (il 7 di denari), 1 a chi ha la primiera.',
      'La primiera è la carta migliore di ogni seme: 7 vale 21, 6 vale 18, asso 16, poi 5, 4, 3, 2 e le figure 10. Il conto lo fa la TV.',
      'Si gioca in silenzio: niente parole e niente segni al compagno.',
      'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
      'Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince la partita, 1 a chi ha tifato giusto.',
    ],
    quanti: () => 4,
    opz: () => [
      scoTraguardo('scopone'),
      [
        'Le carte',
        sceltaT('scopone', 'd') === 10
          ? 'Dieci a testa e niente in tavola: è lo scopone scientifico'
          : 'Nove a testa e quattro in tavola, come nel regolamento',
        segT('scopone', 'd', [
          [9, '9 a testa'],
          [10, '10, scientifico'],
        ]),
      ],
      ...scoOpz('scopone'),
      ...(sceltaT('scopone', 'd') === 10
        ? [
            [
              'L’ultima carta',
              sceltaT('scopone', 'ul') ? 'Se prende tutta la tavola è scopa' : 'Prende, ma non è mai scopa, come nel regolamento',
              segT('scopone', 'ul', [
                [0, 'Mai scopa'],
                [1, 'Può essere scopa'],
              ]),
            ],
          ]
        : []),
      ...rigaMazzo(),
    ],
    init: R => {
      Mazzo.prendi(mazzoIt());
      siSiede(R, 4, true);
    },
  },
  Object.getOwnPropertyDescriptors(scoGioco),
);

/* azioni dei pulsanti */
Object.assign(ACT, {
  scoG: v => {
    const [c, i] = String(v).split('|');
    scoGioca(S.R, +c, i == null ? undefined : +i);
  },
  scoN: () => S.R.s === 'gioco' && S.R.p === 'dopo' && scoMano(S.R),
});
