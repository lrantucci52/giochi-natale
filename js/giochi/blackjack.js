// Gioco: Blackjack. Tutti contro il banco, che lo fa la TV. Fiches finte, sei mazzi, regole da casinò:
// il blackjack paga 3 a 2, il banco pesca fino a 16 e si ferma a 17, con un asso o un dieci guarda subito se ha blackjack.
// R.fi le fiches di ognuno, R.pr quelle avute in prestito, R.bet le puntate, R.mn le mani { i: posto, c: carte, b: puntata, st, dv },
// R.bn le carte del banco, R.k la mano che gioca, R.as l'assicurazione (0 no, cifra sì, null non ha ancora scelto).
// R.p il momento: 'inizio' si danno le fiches, 'punta', 'dai', 'assic', 'tira' tocca a R.t, 'vede' si guarda la carta, 'banco', 'paga', 'via'.
const BJ_MIN = 10;
const bjVal = c => Math.min(10, Francese.num(c));
// il totale migliore: un asso vale 11 finché non si sballa
const bjTot = L => {
  const n = L.reduce((a, c) => a + bjVal(c), 0),
    asso = L.some(c => Francese.num(c) === 1) && n < 12;
  return { n: asso ? n + 10 : n, asso };
};
const bjNat = h => !h.dv && h.c.length === 2 && bjTot(h.c).n === 21;
const bjBanco21 = R => R.bn.length === 2 && bjTot(R.bn).n === 21;
const bjScritto = L => {
  const { n, asso } = bjTot(L);
  return asso && n < 21 ? `${n - 10} o ${n}` : `${n}`;
};
const tintin = (n = 2, at = 0) => {
  for (let i = 0; i < n; i++) {
    beep(3100 + (i % 3) * 340, 0.05, 'triangle', 0.11, at + i * 0.07);
    fruscio(at + i * 0.07, 0.25, 0.03, 5200);
  }
};
const bjPesca = R => R.mz.pop();
const bjDentro = (R, i) => R.fi[i] >= BJ_MIN;
const bjCarica = R => {
  R.mz = mix(Array.from({ length: 312 }, (_, x) => Math.floor(x / 52) * 54 + (x % 52)));
  R.mischiate = true;
};
const bjPunta = R => {
  R.giro++;
  R.p = 'punta';
  R.mn = [];
  R.bn = [];
  R.k = -1;
  R.as = R.po.map(() => 0);
  R.bet = R.po.map(() => null);
  R.presta = [];
  R.tvp = 0;
  R.mischiate = false;
  R.nr = R.giro;
  R.mosse = 0;
  // si rimischia quando ne resta un quarto, come con il cartoncino nei casinò
  if (!R.mz || R.mz.length < 80) {
    bjCarica(R);
    if (R.giro) mischia(12);
  }
  R.po.forEach((id, i) => {
    // chi le ha finite ne riceve altre, una volta sola: alla fine si tolgono
    if (!bjDentro(R, i) && R.aiuta && !R.pr[i]) {
      R.pr[i] = R.dote / 2;
      R.fi[i] += R.dote / 2;
      R.presta.push(i);
      tintin(5);
    }
    if (!bjDentro(R, i)) R.bet[i] = 0;
    else if (robot(id)) bjMetti(R, i, Math.min(R.fi[i], pick([20, 50, 50, 100, 100, 150])));
  });
  if (!R.bet.some(b => b === null)) return clock(1.6);
  clock(Math.max(20, tempoDi('blackjack')));
};
const bjMetti = (R, i, n) => {
  if (R.p !== 'punta' || R.bet[i] !== null) return;
  n = Math.min(Math.floor(R.fi[i] / 10) * 10, Math.max(BJ_MIN, n));
  R.bet[i] = R.ult[i] = n;
  R.fi[i] -= n;
  R.mosse++;
  tintin(2);
  if (!R.bet.some(b => b === null)) clock(calm ? 0.2 : 0.9);
};
const bjDai = R => {
  // chi non ha puntato in tempo mette quello di prima
  R.bet.forEach((b, i) => b === null && bjMetti(R, i, R.ult[i] || 50));
  const L = R.bet.flatMap((b, i) => (b ? [i] : []));
  R.p = 'dai';
  R.mn = L.map(i => ({ i, c: [], b: R.bet[i], st: '' }));
  for (let g = 0; g < 2; g++) {
    for (const h of R.mn) h.c.push(bjPesca(R));
    R.bn.push(bjPesca(R));
  }
  R.tifaOk = R.giro < 1 ? 1 : 0;
  const n = (L.length + 1) * 2;
  for (let i = 0; i < n; i++) fruscio(i * bjPasso(R), 0.5);
  R.mosse++;
  clock(calm ? 0.2 : n * bjPasso(R) + 0.9);
};
const bjPasso = R => Math.min(0.24, 2.6 / (R.mn.length * 2 + 2));
const bjAssic = R => {
  R.as = R.po.map((id, i) => (R.bet[i] && !robot(id) && R.fi[i] >= R.bet[i] / 2 ? null : 0));
  if (Francese.num(R.bn[0]) !== 1 || !R.as.includes(null)) return bjGuarda(R);
  R.p = 'assic';
  R.mosse++;
  clock(15);
};
const bjAssicura = (R, i, si) => {
  if (R.p !== 'assic' || R.as[i] !== null) return;
  R.as[i] = si ? R.bet[i] / 2 : 0;
  R.fi[i] -= R.as[i];
  R.mosse++;
  if (si) tintin(1);
  if (!R.as.includes(null)) clock(0.7);
};
// con un asso o un dieci il banco guarda la carta coperta: se è blackjack la mano finisce subito e nessuno perde i raddoppi
const bjGuarda = R => {
  R.as = R.as.map(x => x || 0);
  R.mosse++;
  if (bjVal(R.bn[0]) === 10 || Francese.num(R.bn[0]) === 1) {
    if (bjBanco21(R)) return bjScopri(R);
    R.guardata = 1;
  }
  R.as = R.as.map(() => 0);
  bjProssima(R);
};
const bjProssima = R => {
  const h = R.mn[++R.k];
  if (!h) return bjScopri(R);
  R.t = h.i;
  if (h.c.length < 2) h.c.push(bjPesca(R));
  // due assi divisi: una carta sola per uno, e basta
  if (bjTot(h.c).n === 21 || (h.dv && Francese.num(h.c[0]) === 1)) {
    h.st = 'sta';
    R.p = 'vede';
    R.mosse++;
    return clock(bjNat(h) ? 1.5 : 1.1);
  }
  R.p = 'tira';
  R.mosse++;
  toccaT(R, 1.1);
};
const bjPuo = R => {
  const h = R.mn[R.k],
    due = h?.c.length === 2,
    soldi = h && R.fi[h.i] >= h.b;
  return {
    doppio: due && soldi,
    divide: due && soldi && !h.dv && bjVal(h.c[0]) === bjVal(h.c[1]),
  };
};
const bjCarta = R => {
  if (R.p !== 'tira') return;
  const h = R.mn[R.k];
  h.c.push(bjPesca(R));
  fruscio(0, 0.6);
  bjDopo(R, h);
};
const bjDopo = (R, h) => {
  const { n } = bjTot(h.c);
  R.mosse++;
  if (n > 21) {
    h.st = 'sballa';
    buzz();
  } else if (n === 21 || h.rad) h.st = 'sta';
  if (!h.st) return toccaT(R, 1.1);
  R.p = 'vede';
  clock(1.3);
};
const bjSta = R => {
  if (R.p !== 'tira') return;
  R.mn[R.k].st = 'sta';
  R.mosse++;
  beep(420, 0.08);
  bjProssima(R);
};
const bjDoppio = R => {
  if (R.p !== 'tira' || !bjPuo(R).doppio) return;
  const h = R.mn[R.k];
  R.fi[h.i] -= h.b;
  h.b *= 2;
  h.rad = 1;
  tintin(3);
  bjCarta(R);
};
const bjDividi = R => {
  if (R.p !== 'tira' || !bjPuo(R).divide) return;
  const h = R.mn[R.k];
  R.fi[h.i] -= h.b;
  h.dv = 1;
  R.mn.splice(R.k + 1, 0, { i: h.i, c: [h.c.pop()], b: h.b, st: '', dv: 1 });
  tintin(2);
  R.k--;
  bjProssima(R);
};
const bjScopri = R => {
  R.p = 'banco';
  R.scop = 1;
  R.mosse++;
  fruscio(0, 0.6);
  clock(1.5);
};
const bjBanco = R => {
  const { n, asso } = bjTot(R.bn),
    // se tutti hanno sballato o hanno blackjack il banco non pesca
    serve = !bjBanco21(R) && R.mn.some(h => h.st !== 'sballa' && !bjNat(h));
  if (serve && (n < 17 || (n === 17 && asso && R.molle))) {
    R.bn.push(bjPesca(R));
    R.mosse++;
    fruscio(0, 0.6);
    return clock(1.3);
  }
  bjPaga(R);
};
// quanto torna indietro da una mano: 0 persa, la puntata se è pari, il doppio se è vinta, due volte e mezzo con il blackjack
const bjEsito = (R, h) => {
  const b = bjTot(R.bn).n,
    n = bjTot(h.c).n;
  if (n > 21) return ['sballa', 0];
  if (bjBanco21(R)) return bjNat(h) ? ['pari', h.b] : ['persa', 0];
  if (bjNat(h)) return ['blackjack', h.b * 2.5];
  if (b > 21 || n > b) return ['vinta', h.b * 2];
  return n === b ? ['pari', h.b] : ['persa', 0];
};
const bjPaga = R => {
  R.p = 'paga';
  R.mosse++;
  R.saldo = R.po.map((_, i) => -R.as[i]);
  for (const h of R.mn) {
    const [e, x] = bjEsito(R, h);
    h.es = e;
    h.to = x;
    R.fi[h.i] += x;
    R.saldo[h.i] += x - h.b;
  }
  // l'assicurazione paga 2 a 1 se il banco ha blackjack
  R.as.forEach((x, i) => {
    if (!x || !bjBanco21(R)) return;
    R.fi[i] += x * 3;
    R.saldo[i] += x * 3;
  });
  if (R.saldo.some(x => x > 0)) tintin(6, 0.5);
  else buzz();
  clock(calm ? 0.5 : 5);
};
const bjNetto = (R, i) => R.fi[i] - R.pr[i];
const bjFine = R => {
  const N = R.po.map((_, i) => bjNetto(R, i)),
    m = Math.max(...N),
    L = N.flatMap((x, i) => (x === m ? [i] : []));
  tavPremia(R, m <= 0 ? null : L.length > 1 ? L : L[0]);
};
const bjAvanti = R => {
  // finite le mani, o nessuno ha più fiches
  const vivi = R.po.some((id, i) => bjDentro(R, i) || (R.aiuta && !R.pr[i]));
  if (R.giro + 1 >= R.giri || !vivi) return bjFine(R);
  R.scop = 0;
  bjPunta(R);
};
/* il computer: la strategia più semplice */
const bjPensa = R => {
  const h = R.mn[R.k],
    { n, asso } = bjTot(h.c),
    b = Francese.num(R.bn[0]) === 1 ? 11 : bjVal(R.bn[0]),
    P = bjPuo(R),
    v = bjVal(h.c[0]);
  if (P.divide && (v === 1 || v === 8 || ([2, 3, 6, 7, 9].includes(v) && b < 7))) return bjDividi(R);
  if (P.doppio && !asso && (n === 11 || (n === 10 && b < 10) || (n === 9 && b > 2 && b < 7))) return bjDoppio(R);
  if (asso ? n < 18 || (n === 18 && b > 8) : n < 12 || (n < 17 && b > 6) || (n === 12 && b < 4)) return bjCarta(R);
  bjSta(R);
};
/* il tavolo: il banco in alto, le persone ad arco in basso */
const bjScena = (R, t) => {
  const n = R.po.length,
    { rem } = t,
    posto = Math.min(t.w / n, t.w * 0.3),
    ch = Math.min(t.h * 0.2, posto * 0.86),
    c = ch * Francese.forma,
    cx = t.w / 2,
    f = Math.max(26, Math.min(c * 0.72, 4.4 * rem)),
    carte = [],
    pezzi = [],
    dado = { x: t.w - 0.75 * c - 1.6 * rem, y: 0.6 * ch + 1.6 * rem, r: 0, giu: 1, s: 0.86 },
    scarti = { x: 0.75 * c + 1.6 * rem, y: dado.y, r: -8, giu: 1, s: 0.86 },
    yb = 3.6 * rem + ch / 2,
    fine = R.s === 'fine',
    paga = R.p === 'paga',
    via = R.p === 'via',
    passo = calm ? 0 : bjPasso(R),
    vivi = R.mn.length,
    luogo = Array.from({ length: n }, (_, i) => {
      const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
      return { x: cx - u * (t.w / 2 - t.w / n / 2), y: t.h - 2.2 * rem - u * u * t.h * (n > 4 ? 0.12 : 0.05) };
    });
  // la scritta sul panno
  pezzi.push({
    id: 'scritta',
    x: cx,
    y: yb + ch / 2,
    k: 'bjscritta',
    h: `<svg viewBox="0 0 800 130" aria-hidden="true"><path id="bjarco" d="M60 10Q400 130 740 10" fill="none"/><text font-size="30" letter-spacing=".06em"><textPath href="#bjarco" startOffset="50%" text-anchor="middle">IL BLACKJACK PAGA 3 A 2</textPath></text><path id="bjarco2" d="M110 52Q400 158 690 52" fill="none"/><text font-size="20" letter-spacing=".06em"><textPath href="#bjarco2" startOffset="50%" text-anchor="middle">${R.molle ? 'IL BANCO PESCA CON ASSO E 6' : 'IL BANCO SI FERMA A 17'}</textPath></text></svg>`,
    z: 0,
  });
  const bt = R.bn.length ? (R.scop ? bjScritto(R.bn) : bjScritto(R.bn.slice(0, 1)).replace('1 o 11', '11')) : '';
  pezzi.push({
    id: 'banco',
    x: cx,
    y: 1.9 * rem,
    k: `sedia ${R.p === 'banco' ? 'tocca' : ''}`,
    h: `<span class="chi banco"><b>Banco</b>${bt ? `<i class="cifre">${R.scop && bjTot(R.bn).n > 21 ? 'Sballa' : R.scop && bjBanco21(R) ? 'Blackjack' : bt}</i>` : ''}</span>`,
    z: 60,
  });
  // il mazzo a destra
  R.mz.slice(-8).forEach((x, i) => carte.push({ id: 'm' + x, ...dado, x: dado.x - i * 0.6, y: dado.y - i * 0.9, z: 2 }));
  const metti = (x, o, giro, posto) =>
    carte.push({
      id: x,
      c: x,
      da: dado,
      rit: R.p === 'dai' ? (giro * (vivi + 1) + posto) * passo : 0,
      giu: 0,
      ...o,
      ...(via ? { ...scarti, o: 0, v: 0.6 } : {}),
    });
  R.bn.forEach((x, j) => {
    const larga = Math.min(c * 1.06, (t.w * 0.4) / R.bn.length),
      cop = j === 1 && !R.scop;
    metti(x, { x: cx + (j - (R.bn.length - 1) / 2) * larga, y: yb, z: 10 + j, ...(cop ? { giu: 1, c: null } : {}) }, j, vivi);
  });
  R.po.forEach((id, i) => {
    const p = luogo[i],
      M = R.mn.filter(h => h.i === i),
      ora = R.p === 'tira' || R.p === 'vede' ? R.mn[R.k]?.i === i : R.p === 'punta' ? R.bet[i] === null : false,
      y = p.y - 2 * rem - ch / 2,
      yf = y - ch / 2 - f * 0.75,
      s = R.saldo?.[i];
    pezzi.push({
      id: 's' + i,
      x: p.x,
      y: p.y,
      k: `sedia ${ora || (fine && [R.vince].flat().includes(i)) ? 'tocca' : ''} ${bjDentro(R, i) || M.length ? '' : 'spento'}`,
      h: `<span class="chi ${n > 7 ? 'stretta' : ''}">${av(id)}<b>${N(id)}</b><i class="cifre">${fine ? bjNetto(R, i) : R.fi[i]}</i></span>`,
      z: 60,
    });
    // la sua pila: si vede quando si danno le fiches, mentre si punta e alla fine
    const pila = R.p === 'inizio' || (R.p === 'punta' && R.giro === 0) || fine;
    if (pila && R.fi[i] > 0)
      pezzi.push({
        id: 'f' + i,
        x: p.x,
        y,
        k: 'fic',
        h: Fiches.pila(R.fi[i], 12),
        z: 5,
        da: R.p === 'inizio' ? { x: cx, y: yb } : { x: p.x, y: p.y },
        rit: R.p === 'inizio' ? 0.3 + i * 0.16 : 0,
      });
    if (R.p === 'punta' && R.bet[i])
      pezzi.push({
        id: `b${i}.0`,
        x: p.x,
        y: yf,
        k: 'fic',
        h: Fiches.pila(R.bet[i]) + `<b class="cifre">${R.bet[i]}</b>`,
        z: 6,
        da: { x: p.x, y: p.y },
      });
    M.forEach((h, q) => {
      const due = M.length > 1,
        hx = p.x + (due ? (q ? 1 : -1) * posto * 0.24 : 0),
        sc = due ? 0.78 : 1,
        k = h.c.length,
        passoC = Math.min(c * 0.42, (posto * (due ? 0.46 : 0.92) - c * sc) / Math.max(1, k - 1)),
        gioca = R.mn[R.k] === h && (R.p === 'tira' || R.p === 'vede'),
        tot = bjTot(h.c).n;
      h.c.forEach((x, j) =>
        metti(
          x,
          { x: hx + (j - (k - 1) / 2) * passoC, y: y - (j - (k - 1) / 2) * ch * 0.05, s: sc, z: 10 + j, k: gioca ? 'suoi' : '' },
          j,
          R.mn.indexOf(h),
        ),
      );
      const vinta = paga && ['vinta', 'blackjack'].includes(h.es),
        testo = paga
          ? { sballa: 'Sballa', persa: `−${h.b}`, pari: 'Pari', vinta: `+${h.b}`, blackjack: `+${h.b * 1.5}` }[h.es]
          : h.st === 'sballa'
            ? 'Sballa'
            : bjNat(h)
              ? 'Blackjack'
              : bjScritto(h.c);
      if (!via && h.c.length)
        pezzi.push({
          id: `t${i}.${q}`,
          x: hx,
          y: y + (ch * sc) / 2 - 0.2 * rem,
          k: `bjtot ${vinta || (bjNat(h) && !paga) ? 'bene' : h.st === 'sballa' || h.es === 'persa' ? 'male' : tot === 21 ? 'bene' : ''}`,
          h: `<span class="cifre">${testo}</span>`,
          z: 40,
          rit: R.p === 'dai' ? 2 * (vivi + 1) * passo : 0,
          da: { x: hx, y: y + (ch * sc) / 2 - 0.2 * rem, o: 0 },
        });
      // la puntata: se è persa va al banco, se è vinta ne arriva altrettanta
      const persa = paga && ['persa', 'sballa'].includes(h.es),
        casa = via || (paga && persa);
      if (!(via && ['persa', 'sballa'].includes(h.es)))
        pezzi.push({
          id: `b${i}.${q}`,
          x: persa ? cx : via ? p.x : hx - (vinta ? f * 0.55 : 0),
          y: persa ? yb - ch : via ? p.y : yf,
          k: 'fic',
          h: Fiches.pila(h.b) + (casa || paga ? '' : `<b class="cifre">${h.b}</b>`),
          z: 6,
          o: casa ? 0 : 1,
          v: casa ? 0.8 : undefined,
          rit: persa ? 0.7 : 0,
          da: { x: p.x, y: p.y },
        });
      if ((vinta || via) && ['vinta', 'blackjack'].includes(h.es))
        pezzi.push({
          id: `v${i}.${q}`,
          x: via ? p.x : hx + f * 0.55,
          y: via ? p.y : yf,
          k: 'fic',
          h: Fiches.pila(h.to - h.b),
          z: 7,
          o: via ? 0 : 1,
          v: 0.8,
          rit: via ? 0 : 0.7,
          da: { x: cx, y: yb },
        });
    });
    if (R.as[i])
      pezzi.push({
        id: 'a' + i,
        x: p.x + f * 1.5,
        y: yf + f * 0.4,
        k: 'fic mini',
        h: Fiches.pila(R.as[i]),
        z: 6,
        da: { x: p.x, y: p.y },
        ...(paga || via ? { o: 0, y: yb } : {}),
      });
    if (paga && s && M.length > 1)
      pezzi.push({
        id: 'z' + i,
        x: p.x,
        y: yf - f,
        k: 'bjtot',
        h: `<span class="cifre">${s > 0 ? '+' : '−'}${Math.abs(s)}</span>`,
        z: 40,
        rit: 1,
      });
  });
  return { c, carte, pezzi, apre: R.p === 'inizio' };
};
/* a destra */
const bjBottoni = R => {
  const P = bjPuo(R);
  return [
    ['bjC', '', 'Carta', 'pri'],
    ['bjS', '', 'Stai', ''],
    ...(P.doppio ? [['bjR', '', 'Raddoppia', '']] : []),
    ...(P.divide ? [['bjV', '', 'Dividi', '']] : []),
  ];
};
const bjClassifica = R => {
  const L = R.po.map((id, i) => [id, bjNetto(R, i), i]).sort((a, b) => b[1] - a[1]);
  return `<div class="tavvinte">${L.slice(0, 6)
    .map(([id, x, i]) => `<p><span>${N(id)}${tifoView(R, i)}</span><b class="cifre">${x}</b></p>`)
    .join('')}</div>`;
};
const bjLato = R => {
  const chi = L => `<div class="facce">${L.map(av).join('')}</div>`,
    orologio = `<b class="cifre orat" id="clock" role="timer">${left()}</b>`,
    mano = mid(`Mano ${R.giro + 1} di ${R.giri}`, 'mu');
  if (R.s === 'fine') {
    const v = R.vince;
    return `${big(v == null ? 'Vince il banco!' : Array.isArray(v) ? `Pari tra ${names(v.map(i => R.po[i]))}` : `Vince ${N(R.po[v])}!`, 'l')}${bjClassifica(R)}${R.pr.some(x => x) ? mid('Tolte le fiches avute in prestito', 'mu') : ''}${tavFine(R)}`;
  }
  if (R.p === 'inizio') return `${big(`${R.dote} fiches a testa`, 'l')}${mid('Vince chi ne ha di più dopo l’ultima mano.', 'mu')}`;
  if (R.p === 'punta') {
    const mancano = R.po.filter((_, i) => R.bet[i] === null),
      tv = mancano.find(sullaTv),
      i = R.po.indexOf(tv);
    return `<div class="tavturno"><p><small>Mano ${R.giro + 1} di ${R.giri}</small><b>${mancano.length ? 'Puntate!' : 'Si comincia'}</b></p>${mancano.length ? orologio : ''}</div>${
      R.mischiate && R.giro ? mid('Si rimischia', 'mu') : ''
    }${R.presta.length ? `<p class="mid evento">${esc(names(R.presta.map(x => R.po[x])))}: altre ${R.dote / 2} fiches, da restituire alla fine</p>` : ''}${
      tv
        ? `<div class="tvmano">${mid(`Quanto punta <b>${N(tv)}</b>?`)}<div class="tvfic">${bjTagli(R.fi[i])
            .map(
              v =>
                `<button data-a="bjF" data-v="${v}" ${R.tvp + v > R.fi[i] ? 'disabled' : ''} aria-label="Aggiungi ${v}">${Fiches.svg(v)}</button>`,
            )
            .join(
              '',
            )}</div>${row(btn('bjM', R.tvp ? `Punta ${R.tvp}` : 'Scegli le fiches', 'pri', i, !R.tvp), R.tvp ? btn('bjF', 'Togli', '', 0) : '')}</div>`
        : mancano.length
          ? `${mid('Aspettiamo', 'mu')}${chi(mancano)}`
          : ''
    }`;
  }
  if (R.p === 'assic') {
    const L = R.po.filter((id, i) => R.as[i] === null),
      tv = L.find(sullaTv),
      i = R.po.indexOf(tv);
    return `<div class="tavturno"><p><small>Il banco ha un asso</small><b>Assicurazione?</b></p>${orologio}</div>${mid('Metà puntata: se il banco ha blackjack rende il doppio.', 'mu')}${
      tv
        ? `${mid(`<b>${N(tv)}</b>`)}${row(btn('bjA', `Sì, ${R.bet[i] / 2}`, '', `${i}|1`), btn('bjA', 'No', 'pri', `${i}|0`))}`
        : L.length
          ? chi(L)
          : ''
    }`;
  }
  if (R.p === 'tira' || R.p === 'vede') {
    const h = R.mn[R.k],
      id = R.po[h.i],
      due = R.mn.filter(x => x.i === h.i);
    return `${R.p === 'tira' ? turnoT(R) : `<div class="tavturno">${av(id)}<p><small>${N(id)}</small><b>${h.st === 'sballa' ? 'Sballa!' : bjNat(h) ? 'Blackjack!' : bjTot(h.c).n}</b></p></div>`}${
      R.p === 'tira'
        ? `<p class="mid evento">Ha ${bjScritto(h.c)}${due.length > 1 ? `, ${due.indexOf(h) ? 'seconda' : 'prima'} mano` : ''}</p>`
        : ''
    }${R.p === 'tira' && sullaTv(id) ? row(...bjBottoni(R).map(([a, v, t, c]) => btn(a, t, c, v))) : ''}`;
  }
  if (R.p === 'banco') return `${big(bjBanco21(R) ? 'Blackjack del banco!' : `Il banco ha ${bjScritto(R.bn)}`, 'l')}${mano}`;
  if (R.p === 'paga' || R.p === 'via') {
    const b = bjTot(R.bn).n;
    return `${big(b > 21 ? 'Il banco sballa!' : bjBanco21(R) ? 'Blackjack del banco' : `Il banco fa ${b}`, 'l')}${bjClassifica(R)}${mano}`;
  }
  return mano;
};
// quattro fiches per puntare: di più confondono
const bjTagli = n => (n >= 1500 ? [50, 100, 500, 1000] : [10, 50, 100, 500]);
const bjMax = () => Math.min(10, Math.max(1, here().length));

