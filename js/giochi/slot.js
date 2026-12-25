// Gioco: Slot. Una macchina sola per tutti, sulla TV; ognuno punta dal telefono su un simbolo. Come è fatto un gioco: vedi js/tv/partita.js.
// Simboli, rulli e vincite: js/comune/slot.js. La macchina che gira: js/giochi/slot-macchina.js.
// R.s: punta, leva (la tira uno a turno), gira (si fermano due rulli), terzo (chi può incassa o rischia), ferma (il terzo rullo), esito, fine.
// R.gio le puntate { chi: [simbolo, punti] }, R.f dove si ferma ogni rullo, R.ul l'ultima fermata vista, R.cash chi ha incassato e quanto,
// R.pt i punti di ognuno, R.vin quanto è tornato a ognuno in questo giro, R.secchi chi è ripartito dal minimo.
const slotCasella = (r, f) => Slot.RULLI[r][f];
// quante volte è uscito un simbolo nei primi n rulli
const slotUsciti = (R, s, n) => R.f.slice(0, n).filter((f, r) => slotCasella(r, f) === s).length;
const slotHa = (R, i) => R.pt[i] ?? Slot.PARTENZA;
const slotGioca = R => Object.keys(R.gio || {}).filter(i => P(i));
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
  Object.assign(R, { s: 'punta', gio: null, f: null, cash: {}, vin: {}, secchi: [], quota: null, ps: [] });
  apriVoto(R, { t: `Giro ${R.q + 1} di ${R.di}`, who: here(), type: 'slot' });
};
// chi tira la leva: uno di quelli che hanno puntato, a turno
const slotLeva = R => {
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
  const who = slotGioca(R).filter(i => !P(i).off && slotUsciti(R, R.gio[i][0], 2));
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
  for (const i of slotGioca(R)) {
    const [s, p] = R.gio[i];
    R.vin[i] = R.cash[i] ?? Slot.paga(s, slotUsciti(R, s, 3), p);
    R.pt[i] += R.vin[i] - p;
    if (R.pt[i] < Slot.MINIMO) {
      R.pt[i] = Slot.MINIMO;
      R.secchi.push(i);
    }
  }
  Object.assign(R, { s: 'esito', ul: R.f });
  const tris = slotTris(R) != null;
  if (tris) festa();
  tris ? jingle() : slotGioca(R).some(i => R.vin[i] > R.gio[i][1]) ? good() : beep(220, 0.3, 'sine', 0.2);
};
const slotTris = R => {
  const [a, b, c] = R.f.map((f, r) => slotCasella(r, f));
  return a === b && b === c ? a : null;
};
const slotAvanti = R => {
  if (R.s !== 'esito') return;
  if (R.q + 1 >= R.di) return premia(R);
  R.q++;
  slotGiro(R);
};
const slotBeve = R => {
  if (S.slot.b === 'secco') return { chi: R.secchi.filter(P), t: 'a secco: un sorso, e si riparte da 20' };
  const s = slotTris(R);
  if (S.slot.b === 'tris' && s != null)
    return { chi: slotGioca(R).filter(i => R.gio[i][0] !== s), t: 'un sorso: il tris non era vostro' };
  return { chi: [], t: '' };
};
/* il tabellone: un simbolo per riga, quanto rende e chi ci ha puntato */
const slotRiga = (R, s) => {
  const x = Slot.SIMBOLI[s],
    voce = R.b?.type === 'slot' && slotVoce(R),
    chi = R.s === 'punta' ? [] : slotGioca(R).filter(i => R.gio[i][0] === s),
    visti = R.f ? slotUsciti(R, s, { gira: 0, terzo: 2, ferma: 2 }[R.s] ?? 3) : 0,
    max = 4,
    dentro = `${Slot.figura(s)}<b class="nome">${x.n}</b><span class="rende ${visti === 2 ? 'si' : ''}"><small>2 uguali</small><b>×${Slot.volte(x.due)}</b></span><span class="rende ${visti === 3 ? 'si' : ''}"><small>3 uguali</small><b>×${Slot.volte(x.tre)}</b></span>${
      R.s === 'punta'
        ? ''
        : `<span class="messi">${chi
            .slice(0, max)
            .map(
              i =>
                `<span class="${i in R.cash ? 'preso' : ''}">${av(i)}<small>${Slot.numero(R.cash[i] ?? R.gio[i][1])}</small></span>`,
            )
            .join('')}${chi.length > max ? `<small>+${chi.length - max}</small>` : ''}</span>`
    }`;
  return voce
    ? `<button class="rigasl" data-a="slotP" data-v="${s}" aria-label="${N(voce)} punta ${x.su}">${dentro}</button>`
    : `<div class="rigasl ${visti > 1 ? 'accesa' : visti ? 'mezza' : R.f && R.s !== 'gira' ? 'spenta' : ''}">${dentro}</div>`;
};
// i nomi si dicono solo se sono pochi e ci stanno su una riga
const slotNomi = (L, max = 24) => L.length === 1 || (L.length < 4 && NN(L).replace(/<[^>]*>/g, '').length <= max);
const slotTitolo = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      manca = w.filter(i => !(i in R.b.v)),
      n = w.length - manca.length,
      voce = slotVoce(R);
    if (voce) return `Punta <b>${N(voce)}</b>`;
    if (!n) return R.q + 1 === R.di ? 'Ultimo giro: puntate' : 'Puntate dal telefono';
    return manca.length && slotNomi(manca)
      ? `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`
      : n === 1
        ? `Ha puntato uno su ${w.length}`
        : `Hanno puntato in ${n} su ${w.length}`;
  }
  if (R.s === 'leva') return `<b>${N(R.ps[0])}</b>, tira la leva!`;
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
  if (R.s === 'leva') return btn('slotT', 'Tira la leva', 'pri');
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
        : `<p class="mid mu">${detto ? `Hanno deciso in ${detto} su ${w.length}` : 'Chi ha già il suo simbolo decide dal telefono'}</p>`
    }`;
  }
  if (R.s !== 'esito') return '';
  const b = slotBeve(R),
    ultimo = R.q + 1 >= R.di;
  return `${b.chi.length ? `<p class="mid"><span>${ico('martini')} <b>${slotNomi(b.chi) ? NN(b.chi) : `In ${b.chi.length}`}</b> ${b.t}</span></p>` : ''}${row(btn('slotA', ultimo ? 'La classifica' : 'Prossimo giro', 'pri'), ultimo ? '' : altro(btn('slotX', 'Finiamo qui', 'sm')))}`;
};
G.slot = {
  n: 'Slot',
  sub: 'Una macchina per tutti',
  min: 2,
  ic: 'cherry',
  c: '#b3262e',
  cerca: 'slot machine macchinetta scommesse casinò betting jackpot leva rulli fiches puntare',
  tv: 'Puntate su un simbolo: girano tre rulli, uguali per tutti.',
  how: [
    'Partite tutti con 100 punti. A ogni giro ognuno punta dal telefono su un simbolo, e si gioca tutti sulla stessa macchina.',
    'Se il tuo simbolo esce una volta riprendi la puntata. Due volte vinci, tre volte vinci tanto: più è raro, più rende.',
    'Dopo due rulli chi ha già il suo simbolo sceglie: incassa subito, o rischia sul terzo.',
    'Chi scende sotto 20 punti riparte da 20 e beve un sorso, o fa il rumore della slot se non beve.',
    'Nessun trucco e niente soldi: ogni simbolo rende in media quello che si punta. Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
  ],
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'Quanti giri',
      'Mezzo minuto a giro',
      seg(
        'slotN',
        [5, 10, 15].map(n => [n, n]),
        S.slot.n,
      ),
    ],
    [
      'Chi beve un sorso',
      {
        secco: 'Chi scende sotto 20 punti',
        tris: 'Quando escono tre simboli uguali, chi aveva puntato su un altro',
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
    Object.assign(R, { q: 0, di: S.slot.n, pt: {}, pri: {}, tiri: {}, ul: Slot.RULLI.map(L => rnd(L.length)) });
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
    const vinti = Object.fromEntries(
      slotGioca(R)
        .filter(i => R.vin[i] > R.gio[i][1])
        .map(i => [i, R.vin[i] - R.gio[i][1]]),
    );
    return `<div class="slotg ${here().every(p => tel(p.id)) ? '' : 'avoce'} ${occhiata() ? 'strettasl' : nuoviView() || assentiView() ? 'attesasl' : ''}"><div class="slotsx"><p class="mid mu">Giro ${R.q + 1} di ${R.di}</p><p class="big l" role="status">${slotTitolo(R)}</p><div id="slotPosto"></div><div class="slotsotto">${slotSotto(R)}</div></div><div class="slotdx">${
      R.s === 'esito' ? graduatoria(R, 8, vinti) : Slot.SIMBOLI.map((_, s) => slotRiga(R, s)).join('')
    }${R.s === 'esito' ? '' : '<p class="mid mu">Una volta sola: riprendi la puntata</p>'}</div></div>`;
  },
  chiuso: (R, b) => {
    if (b.type === 'slot') {
      R.gio = b.v;
      Object.assign(R.pri, b.v);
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
      return { v: 'slotL', k: `l${R.id}.${R.q}`, t: 'Tira la leva!', b: [['slotT', '', 'Tira la leva', 'pri']] };
    const mia = R.gio?.[i];
    if (!mia) return { v: 'attesa', t: 'Slot', s: R.s === 'esito' ? miaPosizione(R, i) : 'Questo giro lo guardi.' };
    // finché gira niente messaggi in più: la stessa schermata dalla leva al terzo rullo
    return {
      v: 'slotV',
      lib: 1, // si guarda e basta: se il telefono si scollega non lo si aspetta
      gio: mia,
      preso: R.cash[i],
      ...(R.s === 'esito' && {
        fine: 1,
        vin: R.vin[i],
        ha: R.pt[i],
        pos: posto(R, i),
        secco: R.secchi.includes(i),
        beve: slotBeve(R).chi.includes(i),
      }),
    };
  },
  // se va via chi doveva tirare la leva, tocca a un altro
  uscito: (R, via) => R.s === 'leva' && via(R.ps[0]) && slotLeva(R),
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  slotN: v => {
    S.slot.n = +v;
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
  slotX: () => S.R.s === 'esito' && premia(S.R),
});
