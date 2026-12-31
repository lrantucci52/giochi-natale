// Gioco: Schedina. Come è fatto un gioco: vedi js/tv/partita.js. Squadre: js/testi/schedina.js; il campo: js/giochi/schedina-campo.js.
// R.m le partite: { c e o le due squadre, cc le maglie, l quanti gol fanno in media, q le quote, ris il risultato }.
// R.gio le schedine: { chi: ['1', '', 'X'…] }, una voce per partita. R.via tutto quello che succede, in ordine di minuto; R.e a che punto si è.
// Le quote sono 1 diviso la probabilità vera, senza guadagno per il banco: una giocata facile e una difficile in media rendono uguale.
// Il risultato si estrae quando si chiudono le schedine, con quelle stesse probabilità. R.s: punta, gioca, esito, fine. R.pt i punti.
const SCH_MAGLIE = ['#e8483f', '#1f6fe0', '#ffcf1a', '#8e44d8', '#ff8a1f', '#f4f4f6', '#25272d', '#5cc8ff'];
const schRgb = c => lineare(c).map(x => x ** 0.45),
  schSimili = (a, b) => Math.hypot(...schRgb(a).map((x, i) => x - schRgb(b)[i])) < 0.55;
const SCH_MAX = 7; // più di sette gol a testa non esistono
// la tabella dei risultati: quanto è probabile ogni punteggio, dati i gol che le due squadre fanno in media
const schTabella = ([la, lb]) => {
  const p = l => {
      const r = [Math.exp(-l)];
      for (let k = 1; k <= SCH_MAX; k++) r.push((r[k - 1] * l) / k);
      return r;
    },
    [A, B] = [p(la), p(lb)],
    L = A.flatMap((x, a) => B.map((y, b) => [a, b, x * y])),
    s = L.reduce((t, x) => t + x[2], 0);
  return L.map(([a, b, x]) => [a, b, x / s]);
};
const schProb = (l, e) => schTabella(l).reduce((t, [a, b, p]) => t + (Sch.ESITI[e].ok(a, b) ? p : 0), 0);
const schRisultato = l => {
  const T = schTabella(l);
  let x = Math.random();
  return (T.find(r => (x -= r[2]) < 0) || T[0]).slice(0, 2);
};
const schPartita = (c, o) => {
  const d = Math.random() * 1.3 - 0.65,
    l = [1.42 * Math.exp(d), 1.22 * Math.exp(-d)].map(x => +x.toFixed(3)),
    q = {};
  for (const e in Sch.ESITI) q[e] = Math.max(1.02, Math.round(100 / schProb(l, e)) / 100);
  const [a, b] = [SCH_MAGLIE[c.c], SCH_MAGLIE[o.c]];
  // maglie troppo simili: chi gioca fuori casa si cambia
  return { c: c.t, o: o.t, cc: [a, schSimili(a, b) ? (schSimili(a, '#f4f4f6') ? '#25272d' : '#f4f4f6') : b], l, q, ris: null };
};
// quante partite a giornata: chi aveva scelto un numero che non c'è più riparte da quattro
const SCH_QUANTE = [4, 6, 8, 10],
  schQuante = () => (SCH_QUANTE.includes(S.sch.p) ? S.sch.p : 4);
const schGiornata = R => {
  const n = schQuante(),
    due = mix(here()).slice(0, 2);
  const uscite = [],
    // una squadra gioca una volta sola per giornata, anche quando l'elenco è finito e ricomincia
    pesca = () => {
      let i;
      do i = deal('schedina');
      while (uscite.includes(i));
      uscite.push(i);
      return TESTI.schedina[i];
    };
  // l'ultima partita è un derby tra due di voi
  const derby = due.length > 1;
  R.m = Array.from({ length: n - derby }, () => schPartita(pesca(), pesca()));
  if (derby)
    R.m.push(
      schPartita(
        { t: `${['Real', 'Atletico', 'Dinamo'][rnd(3)]} ${due[0].name}`, c: rnd(8) },
        { t: `${['Sporting', 'Virtus', 'Olimpia'][rnd(3)]} ${due[1].name}`, c: rnd(8) },
      ),
    );
  Object.assign(R, { s: 'punta', gio: null, via: null, e: 0, boz: {}, piu: {}, pag: 0 });
  apriVoto(R, {
    t: 'La tua schedina',
    who: here(),
    type: 'schedina',
    tel: { m: R.m.map(m => [m.c, m.cc[0], m.o, m.cc[1], m.q]), gi: R.di > 1 ? [R.q + 1, R.di] : 0 },
  });
};
/* IL COPIONE DELLA GIORNATA: i risultati ci sono già, qui si decide quando si segna e che cosa va storto.
   t il minuto, k la partita, l chi attacca (0 in casa), e che cosa succede, p chi tira, f se non si fa in tempo a mostrarlo */
