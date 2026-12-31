// Gioco: Freccette. Come è fatto un gioco: vedi js/tv/partita.js. Misure, valore di ogni punto e disegni: js/comune/bersaglio.js;
// il tiro (direzione e potenza): js/comune/tiro.js; la pedana della TV: js/giochi/frecce-pedana.js; il telefono: js/telefono/frecce.js.
// R.m che partita: 'punti' (tot giri, vince chi ne fa di più), '301', '501', 'cricket'.
// R.sq i lati, persone o squadre; R.t di chi è il turno, R.ps[0] chi tira; R.gi { squadra: quanti turni ha già tirato }.
// R.pt i punti: quanti ne mancano in 301 e 501, quanti fatti negli altri. R.prima quanti erano a inizio turno: chi sballa ci torna.
// R.fx la direzione già scelta dalla TV.
// R.fr le freccette del turno { x, y, n, m, p, z: quanto ha contato }. R.cr { lato: segni su 20 19 18 17 16 15 centro }. R.den chi è già entrato col doppio.
// R.leg le partite vinte, R.serve quante ne servono; R.st { lato: freccette, punti, turno migliore } di tutta la sfida.
// R.s: 'tira', 'vola' (la freccetta è in aria, i conti si fanno quando arriva), 'turno' (finito il turno), 'leg' (vinta una partita), 'fine'.
const FRE_CR = [20, 19, 18, 17, 16, 15, 25],
  // i numeri scelti a mano arrivano come numeri: la partita («301») resta sempre una scritta
  freV = k => (k === 'm' ? String(sceltaT('frecce', k)) : sceltaT('frecce', k)),
  freZero = m => m === '301' || m === '501',
  // in meno di quattro le squadre non si possono fare
  freSq = () => +freV('sq') === 1 && veri().filter(p => !p.off).length > 3,
  freTempi = () => (calm ? { volo: 60, dopo: 900 } : { volo: 430, dopo: 1250 });
const somma = L => L.reduce((a, b) => a + b, 0);
const freChi = (R, l) => (T(l) ? team(l).map(p => p.id) : P(l) && !P(l).off ? [l] : []),
  freVivi = R => R.sq.filter(l => freChi(R, l).length),
  freLato = R => R.sq[R.t];
