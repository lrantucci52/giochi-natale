// Gioco: La più ovvia. Come è fatto un gioco: vedi js/tv/partita.js. Domande e classifiche: js/testi/ovvia.js.
// C’è sempre un presentatore (R.pres): la lista delle risposte sta solo sul suo telefono e decide lui se una risposta c’è, mai il sito.
// Sulla TV le risposte ancora coperte sono numeri: con «Fai da qui» si tocca il numero che dice il presentatore.
// R.s: 'set' chi presenta e i turni; 'sfida' uno per squadra, vale il primo che si prenota; 'scegli' chi ha vinto la sfida gioca o passa;
// 'gioca' una squadra, uno alla volta; 'furto' le altre squadre; 'esito' com’è andata; 'fine'. La finale: 'finP', 'finG', 'finR', poi 'fine'.
// R.d la domanda: { n, mol, tro: risposte scoperte, rub: quella del furto, x: errori, sf: { squadra: chi sfida }, tur: squadra che risponde,
// primo: chi si è prenotato, ris: { squadra: risposta | -1 }, giro, vin: chi ha vinto la sfida, sq: chi gioca, chi: la persona, ladri, vince, punti }.
// R.fin la finale: { L: cinque domande, chi: [primo, secondo], r: [risposte del primo, del secondo], g: a chi tocca, coda: domande che restano }.
const OVV_FINALE = 200,
  OVV_SECONDI = [30, 35],
  OVV_MOL = ['', '', 'punti doppi', 'punti tripli'];
// chi gioca in una squadra: tutti tranne chi presenta, sempre nello stesso ordine; chi arriva dopo va in fondo
const ovvL = (R, t) => {
  const posto = p => (R.fila.indexOf(p.id) + 1 || 999) - 1;
  return team(t)
    .filter(p => p.id !== R.pres)
    .sort((a, b) => posto(a) - posto(b))
    .map(p => p.id);
};
const ovvDopo = (R, t, chi = R.ora[t]) => {
  const L = ovvL(R, t);
  return L[(L.indexOf(chi) + 1) % L.length];
};
const ovvSq = (R, t, k = 1) => R.sq[(R.sq.indexOf(t) + k) % R.sq.length];
const ovvQ = R => TESTI.ovvia[R.i];
const ovvMonte = R => {
  const d = R.d,
    q = ovvQ(R);
  return d.tro.reduce((n, i) => n + (i === d.rub ? 0 : q.r[i][1]), 0);
};
// chi può presentare: ha il telefono e lascia almeno uno a rispondere nella sua squadra. Meglio chi è in tanti, e non il capitano
const ovvPossono = () => conTel(here()).filter(p => !Tel.perso(p) && (!T(p.team) || team(p.team).length > 1));
const ovvPresenta = () => {
  if (OCCHIO) return occhioIo()?.id || null; // i giocatori finti rispondono, ma non sanno giudicare chi parla
  const voto = p => (T(p.team) ? 20 - team(p.team).length : 0) + (S.teams.some(t => t.cap === p.id) ? 0.5 : 0);
  return mix(ovvPossono()).sort((a, b) => voto(a) - voto(b))[0]?.id || null;
};
// da soli e senza telefoni si prova lo stesso: la lista si vede sulla TV
const ovvNuda = R => !R.pres && daSoli();
// chi presenta è andato via o ha il telefono scollegato, una squadra è rimasta senza nessuno: si rimette in ordine
const ovvSana = R => {
  if (R.s === 'fine') return true;
  if (!P(R.pres) || P(R.pres).off || !tel(R.pres)) R.pres = ovvPresenta();
  R.sq = R.sq.filter(t => T(t));
  if (R.sq.length < 2 || R.sq.some(t => !ovvL(R, t).length)) return false;
  const d = R.d,
    c = (t, i) => (ovvL(R, t).includes(i) ? i : ovvDopo(R, t, i));
  if (d && ['sfida', 'scegli', 'gioca', 'furto'].includes(R.s)) {
    // era il turno di una squadra che non c’è più: domanda nuova, e questa non conta
    if ([d.primo, d.tur, d.vin, d.sq, ...(d.ladri || [])].some(t => t && !R.sq.includes(t))) {
      basta(R);
      R.n--;
      ovvNuova(R);
      return true;
    }
    for (const t of R.sq) d.sf[t] = c(t, d.sf[t]);
    if (d.sq && d.chi) d.chi = R.ora[d.sq] = c(d.sq, d.chi);
  }
  if (R.fin && ['finP', 'finG', 'finR'].includes(R.s)) {
    const L = ovvL(R, R.w[0]);
    if (L.length < 2) {
      R.fin = null;
      R.s = 'fine';
      basta(R);
    } else for (const g of [0, 1]) if (!L.includes(R.fin.chi[g])) R.fin.chi[g] = L.find(i => i !== R.fin.chi[1 - g]);
  }
  return true;
};
// quale domanda: una con uno studio e una nostra, a turno; oppure solo quelle con uno studio
const ovvTipo = R => (S.ovv.d === 'studio' || R.n % 2 ? 'studio' : 'nostra');
const ovvNuova = R => {
  R.n++;
  R.tipo = ovvTipo(R);
  R.i = deal('ovvia');
  const sf = {};
  for (const t of R.sq) sf[t] = R.ora[t] = ovvDopo(R, t);
  R.d = { n: R.n, mol: R.n < 3 ? 1 : R.n === 3 ? 2 : 3, tro: [], x: 0, sf, tur: null, ris: {}, giro: 0 };
  R.ann = null;
  R.mosse++;
  R.s = 'sfida';
  Buzzer.apri(R);
};
const ovvTempo = (R, volte = 1) => clock(tempoDi('ovvia') * volte);
// si scopre una risposta
const ovvScopri = (R, i) => {
  R.d.tro.push(i);
  R.d.ult = i;
  campanella();
};
const ovvChiude = (R, t) => {
  const d = R.d;
  basta(R);
  d.vince = t;
  d.punti = ovvMonte(R) * d.mol;
  R.pt[t] += d.punti;
  R.s = 'esito';
  jingle();
};
// ogni decisione si può annullare una volta: si rimette tutto com’era
const ovvFoto = R => {
  R.ann = JSON.stringify({ s: R.s, d: R.d, pt: R.pt, ora: R.ora, fin: R.fin });
  R.mosse++;
};
// la sfida: la prima della lista vince subito, se no provano gli altri e vince chi è più in alto
const ovvSfida = (R, v) => {
  const d = R.d,
    t = d.tur;
  d.ris[t] = v;
  if (v >= 0) ovvScopri(R, v);
  else {
    buzz();
    croci(1);
  }
  let vince = v >= 0 && (d.giro || !v) ? t : null;
  if (!vince) {
    const altra = R.sq.map((_, k) => ovvSq(R, d.primo, k)).find(x => d.ris[x] == null);
    if (altra) {
      d.tur = altra;
      return ovvTempo(R);
    }
    vince = R.sq
      .map((_, k) => ovvSq(R, d.primo, k))
      .filter(x => d.ris[x] >= 0)
      .sort((a, b) => d.ris[a] - d.ris[b])[0];
  }
  if (!vince) {
    // nessuno l’ha presa: provano quelli dopo, e vince il primo che ne dice una
    d.giro++;
    d.ris = {};
    for (const x of R.sq) d.sf[x] = R.ora[x] = ovvDopo(R, x);
    d.tur = d.primo;
    return ovvTempo(R);
  }
  basta(R);
  d.vin = vince;
  d.tur = null;
  R.s = 'scegli';
};
const ovvTocca = R => {
  const d = R.d;
  d.chi = R.ora[d.sq] = ovvDopo(R, d.sq);
  ovvTempo(R);
};
const ovvGioca = (R, v) => {
  const d = R.d;
  if (v >= 0) {
    ovvScopri(R, v);
    if (d.tro.length === ovvQ(R).r.length) return ovvChiude(R, d.sq);
    return ovvTocca(R);
  }
  buzz();
  croci(d.x + 1);
  if (++d.x < 3) return ovvTocca(R);
  d.chi = null;
  d.ladri = R.sq.slice(1).map((_, k) => ovvSq(R, d.sq, k + 1));
  R.s = 'furto';
  ovvTempo(R, 2);
};
const ovvFurto = (R, v) => {
  const d = R.d,
    t = d.ladri.shift();
  if (v >= 0) {
    ovvScopri(R, v);
    d.rub = v;
    d.furto = 1;
    return ovvChiude(R, t);
  }
  buzz();
  croci(1);
  if (!d.ladri.length) return ovvChiude(R, d.sq);
  ovvTempo(R, 2);
};
// la finale: cinque domande con le prime risposte forti, se no a 200 non si arriva
const ovvFinale = R => {
  R.tipo = 'finale';
  const L = [];
  while (L.length < 5) {
    const i = deal('ovvia');
    if (L.includes(i)) break;
    L.push(i);
  }
  const chi = [ovvDopo(R, R.w[0])];
  chi.push(ovvDopo(R, R.w[0], chi[0]));
  R.fin = { L, chi, r: [{}, {}], g: 0, coda: [0, 1, 2, 3, 4] };
  R.s = 'finP';
};
const ovvFinPunti = (R, g) => R.fin.L.reduce((n, i, k) => n + (TESTI.ovvia[i].r[R.fin.r[g][k]]?.[1] || 0), 0);
const ovvFinChiude = R => {
  R.fin.resta = left();
  basta(R);
  if (!R.fin.g) {
    R.s = 'finR';
    return jingle();
  }
  R.fin.tot = ovvFinPunti(R, 0) + ovvFinPunti(R, 1);
  R.s = 'fine';
  if (R.fin.tot >= OVV_FINALE) {
    give(R.w, 2);
    vittoria();
  } else buzz();
};

