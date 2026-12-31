// Gioco: Carte senza vergogna. Frasi e carte: js/testi/carte.js e js/testi/carte-cah.js.
// R.mani le carte di ognuno (numeri di RISPOSTE), R.lib quante carte libere restano, R.parti la frase tagliata ai buchi,
// R.gio le frasi giocate { id: [testi] }, R.let quelle che si leggono, R.storia tutto quello che si è giocato, per il riepilogo.
const carBuone = () => {
  const L = numeri(RISPOSTE),
    f = S.sera === 's' || S.liv === 't' ? L : L.filter(i => RISPOSTE[i].l === S.liv);
  return f.length > 300 ? f : L;
};
const carPesca = (R, id) => {
  const M = (R.mani[id] ||= []);
  R.lib[id] ??= S.car.l;
  // con tre buchi si pesca una carta in più prima di scegliere
  while (M.length < S.car.n + (R.parti?.length > 3 ? 1 : 0)) {
    if (!R.mazzo.length) {
      // finito il mazzo si rimescolano le carte già giocate, mai quelle in mano a qualcuno
      const inMano = new Set(Object.values(R.mani).flat());
      R.mazzo = mix(carBuone().filter(i => !inMano.has(i)));
    }
    M.push(R.mazzo.pop());
  }
  return M;
};
// con il giudice (S.car.g) a ogni frase uno non gioca: legge e sceglie lui la più bella
const carGioca = R => here().filter(p => (tel(p.id) || p.f) && p.id !== R.giu);
// con pochi telefoni le carte lascerebbero fuori quasi tutti: allora si gioca a voce, tutti. Nei gruppi misti si sceglie prima (S.car.v)
const carMisto = () => {
  const t = carGioca({}).length;
  return t > 1 && t < here().length && [t, here().length];
};
const carAVoce = () => {
  const [t, n] = carMisto() || [];
  return t ? (S.car.v ?? (t * 2 < n ? 1 : 0)) : carGioca({}).length < 2;
};
const carFrase = R => {
  R.q++;
  if (R.q >= S.car.f) return premia(R);
  R.i = deal('carte');
  R.parti = tx(R)
    .t.replaceAll('{nome}', name(fair('carteN', presenti())))
    .split('___');
  R.giu = null;
  const v = conTel(here()).filter(p => !Tel.perso(p));
  if (S.car.g && carGioca(R).length > 2 && v.length) R.giu = fair('carteG', v);
  Object.assign(R, { s: 'gioca', gio: {}, usate: {}, n: 0, ct: null });
  carGioca(R).forEach(p => carPesca(R, p.id));
  clock(S.car.t);
  const q = R.q;
  if (S.prova)
    here()
      .filter(p => p.f)
      .forEach((p, k) =>
        setTimeout(
          () => {
            if (S.R === R && R.q === q && R.s === 'gioca') carMette(R, p.id, R.mani[p.id].slice(0, R.parti.length - 1));
          },
          1500 + k * 1300,
        ),
      );
};
// v: per ogni buco il numero di una carta che ha in mano, oppure il testo scritto su una carta libera
const carMette = (R, id, v) => {
  const M = R.mani[id];
  if (R.s !== 'gioca' || id === R.giu || !M || !Array.isArray(v) || v.length !== R.parti.length - 1) return;
  const liberi = v.filter(x => typeof x === 'string'),
    mie = v.filter(x => typeof x !== 'string');
  if (new Set(mie).size !== mie.length) return;
  if (liberi.length > R.lib[id] || !v.every(x => (typeof x === 'string' ? x.trim() : M.includes(x)))) return;
  R.usate[id] = v;
  R.gio[id] = v.map(x => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, 45) : RISPOSTE[x].t));
  beep(520, 0.09, 'sine', 0.2);
  if (carGioca(R).every(p => p.id in R.gio || (!p.f && Tel.perso(p))))
    traPoco(
      R,
      900,
      () => R.s === 'gioca' && R.usate[id] === v,
      () => carLeggi(R),
    );
  aggiorna();
};
const LETTE = 8; // in tanti se ne leggono solo alcune; chi resta fuori ha la precedenza la volta dopo
const carLeggi = R => {
  basta(R);
  for (const id in R.usate) {
    R.mani[id] = R.mani[id].filter(c => !R.usate[id].includes(c));
    R.lib[id] -= R.usate[id].filter(x => typeof x === 'string').length;
  }
  R.let = turnoLettura(R, Object.keys(R.gio).filter(P), LETTE);
  if (!R.let.length) return carFine(R);
  const v = conTel(here()).filter(p => !Tel.perso(p));
  R.voce = R.giu || (v.length ? fair('carteV', v) : null);
  R.n = 0;
  R.s = 'leggi';
};
const carFine = R => {
  // R.ct i voti a ogni frase letta: un punto a voto, uno in più alla più votata; con il giudice un punto solo a chi sceglie lui
  const m = Math.max(0, ...Object.values(R.ct || {}));
  here()
    .filter(p => tel(p.id) || p.f)
    .forEach(p => segnaP(R, p.id, 0));
  R.top = m ? R.let.filter(i => R.ct[i] === m) : [];
  for (const i in R.ct || {}) segnaP(R, i, R.ct[i] + (!R.giu && R.top.includes(i) ? 1 : 0));
  R.fila = Object.keys(R.gio)
    .filter(P)
    .sort((a, b) => (R.ct?.[b] || 0) - (R.ct?.[a] || 0) || R.let.includes(b) - R.let.includes(a));
  R.storia.push({ i: R.i, parti: R.parti, L: R.fila.map(i => [i, R.gio[i], R.ct?.[i] || 0]) });
  R.s = 'ris';
  if (m) festa();
};
const fraseTesto = (parti, carte) =>
  montaFrase(parti, carte)
    .map(x => x[0] ?? '…')
    .join('');