// con tante partite i gol sono tanti: qualche azione in meno, e il tempo corre più piano per farli leggere tutti
const SCH_AZIONI = 8,
  schTante = R => R.m.length > 5;
const schCopione1 = R => {
  const mostra = SCH_AZIONI - 2 - schTante(R);
  const chi = here().map(p => p.id),
    L = [];
  R.m.forEach((m, k) => {
    const usati = new Set();
    for (const l of mix([...Array(m.ris[0]).fill(0), ...Array(m.ris[1]).fill(1)])) {
      let t;
      do t = 2 + rnd(92);
      while (usati.has(t));
      usati.add(t);
      L.push({ t, k, l, e: 'gol', r: Math.random() < 0.1 ? 1 : 0 });
    }
  });
  // ne restano fuori alcuni dei primi: il finale si vede tutto
  const troppi = L.length - mostra;
  if (troppi > 0)
    for (const x of mix([...L].sort((a, b) => a.t - b.t).slice(0, schTante(R) ? -3 : Math.max(troppi, L.length >> 1))).slice(
      0,
      troppi,
    ))
      x.f = 1;
  const gol = L.length,
    vuoti = Math.max(2, 7 - L.length);
  for (let i = 0; i < vuoti; i++)
    L.push({
      t: i < 2 ? 76 + rnd(17) : 5 + rnd(70),
      k: rnd(R.m.length),
      l: rnd(2),
      e: ['palo', 'para', 'fuori'][rnd(3)],
      r: Math.random() < 0.12 ? 1 : 0,
    });
  if (gol < 5 && Math.random() < 0.5) L.push({ t: 30 + rnd(60), k: rnd(R.m.length), l: rnd(2), e: 'var', r: 0 });
  for (const x of L) Object.assign(x, { p: chi[rnd(chi.length)], z: 1 + rnd(99999) });
  // un rigore dura il doppio di un'azione: uno a giornata
  const rigori = L.filter(x => x.r && !x.f);
  rigori.slice(1).forEach(x => (x.r = 0));
  return schSposta(L);
};
// Nell'attesa la telecamera è già sulla partita dell'azione che viene dopo: lì non si può segnare senza farlo vedere. Un gol raccontato
// che cadrebbe proprio lì si sposta al minuto più vicino in cui si guarda un'altra partita. Se il posto non c'è, niente copione.
const schSposta = L => {
  const V = L.filter(x => !x.f).sort((a, b) => a.t - b.t),
    presi = L.filter(x => x.f).sort((a, b) => a.t - b.t);
  for (const y of presi) {
    let meglio = null;
    for (let t = 2, i = 0; t < V.at(-1).t; t++) {
      while (V[i].t <= t) i++;
      if (V[i].k === y.k || V[i - 1]?.t === t) continue;
      // due notizie nello stesso momento non si leggono
      const vicini = presi.filter(x => x !== y && Math.abs(x.t - t) < 2).length,
        costo = Math.abs(t - y.t) + vicini * 5;
      if (!meglio || costo < meglio[0]) meglio = [costo, t];
    }
    if (!meglio) return null;
    y.t = meglio[1];
  }
  return L.sort((a, b) => a.t - b.t);
};
const schCopione = R => {
  let L = null;
  while (!L) L = schCopione1(R);
  return L;
};
// il punteggio di una partita fin qui
const schPunteggio = (R, k) => {
  if (R.s !== 'gioca') return R.m[k].ris;
  const r = [0, 0];
  for (const x of R.via.slice(0, R.e)) if (x.k === k && x.e === 'gol') r[x.l]++;
  return r;
};
const schQuota = (R, i) =>
  Sch.quota(
    R.m.map(m => m.q),
    R.gio[i],
  );
const schIn = (R, k, e) => Sch.ESITI[e].ok(...schPunteggio(R, k));
const schViva = (R, i) => R.gio[i].every((e, k) => !e || schIn(R, k, e));
// le schedine vincenti con i risultati di adesso, dalla più ricca
const schVincenti = R =>
  Object.keys(R.gio)
    .filter(i => P(i) && schViva(R, i))
    .sort((a, b) => schQuota(R, b) - schQuota(R, a));
