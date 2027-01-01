// Gioco: Poker Texas Hold'em, da 2 a 10. Regole: TDA (i direttori di torneo) e pagat.com. Le carte in mano solo sui telefoni.
// R.fi le fiches di ognuno, R.pr quelle avute rientrando, R.mani le due carte, R.bo le carte comuni, R.mz il mazzo.
// In una mano: R.lascia chi ha lasciato, R.bt le puntate di questo giro, R.tt quelle di tutta la mano, R.alta la puntata da pareggiare,
// R.mr di quanto si deve rilanciare almeno, R.pn e R.vol servono al limite fisso (ultima puntata intera, quante sono state),
// R.vis a che cifra era la puntata quando uno ha parlato (null: non ha ancora parlato), R.agg chi ha puntato per ultimo, R.az l'ultima
// azione di ognuno, R.scop chi ha scoperto le carte. R.btn, R.sb, R.bb i posti del bottone e dei bui (il bottone può stare su un posto vuoto).
// R.p: 'inizio' si danno le fiches, 'dai', 'tira' tocca a R.t, 'gira' si chiude il giro, 'scopri', 'vince'. Fuori da 'tira' R.t è -1.
const POK_RE = ['bu', 'li', 'an', 'mo'],
  POK_BUI = [10, 20, 30, 50, 100, 150, 200, 300, 500, 1000, 2000], // il piccolo buio; il grande è il doppio
  POK_U = 5; // la fiche più piccola: gli avanzi si dividono così
/* LE COMBINAZIONI. Da 5 a 7 carte: { v: valore da confrontare, k: combinazione 0…9, a: valori che contano, c: le cinque carte } */
const pokNum = c => (Francese.num(c) === 1 ? 14 : Francese.num(c));
const pokScala = L => {
  // L valori diversi, dal più alto; l'asso vale anche 1
  const V = L[0] === 14 ? [...L, 1] : L;
  for (let i = 0; i + 4 < V.length; i++) if (V[i] - V[i + 4] === 4) return V[i];
  return 0;
};
const pokMano = C => {
  const O = [...C].sort((a, b) => pokNum(b) - pokNum(a)),
    per = {};
  for (const c of O) (per[pokNum(c)] ||= []).push(c);
  const V = Object.keys(per)
      .map(Number)
      .sort((a, b) => b - a),
    gruppi = [...V].sort((a, b) => per[b].length - per[a].length || b - a),
    q = gruppi.map(x => per[x].length),
    colore = [0, 1, 2, 3].map(s => O.filter(c => Francese.seme(c) === s)).find(L => L.length > 4),
    scalaDa = (alta, L) => [0, 1, 2, 3, 4].map(i => L.find(c => pokNum(c) === (alta - i === 1 ? 14 : alta - i))),
    sc = colore && pokScala(colore.map(pokNum)),
    dritta = pokScala(V),
    altre = (...via) => O.filter(c => !via.includes(pokNum(c)));
  let k, a, c;
  if (sc) [k, a, c] = [sc === 14 ? 9 : 8, [sc], scalaDa(sc, colore)];
  else if (q[0] === 4) [k, a, c] = [7, [gruppi[0]], [...per[gruppi[0]], altre(gruppi[0])[0]]];
  else if (q[0] === 3 && q[1] > 1) {
    // con due tris il secondo fa da coppia; con due coppie vale la più alta
    const due = V.find(x => x !== gruppi[0] && per[x].length > 1);
    [k, a, c] = [6, [gruppi[0], due], [...per[gruppi[0]], ...per[due].slice(0, 2)]];
  } else if (colore) [k, a, c] = [5, [], colore.slice(0, 5)];
  else if (dritta) [k, a, c] = [4, [dritta], scalaDa(dritta, O)];
  else if (q[0] === 3) [k, a, c] = [3, [gruppi[0]], [...per[gruppi[0]], ...altre(gruppi[0]).slice(0, 2)]];
  else if (q[0] === 2 && q[1] === 2)
    [k, a, c] = [2, [gruppi[0], gruppi[1]], [...per[gruppi[0]], ...per[gruppi[1]], altre(gruppi[0], gruppi[1])[0]]];
  else if (q[0] === 2) [k, a, c] = [1, [gruppi[0]], [...per[gruppi[0]], ...altre(gruppi[0]).slice(0, 3)]];
  else [k, a, c] = [0, [O.length ? pokNum(O[0]) : 0], O.slice(0, 5)];
  c = c.filter(x => x != null);
  // in una scala con l'asso in fondo conta solo la carta più alta
  const conta = k === 4 || k > 7 ? [a[0], 0, 0, 0, 0] : [...c.map(pokNum), 0, 0, 0, 0].slice(0, 5);
  return { k, a, c, v: conta.reduce((t, x) => t * 15 + x, k) };
};
const POK_UNO = { 11: 'fante', 12: 'donna', 13: 're', 14: 'asso' },
  POK_TANTI = { 11: 'fanti', 12: 'donne', 13: 're', 14: 'assi' },
  pokUno = n => POK_UNO[n] || n,
  pokTanti = n => POK_TANTI[n] || n;
const pokNome = ({ k, a: [x, y] }) =>
  [
    () => `Carta alta, ${pokUno(x)}`,
    () => `Coppia di ${pokTanti(x)}`,
    () => `Due coppie, ${pokTanti(x)} e ${pokTanti(y)}`,
    () => `Tris di ${pokTanti(x)}`,
    () => `Scala ${x === 14 || x === 8 ? 'all’' : x === 12 ? 'alla ' : 'al '}${pokUno(x)}`,
    () => 'Colore',
    () => `Full di ${pokTanti(x)}`,
    () => `Poker di ${pokTanti(x)}`,
    () => 'Scala colore',
    () => 'Scala reale',
  ][k]();
/* CHI C'È E QUANTO SI PUÒ PUNTARE */
const pokNetto = (R, i) => R.fi[i] - (R.giri ? R.pr[i] : 0),
  pokVivi = R => R.po.flatMap((_, i) => (R.mani[i] && !R.lascia[i] ? [i] : [])),
  pokPiatto = R => R.tt.reduce((a, x) => a + x, 0),
  // il posto dopo, in senso orario, tra quelli che vanno bene
  pokDopo = (R, i, va) => {
    const n = R.po.length;
    for (let j = 1; j <= n; j++) if (va((i + j) % n)) return (i + j) % n;
    return -1;
  };