const carHtml = (parti, carte = [], anima = '') => {
  let k = 0;
  return montaFrase(parti, carte)
    .map(([t, c]) =>
      c ? `<span class="buco ${t == null ? '' : 'pieno ' + anima}" style="--k:${k++}">${t == null ? '' : esc(t)}</span>` : esc(t),
    )
    .join('')
    .replace(/([«(]*)(<span class="buco [^>]*><\/span>)([.,;:!?»…)]*)/g, '<span class="attacca">$1$2$3</span>'); // punti e virgolette non vanno a capo da soli
};
// sotto la frase, solo quello che ognuno ci ha messo: [[chi, carte, voti], …]; senza nomi durante il voto
const carMesse = c => c.map(x => x[0].toUpperCase() + x.slice(1)).join(' / ');
const carFitta = L => L.reduce((n, [, c]) => n + c.join('').length, 0) > 450; // frasi a due o tre buchi, in tanti: più piccole, su tre colonne
const carLista = (L, nomi = 1) =>
  `<div class="dette ${L.length > 4 ? 'due2' : ''} ${L.length > 4 && carFitta(L) ? 'fitta' : ''}">${L.map(([i, c, v], k) => `<div>${nomi ? av(i) : `<b>${k + 1}</b>`}<p><b>${esc(carMesse(c))}</b>${nomi ? `<small>${N(i)}</small>` : ''}</p>${v ? `<b>${v}</b>` : ''}</div>`).join('')}</div>`;
G.carte = {
  n: 'Carte senza vergogna',
  sub: 'Riempi il buco con il peggio',
  cerca: 'cards against humanity frasi buchi black humor completare',
  ic: 'layers',
  c: '#c2185b',
  tv: 'Riempite il buco con la carta peggiore che avete.',
  telefoni: 1,
  squadre: 3,
  how: [
    'Ognuno riceve le sue carte sul telefono. Sulla TV appare una frase con uno, due o tre buchi.',
    'Toccate una carta, o trascinatela, e finisce nel buco. Con una carta libera scrivete quello che volete.',
    'La TV mostra le frasi completate una alla volta, senza nome, e una persona le legge ad alta voce. In tanti se ne leggono 8, scelte a turno.',
    'Si vota la più bella, mai la propria: 1 punto per ogni voto e 1 in più alla più votata. Oppure decide un giudice, uno diverso ogni volta: 1 punto a chi sceglie lui.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo, e il riepilogo di tutte le frasi.',
  ],
  crediti:
    'Alcune carte sono adattate da <a href="https://www.cardsagainsthumanity.com" target="_blank" rel="noopener">Cards Against Humanity</a>, licenza <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>. Gioco non ufficiale e senza scopo di lucro.',
  opz: () => [
    ...(carMisto()
      ? [
          [
            'Come si gioca',
            carAVoce()
              ? 'La TV mostra la frase e sei carte: ognuno la completa ad alta voce'
              : `Le carte le hanno solo i ${carMisto()[0]} con il telefono. Gli altri votano`,
            seg(
              'carV1',
              [
                [1, 'A voce, tutti'],
                [0, 'Con il telefono'],
              ],
              carAVoce(),
            ),
          ],
        ]
      : []),
    [
      'Quante frasi',
      'Una a giro, giocano tutti',
      seg(
        'carF',
        [3, 5, 8, 12].map(x => [x, x]),
        S.car.f,
      ),
    ],
    [
      'Chi sceglie la più bella',
      S.car.g ? 'Un giudice, uno diverso a ogni frase: quella volta non gioca' : 'Votate tutti, mai la vostra',
      seg(
        'carGi',
        [
          [0, 'Votano tutti'],
          [1, 'Un giudice'],
        ],
        S.car.g,
      ),
    ],
    [
      'Carte in mano',
      'Se ne ripesca una per ognuna usata',
      seg(
        'carN',
        [6, 7, 8].map(x => [x, x]),
        S.car.n,
      ),
    ],
    [
      'Carte libere a testa',
      'Ci scrivete voi quello che volete, per tutta la partita',
      seg(
        'carL',
        [0, 1, 2, 3].map(x => [x, x]),
        S.car.l,
      ),
    ],
    [
      'Tempo per scegliere',
      '',
      seg(
        'carT',
        [60, 90, 120].map(x => [x, x + ' s']),
        S.car.t,
      ),
    ],
  ],
  init: R => {
    Object.assign(R, { q: -1, pt: {}, mani: {}, lib: {}, dette: {}, storia: [], cambio: {}, mazzo: mix(carBuone()) });
    if (!carAVoce()) carFrase(R);
    else {
      R.q = 0;
      carVoce(R);
    }
  },
  view: R => {
    if (R.s === 'fine')
      return garaFine(
        R,
        'Altra partita',
        R.storia.length ? btn('carR', ico('scroll-text') + 'Rileggi tutte le frasi', 'sm', 0) : '',
      );
    if (R.s === 'riep') {
      const x = R.storia[R.pag];
      return `${mid(`Frase ${R.pag + 1} di ${R.storia.length}`, 'mu')}<div class="card nera"><p class="big l">${carHtml(x.parti)}</p></div>${carLista(x.L.slice(0, 16))}${row(R.pag ? btn('carR', 'Indietro', '', R.pag - 1) : '', R.pag < R.storia.length - 1 ? btn('carR', 'Avanti', 'pri', R.pag + 1) : btn('carZ', 'Torna alla classifica', 'pri'))}`;
    }
    const testa = mid(`Frase ${R.q + 1} di ${S.car.f}${R.giu ? `. Giudica <b>${N(R.giu)}</b>` : ''}`, 'mu'),
      f = c => `<div class="card nera"><p class="big ${R.parti.join('').length > 70 ? 'l' : ''}">${c}</p></div>`;
    if (R.s === 'voce')
      return `<div class="tavolocarte">${f(carHtml(R.parti))}<div class="seicarte">${R.sei.map(i => `<p>${esc(RISPOSTE[i].t[0].toUpperCase() + RISPOSTE[i].t.slice(1))}</p>`).join('')}</div></div>${mid('Riempite il buco a voce, con una di queste o con quello che volete. Chi vince?')}${pick(here(), 'uno', [])}${btn('carS', ico('shuffle') + 'Un’altra frase', 'sm')}`;
    if (R.s === 3) return `${f(carHtml(R.parti))}${again()}`;
    if (R.s === 'gioca') {
      const L = carGioca(R),
        n = L.filter(p => p.id in R.gio).length;
      return `${testa}${f(carHtml(R.parti))}<div class="vota ${L.length > 10 ? 'folla' : ''}">${L.map(p => `<div class="${p.id in R.gio ? 'si' : ''}">${av(p.id)}${N(p.id)}</div>`).join('')}</div>${n ? '' : mid('Riempite il buco con le carte che avete sul telefono', 'mu')}${time('breve')}${row(n > 1 ? btn('carG', `Leggiamo: ${n} di ${L.length}`, n === L.length ? 'pri' : 'sm') : '', btn('carS', ico('shuffle') + 'Un’altra frase', 'sm'))}`;
    }
    if (R.s === 'leggi') {
      const i = R.let[R.n];
      return `${mid(`${R.n + 1} di ${R.let.length}${R.voce ? `, legge <b>${N(R.voce)}</b>` : ''}`, 'mu')}${f(carHtml(R.parti, R.gio[i], 'cade'))}${btn('carP', R.n < R.let.length - 1 ? 'La prossima' : R.let.length > 1 ? (R.giu ? 'Decide il giudice' : 'Si vota') : 'Avanti', 'pri')}`;
    }
    if (R.s === 'voto')
      return `${mid(R.giu ? `Qual è la più bella? Decide <b>${N(R.giu)}</b>` : 'Qual è la più bella? Votate, mai la vostra', 'mu')}<div class="card nera"><p class="big l">${carHtml(R.parti)}</p></div>${
        R.man
          ? ''
          : carLista(
              R.let.map(i => [i, R.gio[i]]),
              0,
            )
      }${votoView(R)}`;
    const w = R.top[0];
    return `${w ? `<div class="card nera"><p class="big l ${(R.parti.join('') + R.gio[w].join('')).length > 150 ? 'lunga' : ''}">${carHtml(R.parti, R.gio[w])}</p></div><div class="row">${R.top.map(i => tag(i, `<b>${R.ct[i]} ${R.ct[i] === 1 ? 'voto' : 'voti'}</b>`)).join('')}</div>` : mid('Nessun voto')}${
      R.fila.length > 1
        ? carLista(
            R.fila
              .filter(i => i !== w)
              .slice(0, R.parti.length > 2 ? 6 : 8) // tutte si rileggono alla fine
              .map(i => [i, R.gio[i], R.ct?.[i] || 0]),
          )
        : ''
    }${btn('carA', R.q + 1 < S.car.f ? 'Avanti' : 'Chi ha vinto?', 'pri')}`;
  },
  // senza TV: alla fine del giro la frase che ha vinto, poi quelle degli altri
  tavola: (R, id) => {
    const riga = i => R.gio[i].join(' / ');
    if (R.s === 'voto')
      return id === R.giu || !R.giu
        ? []
        : [
            ['m', `Decide \u0002${name(R.giu)}\u0003`],
            ['voci', R.let.map(riga)],
          ];
    if (R.s !== 'ris' || !R.top[0]) return null;
    const voti = i => (R.ct?.[i] ? `${R.ct[i]} ${R.ct[i] === 1 ? 'voto' : 'voti'}` : '');
    return [
      ...Tavola.leggi()
        .filter(r => r[0] === 'carta')
        .slice(0, 1),
      ['righe', R.top.map(i => [Tavola.faccia(i), voti(i)])],
      ...(R.fila.length > R.top.length
        ? [['righe', R.fila.filter(i => !R.top.includes(i)).map(i => [Tavola.faccia(i), riga(i), 0, voti(i)])]]
        : []),
    ];
  },
  svela: R => suspense(R.giu ? 'Il giudice ha scelto quella di' : 'La più votata è di'),
  tel: (R, id) => {
    if (R.s === 'fine' || R.s === 'riep' || R.s === 'ris')
      return { v: 'attesa', t: miaPosizione(R, id), s: R.s === 'ris' ? 'Guarda la TV.' : 'Partita finita.' };
    if (R.s === 'gioca') {
      if (id === R.giu)
        return { v: 'attesa', t: 'Stavolta giudichi tu', s: 'Gli altri scelgono le carte. Poi le leggi e decidi la più bella.' };
      const M = carPesca(R, id);
      return {
        v: 'carte',
        k: `ca${R.id}.${R.q}.${R.i}`,
        f: R.parti,
        o: M.map(i => [i, RISPOSTE[i].t]),
        jolly: R.lib[id],
        cam: !R.cambio[id],
        my: R.usate[id] ?? null,
      };
    }
    if (R.s === 'leggi' && R.voce === id)
      return {
        v: 'parola',
        k: `cl${R.id}.${R.q}.${R.n}`,
        t: 'Leggi ad alta voce, senza ridere',
        w: fraseTesto(R.parti, R.gio[R.let[R.n]]),
        b: [['carP', '', R.n < R.let.length - 1 ? 'La prossima' : 'Fatto', 'pri']],
        my: 1,
      };
    return null;
  },
  voto: (R, id, k, v) => {
    if (R.s !== 'gioca' || k !== `ca${R.id}.${R.q}.${R.i}`) return;
    // tutte le carte nuove, una volta a partita
    if (v === 'cambia') {
      if (R.cambio[id]) return;
      R.cambio[id] = 1;
      R.mani[id] = [];
      delete R.usate[id];
      delete R.gio[id];
      carPesca(R, id);
    } else carMette(R, id, v);
  },
  chiuso: (R, b) => {
    R.ct = {};
    Object.values(b.v).forEach(k => (R.ct[R.let[k]] = (R.ct[R.let[k]] || 0) + 1));
    svela(R, 'carV');
  },
  uscito: (R, via) => {
    if (via(R.voce)) R.voce = null;
    if (R.giu && via(R.giu)) {
      R.giu = null;
      if (R.b) R.b.who = here().map(p => p.id);
    }
  },
  // le carte non adatte spariscono dal mazzo e dalle mani, e se ne pescano altre
  pulisci: R => {
    const ok = i => adatta(RISPOSTE[i]),
      no = new Set(RISPOSTE.filter(x => !adatta(x)).map(x => x.t)),
      brutta = c => c.some(t => no.has(t));
    R.mazzo = R.mazzo.filter(ok);
    for (const id in R.mani) {
      // aveva giocato una carta che adesso non va: sceglie di nuovo
      if (R.s === 'gioca' && R.gio?.[id] && brutta(R.gio[id])) {
        delete R.usate[id];
        delete R.gio[id];
      }
      R.mani[id] = R.mani[id].filter(ok);
      if (P(id)) carPesca(R, id);
    }
    // le frasi già composte che non vanno più non si leggono, e non tornano nel riepilogo
    if (R.s === 'leggi') {
      const ora = R.let[R.n];
      R.let = R.let.filter(i => !brutta(R.gio[i]));
      R.n = Math.max(0, Math.min(R.let.length - 1, R.let.includes(ora) ? R.let.indexOf(ora) : R.n));
      if (!R.let.length) carFine(R);
    }
    R.storia = (R.storia || [])
      .filter(x => adatta(TESTI.carte[x.i]))
      .map(x => ({ ...x, L: x.L.filter(([, c]) => !brutta(c)) }))
      .filter(x => x.L.length);
    if (R.s === 'riep') R.s = 'fine';
  },
  end: R => {
    if (R.s === 'gioca') {
      buzz();
      carLeggi(R);
    }
  },
};
// senza telefoni: la frase e sei carte sulla TV
const carVoce = R => {
  R.i = deal('carte');
  R.parti = tx(R)
    .t.replaceAll('{nome}', name(fair('carteN', presenti())))
    .split('___');
  R.sei = mix(carBuone()).slice(0, 6);
  R.s = 'voce';
};

/* azioni dei pulsanti */
const carImposta = k => v => {
  S.car[k] = +v;
};
Object.assign(ACT, {
  carF: carImposta('f'),
  carV1: carImposta('v'),
  carN: carImposta('n'),
  carL: carImposta('l'),
  carT: carImposta('t'),
  carGi: carImposta('g'),
  carS: () => {
    const R = S.R;
    if (R.s === 'voce') return carVoce(R);
    R.q--;
    carFrase(R);
  },
  carG: () => carLeggi(S.R),
  carP: () => {
    const R = S.R;
    if (R.n < R.let.length - 1) {
      R.n++;
      return;
    }
    if (R.let.length < 2) return carFine(R);
    R.s = 'voto';
    apriVoto(R, {
      t: 'Qual è la più bella?',
      s: R.parti.join('____'),
      li: 1,
      barre: 3,
      who: R.giu ? [R.giu] : here(),
      o: R.let.map((i, k) => [k, carMesse(R.gio[i])]),
      mio: Object.fromEntries(R.let.map((i, k) => [i, k])),
    });
  },
  carV: () => carFine(S.R),
  carA: () => carFrase(S.R),
  carR: v => {
    S.R.s = 'riep';
    S.R.pag = +v;
  },
  carZ: () => (S.R.s = 'fine'),
});