// un tocco sbagliato nella finale si toglie, finché resta tempo: anche dopo la quinta risposta del primo
const ovvFinAnn = R => R.fin.ann && (R.s === 'finG' || (R.s === 'finR' && R.fin.resta > 0));

/* pezzi della TV */
// t: quello che sta in mezzo, i punti delle squadre o che momento è
const ovvTesta = (R, t, monte) =>
  `<div class="ovv-su"><span class="ovv-pres">${R.pres ? `${av(R.pres)}<span><small>Presenta</small><b>${N(R.pres)}</b></span>` : ''}</span>${t}<span class="ovv-monte">${monte == null ? '' : `<small>In palio</small><b>${monte}</b>`}</span></div>`;
const ovvSquadre = (R, su) =>
  `<div class="ovv-sq">${R.sq
    .map(
      t =>
        `<div class="${su.includes(t) ? 'su' : ''}" style="--h:${col(t)}"><b>${N(t)}</b><span class="n">${R.pt[t]}</span></div>`,
    )
    .join('')}</div>`;
const ovvTavola = R => {
  const d = R.d,
    q = ovvQ(R),
    fine = R.s === 'esito',
    mezzo = Math.ceil(q.r.length / 2);
  return `<div class="ovv-tab" style="--n:${mezzo}">${q.r
    .map(([t, n], i) =>
      d.tro.includes(i) || fine
        ? `<div class="${d.tro.includes(i) ? 'su' : 'persa'} ${d.ult === i && !fine ? 'ora' : ''}" style="--k:${i}"><span>${esc(t)}</span><b>${n}</b></div>`
        : ['sfida', 'gioca', 'furto'].includes(R.s) && (R.s !== 'sfida' || d.tur)
          ? `<button data-a="ovvS" data-v="${i}" aria-label="Scopri la risposta ${i + 1}"><i>${i + 1}</i>${ovvNuda(R) ? `<span>${esc(t)}</span>` : ''}</button>`
          : `<div class="chiusa"><i>${i + 1}</i></div>`,
    )
    .join('')}</div>`;
};
const ovvErrori = (R, n) =>
  `<span class="ovv-x" role="img" aria-label="${n} errori su 3">${[0, 1, 2].map(k => `<i class="${k < n ? 'si' : ''}">${ico('x')}</i>`).join('')}</span>`;
