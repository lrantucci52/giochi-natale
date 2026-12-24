// Gioco: Uno, con il regolamento ufficiale. Da 2 a 10 persone, ognuno per sé. Le carte sono in js/comune/mazzo-uno.js.
// R.mz il mazzo (si pesca dalla fine), R.sc gli scarti (l'ultima è quella che conta), R.col il colore che comanda, R.dir il verso.
// R.p il momento: 'tira' tocca a R.t, 'pescata' ha pescato e può giocare solo quella, 'colore' sceglie il colore, 'deb' gli hanno
// messo un +4 (o un +2, se si accumulano) e decide che cosa fare, 'svela' si vede com'è andata la sfida, 'conta' mano finita, 'dopo'.
// 'scambia' ha giocato un 7 e sceglie con chi scambiare le carte.
// R.re le regole scelte prima: r22 r44 r42 r24 che cosa si può mettere sopra un +2 o un +4 (r42: un +4 sopra un +2), sf il +4 (0 si contesta,
// 1 solo senza il colore, 2 sempre), ob chi può giocare deve, fi si pesca finché va bene, du quante ne pesca chi dimentica «Uno»,
// sz il 7 e lo 0 scambiano le mani, id la carta identica fuori turno, pc la prima carta sempre un numero, pu ognuno segna i suoi punti.
// Quelle di partenza sono il foglio ufficiale di Mattel.
// R.un chi ha giocato la penultima carta senza dire «Uno»: vale finché non comincia il turno dopo.
const unoBuona = (R, c) => {
  const cima = R.sc.at(-1),
    t = Uno.tipo(c);
  return c >= 100 || Uno.colore(c) === R.col || (cima < 100 && t === Uno.tipo(cima));
};
const unoLecite = (R, k = R.t) => {
  const H = R.mani[k];
  // se il +4 non si contesta, con una carta del colore non si può proprio giocare
  const no4 = R.re.sf === 1 && unoColoreIn(R, k);
  if (R.p === 'tira' || R.p === 'pescata') return H.filter(c => unoBuona(R, c) && (R.p === 'tira' || c === R.presa) && !(no4 && c >= 104));
  // rispondere a un +2 o a un +4: solo nei modi scelti prima. Un +2 sopra un +4 deve essere del colore chiesto
  if (R.p === 'deb') {
    const s = Uno.tipo(R.sc.at(-1))[1];
    return H.filter(
      c => ['+2', '+4'].includes(Uno.tipo(c)) && R.re[`r${Uno.tipo(c)[1]}${s}`] && (s + Uno.tipo(c)[1] !== '42' || Uno.colore(c) === R.col),
    );
  }
  return [];
};
const unoColoreIn = (R, k) => R.mani[k].some(c => Uno.colore(c) === R.col);
// chi può giocare deve farlo? Il +4 con il colore in mano sarebbe un bluff: non è mai un obbligo
const unoDeve = R => (R.re.ob ? unoLecite(R).filter(c => c < 104 || !unoColoreIn(R, R.t)) : []);
const unoDopo = (R, k = R.t, passi = 1) => {
  const n = R.po.length;
  return (((k + R.dir * passi) % n) + n) % n;
};
// pesca: finito il mazzo si mischiano gli scarti, tranne l'ultima carta
const unoPesca = (R, k, n) => {
  const prese = [];
  for (let i = 0; i < n; i++) {
    if (!R.mz.length) {
      const cima = R.sc.pop();
      R.mz = mix(R.sc);
      R.sc = [cima];
      if (!R.mz.length) break;
      mischia(10);
    }
    const c = R.mz.pop();
    R.mani[k].push(c);
    prese.push(c);
    fruscio(0.05 + i * 0.12, 0.45);
  }
  R.nuove = [k, prese];
  if (R.detto === k) R.detto = null;
  R.mosse++;
  return prese;
};
const UNO_RE = ['r22', 'r44', 'r42', 'r24', 'sf', 'ob', 'fi', 'du', 'sz', 'id', 'pc', 'pu'];
const unoAttende = (R, sec) => {
  toccaT(R, sec);
  // se c'è da accorgersi di chi non ha detto «Uno», il computer aspetta un momento prima di giocare
  if (R.un != null && robot(R.po[R.t])) clock(3.4);
};
const unoTurno = (R, k) => {
  Object.assign(R, { t: k, p: 'tira', presa: null });
  // il tifo si chiude dopo due giri
  if (R.mosse > R.po.length * 2) R.tifaOk = 0;
  unoAttende(R);
};
const unoMano = R => {
  const n = R.po.length;
  R.nr++;
  R.maz = (R.maz + 1) % n;
  const mz = mix(Array.from({ length: 108 }, (_, c) => c));
  Object.assign(R, {
    mani: Array.from({ length: n }, () => mz.splice(-7)),
    dir: 1,
    un: null,
    detto: null,
    deb: null,
    sfida: null,
    nuove: null,
    ev: '',
    p: 'tira',
    giocate: 0,
  });
  // la prima carta scoperta non può essere un +4: si rimette nel mazzo
  while (Uno.tipo(mz.at(-1)) === '+4' || (R.re.pc && typeof Uno.tipo(mz.at(-1)) !== 'number')) mz.splice(rnd(mz.length - 1), 0, mz.pop());
  const c = mz.pop(),
    t = Uno.tipo(c);
  R.mz = mz;
  R.sc = [c];
  R.col = Uno.colore(c);
  R.t = unoDopo(R, R.maz);
  R.mosse = 0;
  mischia(16, 0.06);
  const primo = name(R.po[R.t]);
  if (t === 'giro') {
    R.dir = -1;
    R.t = R.maz;
    R.ev = `Si parte al contrario: comincia ${name(R.po[R.t])}`;
  } else if (t === 'salta') {
    R.t = unoDopo(R);
    R.ev = `${primo} salta il primo turno`;
  } else if (t === '+2') {
    unoPesca(R, R.t, 2);
    R.mosse = 0;
    R.nuove = null;
    R.t = unoDopo(R);
    R.ev = `${primo} pesca 2 e salta il primo turno`;
  } else if (t === 'jolly') {
    R.p = 'colore';
    R.ev = `${primo} sceglie il colore e comincia`;
  }
  toccaT(R, 3.4);
  if (R.end && !calm) R.end += 1600;
};
// il turno passa: con le carte speciali si salta, si gira o si pesca
const unoEffetto = (R, k, c) => {
  const t = Uno.tipo(c),
    chi = name(R.po[k]),
    n = R.po.length;
  if (t === 'giro') {
    R.dir = -R.dir;
    R.ev = n === 2 ? `${chi} gioca ancora` : 'Si cambia giro';
    if (n === 2) return unoTurno(R, k); // in due vale come «salta»
  }
  const s = unoDopo(R, k);
  if (t === 'salta') {
    R.ev = `${name(R.po[s])} salta il turno`;
    return unoTurno(R, unoDopo(R, k, 2));
  }
  if (t === '+2' || t === '+4') {
    R.deb = { n: (R.deb?.n || 0) + +t[1], da: k };
    R.t = s;
    R.p = 'deb';
    R.ev = `+${R.deb.n} per ${name(R.po[s])}`;
    // se non si può né contestare né rispondere non c'è niente da decidere
    if ((t === '+2' || R.re.sf) && !unoLecite(R).length) {
      unoPesca(R, s, R.deb.n);
      R.ev = `${name(R.po[s])} pesca ${R.deb.n} e salta il turno`;
      R.deb = null;
      return unoTurno(R, unoDopo(R, s));
    }
    return unoAttende(R, 2.2);
  }
  unoTurno(R, s);
};
const unoColore = (R, x, k = R.t) => {
  if (R.p !== 'colore' || !(x >= 0 && x < 4)) return;
  const c = R.sc.at(-1);
  R.col = x;
  R.mosse++;
  R.ev = `${name(R.po[k])} sceglie il ${Uno.COLORI[x]}`;
  beep(600, 0.12);
  // all'inizio della mano chi sceglie il colore poi gioca
  if (!R.giocate) return unoTurno(R, k);
  unoEffetto(R, k, c);
};
const unoGioca = (R, c, col) => {
  const k = R.t;
  if (R.g !== 'uno' || R.s !== 'gioco' || !unoLecite(R).includes(c)) return;
  const H = R.mani[k];
  // per la sfida: aveva una carta del colore che comandava?
  if (Uno.tipo(c) === '+4') R.bluff = unoColoreIn(R, k);
  R.un = null;
  H.splice(H.indexOf(c), 1);
  R.sc.push(c);
  R.giocate = 1;
  R.mosse++;
  R.nuove = null;
  R.ev = '';
  cartaGiu();
  if (!H.length) return unoFine(R, k, c);
  if (H.length === 1) {
    // il computer qualche volta se lo dimentica; chi non ha il telefono lo dice a voce
    if (R.detto === k || sullaTv(R.po[k]) || (robot(R.po[k]) && Math.random() < 0.8)) unoDetto(R, k);
    else R.un = k;
  }
  R.detto = null;
  if (c < 100) {
    R.col = Uno.colore(c);
    if (R.re.sz && c % 25 === 0) {
      // lo zero: ognuno passa le sue carte a chi viene dopo
      const M = R.mani;
      R.mani = M.map((_, i) => M[unoDopo(R, i, -1)]);
      R.un = null;
      unoTurno(R, unoDopo(R, k));
      R.ev = 'Ognuno passa le carte al prossimo';
      return;
    }
    if (R.re.sz && Uno.tipo(c) === 7) {
      R.p = 'scambia';
      if (R.po.length === 2) return unoScambia(R, 1 - k);
      return unoAttende(R, 1.6);
    }
    return unoEffetto(R, k, c);
  }
  R.p = 'colore';
  if (col != null) return unoColore(R, col, k);
  unoAttende(R, 1);
};
// il 7: si scambia tutta la mano con chi si vuole
const unoScambia = (R, j) => {
  const k = R.t;
  if (R.p !== 'scambia' || j === k || !R.mani[j]) return;
  [R.mani[k], R.mani[j]] = [R.mani[j], R.mani[k]];
  R.un = null;
  R.mosse++;
  mischia(5);
  unoTurno(R, unoDopo(R, k));
  R.ev = `${name(R.po[k])} e ${name(R.po[j])} si scambiano le carte`;
};
// la carta identica a quella sul tavolo: chi ce l'ha la gioca subito, anche se non tocca a lui, e poi si va avanti da lì
const unoUguale = (R, k) => {
  const c = R.sc.at(-1);
  if (!R.re.id || R.p !== 'tira' || !R.giocate || c >= 100 || k === R.t) return null;
  return R.mani[k].find(x => Uno.colore(x) === Uno.colore(c) && Uno.tipo(x) === Uno.tipo(c)) ?? null;
};
const unoSalta = (R, c) => {
  const k = R.mani.findIndex(H => H.includes(c));
  if (k < 0 || unoUguale(R, k) === null) return;
  R.t = k;
  unoGioca(R, c);
};
const unoDetto = (R, k) => {
  R.ev = `${name(R.po[k])}: Uno!`;
  beep(700, 0.14, 'triangle', 0.3, 0.15);
  beep(1050, 0.32, 'triangle', 0.3, 0.27);
};
// beccato: ha una carta sola e non l'ha detto
const unoBeccato = (R, chi) => {
  const k = R.un;
  if (k == null) return;
  R.un = null;
  unoPesca(R, k, R.re.du);
  R.ev = `${name(R.po[chi])} se n’è accorto: ${name(R.po[k])} non ha detto Uno e pesca ${R.re.du}`;
  buzz();
  if (robot(R.po[R.t]) && R.end && R.p !== 'svela') toccaT(R);
};
const unoPassa = R => {
  if (R.p === 'pescata' && !unoDeve(R).length) unoTurno(R, unoDopo(R));
};
// chi non può o non vuole giocare pesca una carta: se va bene può giocare quella, altrimenti il turno passa
const unoPrendi = R => {
  if (R.g !== 'uno' || R.s !== 'gioco') return;
  const k = R.t,
    chi = name(R.po[k]);
  R.un = null;
  if (R.p === 'deb') {
    const n = R.deb.n;
    unoPesca(R, k, n);
    R.deb = null;
    R.ev = `${chi} pesca ${n} e salta il turno`;
    return unoTurno(R, unoDopo(R));
  }
  if (R.p !== 'tira' || unoDeve(R).length) return;
  let c;
  do c = unoPesca(R, k, 1)[0];
  while (R.re.fi && c != null && !unoBuona(R, c) && R.mani[k].length < 60);
  R.ev = `${chi} pesca`;
  if (c == null || !unoBuona(R, c)) return unoTurno(R, unoDopo(R));
  R.p = 'pescata';
  R.presa = c;
  unoAttende(R, 1.2);
};
// «Non ci credo!»: se chi ha messo il +4 aveva il colore, le pesca lui; se no ne pesca due in più chi ha sfidato
const unoSfida = R => {
  if (R.p !== 'deb' || R.re.sf || Uno.tipo(R.sc.at(-1)) !== '+4') return;
  const { n, da } = R.deb,
    k = R.t;
  R.un = null;
  R.sfida = { da, k, vero: R.bluff, h: [...R.mani[da]] };
  R.deb = null;
  if (R.bluff) {
    unoPesca(R, da, n);
    R.ev = `Beccato! ${name(R.po[da])} aveva il colore giusto e pesca ${n}`;
    good();
  } else {
    unoPesca(R, k, n + 2);
    R.ev = `${name(R.po[da])} era in regola: ${name(R.po[k])} pesca ${n + 2} e salta il turno`;
    buzz();
  }
  R.p = 'svela';
  clock(4.5);
};
const unoFine = (R, k, c) => {
  const t = Uno.tipo(c),
    s = unoDopo(R, k);
  // se l'ultima carta è un +2 o un +4 chi segue pesca lo stesso, e si contano anche quelle
  if (t === '+2' || t === '+4') unoPesca(R, s, +t[1] + (R.deb?.n || 0));
  R.deb = null;
  R.p = 'conta';
  R.vinta = k;
  R.valori = R.mani.map(H => H.reduce((a, x) => a + Uno.punti(x), 0));
  R.presi = R.valori.reduce((a, x) => a + x, 0);
  if (R.re.pu) R.tot = R.tot.map((x, i) => x + R.valori[i]);
  else R.tot[k] += R.presi;
  R.ev = '';
  R.tifaOk = 0;
  clock(calm ? 0.5 : 3.4);
  jingle();
};
const unoContati = R => {
  if (!R.serve) return tavPremia(R, R.vinta);
  if (Math.max(...R.tot) >= R.serve) {
    // ognuno segna i suoi: quando il primo ci arriva vince chi ne ha meno
    const m = R.re.pu ? Math.min(...R.tot) : Math.max(...R.tot),
      L = R.tot.flatMap((x, i) => (x === m ? [i] : []));
    return tavPremia(R, L.length > 1 ? L : L[0]);
  }
  R.p = 'dopo';
  clock(15);
};
/* il computer */
const unoTinta = (R, k) => {
  const v = [0, 1, 2, 3].map(x => R.mani[k].filter(c => Uno.colore(c) === x).length);
  return v.indexOf(Math.max(...v));
};
const unoPensa = R => {
  const k = R.t,
    H = R.mani[k];
  if (R.un != null && R.un !== k && Math.random() < 0.6) {
    unoBeccato(R, k);
    return clock(1.3);
  }
  if (R.p === 'colore') return unoColore(R, unoTinta(R, k));
  if (R.p === 'scambia')
    return unoScambia(
      R,
      R.mani
        .map((h, i) => [h.length, i])
        .filter(x => x[1] !== k)
        .sort((a, b) => a[0] - b[0])[0][1],
    );
  const L = unoLecite(R);
  if (R.p === 'deb') {
    if (L.length) return unoGioca(R, L[0], unoTinta(R, k));
    return !R.re.sf && Uno.tipo(R.sc.at(-1)) === '+4' && Math.random() < 0.22 ? unoSfida(R) : unoPrendi(R);
  }
  const haColore = H.some(x => Uno.colore(x) === R.col),
    teme = R.mani[unoDopo(R)].length < 3,
    // i jolly alla fine, le carte che valgono tanto prima, il colore che si ha di più
    voto = c => {
      const t = Uno.tipo(c);
      if (t === '+4') return haColore && R.re.sf < 2 ? -99 : teme ? 50 : -5;
      if (t === 'jolly') return teme ? 2 : -3;
      return (typeof t === 'number' ? t : teme ? 40 : 12) + H.filter(x => Uno.colore(x) === Uno.colore(c)).length * 3;
    },
    M = L.filter(c => voto(c) > -99);
  if (M.length)
    return unoGioca(
      R,
      M.reduce((a, c) => (voto(c) > voto(a) ? c : a)),
      unoTinta(R, k),
    );
  if (R.p === 'pescata') return unoPassa(R);
  unoPrendi(R);
};
/* il tavolo */
const unoScena = (R, t) => {
  const n = R.po.length,
    ch = Math.min(t.h * (n > 6 ? 0.2 : 0.23), t.w * (t.w < 420 ? 0.125 : 0.17)),
    c = ch * Mazzo.FORMA.u,
    sm = n > 6 ? 0.52 : 0.62,
    cx = t.w / 2,
    cy = t.h / 2,
    fine = R.p === 'conta' || R.p === 'dopo',
    apre = R.mosse === 0,
    carte = [],
    pezzi = [],
    mazzo = { x: cx - c * 0.72, y: cy, r: 0, s: 1, giu: 1 };
  pezzi.push({ id: 'giro', x: cx, y: cy, k: `unogiro ${R.dir < 0 ? 'anti' : ''}`, h: unoGiro, z: 1 });
  R.po.forEach((id, i) => {
    const H = R.mani[i],
      q = sedia(t, n, i, { alta: ch * sm, larga: c * sm, carte: Math.max(1, H.length), orario: 1, stretta: Math.min(0.5, 2.1 / H.length) }),
      tocca = !fine && R.p !== 'svela' && R.t === i,
      uno = H.length === 1 && !fine;
    pezzi.push({
      id: 's' + i,
      x: q.px,
      y: q.py,
      k: `sedia ${q.lat ? 'lat' : ''} ${tocca ? 'tocca' : ''} ${fine && R.vinta === i ? 'tocca' : ''}`,
      h: `<span class="chi">${av(id)}<b>${N(id)}</b><i class="cifre ${uno ? 'ultima' : ''}">${fine ? (R.vinta === i ? 'Ha vinto' : `${R.valori[i]} punti`) : uno ? (R.un === i ? '1' : 'Uno!') : H.length}</i></span>`,
      z: 60,
    });
    const nuove = R.nuove?.[0] === i ? R.nuove[1] : [];
    H.forEach((x, j) => {
      const nw = nuove.indexOf(x);
      carte.push({
        id: x,
        ...(fine ? { c: x } : {}),
        ...q.mano(j),
        s: sm,
        giu: fine ? 0 : 1,
        z: 10 + j,
        da: mazzo,
        rit: apre ? 0.2 + (j * n + ((i - R.maz - 1 + n) % n)) * Math.min(0.06, 2.2 / (n * 7)) : nw >= 0 ? 0.05 + nw * 0.12 : fine ? 0.3 : 0,
      });
    });
  });
  // del mazzo basta vedere le ultime carte: lo spessore dice quante ne restano
  R.mz.slice(-24).forEach((x, i) => carte.push({ id: x, x: mazzo.x - i * 0.35, y: mazzo.y - i * 0.55, giu: 1, z: 3, k: i ? 'nel' : '' }));
  R.sc.slice(-6).forEach((x, i, L) =>
    carte.push({
      id: x,
      c: x,
      x: cx + c * 0.72 + (((x * 7) % 9) - 4) * 0.012 * c,
      y: cy + (((x * 5) % 7) - 3) * 0.01 * ch,
      r: ((x * 37) % 17) - 8,
      z: 20 + i,
      giu: 0,
      v: 0.42,
      da: R.sc.length === 1 ? mazzo : undefined,
      rit: apre && R.sc.length === 1 ? 2.6 : 0,
      k: i === L.length - 1 && R.col != null ? `cima u${R.col}` : '',
    }),
  );
  return { c, carte, pezzi, apre };
};
// il verso del gioco: due frecce intorno al centro
const unoGiro =
  '<svg viewBox="-100 -60 200 120" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="3" stroke-linecap="round"><path d="M-80 -22C-62 -62 62 -62 80 -22"/><path d="M82.2 -33.8 80 -22 69.7 -28.1"/><path d="M80 22C62 62 -62 62 -80 22"/><path d="M-82.2 33.8 -80 22 -69.7 28.1"/></g></svg>';
