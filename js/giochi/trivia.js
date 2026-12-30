// Gioco: Trivia. Domande a raffica con quattro risposte. Le domande: js/testi/trivia.js.
// R.L le domande scelte, R.q quale, R.o l'ordine delle risposte, R.v chi ha risposto che cosa, R.pt i punti.
const COLORI4 = ['#d3303a', '#0a6fdc', '#a86a00', '#2a8a45', '#7b3fd1']; // la quinta serve a Riconosci la lingua
const triTemi = () => {
  const ok = categorieOk(TEMI, TESTI.trivia).map(x => x[0]),
    L = (S.tri.k || []).filter(k => ok.includes(k));
  return L.length ? L : ok;
};
// quante domande facili, medie e difficili per ogni difficoltà: si parte piano e si sale
const TRI_MISTO = { 1: [0.65, 0.35, 0], 2: [0.25, 0.5, 0.25], 3: [0, 0.35, 0.65] };
const triPesca = n => {
  const temi = triTemi(),
    tutte = numeri(TESTI.trivia).filter(i => temi.includes(TESTI.trivia[i].k)),
    usate = (S.used.trivia ||= []);
  if (tutte.filter(i => !usate.includes(i)).length < n) S.used.trivia = usate.filter(i => !tutte.includes(i));
  const libere = mix(tutte.filter(i => !S.used.trivia.includes(i))),
    presa = [],
    prendi = (f, k) => {
      for (const i of libere.filter(i => TESTI.trivia[i].f === f && !presa.includes(i)).slice(0, k)) presa.push(i);
    },
    m = TRI_MISTO[S.diff].map(x => Math.round(x * n));
  m.forEach((k, f) => prendi(f + 1, k));
  // se di un livello non ce ne sono abbastanza si completa con quelle più vicine
  for (const f of [S.diff, 2, S.diff === 1 ? 3 : 1, S.diff === 1 ? 1 : 3]) prendi(f, n - presa.length);
  const L = presa.slice(0, n).sort((a, b) => TESTI.trivia[a].f - TESTI.trivia[b].f || Math.random() - 0.5);
  S.used.trivia.push(...L);
  return L;
};
const triDomanda = R => TESTI.trivia[R.L[R.q]],
  triVale = R => triDomanda(R).f * (R.per || 1); // l’ultima può valere doppio: R.per
const triAvanti = R => {
  R.q++;
  if (R.q >= R.L.length) return premia(R);
  R.o = mix([0, 1, 2, 3]); // 0 è la giusta
  R.per = R.q === R.L.length - 1 ? S.tri.d : 1;
  Object.assign(R, { v: {}, fila: [], sel: [], voce: [], s: 'dom' });
  clock(S.tri.t);
  // in prova rispondono anche le persone d'esempio
  const q = R.q;
  if (S.prova)
    here()
      .filter(p => p.f)
      .forEach(p =>
        setTimeout(
          () => {
            if (S.R === R && R.q === q && R.s === 'dom') triRisponde(R, p.id, Math.random() < 0.5 ? R.o.indexOf(0) : rnd(4));
          },
          1500 + Math.random() * (S.tri.t - 3) * 1000,
        ),
      );
};
const triVotano = () => here().filter(p => tel(p.id) || p.f);
const triRisponde = (R, id, k) => {
  if (R.s !== 'dom' || id in R.v || !(k in R.o)) return;
  R.v[id] = k;
  R.fila.push(id);
  beep(420 + (R.fila.length / Math.max(1, triVotano().length)) * 480, 0.08, 'sine', 0.2);
  // hanno risposto tutti: si svela subito. Chi ha il telefono scollegato non si aspetta
  const q = R.q;
  if (triVotano().every(p => p.id in R.v || (!p.f && Tel.perso(p))) && !senzaTel().length)
    traPoco(
      R,
      500,
      () => R.s === 'dom' && R.q === q,
      () => triSvela(R),
    );
  aggiorna();
};
const senzaTel = () => here().filter(p => !p.f && !tel(p.id));
// chi si segna a voce sulla TV: non chi ha già risposto dal telefono a questa domanda.
// R.voce: chi era senza telefono quando si è scoperta la risposta. Resta nell'elenco anche se lo collega adesso
const aVoce = R => here().filter(p => !(p.id in R.v) && (R.voce?.includes(p.id) || (!p.f && !tel(p.id))));
// la stessa cosa sul telefono di chi lo ha appena collegato. si: segnato sulla TV
const detteAVoce = (R, id, si, es = 'Giusta!') =>
  R.voce?.includes(id) && !(id in R.v) && { es: si ? es : 'Hai risposto a voce', vo: si ? 1 : 0 };
