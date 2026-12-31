// Gioco: Trivia. Domande a raffica con quattro risposte. Le domande: js/testi/trivia.js.
// R.L le domande scelte, R.q quale, R.o l'ordine delle risposte, R.v chi ha risposto che cosa, R.pt i punti.
const COLORI4 = ['#ff6a58', '#4db8ff', '#ffc51f', '#3fc46a', '#b48aff']; // la quinta serve a Riconosci la lingua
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
  R.bz = R.resta = null;
  R.per = R.q === R.L.length - 1 ? S.tri.d : 1;
  Object.assign(R, { v: {}, fila: [], sel: [], voce: [], s: 'dom' });
  clock(S.tri.t);
  if (R.m === 'buzzer') return Buzzer.apri(R);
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
// COL BUZZER (S.tri.m): la domanda la vedono tutti, risponde chi preme per primo. Se sbaglia, quella risposta non si può più dare
// e tocca al secondo. R.m il modo di questa partita, R.resta quanto tempo mancava quando si è premuto.
const TRI_RISPONDI = 8; // secondi per scegliere la risposta dopo aver premuto
const triBuzzer = () => S.tri.m === 'buzzer' && anyTel();
const triSbagliate = R => Object.values(R.v);
// chi ha premuto dice la sua. k null: non ha risposto in tempo
const triDice = (R, id, k) => {
  const x = Buzzer.ora(R);
  if (R.s !== 'dom' || !x || x.id !== id || (k != null && (!(k in R.o) || triSbagliate(R).includes(k)))) return;
  R.v[id] = k ?? -1;
  R.fila.push(id);
  if (k != null && !R.o[k]) return triSvela(R);
  buzz();
  basta(R);
  // tocca al secondo; se non c'è, riparte il tempo che restava, ma almeno 5 secondi. Rimasta una risposta sola non c'è più gara
  const altri = Buzzer.sbaglia(R);
  if (Buzzer.finiti(R) || new Set(triSbagliate(R).filter(v => v >= 0)).size > 2) return triSvela(R);
  if (!altri) {
    clock(S.tri.t);
    R.end = Date.now() + Math.max(5000, R.resta || 0);
    R.resta = null;
  }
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
const aVoce = R =>
  (R.m === 'buzzer' ? [] : here()).filter(p => !(p.id in R.v) && (R.voce?.includes(p.id) || (!p.f && !tel(p.id))));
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
  // col buzzer uno solo prende i punti e, se volete, chi ha sbagliato li perde
  if (R.m === 'buzzer') {
    Buzzer.chiudi(R);
    R.bravi.forEach(i => segnaP(R, i, triVale(R)));
    if (R.e) R.fila.filter(i => !R.bravi.includes(i)).forEach(i => segnaP(R, i, -triVale(R)));
  } else R.bravi.forEach((i, k) => segnaP(R, i, triVale(R) + (k ? 0 : 1)));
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
    'Oppure con il buzzer: risponde solo chi preme per primo, e se sbaglia tocca al secondo. Si sceglie prima.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
  ],
  buz: {
    vale: R => R.s === 'dom',
    primo: R => {
      R.resta ??= R.rest ?? (R.end ? Math.max(0, R.end - Date.now()) : 0);
      clock(TRI_RISPONDI);
      // in prova la persona d'esempio risponde da sola
      const x = Buzzer.ora(R);
      if (P(x.id)?.f)
        setTimeout(() => {
          const L = [0, 1, 2, 3].filter(k => !triSbagliate(R).includes(k));
          if (S.R !== R || Buzzer.ora(R) !== x) return;
          triDice(R, x.id, L[rnd(L.length)]);
          aggiorna();
        }, 1800);
    },
  },
  opz: () => {
    const t = triTemi(),
      // quante ce ne sono con queste categorie: se non bastano, l'ultima scelta sono tutte quelle che ci sono
      ci = numeri(TESTI.trivia).filter(i => t.includes(TESTI.trivia[i].k)).length,
      quante = [10, 20, 30].filter((n, i, L) => !i || L[i - 1] < ci),
      cultura = TEMI.indexOf('Cultura generale');
    return [
      ...(anyTel()
        ? [
            [
              'Chi risponde alla domanda',
              S.tri.m === 'buzzer'
                ? 'Chi preme per primo. Se sbaglia tocca al secondo'
                : 'Tutti insieme, ognuno dal suo telefono',
              seg(
                'triM',
                [
                  ['tutti', 'Tutti insieme'],
                  ['buzzer', 'Buzzer'],
                ],
                S.tri.m,
              ),
            ],
          ]
        : []),
      ...(triBuzzer()
        ? [
            [
              'Chi sbaglia',
              S.tri.e ? 'Perde i punti di quella domanda: premete solo se la sapete' : 'Si può tentare senza paura',
              seg(
                'triE',
                [
                  [1, 'Perde i punti'],
                  [0, 'Non perde niente'],
                ],
                S.tri.e,
              ),
            ],
          ]
        : []),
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
    Object.assign(R, { L: triPesca(S.tri.n), q: -1, pt: {}, v: {}, s: 'via', m: triBuzzer() ? 'buzzer' : 'tutti', e: S.tri.e });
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
      tot = triVotano().length,
      buz = R.m === 'buzzer',
      ora = buz && Buzzer.ora(R),
      no = buz && !ris ? triSbagliate(R) : [],
      // chi ha premuto e non ha il telefono dice la lettera: si tocca qui
      qui = ora && Buzzer.aVoce(ora.id);
    return `<p class="mid mu">${R.q + 1} di ${R.L.length}, ${TEMI[d.k]}, ${['facile', 'media', 'difficile'][d.f - 1]}${R.per === 2 ? ', <b>vale doppio</b>' : ''}</p>${big(d.t, 'l domanda')}
      <div class="quattro ${ris ? 'ris' : ''}">${R.o.map((x, k) => `<${qui && !no.includes(k) ? `button data-a="triB" data-v="${k}"` : 'div'} class="${ris && !x ? 'giusta' : no.includes(k) ? 'esclusa' : ''}" style="--h:${COLORI4[k]}"><b>${'ABCD'[k]}</b><span>${[d.c, ...d.e][x]}</span>${ris && tot && !buz ? `<i>${Object.values(R.v).filter(v => v === k).length || ''}</i>` : ''}</${qui && !no.includes(k) ? 'button' : 'div'}>`).join('')}</div>${
        ris
          ? `${d.x ? mid(d.x, 'mu') : ''}${R.bravi.length ? `<div class="row many">${R.bravi.map((i, k) => tag(i, buz ? `<b>+${triVale(R)}</b>` : k ? '' : `<b>${ico('zap')}</b>`)).join('')}</div>` : tot ? nessunoTel(R) : ''}${
              buz && R.e && R.fila.length > R.bravi.length
                ? `<div class="bzchi"><span class="mu">Sbagliata, −${triVale(R)}</span>${R.fila
                    .filter(i => !R.bravi.includes(i) && P(i))
                    .map(i => tag(i))
                    .join('')}</div>`
                : ''
            }${
              aVoce(R).length ? `${mid('Chi l’ha detta giusta a voce?', 'mu')}${pick(aVoce(R))}` : ''
            }${row(btn('triA', 'Avanti', 'pri'), altro(btn('triX', 'Finiamo qui', 'sm')))}`
          : buz
            ? `${time('breve')}${ora ? '' : mid(n ? 'Qualcun altro la sa? Premete!' : 'Chi la sa preme!')}${Buzzer.striscia(R, qui ? 'Di’ la lettera!' : 'Scegli dal telefono!')}${ora ? '' : Buzzer.nomi(R)}${row(btn('triS', 'Mostra la risposta', 'sm'))}`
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
    if (R.m === 'buzzer') return triBuzTel(R, id, d, ris);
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
    if (R.m === 'buzzer')
      return [
        ['su', `${R.q + 1} di ${R.L.length}, ${TEMI[d.k]}, vale ${triVale(R)}`],
        ...(R.s === 'dom'
          ? [
              ...Buzzer.tavola(R),
              [
                'tab',
                R.o.map((x, k) => ['', `${'ABCD'[k]}. ${[d.c, ...d.e][x]}`, '', triSbagliate(R).includes(k) ? 'persa' : '']),
              ],
            ]
          : [
              ...(d.x ? [['p', d.x]] : []),
              R.bravi.length ? ['chi', 'Risposta giusta', volti(R.bravi)] : ['p', 'Non l’ha presa nessuno.'],
            ]),
      ];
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
    if (R.m === 'buzzer') {
      const x = Buzzer.ora(R);
      if (x && k === `tz${R.id}.${R.q}.${R.fila.length}`) triDice(R, id, v);
    } else if (k === `tr${R.id}.${R.q}`) triRisponde(R, id, v);
  },
  // quello che deve ancora uscire e non va bene per una serata Soft
  pulisci: R => (R.L = R.L.filter((i, q) => q <= R.q || adatta(TESTI.trivia[i]))),
  uscito: (R, via) => {
    if (R.m !== 'buzzer' || R.s !== 'dom') return;
    const x = Buzzer.ora(R);
    if (x && via(x.id)) triDice(R, x.id, null);
  },
  end: R => {
    // il tempo è finito proprio mentre si sentiva chi ha premuto: vale, risponde
    if (R.s === 'dom' && R.bz?.st === 'racc') Buzzer.chiama(R);
    else if (R.s === 'dom' && Buzzer.ora(R)) triDice(R, Buzzer.ora(R).id, null);
    else if (R.s === 'dom') triSvela(R);
    else ACT.triA();
  },
};

// col buzzer: la domanda e il pulsante; quando tocca a lui, le risposte
const triBuzTel = (R, id, d, ris) => {
  const o = R.o.map(x => [d.c, ...d.e][x]),
    vale = triVale(R),
    x = Buzzer.ora(R);
  if (ris) {
    const suo = id in R.v,
      si = R.bravi.includes(id);
    return {
      v: 'quiz',
      k: `tr${R.id}.${R.q}`,
      t: d.t,
      o,
      my: suo && R.v[id] >= 0 ? R.v[id] : null,
      lib: 1,
      giu: R.giu,
      vo: si ? 1 : suo ? undefined : 0,
      es: si
        ? `Giusta! +${vale}, sei a ${R.pt[id]}`
        : suo
          ? `${R.v[id] < 0 ? 'Tempo scaduto' : 'Sbagliata'}${R.e ? `, −${vale}: sei a ${R.pt[id]}` : ''}`
          : R.bravi.length
            ? `L’ha presa ${name(R.bravi[0])}`
            : 'Non l’ha presa nessuno',
    };
  }
  if (x?.id === id)
    return {
      v: 'quiz',
      k: `tz${R.id}.${R.q}.${R.fila.length}`,
      t: d.t,
      o,
      my: null,
      no: triSbagliate(R).filter(v => v >= 0),
      sp: `Tocca a te: ${TRI_RISPONDI} secondi per scegliere.${R.e ? ` Se sbagli perdi ${punti(vale)}.` : ''}`,
    };
  return Buzzer.tel(R, id, { w: d.t });
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  triM: v => {
    S.tri.m = v;
  },
  triE: v => {
    S.tri.e = +v;
  },
  triB: k => {
    const x = Buzzer.ora(S.R);
    if (x) triDice(S.R, x.id, +k);
  },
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
  triS: () => S.R.s === 'dom' && triSvela(S.R),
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
