// Quello che hanno in comune i giochi di carte: chi si siede, chi resta fuori e tifa, il computer al posto di chi manca,
// le carte di chi non ha il telefono, la fine della partita. Il disegno del tavolo è in js/tv/panno.js.
// R.po chi è seduto, in ordine di gioco (id delle persone); R.t il posto di chi tocca; R.p il momento della mano;
// R.mosse cresce a ogni passo; R.tifo { chi guarda: lato }. Se si gioca a coppie il lato è il posto pari o dispari;
// con squadre di ogni grandezza R.lt dice il lato di ogni posto (Bugiardo).
const sceltaT = (g, k) => S.tav?.[g]?.[k] ?? (typeof G[g].base[k] === 'function' ? G[g].base[k]() : G[g].base[k]);
const segT = (g, k, L) =>
  seg(
    'tavS',
    L.map(([v, t]) => [`${g}|${k}|${v}`, t]),
    `${g}|${k}|${sceltaT(g, k)}`,
  );
// con che mazzo si vedono le carte italiane: si sceglie una volta e vale per tutti i giochi. Cambia solo il disegno
const MAZZI_IT = [
    ['n', 'Napoletane'],
    ['p', 'Piacentine'],
  ].filter(([m]) => Mazzo.FORMA[m]),
  mazzoIt = () => (Mazzo.FORMA[S.tav?.it?.m] ? S.tav.it.m : 'n'),
  rigaMazzo = () =>
    MAZZI_IT.length > 1
      ? [
          [
            'Il mazzo',
            'Cambia solo il disegno delle carte, in tutti i giochi con le carte italiane',
            seg(
              'tavS',
              MAZZI_IT.map(([m, t]) => [`it|m|${m}`, t]),
              `it|m|${mazzoIt()}`,
            ),
          ],
        ]
      : [];
// al posto di chi è in pausa, è andato via o è una persona d'esempio gioca il computer
const robot = id => !P(id) || !!P(id).f || !!P(id).finto || !!P(id).off;
// non ha un telefono che funziona: le sue carte si vedono sulla TV, solo quando le chiede
const sullaTv = id => !robot(id) && !attivo(P(id));
// da soli davanti alla TV non c'è niente da nascondere
const daSolo = R => R.po.filter(i => !robot(i)).length < 2;
const lati = R => (R.lt ? Math.max(...R.lt) + 1 : R.cop ? 2 : R.po.length),
  latoT = (R, k) => (R.lt ? R.lt[k] : R.cop ? k % 2 : k),
  delLato = (R, l) => R.po.filter((_, k) => latoT(R, k) === l),
  nomeLato = (R, l) => {
    const L = delLato(R, l),
      t = (L.length > 1 || R.lt) && L.every(i => P(i)?.team && P(i).team === P(L[0]).team) && T(P(L[0]).team);
    return t ? t.name : names(L);
  };
