// Quello che hanno in comune il Bugiardo con le carte (bugia.js) e con i dadi (bugiad.js): le squadre, i turni, che cosa rischia chi perde
// la mano, chi è fuori, la fine. Il resto del tavolo è in js/tv/tavolo.js.
// R.re le regole scelte prima: pe che cosa si rischia ('t' il tamburo, oppure quante vite), du 1 se può dubitare chiunque.
// R.lt con le squadre, il lato di ogni posto. R.morti chi è fuori, in ordine. R.tam { n colpi già partiti a vuoto, b dov'è quello buono }, R.vite.
// R.ult l'ultimo di ogni lato che ha giocato: le squadre si alternano sempre, e dentro una squadra si gioca uno alla volta.
// R.p, oltre ai momenti di ogni gioco: 'pena' chi rischia preme (o sceglie a chi sparare), 'gira' il tamburo gira, 'colpo' com'è andata.
// R.pen [{ k chi preme, b chi rischia (null se deve ancora sceglierlo), ok ha premuto, bum }].
const BUG_MAX = 10;
const bugVivo = (R, k) => !R.morti.includes(k);
const bugVivi = R => R.po.map((_, k) => k).filter(k => bugVivo(R, k));
const bugContro = (R, a, b) => latoT(R, a) !== latoT(R, b);
// chi viene dopo k: la squadra dopo, e di quella chi non gioca da più tempo. ok(j) chi può giocare
const bugDopo = (R, k, ok = () => true) => {
  const n = lati(R),
    s = latoT(R, k);
  for (let i = 1; i <= n; i++) {
    const l = (s + i) % n,
      L = R.po.map((_, j) => j).filter(j => latoT(R, j) === l),
      da = L.indexOf(l === s ? k : (R.ult[l] ?? -1));
    for (let q = 1; q <= L.length; q++) {
      const j = L[(da + q) % L.length];
      if (bugVivo(R, j) && ok(j)) return j;
    }
  }
  return null;
};
const bugMax = () => Math.min(BUG_MAX, Math.max(2, here().length));
const bugSq = g => (sceltaT(g, 'sq') && here().length > 3 ? 1 : 0);
/* chi si siede: con le squadre tutti, uno per squadra a giro; se siete più di dieci, lo stesso numero per squadra */
const bugSiede = R => {
  R.lt = null;
  if (!G[R.g].teams) return siSiede(R, G[R.g].quanti(), false);
  const peso = p => (p.f ? 100 : 0) + (attivo(p) ? 0 : 10) + (S.turns['t' + R.g]?.[p.id] || 0),
    sq = mix(pronte()).slice(0, BUG_MAX),
    tot = sq.reduce((a, t) => a + team(t.id).length, 0),
    per = tot > BUG_MAX ? Math.floor(BUG_MAX / sq.length) : BUG_MAX,
    L = sq.map(t =>
      mix(team(t.id))
        .sort((a, b) => peso(a) - peso(b))
        .slice(0, per),
    );
  Object.assign(R, { po: [], lt: [], cop: false, spin: 0, t: 0, mosse: 0, tifo: {}, primo: null });
  for (let i = 0; i < per; i++)
    L.forEach((x, l) => {
      if (!x[i]) return;
      R.po.push(x[i].id);
      R.lt.push(l);
    });
  tavVia(R);
};
const bugTam = () => ({ n: 0, b: rnd(6) });
const bugInizia = R => {
  const n = R.po.length,
    pe = sceltaT(R.g, 'pe');
  Object.assign(R, {
    nr: -1,
    morti: [],
    ult: {},
    // con i dadi le vite possono essere i dadi stessi
    re: { pe: pe === 'd' ? 5 : pe, meno: pe === 'd' ? 1 : 0, du: sceltaT(R.g, 'du'), va: sceltaT(R.g, 'va') },
    tam: Array.from({ length: n }, bugTam),
    vite: Array(n).fill({ t: 1, d: 5 }[pe] || pe),
    vince: null,
    tifaOk: 1,
    pen: [],
    ev: '',
  });
  R.primo = R.primo == null ? rnd(n) : (R.primo + 1) % n;
};
/* CHI PERDE LA MANO */
const bugPena = (R, L) => {
  const tam = R.re.pe === 't';
  R.pen = L.map(([k, b]) => ({ k, b }));
  R.t = L[0][0];
  R.mosse++;
  R.ev = '';
  // senza tamburo non c'è niente da premere: si perde una vita e basta
  if (!tam && R.pen.every(x => x.b != null)) return bugSpara(R);
  for (const x of R.pen)
    if (robot(R.po[x.k])) {
      x.b ??= bugBersaglio(R, x);
      x.ok = 1;
    }
  R.p = 'pena';
  clock(R.pen.every(x => x.ok) ? 1.4 : R.pen.some(x => x.b == null) ? 15 : 10);
};
// a chi si può sparare (solo nel Caos): avversari in gioco che hanno ancora carte, o chi è stato appena scoperto
const bugMira = (R, k) => {
  const L = bugVivi(R).filter(j => bugContro(R, k, j)),
    M = L.filter(j => R.mani[j].length || R.sv?.da === j);
  return M.length ? M : L;
};
const bugBersaglio = (R, x) => mix(bugMira(R, x.k))[0];
const bugPreme = (R, k, b) => {
  const x = R.p === 'pena' && R.pen.find(x => x.k === k);
  if (!x || x.ok) return;
  if (x.b == null) {
    if (!bugMira(R, k).includes(b)) return;
    x.b = b;
  }
  x.ok = 1;
  beep(240, 0.06, 'square', 0.16);
  if (R.pen.every(x => x.ok)) bugSpara(R);
};
const bugSpara = R => {
  R.mosse++;
  for (const x of R.pen) x.b ??= bugBersaglio(R, x);
  if (R.re.pe !== 't') return bugColpo(R);
  R.p = 'gira';
  clock(calm ? 0.4 : 1.7);
  rullo(1.5);
};
const bugColpo = R => {
  const tam = R.re.pe === 't',
    persa = {};
  for (const x of R.pen) {
    if (tam) {
      x.bum = R.tam[x.k].n === R.tam[x.k].b;
      x.n = R.tam[x.k].n;
      if (x.bum) persa[x.b] = 1;
      else R.tam[x.k].n++;
    } else persa[x.b] = (persa[x.b] || 0) + 1;
  }
  for (const b in persa) {
    R.vite[b] = tam ? 0 : Math.max(0, R.vite[b] - persa[b]);
    if (!R.vite[b] && bugVivo(R, +b)) R.morti.push(+b);
  }
  // chi ha sparato a un altro ricomincia con il tamburo pieno
  for (const x of R.pen) {
    if (tam && x.bum && x.b !== x.k) R.tam[x.k] = bugTam();
    x.via = !bugVivo(R, x.b);
  }
  R.beve = [...new Set(R.pen.map(x => x.b))].map(k => R.po[k]);
  R.p = 'colpo';
  R.mosse++;
  R.tifaOk = 0;
  const via = R.pen.some(x => x.via);
  clock(calm ? 1.6 : (via ? 3.6 : 2.6) + (R.pen.length > 1 ? 1 : 0));
  if (via) scoppio(tam ? 1 : 0.5);
  else if (tam) beep(1250, 0.05, 'square', 0.3);
  else buzz();
};
// dopo il colpo: o la partita è finita, o si dà un'altra mano. da è il posto da cui si riparte
const bugAvanti = (R, da, mano) => {
  const L = [...new Set(bugVivi(R).map(k => latoT(R, k)))];
  R.pen = [];
  if (L.length < 2) return tavPremia(R, L.length ? L[0] : null);
  mano(R, bugVivo(R, da) ? da : bugDopo(R, da));
};
/* quello che si vede */
const bugVita = (R, k) =>
  R.re.pe === 't' ? Bugia.tamburo(R.tam[k].n) : R.re.meno ? Bugia.resta(R.vite[k]) : Bugia.cuori(R.vite[k], R.re.pe);