const schGioca = R => Object.keys(R.gio).filter(i => P(i));
const schBeve = R => {
  const v = schVincenti(R),
    L = schGioca(R);
  if (S.sch.b === 'perde') {
    const x = L.filter(i => !v.includes(i));
    return { chi: x, t: x.length > 1 ? 'bevono un sorso' : 'beve un sorso' };
  }
  if (S.sch.b === 'regala' && v.length)
    return { chi: v, da: 1, t: `${v.length > 1 ? 'danno' : 'dà'} un sorso a chi ${v.length > 1 ? 'vogliono' : 'vuole'}` };
  return { chi: [], t: '' };
};
// chi non ha il telefono dice la schedina a voce e si tocca qui: quello scelto, o il primo che manca
const schVoce = R => R.man || chiVota(R.b).find(i => !tel(i) && !(i in R.b.v));
const schMia = (R, i) => R.boz[i] || R.b.v[i] || R.m.map(() => '');
const SCH_GIOCATE = [...Sch.SEGNI, ...Sch.DOPPIE, ...Sch.RETI];
// le facce di chi ha fatto quella giocata: max quante ce ne stanno
const schFacce = (L, max) =>
  `<span class="tifosi">${L.slice(0, max).map(av).join('')}${L.length > max ? `<small>${max ? '+' : ico('users')}${L.length - max}</small>` : ''}</span>`;