const pokBui = R => {
  const l = R.re.bu ? Math.floor(R.giro / R.re.bu) : 0,
    p = POK_BUI[Math.min(l, POK_BUI.length - 1)];
  return { p, g: p * 2, a: R.re.an ? p / 2 : 0, l };
};
// quanto deve mettere per restare: contro chi ha già messo tutto non serve arrivare alla puntata più alta
const pokDaVedere = (R, k) => {
  const altri = pokVivi(R).filter(i => i !== k),
    alta = altri.some(i => R.fi[i] > 0) ? R.alta : Math.max(0, ...altri.map(i => R.bt[i]));
  return Math.max(0, alta - R.bt[k]);
};
// { c: quanto costa vedere, r: [da, a] la puntata totale se può rilanciare }
const pokPuo = (R, k = R.t) => {
  const fi = R.fi[k],
    c = Math.min(fi, pokDaVedere(R, k)),
    tutto = R.bt[k] + fi,
    lim = R.re.li === 2,
    passo = lim ? R.gb * (R.bo.length > 3 ? 2 : 1) : R.mr,
    // un all-in più piccolo di un rilancio intero non riapre le puntate a chi ha già parlato (al limite fisso basta mezza)
    riapre = R.vis[k] == null || R.alta - R.vis[k] >= (lim ? passo / 2 : passo);
  if (R.p !== 'tira' || tutto <= R.alta || !riapre || !pokVivi(R).some(i => i !== k && R.fi[i] > 0)) return { c, r: null };
  if (lim && R.vol > 3 && R.po.filter((_, i) => R.mani[i]).length > 2) return { c, r: null };
  const da = lim ? R.pn + passo : R.alta + passo,
    a = lim ? da : R.re.li === 1 ? R.alta + Math.floor((pokPiatto(R) + R.alta - R.bt[k]) / POK_U) * POK_U : tutto,
    max = Math.min(tutto, a);
  return { c, r: [Math.min(da, max), max] };
};
// a carte scoperte: quante volte su cento ognuno vince o divide il piatto. Le carte di chi ha lasciato non si conoscono
const pokPerc = R => {
  const V = pokVivi(R),
    note = [...R.bo, ...V.flatMap(i => R.mani[i])],
    resto = Array.from({ length: 52 }, (_, c) => c).filter(c => !note.includes(c)),
    q = 5 - R.bo.length,
    parti = Array(R.po.length).fill(0);
  let volte = 0;
  const prova = L => {
    const v = V.map(i => pokMano([...R.mani[i], ...R.bo, ...L]).v),
      m = Math.max(...v),
      n = v.filter(x => x === m).length;
    V.forEach((i, j) => v[j] === m && (parti[i] += 1 / n));
    volte++;
  };
  if (!q) prova([]);
  else if (q === 1) resto.forEach(c => prova([c]));
  else if (q === 2) resto.forEach((a, i) => resto.slice(i + 1).forEach(b => prova([a, b])));
  else
    for (let g = 0; g < 700; g++) {
      for (let i = 0; i < q; i++) {
        const j = i + rnd(resto.length - i);
        [resto[i], resto[j]] = [resto[j], resto[i]];
      }
      prova(resto.slice(0, q));
    }
  return parti.map(x => Math.round((x / volte) * 100));
};
// perché ha vinto: a pari punto, la carta che decide
const pokPerche = (R, i) => {
  const io = R.val[i],
    altri = pokVivi(R)
      .filter(x => R.scop[x] && R.val[x].v < io.v && R.val[x].k === io.k)
      .sort((a, b) => R.val[b].v - R.val[a].v);
  if (!altri.length || io.k === 4 || io.k > 5) return '';
  const j = io.c.findIndex((c, x) => pokNum(c) !== pokNum(R.val[altri[0]].c[x])),
    n = j < 0 ? 0 : pokNum(io.c[j]);
  // se la differenza è già nel nome del punto non serve dirla
  if (!n || io.a.includes(n)) return '';
  return `decide ${{ 8: 'l’', 11: 'il ', 12: 'la ', 13: 'il ', 14: 'l’' }[n] || 'il '}${pokUno(n)}`;
};
/* UNA MANO */
const pokMetti = (R, k, n) => {
  n = Math.min(n, R.fi[k]);
  R.fi[k] -= n;
  R.bt[k] += n;
  R.tt[k] += n;
  return n;
};
// quando nessuno sta giocando le fiches si possono cambiare subito; se no aspettano la mano dopo, così i conti di questa restano giusti
const pokFermi = R => ['inizio', 'vince'].includes(R.p),
  pokHa = (R, i) => R.fi[i] + (pokFermi(R) ? 0 : R.tt[i] + (R.regalo?.[i] || 0)),
  pokChiave = R => `fiches.${R.giro}.${pokFermi(R) ? 1 : 0}`;