// che cosa si perde
const bugUna = R => (R.re.meno ? 'un dado' : 'una vita');
// il nome al tavolo, con quello che gli resta
const bugNome = (R, i, q, tocca, poco) => ({
  id: 's' + i,
  x: q.px,
  y: q.py,
  k: `sedia ${q.lat ? 'lat' : ''} ${tocca ? 'tocca' : ''} ${bugVivo(R, i) ? '' : 'bugfuori'} ${poco ? 'bugpoco' : ''}`,
  h: `<span class="chi ${R.lt ? 'bugsq' : ''}" ${R.lt ? `style="--h:${T(P(R.po[i])?.team)?.col || 'transparent'}"` : ''}>${av(R.po[i])}<b>${N(R.po[i])}</b>${bugVivo(R, i) ? `<i class="bugvita">${bugVita(R, i)}</i>` : '<small>Fuori</small>'}</span>`,
  z: 60,
});
// alla fine: chi è rimasto in piedi
const bugVincePezzo = (R, t, cx, cy) => {
  const L = R.vince == null ? [] : bugVivi(R).map(k => R.po[k]);
  return {
    id: 'vince',
    x: cx,
    y: cy,
    k: 'bugvince',
    h: `<div style="--l:${(Math.min(t.h * 0.34, t.w * 0.3) / Math.sqrt(L.length || 1)).toFixed(0)}px">${L.map(av).join('')}</div>`,
    z: 5,
  };
};
// al centro: uno o più tamburi, o le vite che si perdono
const bugPenaPezzo = (R, t, cx, cy) => {
  const tam = R.re.pe === 't',
    n = R.pen.length,
    // da tre in su le carte in mano spariscono, e i tamburi stanno in file
    col = n < 5 ? (t.w < 420 && n > 2 ? 2 : n) : t.w < 700 ? 3 : Math.min(5, Math.ceil(n / 2)),
    // su un telefono in verticale restano solo loro
    largo = t.w * (n < 3 ? 0.5 : t.w < 420 ? 0.92 : 0.7),
    lato = Math.min(t.h * 0.3, (largo / col) * 0.72, (t.h * 0.66) / Math.ceil(n / col) - Math.max(48, 3.6 * t.rem)),
    una = x => {
      const spara = x.k !== x.b,
        d = R.tam[x.k],
        chi = `${N(R.po[x.k])}${spara && x.b != null && R.p !== 'pena' ? ` → ${N(R.po[x.b])}` : ''}`,
        cosa =
          R.p === 'pena'
            ? x.ok
              ? 'Pronto'
              : x.b == null
                ? 'Sceglie a chi'
                : 'Preme il grilletto'
            : R.p === 'gira'
              ? '&nbsp;'
              : tam
                ? x.bum
                  ? 'Bum!'
                  : 'Clic. Salvo'
                : x.via
                  ? 'È fuori'
                  : `Ne ${R.vite[x.b] > 1 ? 'restano' : 'resta'} ${R.vite[x.b]}`;
      return `<div class="${R.p === 'colpo' ? (x.via ? 'bum' : 'clic') : ''}">${
        tam
          ? R.p === 'colpo'
            ? Bugia.tamburo(x.bum ? x.n : x.n + 1, { gira: x.n, bum: x.bum, k: 'tamfermo' })
            : Bugia.tamburo(d.n, { gira: d.n - 1, k: R.p === 'gira' ? 'tamruota' : 'tamprima' })
          : x.b == null || (R.p === 'pena' && x.k !== x.b)
            ? av(R.po[x.k])
            : Bugia.cuori(R.vite[x.b], R.re.pe, R.p === 'colpo', R.re.meno)
      }<b>${chi}</b><small>${cosa}</small></div>`;
    };
  return {
    id: 'pena',
    x: cx,
    y: cy,
    k: 'bugpena',
    h: `<div class="n${Math.min(n, 5)}" style="--l:${lato.toFixed(0)}px;--largo:${largo.toFixed(0)}px;--col:${col};--v:${(lato * Math.min(0.36, 1.25 / R.re.pe || 1)).toFixed(0)}px">${R.pen.map(una).join('')}</div>`,
    z: 70,
  };
};
// a destra, quando qualcuno rischia
const bugPenaLato = R => {
  const chi = [...new Set(R.pen.map(x => R.po[x.k]))],
    mancano = R.pen.filter(x => !x.ok),
    sparano = R.pen.some(x => x.k !== x.b);
  if (R.p === 'colpo') {
    const via = [...new Set(R.pen.filter(x => x.via).map(x => R.po[x.b]))],
      salvi = R.pen.filter(x => !x.via).map(x => R.po[x.k]);
    return `${big(via.length ? `${NN(via)} ${via.length > 1 ? 'sono' : 'è'} fuori` : R.re.pe === 't' ? (sparano ? 'Nessun colpo a segno' : `${NN(salvi)} ${salvi.length > 1 ? 'si salvano' : 'si salva'}`) : `${new Set(R.pen.map(x => x.b)).size > 3 ? 'In ' + new Set(R.pen.map(x => x.b)).size : NN([...new Set(R.pen.map(x => R.po[x.b]))])} perd${new Set(R.pen.map(x => x.b)).size > 1 ? 'ono' : 'e'} ${bugUna(R)}`, 'l')}${sorsoView(R, R.beve)}`;
  }
  return `${big(sparano ? `${chi.length > 2 ? 'Sparano in ' + chi.length : chi.length > 1 ? NN(chi) + ' sparano' : N(chi[0]) + ' spara'}` : chi.length > 1 ? 'Rischiano in ' + chi.length : `${N(chi[0])} preme il grilletto`, 'l')}${mid(sparano ? (R.re.pe === 't' ? 'Se il colpo parte, chi è preso è fuori' : 'Chi viene preso perde una vita') : R.pen.length > 1 ? 'Ognuno con il suo tamburo' : Bugia.rischio(R.tam[R.pen[0].k].n), 'mu')}${
    R.p === 'pena' && mancano.length ? `<b class="cifre orat" id="clock" role="timer">${left()}</b>` : ''
  }${
    R.p === 'pena'
      ? mancano
          .filter(x => !robot(R.po[x.k]))
          .map(x =>
            x.b == null
              ? // la domanda sta nella riga: se i pulsanti sono su un telefono sparisce con loro
                `<div class="row bugchi" data-chi="A chi spara ${N(R.po[x.k])}?">${bugMira(R, x.k)
                  .map(j => btn('bugM', N(R.po[j]), 'sm', `${x.k}|${j}`))
                  .join('')}</div>`
              : row(btn('bugT', R.pen.length > 1 ? `Premi: ${N(R.po[x.k])}` : 'Premi il grilletto', 'pri', x.k)),
          )
          .join('')
      : ''
  }`;
};
const bugFineLato = R => {
  const L = [...bugVivi(R), ...[...R.morti].reverse()];
  return `${big(R.vince == null ? 'Tutti fuori: nessuno vince' : `Vince ${esc(chiLato(R, R.vince))}!`, 'l')}<div class="tavvinte">${L.slice(
    0,
    6,
  )
    .map(k => `<p><span>${N(R.po[k])}${R.lt ? '' : tifoView(R, k)}</span><b>${bugVivo(R, k) ? 'In piedi' : 'Fuori'}</b></p>`)
    .join('')}</div>${
    R.lt
      ? row(
          btn('bugR', 'Rivincita', 'pri'),
          S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso') : btn('go', 'Tutti i giochi', '', 'home'),
        )
      : tavFine(R)
  }`;
};
/* sul telefono: chi preme, chi spara, com'è andata. null se in questo momento non lo riguarda */
const bugPenaTel = (R, k) => {
  if (!['pena', 'gira', 'colpo'].includes(R.p)) return null;
  const x = R.pen.find(x => x.k === k),
    subisce = R.p === 'colpo' && R.pen.filter(x => x.b === k),
    tam = R.re.pe === 't',
    base = { v: 'bugpena', k: `bp${R.id}.${R.nr}.${R.mosse}.${k}`, lib: 1, g2: tam ? 1 : 0 };
  if (subisce?.length)
    return {
      ...base,
      t: !bugVivo(R, k) ? 'Sei fuori' : tam ? 'Ti è andata bene' : `Hai perso ${bugUna(R)}`,
      s: [
        !bugVivo(R, k)
          ? 'Da qui guardi gli altri.'
          : tam
            ? 'Clic: era vuoto.'
            : `Te ne ${R.vite[k] > 1 ? 'restano' : 'resta'} ${R.vite[k]}.`,
        sorsoTel(R, R.beve, R.po[k]),
      ]
        .filter(Boolean)
        .join(' '),
      ...(tam && x
        ? { d: [x.bum ? x.n : x.n + 1, x.n, x.bum ? 1 : 0, 'tamfermo'] }
        : tam
          ? {}
          : { cu: [R.vite[k], R.re.pe, 1, R.re.meno] }),
    };
  if (!x) return null;
  if (R.p === 'colpo')
    return {
      ...base,
      t: x.bum || !tam ? `Colpito ${name(R.po[x.b])}` : 'A vuoto',
      s: 'Guarda la TV.',
      ...(tam ? { d: [x.bum ? x.n : x.n + 1, x.n, x.bum ? 1 : 0, 'tamfermo'] } : {}),
    };
  const d = tam ? { d: [R.tam[k].n, R.tam[k].n - 1, 0, R.p === 'gira' ? 'tamruota' : 'tamprima'] } : {};
  if (x.ok || R.p === 'gira') return { ...base, t: R.p === 'gira' ? '…' : 'Pronto', s: 'Guarda la TV.', ...d };
  if (x.b == null)
    return {
      ...base,
      t: 'A chi spari?',
      s: tam ? `${Bugia.rischio(R.tam[k].n)}: se parte, è fuori.` : 'Chi scegli perde una vita.',
      b: bugMira(R, k).map(j => ['bugM', `${k}|${j}`, name(R.po[j]), '']),
      tu: 1,
    };
  return {
    ...base,
    ...d,
    t: 'Tocca a te',
    s: `${Bugia.rischio(R.tam[k].n)}.`,
    b: [['bugT', k, 'Premi il grilletto', 'pri']],
    tu: 1,
  };
};
/* le scelte in comune */
const bugOpzSq = g => {
  const n = here().length,
    q = G[g].quanti();
  return [
    ...(n > 3
      ? [
          [
            'Come si gioca',
            bugSq(g) ? 'Le squadre si alternano, vince l’ultima con qualcuno in piedi' : 'Ognuno per sé, vince l’ultimo in piedi',
            segT(g, 'sq', [
              [0, 'Ognuno per sé'],
              [1, 'A squadre'],
            ]),
          ],
        ]
      : []),
  ].concat(
    bugSq(g)
      ? []
      : [
          inFondo([
            'Al tavolo',
            q < n ? `Gli altri ${n - q} fanno il tifo e poi entrano` : 'Giocate tutti',
            `<button class="tondo" data-a="tavS" data-v="${g}|n|${q - 1}" ${q < 3 ? 'disabled' : ''} aria-label="Uno in meno">${ico('minus')}</button><b class="quanti">${q}</b><button class="tondo" data-a="tavS" data-v="${g}|n|${q + 1}" ${q >= bugMax() ? 'disabled' : ''} aria-label="Uno in più">${ico('plus')}</button>`,
          ]),
        ],
  );
};
const bugOpzDu = g => [
  'Chi può dubitare',
  sceltaT(g, 'du') ? 'Qualunque avversario, il primo che tocca «Bugiardo!»' : 'Solo chi gioca subito dopo, come nelle regole',
  segT(g, 'du', [
    [0, 'Chi viene dopo'],
    [1, 'Chiunque'],
  ]),
];
// un dubbio di chi non ha il telefono, quando può dubitare chiunque: lo dice a voce e si tocca qui
const bugVoci = (R, puo) => {
  const L = R.re.du ? bugVivi(R).filter(k => k !== R.t && sullaTv(R.po[k]) && puo(k)) : [];
  return L.length ? row(...L.map(k => btn('bugD', `${N(R.po[k])}: bugiardo!`, 'sm', k))) : '';
};
// correggere la partita: le vite, e chi è fuori può rientrare dalla mano dopo
const bugCorr = R =>
  R.s !== 'gioco' || !['tira', 'pena'].includes(R.p)
    ? []
    : R.po.flatMap((id, k) =>
        !bugVivo(R, k)
          ? [{ k: 'bugin', id, nome: name(id), sotto: 'È fuori', tasto: [1, 'Rimetti in gioco'] }]
          : R.re.pe === 't'
            ? []
            : [{ k: 'bugvi', id, v: R.vite[k], min: 1, max: R.re.meno ? 5 : 9, cosa: R.re.meno ? 'dadi' : 'vite' }],
      );
const bugCorrFa = (R, c, id, v) => {
  const k = seduto(R, id);
  if (k < 0 || R.s !== 'gioco') return;
  if (c === 'bugvi') {
    const prima = R.vite[k];
    if (!bugVivo(R, k) || !(v >= 1)) return;
    R.vite[k] = +v;
    return prima;
  }
  // 1 rientra, 0 (annullando) torna fuori
  if (!+v) {
    if (R.mani?.[k]?.length || R.dadi?.[k]?.length) return;
    R.morti.push(k);
    return 1;
  }
  R.morti = R.morti.filter(x => x !== k);
  R.vite[k] = 1;
  R.tam[k] = bugTam();
  return 0;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  bugT: k => bugPreme(S.R, +k),
  bugM: v => bugPreme(S.R, ...v.split('|').map(Number)),
  bugD: k => G[S.R.g].dubita?.(S.R, +k),
  bugR: () => S.R.s === 'fine' && start(S.R.g),
});