const unoTasti = R => {
  const id = R.po[R.t];
  if (!sullaTv(id)) return '';
  // se le carte sono su un telefono anche i pulsanti stanno lì: da quelli si capirebbe che cosa ha in mano
  if (manoSegreta(R)) return manoTv(R, 'unoG', []);
  if (R.p === 'colore')
    return `<div class="tvmano">${mid('Che colore?', 'mu')}${row(...Uno.COLORI.map((x, i) => btn('unoC', x[0].toUpperCase() + x.slice(1), 'u' + i, i)))}</div>`;
  if (R.p === 'scambia')
    return `<div class="tvmano">${mid('Con chi scambi le carte?', 'mu')}${row(...R.po.flatMap((x, i) => (i === R.t ? [] : [btn('unoX', `${N(x)} · ${R.mani[i].length}`, '', i)])))}</div>`;
  const L = unoLecite(R),
    H = unoOrdine(R.mani[R.t]);
  return `${R.p === 'deb' && !L.length ? '' : manoTv(R, 'unoG', H, L)}${row(...unoBottoni(R).map(([a, v, t, c]) => btn(a, t, c, v)))}`;
};
// oltre alle carte: pescare, tenere, sfidare
const unoBottoni = R => {
  if (unoDeve(R).length && R.p !== 'deb') return [];
  if (R.p === 'tira') return [['unoP', '', 'Pesca', unoLecite(R).length ? '' : 'pri']];
  if (R.p === 'pescata') return [['unoT', '', 'Tieni la carta', '']];
  if (R.p === 'deb')
    return [
      ['unoP', '', `Pesca ${R.deb.n}`, 'pri'],
      ...(Uno.tipo(R.sc.at(-1)) === '+4' && !R.re.sf ? [['unoS', '', 'Non ci credo!', '']] : []),
    ];
  return [];
};
// in mano: per colore e per numero, i jolly in fondo
const unoOrdine = H => [...H].sort((a, b) => a - b);
const unoLato = R => {
  const fine = R.p === 'conta' || R.p === 'dopo',
    classifica = R.serve
      ? `<div class="tavvinte">${R.po
          .map((id, i) => [id, R.tot[i], i])
          .sort((a, b) => (R.re.pu ? a[1] - b[1] : b[1] - a[1]))
          .slice(0, 6)
          .map(([id, x, i]) => `<p><span>${N(id)}${tifoView(R, i)}</span><b class="cifre">${x}</b></p>`)
          .join('')}</div>${mid(R.re.pu ? `Quando uno arriva a ${R.serve} vince chi ne ha meno` : `Vince chi arriva a ${R.serve}`, 'mu')}`
      : '';
  if (R.s === 'fine')
    return `${big(Array.isArray(R.vince) ? `Pari tra ${names(R.vince.map(i => R.po[i]))}` : `Vince ${N(R.po[R.vince])}!`, 'l')}${classifica}${tavFine(R)}`;
  if (fine)
    return `${big(`${N(R.po[R.vinta])} ha finito le carte`, 'l')}${R.serve ? mid(R.re.pu ? 'Gli altri segnano le carte rimaste' : `Prende ${R.presi} punti: le carte rimaste agli altri`, 'mu') : ''}${R.p === 'dopo' ? classifica + btn('unoA', 'Prossima mano', 'pri') : ''}`;
  return `${R.p === 'svela' ? big(R.sfida.vero ? 'Era un bluff!' : 'Era in regola!', 'l') : turnoT(R, { colore: 'Sceglie il colore', scambia: 'Sceglie con chi scambiare', deb: `Un +${R.deb?.n} per`, pescata: 'Ha pescato' }[R.p] || 'Tocca a')}${
    R.col == null
      ? ''
      : `<div class="tavinfo"><span class="unocol u${R.col}"></span><p><small>Colore</small><b>${Uno.COLORI[R.col]}</b></p></div>`
  }${R.ev ? `<p class="mid evento">${esc(R.ev)}</p>` : ''}${unoTasti(R) || classifica}`;
};
const unoMax = () => Math.min(10, Math.max(2, here().length));

const unoTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano le carte. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id),
    cima = R.sc.at(-1),
    comune = {
      m: 'u',
      g: ['uno', G.uno.c],
      br: cima,
      bl: 'Tavolo',
      co: R.col,
      tav: [],
      tx: R.ev || (R.col == null ? 'Si sceglie il colore' : `Comanda il ${Uno.COLORI[R.col]}`),
      aiuto: 'uno',
    };
  if (R.s === 'fine') {
    const l = k < 0 ? R.tifo[id] : k;
    return attendi(
      [R.vince].flat().includes(l) ? 'Hai vinto!' : `Vince ${names([R.vince].flat().map(i => R.po[i]))}`,
      k < 0 ? 'Bella partita.' : R.serve ? `Hai fatto ${R.tot[k]} punti.` : 'Bella partita.',
    );
  }
  if (R.p === 'conta' || R.p === 'dopo')
    return attendi(R.vinta === k ? 'Hai finito le carte!' : `${name(R.po[R.vinta])} ha finito le carte`, 'Guarda la TV.');
  if (k < 0) return pubblicoTel(R, id, { ...comune, t: `Tocca a ${name(R.po[R.t])}`, s: 'Guarda la TV.' });
  if (R.t === k && ['deb', 'pescata'].includes(R.p)) comune.tx = `Comanda il ${Uno.COLORI[R.col]}`;
  const mio = R.t === k && R.p !== 'svela',
    H = R.mani[k],
    ho = R.col != null && H.some(x => Uno.colore(x) === R.col),
    b = [];
  // «Uno!» prima di giocare la penultima, o subito dopo; gli altri possono accorgersene
  if (R.un === k) b.push(['unoD', k, 'Uno!', 'pri']);
  else if (mio && H.length === 2 && ['tira', 'pescata', 'deb'].includes(R.p) && R.detto !== k && unoLecite(R).length)
    b.push(['unoD', k, 'Uno!', 'ok']);
  if (R.un != null && R.un !== k) b.push(['unoB', k, `${name(R.po[R.un])} non ha detto Uno!`, 'ok']);
  const f = {
    ...comune,
    v: 'mano',
    h: unoOrdine(H),
    ...(R.p === 'svela' && R.sfida.k === k ? { ami: [[name(R.po[R.sfida.da]), unoOrdine(R.sfida.h)]] } : {}),
  };
  // ha la carta identica a quella sul tavolo: può giocarla subito
  const ug = unoUguale(R, k);
  if (ug !== null)
    return { ...f, k: `uj${R.id}.${R.nr}.${R.mosse}.${R.un ?? ''}`, t: 'Hai la carta identica!', na: 'unoJ', o: [[ug, '']], b, lib: 1 };
  if (mio && R.p === 'scambia')
    return {
      v: 'parola',
      k: `ux${R.id}.${R.nr}.${R.mosse}`,
      t: 'Hai giocato un 7',
      w: 'Con chi scambi le carte?',
      b: R.po.flatMap((x, i) => (i === k ? [] : [['unoX', i, `${name(x)}, ne ha ${R.mani[i].length}`, '']])),
      tu: 1,
    };
  if (!mio)
    return {
      ...f,
      k: `un${R.id}.${R.nr}.${R.mosse}.${R.un ?? ''}`,
      t: R.p === 'svela' ? 'La sfida' : `Tocca a ${name(R.po[R.t])}`,
      b,
      lib: 1,
    };
  if (R.p === 'colore')
    return {
      ...f,
      k: `uc${R.id}.${R.nr}.${R.mosse}`,
      t: 'Scegli il colore',
      b: [...Uno.COLORI.map((x, i) => ['unoC', i, x[0].toUpperCase() + x.slice(1), 'u' + i]), ...b],
    };
  const L = unoLecite(R);
  return {
    ...f,
    k: `um${R.id}.${R.nr}.${R.mosse}`,
    t: R.p === 'deb' ? `Ti tocca un +${R.deb.n}` : R.p === 'pescata' ? 'Vuoi giocarla?' : 'Tocca a te',
    // davanti a un +4 senza niente da metterci sopra si guarda la mano e si decide
    ...(R.p === 'deb' && !L.length ? {} : { na: 'unoG', o: L.map(c => [c, '']) }),
    ...(R.p === 'pescata' ? { alza: R.presa } : {}),
    b: [...b, ...unoBottoni(R)],
    ...(ho && !R.re.sf && L.some(c => c >= 104)
      ? {
          av: Object.fromEntries(
            L.filter(c => c >= 104).map(c => [c, `Hai ancora del ${Uno.COLORI[R.col]}: è un bluff. Se ti scoprono peschi 4`]),
          ),
        }
      : {}),
  };
};