const pokRegala = R => {
  (R.regalo || []).forEach((n, i) => n && (R.fi[i] = Math.max(0, R.fi[i] + n)));
  R.regalo = null;
};
const pokMani = R => {
  const n = R.po.length;
  // prima di contare la mano nuova: chi finisce le fiches nell'ottava rientra ancora
  R.presta = [];
  R.fi.forEach((x, i) => {
    if (x || !pokRientra(R, i)) return;
    R.fi[i] = R.pr[i] = R.dote;
    R.presta.push(i);
  });
  R.giro++;
  R.nr = R.giro;
  const dentro = i => R.fi[i] > 0,
    quanti = R.fi.filter(x => x > 0).length,
    b = pokBui(R);
  // il grande buio passa sempre a chi viene dopo; il piccolo e il bottone lo seguono, anche su un posto rimasto vuoto
  if (R.bb == null) {
    R.btn = R.primo;
    R.sb = quanti === 2 ? R.btn : pokDopo(R, R.btn, dentro);
    R.bb = pokDopo(R, R.sb, dentro);
  } else {
    const bb = pokDopo(R, R.bb, dentro);
    if (quanti === 2) R.btn = R.sb = pokDopo(R, bb, dentro);
    else {
      // chi era rimasto in due aveva bottone e piccolo buio insieme
      R.btn = R.sb === R.btn ? pokDopo(R, bb, i => dentro(i) && i !== R.bb) : R.sb;
      R.sb = R.bb;
      if (R.btn === R.sb) R.btn = pokDopo(R, bb, i => dentro(i) && i !== R.sb);
    }
    R.bb = bb;
  }
  const mz = mix(Array.from({ length: 52 }, (_, c) => c)),
    z = () => Array(n).fill(0);
  Object.assign(R, {
    p: 'dai',
    mz,
    bo: [],
    mani: Array.from({ length: n }, (_, i) => (dentro(i) ? [] : null)),
    lascia: z(),
    bt: z(),
    tt: z(),
    vis: Array(n).fill(null),
    az: Array(n).fill(''),
    scop: z(),
    cop: z(),
    gb: b.g,
    mr: b.g,
    alta: b.g,
    pn: b.g,
    vol: 1,
    agg: null,
    tutti: 0,
    vinc: null,
    vinti: null,
    val: null,
    piatti: null,
    perc: null,
    esce: [],
    saldo: null,
    mosse: 0,
    t: -1,
  });
  // si danno una alla volta, a cominciare da chi sta dopo il bottone
  for (let g = 0; g < 2; g++)
    for (let j = 1; j <= n; j++) {
      const i = (R.btn + j) % n;
      if (R.mani[i]) R.mani[i].push(mz.pop());
    }
  if (b.a)
    R.po.forEach((_, i) => {
      if (!R.mani[i]) return;
      pokMetti(R, i, b.a);
      R.bt[i] = 0; // l'ante va nel piatto e non conta per vedere
    });
  if (R.sb >= 0 && R.mani[R.sb]) pokMetti(R, R.sb, b.p) && (R.az[R.sb] = 'Piccolo buio');
  pokMetti(R, R.bb, b.g) && (R.az[R.bb] = 'Grande buio');
  R.sale = R.re.bu && R.giro && R.giro % R.re.bu === 0 && b.l < POK_BUI.length;
  for (let i = 0; i < quanti * 2; i++) fruscio(i * pokPasso(R), 0.5);
  tintin(3, 0.2);
  clock(calm ? 0.2 : quanti * 2 * pokPasso(R) + 0.9);
};
const pokPasso = R => Math.min(0.16, 2.2 / (R.mani.filter(Boolean).length * 2));
// tocca al prossimo che deve ancora parlare, se no il giro è finito
const pokTocca = (R, da) => {
  const V = pokVivi(R),
    conFiches = V.filter(i => R.fi[i] > 0),
    k = pokDopo(
      R,
      da,
      i => V.includes(i) && R.fi[i] > 0 && (pokDaVedere(R, i) > 0 || (R.vis[i] == null && conFiches.length > 1)),
    );
  if (V.length > 1 && k >= 0) {
    R.p = 'tira';
    R.t = k;
    return toccaT(R, 1.4 + Math.random());
  }
  R.p = 'gira';
  R.t = -1;
  clock(calm ? 0.2 : 1);
};
// lettera: l lascia, c check o vede, r punta o rilancia fino a «n» in tutto
const pokFai = (R, che, n) => {
  if (R.g !== 'poker' || R.s !== 'gioco' || R.p !== 'tira') return;
  const k = R.t,
    { c, r } = pokPuo(R);
  if (che === 'r') {
    if (!r || !(n >= r[0] && n <= r[1])) return;
    const prima = R.alta,
      passo = R.re.li === 2 ? R.gb * (R.bo.length > 3 ? 2 : 1) : R.mr;
    pokMetti(R, k, n - R.bt[k]);
    // solo un rilancio intero cambia di quanto si deve rilanciare dopo
    if (R.re.li !== 2) R.mr = Math.max(R.mr, n - prima);
    else if (n - R.pn >= passo / 2) {
      R.pn = n;
      R.vol++;
    }
    R.alta = n;
    R.agg = k;
    R.az[k] = R.fi[k] ? (prima ? `Rilancia a ${n}` : `Punta ${n}`) : 'All in';
    tintin(R.fi[k] ? 3 : 8);
  } else if (che === 'c') {
    pokMetti(R, k, c);
    R.az[k] = !c ? 'Check' : R.fi[k] ? 'Vede' : 'All in';
    if (c) tintin(2);
    else [0, 0.13].forEach(t => beep(150, 0.06, 'sine', 0.35, t));
  } else {
    // se vedere non costa niente non si lascia
    if (!c) return pokFai(R, 'c');
    R.lascia[k] = 1;
    R.az[k] = 'Lascia';
    fruscio(0, 0.5, 0.12, 1700);
  }
  R.vis[k] = R.alta;
  R.mosse++;
  if (!R.giro && pokVivi(R).length < R.po.length) R.tifaOk = 0;
  pokTocca(R, k);
};
// il giro è finito: la parte di puntata che nessuno ha visto torna indietro, il resto va nel piatto e si scopre la carta dopo
const pokGira = R => {
  if (R.p !== 'gira') return;
  const m = Math.max(...R.bt),
    k = R.bt.indexOf(m),
    dopo = Math.max(...R.bt.filter((_, i) => i !== k));
  if (m > dopo) {
    R.fi[k] += m - dopo;
    R.tt[k] -= m - dopo;
  }
  R.bt = R.bt.map(() => 0);
  R.mosse++;
  R.tifaOk = 0;
  const V = pokVivi(R);
  if (V.length < 2) return pokSolo(R, V[0]);
  // chi ha messo tutto gioca a carte scoperte
  if (V.filter(i => R.fi[i] > 0).length < 2 && !R.tutti) {
    R.tutti = 1;
    V.forEach(i => (R.scop[i] = 1));
    if (R.bo.length < 5) {
      R.perc = pokPerc(R);
      return clock(calm ? 0.2 : 3);
    }
  }
  if (R.bo.length > 4) return pokScopri(R);
  R.mz.pop(); // una carta si brucia
  const q = R.bo.length ? 1 : 3;
  for (let i = 0; i < q; i++) {
    R.bo.push(R.mz.pop());
    fruscio(0.1 + i * 0.22, 0.6);
  }
  R.vis = R.vis.map(() => null);
  R.az = R.az.map((x, i) => (R.lascia[i] ? x : R.fi[i] ? '' : 'All in'));
  Object.assign(R, { alta: 0, pn: 0, vol: 0, mr: R.gb, agg: null });
  if (R.tutti) {
    R.perc = pokPerc(R);
    return clock(calm ? 0.2 : 3);
  }
  R.p = 'carta';
  clock(calm ? 0.2 : q > 1 ? 1.5 : 1.1);
};
// i piatti: quello di tutti, e uno in più per ogni all-in più basso degli altri
const pokPiatti = R => {
  const V = pokVivi(R),
    livelli = [...new Set(V.map(i => R.tt[i]))].sort((a, b) => a - b),
    L = [];
  let sotto = 0,
    messi = 0;
  for (const l of livelli) {
    const n = R.tt.reduce((a, x) => a + Math.max(0, Math.min(x, l) - sotto), 0),
      chi = V.filter(i => R.tt[i] >= l);
    messi += n;
    if (L.length && L.at(-1).chi.length === chi.length) L.at(-1).n += n;
    else if (n) L.push({ n, chi });
    sotto = l;
  }
  if (L.length) L.at(-1).n += pokPiatto(R) - messi;
  return L;
};
const pokScopri = R => {
  const V = pokVivi(R);
  R.p = 'scopri';
  R.val = R.po.map((_, i) => (V.includes(i) ? pokMano([...R.mani[i], ...R.bo]) : null));
  R.piatti = pokPiatti(R);
  // comincia chi ha puntato per ultimo, se no il primo dopo il bottone
  const primo = R.agg != null && V.includes(R.agg) ? R.agg : pokDopo(R, R.btn, i => V.includes(i)),
    n = R.po.length;
  R.fila = Array.from({ length: n }, (_, j) => (primo + j) % n).filter(i => V.includes(i));
  // se qualcuno ha messo tutto si scoprono sempre tutti
  if (R.tutti || R.re.mo || V.some(i => !R.fi[i])) V.forEach(i => (R.scop[i] = 1));
  pokMostra(R);
};
// uno alla volta: chi vede di avere già perso può tenere le carte coperte
const pokMostra = R => {
  const i = R.fila.find(x => !R.scop[x] && !R.cop[x]);
  R.mosse++;
  if (i == null) return pokPaga(R);
  const buona = R.piatti.some(p => p.chi.includes(i) && !p.chi.some(x => R.scop[x] && R.val[x].v > R.val[i].v));
  R[buona ? 'scop' : 'cop'][i] = 1;
  fruscio(0, 0.5);
  clock(calm ? 0.2 : buona ? 1.7 : 0.9);
};
const pokPaga = R => {
  const vinti = Array(R.po.length).fill(0),
    n = R.po.length;
  R.vinc = R.piatti.map(p => {
    const m = Math.max(...p.chi.map(i => R.val[i].v)),
      L = p.chi.filter(i => R.val[i].v === m).sort((a, b) => ((a - R.btn - 1 + n) % n) - ((b - R.btn - 1 + n) % n)),
      parte = Math.floor(p.n / L.length / POK_U) * POK_U;
    let resto = p.n - parte * L.length;
    // gli avanzi vanno una fiche alla volta a chi siede prima dopo il bottone
    L.forEach(i => {
      const x = Math.min(POK_U, resto);
      vinti[i] += parte + x;
      resto -= x;
    });
    return { n: p.n, L };
  });
  pokChiudi(R, vinti);
};
const pokSolo = (R, i) => {
  R.vinc = [{ n: pokPiatto(R), L: [i], solo: 1 }];
  pokChiudi(
    R,
    R.po.map((_, j) => (j === i ? pokPiatto(R) : 0)),
  );
};
const pokChiudi = (R, vinti) => {
  R.p = 'vince';
  R.vinti = vinti;
  R.saldo = R.po.map((_, i) => vinti[i] - R.tt[i]);
  vinti.forEach((x, i) => (R.fi[i] += x));
  R.esce = R.po.flatMap((_, i) => (R.mani[i] && !R.fi[i] ? [i] : []));
  R.mosse++;
  tintin(7, 0.6);
  clock(calm ? 0.5 : R.vinc[0].solo ? 5 : 8);
};
// si rientra una volta sola; se si gioca fino all'ultimo solo nelle prime otto mani, se no non finirebbe più
const pokRientra = (R, i) => !!R.aiuta && !R.pr[i] && (R.giri > 0 || R.giro < 8);
const pokResta = R => R.po.flatMap((_, i) => (R.fi[i] > 0 || pokRientra(R, i) ? [i] : []));
const pokAvanti = R => {
  pokRegala(R);
  const V = pokResta(R);
  if (V.length > 1 && !(R.giri && R.giro + 1 >= R.giri)) return pokMani(R);
  // finisce quando resta uno solo; con un numero di mani vince chi ha più fiches, tolte quelle avute rientrando
  if (V.length < 2) return tavPremia(R, V[0]);
  const N = R.po.map((_, i) => (R.fi[i] ? pokNetto(R, i) : -1e9)),
    L = N.flatMap((x, i) => (x === Math.max(...N) ? [i] : []));
  tavPremia(R, L.length > 1 ? L : L[0]);
};
/* IL COMPUTER. Guarda solo le sue due carte e quelle sul tavolo: prova 140 finali a caso e vede quante volte vince */
const pokForza = (R, k) => {
  const mie = R.mani[k],
    note = [...mie, ...R.bo],
    resto = Array.from({ length: 52 }, (_, c) => c).filter(c => !note.includes(c)),
    altri = Math.min(4, pokVivi(R).length - 1),
    giri = 140;
  let vinte = 0;
  for (let g = 0; g < giri; g++) {
    const usa = 5 - R.bo.length + altri * 2;
    for (let i = 0; i < usa; i++) {
      const j = i + rnd(resto.length - i);
      [resto[i], resto[j]] = [resto[j], resto[i]];
    }
    const B = [...R.bo, ...resto.slice(0, 5 - R.bo.length)],
      io = pokMano([...mie, ...B]).v;
    let pari = 1,
      ok = 1;
    for (let a = 0; a < altri && ok; a++) {
      const q = 5 - R.bo.length + a * 2,
        v = pokMano([resto[q], resto[q + 1], ...B]).v;
      if (v > io) ok = 0;
      else if (v === io) pari++;
    }
    if (ok) vinte += 1 / pari;
  }
  return vinte / giri;
};
const pokPensa = (R, k = R.t) => {
  const { c, r } = pokPuo(R, k),
    f = pokForza(R, k),
    n = pokVivi(R).length,
    giusta = 1 / Math.min(5, n),
    piatto = pokPiatto(R),
    caso = Math.random(),
    alza = q => {
      if (!r) return pokFai(R, 'c');
      const x = Math.ceil((R.alta + Math.max(R.gb, (piatto + c) * q)) / 10) * 10;
      // più di due terzi delle fiches: tanto vale metterle tutte
      pokFai(R, 'r', x > R.bt[k] + R.fi[k] * 0.66 ? r[1] : Math.min(r[1], Math.max(r[0], x)));
    };
  if (!c)
    return f > giusta * 1.45 ? (caso < 0.75 ? alza(0.4 + caso * 0.5) : pokFai(R, 'c')) : caso < 0.07 ? alza(0.5) : pokFai(R, 'c');
  const prezzo = c / (piatto + c),
    poco = c <= R.gb && !R.bo.length;
  if (f > Math.max(giusta * 1.7, 0.42) && caso < 0.55 && R.vol < 4) return alza(0.6 + caso * 0.6);
  // più è grande la puntata rispetto a quello che ha, più vuole essere sicuro
  if (f > prezzo + (c / (R.fi[k] + R.bt[k] + 1)) * 0.18 || (poco && f > giusta * 0.72)) return pokFai(R, 'c');
  pokFai(R, 'l');
};
/* DOVE CI SI SIEDE: due file, sopra e sotto le carte comuni, in senso orario dal basso a destra.
   { x, y: il nome, v: 1 se le carte gli stanno sotto e -1 se gli stanno sopra } */
