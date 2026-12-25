// Gioco: Burraco, in 2, in 3 e in 4 a coppie. Quali giochi sono validi lo dice js/comune/burraco.js, il disegno è in js/giochi/burraco-tavolo.js.
// Le regole vengono dal codice di gara Fitab/FIBur (edizione 2017) e da pagat.com.
// In una smazzata: R.mz il tallone, R.monte gli scarti, R.poz i pozzetti ancora da prendere, R.mani, R.li il lato di ogni posto, R.giu i giochi
// calati da ogni lato, R.pz il posto di chi ha preso il pozzetto per quel lato, R.solo in 3 chi ha preso il pozzetto da 18.
// In un turno: R.pe ha già pescato, R.presi le carte appena prese, R.vieta l'unica carta del monte, R.snap per tornare indietro.
// R.cieco[k]: chi ha preso il pozzetto con lo scarto lo guarda solo quando ha scartato il compagno. R.p: 'tira', poi 'conta' e 'dopo'.
const BUR_MANO = 11,
  BUR_FINE = 2; // le ultime due carte del tallone non si giocano
const burLato = (R, k = R.t) => R.li[k],
  burLati = R => [...new Set(R.li)],
  // il compagno: in 4 sempre, in 3 solo dopo che qualcuno ha preso il pozzetto da 18
  burCompagno = (R, k) => R.li.findIndex((l, j) => j !== k && l === R.li[k]),
  burChi = (R, l) => R.po.filter((_, k) => R.li[k] === l),
  burHa = (R, l) => R.giu[l].some(g => g.L.length > 6),
  // quello che serve a js/comune/burraco.js per dire che cosa si può fare
  burDati = R => {
    const l = burLato(R);
    return { poz: R.pz[l] != null, bur: burHa(R, l), presto: R.turni < R.po.length - 1, vieta: R.vieta };
  };
/* la smazzata */
const burMano = R => {
  const n = R.po.length;
  R.nr++;
  R.maz = (R.maz + 1) % n;
  const mz = mix(Array.from({ length: 108 }, (_, c) => c));
  Object.assign(R, {
    p: 'tira',
    f: 0,
    mosse: 0,
    turni: 0,
    stallo: 0,
    li: R.cop ? [0, 1, 0, 1] : Array.from({ length: n }, (_, k) => k),
    solo: null,
    mani: Array.from({ length: n }, () => mz.splice(0, BUR_MANO)),
    poz: [mz.splice(0, n === 3 ? 18 : BUR_MANO), mz.splice(0, BUR_MANO)],
    giu: Array.from({ length: lati(R) }, () => []),
    pz: Array(lati(R)).fill(null),
    cieco: {},
    ultimo: 0,
    chiude: null,
    perche: '',
    voci: null,
    vinta: null,
    ng: 0,
    fatto: null,
  });
  R.monte = [mz.pop()];
  R.mz = mz;
  R.nuove = 1;
  mischia(24, 0.06);
  R.t = (R.maz + 1) % n;
  burTurno(R, 1);
};
// quanto dura la distribuzione, sulla TV
const BUR_DAI = 0.028,
  burDura = R => R.po.length * BUR_MANO * BUR_DAI + 0.9;