// il nome di un lato: la persona, o la coppia
const chiLato = (R, l) => (R.cop || R.lt ? nomeLato(R, l) : name(delLato(R, l)[0]));
const seduto = (R, id) => R.po.indexOf(id);
// chi si siede: prima chi c'è davvero, poi chi ha il telefono, poi chi ha giocato meno. A coppie si rispettano le squadre
const siede = (g, n, cop, resta = []) => {
  const L = here(),
    peso = p => (p.f || p.finto ? 100 : 0) + (attivo(p) ? 0 : 10) + (S.turns['t' + g]?.[p.id] || 0),
    fila = mix(L.filter(p => !resta.includes(p.id))).sort((a, b) => peso(a) - peso(b)),
    presi = [...resta];
  const sq = cop && !resta.length && pronte().filter(t => team(t.id).length >= n / 2);
  if (sq?.length > 1) {
    const due = mix(sq).slice(0, 2),
      q = due.map(t =>
        fila
          .filter(p => p.team === t.id)
          .slice(0, n / 2)
          .map(p => p.id),
      );
    return Array.from({ length: n }, (_, k) => q[k % 2][k >> 1]);
  }
  while (presi.length < n && fila.length) presi.push(fila.shift().id);
  return resta.length ? presi : mix(presi);
};
const siSiede = (R, n, cop) => {
  R.cop = cop;
  R.po = siede(R.g, n, cop);
  R.spin = 0;
  R.t = 0;
  R.mosse = 0;
  R.tifo = {};
  R.primo = null;
  R.s = 'set';
  // se ci si sta tutti e ognuno gioca per sé non c'è niente da scegliere
  if (!cop && here().length <= n) tavVia(R);
};
const tavVia = R => {
  for (const i of R.po) (S.turns['t' + R.g] ||= {})[i] = (S.turns['t' + R.g]?.[i] || 0) + 1;
  R.s = 'gioco';
  R.scambio = null;
  G[R.g].via(R);
};
// che cosa fa davvero il tasto della pagina prima: se ci stanno tutti si danno subito le carte, se no si sceglie chi si siede
const dopoT = (g, cop) => (!cop && here().length <= G[g].quanti() ? 'Dai le carte' : 'Avanti: chi si siede');
const panchina = R => here().filter(p => !R.po.includes(p.id));
const setView = R => {
  const fuori = panchina(R),
    b = id =>
      `<button class="chip ${R.scambio === id ? 'preso' : ''}" data-a="tavC" data-v="${id}" aria-pressed="${R.scambio === id}">${av(id)}${N(id)}</button>`,
    L = R.cop ? [0, 1] : [0];
  return `<div class="siedono ${R.cop ? 'cop' : ''}">${L.map(
    l =>
      `<div class="blocco"><h3>${R.cop ? esc(nomeLato(R, l) === names(delLato(R, l)) ? ['Prima coppia', 'Seconda coppia'][l] : nomeLato(R, l)) : 'Al tavolo'}</h3><div class="row">${(R.cop ? delLato(R, l) : R.po).map(b).join('')}</div></div>`,
  ).join(R.cop ? '<span class="mid mu">contro</span>' : '')}</div>${
    fuori.length
      ? `<div class="fuorit">${mid(fuori.length > 1 ? 'Intanto fanno il tifo, poi entrano loro' : 'Intanto fa il tifo, poi entra', 'mu')}<div class="row ${fuori.length > 10 ? 'many' : ''}">${fuori.map(p => b(p.id)).join('')}</div></div>`
      : ''
  }${mid(R.scambio ? `Con chi scambiate <b>${N(R.scambio)}</b>?` : 'Per scambiare due persone toccate prima una e poi l’altra', 'mu scambi')}${row(btn('tavV', 'Si gioca', 'pri'), btn('tavM', ico('shuffle') + 'Mischia'))}`;
};
// quanto tempo ha chi tocca. Il computer ci pensa un attimo, così si vede che cosa fa
const toccaT = (R, sec) => {
  // chi deve farsi dare un telefono ha un po' di tempo in più
  clock(robot(R.po[R.t]) ? sec || 1.3 : tempoDi(R.g) + (manoPresta(R) ? 15 : 0));
};
/* CHI NON HA IL TELEFONO guarda le sue carte su quello di un altro, che se lo fa passare: sulla TV mai. R.pre chi presta, R.passa { t: posto, su: chi presta, ok: l'ha preso in mano } */
const manoSegreta = R => R.s === 'gioco' && sullaTv(R.po[R.t]) && !daSolo(R);
const manoPresta = R => {
  if (!manoSegreta(R)) return null;
  const n = R.po.length,
    L = vicini().map(p => p.id),
    // meglio chi guarda; poi chi deve giocare più tardi
    dopo = i => (seduto(R, i) < 0 ? -1 : n - ((seduto(R, i) - R.t + n) % n));
  if (!L.includes(R.pre)) R.pre = L.sort((a, b) => dopo(a) - dopo(b))[0];
  return R.pre || null;
};
// tocca a chi non ha un telefono e nessuno può prestarlo: la partita aspetta, non gioca nessuno al suo posto (js/tv/assenze.js).
// G[g].decide dice in quali momenti chi tocca deve guardare la sua mano
const manoFerma = R => !!G[R.g].decide?.includes(R.p) && manoSegreta(R) && !manoPresta(R);
// finito il turno il telefono prestato torna al suo padrone, prima di far vedere le carte sue
const ridai = (R, id) =>
  R.passa?.su === id && R.passa.ok && R.s === 'gioco'
    ? {
        v: 'parola',
        k: `rd${R.id}.${R.nr}.${R.passa.t}`,
        t: 'Ridai il telefono a',
        w: name(id),
        s: `Così non vedi ${G[R.g].dadi ? 'i suoi dadi' : 'le sue carte'}.`,
        b: [['tavQ', 0, `Sono ${name(id)}`, 'pri']],
      }
    : null;