G.uno = {
  regolamento: {
    fonte: ['Foglio delle regole di UNO, Mattel', 'https://service.mattel.com/instruction_sheets/42885-0920_Uno_30th_Instr.pdf'],
    parti: [
      [
        'Il mazzo',
        [
          '108 carte in quattro colori: rosso, giallo, verde e blu. Per ogni colore uno zero, due carte per ogni numero da 1 a 9, due «Salta turno», due «Cambia giro» e due +2. In più quattro «Cambia colore» e quattro +4.',
          'Si gioca da 2 a 10. Sette carte a testa, si gira in senso orario e comincia chi sta dopo il mazziere.',
        ],
      ],
      [
        'Il turno',
        [
          'Si gioca una carta dello stesso colore, dello stesso numero o dello stesso simbolo di quella sul tavolo, oppure un jolly.',
          'Chi non può giocare pesca una carta. Può pescare anche chi avrebbe una carta buona, ma poi non può giocare quelle che aveva già.',
          'Se la carta pescata va bene si può giocare subito, altrimenti il turno passa.',
          'Finito il mazzo si rimischiano gli scarti, tranne l’ultima carta.',
        ],
      ],
      [
        'Le carte speciali',
        [
          'Salta turno: chi viene dopo non gioca.',
          'Cambia giro: si gira al contrario. In due vale come «Salta turno».',
          '+2: chi viene dopo pesca 2 carte e salta il turno.',
          'Cambia colore: si gioca su tutto e si sceglie il colore, anche quello che c’era già.',
          '+4: si sceglie il colore, chi viene dopo pesca 4 carte e salta il turno. Si può giocare solo se non hai carte del colore sul tavolo; non conta se hai lo stesso numero, lo stesso simbolo o un altro jolly.',
        ],
      ],
      [
        'Contestare il +4',
        [
          'Chi riceve un +4 e pensa che sia un bluff può contestarlo, e guarda le carte di chi l’ha giocato.',
          'Se era un bluff, le 4 carte le pesca chi l’ha giocato, e chi ha contestato gioca il suo turno. Se era in regola, chi ha contestato ne pesca 6 e salta il turno.',
          'In tutti e due i casi vale il colore scelto.',
        ],
      ],
      [
        'Dire «Uno»',
        [
          'Va detto quando si gioca la penultima carta. Chi se lo dimentica pesca 2 carte, ma solo se qualcuno se ne accorge prima che il prossimo cominci il suo turno.',
        ],
      ],
      [
        'La prima carta scoperta',
        [
          'Salta turno: il primo salta. Cambia giro: comincia il mazziere e si gira al contrario. +2: il primo pesca 2 carte e salta.',
          'Cambia colore: il primo sceglie il colore e comincia. +4: si rimette nel mazzo e se ne gira un’altra.',
        ],
      ],
      [
        'La fine e i punti',
        [
          'Vince la mano chi finisce le carte. Se l’ultima è un +2 o un +4, chi viene dopo pesca lo stesso.',
          'Chi vince prende il valore delle carte rimaste agli altri: i numeri quanto c’è scritto, +2, Salta turno e Cambia giro 20, i due jolly 50. Vince la partita chi arriva per primo a 500.',
        ],
      ],
      [
        'Le regole che potete cambiare',
        [
          'Si scelgono prima di iniziare, in «Altre scelte». Se non toccate niente giocate con quelle ufficiali.',
          'Rispondere a un +2 o a un +4 con un’altra carta, così le carte si sommano: Mattel dice che non si può, ma si sceglie caso per caso.',
          'Il +4: si contesta, si può giocare solo senza carte del colore, oppure sempre.',
          'Pescare finché non esce una carta buona; dover giocare se si può; 4 carte invece di 2 a chi dimentica «Uno».',
          'Il 7 per scambiare le carte con qualcuno e lo 0 per passarle tutti al prossimo.',
          'La carta identica, stesso colore e stesso numero o simbolo, giocata anche fuori turno. Chi la gioca si prende il turno.',
          'Girare un’altra prima carta se è un simbolo.',
          'Segnare ognuno i propri punti: quando uno arriva al totale vince chi ne ha meno. È un modo che si trova anche nel foglio ufficiale.',
        ],
      ],
    ],
  },
  n: 'Uno',
  min: 2,
  prep: 1,
  telefoni: 1,
  sub: 'Colori e numeri',
  cerca: 'carte colori numeri jolly pesca due pesca quattro salta',
  ic: 'uno',
  c: '#d63a35',
  mazzo: 'u',
  tv: 'Resta senza carte prima degli altri, e ricordati di dirlo.',
  tempi: { s: 'Per giocare una carta', L: [15, 30, 60], base: 30 },
  parola: 'carte',
  base: { n: unoMax, m: 0, r22: 0, r44: 0, r42: 0, r24: 0, sf: 0, ob: 0, fi: 0, du: 2, sz: 0, id: 0, pc: 0, pu: 0 },
  how: [
    'Sette carte a testa sul telefono. A turno si mette una carta dello stesso colore, dello stesso numero o dello stesso simbolo di quella sul tavolo. I jolly vanno sempre bene.',
    'Chi non può, o non vuole, pesca una carta: se va bene può giocare subito quella, altrimenti tocca a chi viene dopo.',
    'Quando giochi la penultima carta tocca «Uno!». Se te lo dimentichi e qualcuno se ne accorge prima che giochi il prossimo, peschi 2 carte.',
    '«Salta turno» fa saltare chi viene dopo. «Cambia giro» inverte il verso: in due vale come «Salta turno». Il +2 fa pescare 2 carte e saltare il turno.',
    '«Cambia colore» sceglie il colore. Anche il +4, e in più chi viene dopo pesca 4 e salta il turno: ma si può giocare solo se non hai carte del colore sul tavolo.',
    'Se pensi che il +4 sia un bluff tocca «Non ci credo!»: se avevi ragione pesca 4 chi l’ha giocato, se no ne peschi 6 tu.',
    'Vince la mano chi finisce le carte. Se si gioca a punti prende il valore delle carte rimaste agli altri: i numeri valgono quanto c’è scritto, i simboli 20, i jolly 50.',
    'Se la prima carta scoperta è un simbolo vale già per chi comincia. Finito il mazzo si rimischiano gli scarti.',
    'Queste sono le regole ufficiali. Quelle di casa si scelgono prima di iniziare, in «Altre scelte»: rispondere a un +2 o a un +4, il 7 e lo 0 che scambiano le carte, la carta identica fuori turno e altre.',
    'Si gioca in 10 al massimo. Chi resta fuori fa il tifo dal telefono: 3 punti in classifica a chi vince, 1 a chi ha tifato giusto.',
  ],
  quanti: () => Math.min(unoMax(), Math.max(2, sceltaT('uno', 'n'))),
  opz: () => {
    const n = G.uno.quanti();
    return [
      [
        'Al tavolo',
        n < here().length ? `Gli altri ${here().length - n} fanno il tifo e poi entrano` : 'Giocate tutti',
        `<button class="tondo" data-a="tavS" data-v="uno|n|${n - 1}" ${n < 3 ? 'disabled' : ''} aria-label="Uno in meno">${ico('minus')}</button><b class="quanti">${n}</b><button class="tondo" data-a="tavS" data-v="uno|n|${n + 1}" ${n >= unoMax() ? 'disabled' : ''} aria-label="Uno in più">${ico('plus')}</button>`,
      ],
      [
        'Quanto si gioca',
        sceltaT('uno', 'm') ? `Più mani, vince chi arriva a ${sceltaT('uno', 'm')} punti` : 'Vince chi finisce le carte per primo',
        segT('uno', 'm', [
          [0, 'Una mano'],
          [200, 'A 200'],
          [500, 'A 500'],
        ]),
      ],
      [
        'Rispondere a +2 e +4',
        UNO_RE.slice(0, 4).some(k => sceltaT('uno', k))
          ? 'Le carte si sommano e le pesca tutte chi non può rispondere. Un +2 sopra un +4 deve essere del colore chiesto'
          : 'Regolamento ufficiale: non si risponde, si pesca. Toccate quello che volete permettere',
        `<div class="seg">${[
          ['r22', '+2 su +2'],
          ['r44', '+4 su +4'],
          ['r42', '+4 su +2'],
          ['r24', '+2 su +4'],
        ]
          .map(
            ([k, t]) =>
              `<button data-a="tavS" data-v="uno|${k}|${1 - sceltaT('uno', k)}" aria-pressed="${!!sceltaT('uno', k)}">${t}</button>`,
          )
          .join('')}</div>`,
      ],
      [
        'Il +4',
        [
          'Ufficiale: si può bluffare, e chi lo riceve può contestare',
          'Non si contesta: si può giocare solo senza carte del colore',
          'Si gioca sempre e nessuno può contestare',
        ][sceltaT('uno', 'sf')],
        segT('uno', 'sf', [
          [0, 'Si contesta'],
          [1, 'Solo senza colore'],
          [2, 'Sempre'],
        ]),
      ],
      [
        'Chi non può giocare',
        sceltaT('uno', 'fi') ? 'Pesca finché non trova una carta che va bene' : 'Ufficiale: pesca una carta sola',
        segT('uno', 'fi', [
          [0, 'Una carta'],
          [1, 'Finché va bene'],
        ]),
      ],
      [
        'Chi può giocare',
        sceltaT('uno', 'ob') ? 'Se ha una carta buona la deve giocare' : 'Ufficiale: se preferisce può pescare',
        segT('uno', 'ob', [
          [0, 'Può pescare'],
          [1, 'Deve giocare'],
        ]),
      ],
      [
        'Chi dimentica «Uno!»',
        sceltaT('uno', 'du') === 2
          ? 'Se lo scoprono pesca 2 carte, come nella scatola di oggi'
          : 'Se lo scoprono pesca 4 carte, come nelle scatole vecchie',
        segT('uno', 'du', [
          [2, '2 carte'],
          [4, '4 carte'],
        ]),
      ],
      [
        'Il 7 e lo 0',
        sceltaT('uno', 'sz')
          ? 'Con il 7 scambi le carte con chi vuoi, con lo 0 tutti le passano al prossimo'
          : 'Ufficiale: sono numeri come gli altri',
        segT('uno', 'sz', [
          [0, 'Normali'],
          [1, 'Scambiano'],
        ]),
      ],
      [
        'Carta identica',
        sceltaT('uno', 'id')
          ? 'Stesso colore e stesso numero: la giochi anche se non tocca a te, e si continua da te'
          : 'Ufficiale: si gioca solo al proprio turno',
        segT('uno', 'id', [
          [0, 'Solo al turno'],
          [1, 'Anche fuori'],
        ]),
      ],
      [
        'Se la prima carta è un simbolo',
        sceltaT('uno', 'pc') ? 'Se ne gira un’altra, finché esce un numero' : 'Ufficiale: vale subito per chi comincia',
        segT('uno', 'pc', [
          [0, 'Vale'],
          [1, 'Si cambia'],
        ]),
      ],
      ...(sceltaT('uno', 'm')
        ? [
            [
              'I punti',
              sceltaT('uno', 'pu')
                ? 'Ognuno segna le carte che gli restano: vince chi ne ha meno'
                : 'Ufficiale: chi vince la mano prende il valore delle carte degli altri',
              segT('uno', 'pu', [
                [0, 'A chi vince'],
                [1, 'Ognuno i suoi'],
              ]),
            ],
          ]
        : []),
    ];
  },
  init: R => siSiede(R, G.uno.quanti(), false),
  via: R => {
    const n = R.po.length;
    Object.assign(R, {
      nr: -1,
      tot: Array(n).fill(0),
      serve: sceltaT('uno', 'm'),
      re: Object.fromEntries(UNO_RE.map(k => [k, sceltaT('uno', k)])),
      vince: null,
      tifaOk: 1,
    });
    R.primo = R.primo == null ? rnd(n) : (R.primo + 1) % n;
    R.maz = (R.primo + n - 2) % n;
    unoMano(R);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, unoLato(R))),
  scena: unoScena,
  dopo: Panno.monta,
  tel: (R, id) => prestito(R, id, i => unoTel(R, i)),
  uscito: (R, via) => {
    if (R.s === 'set') return tavUscito(R, via);
    if (R.s === 'gioco' && !['conta', 'dopo', 'svela'].includes(R.p) && !R.po.every(robot) && robot(R.po[R.t]) && left() > 2) toccaT(R);
  },
  senza: R => ['tira', 'pescata', 'colore', 'deb', 'scambia'].includes(R.p) && toccaT(R),
  end: R => {
    if (R.p === 'conta') return unoContati(R);
    if (R.p === 'dopo') return unoMano(R);
    if (R.p === 'svela') return unoTurno(R, R.sfida.vero ? R.sfida.k : unoDopo(R, R.sfida.k));
    if (robot(R.po[R.t])) return unoPensa(R);
    // tempo scaduto: si pesca e si va avanti
    if (R.p === 'scambia') return unoPensa(R);
    // se è obbligato a giocare, la carta la sceglie il computer
    if (unoDeve(R).length && R.p !== 'deb') {
      say('Tempo scaduto: ha giocato il computer');
      return unoPensa(R);
    }
    say(R.p === 'colore' ? 'Tempo scaduto: colore scelto dal computer' : R.p === 'pescata' ? 'Tempo scaduto' : 'Tempo scaduto: si pesca');
    if (R.p === 'colore') return unoColore(R, unoTinta(R, R.t));
    if (R.p === 'pescata') return unoPassa(R);
    const t = R.t;
    unoPrendi(R);
    if (R.p === 'pescata' && R.t === t) unoPassa(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  unoG: v => unoGioca(S.R, +v),
  unoC: v => unoColore(S.R, +v),
  unoJ: c => unoSalta(S.R, +c),
  unoX: i => unoScambia(S.R, +i),
  unoP: () => unoPrendi(S.R),
  unoT: () => unoPassa(S.R),
  unoS: () => unoSfida(S.R),
  unoD: k => {
    const R = S.R;
    if (R.un === +k) R.un = null;
    else R.detto = +k;
    unoDetto(R, +k);
  },
  unoB: k => unoBeccato(S.R, +k),
  unoA: () => S.R.s === 'gioco' && S.R.p === 'dopo' && unoMano(S.R),
});