// lunga: la partita sta su una riga sola, con 1 X 2 (le altre giocate sono sul telefono)
const schScheda = (R, k, lunga) => {
  const m = R.m[k],
    voce = R.b && schVoce(R),
    mia = voce && schMia(R, voce),
    ora = R.b ? null : schPunteggio(R, k),
    nome = l => `<b class="nome">${esc([m.c, m.o][l])}</b>`,
    segno = e => `<b>${Sch.ESITI[e].n}</b><span>${Sch.scrivi(m.q[e])}</span>`;
  let sotto;
  if (R.b) {
    const casella = e =>
      voce
        ? `<button data-a="schP" data-v="${k}|${e}" aria-pressed="${mia[k] === e}" aria-label="${esc(m.c)} contro ${esc(m.o)}: ${Sch.nome(e)}, quota ${Sch.scrivi(m.q[e])}">${segno(e)}</button>`
        : `<div>${segno(e)}</div>`;
    sotto = `<div class="schq">${Sch.SEGNI.map(casella).join('')}</div>${lunga ? '' : `<div class="schq sette">${[...Sch.DOPPIE, ...Sch.RETI].map(casella).join('')}</div>`}`;
  } else if (schTante(R)) {
    // tante partite: una riga bassa con le giocate più scelte, e quanti le hanno fatte
    const fatte = SCH_GIOCATE.map(e => [e, schGioca(R).filter(i => R.gio[i][k] === e)]).filter(x => x[1].length),
      max = 5,
      soglia = fatte.map(x => x[1].length).sort((a, b) => b - a)[max - 1] || 0,
      L = [...fatte.filter(x => x[1].length > soglia), ...fatte.filter(x => x[1].length === soglia)].slice(0, max);
    sotto = `<div class="schq righe">${fatte
      .filter(x => L.includes(x))
      .map(
        ([e, p]) =>
          `<div class="${Sch.ESITI[e].ok(...ora) ? 'si' : ''}"><b>${Sch.ESITI[e].n}</b>${schFacce(p, +(p.length < 2))}</div>`,
      )
      .join('')}${fatte.length > max ? `<small>+${fatte.length - max}</small>` : ''}</div>`;
  } else {
    // a partite iniziate restano solo le giocate che qualcuno ha fatto; se nessuno ha messo quella partita, 1 X 2
    const fatte = SCH_GIOCATE.map(e => [e, schGioca(R).filter(i => R.gio[i][k] === e)]).filter(x => x[1].length),
      L = fatte.length ? fatte : Sch.SEGNI.map(e => [e, []]),
      n = L.length;
    sotto = `<div class="schq ${n > 2 ? 'fitta' : ''}">${L.map(
      ([e, p]) =>
        `<div class="${Sch.ESITI[e].ok(...ora) ? 'si' : ''}">${n > 2 ? `<b>${Sch.ESITI[e].n}</b>` : segno(e)}${p.length ? schFacce(p, n > 6 ? +(p.length < 2) : [6, 6, 3, 3][n] || 1) : ''}</div>`,
    ).join('')}</div>`;
  }
  return `<section class="schpart" data-k="${k}"><p class="sqd2">${Sch.maglia(m.cc[0])}${nome(0)}${ora ? `<b class="ris cifre">${ora[0]}<i>-</i>${ora[1]}</b>` : '<span class="contro" aria-label="contro">-</span>'}${nome(1)}${Sch.maglia(m.cc[1])}</p>${sotto}</section>`;
};
// chi vincerebbe se finisse adesso
const schCassa = R => {
  const L = schVincenti(R),
    max = 6;
  return `<div class="schcassa"><b>${L.length ? 'Se finisse adesso' : schGioca(R).length ? 'Se finisse adesso non vincerebbe nessuno' : 'Nessuno ha giocato'}</b>${L.slice(
    0,
    max,
  )
    .map(i => `<span class="chip nudo">${av(i)}${N(i)}&ensp;<b>${Sch.numero(Sch.vince(schQuota(R, i)))}</b></span>`)
    .join('')}${L.length > max ? `<span class="mu">e altri ${L.length - max}</span>` : ''}</div>`;
};
G.schedina = {
  n: 'Schedina',
  sub: 'Partite, quote e tifo',
  min: 2,
  ic: 'receipt-text',
  c: '#16804a',
  cerca: 'scommesse calcio virtuale virtuali quote partite pronostici totocalcio multipla bolletta casinò betting',
  tv: 'Pronosticate le partite: vince solo chi le azzecca tutte.',
  how: [
    'Sul telefono arrivano le partite, con dieci giocate e la quota di ognuna. Metti le partite che vuoi, anche una sola.',
    '1 vince la prima squadra, X pareggio, 2 vince la seconda; 1X, 12 e X2 ne coprono due. Gol: segnano tutte e due. Over 2,5: almeno tre gol in tutto. No gol e Under sono il contrario.',
    'Le quote si moltiplicano: più partite metti, più vale la schedina. Ma se ne sbagli una hai perso.',
    'Poi si gioca, tutte insieme sulla TV. Una schedina vincente dà 10 punti per la quota: a 8,40 sono 84. Quote vere, niente soldi.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo. Chi non beve fa un coro da stadio.',
  ],
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'Quante giornate',
      S.sch.n > 1 ? 'I punti si sommano da una giornata all’altra' : 'Una schedina sola',
      seg(
        'schN',
        [1, 3, 5].map(n => [n, n]),
        S.sch.n,
      ),
    ],
    [
      'Quante partite',
      'Da quante potete scegliere a ogni giornata',
      seg(
        'schM',
        SCH_QUANTE.map(n => [n, n]),
        schQuante(),
      ),
    ],
    [
      'Chi beve un sorso',
      {
        perde: 'A ogni giornata, chi ha sbagliato la schedina',
        regala: 'Chi azzecca la schedina fa bere chi vuole',
        no: 'Si gioca solo per i punti',
      }[S.sch.b],
      seg(
        'schB',
        [
          ['perde', 'Chi perde'],
          ['regala', 'Decide chi vince'],
          ['no', 'Nessuno'],
        ],
        S.sch.b,
      ),
    ],
  ],
  init: R => {
    Object.assign(R, { q: 0, di: S.sch.n, pt: {} });
    here().forEach(p => segnaP(R, p.id, 0));
    schGiornata(R);
  },
  // la schedina che arriva: una giocata valida per partita, almeno una
  vale: (R, v) => {
    if (!Array.isArray(v) || v.length !== R.m.length || !v.some(Boolean)) return;
    return v.every(e => e === '' || SCH_GIOCATE.includes(e)) ? [...v] : undefined;
  },
  finta: R => {
    // in prova: ogni tanto si rischia, di solito si segue la quota più bassa
    const v = R.m.map(m =>
      Math.random() < 0.65
        ? Math.random() < 0.6
          ? [...Sch.SEGNI].sort((a, b) => m.q[a] - m.q[b])[0]
          : SCH_GIOCATE[rnd(10)]
        : '',
    );
    return v.some(Boolean) ? v : v.map((_, k) => (k ? '' : '1'));
  },
  view: R => {
    if (R.s === 'fine') return garaFine(R, 'Altra schedina');
    // otto o dieci partite: se qualcuno gioca a voce si toccano metà per volta, se no una riga per partita
    const molte = R.s === 'punta' && R.m.length > 6,
      meta = molte && schVoce(R) ? R.m.length / 2 : 0,
      schede = R.m.map((_, k) => (meta && Math.floor(k / meta) !== R.pag ? '' : schScheda(R, k, molte && !meta))).join(''),
      giornata = R.di > 1 ? `Giornata ${R.q + 1} di ${R.di}` : '';
    if (R.s === 'punta') {
      const w = chiVota(R.b),
        manca = w.filter(i => !(i in R.b.v)),
        n = w.length - manca.length,
        voce = schVoce(R),
        voci = w.filter(i => !tel(i)),
        mia = voce && schMia(R, voce),
        sopra = [giornata, molte && !meta && 'Doppie, gol, over e under sono sul telefono'].filter(Boolean).join('. '),
        quota =
          voce &&
          Sch.quota(
            R.m.map(m => m.q),
            mia,
          );
      return `<div class="schedina punta ${conFascia() ? 'strettasch' : ''}">${sopra ? mid(sopra, 'mu') : ''}<p class="big l" role="status">${
        voce
          ? `<b>${N(voce)}</b>, che cosa giochi?`
          : n
            ? manca.length && manca.length < 4
              ? `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`
              : n === 1
                ? `Ha giocato uno su ${w.length}`
                : `Hanno giocato in ${n} su ${w.length}`
            : 'Fate la schedina dal telefono'
      }</p><div class="schparts ${molte && !meta ? 'elenco' : `n${meta || R.m.length}`}">${schede}</div><div class="cavsotto">${
        voce && voci.length > 1 && voci.length < 13
          ? `<div class="row ${voci.length > 4 ? 'soloav' : 'many'}">${voci.map(i => `<button class="chip ${i in R.b.v ? 'fatta' : ''}" data-a="man" data-v="${i}" aria-pressed="${i === voce}" aria-label="${N(i)}">${av(i)}${voci.length > 4 ? '' : N(i) + (i in R.b.v ? ico('check') : '')}</button>`).join('')}</div>`
          : ''
      }${R.b.corre ? time('breve') : ''}<div class="row">${
        meta
          ? seg(
              'schG',
              [0, 1].map(n => [n, `Partite ${n * meta + 1}-${(n + 1) * meta}`]),
              R.pag,
            )
          : ''
      }${
        voce && mia.some(Boolean) ? btn('schOk', `Gioca a ${Sch.scrivi(quota)}: vale ${punti(Sch.vince(quota))}`, 'pri') : ''
      }${btn('chiudiV', n ? `Si gioca: ${n} di ${w.length}` : 'Si gioca', !voce && n === w.length ? 'pri' : '')}</div></div></div>`;
    }
    if (R.s === 'gioca')
      return `<div class="schedina gioca ${conFascia() ? 'strettasch' : ''}"><div class="schsx"><p class="big" id="cronaca" role="status"></p><div class="schcampo" id="schCampo"></div>${schCassa(R)}</div><div class="schdx n${R.m.length} ${schTante(R) ? 'tante' : ''}">${schede}</div></div>`;
    const v = schVincenti(R),
      b = schBeve(R),
      tutti = b.chi.length === schGioca(R).length,
      corti = (L, max) => L.map(name).join(', ').length < max, // i nomi stanno su una o due righe
      ultima = R.q + 1 >= R.di;
    return `<div class="schedina gioca finitasch ${conFascia() ? 'strettasch' : ''}"><div class="schsx">${giornata ? mid(giornata, 'mu') : ''}${
      v.length
        ? `${big(v.length > 3 || (v.length > 1 && !corti(v, 25)) ? `Schedina vincente per ${v.length}` : `${v.length > 1 ? 'Vincono' : 'Vince'} <b>${NN(v)}</b>`, 'l')}`
        : big(schGioca(R).length ? 'Questa volta non vince nessuno' : 'Nessuno ha giocato', 'l')
    }${
      v.length === 1 ? mid(`Quota ${Sch.scrivi(schQuota(R, v[0]))}: ${punti(Sch.vince(schQuota(R, v[0])))}`) : ''
    }${livelliP(R).length ? graduatoria(R, 10, Object.fromEntries(v.map(i => [i, Sch.numero(Sch.vince(schQuota(R, i)))]))) : ''}${
      b.chi.length
        ? `<p class="mid cavfine"><span>${ico('martini')} <b>${b.chi.length < 6 && corti(b.chi, 60) ? NN(b.chi) : tutti ? 'Tutti' : `In ${b.chi.length}`}</b> ${b.t}</span></p>`
        : ''
    }${row(btn('schA', ultima ? 'La classifica' : 'Prossima giornata', 'pri'), ultima ? '' : altro(btn('schX', 'Finiamo qui', 'sm')))}</div><div class="schdx n${R.m.length} ${schTante(R) ? 'tante' : ''}">${schede}</div></div>`;
  },
  // senza TV: tutte le partite con chi ci ha puntato, e chi vincerebbe adesso
  tavola: R => {
    if (R.s !== 'gioca' && R.s !== 'esito') return R.s === 'punta' ? [] : null;
    const v = schVincenti(R),
      fine = R.s === 'esito',
      b = fine && schBeve(R);
    return [
      ...(fine ? [['t', v.length ? `${v.length > 1 ? 'Vincono' : 'Vince'} ${names(v)}` : 'Questa volta non vince nessuno']] : []),
      ['gare', R.m.map((m, k) => [m.c, m.cc[0], m.o, m.cc[1], schPunteggio(R, k), volti(schGioca(R).filter(i => R.gio[i][k]))])],
      ...(v.length
        ? [
            ['h', fine ? 'Schedine vincenti' : 'Se finisse adesso'],
            ['righe', v.map(i => [Tavola.faccia(i), punti(Sch.vince(schQuota(R, i)))])],
          ]
        : []),
      ...(b && b.chi.length ? [['p', `\u0002${names(b.chi)}\u0003 ${b.t}`]] : []),
    ];
  },
  chiuso: (R, b) => {
    R.gio = b.v;
    R.m.forEach(m => (m.ris = schRisultato(m.l)));
    R.via = schCopione(R);
    Object.assign(R, { e: 0, s: 'gioca' });
  },
  dopo: R => R.s === 'gioca' && Campo.monta(R),
  tel: (R, id) => {
    if (R.s === 'fine') return { v: 'attesa', t: miaPosizione(R, id), s: 'Partita finita.' };
    const mia = R.gio?.[id];
    if (!['gioca', 'esito'].includes(R.s)) return null;
    if (!mia)
      return {
        v: 'attesa',
        t: R.s === 'gioca' ? 'Si gioca!' : miaPosizione(R, id),
        s: 'Questa volta non hai la schedina. Guarda la TV.',
      };
    const q = schQuota(R, id),
      vinta = schViva(R, id),
      b = R.s === 'esito' && schBeve(R);
    return {
      v: 'schedinaV',
      lib: 1, // si guarda e basta: se il telefono si scollega non lo si aspetta
      k: `sch${R.id}.${R.q}`,
      fine: R.s === 'esito' ? 1 : 0,
      si: vinta ? 1 : 0,
      q,
      n: R.m.flatMap((m, k) =>
        mia[k] ? [[m.c, m.cc[0], m.o, m.cc[1], mia[k], schPunteggio(R, k), schIn(R, k, mia[k]) ? 1 : 0]] : [],
      ),
      s: !b || !b.chi.includes(id) ? '' : b.da ? 'Fai bere un sorso a chi vuoi.' : 'Un sorso, oppure fai un coro da stadio.',
      tot: R.di > 1 && R.s === 'esito' ? miaPosizione(R, id) : '',
    };
  },
  // chi va via non conta più: le facce e le vincite si leggono da chi c'è
  uscito: () => {},
};
// fischio finale: i punti a chi ha preso tutto
const schFinale = R => {
  if (R.s !== 'gioca') return;
  R.e = R.via.length;
  R.s = 'esito';
  const v = schVincenti(R);
  v.forEach(i => segnaP(R, i, Sch.vince(schQuota(R, i))));
  v.length ? festa() : buzz();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  schN: v => {
    S.sch.n = +v;
  },
  schM: v => {
    S.sch.p = +v;
  },
  schB: v => (S.sch.b = v),
  schG: v => {
    S.R.pag = +v;
  },
  schP: v => {
    const R = S.R,
      i = R.b && schVoce(R),
      [k, e] = v.split('|');
    if (R.g !== 'schedina' || !i) return;
    const mia = (R.boz[i] = [...schMia(R, i)]);
    mia[k] = mia[k] === e ? '' : e;
  },
  schOk: () => {
    const R = S.R,
      i = R.b && schVoce(R);
    if (!i || !votato(i, schMia(R, i))) return;
    delete R.boz[i];
    R.man = null;
    R.pag = 0;
  },
  schA: () => {
    const R = S.R;
    if (R.s !== 'esito') return;
    if (R.q + 1 >= R.di) return premia(R);
    R.q++;
    schGiornata(R);
  },
  schX: () => S.R.s === 'esito' && premia(S.R),
});