// chi tira per quel lato: nelle squadre uno alla volta, a giro
const freTocca = (R, l) => {
  const L = freChi(R, l);
  if (!T(l)) return L[0];
  const o = (R.ord[l] ||= mix(L));
  for (const i of L) if (!o.includes(i)) o.push(i); // arrivato dopo
  const qui = o.filter(i => L.includes(i));
  return qui[(R.gi[l] || 0) % qui.length];
};
const freTurno = (R, t) => {
  basta(R);
  R.t = t;
  const l = freLato(R);
  Object.assign(R, { s: 'tira', fr: [], fx: null, sb: 0, prima: R.pt[l], ps: [freTocca(R, l)], mosse: R.mosse + 1 });
};
const freLeg = (R, da) => {
  const via = freZero(R.m) ? +R.m : 0;
  R.pt = Object.fromEntries(R.sq.map(l => [l, via]));
  R.cr = Object.fromEntries(R.sq.map(l => [l, Array(7).fill(0)]));
  R.den = R.ent ? [] : [...R.sq];
  R.da = da;
  R.giro = 1;
  R.fatti = [];
  R.spa = null;
  freTurno(R, da);
};
/* i conti di una freccetta. Cambia R.pt, R.cr e R.den; dà { z: quanto ha contato, fine: il turno è finito, sb: sballato, vinto } */
const freConta = (R, l, d) => {
  R.prima = R.pt[l] + (freZero(R.m) ? 1 : -1) * somma(R.fr.slice(0, -1).map(x => x.z));
  if (R.m === 'cricket') {
    const i = FRE_CR.indexOf(d.n);
    if (i < 0) return { z: 0 };
    const C = R.cr[l],
      usa = Math.min(3 - C[i], d.m),
      resto = d.m - usa,
      aperto = R.sq.some(x => x !== l && R.cr[x][i] < 3),
      z = aperto ? resto * d.n : 0;
    C[i] += usa;
    R.pt[l] += z;
    const vinto = C.every(x => x === 3) && R.sq.every(x => R.pt[x] <= R.pt[l]);
    return { z, seg: usa, vinto, fine: vinto };
  }
  if (R.m === 'punti') {
    R.pt[l] += d.p;
    return { z: d.p };
  }
  if (!R.den.includes(l)) {
    if (d.m !== 2) return { z: 0, no: 1 };
    R.den.push(l);
  }
  const resta = R.pt[l] - d.p;
  if (resta < 0 || (R.dop && (resta === 1 || (resta === 0 && d.m !== 2)))) {
    R.pt[l] = R.prima;
    return { z: 0, sb: 1, fine: 1 };
  }
  R.pt[l] = resta;
  return { z: d.p, vinto: !resta, fine: !resta };
};
const freTira = (R, x, y) => {
  if (R.g !== 'frecce' || R.s !== 'tira' || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const [a, b] = Bersaglio.posa(x, y);
  R.fr.push({ x: a, y: b, ...Bersaglio.vale(a, b) });
  R.s = 'vola';
  R.mosse++;
  freArriva(R);
};
// la freccetta è in volo: quando si è piantata, e si è avuto il tempo di vederla, si fanno i conti
let frePronta = ''; // la mossa per cui l'attesa è già partita
const freArriva = R => {
  const n = R.mosse,
    { volo, dopo } = freTempi();
  R.quando = Date.now();
  frePronta = `${R.id}.${n}`;
  traPoco(
    R,
    volo + dopo,
    () => R.s === 'vola' && R.mosse === n,
    () => frePiantata(R),
  );
};
const frePiantata = R => {
  const l = freLato(R),
    d = R.fr.at(-1),
    e = freConta(R, l, d),
    st = (R.st[l] ||= { d: 0, p: 0, top: 0 });
  Object.assign(d, { z: e.z, ...(e.no ? { no: 1 } : {}) });
  R.mosse++;
  st.d++;
  if (e.sb) {
    // i punti del turno non valgono: neanche per la media
    st.p -= somma(R.fr.slice(0, -1).map(x => x.z));
    R.sb = 1;
    buzz();
  } else st.p += e.z;
  if (!e.fine && R.fr.length < 3) {
    R.s = 'tira';
    R.fx = null; // dalla TV si riparte dalla direzione
    return;
  }
  const tot = somma(R.fr.map(x => x.z));
  if (!e.sb) st.top = Math.max(st.top, tot);
  R.gi[l] = (R.gi[l] || 0) + 1;
  if (e.vinto) return freVinta(R, l);
  R.s = 'turno';
  if (!e.sb && tot >= 100) good();
  freAvanti(R);
};
// si leggono i punti del turno, poi tocca al prossimo
const freAvanti = R => {
  const n = R.mosse;
  R.quando = Date.now();
  frePronta = `${R.id}.${n}`;
  traPoco(
    R,
    R.sb ? 3000 : 2300,
    () => R.s === 'turno' && R.mosse === n,
    () => freProssimo(R),
  );
};
const freTesta = (R, L) => {
  const v =
      R.m === '301' || R.m === '501' ? x => -R.pt[x] : R.m === 'cricket' ? x => R.pt[x] * 100 + somma(R.cr[x]) : x => R.pt[x],
    m = Math.max(...L.map(v));
  return L.filter(x => v(x) === m);
};
const freProssimo = R => {
  const l = freLato(R),
    V = freVivi(R); // chi se n’è andato non può vincere
  if (!V.length) return;
  R.fatti.push(l);
  // il prossimo del giro tra quelli che possono tirare
  const puo = i => V.includes(R.sq[i]) && (!R.spa || R.spa.includes(R.sq[i])),
    n = R.sq.length;
  let t = R.t,
    giro = 0;
  for (let k = 0; k < n; k++) {
    t = (t + 1) % n;
    if (t === R.da) giro = 1;
    if (puo(t)) break;
  }
  if (giro) {
    R.giro++;
    if (R.m === 'punti' && (R.spa || R.giro > R.giri)) {
      const L = freTesta(R, R.spa ? V.filter(x => R.spa.includes(x)) : V);
      if (L.length < 2) return freFine(R, L);
      // pari in testa: un turno in più, solo per loro
      R.spa = L;
      t = R.da;
      while (!L.includes(R.sq[t])) t = (t + 1) % n;
    }
  }
  freTurno(R, t);
};
const freVinta = (R, l) => {
  R.leg[l] = (R.leg[l] || 0) + 1;
  R.top = l;
  if (R.leg[l] >= R.serve) return freFine(R, [l]);
  R.s = 'leg';
  vittoria();
};
const freFine = (R, L) => {
  basta(R);
  R.vince = L;
  R.s = 'fine';
  R.mosse++;
  if (R.sq.length > 1) give(L, 3);
  vittoria();
};
// chi beve: l'ultimo, o tutta la sua squadra
const freUltimi = R => {
  if (R.sq.length < 2) return [];
  const L = R.sq.filter(l => !R.vince.includes(l) && freChi(R, l).length),
    v = x => (freZero(R.m) ? -R.pt[x] : R.pt[x] * 100 + somma(R.cr[x])),
    m = Math.min(...L.map(v));
  return L.filter(x => v(x) === m).flatMap(l => freChi(R, l));
};
const freChiude = R => {
  if (!freZero(R.m) || R.s !== 'tira' || !R.den.includes(freLato(R))) return null;
  return Bersaglio.chiudi(R.pt[freLato(R)], 3 - R.fr.length, R.dop);
};
const freMedia = st => (st?.d ? ((st.p / st.d) * 3).toFixed(1).replace('.', ',') : '0');

/* pezzi della schermata */
// chi è avanti per primo. In tanti sulla TV si leggono i primi e chi sta tirando, non tutti
const freForza = R => l => (R.leg[l] || 0) * 1e7 + (freZero(R.m) ? -R.pt[l] : R.pt[l] * 100 + somma(R.cr[l])),
  freVisti = (R, quanti) => {
    const L = R.sq.filter(l => P(l) || T(l)),
      f = freForza(R),
      ora = freLato(R);
    if (L.length <= quanti) return L;
    const S0 = [...L].sort((a, b) => f(b) - f(a)).slice(0, quanti);
    if (!S0.includes(ora)) S0[quanti - 1] = ora;
    return S0;
  };
// chi tira dopo, quando nell'elenco non ci sono tutti
const freDopo = R => {
  const V = freVivi(R).filter(l => !R.spa || R.spa.includes(l)),
    i = V.indexOf(freLato(R));
  return V.length < 2
    ? ''
    : `<p class="frepoi"><span>Poi</span> ${NN([1, 2, 3].slice(0, V.length - 1).map(k => V[(i + k) % V.length]))}</p>`;
};
const freFacce = l => (P(l) ? av(l) : `<i class="frepallino" style="--h:${col(l)}"></i>`);
// i segni del Cricket: una barra, una croce, la croce chiusa nel cerchio
const freSegno = n =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${n > 0 ? '<path d="M7 17 17 7"/>' : ''}${n > 1 ? '<path d="M7 7l10 10"/>' : ''}${n > 2 ? '<circle cx="12" cy="12" r="9.5"/>' : ''}</svg>`;
const freLavagna = R => {
  const chiusi = FRE_CR.map((_, i) => R.sq.every(l => R.cr[l][i] > 2));
  const L = freVisti(R, 8);
  return `<div class="frelegno frelav ${L.length > 5 ? 'fitta' : ''}" role="table"><div role="row"><span></span>${FRE_CR.map((n, i) => `<b class="${chiusi[i] ? 'chiuso' : ''}" role="columnheader">${n === 25 ? 'Bull' : n}</b>`).join('')}<b class="frep">Punti</b></div>${L.map(
    l =>
      `<div role="row" class="${l === freLato(R) ? 'ora' : ''} ${freChi(R, l).length ? '' : 'via'}"><span role="rowheader">${freFacce(l)}<b>${N(l)}</b>${R.serve > 1 ? `<small>${R.leg[l] || 0}</small>` : ''}</span>${R.cr[
        l
      ]
        .map(
          (n, i) =>
            `<i class="${chiusi[i] ? 'chiuso' : n > 2 ? 'pieno' : ''}" role="cell" aria-label="${FRE_CR[i]}: ${n} su 3">${freSegno(n)}</i>`,
        )
        .join('')}<b class="frep" role="cell">${R.pt[l]}</b></div>`,
  ).join('')}</div>${L.length < R.sq.length ? freDopo(R) : ''}`;
};
const freElenco = R => {
  const L = freVisti(R, 10);
  if (L.length < 2) return '';
  return `<div class="frelegno frelista ${L.length > 5 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map(
    l =>
      `<div class="${l === freLato(R) ? 'ora' : ''} ${freChi(R, l).length && !(R.spa && !R.spa.includes(l)) ? '' : 'via'}">${freFacce(l)}<b class="g">${N(l)}</b>${
        R.serve > 1
          ? `<span class="freleg" aria-label="${R.leg[l] || 0} vinte">${'<i class="su"></i>'.repeat(R.leg[l] || 0)}${'<i></i>'.repeat(R.serve - (R.leg[l] || 0))}</span>`
          : ''
      }<b class="cifre">${R.pt[l]}</b></div>`,
  ).join('')}</div>${L.length < R.sq.length ? freDopo(R) : ''}`;
};
const freSlot = R =>
  `<div class="freslot">${[0, 1, 2]
    .map(k => {
      const d = R.fr[k],
        vola = R.s === 'vola' && k === R.fr.length - 1;
      return `<div class="${d && !vola ? (d.no || (!d.z && !d.seg) ? 'zero' : 'su') : k === R.fr.length - (R.s === 'vola' ? 1 : 0) ? 'ora' : ''}">${d && !vola ? `<b>${Bersaglio.corto(d)}</b>` : '<i></i>'}</div>`;
    })
    .join('')}</div>`;
const freSotto = R => {
  const tot = somma(R.fr.map(d => d.z || 0)),
    c = freChiude(R);
  if (R.sb) return `<p class="fredice sb">Sballato! Resta ${R.prima}</p>`;
  if (R.s === 'turno')
    return `<p class="fredice">${R.m === 'cricket' ? (tot ? `+${tot}` : R.fr.some(d => d.seg) ? 'Segnati' : 'Niente') : tot === 180 ? 'Centottanta!' : `In questo turno ${tot}`}</p>`;
  if (c) return `<p class="frechiudi"><span>Per chiudere</span>${c.map(d => `<b>${Bersaglio.corto(d)}</b>`).join('')}</p>`;
  if (freZero(R.m) && !R.den.includes(freLato(R))) return '<p class="fredice">Prima serve un doppio</p>';
  if (R.spa) return '<p class="fredice">Spareggio</p>';
  return `<p class="fredice">${
    R.m === 'punti'
      ? R.sq.length > 1
        ? `Giro ${R.giro} di ${R.giri}`
        : `Turno ${R.giro} di ${R.giri}`
      : R.m === 'cricket'
        ? ''
        : tot
          ? `In questo turno ${tot}`
          : ''
  }</p>`;
};
const freTasto = R =>
  R.s === 'tira'
    ? `<div class="row">${btn('freF', R.fx == null ? 'Ferma' : 'Lancia', 'pri')}${altro(
        btn('freS', 'Salta il turno', 'sm'),
        R.sq.length > 1 ? btn('freC', 'Chiudi: vince chi è avanti', 'sm') : btn('freC', 'Chiudi la partita', 'sm'),
      )}</div>`
    : '<div class="row"></div>';
const freFineV = R => {
  const L = [...R.sq].filter(l => P(l) || T(l)),
    su = l => (R.vince.includes(l) ? 1e6 : 0) + (freZero(R.m) ? -R.pt[l] : R.pt[l]);
  L.sort((a, b) => su(b) - su(a));
  const uno = L.length < 2,
    st = R.st[L[0]],
    zero = freZero(R.m),
    faccia = l => `<b role="rowheader">${freFacce(l)}<span>${N(l)}</span></b><b role="cell">${R.pt[l]}</b>`,
    // in tanti restano nome e punti, su due o tre colonne da leggere dall'alto in basso
    c = L.length > 18 ? 3 : 2,
    tabella =
      L.length > 7
        ? `<div class="frefine tanti" style="--c:${c};--r:${Math.ceil(L.length / c)}">${L.map(l => `<div class="${R.vince.includes(l) ? 'primo' : ''}">${faccia(l)}</div>`).join('')}</div>${mid(zero ? 'Il numero sono i punti che mancavano' : 'Il numero sono i punti fatti', 'mu')}`
        : `<div class="frefine" role="table"><div role="row"><span></span><span role="columnheader">${zero ? 'Mancavano' : 'Punti'}</span><span role="columnheader">Media</span><span role="columnheader">Miglior turno</span></div>${L.map(
            l =>
              `<div role="row" class="${R.vince.includes(l) ? 'primo' : ''}">${faccia(l)}<i role="cell">${freMedia(R.st[l])}</i><i role="cell">${R.st[l]?.top || 0}</i></div>`,
          ).join('')}</div>${mid('La media è quanti punti a turno, cioè ogni tre freccette', 'mu')}`;
  return `${
    uno
      ? R.vince.length && freZero(R.m)
        ? big(`Chiuso in ${st?.d || 0} freccette`)
        : big(
            R.m === 'cricket'
              ? R.vince.length
                ? `Tutto chiuso in ${st?.d || 0} freccette`
                : 'Partita chiusa'
              : R.m === 'punti'
                ? punti(R.pt[L[0]])
                : 'Partita chiusa',
          )
      : L.length < 5 && R.vince.length < 3
        ? vincitori(R.vince)
        : big(`${R.vince.length > 1 ? 'Vincono' : 'Vince'} ${NN(R.vince)}`)
  }${tabella}${sorsoView(R, freUltimi(R))}${again(uno ? 'Un’altra partita' : 'Altra partita')}`;
};

G.frecce = {
  n: 'Freccette',
  min: 1,
  sub: 'Si lanciano dal telefono',
  cerca: 'freccette darts dardi bersaglio 301 501 cricket pub tiro mira centro bull',
  ic: 'target',
  c: '#0b7a45',
  tv: 'Tre freccette a turno: prima la direzione, poi la potenza.',
  telefoni: 1,
  get teams() {
    return freSq() ? 1 : 0;
  },
  get senzaPunti() {
    return veri().filter(p => !p.off).length < 2;
  },
  base: {
    m: () => (here().length > 4 ? 'punti' : '301'),
    sq: () => (here().length > 8 ? 1 : 0),
    dop: 1,
    ent: 0,
    al: 1,
    giri: 3,
    liv: 'normale',
  },
  get how() {
    const m = freV('m');
    return [
      `Tre freccette a turno${anyTel() ? ', dal telefono' : ''}. La freccetta va da sola a destra e a sinistra: un tocco la ferma. Poi si riempie la barra della potenza: un altro tocco lancia, e più è piena più arriva in alto.`,
      'L’anello stretto fuori vale doppio, quello in mezzo triplo. Il centro rosso vale 50, il verde intorno 25.',
      {
        punti: `Dopo ${freV('giri')} turni a testa vince chi ha più punti.`,
        cricket:
          'Contano solo i numeri dal 15 al 20 e il centro. Tre segni e il numero è vostro: fa punti finché non lo chiudono anche gli altri.',
      }[m] ||
        `Si parte da ${m} e si scende. Vince chi arriva a zero esatto${+freV('dop') ? ', con l’ultima freccetta in un doppio o nel centro rosso' : ''}. Se vai oltre, il turno non conta.`,
      '3 punti in classifica a chi vince.',
    ];
  },
  opz: () => {
    const m = freV('m'),
      zero = freZero(m),
      pochi = veri().filter(p => !p.off).length < 4;
    return [
      [
        'Partita',
        {
          punti: 'Pochi turni a testa, vince chi fa più punti',
          301: 'Da 301 a zero: più breve di quella ufficiale',
          501: 'Da 501 a zero: la partita ufficiale',
          cricket: 'Si chiudono i numeri dal 20 al 15 e il centro',
        }[m],
        segT('frecce', 'm', [
          ['punti', 'Veloce'],
          ['301', '301'],
          ['501', '501'],
          ['cricket', 'Cricket'],
        ]),
      ],
      [
        'Chi gioca',
        pochi
          ? 'In meno di quattro si gioca ognuno per sé'
          : freSq()
            ? 'Tira uno alla volta, a giro nella squadra'
            : 'Uno contro tutti',
        seg(
          'tavS',
          [
            ['frecce|sq|0', 'Ognuno per sé'],
            ['frecce|sq|1', 'A squadre'],
          ],
          `frecce|sq|${freSq() ? 1 : 0}`,
        ),
      ],
      [
        'Lancio',
        {
          facile: 'Freccetta e potenza vanno piano',
          normale: 'La barra ha i colori di quello che prendi',
          difficile: 'Va veloce, e la barra non ha i colori',
        }[freV('liv')],
        segT('frecce', 'liv', [
          ['facile', 'Facile'],
          ['normale', 'Normale'],
          ['difficile', 'Difficile'],
        ]),
      ],
      ...(m === 'punti'
        ? [
            [
              'Turni a testa',
              'Tre freccette ogni turno',
              segT(
                'frecce',
                'giri',
                [3, 5, 8].map(x => [x, x]),
              ),
            ],
          ]
        : [
            [
              'Vince chi',
              +freV('al') > 1 ? `Arriva per primo a ${(+freV('al') + 1) / 2} partite` : 'Una partita sola',
              segT('frecce', 'al', [
                [1, 'Una partita'],
                [3, 'Al meglio di 3'],
                [5, 'Di 5'],
              ]),
            ],
          ]),
      ...(zero
        ? [
            [
              'Per chiudere',
              +freV('dop')
                ? 'L’ultima freccetta in un doppio o nel centro rosso, come da regola'
                : 'Basta arrivare a zero esatto',
              segT('frecce', 'dop', [
                [1, 'Con un doppio'],
                [0, 'Libera'],
              ]),
            ],
            inFondo([
              'Per cominciare',
              +freV('ent') ? 'I punti contano solo dopo il primo doppio' : 'I punti contano subito, come da regola',
              segT('frecce', 'ent', [
                [0, 'Subito'],
                [1, 'Con un doppio'],
              ]),
            ]),
          ]
        : []),
      sorsoOpz('frecce', 'Chi arriva ultimo', 'Un sorso a chi arriva ultimo, se ha scelto di bere'),
    ];
  },
  init: R => {
    const sq = freSq() && pronte().length > 1 ? pronte().map(t => t.id) : here().map(p => p.id);
    Object.assign(R, {
      m: freV('m'),
      dop: +freV('dop'),
      ent: freZero(freV('m')) ? +freV('ent') : 0,
      giri: +freV('giri'),
      serve: freV('m') === 'punti' ? 1 : (+freV('al') + 1) / 2,
      liv: freV('liv'),
      sq: mix(sq),
      gi: {},
      ord: {},
      leg: {},
      st: {},
      mosse: 0,
      spin: 0,
    });
    freLeg(R, 0);
  },
  ambiente: R => (R.s === 'prima' ? '' : 'fresala'),
  stessa: { tira: 'x', vola: 'x', turno: 'x', leg: 'x' },
  view: R => {
    if (R.s === 'fine') return freFineV(R);
    const l = freLato(R),
      chi = R.ps[0];
    return `<div class="fre ${R.m === 'cricket' ? 'frecr' : ''}"><div id="frePosto"></div><div class="fredx">${
      R.s === 'leg'
        ? `<div class="frechi">${av(chi)}<p><b>${N(R.top)}</b><small>vince la partita</small></p></div>${R.m === 'cricket' ? freLavagna(R) : freElenco(R)}${btn('freL', 'La prossima', 'pri', R.mosse)}`
        : `<div class="frechi">${av(chi)}<p><b>${N(chi)}</b>${T(l) ? `<small style="--h:${col(l)}">${N(l)}</small>` : ''}</p></div><div class="freora"><p class="frenum ${R.sb ? 'sb' : ''}" aria-label="${freZero(R.m) ? 'Mancano' : 'Punti'}: ${R.pt[l]}">${R.pt[l]}</p>${freSlot(R)}</div>${freSotto(R)}${R.m === 'cricket' ? freLavagna(R) : freElenco(R)}${freTasto(R)}`
    }</div></div>`;
  },
  // senza TV: le freccette di questo turno e quanto manca a ognuno
  tavola: R => {
    if (R.s === 'fine') return null;
    const zero = freZero(R.m),
      tot = somma(R.fr.map(d => d.z || 0)),
      dette = R.fr.filter((_, k) => !(R.s === 'vola' && k === R.fr.length - 1)).map(d => Bersaglio.corto(d));
    return [
      ...(dette.length
        ? [
            ['bersaglio', R.fr.slice(0, dette.length).map(d => [d.x, d.y])],
            ['t', dette.join('  ')],
          ]
        : []),
      ...(R.sb ? [['timbro', 'Sballato!', 0]] : R.s === 'turno' && tot ? [['p', `In questo turno \u0002${tot}\u0003`]] : []),
      [
        'punti',
        freVisti(R, 30).map(l => [
          name(l),
          String(R.pt[l]),
          T(l) ? col(l) : 'var(--tx)',
          l === freLato(R) ? 1 : 0,
          zero ? 'mancano' : '',
        ]),
      ],
    ];
  },
  dopo: R => {
    Pedana.monta(R);
    // la TV si è ricaricata con la freccetta in aria, o tra un turno e l'altro: l'attesa va fatta ripartire
    if (frePronta === `${R.id}.${R.mosse}`) return;
    if (R.s === 'vola') freArriva(R);
    else if (R.s === 'turno') freAvanti(R);
  },
  suo: R => (R.s === 'tira' ? [[R.ps[0], 'freF', 'freS freC']] : []),
  fa: R => (R.s === 'tira' ? 'tira' : 'va avanti'),
  ripreso: R => {
    R.mosse += 500; // un lancio nuovo, anche per il telefono
  },
  tel: (R, id) => {
    if (R.s === 'fine') return null;
    const l = R.sq.find(x => x === id || (T(x) && P(id)?.team === x)),
      chi = R.ps[0],
      zero = freZero(R.m),
      manca = l && (zero ? `Ti mancano ${R.pt[l]}` : `Hai ${punti(R.pt[l])}`),
      suoi = l && T(l) ? manca.replace('Ti mancano', 'Vi mancano').replace('Hai', 'Avete') : manca;
    if (R.s === 'leg') {
      const s = attendi(`Partita a ${name(R.top)}`, `Se ne ${R.serve > 1 ? 'vincono' : 'vince'} ${R.serve}.`);
      return chi === id ? { ...s, k: `fr${R.id}.${R.mosse}`, b: [['freL', R.mosse, 'La prossima', 'pri']] } : s;
    }
    if (!l) return attendi('Freccette', 'Entri alla prossima partita.');
    if (chi !== id) {
      const V = freVivi(R),
        tra = !T(l) && !R.spa && V.includes(l) ? (V.indexOf(l) - V.indexOf(freLato(R)) + V.length) % V.length : 0;
      return attendi(`Tira ${name(chi)}`, `${suoi}.${tra === 1 && R.sq.length > 2 ? '\nPoi tocca a te.' : ''}`, [chi]);
    }
    const c = freChiude(R),
      tot = somma(R.fr.map(d => d.z || 0)),
      apre = R.m === 'cricket' ? FRE_CR.filter((_, i) => R.cr[l][i] < 3).map(n => (n === 25 ? 'centro' : n)) : null;
    return {
      v: 'frecce',
      k: `fr${R.id}.${R.mosse}`,
      f: R.s,
      liv: R.liv,
      fr: R.fr.map(d => [d.x, d.y]),
      col: T(l) ? col(l) : undefined,
      n: R.pt[l],
      t:
        R.s === 'turno'
          ? R.sb
            ? 'Sballato!'
            : R.m === 'cricket'
              ? 'Turno finito'
              : `${tot} in questo turno`
          : zero
            ? `Ti mancano ${R.pt[l]}`
            : punti(R.pt[l]),
      s: R.sb
        ? `Torni a ${R.prima}.`
        : R.s !== 'tira'
          ? ''
          : c
            ? `Per chiudere: ${c.map(d => Bersaglio.nome(d).toLowerCase()).join(', ')}`
            : zero && !R.den.includes(l)
              ? 'Per cominciare serve un doppio'
              : apre
                ? `Ti restano ${apre.join(', ')}`
                : zero
                  ? ''
                  : R.spa
                    ? 'Spareggio'
                    : `Turno ${R.giro} di ${R.giri}`,
      vola: R.s === 'vola' ? 1 : undefined,
      dette: R.fr.filter((d, i) => R.s !== 'vola' || i < R.fr.length - 1).map(d => Bersaglio.corto(d)),
      ...(R.s === 'tira' ? { tu: 1 } : { lib: 1, calmo: 1 }),
    };
  },
  // il lancio dal telefono: dove si pianta, in decimi di millimetro
  voto: (R, id, k, v) => {
    if (R.s !== 'tira' || R.ps[0] !== id || k !== `fr${R.id}.${R.mosse}` || typeof v !== 'string') return;
    const x = /^(-?\d{1,4}),(-?\d{1,4})$/.exec(v);
    if (x) freTira(R, +x[1] / 10, +x[2] / 10);
  },
  mio: (R, id) =>
    R.s === 'fine' && R.sq.length > 1 ? finita(R.vince, T(id) ? id : R.sq.find(x => x === id || P(id)?.team === x)) : null,
  corrNota: 'Il numero sono i punti di questa partita: in 301 e 501 quelli che mancano.',
  corr: R =>
    R.s === 'tira'
      ? R.sq
          .filter(l => P(l) || T(l))
          .map(l => ({ k: 'pt', id: l, v: R.pt[l], cosa: 'punti', min: freZero(R.m) ? 2 : 0, max: freZero(R.m) ? +R.m : 9999 }))
      : [],
  uscito: (R, via) => {
    if (R.s === 'fine') return;
    const V = freVivi(R);
    if (!V.length) {
      S.view = 'home';
      S.R = null;
      return;
    }
    if (R.s === 'leg' || R.s === 'turno') return;
    const l = freLato(R),
      chi = R.ps[0];
    if (!V.includes(l)) {
      // a metà turno: quello che ha già tirato vale
      R.s = 'turno';
      freProssimo(R);
    } else if (via(chi) || (T(l) && P(chi)?.team !== l)) {
      // tira un compagno, con le freccette che restano
      R.ps = [freTocca(R, l)];
      R.mosse++;
      if (R.s === 'vola') freArriva(R);
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  // senza telefono: il primo tocco ferma la direzione, il secondo la potenza e la freccetta parte
  freF: () => {
    const R = S.R;
    if (R.g !== 'frecce' || R.s !== 'tira') return;
    const r = Pedana.tocca();
    if (r == null) return;
    if (Array.isArray(r)) return freTira(R, ...r);
    R.fx = r;
    R.mosse++;
    beep(700, 0.06);
  },
  freS: () => {
    const R = S.R;
    if (R.s !== 'tira') return;
    R.s = 'turno';
    R.gi[freLato(R)] = (R.gi[freLato(R)] || 0) + 1;
    freProssimo(R);
  },
  freL: v => {
    const R = S.R;
    if (R.s !== 'leg' || +v !== R.mosse) return;
    // comincia chi viene dopo, a turno
    const V = freVivi(R);
    if (!V.length) return;
    let t = R.da;
    do t = (t + 1) % R.sq.length;
    while (!V.includes(R.sq[t]));
    freLeg(R, t);
  },
  freC: () => {
    const R = S.R;
    if (R.s !== 'tira') return;
    if (R.sq.length < 2) return freFine(R, []);
    // conta prima chi ha vinto più partite
    const V = freVivi(R),
      m = Math.max(...V.map(l => R.leg[l] || 0));
    freFine(
      R,
      freTesta(
        R,
        V.filter(l => (R.leg[l] || 0) === m),
      ),
    );
  },
});