const pokPosti = (n, t) => {
  const sotto = Math.ceil(n / 2),
    fila = (k, v) =>
      Array.from({ length: k }, (_, i) => {
        const u = k > 1 ? (i / (k - 1)) * 2 - 1 : 0, // chi sta di lato è un po' più verso il centro, come a un tavolo ovale
          da = 2 * t.rem + u * u * t.h * 0.025;
        return { x: ((i + 0.5) * t.w) / k, y: v > 0 ? da : t.h - da, v };
      });
  return [...fila(sotto, -1).reverse(), ...fila(n - sotto, 1)];
};
/* IL TAVOLO: le persone intorno, in senso orario; al centro le carte comuni e il piatto */
const pokScena = (R, t) => {
  const n = R.po.length,
    { rem } = t,
    alto = t.w < t.h,
    tanti = n > 6,
    ch = Math.min(t.h * (alto ? 0.13 : tanti ? 0.195 : 0.225), t.w * (alto ? 0.21 : 0.16)),
    c = ch * Francese.forma,
    P = pokPosti(n, t),
    posto = t.w / Math.ceil(n / 2),
    stretti = posto < 15 * rem,
    // la carta in mano: due scoperte devono starci nel posto
    cm = Math.min(t.h * (alto ? 0.11 : tanti ? 0.135 : 0.15) * Francese.forma, posto * 0.44, c * 0.8),
    hm = cm / Francese.forma,
    sm = cm / c,
    cx = t.w / 2,
    cy = t.h * 0.47, // un po' più su della metà: sotto c'è scritto il piatto
    fi = Math.max(20, Math.min(c * 0.42, 2.6 * rem)), // come in css/24-fiches.css
    carte = [],
    pezzi = [],
    fine = R.s === 'fine',
    vince = R.p === 'vince' || fine,
    conta = R.mani.filter(Boolean).length,
    passo = calm ? 0 : pokPasso(R),
    dado = { x: cx, y: cy, r: 0, giu: 1, s: 0.7 },
    solo = vince && R.vinc?.[0].solo,
    // allo scoperto: le cinque carte del punto più alto
    capo = vince && !solo && R.vinc ? R.vinc.at(-1).L[0] : null,
    cinque = capo != null ? R.val[capo].c : [];
  // le carte comuni
  const largo = c * 1.09;
  for (let j = 0; j < 5; j++) {
    const x = cx + (j - 2) * largo;
    pezzi.push({ id: 'b' + j, x, y: cy, k: 'pokposto', h: '<i></i>', z: 0 });
    if (R.bo[j] == null) continue;
    const nuove = R.bo.length === 3 ? 0 : R.bo.length - 1;
    carte.push({
      id: R.bo[j],
      c: R.bo[j],
      x,
      y: cy,
      z: 20 + j,
      da: { x: cx - 3.2 * largo, y: cy - ch * 0.3, giu: 1, o: 0 },
      rit: j >= nuove ? (j - nuove) * 0.22 : 0,
      k: capo != null ? (cinque.includes(R.bo[j]) ? 'suoi' : 'perde') : '',
    });
  }
  const nel = R.tt.reduce((a, x, i) => a + x - R.bt[i], 0);
  if (R.p !== 'inizio' && nel > 0 && !vince)
    pezzi.push({
      id: 'piatto',
      x: cx,
      y: cy + ch / 2 + 1.35 * rem,
      k: 'pokpiatto',
      h: `<span><small>Piatto</small><b class="cifre">${nel}</b></span>`,
      z: 30,
    });
  R.po.forEach((id, i) => {
    const { x: px, y: y0, v: vy } = P[i],
      // il nome su due righe è più alto
      hn = (stretti ? 2.6 : 1.7) * rem,
      py = y0 + (stretti ? vy * 0.6 * rem : 0),
      ho = R.mani[i],
      dentro = ho && !R.lascia[i],
      tocca = R.p === 'tira' && R.t === i,
      primo = vince && (fine ? [R.vince].flat().includes(i) : R.vinti?.[i] > 0),
      aperte = R.scop[i] || (daSolo(R) && sullaTv(id)),
      // le carte stanno accanto al nome, dalla parte del centro; quello che ha detto sul loro bordo, poi la puntata
      mx = px,
      my = py + vy * (hn + hm / 2),
      dy = my + (vy * hm) / 2,
      punta = { x: px - fi * 0.5, y: dy + vy * (1.1 * rem + fi * 0.7) };
    pezzi.push({
      id: 's' + i,
      x: px,
      y: py,
      k: `sedia ${tocca || primo ? 'tocca' : ''} ${ho || R.fi[i] ? '' : 'spento'}`,
      h: `<span class="chi pokchi ${stretti ? (posto > 11.5 * rem ? 'stretta conav' : 'stretta') : ''}" style="--posto:${posto}px">${av(id)}<b>${N(id)}</b><i class="cifre">${fine ? pokNetto(R, i) : R.fi[i] || (ho && dentro && !vince ? 'All in' : 'Fuori')}</i></span>`,
      z: 60,
    });
    if (ho)
      ho.forEach((x, j) => {
        const ordine = (((i - R.btn - 1 + 2 * n) % n) + j * conta) * passo,
          mio = aperte && dentro;
        carte.push({
          id: x,
          ...(mio
            ? { c: x, x: mx + (j - 0.5) * cm * 1.05, y: my, r: 0 }
            : { x: mx + (j - 0.5) * cm * 0.5, y: my, r: (j - 0.5) * 9, giu: 1 }),
          ...(dentro ? {} : { x: cx + (mx - cx) * 0.3, y: cy + (my - cy) * 0.3, r: 20, o: 0, giu: 1 }),
          s: sm,
          z: 12 + j,
          da: dado,
          rit: R.mosse ? 0 : ordine,
          k: mio && capo != null ? (cinque.includes(x) && R.val[i].v === R.val[capo].v ? 'suoi' : 'perde') : '',
        });
      });
    if (R.p !== 'inizio' && !fine && i === R.btn)
      pezzi.push({
        id: 'btn',
        x: Math.max(1.1 * rem, mx - cm * 1.05 - (stretti ? 0 : 1.5 * rem)),
        y: my,
        k: 'pokbtn',
        h: '<span>D</span>',
        z: 35,
      });
    if (R.bt[i] > 0)
      pezzi.push({
        id: `f${i}`,
        // finito il giro scivolano nel piatto
        ...(R.p === 'gira' ? { x: cx, y: cy + ch / 2 + 1.35 * rem, o: 0, rit: 0.45, v: 0.5 } : punta),
        k: 'fic pokfic',
        h: `${Fiches.pila(R.bt[i], 6)}<b class="cifre">${R.bt[i]}</b>`,
        z: 26,
        da: { x: px, y: py },
      });
    if (vince && R.vinti?.[i] > 0 && !fine)
      pezzi.push({
        id: `v${i}`,
        x: punta.x,
        y: punta.y,
        k: 'fic pokfic',
        h: `${Fiches.pila(R.vinti[i], 6)}<b class="cifre">+${R.vinti[i]}</b>`,
        z: 27,
        da: { x: cx, y: cy + ch / 2 },
        rit: calm ? 0 : 0.5,
        v: 0.8,
      });
    // che cosa ha appena fatto, o il punto che ha
    const dice =
      R.val && dentro && R.scop[i] && ['scopri', 'vince'].includes(R.p)
        ? pokNome(R.val[i])
        : R.perc && dentro
          ? `${R.perc[i]}%`
          : R.cop[i]
            ? 'Non mostra'
            : vince
              ? ''
              : R.az[i];
    if (dice && ho && !fine)
      pezzi.push({
        id: 'z' + i,
        x: mx,
        y: dy,
        k: `bjtot pokdice ${posto < 130 ? 'corta' : ''} ${R.val && primo ? 'bene' : dice === 'All in' ? 'male' : dice === 'Lascia' ? 'spento' : R.perc && dentro && !R.val ? 'perc' : ''}`,
        // su un telefono i posti sono stretti: quanto mette è già scritto accanto alle fiches
        h: `<span style="--posto:${posto}px">${
          posto < 130
            ? dice
                .replace(/^(Rilancia|Punta) .*/, '$1')
                .replace(/^(Grande|Piccolo) buio/, 'Buio')
                .replace(/^(Coppia|Due coppie|Tris|Scala(?! reale| a colore)|Full|Poker|Carta alta)\b.*/, '$1')
            : dice
        }</span>`,
        z: 40,
      });
    if (R.p === 'inizio' || fine)
      if (R.fi[i] > 0) {
        // i mucchietti: larghi al massimo quanto il posto, e mai sopra o sotto il nome (in alto crescono verso il nome)
        const f = Math.max(26, Math.min(c * 0.72, 4.4 * rem)), // come in css/24-fiches.css
          s = Math.min(1, (posto * 0.92) / (f * Fiches.LARGO));
        pezzi.push({
          id: 'm' + i,
          x: mx,
          y: py + vy * (hn + 0.3 * rem + f * s * (vy > 0 ? 1.2 : 0.55)),
          s,
          k: 'fic',
          h: Fiches.mucchio(R.fi[i]),
          z: 5,
          da: R.p === 'inizio' ? { x: cx, y: cy } : { x: px, y: py },
          rit: R.p === 'inizio' ? 0.3 + i * 0.16 : 0,
        });
      }
  });
  return { c, carte: fine ? [] : carte, pezzi, apre: R.p === 'inizio' || (R.p === 'dai' && !R.mosse) };
};
/* a destra */
const pokTasti = R => {
  const { c, r } = pokPuo(R),
    k = R.t,
    tutto = c >= R.fi[k];
  return [
    ...(c ? [['pokL', '', 'Lascia', '']] : []),
    ['pokC', '', !c ? 'Check' : tutto ? `All in, ${c}` : `Vedi ${c}`, 'pri'],
    ...(r && r[0] === r[1]
      ? [['pokT', r[0], R.fi[k] + R.bt[k] === r[0] ? `All in, ${r[0]}` : `${R.alta ? 'Rilancia a' : 'Punta'} ${r[0]}`, '']]
      : []),
  ];
};
// le cifre pronte: minimo, mezza piatto, piatto, tutto
const pokPronte = (R, r) => {
  const c = pokPuo(R).c,
    p = pokPiatto(R) + c,
    q = x => Math.min(r[1], Math.max(r[0], R.alta + Math.round((p * x) / 10) * 10)),
    tutto = r[1] === R.fi[R.t] + R.bt[R.t];
  return [['Minimo', r[0]], ['½ piatto', q(0.5)], ['Piatto', R.re.li === 1 ? r[1] : q(1)], ...(tutto ? [['All in', r[1]]] : [])];
};
const pokLato = R => {
  const riga = (a, b) => `<p><span>${a}</span><b class="cifre">${b}</b></p>`;
  if (R.s === 'fine') {
    const V = [R.vince].flat(),
      L = R.po.map((id, i) => [id, pokNetto(R, i), i]).sort((a, b) => V.includes(b[2]) - V.includes(a[2]) || b[1] - a[1]);
    return `${big(V.length > 1 ? `Pari tra ${NN(V.map(i => R.po[i]))}` : `Vince ${N(R.po[V[0]])}!`, 'l')}<div class="tavvinte">${L.slice(
      0,
      6,
    )
      .map(([id, x, i]) => riga(N(id) + tifoView(R, i), x < 0 ? `−${-x}` : x))
      .join('')}</div>${R.giri && R.pr.some(x => x) ? mid('Tolte le fiches avute rientrando', 'mu') : ''}${tavFine(R)}`;
  }
  const b = pokBui(R);
  if (R.p === 'inizio')
    return `${big(`${R.dote} fiches a testa`, 'l')}${mid(R.giri ? `Vince chi ne ha di più dopo ${R.giri} mani.` : 'Si gioca finché uno le ha tutte.', 'mu')}`;
  const stato = `<div class="tavvinte">${riga('Piatto', pokPiatto(R))}${riga('Bui', `${b.p} e ${b.g}`)}${b.a ? riga('Ante', b.a) : ''}${riga('Mano', R.giri ? `${R.giro + 1} di ${R.giri}` : R.giro + 1)}</div>`;
  if (R.p === 'vince') {
    const chi = [...new Set(R.vinc.flatMap(x => x.L))],
      solo = R.vinc[0].solo,
      capo = R.vinc.at(-1).L[0];
    return `${big(`${chi.length > 1 ? 'Vincono' : 'Vince'} ${NN(chi.map(i => R.po[i]))}`, 'l')}${mid(solo ? 'Gli altri hanno lasciato' : [pokNome(R.val[capo]), pokPerche(R, capo)].filter(Boolean).join(': '), 'mu')}${
      R.vinc.length > 1
        ? `<div class="tavvinte">${R.vinc.map((x, j) => riga(`${j ? 'Piatto a parte' : 'Piatto'}, ${NN(x.L.map(i => R.po[i]))}`, x.n)).join('')}</div>`
        : ''
    }${R.esce.length ? `<p class="mid evento">${NN(R.esce.map(i => R.po[i]))}: finite le fiches</p>` : ''}${btn('pokN', 'Prossima mano', 'pri')}`;
  }
  const evento = R.presta.length
    ? `<p class="mid evento">${NN(R.presta.map(i => R.po[i]))}: rientra con ${R.dote} fiches</p>`
    : R.sale
      ? '<p class="mid evento">I bui aumentano</p>'
      : '';
  if (R.p !== 'tira')
    return `${big(R.p === 'dai' ? 'Si danno le carte' : R.p === 'scopri' ? 'Carte scoperte' : R.tutti ? 'All in!' : R.bo.length < 3 ? 'Prime puntate' : { 3: 'Il flop', 4: 'Il turn', 5: 'Il river' }[R.bo.length], 'l')}${R.p === 'dai' ? evento : ''}${stato}`;
  const { c, r } = pokPuo(R),
    tv = sullaTv(R.po[R.t]) && !manoSegreta(R);
  return `${turnoT(R)}<p class="mid evento">${c ? `Per restare mette ${c}` : 'Può fare check'}</p>${manoSegreta(R) ? manoTv(R, '', []) : ''}${
    tv
      ? row(
          ...pokTasti(R).map(([a, v, x, k]) => btn(a, x, k, v)),
          ...(r && r[0] < r[1] ? pokPronte(R, r).map(([x, v]) => btn('pokT', `${x}, ${v}`, 'sm', v)) : []),
        )
      : ''
  }${R.mosse < 3 ? evento : ''}${stato}`;
};
const pokMax = () => Math.min(10, Math.max(2, here().length));

