// Gioco: L’oca ubriaca, un gioco dell’oca da bere a sorsi. Come è fatto un gioco: vedi js/tv/partita.js. Le caselle: js/testi/oca.js; il tabellone: js/giochi/oca-tavolo.js.
// R.ped le oche: { id di una persona o di una squadra, pos casella, salta turni da saltare, fila e posto turni fermi }. R.t di chi è il turno, R.chi chi tira.
// R.ord c’è solo mentre si decide l’ordine con i dadi: L i gruppi in fila (chi è pari sta insieme e ritira), v che cosa ha fatto ognuno.
// R.s: ordine (deciso, si legge), tira, tiro (i dadi volano), anda (l’oca cammina), casella (si legge), scegli (si sceglie un’altra oca), fine.
const OCA_FISSO = {
  50: { oca: [5, 14, 23, 32, 41], taxi: [6], after: [19], fila: [26], auto: [37], posto: [44], ex: [48], arrivo: [50] },
  30: { oca: [5, 14, 22], taxi: [6], after: [12], fila: [17], auto: [21], posto: [26], ex: [28], arrivo: [30] },
};
const OCA_VA = { 50: { taxi: 12, auto: 30, ex: 0 }, 30: { taxi: 10, auto: 16, ex: 0 } };
const OCA_COLORI = ['#ff6a58', '#4db8ff', '#3fc46a', '#fffaf0', '#b48aff', '#ff9636', '#2ecbc0', '#ff7fb8', '#ffe14d', '#c08a5a'];
const OCA_PERSONE = 10; // oltre, un’oca a testa sarebbe troppo lunga
const ocaTesta = () => here().length <= OCA_PERSONE && (S.oca.p || (here().length < 7 ? 'uno' : 'sq')) === 'uno';
const ocaMinuti = () => {
  const n = ocaTesta()
    ? here().length
    : S.teams.filter(t => team(t.id).length).length || Math.min(6, Math.ceil(here().length / 4));
  return Math.max(10, Math.round((Math.max(2, n) * (S.oca.n === 50 ? 3.6 : 2.2)) / 5) * 5);
};
/* CHE COSA AVETE DA BERE: S.oca.d le bevande scelte. Nessuna: solo le caselle che valgono sempre.
   Se no una casella su quattro parla di quelle scelte, divise in parti uguali. */
const OCA_BEVE = [
  ['birra', 'Birra'],
  ['vino', 'Vino'],
  ['cocktail', 'Cocktail'],
  ['super', 'Superalcolici'],
];
const ocaBeve = () => OCA_BEVE.map(x => x[0]).filter(x => S.oca.d?.includes(x)),
  ocaVa = i => !TESTI.oca[i].b || ocaBeve().includes(TESTI.oca[i].b),
  // con i soli superalcolici i sorsi delle altre caselle devono essere piccoli
  ocaPiano = x => ocaBeve().join() === 'super' && /sors/.test(x.t) && !x.b;
// una bevanda alla volta, a giro; con i superalcolici la casella dell'acqua c'è sempre
const ocaBevande = L => {
  const acqua = L.find(i => TESTI.oca[i].n === 'Acqua santa'),
    M = mix(ocaBeve()).map(b => L.filter(i => TESTI.oca[i].b === b && i !== acqua)),
    r = acqua == null || !ocaBeve().includes('super') ? [] : [acqua];
  while (M.some(x => x.length)) for (const x of M) if (x.length) r.push(x.shift());
  return r;
};
// le caselle: le speciali al loro posto, le altre a caso, mai due uguali di fila
const ocaTabellone = n => {
  const r = Array(n).fill(null),
    fissa = p => TESTI.oca.findIndex(x => x.p === p),
    max = { regola: n > 30 ? 4 : 3, muovi: n > 30 ? 6 : 4 };
  for (const [p, L] of Object.entries(OCA_FISSO[n])) for (const k of L) r[k - 1] = fissa(p);
  let L = mix(numeri(TESTI.oca).filter(i => !TESTI.oca[i].p));
  // quelle non ancora uscite stasera vengono prima
  const gia = (S.used.oca ||= []);
  L = [...L.filter(i => !gia.includes(i)), ...L.filter(i => gia.includes(i))];
  const libere = r.flatMap((x, k) => (x == null ? [k] : [])),
    B = ocaBevande(L),
    diB = new Set(mix(libere).slice(0, B.length ? Math.round(libere.length / 4) : 0));
  L = L.filter(i => !TESTI.oca[i].b);
  for (const k of libere) {
    const prima = TESTI.oca[r[k - 1]]?.k,
      dopo = r[k + 1] == null ? '' : TESTI.oca[r[k + 1]].k,
      va = i => ![prima, dopo].includes(TESTI.oca[i].k) && (max[TESTI.oca[i].k] ?? 99) > 0,
      P = diB.has(k) && B.some(va) ? B : L,
      i = P.splice(Math.max(0, P.findIndex(va)), 1)[0];
    r[k] = i;
    if (TESTI.oca[i].k in max) max[TESTI.oca[i].k]--;
  }
  return r;
};
const ocaDi = (R, id) => R.ped.find(p => p.id === id),
  // la casella che si sta leggendo: resta quella anche se intanto si corregge la posizione dell’oca
  ocaCas = R => (R.s === 'casella' && R.cas) || ocaDi(R, R.t).pos,
  ocaQui = R => TESTI.oca[R.tab[ocaCas(R) - 1]];
