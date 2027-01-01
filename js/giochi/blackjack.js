// Gioco: Blackjack. Tutti contro il banco, che lo fa la TV. Fiches finte, sei mazzi, regole da casinò:
// il blackjack paga 3 a 2, il banco pesca fino a 16 e si ferma a 17, con un asso o un dieci guarda subito se ha blackjack.
// R.re le regole scelte prima: mo il banco pesca con asso e 6, cop la seconda carta del banco (1 coperta subito, 0 alla fine, come in
// Europa), ra il raddoppio (0 sempre, 1 con 9, 10 e 11), dv in quante mani si può dividere, resa, pg quanto paga il blackjack (0 3 a 2, 1 6 a 5).
// R.fi le fiches di ognuno, R.pr quelle avute in prestito, R.bet le puntate, R.mn le mani { i: posto, c: carte, b: puntata, st, dv },
// R.bn le carte del banco, R.k la mano che gioca, R.as l'assicurazione (0 no, cifra sì, null non ha ancora scelto).
// R.p il momento: 'inizio' si danno le fiches, 'punta', 'dai', 'assic', 'tira' tocca a R.t, 'vede' si guarda la carta, 'banco', 'paga', 'via'.
const BJ_MIN = 10;
const BJ_RE = ['mo', 'cop', 'ra', 'dv', 'resa', 'pg'];
const bjVal = c => Math.min(10, Francese.num(c));
// il totale migliore: un asso vale 11 finché non si sballa
const bjTot = L => {
  const n = L.reduce((a, c) => a + bjVal(c), 0),
    asso = L.some(c => Francese.num(c) === 1) && n < 12;
  return { n: asso ? n + 10 : n, asso };
};
const bjNat = h => !h.dv && h.c.length === 2 && bjTot(h.c).n === 21;
const bjBanco21 = R => R.bn.length === 2 && bjTot(R.bn).n === 21;
// quanto si vince con un blackjack
const bjPremio = (R, b) => (R.re.pg ? (b * 6) / 5 : (b * 3) / 2);
// il totale da scrivere: con un asso ce ne sono due, finché si può ancora pescare
const bjScritto = (L, fermo) => {
  const { n, asso } = bjTot(L);
  return asso && n < 21 && !fermo ? `${n - 10} o ${n}` : `${n}`;
};
// quello del banco: all'inizio si vede una carta sola
const bjScrittoBanco = R =>
  R.scop ? bjScritto(R.bn, bjTot(R.bn).n > 16 && !(R.p === 'banco' && R.re.mo)) : `${bjTot(R.bn.slice(0, 1)).n}`;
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
  R.asv = null;
  R.pari = {};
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
    else if (robot(id)) bjMetti(R, i, Math.min(R.fi[i], [20, 50, 50, 100, 100, 150][rnd(6)]));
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
    if (!g || R.re.cop) R.bn.push(bjPesca(R));
  }
  R.tifaOk = R.giro < 1 ? 1 : 0;
  const n = (L.length + 1) * 2;
  for (let i = 0; i < n; i++) fruscio(i * bjPasso(R), 0.5);
  R.mosse++;
  clock(calm ? 0.2 : n * bjPasso(R) + 0.9);
};
const bjPasso = R => Math.min(0.24, 2.6 / (R.mn.length * 2 + 2));
const bjSicura = (R, i) => !R.re.pg && R.mn.some(h => h.i === i && bjNat(h));
const bjAssic = R => {
  // con un blackjack pagato 3 a 2 la vincita sicura si può prendere anche senza altre fiches: R.pari la segna
  R.pari = {};
  R.as = R.po.map((id, i) => (R.bet[i] && !robot(id) && (R.fi[i] >= R.bet[i] / 2 || bjSicura(R, i)) ? null : 0));
  if (Francese.num(R.bn[0]) !== 1 || !R.as.includes(null)) return bjGuarda(R);
  R.p = 'assic';
  R.mosse++;
  clock(15);
};
const bjAssicura = (R, i, si) => {
  if (R.p !== 'assic' || R.as[i] !== null) return;
  if (si && R.fi[i] < R.bet[i] / 2) {
    if (!bjSicura(R, i)) return;
    R.pari[i] = 1;
  }
  R.as[i] = si && !R.pari[i] ? R.bet[i] / 2 : 0;
  R.fi[i] -= R.as[i];
  R.mosse++;
  if (si) tintin(1);
  if (!R.as.includes(null)) clock(0.7);
};
// con un asso o un dieci il banco guarda la carta coperta: se è blackjack la mano finisce subito e nessuno perde i raddoppi
const bjGuarda = R => {
  R.as = R.as.map(x => x || 0);
  R.mosse++;
  if (R.re.cop && (bjVal(R.bn[0]) === 10 || Francese.num(R.bn[0]) === 1)) {
    if (bjBanco21(R)) return bjScopri(R);
    // l'assicurazione è persa: le fiches vanno subito al banco
    R.asv = R.as;
    R.as = R.as.map(() => 0);
  }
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
    soldi = h && R.fi[h.i] >= h.b,
    { n, asso } = bjTot(h?.c || []);
  return {
    // con 11 o meno non si può sballare: fermarsi non ha senso, e al casinò non si può
    sta: n > 11,
    doppio: due && soldi && (!R.re.ra || (!asso && n > 8 && n < 12)),
    divide: due && soldi && bjVal(h.c[0]) === bjVal(h.c[1]) && R.mn.filter(x => x.i === h.i).length < R.re.dv,
    resa: due && !!R.re.resa && !h.dv,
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
  if (R.p !== 'tira' || !bjPuo(R).sta) return;
  R.mn[R.k].st = 'sta';
  R.mosse++;
  beep(420, 0.08);
  bjProssima(R);
};
// ci si arrende: metà puntata torna indietro e la mano è finita
const bjResa = R => {
  if (R.p !== 'tira' || !bjPuo(R).resa) return;
  R.mn[R.k].st = 'resa';
  R.mosse++;
  beep(260, 0.16);
  R.p = 'vede';
  clock(1);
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
  if (R.bn.length < 2) R.bn.push(bjPesca(R));
  R.mosse++;
  fruscio(0, 0.6);
  clock(1.5);
};
const bjBanco = R => {
  const { n, asso } = bjTot(R.bn),
    // se tutti hanno sballato, si sono arresi o hanno blackjack il banco non pesca
    serve = !bjBanco21(R) && R.mn.some(h => !['sballa', 'resa'].includes(h.st) && !bjNat(h));
  if (serve && (n < 17 || (n === 17 && asso && R.re.mo))) {
    R.bn.push(bjPesca(R));
    R.mosse++;
    fruscio(0, 0.6);
    return clock(1.3);
  }
  bjPaga(R);
};
// quanto torna indietro da una mano: 0 persa, metà se ci si è arresi, la puntata se è pari, il doppio se è vinta, di più con il blackjack
const bjEsito = (R, h) => {
  const b = bjTot(R.bn).n,
    n = bjTot(h.c).n;
  if (n > 21) return ['sballa', 0];
  if (h.st === 'resa') return ['resa', h.b / 2];
  if (R.pari?.[h.i] && bjNat(h)) return ['blackjack', h.b * 2];
  if (bjBanco21(R)) return bjNat(h) ? ['pari', h.b] : ['persa', 0];
  if (bjNat(h)) return ['blackjack', h.b + bjPremio(R, h.b)];
  if (b > 21 || n > b) return ['vinta', h.b * 2];
  return n === b ? ['pari', h.b] : ['persa', 0];
};
const bjPaga = R => {
  R.p = 'paga';
  R.mosse++;
  R.saldo = R.po.map((_, i) => -R.as[i] - (R.asv?.[i] || 0));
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
// quando nessuno sta giocando le fiches si possono cambiare subito; se no aspettano la mano dopo, così i conti di questa restano giusti
const bjFermi = R => ['inizio', 'paga', 'via'].includes(R.p),
  bjHa = (R, i) =>
    R.fi[i] +
    (bjFermi(R)
      ? 0
      : (R.regalo?.[i] || 0) +
        (R.p === 'punta'
          ? R.bet[i] || 0
          : R.mn.reduce((a, h) => a + (h.i === i ? h.b : 0), 0) + (R.as[i] || 0) + (R.asv?.[i] || 0))),
  bjChiave = R => `fiches.${R.giro}.${bjFermi(R) ? 1 : 0}`;
const bjAvanti = R => {
  // le fiches date o tolte dallo schermo principale entrano adesso, a conti chiusi
  (R.regalo || []).forEach((n, i) => n && (R.fi[i] = Math.max(0, R.fi[i] + n)));
  R.regalo = null;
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
  // ci si arrende con 16 contro 9, 10 o asso e con 15 contro 10
  if (P.resa && !asso && v !== 8 && ((n === 16 && b > 8) || (n === 15 && b === 10))) return bjResa(R);
  if (P.divide && (v === 1 || v === 8 || ([2, 3, 6, 7, 9].includes(v) && b < 7))) return bjDividi(R);
  if (P.doppio && !asso && (n === 11 || (n === 10 && b < 10) || (n === 9 && b > 2 && b < 7))) return bjDoppio(R);
  if (asso ? n < 18 || (n === 18 && b > 8) : n < 12 || (n < 17 && b > 6) || (n === 12 && b < 4)) return bjCarta(R);
  bjSta(R);
};
// chi tiene il banco: sempre lui, con gli occhiali scuri
const BJ_CROUPIER = `<span class="fg">${Avatar.figura([Avatar.NOMI.indexOf('teschio'), 5, Avatar.CAPPELLI.findIndex(x => x[1] === 'occhiali')], { posa: 'fianchi' })}</span>`;
/* il tavolo: il banco in alto, le persone ad arco in basso */
const bjScena = (R, t) => {
  const n = R.po.length,
    { rem } = t,
    posto = Math.min(t.w / n, t.w * 0.3),
    ch = Math.min(t.h * 0.23, posto * 1.02),
    c = ch * Francese.forma,
    cx = t.w / 2,
    f = Math.max(26, Math.min(c * 0.72, 4.4 * rem)),
    // in tanti, o su uno schermo piccolo, il nome sta sopra le fiches
    stretti = posto < 14 * rem,
    // la cifra accanto alla puntata: a sinistra per l'ultimo a destra, sopra quando i posti sono stretti
    quanto = (v, x, ora) =>
      // in dieci su un telefono le cifre si toccherebbero: si legge solo quella di chi gioca
      posto < 44 && !ora
        ? ''
        : stretti
          ? `<b class="cifre sopraf" style="--i:${Math.min(9, Fiches.conta(v).length)}">${v}</b>`
          : `<b class="cifre ${x > t.w - posto ? 'sin' : ''}">${v}</b>`,
    carte = [],
    pezzi = [],
    dado = { x: t.w - 0.75 * c - 1.6 * rem, y: 0.6 * ch + 1.6 * rem, r: 0, giu: 1, s: 0.86 },
    scarti = { x: 0.75 * c + 1.6 * rem, y: dado.y, r: -8, giu: 1, s: 0.86 },
    croupier = t.w >= 420, // sul telefono non c’è posto: resta la targhetta
    yb = (croupier ? 2 : 3.6) * rem + ch / 2,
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
    h: `<svg viewBox="0 0 800 130" aria-hidden="true"><path id="bjarco" d="M60 10Q400 130 740 10" fill="none"/><text font-size="30" letter-spacing=".06em"><textPath href="#bjarco" startOffset="50%" text-anchor="middle">IL BLACKJACK PAGA ${R.re.pg ? '6 A 5' : '3 A 2'}</textPath></text><path id="bjarco2" d="M110 52Q400 158 690 52" fill="none"/><text font-size="20" letter-spacing=".06em"><textPath href="#bjarco2" startOffset="50%" text-anchor="middle">${R.re.mo ? 'IL BANCO PESCA CON ASSO E 6' : 'IL BANCO SI FERMA A 17'}</textPath></text></svg>`,
    z: 0,
  });
  const bt = R.bn.length ? bjScrittoBanco(R) : '';
  pezzi.push({
    id: 'banco',
    // in piedi alla sinistra delle sue carte, con la targhetta sotto
    x: croupier ? cx - c * 1.25 - 5 * rem : cx,
    y: croupier ? yb : 1.9 * rem,
    k: `sedia ${R.p === 'banco' ? 'tocca' : ''}`,
    h: `<span class="chi banco">${croupier ? BJ_CROUPIER : ''}<b>Banco</b>${bt ? `<i class="cifre">${R.scop && bjTot(R.bn).n > 21 ? 'Sballa' : R.scop && bjBanco21(R) ? 'Blackjack' : bt}</i>` : ''}</span>`,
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
      y = p.y - (stretti ? 3 : 2) * rem - ch / 2,
      yf = y - ch / 2 - f * 0.75,
      s = R.saldo?.[i],
      // dopo due divisioni le mani stanno su due file, se in una non ci stanno
      file = M.length > 2 && posto * 0.24 < c * 0.66;
    pezzi.push({
      id: 's' + i,
      x: p.x,
      y: p.y,
      k: `sedia ${ora || (fine && [R.vince].flat().includes(i)) ? 'tocca' : ''} ${bjDentro(R, i) || M.length ? '' : 'spento'}`,
      h: `<span class="chi bjchi ${stretti ? 'stretta' : ''}" style="--posto:${posto}px">${av(id)}<b>${N(id)}</b><i class="cifre">${fine ? bjNetto(R, i) : R.fi[i]}</i></span>`,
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
        // i mucchietti accanto non si toccano
        s: Math.min(1, (posto * 0.92) / (f * Fiches.LARGO)),
        h: Fiches.mucchio(R.fi[i]),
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
        h: Fiches.pila(R.bet[i]) + quanto(R.bet[i], p.x),
        z: 6,
        da: { x: p.x, y: p.y },
      });
    M.forEach((h, q) => {
      const m = M.length,
        hx = p.x + (file ? ((q % 2) - 0.5) * posto * 0.48 : (q - (m - 1) / 2) * posto * [0, 0, 0.48, 0.32, 0.24][m]),
        sc = [1, 1, 0.78, 0.62, 0.62][m],
        // la seconda fila sta davanti alla prima
        hy = y + (file ? (q > 1 ? 0.19 : -0.42) * ch : 0),
        k = h.c.length,
        passoC = Math.min(c * 0.42, ((posto * 0.92) / (file ? 2 : m) - c * sc) / Math.max(1, k - 1)),
        gioca = R.mn[R.k] === h && (R.p === 'tira' || R.p === 'vede'),
        tot = bjTot(h.c).n;
      h.c.forEach((x, j) =>
        metti(
          x,
          {
            x: hx + (j - (k - 1) / 2) * passoC,
            y: hy - (j - (k - 1) / 2) * ch * 0.05,
            s: sc,
            z: 10 + j + (file && q > 1 ? 12 : 0),
            k: gioca ? 'suoi' : '',
          },
          j,
          R.mn.indexOf(h),
        ),
      );
      const vinta = paga && ['vinta', 'blackjack'].includes(h.es),
        testo = paga
          ? {
              sballa: 'Sballa',
              resa: `−${h.b / 2}`,
              persa: `−${h.b}`,
              pari: 'Pari',
              vinta: `+${h.b}`,
              blackjack: `+${bjPremio(R, h.b)}`,
            }[h.es]
          : h.st === 'sballa'
            ? 'Sballa'
            : h.st === 'resa'
              ? 'Si arrende'
              : bjNat(h)
                ? 'Blackjack'
                : bjScritto(h.c, h.st || paga);
      if (!via && h.c.length)
        pezzi.push({
          id: `t${i}.${q}`,
          x: hx,
          y: hy + (ch * sc) / 2 - 0.2 * rem,
          k: `bjtot ${vinta || (bjNat(h) && !paga) ? 'bene' : ['sballa', 'resa'].includes(h.st) || h.es === 'persa' ? 'male' : tot === 21 ? 'bene' : ''}`,
          h: `<span class="cifre">${testo}</span>`,
          z: 40,
          rit: R.p === 'dai' ? 2 * (vivi + 1) * passo : 0,
          da: { x: hx, y: hy + (ch * sc) / 2 - 0.2 * rem, o: 0 },
        });
      // la puntata: se è persa va al banco, se è vinta ne arriva altrettanta
      const persa = paga && ['persa', 'sballa'].includes(h.es),
        casa = via || (paga && persa);
      if (!(via && ['persa', 'sballa'].includes(h.es)))
        pezzi.push({
          id: `b${i}.${q}`,
          x: persa ? cx : via ? p.x : hx - (vinta ? f * (m > 1 ? 0.24 : 0.55) : 0),
          y: persa ? yb - ch : via ? p.y : yf - (file ? (q > 1 ? 0.1 : 0.42) * ch : 0),
          k: 'fic',
          h: Fiches.pila(h.b) + (casa || paga || m > 1 ? '' : quanto(h.b, p.x, R.mn[R.k] === h)),
          z: 6,
          o: casa ? 0 : 1,
          v: casa ? 0.8 : undefined,
          rit: persa ? 0.7 : 0,
          da: { x: p.x, y: p.y },
        });
      if ((vinta || via) && ['vinta', 'blackjack'].includes(h.es))
        pezzi.push({
          id: `v${i}.${q}`,
          x: via ? p.x : hx + f * (m > 1 ? 0.24 : 0.55),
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
    ...(P.sta ? [['bjS', '', 'Stai', '']] : []),
    ...(P.doppio ? [['bjR', '', 'Raddoppia', '']] : []),
    ...(P.divide ? [['bjV', '', 'Dividi', '']] : []),
    ...(P.resa ? [['bjE', '', 'Mi arrendo', '']] : []),
  ];
};
const bjClassifica = R => {
  const L = R.po.map((id, i) => [id, bjNetto(R, i), i]).sort((a, b) => b[1] - a[1]);
  return `<div class="tavvinte">${L.slice(0, 6)
    .map(([id, x, i]) => `<p><span>${N(id)}${tifoView(R, i)}</span><b class="cifre">${x < 0 ? `−${-x}` : x}</b></p>`)
    .join('')}</div>`;
};
const bjLato = R => {
  const chi = L => `<div class="facce">${L.map(av).join('')}</div>`,
    orologio = `<b class="cifre orat" id="clock" role="timer">${left()}</b>`,
    mano = mid(`Mano ${R.giro + 1} di ${R.giri}`, 'mu');
  if (R.s === 'fine') {
    const v = R.vince;
    return `${big(v == null ? 'Vince il banco!' : Array.isArray(v) ? `Pari tra ${NN(v.map(i => R.po[i]))}` : `Vince ${N(R.po[v])}!`, 'l')}${bjClassifica(R)}${R.pr.some(x => x) ? mid('Tolte le fiches avute in prestito', 'mu') : ''}${tavFine(R)}`;
  }
  if (R.p === 'inizio')
    return `${big(`${R.dote} fiches a testa`, 'l')}${mid('Vince chi ne ha di più dopo l’ultima mano.', 'mu')}`;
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
            )}</div>${R.tvp ? row(btn('bjM', `Punta ${R.tvp}`, 'pri', i), btn('bjF', 'Togli', '', 0)) : mid('Toccate le fiches da puntare', 'mu')}</div>`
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
        ? `${mid(`<b>${N(tv)}</b>`)}${row(btn('bjA', bjSicura(R, i) ? `${R.bet[i]} sicuri` : `Sì, ${R.bet[i] / 2}`, '', `${i}|1`), btn('bjA', bjSicura(R, i) ? 'Rischio' : 'No', 'pri', `${i}|0`))}`
        : L.length
          ? chi(L)
          : ''
    }`;
  }
  if (R.p === 'tira' || R.p === 'vede') {
    const h = R.mn[R.k],
      id = R.po[h.i],
      due = R.mn.filter(x => x.i === h.i);
    return `${R.p === 'tira' ? turnoT(R) : `<div class="tavturno">${av(id)}<p><small>${N(id)}</small><b>${h.st === 'sballa' ? 'Sballa!' : h.st === 'resa' ? 'Si arrende' : bjNat(h) ? 'Blackjack!' : bjTot(h.c).n}</b></p></div>`}${
      R.p === 'tira'
        ? `<p class="mid evento">Ha ${bjScritto(h.c)}${due.length > 1 ? `, ${['prima', 'seconda', 'terza', 'quarta'][due.indexOf(h)]} mano` : ''}</p>`
        : ''
    }${R.p === 'tira' && sullaTv(id) ? row(...bjBottoni(R).map(([a, v, t, c]) => btn(a, t, c, v))) : ''}`;
  }
  if (R.p === 'banco') return `${big(bjBanco21(R) ? 'Blackjack del banco!' : `Il banco ha ${bjScrittoBanco(R)}`, 'l')}${mano}`;
  if (R.p === 'paga' || R.p === 'via') {
    const b = bjTot(R.bn).n;
    return `${big(b > 21 ? 'Il banco sballa!' : bjBanco21(R) ? 'Blackjack del banco' : `Il banco fa ${b}`, 'l')}${bjClassifica(R)}${mano}${OCCHIO && R.p === 'paga' ? btn('bjN', 'Avanti', 'pri') : ''}`;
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
  c: '#6a1fb8',
  mazzo: 'f',
  tv: 'Vicino a 21 senza superarlo. Si gioca contro il banco, non tra di voi.',
  tempi: { s: 'Per puntare e per ogni mossa', L: [15, 30, 60], base: 30 },
  base: { n: () => Math.min(bjMax(), 7), m: 5, fi: 1000, pr: 1, mo: 0, cop: 1, ra: 0, dv: 4, resa: 0, pg: 0 },
  how: [
    'Tutti ricevono le stesse fiches, finte. A ogni mano ognuno punta dal telefono, poi arrivano due carte a testa.',
    'Bisogna avvicinarsi a 21 senza superarlo. Le figure valgono 10, l’asso vale 1 oppure 11, come ti conviene.',
    'Quando tocca a te: «Carta» ne prende un’altra, «Stai» ti ferma. Se superi 21 sballi e perdi la puntata.',
    'Alla fine gioca il banco, cioè la TV: pesca fino a 16 e poi si ferma. Chi ha di più vince quanto ha puntato, a pari punti la puntata torna indietro.',
    'Asso e una carta da 10 nelle prime due carte sono un blackjack: batte ogni altro 21 e paga di più: 3 a 2, cioè 150 se hai puntato 100, o 6 a 5 se l’avete scelto.',
    '«Raddoppia»: metti un’altra puntata uguale, prendi una carta sola e ti fermi.',
    '«Dividi»: con due carte dello stesso valore ne fai due mani, ognuna con la sua puntata. Quante volte si può dividere si sceglie prima. Due assi divisi ricevono una carta per uno, e un 21 fatto così non è un blackjack.',
    'Se il banco mostra un asso puoi assicurarti con metà puntata: se ha blackjack l’assicurazione rende il doppio, se no la perdi.',
    'Se il banco ha la carta coperta e mostra un asso o un 10, la guarda subito: se ha blackjack la mano finisce lì.',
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
      [
        'La seconda carta del banco',
        sceltaT('blackjack', 'cop')
          ? 'Sta coperta sul tavolo: con un asso o un 10 il banco guarda subito se ha blackjack'
          : 'Arriva solo alla fine, come nei casinò europei: se fa blackjack perdete anche raddoppi e divisioni',
        segT('blackjack', 'cop', [
          [1, 'Coperta'],
          [0, 'Alla fine'],
        ]),
      ],
      [
        'Raddoppiare',
        sceltaT('blackjack', 'ra') ? 'Solo se le prime due carte fanno 9, 10 o 11' : 'Con qualunque coppia di carte',
        segT('blackjack', 'ra', [
          [0, 'Sempre'],
          [1, 'Con 9, 10 e 11'],
        ]),
      ],
      [
        'Dividere',
        sceltaT('blackjack', 'dv') > 2 ? 'Se esce un’altra carta uguale si divide ancora' : 'Una volta sola per mano',
        segT('blackjack', 'dv', [
          [4, 'Fino a 4 mani'],
          [2, 'Una volta'],
        ]),
      ],
      [
        'Arrendersi',
        sceltaT('blackjack', 'resa')
          ? 'Con le prime due carte potete lasciare la mano e riavere metà puntata'
          : 'Non si può, come in molti casinò',
        segT('blackjack', 'resa', [
          [0, 'No'],
          [1, 'Sì'],
        ]),
      ],
      [
        'Il blackjack paga',
        sceltaT('blackjack', 'pg')
          ? 'Con 100 puntati ne vincete 120: conviene al banco'
          : 'Con 100 puntati ne vincete 150, la regola classica',
        segT('blackjack', 'pg', [
          [0, '3 a 2'],
          [1, '6 a 5'],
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
      re: Object.fromEntries(BJ_RE.map(k => [k, sceltaT('blackjack', k)])),
      asv: null,
      regalo: null,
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
  // senza TV: gli altri al tavolo, con il totale e la puntata; a fine mano quanto hanno vinto e quante fiches hanno
  tavola: (R, id) => {
    if (R.s !== 'gioco') return null;
    const io = seduto(R, id),
      paga = R.p === 'paga' || R.p === 'via',
      b = R.bn.length ? bjTot(R.bn).n : 0,
      gioca = (R.p === 'tira' || R.p === 'vede') && R.mn[R.k]?.i,
      detto = h =>
        h.st === 'sballa' || h.es === 'sballa'
          ? 'Sballa'
          : h.st === 'resa' || h.es === 'resa'
            ? 'Si arrende'
            : bjNat(h)
              ? 'Blackjack'
              : `Ha ${bjScritto(h.c, h.st || paga)}`,
      riga = (p, i) => {
        const M = R.mn.filter(h => h.i === i && h.c.length),
          s = paga ? R.saldo[i] : 0;
        return [
          Tavola.faccia(p),
          paga && M.length ? (s > 0 ? `+${s}` : s < 0 ? `−${-s}` : 'Pari') : String(R.fi[i]),
          gioca === i ? 2 : 0,
          M.length
            ? M.map(detto).join(', ').replace(/, Ha /g, ', ') +
              (paga ? `, ${R.fi[i]} fiches` : `, puntata ${M.reduce((a, h) => a + h.b, 0)}`)
            : R.bet[i]
              ? `Punta ${R.bet[i]}`
              : R.p === 'punta' && R.bet[i] === null
                ? 'Sta puntando'
                : '',
        ];
      };
    return [
      ...(paga ? [['h', b > 21 ? 'Il banco sballa!' : bjBanco21(R) ? 'Blackjack del banco' : `Il banco fa ${b}`]] : []),
      ...(R.p === 'punta' && R.presta.length
        ? [['p', `${names(R.presta.map(x => R.po[x]))}: altre ${R.dote / 2} fiches, da restituire alla fine`]]
        : []),
      ...(R.po.length > 1 || io < 0 ? [['righe', Tavola.altri(R, io).map(i => riga(R.po[i], i))]] : []),
    ];
  },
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
        ar: { ra: R.re.ra, resa: R.re.resa, pg: R.re.pg },
        lib: 1,
        fi: i < 0 ? null : R.fi[i],
        // la carta coperta del banco non parte nemmeno: al telefono arriva solo che c'è
        bn: R.bn.map((c, j) => (j === 1 && !R.scop ? -1 : c)),
        bt: R.bn.length ? bjScrittoBanco(R) : '',
        mn: M.map(h => ({
          c: h.c,
          b: h.b,
          t: h.st === 'sballa' ? 'Sballa' : h.st === 'resa' ? 'Resa' : bjNat(h) ? 'Blackjack' : bjScritto(h.c, h.st),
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
        ar: { ra: R.re.ra, resa: R.re.resa, pg: R.re.pg },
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
        ar: { ra: R.re.ra, resa: R.re.resa, pg: R.re.pg },
      };
    }
    if (!M.length) return attendi('Hai finito le fiches', 'Guarda la TV.');
    if (R.p === 'assic' && R.as[i] === null) {
      // chi ha blackjack e si assicura vince la puntata comunque vada: al casinò si chiama pagamento alla pari
      const ho = bjSicura(R, i);
      return {
        ...base,
        k: `ba${R.id}.${R.nr}`,
        t: ho ? 'Hai blackjack!' : 'Ti assicuri?',
        s: ho
          ? `Il banco ha un asso. ${R.bet[i]} sicuri, o rischi per ${bjPremio(R, R.bet[i])}?`
          : 'Metà puntata: se il banco ha blackjack rende il doppio.',
        b: [
          ['bjA', `${i}|1`, ho ? `${R.bet[i]} sicuri` : `Sì, metto ${R.bet[i] / 2}`, ''],
          ['bjA', `${i}|0`, ho ? 'Rischio' : 'No', 'pri'],
        ],
        lib: 0,
      };
    }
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
  // correggere la partita (js/tv/correggi.js): il numero è quello che uno ha, compreso quanto ha puntato in questa mano
  corrNota: 'Il numero sono le fiches, comprese quelle puntate. Chi ha già puntato le riceve dalla prossima mano.',
  corr: R =>
    R.s !== 'gioco'
      ? []
      : R.po.map((id, i) => {
          const v = bjHa(R, i),
            k = bjChiave(R);
          return {
            k,
            id,
            v,
            passo: 50,
            min: 0,
            max: 20000,
            cosa: 'fiches',
            sotto: R.regalo?.[i] ? 'Dalla prossima mano' : v < BJ_MIN ? 'Ha finito le fiches' : '',
            altro: v < BJ_MIN ? [[k, id, R.dote / 2, `Rientra con ${R.dote / 2}`]] : [],
          };
        }),
  corrFa: (R, k, id, v) => {
    const i = seduto(R, id),
      n = Math.round(+v / 5) * 5;
    // finita la mano le fiches sono girate: il valore di prima non vale più
    if (R.s !== 'gioco' || i < 0 || k !== bjChiave(R) || !(n >= 0)) return;
    const prima = bjHa(R, i),
      punta = R.p === 'punta' && R.bet[i] === null;
    if (bjFermi(R) || (punta && !R.regalo?.[i] && n >= BJ_MIN)) R.fi[i] = n;
    else (R.regalo ||= R.po.map(() => 0))[i] += n - prima;
    return prima;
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
  bjE: () => bjResa(S.R),
  // solo nella prova (js/tv/occhio.js), dove niente va avanti da solo
  bjN: () => S.R.p === 'paga' && G.blackjack.end(S.R),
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