// chi risponde adesso, e chi viene dopo
const ovvTurno = (R, t, chi, compito, poi = []) =>
  `<div class="ovv-turno" style="--h:${col(t)}">${chi ? av(chi) : ''}<p><small>${compito}</small><b>${chi ? N(chi) : N(t)}</b></p>${
    poi.length ? `<span class="poi"><small>Poi</small>${poi.map(i => `<span>${av(i)}${N(i)}</span>`).join('')}</span>` : ''
  }</div>`;
const ovvStudio = (q, link) =>
  !q.n
    ? 'Classifica nostra'
    : `Da uno studio: ${link ? `<a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.n)}</a>` : esc(q.n)}${q.o ? ', punti nostri' : ''}`;
const ovvTempoView = R =>
  R.d.scade
    ? mid(`Tempo! Decide ${R.pres ? N(R.pres) : 'chi presenta'}`)
    : R.end || R.rest != null
      ? `<div class="ovv-t">${time('breve')}</div>`
      : '';
const ovvCambiaP = R =>
  `${big('Chi presenta?', 'l')}${mid('Legge le domande, vede la lista sul telefono e decide se una risposta c’è. Non risponde.', 'mu')}${pick(ovvPossono(), 'ovvPr', [R.pres])}${btn('ovvPc', 'Lascia così', 'sm')}`;
const ovvFinTab = (R, tutto) => {
  const F = R.fin,
    c = (g, k) => {
      const v = F.r[g][k],
        x = TESTI.ovvia[F.L[k]].r[v];
      return `<span class="${x ? '' : 'no'}">${x ? `${esc(x[0])}<b>${x[1]}</b>` : `${v === -1 ? 'Non c’è' : 'Niente'}<b>0</b>`}</span>`;
    };
  return `<div class="ovv-fin ${tutto ? 'due2c' : ''}"><i class="vuoto"></i><span class="testa">${av(F.chi[0])}${N(F.chi[0])}<b>${ovvFinPunti(R, 0)}</b></span>${tutto ? `<span class="testa">${av(F.chi[1])}${N(F.chi[1])}<b>${ovvFinPunti(R, 1)}</b></span>` : ''}${F.L.map(
    (i, k) =>
      `<p>${esc(TESTI.ovvia[i].t)}${tutto ? `<small>La più ovvia: ${esc(TESTI.ovvia[i].r[0][0])}</small>` : ''}</p>${c(0, k)}${tutto ? c(1, k) : ''}`,
  ).join('')}</div>`;
};
// le risposte della finale di uno dei due, per i telefoni
const ovvFinRighe = (R, g) => [
  'tab',
  R.fin.L.map((i, k) => {
    const x = TESTI.ovvia[i].r[R.fin.r[g][k]];
    return [k + 1, x ? x[0] : 'Niente', x ? x[1] : 0, x ? 'su' : 'persa'];
  }),
];
// «⋯» serve solo a chi sta facendo tutto dal computer: se no quei pulsanti li ha chi presenta
const ovvAltro = (R, ...b) => (attivo(P(R.pres)) && !(R.qui === R.quiK && R.qui?.startsWith(R.s + '|')) ? '' : altro(...b));
// i pulsanti di chi non ha la lista davanti: il numero si tocca sul tabellone
const ovvNo = R =>
  row(btn('ovvS', ico('x') + 'Non c’è', 'grande', -1), ovvAltro(R, R.ann && btn('ovvU', 'Annulla l’ultima', 'sm')));