// chi c’è adesso: chi è andato via toglie l’oca, chi arriva parte alla pari con l’ultima
const ocaAllinea = R => {
  const L = (R.testa ? here() : S.teams.filter(t => team(t.id).length)).map(x => x.id),
    ultima = R.ped.length ? Math.min(...R.ped.map(p => p.pos)) : 0;
  R.ped = R.ped.filter(p => L.includes(p.id));
  for (const id of L)
    if (!ocaDi(R, id) && R.ped.length < (R.testa ? OCA_PERSONE : 15)) {
      // ogni oca ha un colore suo: le squadre il loro, le persone il primo libero
      const c = T(id)?.col || OCA_COLORI.find(c => !R.ped.some(p => p.c === c));
      R.ped.push({ id, c, pos: ultima });
    }
};
const ocaTocca = (R, id) => {
  R.t = id;
  R.chi = T(id) ? fair('oca', team(id)) : id;
  R.s = 'tira';
  R.cas = 0;
  R.catena = 0;
  R.ris = null;
};
/* chi comincia, con i dadi: tirano tutti, si mettono in fila e chi è pari ritira */
const ocaOrdSistema = R => {
  ocaAllinea(R);
  const L = R.ped.map(p => p.id);
  R.ord.L = R.ord.L.map(g => g.filter(i => L.includes(i))).filter(g => g.length);
  // chi arriva adesso parte per ultimo
  for (const i of L) if (!R.ord.L.flat().includes(i)) R.ord.L.push([i]);
};
const ocaOrdAvanti = R => {
  ocaOrdSistema(R);
  if (R.ped.length < 2) return start('oca');
  const { L, v } = R.ord,
    k = L.findIndex(g => g.length > 1);
  if (k < 0) {
    R.ped.sort((a, b) => L.findIndex(g => g[0] === a.id) - L.findIndex(g => g[0] === b.id));
    R.t = R.ped[0].id;
    R.chi = T(R.t) ? team(R.t)[0].id : R.t;
    R.s = 'ordine';
    return;
  }
  const chi = L[k].find(i => v[i] == null);
  if (chi) return ocaTocca(R, chi);
  const segno = S.oca.o === 'basso' ? 1 : -1,
    numeri = [...new Set(L[k].map(i => v[i]))].sort((a, b) => (a - b) * segno),
    gruppi = numeri.map(n => L[k].filter(i => v[i] === n)),
    pari = gruppi.filter(g => g.length > 1);
  L.splice(k, 1, ...gruppi);
  for (const i of pari.flat()) delete v[i];
  if (pari.length && !R.ord.tutti)
    say(`Pari: ${pari.length > 1 ? 'ritira chi ha lo stesso numero' : `${names(pari[0])} ritirano`}`);
  ocaOrdAvanti(R);
};
const ocaOrdLista = R =>
  `<div class="ocacorsa ${R.ped.length > 6 ? 'due2' : ''}">${R.ord.L.flat()
    .map((i, k) => {
      const p = ocaDi(R, i),
        usciti = R.ord.n?.[i] || [],
        fine = R.s === 'ordine',
        nota = fine ? usciti.join(', poi ') : usciti.length && R.ord.v[i] == null ? 'pari, ritira' : '';
      return p
        ? `<div class="${!fine && i === R.t ? 'tocca' : ''}" style="--h:${p.c}"><i></i><span class="g">${N(i)}</span>${nota && `<small>${nota}</small>`}<b>${fine ? `${k + 1}º` : (R.ord.v[i] ?? '')}</b></div>`
        : '';
    })
    .join('')}</div>`;
