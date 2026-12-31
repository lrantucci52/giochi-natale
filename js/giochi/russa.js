// Gioco: Roulette russa. Un tamburo solo, che passa di mano in mano: chi trova il colpo perde una vita, o esce.
// Dove sono i proiettili non è scritto da nessuna parte: quando si preme si estrae con la probabilità giusta, quelli che restano su quanti colpi restano.
// È lo stesso che averli messi prima e avere girato, ma non c’è niente che un telefono o la TV possano svelare.
// R.n colpi del tamburo, R.p proiettili messi, R.c colpi già provati (0 a vuoto, 1 partito), R.rig 1 se si rigira a ogni turno.
// Vite, giro, chi è fuori e punti sono quelli della Bomba (js/giochi/bomba.js): R.sq, R.botti, R.piu, R.gara, R.vite, R.tot, bomFine.
// R.s: 0 si carica, 'gira' il tamburo gira, 1 tocca a R.ha, 2 il cane si alza, 3 a vuoto, 4 è partito (R.top a chi, R.parte chi viene dopo), 'fine'.
// quanti proiettili, a parole
const proiettili = n => (n === 1 ? 'un proiettile' : `${n} proiettili`);
const rulV = k => sceltaT('russa', k),
  rulProi = () => Math.min(rulV('p'), rulV('n') - 1),
  rulGara = () => rulV('g') || (here().length > 14 ? 'botti' : 'ultimo'),
  rulVite = () => rulV('v') || (here().length < 5 ? 2 : 1);
const rulDentro = R => R.p - R.c.filter(Boolean).length,
  rulRischio = R => [rulDentro(R), R.n - R.c.length],
  rulSu = R => rulRischio(R).join(' su '),
  rulPassi = (R, id) => R.passi - (R.pas[id] || 0),
  rulScarico = R => R.rig || !rulDentro(R);
// il disegno di adesso, uguale per la TV e per il telefono di chi gioca
const rulStato = R => ({
  k: `${R.id}.${R.mosse}`,
  n: R.n,
  c: R.c,
  p: R.p,
  f: { 0: 'mostra', gira: 'gira', 2: 'tira', 3: 'clic', 4: 'bum' }[R.s] || 'fermo',
});
const rulFase = (R, s, sec = 0) => {
  R.s = s;
  R.mosse++;
  clock(sec);
};
const rulGira = R => {
  R.c = [];
  rulFase(R, 'gira', calm ? 0.4 : 1.9);
  // gli scatti del tamburo, sempre più lenti
  for (let i = 0, t = 0; i < 20; i++) beep(1500 - i * 25, 0.025, 'square', 0.14, (t += 0.03 + i * 0.0052));
};
const rulTocca = (R, id) => {
  R.ha = id;
  if (R.rig && R.c.length) return rulGira(R);
  rulFase(R, 1, tempoDi('russa'));
};
const rulPreme = R => {
  rulFase(R, 2, calm ? 0.5 : 1.7);
  // il cuore che batte
  for (const t of [0, 0.62, 1.16]) {
    beep(92, 0.13, 'triangle', 0.6, t);
    beep(74, 0.16, 'triangle', 0.5, t + 0.17);
  }
};
const rulEsito = R => {
  const [p, n] = rulRischio(R),
    bum = rnd(n) < p;
  R.c = [...R.c, bum ? 1 : 0];
  if (!bum) {
    beep(1250, 0.05, 'square', 0.35);
    beep(420, 0.07, 'square', 0.2, 0.03);
    return rulFase(R, 3, calm ? 0.8 : 1.8);
  }
  scoppio(1);
  R.top = R.ha;
  R.botti.push(R.ha);
  R.parte = bomProssimo(R, R.ha);
  R.m = rulV('m') ? TESTI.penitenze.indexOf(unoDi(TESTI.penitenze)) : null;
  rulFase(R, 4);
};
/* pezzi di pagina */
const rulRosa = R => {
  const L = R.sq.filter(i => P(i));
  return `<div class="bomrosa rulrosa ${L.length > 11 ? 'folla' : ''}">${L.map(i => {
    const perse = bomPerse(R, i),
      via = bomFuori(R, i),
      sotto =
        R.gara === 'botti'
          ? perse
            ? `<small>${perse} ${perse > 1 ? 'colpi' : 'colpo'}</small>`
            : ''
          : via
            ? L.length > 16
              ? ''
              : '<small>fuori</small>'
            : R.vite > 1
              ? `<small aria-label="${R.vite - perse} vite">${'<i></i>'.repeat(R.vite - perse)}</small>`
              : '';
    return `<div class="${via || P(i).off ? 'bomvia' : i === (R.s === 4 ? R.parte : R.ha) ? 'ora' : ''}">${av(i)}<b>${N(i)}</b>${sotto}</div>`;
  }).join('')}</div>`;
};
const rulChi = (id, t, su = 'Tocca a') =>
  `${mid(su, 'mu')}<div class="mano rulchi">${av(id)}<p class="big" style="--n:${largaParola(N(id))}">${N(id)}</p></div>${t ? `<p class="mid rulcosa">${t}</p>` : ''}`;