/* IL TELEFONO (js/telefono/poker.js) */
const pokTel = (R, id) => {
  const i = seduto(R, id);
  if (R.s === 'set')
    return i >= 0
      ? attendi('Giochi anche tu', 'Tra poco arrivano le fiches. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  if (R.s === 'fine') {
    const V = [R.vince].flat();
    return attendi(
      V.includes(i < 0 ? R.tifo[id] : i) ? 'Hai vinto!' : `${V.length > 1 ? 'Vincono' : 'Vince'} ${names(V.map(x => R.po[x]))}`,
      i < 0 ? 'Bella partita.' : R.fi[i] ? `Hai finito con ${R.fi[i]} fiches.` : 'Hai finito le fiches.',
    );
  }
  if (R.p === 'inizio') return attendi(i < 0 ? 'Si comincia' : `Hai ${R.dote} fiches`, 'Guarda la TV.');
  const base = {
      m: 'f',
      g: ['poker', G.poker.c],
      aiuto: 'poker',
      ar: { due: R.mani.filter(Boolean).length === 2 ? 1 : 0 },
      bo: R.bo,
      pia: pokPiatto(R),
      tav: R.bo.map(c => [c, '']),
      tx: 'Nessuna carta sul tavolo',
    },
    chi =
      R.p === 'tira'
        ? `Tocca a ${name(R.po[R.t])}`
        : R.p === 'vince'
          ? `Vince ${names([...new Set(R.vinc.flatMap(x => x.L))].map(x => R.po[x]))}`
          : 'Guarda la TV';
  if (i < 0) return pubblicoTel(R, id, { ...base, t: chi, s: 'Guarda la TV.' });
  const H = R.mani[i];
  if (!H)
    return attendi('Hai finito le fiches', R.fi[i] || pokRientra(R, i) ? 'Rientri alla prossima mano.' : 'Ora guarda chi vince.');
  const mio = R.p === 'tira' && R.t === i,
    dentro = !R.lascia[i],
    f = {
      ...base,
      v: 'poker',
      h: H,
      fi: R.fi[i],
      met: R.bt[i],
      pu: H.length > 1 ? pokNome(pokMano([...H, ...R.bo])) : '',
      no: dentro ? 0 : 1,
    },
    k = `pk${R.id}.${R.nr}.${R.mosse}`;
  if (R.p === 'vince') {
    const s = R.saldo[i],
      puo = !R.scop[i] && dentro;
    return {
      ...f,
      k: k + R.scop[i],
      t: s > 0 ? `Hai vinto ${s}!` : R.vinti[i] && !s ? 'Pari' : R.vinti[i] || dentro ? `Hai perso ${-s}` : chi,
      s: R.vinti[i] && s < 0 ? `Dal piatto ti tornano ${R.vinti[i]} fiches.` : '',
      ...(puo ? { b: [['pokM', i, 'Mostra le mie carte a tutti', '']] } : {}),
      lib: 1,
    };
  }
  if (!mio) return { ...f, k, t: dentro ? chi : 'Hai lasciato', s: dentro ? '' : chi, lib: 1 };
  const { c, r } = pokPuo(R);
  return {
    ...f,
    k,
    t: 'Tocca a te',
    b: pokTasti(R),
    ...(r && r[0] < r[1]
      ? { n: ['pokR', r[0], r[1], POK_U], pr: pokPronte(R, r), pz: Math.min(R.gb, 100), pt: R.alta ? 1 : 0 }
      : {}),
    c,
  };
};