// a chi tocca dopo, se si va in fila: sul suo telefono c'è scritto di prepararsi
const ocaDopo = R => {
  const da = R.ped.findIndex(p => p.id === R.t),
    p = [...R.ped.slice(da + 1), ...R.ped.slice(0, da)].find(p => !p.salta && !p.fila);
  return R.ord ? null : p?.id;
};
const ocaProssimo = R => {
  if (R.ord) return ocaOrdAvanti(R);
  const dopoDi = Math.max(
    0,
    R.ped.findIndex(p => p.id === R.t),
  );
  const c = R.t;
  ocaAllinea(R);
  if (R.ped.length < 2) return start('oca');
  const da = ocaDi(R, c) ? R.ped.findIndex(p => p.id === c) + 1 : dopoDi,
    fermi = [];
  for (let k = 0; k < R.ped.length * 3; k++) {
    const p = R.ped[(da + k) % R.ped.length];
    if (p.salta || p.fila) {
      if (p.salta) p.salta--;
      else p.fila--;
      if (!fermi.includes(p.id)) fermi.push(p.id);
      continue;
    }
    if (fermi.length) say(`${names(fermi)} ${fermi.length > 1 ? 'saltano' : 'salta'} il turno`);
    return ocaTocca(R, p.id);
  }
  ocaTocca(R, R.ped[da % R.ped.length].id);
};
// una casella alla volta; all’arrivo si rimbalza indietro, se non si è scelto che basta arrivarci
const ocaVia = (R, da, n) => {
  const v = [];
  let d = Math.sign(n),
    p = da;
  for (let k = 0; k < Math.abs(n); k++) {
    if (p === R.n && d > 0) {
      if (S.oca.a === 'basta') break;
      d = -1;
    }
    if (p === 0 && d < 0) break;
    p += d;
    v.push(p);
  }
  return v;
};
// sposta una o più oche e poi fa succedere R.poi: 'casella' (si legge dove si è arrivati) o 'turno' (tocca a un altro)
const ocaVai = (R, L, poi) => {
  const m = L.filter(x => x.via.length && x.via.at(-1) !== ocaDi(R, x.id).pos).map(x => {
    const p = ocaDi(R, x.id);
    return { ...x, da: p.pos, dov: Oca.s && Oca.posti ? Oca.ferma(R, p) : null };
  });
  for (const x of m) {
    const p = ocaDi(R, x.id);
    p.pos = x.via.at(-1);
    p.fila = p.posto = 0; // chi viene spostato non è più in coda né al posto di blocco
  }
  R.poi = poi;
  R.cas = 0;
  R.s = 'anda';
  if (m.length) Oca.sposta(R, m, () => ocaPoi(R));
  else ocaPoi(R);
};
const ocaPoi = R => {
  // qualcuno può essere andato via mentre le oche camminavano
  ocaAllinea(R);
  if (R.ped.length < 2) return start('oca');
  if (!ocaDi(R, R.t)) return ocaProssimo(R);
  if (T(R.t) && !team(R.t).some(p => p.id === R.chi)) R.chi = fair('oca', team(R.t));
  return R.poi === 'casella' ? ocaArrivo(R) : R.poi === 'ancora' ? ocaTocca(R, R.t) : ocaProssimo(R);
};
const ocaArrivo = R => {
  const p = ocaDi(R, R.t);
  // chi era in fila per il bagno è libero appena arriva un altro
  R.ped.forEach(x => {
    if (x !== p && x.pos === p.pos && x.fila) x.fila = 0;
  });
  if (p.pos === R.n) {
    R.s = 'fine';
    give([p.id], 3);
    vittoria();
    return;
  }
  if (p.pos === 0) return ocaProssimo(R);
  // chi si fa raggiungere va dove era l'altro prima di tirare (una volta per tiro)
  const q = S.oca.s && R.da != null && R.da !== p.pos ? R.ped.filter(x => x !== p && x.pos === p.pos) : [],
    da = R.da;
  R.da = null;
  if (q.length) {
    say(`${names(q.map(x => x.id))} ${q.length > 1 ? 'vanno' : 'va'} al posto di ${name(p.id)}`);
    return ocaVai(
      R,
      q.map(x => ({ id: x.id, via: [da], volo: 1 })),
      'casella',
    );
  }
  R.s = 'casella';
  R.cas = p.pos;
  R.fermi = 0;
  beep(620, 0.1);
};
const ocaChi = R =>
  T(R.t)
    ? `<b style="--n:${largaParola(N(R.chi))}">${N(R.chi)}</b><small>per la squadra ${N(R.t)}</small>`
    : `<small>Tocca a</small><b style="--n:${largaParola(N(R.t))}">${N(R.t)}</b>`;