const rulCarico = R => `${proiettili(R.p)[0].toUpperCase()}${proiettili(R.p).slice(1)} su ${R.n}`;
const rulResta = R => {
  const v = R.vite - bomPerse(R, R.top);
  return R.gara === 'botti'
    ? `Colpo ${R.botti.length} di ${R.tot}`
    : v < 1
      ? 'È fuori'
      : v === 1
        ? 'Resta con una vita sola'
        : `Resta con ${v} vite`;
};
const rulAvanti = R =>
  bomFinita(R)
    ? btn('rulZ', 'Vedi chi ha vinto', 'pri')
    : btn('rulA', rulScarico(R) ? 'Ricarica e gira' : 'Avanti', 'pri', R.mosse);
const rulLato = R => {
  if (R.s === 0) return `${rulChi(R.ha, rulCarico(R), 'Comincia')}${btn('rulA', 'Gira il tamburo', 'pri', R.mosse)}`;
  if (R.s === 'gira') return rulChi(R.ha, `${rulCarico(R)}: il tamburo gira…`);
  const rischio = `<p class="rulrischio"><span>Rischio</span><b class="cifre">${rulSu(R)}</b></p>`;
  if (R.s === 1)
    return `${rulChi(R.ha)}${rischio}${row(
      btn('rulT', 'Premi il grilletto', 'pri', R.mosse),
      rulPassi(R, R.ha) > 0 ? btn('rulP', rulPassi(R, R.ha) > 1 ? `Passo (${rulPassi(R, R.ha)})` : 'Passo', '', R.mosse) : '',
    )}<b class="cifre orat" id="clock" role="timer">${left()}</b>`;
  if (R.s === 2) return `${rulChi(R.ha)}${rischio}<p class="mid rulcosa">Preme il grilletto…</p>`;
  if (R.s === 3) return rulChi(R.ha, '<b class="rulsalvo">Clic. Si salva</b>');
  const fine = bomFinita(R),
    dentro = rulDentro(R);
  return `${rulChi(R.top, `<b>${rulResta(R)}</b>`, 'Il colpo è per')}${
    R.m == null
      ? ''
      : `<div class="rulpen">${mid('Mini penitenza', 'mu')}<p class="mid"><b>${TESTI.penitenze[R.m].t}</b></p></div>`
  }${sorsoView(R, [R.top])}${row(rulAvanti(R), R.m == null ? '' : altro(btn('miniN', 'Cambia penitenza', 'sm')))}${
    // con la penitenza da leggere basta il prossimo acceso in basso
    fine || R.m != null
      ? ''
      : mid(
          `${rulScarico(R) ? 'Poi tocca' : `Nel tamburo ${dentro > 1 ? `restano ${dentro} proiettili` : 'resta un proiettile'}. Tocca`} a <b>${N(R.parte)}</b>`,
          'mu',
        )
  }`;
};
const rulFineV = R => {
  if (R.gara === 'ultimo')
    return `<div class="finale">${podioTre(R)}</div>${mid(seGara('In classifica: 3 punti a chi resta, 2 al secondo, 1 al terzo'), 'mu')}${again('Altra partita')}`;
  const L = R.sq.filter(i => P(i)).sort((a, b) => bomPerse(R, a) - bomPerse(R, b)),
    n = bomPerse(R, R.vince[0]);
  return `${big(R.vince.length > 4 ? `Vincono in ${R.vince.length}` : `${R.vince.length > 1 ? 'Vincono' : 'Vince'} ${NN(R.vince)}`)}${mid(
    n ? `Solo ${n} ${n > 1 ? 'colpi' : 'colpo'}` : 'Nessun colpo preso',
    'mu',
  )}${
    L.length > 14
      ? rulRosa(R)
      : `<div class="gradu ${L.length > 6 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map(
          (i, k) =>
            `<div class="${R.vince.includes(i) ? 'primo' : ''}" style="--k:${k}"><b class="posto">${1 + L.filter(j => bomPerse(R, j) < bomPerse(R, i)).length}</b>${av(i)}<span class="g">${N(i)}</span><b>${bomPerse(R, i)}</b></div>`,
        ).join('')}</div>`
  }${mid(seGara('In classifica: un punto in meno per ogni colpo preso'), 'mu')}${again('Altra partita')}`;
};
let rulTv = null; // la rivoltella della TV: una sola, sempre la stessa
G.russa = {
  n: 'Roulette russa',
  min: 2,
  sub: 'Un tamburo, si preme a turno',
  cerca: 'roulette russa pistola rivoltella tamburo proiettile proiettili grilletto colpo fortuna',
  ic: 'revolver',
  c: '#8c3b2e',
  tv: 'A turno si preme il grilletto. Chi trova il colpo è fuori.',
  how: [
    'Prima scegliete da quanti colpi è il tamburo e quanti proiettili ci sono dentro. Poi si gira.',
    'Quando tocca a te premi il grilletto, dal telefono o dalla TV. A vuoto ti salvi e tocca al prossimo.',
    'Ogni colpo a vuoto fa salire il rischio per chi viene dopo. Hai un passo per tutta la partita: tienilo per quando serve.',
    'Chi trova il proiettile è fuori, oppure perde una vita. Finiti i proiettili si ricarica e si rigira. Vince chi resta per ultimo.',
  ],
  telefoni: 1,
  tempi: { s: 'Per decidere. Poi il grilletto scatta da solo', L: [10, 20, 40], base: 20 },
  base: { n: 6, p: 1, g: '', v: 0, t: 8, r: 0, x: 1, m: 0 },
  opz: () => {
    const g = rulGara(),
      n = rulV('n'),
      p = rulProi();
    return [
      [
        'Il tamburo',
        `Da ${n} colpi`,
        segT(
          'russa',
          'n',
          [6, 8, 10].map(x => [x, x]),
        ),
      ],
      [
        'I proiettili',
        `${p > 1 ? `${p} proiettili` : 'Un proiettile'} su ${n}: al primo colpo si rischia ${Math.round((100 * p) / n)}%`,
        segT(
          'russa',
          'p',
          [1, 2, 3, 4, 5].map(x => [x, x]),
        ),
      ],
      [
        'Si gioca',
        g === 'ultimo' ? 'Chi finisce le vite esce. Vince chi resta' : 'Non esce nessuno. Vince chi prende meno colpi',
        seg(
          'tavS',
          [
            ['russa|g|ultimo', 'Fino all’ultimo'],
            ['russa|g|botti', 'A colpi'],
          ],
          `russa|g|${g}`,
        ),
      ],
      g === 'ultimo'
        ? [
            'Vite',
            'Quanti colpi puoi prendere prima di uscire',
            seg(
              'tavS',
              [
                ['russa|v|1', 'Una'],
                ['russa|v|2', 'Due'],
                ['russa|v|3', 'Tre'],
              ],
              `russa|v|${rulVite()}`,
            ),
          ]
        : [
            'Quanti colpi',
            'Quanto dura la partita',
            segT(
              'russa',
              't',
              [5, 8, 12].map(x => [x, x]),
            ),
          ],
      [
        'Quando si gira',
        rulV('r')
          ? 'Il tamburo si rigira prima di ogni turno: il rischio è sempre lo stesso'
          : 'Una volta sola: ogni colpo a vuoto fa salire il rischio',
        segT('russa', 'r', [
          [0, 'Una volta'],
          [1, 'A ogni turno'],
        ]),
      ],
      [
        'I passo',
        rulV('x') ? 'Per tutta la partita, a testa: si salta il turno senza premere' : 'Quando tocca a te devi premere',
        segT('russa', 'x', [
          [0, 'Nessuno'],
          [1, 'Uno'],
          [2, 'Due'],
        ]),
      ],
      inFondo([
        'Chi prende il colpo',
        rulV('m') ? 'Fa anche una mini penitenza' : 'Nessuna penitenza',
        segT('russa', 'm', [
          [0, 'Niente'],
          [1, 'Mini penitenza'],
        ]),
      ]),
      sorsoOpz('russa', 'Chi prende il colpo', 'Un sorso a chi prende il colpo, se ha scelto di bere'),
    ];
  },
  init: R => {
    Object.assign(R, {
      gara: rulGara(),
      vite: rulVite(),
      tot: rulV('t'),
      ordine: 'giro',
      n: rulV('n'),
      p: rulProi(),
      rig: rulV('r'),
      passi: rulV('x'),
      sq: mix(here()).map(p => p.id),
      c: [],
      botti: [],
      piu: {},
      giri: {},
      pas: {},
      mosse: 0,
    });
    R.ha = fair('russa', here());
  },
  // chi ha la rivoltella in mano trema, chi è fuori resta in fondo
  platea: (R, id) => {
    if (R.s === 'fine') return null;
    const perse = bomPerse(R, id),
      via = !R.sq.includes(id) || bomFuori(R, id),
      sotto =
        R.gara === 'botti'
          ? perse
            ? `<i class="cifre">${perse}</i>`
            : ''
          : R.vite > 1 && !via
            ? `<i class="cifre">${R.vite - perse}</i>`
            : '';
    if (R.s === 4 && R.top === id) return { posa: 'triste', bocca: 'boh', c: 'ora', sotto };
    if (via) return { posa: 'triste', c: 'via' };
    if (R.s !== 4 && R.ha === id) return { posa: R.s === 3 ? 'esulta' : 'paura', c: 'ora', sotto };
    return {
      posa: ['fermo', P(id).beve ? 'brinda' : 'fianchi'][+id.slice(1) % 2 || 0],
      bocca: R.s === 4 ? 'ride' : undefined,
      sotto,
    };
  },
  ambiente: R => (R.s === 'prima' || R.s === 'fine' ? '' : R.s === 4 ? 'rulsala rulrossa' : 'rulsala'),
  // la pagina resta la stessa per tutta la partita: cambia solo quello che succede
  stessa: { gira: 0, 1: 0, 2: 0, 3: 0, 4: 0 },
  view: R =>
    R.s === 'fine'
      ? rulFineV(R)
      : `<div class="rulg"><div id="rulPosto"></div><div class="ruldx">${rulLato(R)}</div></div>${rulRosa(R)}`,
  dopo: R => {
    const posto = $('#rulPosto');
    if (posto) (rulTv ||= new Revolver()).monta(posto, rulStato(R), calm);
  },
  fa: R => (R.s === 1 ? 'decide' : R.s === 0 ? 'gira il tamburo' : 'va avanti'),
  tel: (R, id) => {
    if (R.s === 'fine')
      return R.vince.includes(id)
        ? attendi('Hai vinto!', '')
        : R.posti?.[id]
          ? attendi(`${R.posti[id]}° posto`, `Vince ${names(R.vince)}.`)
          : attendi('Partita finita', 'Guarda la TV.');
    if (!R.sq.includes(id)) return attendi('Roulette russa', 'Entri quando si ricarica.');
    const fuori = bomFuori(R, id),
      finita = bomFinita(R),
      { k, ...d } = rulStato(R),
      mio = { v: 'russa', k: `ru${k}`, d, lib: 1, calmo: 1 };
    if (R.s === 4) {
      const avanti = finita ? bomIn(R).length === 1 && bomIn(R)[0] === id : R.parte === id,
        b = avanti
          ? [
              finita
                ? ['rulZ', '', 'Vedi chi ha vinto', 'pri']
                : ['rulA', R.mosse, rulScarico(R) ? 'Ricarica e gira' : 'Avanti', 'pri'],
            ]
          : undefined;
      if (R.top === id)
        return {
          ...mio,
          t: R.gara === 'botti' ? 'Preso!' : fuori ? 'Sei fuori' : 'Hai perso una vita',
          s: [
            R.gara === 'botti' || fuori
              ? ''
              : `Te ne ${R.vite - bomPerse(R, id) > 1 ? 'restano' : 'resta'} ${R.vite - bomPerse(R, id)}.`,
            R.m != null ? `Mini penitenza: ${TESTI.penitenze[R.m].t}` : '',
            sorsoTel(R, [id], id),
          ]
            .filter(Boolean)
            .join(' '),
          b,
        };
      return {
        ...attendi(`Bang! ${name(R.top)}`, avanti && !finita ? 'Il prossimo sei tu.' : `${rulResta(R)}.`),
        k: mio.k,
        b,
        ...(b ? { tu: 1 } : {}),
      };
    }
    if (R.ha !== id)
      return attendi(
        `${fuori ? 'Sei fuori. ' : ''}${R.s === 3 ? `${name(R.ha)} si salva` : `Tocca a ${name(R.ha)}`}`,
        R.s === 0 || R.s === 'gira' ? 'Guarda la TV.' : R.s === 3 ? 'Era vuoto.' : `Rischio ${rulSu(R)}.`,
      );
    if (R.s === 0)
      return {
        ...mio,
        t: 'Cominci tu',
        s: `${rulCarico(R)}.`,
        b: [['rulA', R.mosse, 'Gira il tamburo', 'pri']],
        lib: 0,
        calmo: 0,
        tu: 1,
      };
    if (R.s === 'gira') return { ...mio, t: 'Il tamburo gira…', s: 'Poi tocca a te.' };
    if (R.s === 2) return { ...mio, t: 'Clic o bang?', s: `Rischio ${rulSu(R)}.` };
    if (R.s === 3) return { ...mio, t: 'Clic', s: 'Era vuoto: ti salvi.' };
    const x = rulPassi(R, id);
    return {
      ...mio,
      t: 'Tocca a te',
      s: `Rischio ${rulSu(R)}.`,
      b: [
        ['rulT', R.mosse, 'Premi il grilletto', 'pri'],
        ...(x > 0 ? [['rulP', R.mosse, x > 1 ? `Passo (ne hai ${x})` : 'Passo (ne hai uno)', '']] : []),
      ],
      lib: 0,
      calmo: 0,
      tu: 1,
    };
  },
  corrNota: 'Il numero sono i colpi presi da ognuno.',
  corr: R =>
    R.s === 2
      ? []
      : R.sq
          .filter(i => P(i))
          .map(id => ({
            k: 'botti',
            id,
            v: bomPerse(R, id),
            min: R.piu[id] || 0,
            max: R.gara === 'ultimo' ? R.vite : 99,
            cosa: 'colpi',
            sotto: bomFuori(R, id) ? 'fuori' : '',
          })),
  corrFa: (R, k, id, v) => {
    const prima = bomPerse(R, id),
      era = R.botti;
    if (R.s === 'fine' || R.s === 2 || !(v >= (R.piu[id] || 0))) return;
    R.botti = [...era];
    for (let n = prima; n < v; n++) R.botti.push(id);
    for (let n = prima; n > v; n--) R.botti.splice(R.botti.lastIndexOf(id), 1);
    if (bomIn(R).length < (R.s === 4 ? 1 : 2)) {
      R.botti = era;
      return;
    }
    if (R.s === 4) R.parte = bomProssimo(R, R.top);
    else if (bomFuori(R, R.ha)) {
      R.ha = bomProssimo(R, R.ha);
      R.mosse++;
    }
    return prima;
  },
  // chi se ne va o va in pausa: tocca al prossimo; se resta uno solo si finisce
  uscito: (R, via) => {
    if (R.s === 'fine') return;
    if (bomIn(R).length < 2) {
      if (R.botti.length) return bomFine(R);
      S.view = 'home';
      S.R = null;
      return;
    }
    if (R.s === 4) {
      if (via(R.parte)) R.parte = bomProssimo(R, R.parte);
    } else if (via(R.ha)) {
      const id = bomProssimo(R, R.ha);
      if (R.s === 0 || R.s === 'gira') {
        R.ha = id;
        R.mosse++;
      } else rulTocca(R, id);
    }
  },
  end: R => {
    if (R.s === 'gira') return rulTocca(R, R.ha);
    if (R.s === 1) {
      say('Tempo scaduto: il grilletto scatta da solo');
      return rulPreme(R);
    }
    if (R.s === 2) return rulEsito(R);
    if (R.s === 3) return rulTocca(R, bomProssimo(R, R.ha));
  },
};