G.blackjack = {
  n: 'Blackjack',
  min: 1,
  prep: 1,
  telefoni: 1,
  sub: 'Fiches contro il banco',
  cerca: 'carte fiches casinò ventuno 21 banco puntare scommettere black jack',
  ic: 'blackjack',
  c: '#17181c',
  mazzo: 'f',
  tv: 'Vicino a 21 senza superarlo. Si gioca contro il banco, non tra di voi.',
  tempi: { s: 'Per puntare e per ogni mossa', L: [15, 30, 60], base: 30 },
  base: { n: () => Math.min(bjMax(), 7), m: 5, fi: 1000, pr: 1, mo: 0 },
  how: [
    'Tutti ricevono le stesse fiches, finte. A ogni mano ognuno punta dal telefono, poi arrivano due carte a testa.',
    'Bisogna avvicinarsi a 21 senza superarlo. Le figure valgono 10, l’asso vale 1 oppure 11, come ti conviene.',
    'Quando tocca a te: «Carta» ne prende un’altra, «Stai» ti ferma. Se superi 21 sballi e perdi la puntata.',
    'Alla fine gioca il banco, cioè la TV: pesca fino a 16 e si ferma a 17. Chi ha di più vince quanto ha puntato, a pari punti la puntata torna indietro.',
    'Asso e una carta da 10 nelle prime due carte sono un blackjack: batte ogni altro 21 e paga 3 a 2, cioè 150 se hai puntato 100.',
    '«Raddoppia»: metti un’altra puntata uguale, prendi una carta sola e ti fermi.',
    '«Dividi»: con due carte dello stesso valore ne fai due mani, ognuna con la sua puntata. Si fa una volta sola. Due assi divisi ricevono una carta per uno, e un 21 fatto così non è un blackjack.',
    'Se il banco mostra un asso puoi assicurarti con metà puntata: se ha blackjack l’assicurazione rende il doppio, se no la perdi.',
    'Con un asso o un 10 il banco guarda subito la carta coperta: se ha blackjack la mano finisce lì.',
    'Si usano sei mazzi, rimischiati quando ne resta un quarto. Si gioca in 10 al massimo: chi resta fuori fa il tifo.',
    'Vince chi ha più fiches dopo l’ultima mano: 3 punti in classifica, 1 a chi ha tifato giusto.',
  ],
  quanti: () => Math.min(bjMax(), Math.max(1, sceltaT('blackjack', 'n'))),
  opz: () => {
    const n = G.blackjack.quanti();
    return [
      [
        'Al tavolo',
        n < here().length ? `Gli altri ${here().length - n} fanno il tifo e poi entrano` : 'Giocate tutti',
        `<button class="tondo" data-a="tavS" data-v="blackjack|n|${n - 1}" ${n < 2 ? 'disabled' : ''} aria-label="Uno in meno">${ico('minus')}</button><b class="quanti">${n}</b><button class="tondo" data-a="tavS" data-v="blackjack|n|${n + 1}" ${n >= bjMax() ? 'disabled' : ''} aria-label="Uno in più">${ico('plus')}</button>`,
      ],
      [
        'Quante mani',
        'Poi vince chi ha più fiches',
        segT('blackjack', 'm', [
          [3, '3'],
          [5, '5'],
          [10, '10'],
        ]),
      ],
      [
        'Fiches a testa',
        'Sono finte: la puntata minima è 10',
        segT('blackjack', 'fi', [
          [500, '500'],
          [1000, '1000'],
          [2000, '2000'],
        ]),
      ],
      [
        'Chi le finisce',
        sceltaT('blackjack', 'pr') ? 'Ne riceve altre una volta, e alla fine le restituisce' : 'Guarda fino alla fine',
        segT('blackjack', 'pr', [
          [1, 'Riparte'],
          [0, 'È fuori'],
        ]),
      ],
      [
        'Il banco con asso e 6',
        sceltaT('blackjack', 'mo') ? 'Pesca ancora: per voi è più difficile' : 'Si ferma, come in quasi tutti i casinò europei',
        segT('blackjack', 'mo', [
          [0, 'Si ferma'],
          [1, 'Pesca'],
        ]),
      ],
    ];
  },
  init: R => siSiede(R, G.blackjack.quanti(), false),
  via: R => {
    const n = R.po.length,
      dote = sceltaT('blackjack', 'fi');
    Object.assign(R, {
      giro: -1,
      nr: 0,
      mosse: 0,
      dote,
      giri: sceltaT('blackjack', 'm'),
      aiuta: sceltaT('blackjack', 'pr'),
      molle: sceltaT('blackjack', 'mo'),
      fi: Array(n).fill(dote),
      pr: Array(n).fill(0),
      ult: Array(n).fill(0),
      bet: Array(n).fill(null),
      as: Array(n).fill(0),
      mn: [],
      bn: [],
      scop: 0,
      saldo: null,
      vince: null,
      tifaOk: 1,
      t: 0,
      p: 'inizio',
    });
    bjCarica(R);
    tintin(Math.min(14, n * 2), 0.5);
    clock(calm ? 0.3 : 3.2);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, bjLato(R))),
  scena: bjScena,
  dopo: Panno.monta,
  tel: (R, id) => {
    if (R.s === 'set')
      return R.po.includes(id)
        ? attendi('Giochi anche tu', 'Tra poco arrivano le fiches. Guarda la TV.')
        : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
    const i = seduto(R, id),
      vinti = [R.vince].flat();
    if (R.s === 'fine') {
      const l = i < 0 ? R.tifo[id] : i;
      return attendi(
        R.vince == null ? 'Vince il banco' : vinti.includes(l) ? 'Hai vinto!' : `Vince ${names(vinti.map(x => R.po[x]))}`,
        i < 0 ? 'Bella partita.' : `Hai finito con ${bjNetto(R, i)} fiches.`,
      );
    }
    const M = R.mn.filter(h => h.i === i),
      base = {
        v: 'bj',
        g: ['blackjack', G.blackjack.c],
        aiuto: 'blackjack',
        lib: 1,
        fi: i < 0 ? null : R.fi[i],
        // la carta coperta del banco non parte nemmeno: al telefono arriva solo che c'è
        bn: R.bn.map((c, j) => (j === 1 && !R.scop ? -1 : c)),
        bt: R.bn.length ? bjScritto(R.scop ? R.bn : R.bn.slice(0, 1)) : '',
        mn: M.map(h => ({
          c: h.c,
          b: h.b,
          t: h.st === 'sballa' ? 'Sballa' : bjNat(h) ? 'Blackjack' : bjScritto(h.c),
          ora: R.mn[R.k] === h && M.length > 1 ? 1 : 0,
        })),
      },
      k = `bj${R.id}.${R.nr}.${R.p}.${R.k}.${R.mosse}`;
    if (i < 0)
      return pubblicoTel(R, id, {
        t: 'Guarda la TV',
        s: 'Tifi e guardi le carte sul tavolo.',
        m: 'f',
        tav: [],
        tx: 'Si gioca contro il banco',
        aiuto: 'blackjack',
      });
    if (R.p === 'inizio') return attendi(`${R.dote} fiches per te`, 'Tra poco si punta.');
    if (R.p === 'punta') {
      if (R.bet[i] === 0) return attendi('Hai finito le fiches', 'Guarda la TV.');
      if (R.bet[i] !== null) return attendi(`Hai puntato ${R.bet[i]}`, 'Aspettiamo gli altri.');
      return {
        v: 'punta',
        k: `bp${R.id}.${R.nr}`,
        g: base.g,
        t: 'Quanto punti?',
        s: R.presta.includes(i)
          ? `Le avevi finite: eccone altre ${R.dote / 2}. Alla fine le restituisci.`
          : `Mano ${R.giro + 1} di ${R.giri}`,
        fi: R.fi[i],
        ta: bjTagli(R.fi[i]),
        ul: Math.min(R.ult[i], Math.floor(R.fi[i] / 10) * 10),
        n: ['bjP', BJ_MIN, Math.floor(R.fi[i] / 10) * 10, 10],
        aiuto: 'blackjack',
      };
    }
    if (!M.length) return attendi('Hai finito le fiches', 'Guarda la TV.');
    if (R.p === 'assic' && R.as[i] === null)
      return {
        ...base,
        k: `ba${R.id}.${R.nr}`,
        t: 'Ti assicuri?',
        s: 'Metà puntata: se il banco ha blackjack rende il doppio.',
        b: [
          ['bjA', `${i}|1`, `Sì, metto ${R.bet[i] / 2}`, ''],
          ['bjA', `${i}|0`, 'No', 'pri'],
        ],
        lib: 0,
      };
    if (R.p === 'tira' && R.mn[R.k].i === i) {
      const h = R.mn[R.k];
      return { ...base, k, t: 'Tocca a te', s: `Hai ${bjScritto(h.c)}`, b: bjBottoni(R), lib: 0 };
    }
    if (R.p === 'paga' || R.p === 'via') {
      const x = R.saldo[i];
      return {
        ...base,
        k: `bv${R.id}.${R.nr}`,
        t: x > 0 ? `Hai vinto ${x}!` : x < 0 ? `Hai perso ${-x}` : 'Pari',
        s: x ? '' : 'La puntata torna a te.',
      };
    }
    return {
      ...base,
      k,
      t:
        R.p === 'banco'
          ? 'Gioca il banco'
          : ['tira', 'vede'].includes(R.p) && R.mn[R.k].i !== i
            ? `Tocca a ${name(R.po[R.mn[R.k].i])}`
            : R.p === 'vede'
              ? R.mn[R.k].st === 'sballa'
                ? 'Hai sballato'
                : 'Le tue carte'
              : 'Le tue carte',
    };
  },
  uscito: (R, via) => {
    if (R.s === 'set') return tavUscito(R, via);
    if (R.s !== 'gioco') return;
    if (R.p === 'punta') R.po.forEach((id, i) => robot(id) && R.bet[i] === null && bjMetti(R, i, 50));
    else if (R.p === 'assic') R.po.forEach((id, i) => robot(id) && R.as[i] === null && bjAssicura(R, i, 0));
    else if (R.p === 'tira' && robot(R.po[R.t]) && left() > 2) toccaT(R);
  },
  end: R => {
    if (R.p === 'inizio') return bjPunta(R);
    if (R.p === 'punta') {
      if (R.bet.includes(null)) say('Tempo scaduto: chi manca punta come prima');
      return bjDai(R);
    }
    if (R.p === 'dai') return bjAssic(R);
    if (R.p === 'assic') return bjGuarda(R);
    if (R.p === 'vede') return bjProssima(R);
    if (R.p === 'banco') return bjBanco(R);
    if (R.p === 'paga') {
      R.p = 'via';
      R.mosse++;
      return clock(calm ? 0.1 : 1);
    }
    if (R.p === 'via') return bjAvanti(R);
    if (robot(R.po[R.t])) return bjPensa(R);
    // tempo scaduto: sotto il 12 non si può sballare, quindi una carta; se no ci si ferma
    say('Tempo scaduto: gioca il computer');
    if (bjTot(R.mn[R.k].c).n < 12) return bjCarta(R);
    bjSta(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  bjC: () => bjCarta(S.R),
  bjS: () => bjSta(S.R),
  bjR: () => bjDoppio(S.R),
  bjV: () => bjDividi(S.R),
  // dal telefono: «chi|quanto»
  bjP: v => {
    const [id, n] = v.split('|');
    bjMetti(S.R, seduto(S.R, id), +n);
  },
  bjA: v => {
    const [i, si] = v.split('|');
    bjAssicura(S.R, +i, +si);
  },
  // sulla TV, per chi non ha il telefono: si aggiungono fiches, poi si punta
  bjF: v => {
    S.R.tvp = +v ? S.R.tvp + +v : 0;
    if (+v) tintin(1);
  },
  bjM: i => {
    const n = S.R.tvp;
    S.R.tvp = 0;
    bjMetti(S.R, +i, n);
  },
});