// chi ha tante carte ha bisogno di più tempo, come nel codice di gara: metà con poche carte, tutto con più di dieci
const burTempo = R => {
  // si conta anche la carta che si sta per pescare
  const h = R.mani[R.t].length + (R.pe ? 0 : 1);
  toccaT(R);
  if (robot(R.po[R.t]) || h > 10) return;
  clock(R.len * (h > 3 ? 0.75 : 0.5));
};
const burTurno = (R, dato) => {
  Object.assign(R, { pe: 0, presi: [], vieta: null, snap: null, calato: 0, scel: [] });
  delete R.cieco[R.t];
  if (dato && !calm) {
    toccaT(R, burDura(R) + 1);
    if (!robot(R.po[R.t])) R.end += burDura(R) * 1000;
  } else burTempo(R);
};
const burTocca = R => R?.g === 'burraco' && R.s === 'gioco' && R.p === 'tira';
const burFoto = R => {
  const l = burLato(R);
  R.snap = { mano: [...R.mani[R.t]], giu: R.giu[l], calato: R.calato };
};
const burPesca = (R, dove) => {
  if (!burTocca(R) || R.pe || (dove === 'm' ? !R.monte.length : R.mz.length <= BUR_FINE)) return;
  const k = R.t;
  R.nuove = 0;
  if (dove === 'm') {
    R.presi = R.monte;
    R.vieta = R.monte.length === 1 ? R.monte[0] : null;
    R.monte = [];
    fruscio(0, 0.7, 0.2, 1700);
  } else {
    R.presi = [R.mz.pop()];
    if (R.mz.length <= BUR_FINE) {
      R.ultimo = 1;
      say('Tallone finito: è l’ultimo turno');
    }
    fruscio(0, 0.6, 0.07, 2300);
  }
  R.mani[k].push(...R.presi);
  R.pe = 1;
  R.fatto = [dove === 'm' ? 'monte' : 'pesca', k, R.presi.length];
  R.mosse++;
  burFoto(R);
  if (robot(R.po[k])) clock(dove === 'm' ? 1.8 : 1.2);
};
// giù un gioco nuovo, o altre carte in uno che c'è già (i)
const burGiu = (R, carte, i = null) => {
  if (!burTocca(R) || !R.pe) return;
  const k = R.t,
    l = burLato(R),
    H = R.mani[k];
  if (!carte.length || new Set(carte).size < carte.length || !carte.every(c => H.includes(c))) return;
  if (i != null && !R.giu[l][i]) return;
  const g = i == null ? Bur.cala(R.giu[l], carte, H, burDati(R)) : Bur.lega(R.giu[l], i, carte, H, burDati(R));
  if (g.no) return void say(g.no);
  const prima = i == null ? 0 : R.giu[l][i].L.length;
  g.id = i == null ? R.ng++ : R.giu[l][i].id;
  R.giu = R.giu.map((G, x) => (x !== l ? G : i == null ? [...G, g] : G.map((q, j) => (j === i ? g : q))));
  R.mani[k] = H.filter(c => !carte.includes(c));
  R.presi = R.presi.filter(c => !carte.includes(c));
  R.scel = [];
  R.calato = 1;
  R.fatto = ['cala', k, g.id];
  R.mosse++;
  cartaGiu();
  if (g.L.length > 6 && prima < 7) {
    R.fatto = ['burraco', k, g.id];
    [0, 1, 2, 3].forEach(x => beep([523, 659, 784, 1047][x], 0.22, 'triangle', 0.22, 0.3 + x * 0.09));
  }
  // finite le carte senza scartare: il pozzetto si gioca subito
  if (!R.mani[k].length) burPozzetto(R, k, 1);
  else if (robot(R.po[k])) clock(1.3);
};
const burPozzetto = (R, k, subito) => {
  const carte = R.poz.shift();
  if (R.po.length === 3 && R.solo == null) {
    // in tre: chi prende il pozzetto grande gioca da solo, gli altri due si uniscono
    const [a, b] = [0, 1, 2].filter(x => x !== k);
    R.solo = k;
    R.giu = R.giu.map((G, l) => (l === a ? [...G, ...R.giu[b]] : l === b ? [] : G));
    R.li[b] = a;
  }
  R.pz[burLato(R, k)] = k;
  R.mani[k] = carte;
  R.fatto = ['pozzetto', k, carte.length];
  fruscio(0, 0.7, 0.2, 1500);
  beep(660, 0.2, 'triangle', 0.2, 0.2);
  if (subito) {
    R.presi = [];
    R.vieta = null;
    burFoto(R);
    burTempo(R);
    if (robot(R.po[k])) clock(2);
  } else if (burCompagno(R, k) >= 0) R.cieco[k] = 1;
};
const burScarta = (R, c) => {
  if (!burTocca(R) || !R.pe) return;
  const k = R.t,
    H = R.mani[k],
    d = burDati(R);
  if (!H.includes(c)) return;
  const no = Bur.scarto(c, H, d);
  if (no) return void say(no[0].toUpperCase() + no.slice(1));
  // due carte uguali: si scarta l'altra, non quella appena presa
  if (c === R.vieta) c = H.find(x => x !== c && Bur.uguali(x, c));
  // quattro volte di fila ci si scambia una carta sola: nessuno pesca più, e la smazzata finisce
  R.stallo = R.vieta != null && !R.calato ? R.stallo + 1 : 0;
  R.mani[k] = H.filter(x => x !== c);
  R.monte = [...R.monte, c];
  R.fatto = ['scarta', k, c];
  R.mosse++;
  R.turni++;
  R.snap = null;
  cartaGiu();
  const amico = burCompagno(R, k);
  if (amico >= 0) delete R.cieco[amico];
  if (!R.mani[k].length) {
    if (d.poz) return burFineMano(R, k, 'chiude');
    burPozzetto(R, k, 0);
  }
  if (R.ultimo) return burFineMano(R, null, 'tallone');
  if (R.stallo > 3) return burFineMano(R, null, 'stallo');
  // il tifo si chiude quando qualcuno prende il pozzetto, o dopo quattro giri
  if (R.nr || R.poz.length < 2 || R.turni >= R.po.length * 4) R.tifaOk = 0;
  R.t = (k + 1) % R.po.length;
  burTurno(R);
};
// indietro, fino allo scarto: le carte calate in questo turno tornano in mano
const burIndietro = R => {
  if (!burTocca(R) || !R.snap || R.snap.mano.length === R.mani[R.t].length) return;
  const l = burLato(R);
  R.mani[R.t] = [...R.snap.mano];
  R.giu = R.giu.map((G, x) => (x === l ? R.snap.giu : G));
  R.calato = R.snap.calato;
  R.scel = [];
  R.fatto = null;
  R.mosse++;
  fruscio(0, 0.5, 0.1, 2000);
};
/* IL CONTO: una voce per riga { t, v: i punti di ogni lato, s: una riga in piccolo } */
const burVoci = R => {
  const L = burLati(R),
    premi = L.map(l => R.giu[l].map(g => Bur.tipo(g, R.gara)).filter(Boolean)),
    quali = T =>
      Object.keys(Bur.PREMI)
        .reverse()
        .flatMap(x => {
          const q = T.filter(t => t === x).length;
          return q
            ? [`${q} ${q > 1 && !['super', 'reale'].includes(x) ? x.slice(0, -1) + 'i' : x}`.replace('realei', 'reali')]
            : [];
        })
        .join(', ');
  return {
    L,
    voci: [
      { t: 'Burraco', v: premi.map(T => T.reduce((a, x) => a + Bur.PREMI[x], 0)), s: premi.map(quali) },
      { t: 'Carte calate', v: L.map(l => R.giu[l].reduce((a, g) => a + Bur.somma(g.L), 0)) },
      { t: 'Chiusura', v: L.map(l => (R.chiude != null && R.li[R.chiude] === l ? 100 : 0)) },
      { t: 'Carte in mano', v: L.map(l => -R.mani.reduce((a, H, k) => a + (R.li[k] === l ? Bur.somma(H) : 0), 0)) },
      { t: 'Pozzetto', v: L.map(l => (R.pz[l] == null ? -100 : 0)), s: L.map(l => (R.pz[l] == null ? 'non preso' : 'preso')) },
    ],
  };
};
const BUR_PASSO = 0.7;
const burFineMano = (R, k, perche) => {
  Object.assign(R, { chiude: k, perche, p: 'conta', f: 1, snap: null, scel: [] });
  const { L, voci } = burVoci(R);
  R.voci = voci;
  R.lv = L;
  R.pv = L.map((_, i) => voci.reduce((a, x) => a + x.v[i], 0));
  // in tre, chi è rimasto in coppia si divide il punteggio
  R.punti = Array.from({ length: lati(R) }, (_, l) => {
    const i = L.indexOf(R.cop ? l : R.li[l]),
      v = R.pv[i];
    return !R.cop && burChi(R, L[i]).length > 1 ? Math.ceil(v / 10) * 5 : v;
  });
  const m = Math.max(...R.pv);
  R.vinta = L.filter((_, i) => R.pv[i] === m);
  if (!calm) {
    if (k != null) rullo(0.4);
    voci.forEach((_, i) => beep(440 + i * 55, 0.12, 'triangle', 0.14, 1.9 + i * BUR_PASSO));
  }
  clock(calm ? 0.5 : 3 + voci.length * BUR_PASSO);
};
const burContati = R => {
  if (R.p !== 'conta') return;
  R.p = 'dopo';
  R.tot = R.tot.map((x, i) => x + R.punti[i]);
  const m = Math.max(...R.tot),
    primi = R.tot.flatMap((x, i) => (x === m ? [i] : [])),
    finita = R.serve < 10 ? R.nr + 1 >= R.serve : m >= R.serve;
  // in tre possono vincere tutti e due quelli che hanno giocato insieme
  if (finita && (primi.length === 1 || (R.solo != null && primi.length === 2 && !primi.includes(R.solo))))
    return tavPremia(R, primi.length > 1 ? primi : primi[0]);
  good();
  clock(20);
};
/* IL COMPUTER. Guarda solo le sue carte, il monte e i giochi sul tavolo, mai le mani degli altri */
// tutte le carte che si possono calare: { az: [{ i, carte }], H: quelle che restano, G }. matte: se si usano anche jolly e pinelle
const burPiano = (H, G, matte) => {
  H = [...H];
  G = [...G];
  const az = [],
    fuori = L => (H = H.filter(c => !L.includes(c))),
    lega = (i, L) => {
      G[i] = Bur.attacca(G[i], L);
      az.push({ i, carte: L });
      fuori(L);
    },
    cala = L => {
      az.push({ i: null, carte: L });
      G.push(Bur.gioco(L));
      fuori(L);
    },
    attacca = () => {
      for (let ancora = true; ancora;) {
        ancora = false;
        for (const c of H) {
          const L = G.flatMap((g, i) => {
            const r = Bur.attacca(g, [c]);
            return r.no || (r.w != null && g.w == null) ? [] : [[r.L.length, i]];
          }).sort((a, b) => b[0] - a[0]);
          if (!L.length) continue;
          lega(L[0][1], [c]);
          ancora = true;
          break;
        }
      }
    },
    vere = L => L.filter(c => !Bur.jolly(c)),
    scale = L => {
      const r = [];
      for (let s = 0; s < 4; s++) {
        const q = new Map(
          vere(L)
            .filter(c => Bur.seme(c) === s)
            .map(c => [Bur.num(c), c]),
        );
        if (q.has(0)) q.set(13, q.get(0));
        let f = [];
        for (let x = 0; x < 15; x++) {
          if (q.has(x) && !(x === 13 && f.includes(q.get(13)))) f.push(q.get(x));
          else {
            if (f.length > 2 && !Bur.gioco(f).no) r.push(f);
            f = [];
          }
        }
      }
      return r.sort((a, b) => b.length - a.length)[0];
    },
    uguali = L => {
      const r = [];
      for (let x = 0; x < 13; x++) {
        const f = L.filter(c => !Bur.matta(c) && Bur.num(c) === x);
        if (x !== 1 && f.length > 2 && !G.some(g => g.k === 'c' && g.n === x)) r.push(f);
      }
      return r.sort((a, b) => b.length - a.length)[0];
    };
  attacca();
  // prima le scale o prima i numeri uguali: si tiene l'ordine che lascia meno carte in mano
  const prova = L => {
    let h = [...H];
    const r = [];
    for (const f of L)
      for (let x; (x = f(h)) && !r.some(q => q.n === Bur.num(x[0]) && f === uguali);) {
        r.push({ x, n: f === uguali ? Bur.num(x[0]) : -1 });
        h = h.filter(c => !x.includes(c));
      }
    return { r, h };
  };
  const [a, b] = [prova([scale, uguali]), prova([uguali, scale])];
  for (const { x } of (b.h.length < a.h.length ? b : a).r) cala(x);
  attacca();
  if (matte)
    for (const w of H.filter(Bur.matta)) {
      // con due carte vicine o uguali si fa un gioco nuovo; se no la matta va dove rovina di meno, o dove completa un burraco
      const V = H.filter(c => !Bur.matta(c)),
        coppie = V.flatMap((c, i) => V.slice(i + 1).map(q => [c, q, w]))
          .filter(L => {
            const g = Bur.gioco(L);
            return !g.no && !(g.k === 'c' && G.some(x => x.k === 'c' && x.n === g.n));
          })
          .sort((x, y) => Bur.somma(y) - Bur.somma(x)),
        dove = G.flatMap((g, i) => {
          const r = g.w == null ? Bur.attacca(g, [w]) : { no: 1 };
          return r.no ? [] : [[g.L.length === 6 ? 20 : g.L.length > 6 ? -5 : 5 - g.L.length, i]];
        }).sort((x, y) => y[0] - x[0]);
      if (dove[0]?.[0] === 20 && !G.some(g => g.L.length > 6)) lega(dove[0][1], [w]);
      else if (coppie.length) cala(coppie[0]);
      else if (dove.length) lega(dove[0][1], [w]);
      attacca();
    }
  return { az, H, G };
};
const burVale = (R, k) => {
  // chiudere conviene? 100 punti, le carte degli altri, meno quelle del compagno
  const l = R.li[k],
    altri = R.mani.reduce((a, H, j) => a + (R.li[j] === l ? 0 : H.length * 8), 0),
    senza = burLati(R).filter(x => x !== l && R.pz[x] == null).length * 100,
    amico = burCompagno(R, k),
    sue = amico < 0 ? 0 : R.mani[amico].length;
  // non si chiude in faccia a un compagno che ha appena preso il pozzetto
  if (sue > 8 && !robot(R.po[amico])) return false;
  return 100 + altri + senza - sue * 9 > 0;
};
// la prossima cosa da calare, o niente
const burProssima = (R, k = R.t) => {
  const l = R.li[k],
    G = R.giu[l],
    H = R.mani[k],
    d = burDati(R),
    n = R.po.length,
    poco = R.mz.length <= n * 2 + BUR_FINE,
    semplice = burPiano(H, G, 0),
    tutto = burPiano(H, G, 1),
    ha = P => P.G.some(g => g.L.length > 6),
    chiude = P => d.poz && ha(P) && !d.presto && P.H.length < 2 && !P.H.some(Bur.matta) && burVale(R, k),
    // le matte si usano per andare al pozzetto, per chiudere, per il primo burraco o quando la smazzata sta finendo
    conMatte =
      poco ||
      (!d.poz && tutto.H.length < 3) ||
      (!chiude(semplice) && chiude(tutto)) ||
      (d.poz && !d.bur && ha(tutto) && !ha(semplice) && R.mz.length < 24),
    P = conMatte ? tutto : semplice,
    // senza volere chiudere si tengono due carte, così dopo lo scarto ne resta una
    minimo = d.poz && !chiude(P) ? 2 : 0;
  for (const { i, carte } of P.az) {
    if (H.length - carte.length < minimo || (i != null && i >= G.length)) continue;
    const r = i == null ? Bur.cala(G, carte, H, d) : Bur.lega(G, i, carte, H, d);
    if (!r.no) return { i, carte };
  }
  return null;
};
const burPrendeMonte = (R, k = R.t) => {
  const G = R.giu[R.li[k]],
    H = R.mani[k],
    M = R.monte,
    poco = R.mz.length <= R.po.length * 2 + BUR_FINE,
    prima = burPiano(H, G, poco),
    dopo = burPiano([...H, ...M], G, poco),
    giu = P => P.G.reduce((a, g) => a + Bur.somma(g.L) + (g.L.length > 6 ? (g.w == null ? 200 : 100) : g.L.length * 4), 0),
    // quello che si cala in più, meno le carte che restano sullo stomaco; una matta vale sempre la pena
    bene = giu(dopo) - giu(prima) + M.filter(Bur.matta).length * 25,
    peso = Math.max(0, dopo.H.length - prima.H.length) * (poco ? 9 : R.pz[R.li[k]] == null ? 3 : 4);
  return bene - peso > (M.length === 1 ? 14 : 18);
};
// che cosa scartare: la carta che serve meno a noi, e che non fa comodo agli altri
const burButta = (R, k = R.t) => {
  const H = R.mani[k],
    l = R.li[k],
    d = burDati(R),
    loro = R.giu.flatMap((G, x) => (x === l ? [] : G)),
    voto = c => {
      if (Bur.matta(c)) return 100 + Bur.punti(c);
      const n = Bur.num(c),
        s = Bur.seme(c);
      let v = -Bur.punti(c) * 0.12;
      for (const x of H) {
        if (x === c || Bur.matta(x)) continue;
        const q = Math.min(...[Bur.num(x), Bur.num(x) || 13].flatMap(a => [n, n || 13].map(b => Math.abs(a - b))));
        if (Bur.num(x) === n && Bur.seme(x) !== s) v += 3;
        else if (Bur.seme(x) === s && q) v += q === 1 ? 4 : q === 2 ? 2 : 0;
      }
      for (const g of loro) if (!Bur.attacca(g, [c]).no) v += g.L.length > 4 ? 7 : 4;
      return v;
    };
  return H.filter(c => !Bur.scarto(c, H, d)).sort((a, b) => voto(a) - voto(b))[0];
};
const burRobot = R => {
  if (!R.pe) return burPesca(R, R.mz.length <= BUR_FINE || burPrendeMonte(R) ? 'm' : 't');
  const x = burProssima(R);
  if (x) return burGiu(R, x.carte, x.i);
  burScarta(R, burButta(R));
};
// tempo scaduto: si pesca e si scarta, senza calare niente al posto di chi gioca
const burForza = R => {
  say('Tempo scaduto: ha scartato il computer');
  if (!R.pe) burPesca(R, 't');
  burScarta(R, burButta(R));
};