/* azioni dei pulsanti */
const rulOra = (v, ...s) => S.R?.g === 'russa' && s.includes(S.R.s) && +v === S.R.mosse; // un tocco arrivato tardi non conta
Object.assign(ACT, {
  // si gira la prima volta, oppure si va avanti dopo un colpo
  rulA: v => {
    const R = S.R;
    if (!rulOra(v, 0, 4) || (R.s === 4 && bomFinita(R))) return;
    if (R.s === 0) return rulGira(R);
    R.top = null;
    if (!rulScarico(R)) return rulTocca(R, R.parte);
    // chi è arrivato intanto entra adesso, messo come chi sta peggio
    const peggio = Math.max(0, ...bomIn(R).map(i => bomPerse(R, i)));
    for (const p of here())
      if (!R.sq.includes(p.id)) {
        R.sq.push(p.id);
        R.piu[p.id] = peggio;
      }
    R.ha = R.parte;
    rulGira(R);
  },
  rulT: v => {
    if (rulOra(v, 1)) rulPreme(S.R);
  },
  rulP: v => {
    const R = S.R;
    if (!rulOra(v, 1) || rulPassi(R, R.ha) < 1) return;
    R.pas[R.ha] = (R.pas[R.ha] || 0) + 1;
    say(`${name(R.ha)} passa`);
    beep(520, 0.1);
    rulTocca(R, bomProssimo(R, R.ha));
  },
  rulZ: () => {
    if (S.R.g === 'russa' && S.R.s === 4 && bomFinita(S.R)) bomFine(S.R);
  },
});