const ocaCorsa = R =>
  `<div class="ocacorsa ${R.ped.length > 6 ? 'due2' : ''}">${[...R.ped]
    .sort((a, b) => b.pos - a.pos)
    .map(
      p =>
        `<div class="${p.id === R.t ? 'tocca' : ''}" style="--h:${p.c}"><i></i><span class="g">${N(p.id)}${p.salta || p.fila || p.posto ? `<small>${p.posto ? 'serve un pari' : 'salta il turno'}</small>` : ''}</span><b>${p.pos}</b></div>`,
    )
    .join('')}</div>`;
const ocaCarta = R => {
  const x = ocaQui(R),
    t = OCA_TIPI[x.k];
  if (R.fermi)
    return `<div class="ocacarta" style="--h:${ocaColore(x)}"><span class="tipo">${ico('ban')}Posto di blocco</span><p class="big l">${R.ris} è dispari</p><p class="t">${N(R.chi)} non si muove. Serve un numero pari.</p></div>`;
  return `<div class="ocacarta" style="--h:${ocaColore(x)}"><span class="tipo">${ico(ocaIcona(x))}${ocaCas(R)}, ${t[2]}</span><p class="big l">${esc(x.n)}</p><p class="t">${esc(x.t)}</p>${ocaPiano(x) ? '<p class="alt"><b>Superalcolici</b>sorsi piccoli</p>' : ''}${x.alt ? `<p class="alt"><b>Se non bevi</b>${esc(x.alt)}</p>` : ''}</div>`;
};
G.oca = {
  n: 'L’oca ubriaca',
  sub: 'Dadi, caselle e sorsi',
  min: 2,
  ic: 'bird',
  c: '#0a8ca0',
  cerca: 'gioco dell’oca drago alcolico bere dadi tabellone caselle',
  tv: 'Il gioco dell’oca, con le caselle fatte per chi beve.',
  crediti: 'Ispirato al Gioco del Drago di Movimento 5 Litri.',
  how: [
    'A turno si tirano i dadi, dal telefono o qui, e la propria oca avanza sul tabellone.',
    'Ogni casella dice che cosa succede: si beve, si fa bere, ci si sfida, si confessa. Le caselle cambiano a ogni partita, e se dite che cosa avete da bere parlano anche di quello.',
    'Si beve a sorsi, mai alla goccia. Chi non beve usa una bibita o fa quello che dice «Se non bevi». Chi guida non beve.',
    'Sull’oca si rifanno gli stessi passi. Se una casella vi sposta, quella dove arrivate non conta.',
    'Una regola nuova resta scritta e vale finché non ne arriva un’altra.',
    'Vince chi arriva all’ultima casella con il numero esatto: chi lo supera torna indietro. Negli ultimi 6 passi si tira un dado solo. Se volete fare prima, scegliete che basta arrivarci.',
    'Chi vince prende 3 punti in classifica, anche per tutta la sua squadra.',
  ],
  opz: () => [
    [
      'Che cosa avete da bere?',
      ocaBeve().length ? 'Il tabellone parla anche di questo' : 'Toccate tutto quello che c’è, oppure niente',
      `<div class="seg">${OCA_BEVE.map(([v, t]) => `<button data-a="ocaD" data-v="${v}" aria-pressed="${ocaBeve().includes(v)}">${t}</button>`).join('')}</div>`,
    ],
    [
      'Le oche',
      ocaTesta() ? 'Ognuno ha la sua' : 'Una per squadra, tira ogni volta una persona diversa',
      seg(
        'ocaP',
        [
          ['uno', 'Una a testa'],
          ['sq', 'A squadre'],
        ],
        ocaTesta() ? 'uno' : 'sq',
      ),
    ],
    [
      'Chi comincia',
      {
        '': 'L’ordine lo decide il sito',
        alto: 'Tirate tutti i dadi: comincia il numero più alto',
        basso: 'Tirate tutti i dadi: comincia il numero più basso',
      }[S.oca.o || ''],
      seg(
        'ocaO',
        [
          ['', 'A caso'],
          ['alto', 'Il più alto'],
          ['basso', 'Il più basso'],
        ],
        S.oca.o || '',
      ),
    ],
    [
      'Il tabellone',
      `Circa ${ocaMinuti()} minuti`,
      seg(
        'ocaN',
        [
          [30, 'Corto, 30'],
          [50, 'Normale, 50'],
        ],
        S.oca.n,
      ),
    ],
    [
      'L’arrivo',
      S.oca.a === 'basta' ? 'Vince chi ci arriva o lo supera' : 'Serve il numero giusto, chi lo supera torna indietro',
      seg(
        'ocaA',
        [
          ['', 'Numero esatto'],
          ['basta', 'Basta arrivarci'],
        ],
        S.oca.a,
      ),
    ],
    [
      'Se raggiungi un’altra oca',
      S.oca.s ? 'Lei va dove eri tu prima di tirare' : 'State insieme sulla stessa casella',
      seg(
        'ocaR',
        [
          [0, 'Niente'],
          [1, 'Vi scambiate'],
        ],
        S.oca.s,
      ),
    ],
  ],
  init: R => {
    R.testa = ocaTesta();
    if (!R.testa && pronte().length < 2) {
      makeTeams(Math.max(2, Math.min(6, Math.ceil(here().length / 4))));
      say('Squadre fatte a caso');
    }
    R.n = S.oca.n;
    R.tab = ocaTabellone(R.n);
    R.ped = [];
    ocaAllinea(R);
    R.ped = mix(R.ped);
    R.spin = 0;
    if (S.oca.o && R.ped.length > 1) {
      R.ord = { L: [R.ped.map(p => p.id)], v: {} };
      ocaOrdAvanti(R);
    } else ocaTocca(R, R.ped[0].id);
  },
  view: R => {
    const p = ocaDi(R, R.t),
      due = ocaDadi(R),
      reg =
        R.reg == null
          ? ''
          : `<div class="ocaregola">${ico('gavel')}<p><b>${esc(TESTI.oca[R.reg].n)}</b>${esc(TESTI.oca[R.reg].t.replace('Nuova regola: ', '')).replace(/^./, c => c.toUpperCase())}</p></div>`;
    let lato = '';
    if (R.s === 'ordine')
      lato = `<div class="ocaturno">${T(R.t) ? '' : av(R.t)}<p><small>${T(R.t) ? 'Comincia la squadra' : 'Comincia'}</small><b style="--n:${largaParola(N(R.t))}">${N(R.t)}</b></p></div>${ocaOrdLista(R)}${btn('ocaI', 'Si comincia', 'pri grande')}`;
    else if (R.ord)
      lato = `${mid(`Chi comincia? ${S.oca.o === 'basso' ? 'Il numero più basso' : 'Il numero più alto'}`, 'mu')}<div class="ocaturno">${T(R.t) ? av(R.chi) : av(R.t)}<p>${ocaChi(R)}</p></div>${R.s === 'tira' ? row(btn('ocaL', ico('dices') + 'Tira i dadi', 'pri grande'), btn('ocaU', 'Tira per tutti')) : '<p class="big ocaris">&nbsp;</p>'}${ocaOrdLista(R)}`;
    else if (R.s === 'fine')
      lato = `${mid('Ha vinto', 'mu')}<p class="big vince" style="--n:${largaParola(N(R.t))}">${N(R.t)}</p>${mid('Dà dieci sorsi, massimo tre a persona')}${ocaCorsa(R)}${again('Altra partita')}`;
    else if (R.s === 'casella') {
      const x = ocaQui(R);
      lato = `${ocaCarta(R)}${
        x.chi === 'altro' || x.m === 'scambio'
          ? `${mid('Chi scegli?')}${pick(
              R.ped.filter(q => q.id !== R.t),
              'ocaS',
              [],
            )}`
          : row(
              btn('ocaF', x.m === 'ancora' && !R.fermi ? 'Tira ancora' : 'Avanti', 'pri grande'),
              x.p || R.fermi ? '' : btn('ocaC', ico('shuffle') + 'Un’altra'),
            )
      }`;
    } else
      lato = `<div class="ocaturno">${T(R.t) ? av(R.chi) : av(R.t)}<p>${ocaChi(R)}</p></div>${
        R.s === 'tira'
          ? `${btn('ocaL', ico('dices') + (due > 1 ? 'Tira i dadi' : 'Tira il dado'), 'pri grande')}${p.posto ? mid('Serve un numero pari', 'mu') : R.n - p.pos < 7 && S.oca.a !== 'basta' ? mid(`Serve ${R.n - p.pos} giusto`, 'mu') : ''}`
          : `<p class="big ocaris">${R.s === 'anda' && R.ris ? R.ris : '&nbsp;'}</p>`
      }${reg}${ocaCorsa(R)}`;
    return `<div class="oca"><div class="ocacampo" id="ocaCampo"></div><div class="ocalato">${lato}</div></div>`;
  },
  // senza TV: il percorso, dove sono tutti e che cosa dice la casella
  tavola: (R, id) => {
    if (R.ord || R.s === 'ordine' || !R.ped.length) return null;
    const mappa = [
      [
        'pista',
        R.tab.map(i => ocaSegno(TESTI.oca[i])).join(''),
        R.ped.map(p => [p.pos, P(p.id) ? Tavola.faccia(p.id) : 0, p.c, p.id === R.t ? 1 : 0]),
      ],
      [
        'punti',
        [...R.ped]
          .sort((a, b) => b.pos - a.pos)
          .map(p => [
            name(p.id),
            String(p.pos),
            p.c,
            p.id === R.t ? 1 : 0,
            p.posto ? 'serve un pari' : p.salta || p.fila ? 'salta il turno' : '',
          ]),
      ],
    ];
    if (R.s === 'fine') return [['vince', 'Ha vinto', name(R.t), []], ['p', 'Dà dieci sorsi, massimo tre a persona'], ...mappa];
    if (R.s === 'casella') {
      const x = ocaQui(R);
      if (id === (tel(R.chi) ? R.chi : '')) return mappa.slice(1); // la casella ce l'ha già davanti
      if (R.fermi) return [['t', `${R.ris} è dispari`], ['p', `${name(R.chi)} non si muove. Serve un numero pari.`], ...mappa];
      return [
        [
          'carta',
          [
            ['m', `${ocaCas(R)}, ${OCA_TIPI[x.k][2]}`],
            ['t', x.n],
            ['p', x.t],
            ...(x.alt ? [['m', `Se non bevi: ${x.alt}`]] : []),
          ],
        ],
        ...mappa,
      ];
    }
    return [
      ...(R.s === 'anda' && R.ris ? [['t', String(R.ris)]] : []),
      ...mappa,
      ...(R.reg == null ? [] : [['m', `${TESTI.oca[R.reg].n}: ${TESTI.oca[R.reg].t.replace('Nuova regola: ', '')}`]]),
    ];
  },
  dopo: R => {
    Oca.monta(R);
    // pagina ricaricata mentre qualcosa si muoveva: si va dritti alla fine
    if (R.s === 'tiro' && !Oca.occupato() && !Oca.salto)
      Oca.salto = setTimeout(
        () => ((Oca.salto = 0), S.R === R && R.s === 'tiro' && !Oca.occupato() && (ocaTirato(R), render({}))),
        1200,
      );
    if (R.s === 'anda' && !Oca.occupato() && !Oca.salto)
      Oca.salto = setTimeout(
        () => ((Oca.salto = 0), S.R === R && R.s === 'anda' && !Oca.occupato() && (ocaPoi(R), render({}))),
        1200,
      );
  },
  stessa: { ordine: 'corsa', tiro: 'corsa', tira: 'corsa', anda: 'corsa', casella: 'corsa' },
  mio: (R, id) => (R.s === 'fine' ? finita([ocaDi(R, R.t).id], R.testa ? id : P(id)?.team) : null),
  tel: (R, id) => {
    const p = ocaDi(R, R.testa ? id : P(id)?.team);
    if (R.s === 'fine' || !p) return null;
    if (R.s === 'ordine')
      return {
        v: 'attesa',
        t: `Comincia ${name(R.t)}`,
        s: `${R.testa ? 'Tu sei' : 'Voi siete'} al numero ${R.ped.indexOf(p) + 1} di ${R.ped.length}.`,
      };
    if (id !== R.chi)
      return {
        v: 'attesa',
        t: `Tocca a ${name(R.chi)}`,
        s: R.ord
          ? 'Si tira per decidere chi comincia.'
          : R.testa && ocaDopo(R) === id
            ? 'Poi tocca a te: preparati.'
            : p.pos
              ? `${R.testa ? 'La tua oca è' : 'La vostra oca è'} alla casella ${p.pos} di ${R.n}.`
              : 'Guarda la TV.',
      };
    if (R.s === 'tira')
      return {
        v: 'parola',
        k: `oc${R.id}.${R.t}.${p.pos}.${R.giri || 0}`,
        t: 'Tocca a te',
        w: ocaDadi(R) > 1 ? 'Tira i dadi' : 'Tira il dado',
        s: R.ord
          ? `Per decidere chi comincia: ${S.oca.o === 'basso' ? 'vince il numero più basso' : 'vince il numero più alto'}.`
          : p.posto
            ? 'Serve un numero pari.'
            : p.pos
              ? `Sei alla casella ${p.pos} di ${R.n}.`
              : `Sei alla partenza. Si arriva alla ${R.n}.`,
        b: [['ocaL', '', 'Tira', 'pri grande']],
      };
    if (R.s !== 'casella') return { v: 'attesa', t: 'Guarda la TV', s: 'La tua oca si muove.' };
    const x = ocaQui(R),
      scelta = !R.fermi && (x.chi === 'altro' || x.m === 'scambio');
    return {
      v: scelta ? 'guida' : 'parola',
      k: `oc${R.id}.${R.t}.${p.pos}.${R.giri || 0}c`,
      t: R.fermi ? 'Posto di blocco' : x.n,
      ...(scelta
        ? {
            fai: x.t,
            na: 'ocaS',
            nomi: R.testa ? 1 : 0,
            o: R.ped.filter(q => q.id !== R.t).map(q => [q.id, name(q.id)]),
            sel: [],
          }
        : {
            w: R.fermi ? `${R.ris} è dispari: non ti muovi` : x.t,
            s: x.alt && !R.fermi ? `Se non bevi: ${x.alt[0].toLowerCase()}${x.alt.slice(1)}` : '',
            b: [['ocaF', '', 'Avanti', 'pri']],
          }),
      lib: 1,
    };
  },
  fa: R => (R.s !== 'tira' ? '' : ocaDadi(R) > 1 ? 'tira i dadi' : 'tira il dado'),
  suo: R => (R.s === 'casella' ? [[R.chi, 'ocaC']] : []),
  // js/tv/correggi.js: spostare le oche, far ripartire chi è fermo, dare il turno a un altro. All’arrivo si va solo con i dadi
  corrNota: 'Il numero è la casella.',
  corr: R =>
    R.ord || !['tira', 'casella'].includes(R.s)
      ? []
      : R.ped.map(p => ({
          k: 'pos',
          id: p.id,
          v: p.pos,
          min: 0,
          max: R.n - 1,
          cosa: 'casella',
          sotto: [
            p.id === R.t && 'è il suo turno',
            (p.salta || p.fila) && 'salta il turno',
            p.posto && 'fermo al posto di blocco',
          ]
            .filter(Boolean)
            .join(', ')
            .replace(/^./, c => c.toUpperCase()),
          altro: [
            R.s === 'tira' && p.id !== R.t && ['turno', '-', p.id, 'Fai tirare adesso'],
            (p.salta || p.fila || p.posto) && ['fermo', p.id, '0,0,0', 'Non è più fermo'],
          ].filter(Boolean),
        })),
  corrFa: (R, k, id, v) => {
    if (Oca.occupato() || R.ord || !['tira', 'casella'].includes(R.s)) return;
    if (k === 'turno') {
      const prima = R.t;
      if (R.s !== 'tira' || !ocaDi(R, v)) return;
      ocaTocca(R, v);
      return prima;
    }
    const p = ocaDi(R, id);
    if (!p) return;
    if (k === 'fermo') {
      const prima = [p.salta || 0, p.fila || 0, p.posto || 0].join();
      [p.salta, p.fila, p.posto] = v.split(',').map(Number);
      return prima;
    }
    const prima = p.pos;
    p.pos = Math.max(0, Math.min(R.n - 1, +v));
    R.giri = (R.giri || 0) + 1; // sul telefono la schermata riparte con la casella giusta
    return prima;
  },
  // la serata diventa Soft: si cambiano le caselle che non vanno più bene
  pulisci: R => {
    R.tab.forEach((i, k) => {
      if (!adatta(TESTI.oca[i])) ocaAltra(R, k);
    });
    if (R.reg != null && !adatta(TESTI.oca[R.reg])) R.reg = null;
  },
  uscito: R => {
    if (R.s === 'fine') return;
    const c = R.t;
    if (Oca.occupato()) return;
    if (R.s === 'ordine') return ocaOrdAvanti(R);
    ocaAllinea(R);
    if (R.ord) ocaOrdSistema(R);
    if (R.ped.length < 2) return start('oca');
    if (!ocaDi(R, c)) ocaProssimo(R);
    else if (T(c) && !team(c).some(p => p.id === R.chi)) R.chi = fair('oca', team(c));
  },
};
const ocaDadi = R => (R.n - ocaDi(R, R.t).pos < 7 ? 1 : 2);
const ocaAltra = (R, k) => {
  const x = TESTI.oca[R.tab[k]],
    L = numeri(TESTI.oca).filter(
      i => TESTI.oca[i].k === x.k && (TESTI.oca[i].b || '') === (x.b || '') && !TESTI.oca[i].p && ocaVa(i) && !R.tab.includes(i),
    );
  // della stessa bevanda non ce n'è più: va bene una qualsiasi
  if (!L.length && x.b)
    L.push(...numeri(TESTI.oca).filter(i => TESTI.oca[i].k === x.k && !TESTI.oca[i].p && !TESTI.oca[i].b && !R.tab.includes(i)));
  if (L.length) R.tab[k] = L[rnd(L.length)];
};
const ocaTirato = R => {
  if (R.ord) {
    if (ocaDi(R, R.t)) {
      R.ord.v[R.t] = R.d[0] + R.d[1];
      ((R.ord.n ||= {})[R.t] ||= []).push(R.ord.v[R.t]);
    }
    return ocaOrdAvanti(R);
  }
  const p = ocaDi(R, R.t);
  if (!p) return ocaProssimo(R);
  R.ris = R.d.reduce((a, x) => a + x, 0);
  if (p.posto) {
    p.posto--;
    if (R.ris % 2 && p.posto) {
      R.s = 'casella';
      R.cas = p.pos;
      R.fermi = 1;
      return;
    }
    p.posto = 0;
  }
  R.da = p.pos;
  ocaVai(R, [{ id: p.id, via: ocaVia(R, p.pos, R.ris) }], 'casella');
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  ocaP: v => {
    if (v === 'uno' && here().length > OCA_PERSONE)
      return say(`Una a testa fino a ${OCA_PERSONE} persone: in ${here().length} si gioca a squadre`);
    S.oca.p = v;
  },
  ocaN: v => {
    S.oca.n = +v;
  },
  ocaO: v => (S.oca.o = v),
  ocaA: v => (S.oca.a = v),
  ocaR: v => {
    S.oca.s = +v;
  },
  ocaD: v => {
    S.oca.d = ocaBeve();
    toggle(S.oca.d, v);
  },
  // chi non ha voglia di tirare uno per uno: escono subito tutti i numeri che mancano, pari compresi
  ocaU: () => {
    const R = S.R;
    if (R.g !== 'oca' || !R.ord || R.s !== 'tira') return;
    R.ord.tutti = 1;
    for (let k = 0; k < 500 && R.ord && R.s === 'tira'; k++) {
      R.d = dadiTira(2);
      ocaTirato(R);
    }
  },
  ocaI: () => {
    const R = S.R;
    if (R.g !== 'oca' || R.s !== 'ordine') return;
    R.ord = null;
    ocaTocca(R, R.ped[0].id);
  },
  ocaL: () => {
    const R = S.R;
    if (R.g !== 'oca' || R.s !== 'tira') return;
    R.d = dadiTira(ocaDadi(R));
    R.ris = null;
    R.giri = (R.giri || 0) + 1;
    R.s = 'tiro';
    Oca.lancia(R, R.d, () => ocaTirato(R));
  },
  ocaC: () => {
    const R = S.R;
    ocaAltra(R, ocaCas(R) - 1);
  },
  // la casella è letta: succede quello che dice
  ocaF: () => {
    const R = S.R;
    if (R.g !== 'oca' || R.s !== 'casella') return;
    const p = ocaDi(R, R.t),
      i = R.tab[ocaCas(R) - 1],
      x = TESTI.oca[i],
      va = OCA_VA[R.n][x.p];
    (S.used.oca ||= []).includes(i) || S.used.oca.push(i);
    if (R.fermi) return (ocaProssimo(R), 0);
    if (x.k === 'regola') R.reg = i;
    if (x.p === 'after') p.salta = 1;
    if (x.p === 'fila') p.fila = 2;
    if (x.p === 'posto') p.posto = 2;
    if (va != null) return (ocaVai(R, [{ id: p.id, via: ocaVia(R, p.pos, va - p.pos) }], 'turno'), 0);
    if (x.p === 'oca' && R.catena < 3) {
      R.catena++;
      return (ocaVai(R, [{ id: p.id, via: ocaVia(R, p.pos, R.ris) }], 'casella'), 0);
    }
    if (x.m === 'ancora') return (ocaTocca(R, p.id), 0);
    if (x.chi === 'altri')
      return (
        ocaVai(
          R,
          R.ped.filter(q => q !== p).map(q => ({ id: q.id, via: ocaPassi(R, q, x.m) })),
          'turno',
        ),
        0
      );
    if (x.k === 'muovi' && +x.m) return (ocaVai(R, [{ id: p.id, via: ocaPassi(R, p, x.m) }], 'turno'), 0);
    ocaProssimo(R);
  },
  ocaS: id => {
    const R = S.R;
    if (R.g !== 'oca' || R.s !== 'casella') return;
    const p = ocaDi(R, R.t),
      q = ocaDi(R, id),
      x = ocaQui(R);
    if (!q || q === p) return;
    if (x.m === 'scambio')
      ocaVai(
        R,
        [
          { id: p.id, via: [q.pos], volo: 1 },
          { id: q.id, via: [p.pos], volo: 1 },
        ],
        'turno',
      );
    else ocaVai(R, [{ id: q.id, via: ocaPassi(R, q, x.m) }], 'turno');
  },
});
// spostati da una casella non si arriva mai alla fine: quella si conquista con i dadi
const ocaPassi = (R, p, m) => ocaVia(R, p.pos, Math.max(-p.pos, Math.min(R.n - 1 - p.pos, m)));