const nessunoTel = R => mid(aVoce(R).length ? 'Nessuna risposta giusta dai telefoni' : 'Non l’ha presa nessuno');
// i punti di chi è stato segnato a voce, una volta sola: con «Avanti» e con «Finiamo qui»
const triSegna = R => {
  if (R.s === 'ris') R.sel.filter(i => P(i) && !(i in R.v)).forEach(i => segnaP(R, i, triVale(R)));
  R.sel = [];
};
const triSvela = R => {
  const d = triDomanda(R);
  R.giu = R.o.indexOf(0);
  R.voce = aVoce(R).map(p => p.id);
  R.bravi = R.fila.filter(i => R.v[i] === R.giu);
  R.s = 'ris';
  here().forEach(p => segnaP(R, p.id, 0));
  R.bravi.forEach((i, k) => segnaP(R, i, triVale(R) + (k ? 0 : 1)));
  R.bravi.length ? good() : buzz();
  // chi gioca senza telefono si segna toccando il nome: in quel caso si va avanti a mano
  if (aVoce(R).length) basta(R);
  else clock(d.x ? 8 : 5);
};
G.trivia = {
  n: 'Trivia',
  min: 2,
  sub: 'Domande a raffica',
  cerca: 'quiz cultura generale domande risposte',
  ic: 'brain',
  c: '#8a3ffc',
  tv: 'Quattro risposte, pochi secondi. Sceglietene una.',
  telefoni: 1,
  squadre: 2,
  stessa: { ris: 'dom' },
  how: [
    'Appare una domanda con quattro risposte. Ognuno tocca la sua sul telefono: non si può cambiare.',
    'Chi non ha il telefono dice la lettera a voce, e dopo si segna sulla TV.',
    'Facile vale 1 punto, media 2, difficile 3. La prima risposta giusta arrivata da un telefono vale 1 in più. Chi sbaglia non perde niente.',
    'Le domande partono facili e diventano più difficili. L’ultima vale il doppio, se non cambiate la regola.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
  ],
  opz: () => {
    const t = triTemi(),
      // quante ce ne sono con queste categorie: se non bastano, l'ultima scelta sono tutte quelle che ci sono
      ci = numeri(TESTI.trivia).filter(i => t.includes(TESTI.trivia[i].k)).length,
      quante = [10, 20, 30].filter((n, i, L) => !i || L[i - 1] < ci),
      cultura = TEMI.indexOf('Cultura generale');
    return [
      [
        'Quante domande',
        ci < 30 ? `Con ${t.length === 1 ? 'questa categoria' : 'queste categorie'} ce ne sono ${ci}` : '',
        seg(
          'triN',
          quante.map(n => [n, Math.min(n, ci)]),
          Math.min(S.tri.n, quante.at(-1)),
        ),
      ],
      [
        'Tempo per rispondere',
        '',
        seg(
          'triT',
          [10, 15, 20].map(n => [n, n + ' s']),
          S.tri.t,
        ),
      ],
      [
        'Categorie',
        t.length === 1 ? 'Solo una' : S.tri.k.length ? `${t.length} scelte da voi` : 'Tutte insieme, o toccate quelle che volete',
        seg(
          'triK',
          [
            ['', 'Tutte insieme'],
            [cultura, 'Solo cultura generale'],
          ],
          S.tri.k.length > 1 ? null : (S.tri.k[0] ?? ''),
        ),
        `<div class="row many l">${categorieOk(TEMI, TESTI.trivia)
          .map(
            ([i, x]) =>
              `<button class="chip nudo" data-a="triC" data-v="${i}" aria-pressed="${S.tri.k.includes(i)}">${x}</button>`,
          )
          .join('')}</div>`,
      ],
      [
        'L’ultima domanda',
        S.tri.d === 2 ? 'Vale il doppio: si può ancora ribaltare tutto' : 'Vale come le altre',
        seg(
          'triD',
          [
            [2, 'Vale doppio'],
            [1, 'Come le altre'],
          ],
          S.tri.d,
        ),
      ],
    ];
  },
  init: R => {
    Object.assign(R, { L: triPesca(S.tri.n), q: -1, pt: {}, v: {}, s: 'via' });
    clock(3);
  },
  view: R => {
    if (R.s === 'via') return `${big('Pronti?')}${count()}`;
    if (R.s === 'fine') return garaFine(R);
    if (R.s === 'gradu')
      return `${R.q + 2 === R.L.length && S.tri.d === 2 ? big('L’ultima vale doppio', 'l') : mid(`${R.q + 1} domande su ${R.L.length}`, 'mu')}${graduatoria(R, 16)}${row(btn('triA', 'Avanti', 'pri'))}`;
    const d = triDomanda(R),
      ris = R.s === 'ris',
      n = R.fila.length,
      tot = triVotano().length;
    return `<p class="mid mu">${R.q + 1} di ${R.L.length}, ${TEMI[d.k]}, ${['facile', 'media', 'difficile'][d.f - 1]}${R.per === 2 ? ', <b>vale doppio</b>' : ''}</p>${big(d.t, 'l domanda')}
      <div class="quattro ${ris ? 'ris' : ''}">${R.o.map((x, k) => `<div class="${ris && !x ? 'giusta' : ''}" style="--h:${COLORI4[k]}"><b>${'ABCD'[k]}</b><span>${[d.c, ...d.e][x]}</span>${ris && tot ? `<i>${Object.values(R.v).filter(v => v === k).length || ''}</i>` : ''}</div>`).join('')}</div>${
        ris
          ? `${d.x ? mid(d.x, 'mu') : ''}${R.bravi.length ? `<div class="row many">${R.bravi.map((i, k) => tag(i, k ? '' : `<b>${ico('zap')}</b>`)).join('')}</div>` : tot ? nessunoTel(R) : ''}${
              aVoce(R).length ? `${mid('Chi l’ha detta giusta a voce?', 'mu')}${pick(aVoce(R))}` : ''
            }${row(btn('triA', 'Avanti', 'pri'), altro(btn('triX', 'Finiamo qui', 'sm')))}`
          : `${time('breve')}${row(tot ? `<span class="mid mu">${n ? `${n} ${n === 1 ? 'ha' : 'hanno'} risposto su ${tot}` : 'Rispondete dal telefono'}</span>` : '', btn('triS', 'Mostra la risposta', 'sm'))}`
      }`;
  },
  tel: (R, id) => {
    if (!['dom', 'ris'].includes(R.s))
      return R.s === 'fine' || R.s === 'gradu'
        ? {
            v: 'attesa',
            t: miaPosizione(R, id),
            s: R.s === 'fine' ? 'Partita finita.' : 'Tra poco si riparte.',
          }
        : { v: 'attesa', t: 'Pronti?', s: 'La domanda arriva anche qui.' };
    const d = triDomanda(R),
      ris = R.s === 'ris',
      k = R.bravi?.indexOf(id);
    return {
      v: 'quiz',
      k: `tr${R.id}.${R.q}`,
      t: d.t,
      o: R.o.map(x => [d.c, ...d.e][x]),
      my: R.v[id] ?? null,
      lib: 1,
      ...(ris
        ? {
            giu: R.giu,
            es: !(id in R.v)
              ? 'Non hai risposto'
              : k < 0
                ? 'Sbagliata'
                : k
                  ? `Giusta! +${triVale(R)}, sei a ${R.pt[id]}`
                  : `Giusta e più veloce! +${triVale(R) + 1}, sei a ${R.pt[id]}`,
            ...detteAVoce(R, id, R.sel.includes(id)),
          }
        : {}),
    };
  },
  // senza TV: a che punto si è, quanti hanno risposto, chi l'ha presa e perché è quella
  tavola: R => {
    if (!['dom', 'ris'].includes(R.s)) return [];
    const d = triDomanda(R),
      n = R.fila.length,
      tot = triVotano().length;
    return [
      ['su', `${R.q + 1} di ${R.L.length}, ${TEMI[d.k]}, vale ${triVale(R)}`],
      ...(R.s === 'dom'
        ? n
          ? [['p', `${n === 1 ? 'Ha' : 'Hanno'} risposto ${n} su ${tot}`]]
          : []
        : [
            ...(d.x ? [['p', d.x]] : []),
            R.bravi.length ? ['chi', 'Risposta giusta', volti(R.bravi)] : ['p', 'Non l’ha presa nessuno.'],
          ]),
    ];
  },
  voto: (R, id, k, v) => {
    if (k === `tr${R.id}.${R.q}`) triRisponde(R, id, v);
  },
  // quello che deve ancora uscire e non va bene per una serata Soft
  pulisci: R => (R.L = R.L.filter((i, q) => q <= R.q || adatta(TESTI.trivia[i]))),
  uscito: () => {},
  end: R => {
    if (R.s === 'dom') triSvela(R);
    else ACT.triA();
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  triN: v => {
    S.tri.n = +v;
  },
  triT: v => {
    S.tri.t = +v;
  },
  triC: v => {
    toggle(S.tri.k, +v);
  },
  triD: v => {
    S.tri.d = +v;
  },
  triK: v => (S.tri.k = v === '' ? [] : [+v]),
  triS: () => triSvela(S.R),
  triX: () => {
    triSegna(S.R);
    premia(S.R);
  },
  triA: () => {
    const R = S.R;
    if (R.s === 'fine') return;
    triSegna(R);
    // ogni cinque domande un'occhiata alla classifica, e prima dell’ultima quando vale doppio
    const fatte = R.q + 1;
    if (R.s === 'ris' && fatte < R.L.length && (fatte % 5 === 0 || (fatte === R.L.length - 1 && S.tri.d === 2))) {
      R.s = 'gradu';
      return clock(7);
    }
    triAvanti(R);
  },
});
