// Gioco: Slot. Ognuno punta dal telefono su un simbolo, poi la macchina gira sulla TV. Come è fatto un gioco: vedi js/tv/partita.js.
// Due modi (S.slot.m): 'uno', ognuno il suo giro, a turno, oppure 'tutti', la macchina gira una volta sola per tutti.
// Simboli, rulli e vincite: js/comune/slot.js. La macchina che gira: js/giochi/slot-macchina.js.
// R.s: punta, leva (la tira uno a turno), gira (si fermano due rulli), terzo (chi può incassa o rischia), ferma (il terzo rullo), esito,
// conta (solo con R.uno: hanno girato tutti, la classifica del giro), fine.
// R.uno: ognuno il suo giro. R.coda chi deve ancora girare, il primo è di turno; R.gi quante volte si è girato, R.in quanti girano in questo giro.
// R.gio le puntate { chi: [simbolo, punti] }, R.f dove si ferma ogni rullo, R.ul l'ultima fermata vista, R.cash chi ha incassato e quanto,
// R.pt i punti di ognuno, R.vin quanto è tornato a ognuno in questo giro, R.secchi chi è ripartito dal minimo.
const slotCasella = (r, f) => Slot.RULLI[r][f];
// quante volte è uscito un simbolo nei primi n rulli
const slotUsciti = (R, s, n) => R.f.slice(0, n).filter((f, r) => slotCasella(r, f) === s).length;
const slotHa = (R, i) => R.pt[i] ?? Slot.PARTENZA;
const slotGioca = R => Object.keys(R.gio || {}).filter(i => P(i));
// per chi sta girando la macchina: uno solo, o tutti quelli che hanno puntato
const slotOra = R => (R.uno ? slotGioca(R).filter(i => i === R.coda[0]) : slotGioca(R));
// i punti che si possono puntare: 10, 20, 50 oppure tutto
const slotPuntate = ha => [...Slot.PUNTATE.filter(n => n < ha), ha];
// quella proposta: come l'ultima volta, se si può; chi aveva puntato tutto riparte da 20
const slotSolita = (R, i) => {
  const L = slotPuntate(slotHa(R, i)),
    p = R.pri[i]?.[1];
  return L.includes(p) && Slot.PUNTATE.includes(p) ? p : 20;
};
const slotVoce = R => R.man || chiVota(R.b).find(i => !tel(i) && !(i in R.b.v));
const slotGiro = R => {
  here().forEach(p => (R.pt[p.id] ??= Slot.PARTENZA));
  Object.assign(R, { s: 'punta', gio: null, f: null, cash: {}, vin: {}, secchi: [], quota: null, ps: [], coda: [] });
  apriVoto(R, { t: `Giro ${R.q + 1} di ${R.di}`, who: here(), type: 'slot' });
};
// chi tira la leva: uno di quelli che hanno puntato, a turno
const slotLeva = R => {
  if (R.uno) {
    R.coda = R.coda.filter(i => P(i) && !P(i).off);
    if (R.coda.length) Object.assign(R, { s: 'leva', ps: [R.coda[0]], f: null, gi: R.gi + 1 });
    else Object.assign(R, { s: 'conta', ps: [] });
    return;
  }
  const w = slotGioca(R).filter(i => !P(i).off),
    L = w.length ? w : here().map(p => p.id),
    min = Math.min(...L.map(i => R.tiri[i] || 0)),
    chi = mix(L.filter(i => (R.tiri[i] || 0) === min))[0];
  R.tiri[chi] = (R.tiri[chi] || 0) + 1;
  Object.assign(R, { s: 'leva', ps: [chi] });
};
const slotTira = R => {
  if (R.s !== 'leva') return;
  // ogni rullo si ferma su una delle sue 20 caselle, tutte con la stessa probabilità
  Object.assign(R, { s: 'gira', ps: [], f: Slot.RULLI.map(L => rnd(L.length)) });
  Macchina.leva();
};
// due rulli fermi: chi ha già il suo simbolo può incassare subito quello che la puntata vale in media, oppure rischiare
const slotDue = R => {
  const who = slotOra(R).filter(i => !P(i).off && slotUsciti(R, R.gio[i][0], 2));
  if (!who.length) return void (R.s = 'ferma');
  R.s = 'terzo';
  apriVoto(R, { t: 'Incassi o rischi?', who: who.map(P), type: 'slotk' });
  R.b.corre = 1;
  clock(Math.min(45, 10 + 6 * who.filter(i => !tel(i)).length));
};
const slotOfferta = (R, i) => Slot.incasso(R.gio[i][0], slotUsciti(R, R.gio[i][0], 2), R.gio[i][1]);
// il terzo rullo è fermo: si pagano le puntate
const slotConti = R => {
  if (R.s !== 'ferma') return;
  for (const i of slotOra(R)) {
    const [s, p] = R.gio[i];
    R.vin[i] = R.cash[i] ?? Slot.paga(s, slotUsciti(R, s, 3), p);
    R.pt[i] += R.vin[i] - p;
    if (R.pt[i] < Slot.MINIMO) {
      R.pt[i] = Slot.MINIMO;
      R.secchi.push(i);
    }
  }
  Object.assign(R, { s: 'esito', ul: R.f });
  const tris = slotFesta(R);
  if (tris) festa();
  tris ? jingle() : slotOra(R).some(i => R.vin[i] > R.gio[i][1]) ? good() : beep(220, 0.3, 'sine', 0.2);
};
const slotTris = R => {
  const [a, b, c] = R.f.map((f, r) => slotCasella(r, f));
  return a === b && b === c ? a : null;
};
// si fa festa a un tris; se gira uno solo, soltanto quando è il suo simbolo
const slotFesta = R => {
  const s = slotTris(R);
  return s != null && (!R.uno || R.gio[R.coda[0]]?.[0] === s);
};
const slotAvanti = R => {
  if (R.uno && R.s === 'esito') {
    R.coda.shift();
    return slotLeva(R);
  }
  if (R.s !== 'esito' && R.s !== 'conta') return;
  if (R.q + 1 >= R.di) return premia(R);
  R.q++;
  slotGiro(R);
};
const slotBeve = R => {
  if (R.uno) {
    const [io] = R.coda;
    if (S.slot.b === 'secco' && R.secchi.includes(io)) return { chi: [io], t: 'a secco: un sorso, e si riparte da 20' };
    if (S.slot.b === 'tris' && slotFesta(R))
      return { chi: here().flatMap(p => (p.id === io ? [] : [p.id])), t: 'un sorso: il tris non è vostro' };
    return { chi: [], t: '' };
  }
  if (S.slot.b === 'secco') return { chi: R.secchi.filter(P), t: 'a secco: un sorso, e si riparte da 20' };
  const s = slotTris(R);
  if (S.slot.b === 'tris' && s != null)
    return { chi: slotGioca(R).filter(i => R.gio[i][0] !== s), t: 'un sorso: il tris non era vostro' };
  return { chi: [], t: '' };
};
/* il tabellone: un simbolo per riga, quanto rende e chi ci ha puntato */
const slotSegno = n => (n > 0 ? '+' : n < 0 ? '−' : '') + (n ? Slot.numero(Math.abs(n)) : 'pari');
// accanto alla faccia: quanto ha puntato, poi com'è andata
const slotMesso = (R, i) => {
  const p = R.gio[i][1],
    fatto = R.uno && i in R.vin,
    n = R.vin[i] - p;
  return `<span class="${fatto ? (n > 0 ? 'preso' : n < 0 ? 'perso' : '') : i in R.cash ? 'preso' : ''} ${R.uno && i === R.coda[0] ? 'ora' : ''}">${av(i)}<small>${fatto ? slotSegno(n) : Slot.numero(R.cash[i] ?? p)}</small></span>`;
};
const slotRiga = (R, s) => {
  const x = Slot.SIMBOLI[s],
    voce = R.b?.type === 'slot' && slotVoce(R),
    // per primo chi sta girando, poi chi deve ancora girare
    peso = i => (R.uno ? (R.coda.indexOf(i) + R.in + 1) % (R.in + 1) : 0),
    chi =
      R.s === 'punta'
        ? []
        : slotGioca(R)
            .filter(i => R.gio[i][0] === s)
            .sort((a, b) => peso(a) - peso(b)),
    sua = !R.uno || R.gio?.[R.coda[0]]?.[0] === s,
    visti = R.f && sua ? slotUsciti(R, s, { gira: 0, terzo: 2, ferma: 2 }[R.s] ?? 3) : 0,
    max = 4,
    dentro = `${Slot.figura(s)}<b class="nome">${x.n}</b><span class="rende ${visti === 2 ? 'si' : ''}"><small>2 uguali</small><b>×${Slot.volte(x.due)}</b></span><span class="rende ${visti === 3 ? 'si' : ''}"><small>3 uguali</small><b>×${Slot.volte(x.tre)}</b></span>${
      R.s === 'punta'
        ? ''
        : `<span class="messi">${chi
            .slice(0, max)
            .map(i => slotMesso(R, i))
            .join('')}${chi.length > max ? `<small>+${chi.length - max}</small>` : ''}</span>`
    }`;
  return voce
    ? `<button class="rigasl" data-a="slotP" data-v="${s}" aria-label="${N(voce)} punta ${x.su}">${dentro}</button>`
    : `<div class="rigasl ${R.uno && R.s !== 'punta' ? (sua ? (visti > 1 ? 'accesa' : 'sua') : '') : visti > 1 ? 'accesa' : visti ? 'mezza' : R.f && R.s !== 'gira' ? 'spenta' : ''}">${dentro}</div>`;
};
// a che punto si è: con un giro a testa anche chi viene dopo
const slotDove = R => {
  const dopo = R.uno && !['punta', 'conta'].includes(R.s) && R.coda.slice(1).find(i => P(i) && !P(i).off);
  return `Giro ${R.q + 1} di ${R.di}${dopo ? `, poi tocca a <b>${N(dopo)}</b>` : ''}`;
};
// i nomi si dicono solo se sono pochi e ci stanno su una riga
const slotNomi = (L, max = 24) => L.length === 1 || (L.length < 4 && NN(L).replace(/<[^>]*>/g, '').length <= max);
// quando gira uno solo
const slotTitoloUno = R => {
  const [io] = R.coda;
  if (R.s === 'conta') {
    const primi = ordinati(R).filter(i => posto(R, i) === 1);
    if (!Object.keys(R.vin).length) return 'Nessuno ha puntato';
    return slotNomi(primi, 16) ? `In testa <b>${NN(primi)}</b>` : `In testa sono in ${primi.length}`;
  }
  if (R.s === 'gira') return `Gira <b>${N(io)}</b>`;
  if (R.s === 'terzo') return `<b>${N(io)}</b>, rischi?`;
  if (R.s === 'ferma') return 'Ultimo rullo…';
  const n = R.vin[io] - R.gio[io][1];
  if (slotFesta(R)) return `Tris per <b>${N(io)}</b>!`;
  return `<b>${N(io)}</b> ${n > 0 ? `vince <b>${Slot.numero(n)}</b>` : n ? `perde ${Slot.numero(-n)}` : 'va in pari'}`;
};
const slotTitolo = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      manca = w.filter(i => !(i in R.b.v)),
      n = w.length - manca.length,
      voce = slotVoce(R);
    if (voce) return `Punta <b>${N(voce)}</b>`;
    if (!n) return R.q + 1 === R.di ? 'Ultimo giro: puntate' : 'Puntate dal telefono';
    return manca.length && slotNomi(manca, 18)
      ? `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`
      : n === 1
        ? `Ha puntato uno su ${w.length}`
        : `Hanno puntato in ${n} su ${w.length}`;
  }
  if (R.s === 'leva') return `<b>${N(R.ps[0])}</b>, tira la leva!`;
  if (R.uno) return slotTitoloUno(R);
  if (R.s === 'gira') return 'Prima si fermano due rulli';
  if (R.s === 'terzo') return 'Incassate o rischiate?';
  if (R.s === 'ferma') return 'Ultimo rullo…';
  const tris = slotTris(R),
    meglio = Math.max(0, ...slotGioca(R).map(i => R.vin[i] - R.gio[i][1])),
    chi = slotGioca(R).filter(i => R.vin[i] - R.gio[i][1] === meglio);
  if (tris != null) return `Tris <b>${Slot.SIMBOLI[tris].di}</b>!`;
  if (!meglio) return slotGioca(R).length ? 'Questa volta non vince nessuno' : 'Nessuno ha puntato';
  return !slotNomi(chi, 16)
    ? `In ${chi.length} vincono <b>${Slot.numero(meglio)}</b>`
    : `<b>${NN(chi)}</b> ${chi.length > 1 ? 'vincono' : 'vince'} <b>${Slot.numero(meglio)}</b>`;
};
const slotSotto = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      n = w.filter(i => i in R.b.v).length,
      voce = slotVoce(R),
      voci = w.filter(i => !tel(i)),
      ha = voce && slotHa(R, voce),
      p = voce && slotPuntate(ha).includes(R.quota) ? R.quota : voce && slotSolita(R, voce),
      ripete = voci.filter(i => !(i in R.b.v) && R.pri[i]);
    return `${
      voce && voci.length > 1 && voci.length < 13
        ? `<div class="row soloav">${voci.map(i => `<button class="chip ${i in R.b.v ? 'fatta' : ''}" data-a="man" data-v="${i}" aria-pressed="${i === voce}" aria-label="${N(i)}">${av(i)}</button>`).join('')}</div>`
        : ''
    }${R.b.corre ? time('breve') : ''}<div class="row">${
      voce
        ? `<span class="mu">Ha ${punti(ha)}, ne punta</span>${seg(
            'slotQ',
            slotPuntate(ha).map(x => [x, x === ha ? 'Tutto' : x]),
            p,
          )}`
        : ''
    }${ripete.length > 1 ? btn('slotR', 'Tutti come prima') : ''}${btn('chiudiV', n ? `Si gira: ${n} di ${w.length}` : 'Si gira', !voce && n === w.length ? 'pri' : '')}</div>`;
  }
  // quando gira uno solo, sotto la macchina c'è la sua puntata
  const mia = R.uno && R.gio?.[R.coda[0]],
    sua = mia
      ? `<p class="mid suasl">${Slot.figura(mia[0])}<span><b>${Slot.numero(mia[1])}</b> ${Slot.SIMBOLI[mia[0]].su}${R.s === 'esito' && slotFesta(R) ? `: <b>${slotSegno(R.vin[R.coda[0]] - mia[1])}</b>` : ''}</span></p>`
      : '';
  if (R.s === 'leva') return sua + btn('slotT', 'Tira la leva', 'pri');
  if (R.s === 'terzo') {
    const w = chiVota(R.b),
      voci = w.filter(i => !tel(i) && !(i in R.b.v)).slice(0, 2),
      detto = w.filter(i => i in R.b.v).length;
    return `${time('breve')}${
      voci.length
        ? `<div class="row many">${voci
            .map(i => {
              const [s, p] = R.gio[i],
                n = slotUsciti(R, s, 2);
              return `<span class="offerta">${av(i)}${N(i)}<button class="btn sm" data-a="slotK" data-v="${i}|1">Prende ${Slot.numero(slotOfferta(R, i))}</button><button class="btn sm" data-a="slotK" data-v="${i}|0">Rischia per ${Slot.numero(Slot.paga(s, n + 1, p))}</button></span>`;
            })
            .join('')}</div>`
        : `<p class="mid mu">${R.uno ? `${sua ? `${Slot.numero(mia[1])} ${Slot.SIMBOLI[mia[0]].su}: ` : ''}si decide dal telefono` : detto ? `Hanno deciso in ${detto} su ${w.length}` : 'Chi ha già il suo simbolo decide dal telefono'}</p>`
    }`;
  }
  if (R.s !== 'esito' && R.s !== 'conta') return sua;
  const b = R.s === 'conta' ? { chi: [] } : slotBeve(R),
    ultimo = R.q + 1 >= R.di;
  const beve = b.chi.length
    ? `<p class="mid"><span>${ico('martini')} <b>${slotNomi(b.chi) ? NN(b.chi) : `In ${b.chi.length}`}</b> ${b.t}</span></p>`
    : '';
  if (R.uno && R.s === 'esito') return sua + beve; // va avanti da sola
  return `${beve}${row(btn('slotA', ultimo ? 'La classifica' : 'Prossimo giro', 'pri'), ultimo ? '' : altro(btn('slotX', 'Finiamo qui', 'sm')))}`;
};
// quanto dura la partita: a turno circa 11 secondi a persona, più le puntate
const slotDurata = n => {
  if (S.slot.m !== 'uno') return 'Mezzo minuto a giro';
  const m = Math.max(1, Math.round((S.slot.t * (25 + 11 * n)) / 60));
  return n
    ? `Circa ${m} ${m > 1 ? 'minuti' : 'minuto'}${n > 14 ? ': in tanti è più svelto «Uno per tutti»' : ''}`
    : 'Undici secondi a persona';
};
G.slot = {
  n: 'Slot',
  sub: 'Puntate e tirate la leva',
  min: 2,
  ic: 'cherry',
  c: '#b3262e',
  cerca: 'slot machine macchinetta scommesse casinò betting jackpot leva rulli fiches puntare',
  tv: 'Puntate su un simbolo, poi si tira la leva.',
  get how() {
    return [
      S.slot.m === 'uno'
        ? 'Partite tutti con 100 punti. Ognuno punta dal telefono su un simbolo, poi a turno ognuno tira la leva e ha il suo risultato.'
        : 'Partite tutti con 100 punti. Ognuno punta dal telefono su un simbolo, poi la macchina gira una volta sola per tutti.',
      'Se il tuo simbolo esce una volta riprendi la puntata. Due volte vinci, tre volte vinci tanto: più è raro, più rende.',
      'Dopo due rulli chi ha già il suo simbolo sceglie: incassa subito, o rischia sul terzo.',
      'Chi scende sotto 20 punti riparte da 20 e beve un sorso, o fa il rumore della slot se non beve.',
      'Nessun trucco e niente soldi: ogni simbolo rende in media quello che si punta. Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
    ];
  },
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'La macchina gira',
      S.slot.m === 'uno' ? 'A turno: ognuno ha il suo risultato' : 'Una volta sola, lo stesso risultato per tutti',
      seg(
        'slotM',
        [
          ['uno', 'Ognuno il suo giro'],
          ['tutti', 'Uno per tutti'],
        ],
        S.slot.m,
      ),
    ],
    [
      'Quanti giri',
      slotDurata(presenti().length),
      seg(
        'slotN',
        (S.slot.m === 'uno' ? [2, 3, 5] : [5, 10, 15]).map(n => [n, n]),
        S.slot.m === 'uno' ? S.slot.t : S.slot.n,
      ),
    ],
    [
      'Chi beve un sorso',
      {
        secco: 'Chi scende sotto 20 punti',
        tris:
          S.slot.m === 'uno'
            ? 'Quando uno fa tris con il suo simbolo, tutti gli altri'
            : 'Quando escono tre simboli uguali, chi aveva puntato su un altro',
        no: 'Si gioca solo per i punti',
      }[S.slot.b],
      seg(
        'slotB',
        [
          ['secco', 'Chi resta a secco'],
          ['tris', 'Al tris'],
          ['no', 'Nessuno'],
        ],
        S.slot.b,
      ),
    ],
  ],
  init: R => {
    Object.assign(R, {
      q: 0,
      uno: S.slot.m === 'uno' ? 1 : 0,
      di: S.slot.m === 'uno' ? S.slot.t : S.slot.n,
      gi: 0,
      pt: {},
      pri: {},
      tiri: {},
      ul: Slot.RULLI.map(L => rnd(L.length)),
    });
    slotGiro(R);
  },
  fa: () => 'tira la leva',
  // dal telefono arriva [simbolo, punti], oppure 1 se si incassa e 0 se si rischia
  vale: (R, v, i) => {
    if (R.b.type === 'slotk') return v === 1 || v === 0 ? v : undefined;
    return Array.isArray(v) &&
      v.length === 2 &&
      Slot.SIMBOLI[v[0]] &&
      Number.isInteger(v[0]) &&
      slotPuntate(slotHa(R, i)).includes(v[1])
      ? [...v]
      : undefined;
  },
  finta: (R, i) => (R.b.type === 'slotk' ? rnd(2) : [rnd(Slot.SIMBOLI.length), slotSolita(R, i)]),
  view: R => {
    if (R.s === 'fine') return garaFine(R, 'Altra partita');
    const conti = R.s === (R.uno ? 'conta' : 'esito');
    const vinti = Object.fromEntries(
      slotGioca(R)
        .filter(i => R.vin[i] > R.gio[i][1])
        .map(i => [i, R.vin[i] - R.gio[i][1]]),
    );
    return `<div class="slotg ${here().every(p => tel(p.id)) ? '' : 'avoce'} ${occhiata() ? 'strettasl' : conFascia() ? 'attesasl' : ''}"><div class="slotsx"><p class="mid mu">${slotDove(R)}</p><p class="big l" role="status">${slotTitolo(R)}</p><div id="slotPosto"></div><div class="slotsotto">${slotSotto(R)}</div></div><div class="slotdx">${
      conti ? graduatoria(R, 8, vinti) : Slot.SIMBOLI.map((_, s) => slotRiga(R, s)).join('')
    }${conti ? '' : '<p class="mid mu">Una volta sola: riprendi la puntata</p>'}</div></div>`;
  },
  // senza TV: i rulli. Finché girano non si manda niente: quelli fermi si vedono quando si sono fermati tutti e due
  tavola: R => {
    if (R.s === 'fine') return null;
    const titolo = ['t', Tavola.puro(slotTitolo(R))],
      fermi = { terzo: 2, ferma: 2, esito: 3 }[R.s] || 0;
    if (R.s === 'punta' || R.s === 'conta') return [titolo];
    if (R.s === 'leva') return [titolo];
    return [['rulli', [0, 1, 2].map(r => (r < fermi ? slotCasella(r, R.f[r]) : -1))], titolo];
  },
  chiuso: (R, b) => {
    if (b.type === 'slot') {
      R.gio = b.v;
      Object.assign(R.pri, b.v);
      if (R.uno) {
        // comincia chi ha meno punti: chi è in testa gira per ultimo
        R.coda = mix(slotGioca(R).filter(i => !P(i).off)).sort((x, y) => slotHa(R, x) - slotHa(R, y));
        R.in = R.coda.length;
      }
      return slotLeva(R);
    }
    for (const i in b.v) if (b.v[i] === 1) R.cash[i] = slotOfferta(R, i);
    R.s = 'ferma';
  },
  dopo: R => R.s !== 'fine' && Macchina.monta(R),
  // il telefono propone la puntata dell'ultima volta e sa quanti punti ha chi lo tiene in mano
  telVoto: (R, i) => {
    if (R.b.type === 'slot')
      return { ha: slotHa(R, i), pu: slotPuntate(slotHa(R, i)), pr: [R.pri[i]?.[0] ?? null, slotSolita(R, i)] };
    const [s, p] = R.gio[i],
      n = slotUsciti(R, s, 2);
    return { gio: [s, p], n, ora: slotOfferta(R, i), se: [Slot.paga(s, n + 1, p), Slot.paga(s, n, p)] };
  },
  tel: (R, i) => {
    if (R.s === 'fine') return { v: 'attesa', t: miaPosizione(R, i), s: 'Partita finita.' };
    if (R.s === 'leva' && R.ps[0] === i)
      return { v: 'slotL', k: `l${R.id}.${R.q}.${R.gi}`, t: 'Tira la leva!', b: [['slotT', '', 'Tira la leva', 'pri']] };
    const mia = R.gio?.[i];
    if (!mia || (R.uno && !(i in R.vin) && !R.coda.includes(i)))
      return { v: 'attesa', t: 'Slot', s: R.s === 'esito' || R.s === 'conta' ? miaPosizione(R, i) : 'Questo giro lo guardi.' };
    // finché gira niente messaggi in più: la stessa schermata dalla leva al terzo rullo
    return {
      v: 'slotV',
      lib: 1, // si guarda e basta: se il telefono si scollega non lo si aspetta
      gio: mia,
      preso: R.cash[i],
      ...(R.uno && R.coda.indexOf(i) > 0 && { dopo: R.coda.indexOf(i) }), // quanti girano prima
      ...(R.uno && R.s === 'esito' && !(i in R.vin) && { beve: slotBeve(R).chi.includes(i) }),
      ...((R.uno ? i in R.vin : R.s === 'esito') && {
        fine: 1,
        vin: R.vin[i],
        ha: R.pt[i],
        pos: posto(R, i),
        secco: R.secchi.includes(i),
        beve: (R.s === 'esito' && slotBeve(R).chi.includes(i)) || (S.slot.b === 'secco' && R.secchi.includes(i)),
      }),
    };
  },
  // se va via chi doveva tirare la leva, tocca a un altro
  uscito: (R, via) => {
    if (!R.uno) return R.s === 'leva' && via(R.ps[0]) && slotLeva(R);
    if (['punta', 'conta', 'fine'].includes(R.s) || !via(R.coda[0])) return;
    // va via mentre gira la sua: la puntata non conta, e tocca al prossimo
    if (R.b?.corre) basta(R);
    R.b = R.man = null;
    slotLeva(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  slotM: v => {
    S.slot.m = v;
  },
  slotN: v => {
    S.slot[S.slot.m === 'uno' ? 't' : 'n'] = +v;
  },
  slotB: v => (S.slot.b = v),
  slotQ: v => (S.R.quota = +v),
  slotP: v => {
    const R = S.R,
      i = R.b?.type === 'slot' && slotVoce(R);
    if (!i) return;
    const p = slotPuntate(slotHa(R, i)).includes(R.quota) ? R.quota : slotSolita(R, i);
    if (votato(i, [+v, p])) R.man = R.quota = null;
  },
  slotR: () => {
    const R = S.R;
    if (R.b?.type !== 'slot') return;
    for (const i of chiVota(R.b)) if (!tel(i) && !(i in R.b.v) && R.pri[i]) votato(i, [R.pri[i][0], slotSolita(R, i)]);
    R.man = R.quota = null;
  },
  slotT: () => slotTira(S.R),
  slotK: v => {
    const [i, si] = v.split('|');
    if (S.R.b?.type === 'slotk') votato(i, +si);
  },
  slotA: () => slotAvanti(S.R),
  slotX: () => ['esito', 'conta'].includes(S.R.s) && premia(S.R),
});