G.ovvia = {
  n: 'La più ovvia',
  sub: 'Indovina che cosa dicono tutti',
  cerca: 'family feud famiglie sondaggio cento persone risposte squadre famiglia studio',
  ic: 'list-ordered',
  c: '#c2410c',
  tv: 'Trovate le risposte che darebbero tutti.',
  teams: 1,
  parola: 'ruolo',
  tempi: { s: 'Per dire una risposta', L: [10, 15, 30], base: 15 },
  how: [
    'Una domanda, e una classifica delle risposte più date: più è ovvia, più punti vale. Uno di voi presenta e ha la lista sul telefono.',
    'Si sfidano uno per squadra: chi si prenota per primo risponde. Chi dice la risposta più alta sceglie se far giocare i suoi o gli altri.',
    'Chi gioca risponde uno alla volta, senza suggerire. Al terzo errore l’altra squadra ha una risposta sola per rubare tutti i punti.',
    'Le prime due domande valgono i punti scritti, la terza il doppio, dalla quarta il triplo. Vince chi arriva per primo al traguardo.',
    'Decide sempre chi presenta: una risposta detta con altre parole vale, se vuol dire la stessa cosa.',
    'Chi vince può giocare la finale: due persone, le stesse cinque domande, 200 punti in due.',
    '3 punti in classifica a ognuno della squadra che vince, altri 2 se riesce anche la finale.',
  ],
  opz: () => [
    [
      'Si vince a',
      { 200: 'Tre o quattro domande', 300: 'Quattro o cinque domande', 500: 'Cinque o sei domande' }[S.ovv.a],
      seg(
        'ovvA2',
        [200, 300, 500].map(n => [n, n]),
        S.ovv.a,
      ),
    ],
    [
      'Domande',
      S.ovv.d === 'studio'
        ? 'Tutte con la classifica di uno studio e il link per leggerlo'
        : 'Una da uno studio, con il link, e una con la classifica scritta da noi',
      seg(
        'ovvD2',
        [
          ['tutte', 'Tutte'],
          ['studio', 'Solo studi'],
        ],
        S.ovv.d,
      ),
    ],
  ],
  // la sfida: preme uno per squadra
  buz: {
    vale: R => R.s === 'sfida' && !R.d.tur,
    tv: () => 'ovvP',
    chi: R => R.sq,
    lato: (R, id) => R.sq.find(t => R.d.sf[t] === id),
    primo: (R, x) => {
      R.d.tur = R.d.primo = x.id;
      R.mosse++;
      ovvTempo(R);
    },
  },
  // quali domande si possono pescare adesso
  filtro: q => {
    const t = S.R?.tipo;
    return t === 'finale' ? q.r[0][1] + q.r[1][1] >= 50 : t === 'nostra' ? !q.u : !!q.u;
  },
  init: R => {
    const L = tabuSquadre();
    Object.assign(R, { s: 'set', n: 0, mosse: 0, sq: L.map(t => t.id), pt: {}, ora: {}, meta: S.ovv.a });
    R.fila = mix(here()).map(p => p.id);
    R.sq.forEach(t => (R.pt[t] = 0));
    R.pres = ovvPresenta();
  },
  stessa: { sfida: 'q', scegli: 'q', gioca: 'q', furto: 'q', esito: 'q' },
  fa: R =>
    ({
      sfida: R.d?.tur ? 'dice se la risposta c’è' : 'si prenota',
      scegli: 'sceglie chi gioca',
      gioca: 'dice se la risposta c’è',
      furto: 'dice se la risposta c’è',
      finG: 'legge le domande e segna',
    })[R.s],
  inTanti: R => R.s === 'sfida' && 'Prenotatevi',
  view: R => {
    if (!R.pres && R.s !== 'fine') R.pres = ovvPresenta();
    if (!R.pres && !daSoli() && R.s !== 'fine') return serveTel(R);
    if (R.cambio) return ovvCambiaP(R);
    if (R.s === 'set')
      return `${big('Ecco i turni', 'l')}<div class="ovv-set ${R.sq.some(t => ovvL(R, t).length > 6) ? 'tanti' : ''}">${
        R.pres
          ? `<div class="pres">${av(R.pres)}<p><small>Presenta</small><b>${N(R.pres)}</b></p>${btn('ovvPc', 'Cambia', 'sm')}</div>`
          : avviso('Fate una prova: la lista la vede solo chi presenta, qui è sulla TV')
      }<div class="teams">${R.sq
        .map(
          t =>
            `<div class="team" style="--h:${col(t)}"><h3>${N(t)}</h3><ol>${ovvL(R, t)
              .map(i => `<li>${av(i)}<span>${N(i)}</span></li>`)
              .join('')}</ol></div>`,
        )
        .join(
          '',
        )}</div></div>${mid(`Si risponde in quest’ordine. Vince chi arriva per primo a ${R.meta} punti`, 'mu')}${btn('ovvVia', 'Prima domanda', 'pri')}`;
    if (R.s === 'finP') {
      const F = R.fin,
        [a, b] = F.chi;
      return `${ovvTesta(R, '<i></i>')}${big(F.g ? `Tocca a ${N(b)}` : 'La finale', 'l')}<div class="ovv-duo">${[a, b]
        .map(
          (i, g) =>
            `<div class="${g === F.g ? 'su' : ''}">${av(i)}<b>${N(i)}</b><small>${g ? 'risponde per secondo' : F.g ? `ha fatto ${ovvFinPunti(R, 0)}` : 'risponde per primo'}</small></div>`,
        )
        .join('')}</div>${
        F.g
          ? mid(
              `Le stesse cinque domande in ${OVV_SECONDI[1]} secondi. Una risposta già data non vale: se ne dice un’altra. Ne servono ${Math.max(0, OVV_FINALE - ovvFinPunti(R, 0))}`,
            )
          : `${mid(`Cinque domande in ${OVV_SECONDI[0]} secondi: di’ la prima cosa che ti viene in mente. In due dovete fare ${OVV_FINALE}`)}${avviso(`<b>${N(b)}</b> esce dalla stanza e non ascolta`)}`
      }${row(btn('ovvFv', 'Via al tempo', 'pri'), F.g || ovvL(R, R.w[0]).length < 3 ? '' : btn('ovvFc', ico('shuffle') + 'Altri due'))}`;
    }
    if (R.s === 'finG') {
      const F = R.fin,
        k = F.coda[0];
      return `${ovvTesta(R, `<span class="mu">Finale, risponde ${N(F.chi[F.g])}</span>`)}${time()}${card(TESTI.ovvia[F.L[k]].t, '', 'l')}<div class="ovv-punti">${F.L.map((_, j) => `<i class="${F.r[F.g][j] != null ? 'si' : j === k ? 'ora' : ''}"></i>`).join('')}</div>${
        F.gia ? mid('Già detta: un’altra!') : ''
      }${
        ovvNuda(R)
          ? `<div class="row many">${TESTI.ovvia[F.L[k]].r.map((x, i) => btn('ovvF', esc(x[0]), 'sm', i)).join('')}</div>`
          : ''
      }${row(btn('ovvF', 'Non c’è', '', -1), btn('ovvF', 'Passo', '', 'passo'), ovvAltro(R, ovvFinAnn(R) && btn('ovvFu', 'Annulla l’ultima', 'sm')))}`;
    }
    if (R.s === 'finR')
      return `${ovvTesta(R, '<span class="mu">Finale</span>')}${ovvFinTab(R)}${mid(`Per arrivare a ${OVV_FINALE} ne ${OVV_FINALE - ovvFinPunti(R, 0) === 1 ? 'serve' : 'servono'} <b>${Math.max(0, OVV_FINALE - ovvFinPunti(R, 0))}</b>. ${N(R.fin.chi[1])} non deve ancora guardare`)}${row(btn('ovvFa', `Nascondi e chiama ${N(R.fin.chi[1])}`, 'pri'), ovvAltro(R, ovvFinAnn(R) && btn('ovvFu', 'Annulla l’ultima', 'sm')))}`;
    if (R.s === 'fine') {
      const F = R.fin;
      return F
        ? `${big(F.tot >= OVV_FINALE ? 'Finale vinta!' : 'Finale persa', 'l')}${mid(`<b>${F.tot}</b> punti su ${OVV_FINALE}, ${NN(F.chi)}`)}${ovvFinTab(R, 1)}${again('Altra partita')}`
        : `${vincitori([R.w[0]])}${ovvSquadre(R, R.w)}${
            !S.casuale && ovvL(R, R.w[0]).length > 1 && (R.pres || daSoli())
              ? row(btn('ovvFi', 'Gioca la finale', 'pri'), btn('next', 'Altra partita'), btn('go', 'Tutti i giochi', '', 'home'))
              : `${S.casuale && ovvL(R, R.w[0]).length > 1 && R.pres ? btn('ovvFi', 'Gioca la finale') : ''}${again('Altra partita')}`
          }`;
    }
    const d = R.d,
      q = ovvQ(R),
      testa = ovvTesta(
        R,
        ovvSquadre(R, [
          d.tur,
          R.s === 'scegli' && d.vin,
          R.s === 'gioca' && d.sq,
          R.s === 'furto' && d.ladri[0],
          R.s === 'esito' && d.vince,
        ]),
        ovvMonte(R) * d.mol,
      ),
      base = `${testa}${big(q.t, 'l ovv-q')}<p class="ovv-st mu">Domanda ${d.n}${OVV_MOL[d.mol] ? `, <b>${OVV_MOL[d.mol]}</b>` : ''}. ${ovvStudio(q, R.s === 'esito')}</p>${ovvTavola(R)}`;
    let sotto = '';
    if (R.s === 'sfida')
      sotto = d.tur
        ? `<div class="ovv-giu">${ovvTurno(
            R,
            d.tur,
            d.sf[d.tur],
            d.giro ? 'Nessuno l’ha trovata: risponde' : d.tur === d.primo ? 'Più veloce, risponde' : 'Può fare meglio, risponde',
            R.sq
              .map((_, k) => ovvSq(R, d.primo, k))
              .filter(t => t !== d.tur && d.ris[t] == null)
              .map(t => d.sf[t]),
          )}${ovvTempoView(R)}</div>${ovvNo(R)}`
        : `<div class="ovv-vs">${R.sq.map(t => `<div style="--h:${col(t)}">${av(d.sf[t])}<b>${N(d.sf[t])}</b><small>${N(t)}</small></div>`).join('<span>contro</span>')}</div>${row(...R.sq.map(t => btn('ovvP', `Prima ${N(d.sf[t])}`, '', t)), ovvAltro(R, btn('ovvC', 'Cambia domanda', 'sm')))}`;
    else if (R.s === 'scegli')
      sotto = `<div class="ovv-giu">${ovvTurno(R, d.vin, d.sf[d.vin], 'Vince la sfida e sceglie')}</div>${row(btn('ovvG', `Gioca la squadra ${N(d.vin)}`, 'pri', 'si'), btn('ovvG', `Passa alla squadra ${N(ovvSq(R, d.vin))}`, '', 'no'))}`;
    else if (R.s === 'gioca') {
      const L = ovvL(R, d.sq),
        k = L.indexOf(d.chi);
      sotto = `<div class="ovv-giu">${ovvTurno(
        R,
        d.sq,
        d.chi,
        'Risponde',
        L.length > 1 ? [1, 2].slice(0, L.length - 1).map(j => L[(k + j) % L.length]) : [],
      )}${ovvTempoView(R)}${ovvErrori(R, d.x)}</div>${ovvNo(R)}`;
    } else if (R.s === 'furto')
      sotto = `<div class="ovv-giu">${ovvTurno(R, d.ladri[0], null, 'Tre errori! Si consulta e prova a rubare')}${ovvTempoView(R)}${ovvErrori(R, 3)}</div>${ovvNo(R)}`;
    else
      sotto = `${mid(
        `<b>${N(d.vince)}</b> ${d.furto ? 'ruba' : d.vince === d.sq && d.x > 2 ? 'si salva e prende' : 'prende'} ${punti(d.punti)}${d.mol > 1 ? `, ${ovvMonte(R)} per ${d.mol}` : ''}`,
      )}${row(btn('ovvA', R.pt[d.vince] >= R.meta ? 'Chi ha vinto?' : 'Prossima domanda', 'pri'), ovvAltro(R, R.ann && btn('ovvU', 'Annulla l’ultima', 'sm'), R.pres && btn('ovvPc', 'Cambia chi presenta', 'sm')))}`;
    return `<div class="ovv">${base}${sotto}</div>`;
  },
  // senza TV: il tabellone, i punti e gli errori. Chi fa la finale per secondo non vede niente finché non tocca a lui
  tavolaPrima: 1, // si vede anche mentre si prepara: i turni
  tavola: (R, id) => {
    if (R.cambio) return null;
    if (R.s === 'set')
      return [
        ['m', `Si risponde in quest’ordine. Vince chi arriva per primo a ${R.meta} punti`],
        ['lati', R.sq.map(t => [name(t), volti(ovvL(R, t))])],
      ];
    const F = R.fin;
    if (['finP', 'finG', 'finR'].includes(R.s)) {
      if (id === F.chi[1] && !F.g) return [];
      const duo = [
        'ruoli',
        F.chi.map((i, g) => [
          g ? 'risponde per secondo' : F.g || R.s === 'finR' ? `ha fatto ${ovvFinPunti(R, 0)}` : 'risponde per primo',
          Tavola.faccia(i),
        ]),
      ];
      if (R.s === 'finP')
        return [
          duo,
          [
            'm',
            F.g
              ? `Le stesse domande in ${OVV_SECONDI[1]} secondi. Ne servono ${Math.max(0, OVV_FINALE - ovvFinPunti(R, 0))}`
              : `Cinque domande in ${OVV_SECONDI[0]} secondi. In due devono fare ${OVV_FINALE}`,
          ],
        ];
      if (R.s === 'finG')
        return [
          ['passi', F.L.map((_, j) => (F.r[F.g][j] != null ? 'si' : j === F.coda[0] ? 'ora' : ''))],
          ['t', TESTI.ovvia[F.L[F.coda[0]]].t],
          ...(F.gia ? [['timbro', 'Già detta!', 0]] : []),
        ];
      return [
        duo,
        ovvFinRighe(R, 0),
        ['m', `Per arrivare a ${OVV_FINALE} ne mancano ${Math.max(0, OVV_FINALE - ovvFinPunti(R, 0))}`],
      ];
    }
    const sq = su => Tavola.lati(R, t => R.pt[t], su);
    if (R.s === 'fine')
      return F
        ? [
            ['timbro', F.tot >= OVV_FINALE ? 'Finale vinta!' : 'Finale persa', F.tot >= OVV_FINALE ? 1 : 0],
            ['p', `\u0002${F.tot}\u0003 punti su ${OVV_FINALE}`],
            ...[0, 1].flatMap(g => [['h', name(F.chi[g])], ovvFinRighe(R, g)]),
          ]
        : [['vince', 'Vince', name(R.w[0]), volti(ovvL(R, R.w[0]))], sq(R.w[0])];
    const d = R.d,
      q = ovvQ(R),
      fine = R.s === 'esito',
      chi = { sfida: d.tur, scegli: d.vin, gioca: d.sq, furto: d.ladri?.[0], esito: d.vince }[R.s],
      risponde = R.s === 'sfida' ? d.tur && d.sf[d.tur] : R.s === 'gioca' && d.chi;
    return [
      ['su', `Domanda ${d.n}${OVV_MOL[d.mol] ? `, ${OVV_MOL[d.mol]}` : ''}`],
      ['t', q.t],
      [
        'tab',
        q.r.map(([t, n], i) =>
          d.tro.includes(i) || fine
            ? [i + 1, t, n, d.tro.includes(i) ? (d.ult === i && !fine ? 'ora' : 'su') : 'persa']
            : [i + 1, '', '', ''],
        ),
      ],
      ...(R.s === 'gioca' && d.x ? [['passi', [0, 1, 2].map(k => (k < d.x ? 'no' : ''))]] : []),
      ...(R.s === 'furto' ? [['p', `Tre errori! \u0002${name(chi)}\u0003 prova a rubare`]] : []),
      ...(R.s === 'sfida' && !d.tur ? [['ruoli', R.sq.map(t => [name(t), Tavola.faccia(d.sf[t])])]] : []),
      ...(risponde ? [['p', `Risponde \u0002${name(risponde)}\u0003`]] : []),
      ...(!fine && ovvMonte(R) ? [['p', `In palio \u0002${ovvMonte(R) * d.mol}\u0003`]] : []),
      sq(chi),
    ];
  },
  tel: (R, id) => {
    const d = R.d,
      sq = P(id)?.team,
      io = id === R.pres;
    if (R.s === 'fine' || R.cambio) return null;
    if (R.s === 'set')
      return io
        ? {
            v: 'parola',
            k: `ov${R.id}.set`,
            t: 'Presenti tu',
            w: 'Leggi, ascolta, decidi',
            s: 'La lista delle risposte appare qui: non farla vedere. Se una risposta vuol dire la stessa cosa, vale.',
            b: [['ovvVia', '', 'Prima domanda', 'pri']],
            lib: 1,
          }
        : attendi(`Presenta ${name(R.pres)}`, T(sq) ? `Giochi con ${name(sq)}. I turni sono sulla TV.` : 'Guarda la TV.');
    const k = `ov${R.id}.${R.mosse}.${R.s}`;
    if (['finP', 'finG', 'finR'].includes(R.s)) {
      const F = R.fin,
        g = F.chi.indexOf(id);
      if (io && R.s === 'finP')
        return {
          v: 'parola',
          k,
          t: F.g ? 'Finale, il secondo' : 'Finale, il primo',
          w: `Tocca a ${name(F.chi[F.g])}`,
          s: F.g
            ? 'Rileggi le stesse domande. Se dice una risposta già data, premi «Già detta».'
            : `Leggi in fretta e segna subito. ${name(F.chi[1])} deve essere fuori.`,
          b: [['ovvFv', '', 'Via al tempo', 'pri']],
        };
      if (io && R.s === 'finR')
        return {
          v: 'parola',
          k,
          t: `${name(F.chi[0])} ha fatto`,
          w: punti(ovvFinPunti(R, 0)),
          s: `Prima di chiamare ${name(F.chi[1])} nascondi le risposte sulla TV.`,
          b: [['ovvFa', '', 'Nascondi e vai avanti', 'pri'], ...(ovvFinAnn(R) ? [['ovvFu', '', 'Annulla l’ultima', '']] : [])],
        };
      if (io) {
        const j = F.coda[0],
          q = TESTI.ovvia[F.L[j]],
          gia = F.g ? F.r[0][j] : -1;
        return {
          v: 'ovvia',
          k,
          t: q.t,
          s: `${name(F.chi[F.g])}, ${5 - F.coda.length + 1} di 5${F.gia ? '. Già detta: ne serve un’altra' : ''}`,
          r: q.r.map(([t, n, s], i) => [t, n, s || '', i === gia ? 2 : 0]),
          a: 'ovvF',
          b: [
            ...q.r.map((_, i) => ['ovvF', i]).filter(x => x[1] !== gia),
            ['ovvF', -1, 'Non c’è', 'no'],
            ...(gia >= 0 ? [['ovvF', 'gia', 'Già detta', '']] : []),
            ['ovvF', 'passo', 'Passo', ''],
            ...(ovvFinAnn(R) ? [['ovvFu', '', gia >= 0 ? 'Annulla' : 'Annulla l’ultima', '']] : []),
          ],
        };
      }
      if (g >= 0) {
        const mio = g === F.g && R.s !== 'finR';
        return attendi(
          mio ? 'Tocca a te' : g ? 'Tocca a te dopo' : 'Hai già risposto',
          mio
            ? R.s === 'finG'
              ? 'Rispondi a voce, in fretta.'
              : 'Di’ a voce la prima cosa che ti viene in mente.'
            : g
              ? 'Esci dalla stanza e non ascoltare: ti chiamano loro.'
              : 'Non suggerire.',
        );
      }
      return attendi('La finale', `Giocano ${names(F.chi)}. Non suggerite!`);
    }
    const q = ovvQ(R),
      sfida = R.s === 'sfida',
      chi = sfida ? d.sf[d.tur] : R.s === 'gioca' ? d.chi : null,
      senza = R.sq.filter(t => !tel(d.sf[t]));
    if (io) {
      const decide = (sfida && d.tur) || R.s === 'gioca' || R.s === 'furto',
        b = decide
          ? [
              ...q.r.map((_, i) => ['ovvS', i]).filter(x => !d.tro.includes(x[1])),
              ['ovvS', -1, 'Non c’è', 'no'],
              ...(R.ann ? [['ovvU', '', 'Annulla l’ultima', '']] : []),
            ]
          : sfida
            ? [...senza.map(t => ['ovvP', t, `Prima ${name(d.sf[t])}`, '']), ['ovvC', '', 'Cambia domanda', '']]
            : R.s === 'esito'
              ? [
                  ['ovvA', '', R.pt[d.vince] >= R.meta ? 'Chi ha vinto?' : 'Prossima domanda', 'pri'],
                  ...(R.ann ? [['ovvU', '', 'Annulla l’ultima', '']] : []),
                ]
              : [];
      return {
        v: 'ovvia',
        k,
        t: q.t,
        s: decide
          ? chi
            ? `Risponde ${name(chi)}: tocca la risposta che dice`
            : `Una risposta sola per ${name(d.ladri[0])}`
          : sfida
            ? `Leggi ad alta voce. Si sfidano ${names(R.sq.map(t => d.sf[t]))}`
            : R.s === 'scegli'
              ? `${name(d.sf[d.vin])} sceglie se giocare o passare`
              : `${name(d.vince)} prende ${punti(d.punti)}`,
        r: q.r.map(([t, n, s], i) => [t, n, s || '', d.tro.includes(i) ? 1 : 0]),
        b,
        ...(decide ? {} : { lib: 1 }),
      };
    }
    if (sfida && !d.tur && d.sf[sq] === id) return Buzzer.tel(R, id, { t: 'Sfidi tu: premi prima degli altri', w: q.t });
    if (R.s === 'scegli') {
      const s = d.sf[d.vin],
        x = tel(s) ? s : capo(d.vin);
      if (id === x)
        return {
          v: 'parola',
          k,
          t: 'Avete vinto la sfida',
          w: 'Giocate o passate?',
          s: 'Chi gioca prende i punti, ma dopo tre errori gli altri possono rubarli.',
          b: [
            ['ovvG', 'si', 'Giochiamo noi', 'pri'],
            ['ovvG', 'no', `Passiamo a ${name(ovvSq(R, d.vin))}`, ''],
          ],
        };
      return attendi(q.t, `${name(s)} sceglie se giocare o passare.`);
    }
    if (R.s === 'esito')
      return attendi(sq === d.vince ? `${punti(d.punti)} per voi!` : `${punti(d.punti)} a ${name(d.vince)}`, '');
    if (chi === id) return attendi('Rispondi tu, a voce!', q.t);
    if (R.s === 'gioca')
      return attendi(
        q.t,
        sq === d.sq
          ? `Risponde ${name(d.chi)}. Non suggerire!${ovvDopo(R, sq, d.chi) === id ? ' Poi tocca a te.' : ''}`
          : `Risponde ${name(d.chi)}. ${d.x === 2 ? 'Un altro errore e potete rubare: mettetevi d’accordo.' : 'Pensate a una risposta per rubare.'}`,
      );
    if (R.s === 'furto')
      return attendi(
        sq === d.ladri[0] ? 'Potete rubare!' : q.t,
        sq === d.ladri[0]
          ? `${q.t}\nMettetevi d’accordo: una risposta sola, la dice uno per tutti.`
          : `${name(d.ladri[0])} prova a rubare.`,
      );
    return attendi(q.t, d.tur ? `Risponde ${name(chi)}.` : `Si sfidano ${names(R.sq.map(t => d.sf[t]))}.`);
  },
  mio: (R, id) => (R.s === 'fine' ? finita(R.w, P(id)?.team || id) : null),
  // chi presenta è rimasto senza telefono: ne prende il posto un altro, che riceve la lista
  senza: R => {
    if (R.pres && !tel(R.pres)) ovvSana(R);
  },
  uscito: R => {
    if (!ovvSana(R)) {
      if (tabuSquadre().length > 1) {
        say('Le squadre sono cambiate: si ricomincia');
        return start('ovvia');
      }
      say('Servono due squadre da almeno due persone');
      S.view = 'home';
      S.R = null;
    }
  },
  // «Serata soft» accesa a metà partita: la domanda che non va bene si cambia, si ricomincia dalla sfida
  pulisci: R => {
    if (R.d && ['sfida', 'scegli', 'gioca', 'furto'].includes(R.s) && !adatta(ovvQ(R))) {
      basta(R);
      R.n--;
      ovvNuova(R);
    }
    if (R.fin && R.s !== 'fine' && R.fin.L.some(i => !adatta(TESTI.ovvia[i]))) {
      basta(R);
      ovvFinale(R);
    }
  },
  end: R => {
    buzz();
    if (R.s === 'finG') return ovvFinChiude(R);
    if (R.d) R.d.scade = 1;
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  ovvA2: v => {
    S.ovv.a = +v;
  },
  ovvD2: v => {
    S.ovv.d = v;
  },
  ovvPc: () => {
    S.R.cambio = !S.R.cambio;
  },
  ovvPr: v => {
    const R = S.R;
    if (R.g !== 'ovvia' || !ovvPossono().some(p => p.id === v)) return;
    R.pres = v;
    R.cambio = 0;
    ovvSana(R);
  },
  ovvVia: () => {
    if (S.R.g === 'ovvia' && S.R.s === 'set') ovvNuova(S.R);
  },
  // nessuno la sa: un’altra domanda, con gli stessi sfidanti
  ovvC: () => {
    const R = S.R;
    if (R.g !== 'ovvia' || R.s !== 'sfida' || R.d.tur) return;
    R.i = deal('ovvia');
    R.mosse++;
    Buzzer.apri(R);
  },
  ovvP: t => {
    const R = S.R;
    if (R.g === 'ovvia' && R.s === 'sfida' && !R.d.tur) Buzzer.tocca(R, t);
  },
  // chi presenta ha deciso: v è il posto in classifica della risposta, −1 se non c’è
  ovvS: v => {
    const R = S.R,
      i = +v,
      d = R.d;
    if (R.g !== 'ovvia' || !d || !['sfida', 'gioca', 'furto'].includes(R.s) || (R.s === 'sfida' && !d.tur)) return;
    if (d.tro.includes(i) || i >= ovvQ(R).r.length) return;
    ovvFoto(R);
    d.scade = 0;
    ({ sfida: ovvSfida, gioca: ovvGioca, furto: ovvFurto })[R.s](R, i);
  },
  ovvU: () => {
    const R = S.R;
    if (R.g !== 'ovvia' || !R.ann || !R.d || R.fin) return;
    Object.assign(R, JSON.parse(R.ann), { ann: null });
    R.d.scade = 0; // il tempo riparte, anche se quando è stata segnata era già scaduto
    R.mosse++;
    basta(R);
    ovvSana(R);
    if (R.s !== 'esito') ovvTempo(R, R.s === 'furto' ? 2 : 1);
  },
  ovvG: v => {
    const R = S.R,
      d = R.d;
    if (R.g !== 'ovvia' || R.s !== 'scegli') return;
    R.ann = null;
    R.mosse++;
    d.sq = v === 'si' ? d.vin : ovvSq(R, d.vin);
    R.s = 'gioca';
    // la sfida ha già scoperto tutto: capita solo con le liste corte
    if (d.tro.length === ovvQ(R).r.length) return ovvChiude(R, d.sq);
    ovvTocca(R);
  },
  ovvA: () => {
    const R = S.R;
    if (R.g !== 'ovvia' || R.s !== 'esito') return;
    if (R.pt[R.d.vince] < R.meta) return ovvNuova(R);
    R.w = [R.d.vince];
    R.s = 'fine';
    R.ann = null;
    give(R.w, 3);
    vittoria();
  },
  ovvFi: () => {
    const R = S.R;
    if (R.g === 'ovvia' && R.s === 'fine' && !R.fin && ovvL(R, R.w[0]).length > 1) ovvFinale(R);
  },
  ovvFc: () => {
    const R = S.R,
      F = R.fin;
    if (R.g !== 'ovvia' || R.s !== 'finP' || F.g) return;
    F.chi = [ovvDopo(R, R.w[0], F.chi[1])];
    F.chi.push(ovvDopo(R, R.w[0], F.chi[0]));
  },
  ovvFv: () => {
    const R = S.R;
    if (R.g !== 'ovvia' || R.s !== 'finP') return;
    R.s = 'finG';
    R.mosse++;
    clock(OVV_SECONDI[R.fin.g]);
    beep(880, 0.25);
  },
  ovvF: v => {
    const R = S.R,
      F = R.fin;
    if (R.g !== 'ovvia' || R.s !== 'finG') return;
    const k = F.coda[0];
    R.mosse++;
    F.gia = 0;
    if (v === 'gia' || (F.g && +v >= 0 && F.r[0][k] === +v)) {
      F.gia = 1;
      return buzz();
    }
    F.ann = [[...F.coda], k];
    F.coda.shift();
    if (v === 'passo') return void F.coda.push(k);
    F.r[F.g][k] = +v;
    beep(620, 0.1);
    if (!F.coda.length) ovvFinChiude(R);
  },
  ovvFu: () => {
    const R = S.R,
      F = R.fin;
    if (R.g !== 'ovvia' || !F || !ovvFinAnn(R)) return;
    R.mosse++;
    F.coda = F.ann[0];
    delete F.r[F.g][F.ann[1]];
    F.ann = null;
    F.gia = 0;
    // il tempo riparte da dov’era
    if (R.s === 'finR') clock(F.resta);
    R.s = 'finG';
  },
  ovvFa: () => {
    const R = S.R;
    if (R.g !== 'ovvia' || R.s !== 'finR') return;
    Object.assign(R.fin, { g: 1, coda: [0, 1, 2, 3, 4], gia: 0, ann: null });
    R.mosse++;
    R.s = 'finP';
  },
});