// la schermata di chi presta il telefono: prima lo passa, poi ci sono le carte dell'altro, alla fine se lo riprende
const prestito = (R, id, f) => {
  const chi = manoPresta(R) === id && R.t;
  if (chi !== false) {
    if (R.passa?.t !== chi || R.passa.su !== id) R.passa = { t: chi, su: id, ok: false };
    const n = name(R.po[chi]);
    if (R.passa.ok) return { ...f(R.po[chi]), s: `${G[R.g].dadi ? 'I dadi' : 'Le carte'} di ${n}` };
    return {
      v: 'parola',
      k: `ps${R.id}.${R.nr}.${R.mosse}.${chi}`,
      t: 'Passa il telefono a',
      w: n,
      s: G[R.g].dadi
        ? 'I suoi dadi appaiono qui, i tuoi restano nascosti.'
        : 'Le sue carte appaiono qui, le tue restano nascoste.',
      b: [['tavQ', 1, `Sono ${n}`, 'pri']],
      tu: 1,
    };
  }
  return ridai(R, id) || f(id);
};
// chi è uscito lo sostituisce il computer; chi rientra riprende le sue carte
const tavUscito = R => {
  if (R.s === 'set') {
    R.po = R.po.filter(i => P(i) && !P(i).off);
    const n = G[R.g].quanti(R);
    if (here().length < n) return start(R.g);
    if (R.po.length < n) R.po = siede(R.g, n, false, R.po);
    return;
  }
  if (R.s !== 'gioco' || R.p !== 'tira') return;
  if (R.po.every(robot)) return;
  if (robot(R.po[R.t]) && left() > 2) toccaT(R);
};
/* la pagina: il tavolo a sinistra, a destra chi tocca, i punti e i pulsanti */
const tavoloView = (R, lato, k = '') =>
  `<div class="tavolo"><div class="panno panno-${R.g} ${k} ${attorno(R) ? 'attorno' : ''}" id="panno"></div><div class="tavlato">${lato}</div></div>`;
const turnoT = (R, t = 'Tocca a') => {
  const id = R.po[R.t];
  return `<div class="tavturno ${sullaTv(id) && manoSegreta(R) ? 'breve' : ''}">${G[R.g].posti ? inPiedi(id, 'indica') : av(id)}<p><small>${t}</small><b class="${name(id).length > 7 ? 'lungo' : ''}" style="--n:${largaParola(N(id))}">${N(id)}</b></p>${robot(id) || manoFerma(R) ? '' : `<b class="cifre orat" id="clock" role="timer">${left()}</b>`}</div>`;
};
// le carte di chi gioca senza telefono: coperte finché non le chiede
const manoTv = (R, a, carte, si = carte) => {
  const id = R.po[R.t],
    m = G[R.g].mazzo || 'n';
  if (!sullaTv(id)) return '';
  if (manoSegreta(R)) {
    const p = manoPresta(R);
    return `<div class="tvmano">${
      p
        ? avviso(
            `<b>${N(p)}</b> passa il telefono a <b>${N(id)}</b>: ${G[R.g].dadi ? 'i dadi' : 'le carte'} sono lì`,
            'smartphone',
          )
        : `${avviso(`Serve un telefono: ${G[R.g].dadi ? 'i dadi' : 'le carte in mano'} non vanno sulla TV`, 'smartphone')}${S.net ? `<div class="qrpoco">${qr()}<p>${codice()}</p></div>` : ''}${manoFerma(R) ? row(btn('tavF', `Per ${N(id)} gioca il computer`)) : ''}`
    }</div>`;
  }
  return `<div class="tvmano">${mid('Tocca la carta da giocare', 'mu')}<div class="tvcarte n${Math.min(12, carte.length)}">${carte
    .map(
      c =>
        `<button data-a="${a}" data-v="${c}" ${si.includes(c) ? '' : 'disabled'} aria-label="${Mazzo.nome(c, m)}">${Mazzo.faccia(c, m)}</button>`,
    )
    .join('')}</div></div>`;
};
/* CHI GUARDA. Fa il tifo per un lato, all'inizio: se vince prende un punto anche lui */
const tifa = (R, l) =>
  Object.keys(R.tifo)
    .filter(i => R.tifo[i] === l && P(i))
    .map(i => i);