G.poker = {
  n: 'Poker',
  min: 2,
  prep: 1,
  prepT: () => dopoT('poker'),
  telefoni: 1,
  sub: 'Texas Hold’em',
  cerca: 'carte fiches texas holdem hold em all in piatto bui scala reale colore full',
  ic: 'poker',
  c: '#7a1f2b',
  mazzo: 'f',
  parola: 'carte',
  tv: 'Due carte a testa sul telefono, cinque in comune sulla TV.',
  tempi: { s: 'Per ogni mossa', L: [20, 40, 90], base: 40 },
  base: { n: pokMax, m: 10, fi: 1000, bu: 4, li: 0, an: 0, pr: 1, mo: 0 },
  how: [
    'Tutti ricevono le stesse fiches, finte. Hai due carte sul telefono, che vedi solo tu, e al centro della TV ne escono cinque per tutti: conta il punto più alto fatto con cinque di queste sette.',
    'Si punta quattro volte: dopo le due carte, dopo le prime tre comuni, dopo la quarta e dopo la quinta. Quando tocca a te puoi lasciare, vedere la puntata degli altri o rilanciare. Se nessuno ha puntato puoi fare check, cioè restare gratis.',
    'Vince il piatto chi resta da solo perché gli altri hanno lasciato, oppure chi ha il punto più alto alla fine. Quindi si può anche bluffare.',
    'Dal punto più alto: scala reale, scala colore, poker, full, colore, scala, tris, due coppie, coppia, carta alta. Dal telefono l’elenco si apre in ogni momento.',
    'Prima delle carte due persone, a turno, mettono i bui: una puntata obbligata, così c’è sempre qualcosa da vincere. La D sul tavolo dice chi è il mazziere.',
    'All in: metti tutte le fiches che hai. Resti in gioco fino alla fine, ma da ognuno puoi vincere al massimo quanto hai messo tu.',
    'Se qualcuno ti sbircia, con l’occhio in alto copri le carte. Alla fine chi ha perso può non mostrarle, e chi ha vinto può farle vedere.',
    'Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince la partita, 1 a chi ha tifato giusto.',
  ],
  quanti: () => Math.min(pokMax(), Math.max(2, sceltaT('poker', 'n'))),
  opz: () => {
    const n = G.poker.quanti(),
      g = k => sceltaT('poker', k);
    return [
      [
        'Al tavolo',
        n < here().length ? `Gli altri ${here().length - n} fanno il tifo e poi entrano` : 'Giocate tutti',
        `<button class="tondo" data-a="tavS" data-v="poker|n|${n - 1}" ${n < 3 ? 'disabled' : ''} aria-label="Uno in meno">${ico('minus')}</button><b class="quanti">${n}</b><button class="tondo" data-a="tavS" data-v="poker|n|${n + 1}" ${n >= pokMax() ? 'disabled' : ''} aria-label="Uno in più">${ico('plus')}</button>`,
      ],
      [
        'Quanto si gioca',
        g('m')
          ? `Dopo ${g('m')} mani vince chi ha più fiches`
          : 'Come nei tornei, finché uno le ha tutte. Può durare più di un’ora',
        segT('poker', 'm', [
          [10, '10 mani'],
          [20, '20 mani'],
          [0, 'Fino all’ultimo'],
        ]),
      ],
      [
        'Fiches a testa',
        'Sono finte. I primi bui sono 10 e 20',
        segT('poker', 'fi', [
          [500, '500'],
          [1000, '1000'],
          [2000, '2000'],
        ]),
      ],
      [
        'I bui',
        g('bu') ? `Crescono ogni ${g('bu')} mani, come nei tornei` : 'Restano 10 e 20 per tutta la partita',
        segT('poker', 'bu', [
          [4, 'Ogni 4 mani'],
          [8, 'Ogni 8 mani'],
          [0, 'Fissi'],
        ]),
      ],
      [
        'Quanto si può puntare',
        [
          'Anche tutte le fiches in una volta: la regola più usata',
          'Al massimo quanto c’è nel piatto',
          'Cifre fisse: il grande buio, e il doppio nelle ultime due carte',
        ][g('li')],
        segT('poker', 'li', [
          [0, 'Senza limite'],
          [1, 'Il piatto'],
          [2, 'Limite fisso'],
        ]),
      ],
      [
        'Chi finisce le fiches',
        g('pr')
          ? g('m')
            ? 'Rientra una volta con le fiches dell’inizio, che alla fine si tolgono dal conto'
            : 'Rientra una volta con le fiches dell’inizio, solo nelle prime 8 mani'
          : 'È fuori e guarda come va a finire',
        segT('poker', 'pr', [
          [1, 'Rientra'],
          [0, 'È fuori'],
        ]),
      ],
      [
        'L’ante',
        g('an')
          ? 'A ogni mano tutti mettono un quarto del grande buio: piatti più ricchi'
          : 'Mettono fiches prima delle carte solo i due bui',
        segT('poker', 'an', [
          [0, 'No'],
          [1, 'Sì'],
        ]),
      ],
      [
        'Chi perde alla fine',
        g('mo')
          ? 'Tutti quelli rimasti mostrano le carte'
          : 'Può non mostrare le carte, come nei tornei. Con un all in si mostrano sempre',
        segT('poker', 'mo', [
          [0, 'Può coprirle'],
          [1, 'Le mostra'],
        ]),
      ],
    ];
  },
  init: R => {
    Mazzo.prendi('f');
    siSiede(R, G.poker.quanti(), false);
  },
  via: R => {
    const n = R.po.length,
      dote = sceltaT('poker', 'fi');
    Object.assign(R, {
      giro: -1,
      nr: 0,
      mosse: 0,
      dote,
      giri: sceltaT('poker', 'm'),
      aiuta: sceltaT('poker', 'pr'),
      re: Object.fromEntries(POK_RE.map(k => [k, sceltaT('poker', k)])),
      fi: Array(n).fill(dote),
      pr: Array(n).fill(0),
      mani: Array(n).fill(null),
      bo: [],
      bt: Array(n).fill(0),
      tt: Array(n).fill(0),
      scop: Array(n).fill(0),
      cop: Array(n).fill(0),
      lascia: Array(n).fill(0),
      az: Array(n).fill(''),
      val: null,
      vinc: null,
      vinti: null,
      regalo: null,
      presta: [],
      esce: [],
      bb: null,
      sb: null,
      primo: R.primo == null ? rnd(n) : (R.primo + 1) % n,
      vince: null,
      tifaOk: 1,
      t: -1,
      p: 'inizio',
    });
    tintin(Math.min(14, n * 2), 0.5);
    clock(calm ? 0.3 : 3.2);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, pokLato(R))),
  scena: pokScena,
  // senza TV: gli altri al tavolo, con le fiches e quello che hanno appena fatto. Le carte solo se sono scoperte per tutti
  tavola: (R, id) => {
    if (R.s !== 'gioco') return null;
    const b = pokBui(R),
      io = seduto(R, id),
      fatto = i => {
        if (!R.mani[i]) return R.fi[i] ? '' : 'Fuori';
        if (R.lascia[i]) return 'Ha lasciato';
        if (R.scop[i])
          return [R.mani[i].map(Francese.breve).join(' '), R.val ? pokNome(R.val[i]) : ''].filter(Boolean).join(', ');
        return R.p === 'vince' ? (R.cop[i] ? 'Non mostra' : '') : R.az[i] || '';
      };
    return [
      ...(R.p === 'vince'
        ? [
            [
              'h',
              `${R.vinc.length > 1 || R.vinc[0].L.length > 1 ? 'Vincono' : 'Vince'} ${names([...new Set(R.vinc.flatMap(x => x.L))].map(i => R.po[i]))}`,
            ],
            [
              'm',
              R.vinc[0].solo
                ? 'Gli altri hanno lasciato'
                : [pokNome(R.val[R.vinc.at(-1).L[0]]), pokPerche(R, R.vinc.at(-1).L[0])].filter(Boolean).join(': '),
            ],
          ]
        : R.presta.length && R.mosse < 3
          ? [['p', `${names(R.presta.map(i => R.po[i]))}: rientra con ${R.dote} fiches`]]
          : []),
      [
        'righe',
        Tavola.altri(R, io).map(i => [
          Tavola.faccia(R.po[i]),
          R.p === 'vince' && R.vinti?.[i] ? `+${R.vinti[i]}` : String(R.fi[i]),
          R.p === 'tira' && R.t === i ? 2 : 0,
          fatto(i),
        ]),
      ],
      ['m', `Bui ${b.p} e ${b.g}${b.a ? `, ante ${b.a}` : ''}`],
    ];
  },
  dopo: Panno.monta,
  tel: (R, id) => prestito(R, id, i => pokTel(R, i)),
  // correggere la partita (js/tv/correggi.js): il numero è quello che uno ha, compreso quanto ha messo in questa mano
  corrNota: 'Il numero sono le fiches, comprese quelle già puntate. Se una mano è in corso cambiano dalla prossima.',
  corr: R =>
    R.s !== 'gioco'
      ? []
      : R.po.map((id, i) => {
          const v = pokHa(R, i),
            k = pokChiave(R);
          return {
            k,
            id,
            v,
            passo: 50,
            min: 0,
            max: 20000,
            cosa: 'fiches',
            sotto: R.regalo?.[i] ? 'Dalla prossima mano' : v ? '' : 'Ha finito le fiches',
            altro: v ? [] : [[k, id, R.dote, `Rientra con ${R.dote}`]],
          };
        }),
  corrFa: (R, k, id, v) => {
    const i = seduto(R, id),
      n = Math.round(+v / POK_U) * POK_U;
    // finita la mano le fiches sono girate: il valore di prima non vale più
    if (R.s !== 'gioco' || i < 0 || k !== pokChiave(R) || !(n >= 0)) return;
    const prima = pokHa(R, i);
    if (pokFermi(R)) {
      R.fi[i] = n;
      R.esce = R.esce.filter(x => !R.fi[x]);
    } else (R.regalo ||= R.po.map(() => 0))[i] += n - prima;
    return prima;
  },
  uscito: tavUscito,
  decide: ['tira'],
  senza: R => R.p === 'tira' && toccaT(R),
  end: R => {
    if (R.p === 'inizio') return pokMani(R);
    if (R.p === 'dai') return pokTocca(R, R.bb);
    if (R.p === 'carta') return pokTocca(R, R.btn);
    if (R.p === 'gira') return pokGira(R);
    if (R.p === 'scopri') return pokMostra(R);
    if (R.p === 'vince') return pokAvanti(R);
    if (robot(R.po[R.t])) return pokPensa(R);
    // tempo scaduto: check se non costa niente, se no si lascia
    say(`Tempo scaduto: ${pokPuo(R).c ? 'lascia' : 'check'}`);
    pokFai(R, 'l');
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  pokL: () => pokFai(S.R, 'l'),
  pokC: () => pokFai(S.R, 'c'),
  pokT: v => pokFai(S.R, 'r', +v),
  pokR: v => {
    const [id, n] = v.split('|');
    // da un telefono prestato gioca chi è di turno
    if (S.R.po[S.R.t] === id || manoPresta(S.R) === id) pokFai(S.R, 'r', +n);
  },
  pokM: i => {
    const R = S.R;
    if (R.p !== 'vince' || !R.mani[i]) return;
    R.scop[i] = 1;
    R.cop[i] = 0;
    fruscio(0, 0.5);
  },
  pokN: () => S.R.s === 'gioco' && S.R.p === 'vince' && pokAvanti(S.R),
});