const tifoView = (R, l) => {
  const L = tifa(R, l);
  return L.length
    ? `<span class="tifo">${ico('heart')}${L.slice(0, 5).map(av).join('')}${L.length > 5 ? `+${L.length - 5}` : ''}</span>`
    : '';
};
const pubblicoTel = (R, id, dati) => {
  const aperto = R.s === 'gioco' && R.tifaOk,
    l = R.tifo[id];
  return {
    ...dati,
    v: 'tifo',
    k: `tf${R.id}.${R.nr}.${aperto ? 1 : 0}`,
    lib: 1,
    ...(aperto
      ? {
          t: l == null ? 'Per chi fai il tifo?' : `Tifi ${nomeLato(R, l)}`,
          s: l == null ? 'Se vince, prendi un punto anche tu.' : 'Puoi cambiare idea ancora per poco.',
          b: Array.from({ length: lati(R) }, (_, x) => ['tavT', `${id}|${x}`, nomeLato(R, x), x === l ? 'pri' : '']),
        }
      : { t: l == null ? dati.t : `Tifi ${nomeLato(R, l)}`, s: dati.s }),
  };
};
// partita finita: i punti a chi ha vinto e a chi ci ha creduto
const tavPremia = (R, l, n = 3) => {
  R.vince = l;
  R.s = 'fine';
  basta(R);
  if (l == null) return;
  const L = Array.isArray(l) ? l : [l];
  award([...L.flatMap(x => delLato(R, x).map(i => [i, n])), ...L.flatMap(x => tifa(R, x)).map(i => [i, 1])]);
  vittoria();
};
const tavFine = R => {
  const fuori = panchina(R).filter(p => !p.f).length;
  return row(
    fuori && R.vince != null && !Array.isArray(R.vince)
      ? btn('tavP', fuori > 1 ? 'Entrano i prossimi' : 'Entra chi è fuori', 'pri')
      : '',
    btn('tavR', 'Rivincita', fuori ? '' : 'pri'),
    S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso') : btn('go', 'Tutti i giochi', '', 'home'),
  );
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  tavS: v => {
    const [g, k, x] = v.split('|');
    ((S.tav ||= {})[g] ||= {})[k] = isNaN(x) ? x : +x;
  },
  tavC: id => {
    const R = S.R,
      a = R.scambio;
    if (!a || a === id) return void (R.scambio = a ? null : id);
    const i = R.po.indexOf(a),
      j = R.po.indexOf(id);
    if (i >= 0) R.po[i] = id;
    if (j >= 0) R.po[j] = a;
    R.scambio = null;
    beep(520, 0.1);
  },
  tavM: () => {
    const R = S.R;
    R.scambio = null;
    R.po = mix([...R.po, ...panchina(R).map(p => p.id)]).slice(0, R.po.length);
    mischia(8);
  },
  tavV: () => S.R.s === 'set' && tavVia(S.R),
  // niente telefono e nessuna voglia di aspettare: questa volta sceglie il computer
  tavF: () => {
    const R = S.R,
      chi = name(R.po[R.t]);
    if (R.s !== 'gioco' || !manoFerma(R)) return;
    basta(R);
    R.att = 0;
    G[R.g].end(R);
    say(`Per ${chi} ha giocato il computer`);
  },
  tavQ: v => {
    if (S.R.passa) S.R.passa = +v ? { ...S.R.passa, ok: true } : null;
  },
  tavT: v => {
    const [id, l] = v.split('|');
    if (S.R.tifaOk && !S.R.po.includes(id)) S.R.tifo[id] = +l;
  },
  // rivincita: stesse persone, comincia un altro
  tavR: () => {
    const R = S.R;
    if (R.s !== 'fine') return;
    R.id = ++S.bn;
    R.tifo = {};
    tavVia(R);
  },
  // chi ha vinto resta, al posto degli altri entra chi guardava
  tavP: () => {
    const R = S.R,
      restano = delLato(R, R.vince).filter(i => !robot(i)),
      n = R.po.length,
      L = siede(R.g, n, false, restano);
    if (R.s !== 'fine') return;
    R.po = R.cop ? Array.from({ length: n }, (_, k) => (k % 2 ? L[n / 2 + (k >> 1)] : L[k >> 1])) : L;
    R.id = ++S.bn;
    R.tifo = {};
    R.primo = null;
    tavVia(R);
  },
});
