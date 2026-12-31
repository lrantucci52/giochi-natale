// Gioco: Sic Bo. Tre dadi e un tavolo con 52 posti: ognuno mette le fiches dal telefono, poi uno a turno lancia per tutti.
// Come è fatto un gioco: vedi js/tv/partita.js. Posti e vincite: js/comune/sicbo.js. Il vassoio con i dadi: js/giochi/sicbo-tavolo.js.
// R.s: punta, via (i dadi li lancia uno a turno), lancia, conta (i dadi sono fermi, si accendono i posti che vincono), esito, fine.
// R.gio le puntate { chi: { posto: punti } }, R.d i tre dadi, R.vin quanto torna a ognuno, R.secchi chi era rimasto a zero.
const sbHa = (R, i) => R.pt[i] ?? SicBo.PARTENZA;
const sbGioca = R => Object.keys(R.gio || {}).filter(i => P(i));
const sbSu = (R, k) => sbGioca(R).filter(i => R.gio[i][k]);
const sbNetto = (R, i) => R.vin[i] - SicBo.somma(R.gio[i]);
// la puntata dell'ultima volta, se ci si può ancora permettere
const sbSolita = (R, i) => (R.pri[i] && SicBo.somma(R.pri[i]) <= sbHa(R, i) ? R.pri[i] : null);
const sbVoce = R => R.man || chiVota(R.b).find(i => !tel(i) && !(i in R.b.v));
const sbMia = (R, i) => R.boz[i] || R.b.v[i] || {};
const sbFerma = R => R.s === 'conta' || R.s === 'esito';
const sbGiro = R => {
  here().forEach(p => (R.pt[p.id] ??= SicBo.PARTENZA));
  Object.assign(R, { s: 'punta', gio: null, vin: {}, secchi: [], boz: {}, ps: [] });
  apriVoto(R, { t: `Lancio ${R.q + 1} di ${R.di}`, who: here(), type: 'sb' });
};
// lancia chi l'ha fatto meno volte, tra quelli che hanno puntato
const sbVia = R => {
  const w = sbGioca(R).filter(i => !P(i).off),
    M = w.length ? w : here().map(p => p.id),
    min = Math.min(...M.map(i => R.tiri[i] || 0)),
    chi = mix(M.filter(i => (R.tiri[i] || 0) === min))[0];
  R.tiri[chi] = (R.tiri[chi] || 0) + 1;
  Object.assign(R, { s: 'via', ps: [chi] });
};
const sbLancia = R => {
  if (R.s !== 'via') return;
  Object.assign(R, { s: 'lancia', ps: [], d: dadiTira(3) });
};
const sbConta = R => {
  if (R.s !== 'lancia') return;
  const rende = SicBo.POSTI.map(p => p.v(R.d));
  for (const i of sbGioca(R)) {
    R.vin[i] = Object.entries(R.gio[i]).reduce((a, [k, n]) => a + (rende[k] ? n * (rende[k] + 1) : 0), 0);
    R.pt[i] += sbNetto(R, i);
    if (!R.pt[i]) {
      R.pt[i] = SicBo.MINIMO;
      R.secchi.push(i);
    }
  }
  R.s = 'conta';
  const colpo = sbGioca(R).some(i => Object.keys(R.gio[i]).some(k => rende[k] > 10));
  if (colpo) festa();
  colpo || SicBo.tris(R.d) ? jingle() : sbGioca(R).some(i => sbNetto(R, i) > 0) ? good() : beep(220, 0.3, 'sine', 0.2);
};
const sbEsito = R => {
  if (R.s === 'conta') R.s = 'esito';
};
const sbAvanti = R => {
  if (!sbFerma(R)) return;
  if (R.q + 1 >= R.di) return premia(R);
  R.q++;
  sbGiro(R);
};
const sbBeve = R => {
  if (S.sb.b === 'zero') return { chi: R.secchi.filter(P), t: `a zero: un sorso, e si riparte da ${SicBo.MINIMO}` };
  const peggio = Math.min(0, ...sbGioca(R).map(i => sbNetto(R, i)));
  if (S.sb.b === 'peggio' && peggio)
    return { chi: sbGioca(R).filter(i => sbNetto(R, i) === peggio), t: `un sorso: ${Ruotone.numero(-peggio)} punti persi` };
  return { chi: [], t: '' };
};

/* il tavolo, a destra */
const sbNomi = (L, max = 24) => L.length === 1 || (L.length < 4 && NN(L).replace(/<[^>]*>/g, '').length <= max);
const sbTitolo = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      voce = sbVoce(R),
      manca = w.filter(i => !(i in R.b.v)),
      n = w.length - manca.length;
    if (voce) return `Punta <b>${N(voce)}</b>`;
    if (!n) return R.q + 1 === R.di ? 'Ultimo lancio: puntate' : 'Puntate dal telefono';
    if (manca.length && sbNomi(manca)) return `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`;
    return n === 1 ? `Ha puntato uno su ${w.length}` : `Hanno puntato in ${n} su ${w.length}`;
  }
  if (R.s === 'via') return `<b>${N(R.ps[0])}</b>, lancia i dadi!`;
  if (R.s === 'lancia') return 'Che cosa esce?';
  if (R.s === 'conta') return SicBo.tris(R.d) ? `<b>Tris di ${R.d[0]}!</b>` : `Esce <b>${SicBo.dice(R.d)}</b>`;
  const meglio = Math.max(0, ...sbGioca(R).map(i => sbNetto(R, i))),
    chi = sbGioca(R).filter(i => sbNetto(R, i) === meglio);
  if (!meglio) return sbGioca(R).length ? 'Nessuno ci guadagna' : 'Nessuno ha puntato';
  return !sbNomi(chi, 20)
    ? `In ${chi.length} vincono <b>${Ruotone.numero(meglio)}</b>`
    : `<b>${NN(chi)}</b> ${chi.length > 1 ? 'vincono' : 'vince'} <b>${Ruotone.numero(meglio)}</b>`;
};
const sbCasella = (R, k) => {
  const p = SicBo.POSTI[k],
    voce = R.s === 'punta' && sbVoce(R),
    mio = voce && sbMia(R, voce)[k],
    L = R.s === 'punta' ? [] : sbSu(R, k).sort((a, b) => R.gio[b][k] - R.gio[a][k]),
    si = sbFerma(R) && p.v(R.d),
    dentro = `${
      p.g === 'meta'
        ? `<b>${p.n}</b><small>${p.s}</small>`
        : p.g === 'somma'
          ? `<b>${p.t}</b><small>${p.p}</small>`
          : p.g === 'tutti'
            ? '<b>Tris</b><small>qualsiasi</small><small>31:1</small>'
            : SicBo.dadi(p.d)
    }${
      mio
        ? `<b class="sbmio">${Ruotone.numero(mio)}</b>`
        : L.length
          ? `<span class="sbchi">${av(L[0])}${L.length > 1 ? `<small>${L.length}</small>` : ''}</span>`
          : ''
    }`,
    c = `sbcasella sb${p.g} ${mio ? 'piena' : ''} ${sbFerma(R) ? (si ? 'vince' : 'spenta') : ''}`;
  return voce
    ? `<button class="${c}" data-a="sbP" data-v="${k}" aria-label="${N(voce)}: ${R.fic} punti ${p.su}, paga ${p.p}">${dentro}</button>`
    : `<div class="${c}">${dentro}</div>`;
};
const sbRiga = (R, c, nome, paga, ...gruppi) =>
  `<div class="sbriga ${c}"><p><b>${nome}</b><small>${paga}</small></p><div>${gruppi
    .flatMap(SicBo.di)
    .map(k => sbCasella(R, k))
    .join('')}</div></div>`;
const sbTavolo = R =>
  `<div class="sbtavolo">${sbRiga(R, 'r4', 'Facili', '1:1, mai con un tris', 'meta')}${sbRiga(R, 'r13', 'Doppi e tris', '11:1 e 180:1', 'doppio', 'tutti', 'tris')}${sbRiga(R, 'r14', 'Somma', 'dei tre dadi', 'somma')}${sbRiga(R, 'r15', 'Coppia', '6:1', 'coppia')}${sbRiga(R, 'r6', 'Un numero', '1:1, 2:1 o 12:1', 'numero')}</div>`;
// chi punta a voce: si può scegliere di chi è il turno. Sta sotto il vassoio, così il tavolo resta grande
const sbVoci = R => {
  const L = R.s === 'punta' ? chiVota(R.b).filter(i => !tel(i)) : [];
  return L.length > 1 && L.length < 13
    ? `<div class="row soloav">${L.map(i => `<button class="chip ${i in R.b.v ? 'fatta' : ''}" data-a="man" data-v="${i}" aria-pressed="${i === sbVoce(R)}" aria-label="${N(i)}">${av(i)}</button>`).join('')}</div>`
    : '';
};
const sbSotto = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      n = w.filter(i => i in R.b.v).length,
      voce = sbVoce(R),
      messi = voce && SicBo.somma(sbMia(R, voce));
    return `<div class="row">${
      voce
        ? `<span class="mu">Ha ${punti(sbHa(R, voce))}. Ogni tocco</span>${seg(
            'sbF',
            Ruotone.FICHES.map(x => [x, x]),
            R.fic,
          )}${messi ? btn('sbN', 'Togli', 'sm') + btn('sbO', `Punta ${Ruotone.numero(messi)}`, 'pri') : sbSolita(R, voce) ? btn('sbR', 'Come prima', 'sm') : ''}`
        : ''
    }${btn('chiudiV', n ? `Si lancia: ${n} di ${w.length}` : 'Si lancia', !voce && n === w.length ? 'pri' : '')}</div>`;
  }
  if (R.s === 'via') return btn('sbG', 'Lancia i dadi', 'pri');
  if (R.s !== 'esito') return '';
  const b = sbBeve(R),
    ultimo = R.q + 1 >= R.di;
  return `${b.chi.length ? `<p class="mid"><span>${ico('martini')} <b>${sbNomi(b.chi) ? NN(b.chi) : `In ${b.chi.length}`}</b> ${b.t}</span></p>` : ''}${row(btn('sbA', ultimo ? 'La classifica' : 'Prossimo lancio', 'pri'), ultimo ? '' : altro(btn('sbX', 'Finiamo qui', 'sm')))}`;
};
G.sicbo = {
  n: 'Sic Bo',
  sub: 'Tre dadi e le fiches',
  min: 2,
  ic: 'dice-5',
  c: '#b3202c',
  cerca: 'dadi tre dadi casinò casino scommesse betting fiches puntare grande piccolo tris doppio coppia somma tai sai',
  tv: 'Puntate su che cosa esce con tre dadi, poi si lancia.',
  how: [
    `Partite tutti con ${SicBo.PARTENZA} punti. A ogni lancio mettete le fiches dal telefono, su un posto solo o su più di uno.`,
    'Si punta su Piccolo o Grande, Pari o Dispari, un numero, la somma, una coppia, un doppio o un tris.',
    'Più è difficile, più paga: 6:1 vuol dire che per ogni punto ne vincete sei, e la puntata torna.',
    'Con un tris perdono Piccolo, Grande, Pari e Dispari.',
    `Chi resta a zero riparte da ${SicBo.MINIMO}. Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo. Niente soldi.`,
  ],
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'Quanti lanci',
      'Circa mezzo minuto a lancio',
      seg(
        'sbQ',
        [6, 10, 15].map(n => [n, n]),
        S.sb.n,
      ),
    ],
    [
      'Chi beve un sorso',
      {
        zero: 'Chi finisce i punti',
        peggio: 'A ogni lancio, chi ha perso più punti di tutti',
        no: 'Si gioca solo per i punti',
      }[S.sb.b],
      seg(
        'sbB',
        [
          ['zero', 'Chi resta a zero'],
          ['peggio', 'Chi perde di più'],
          ['no', 'Nessuno'],
        ],
        S.sb.b,
      ),
    ],
  ],
  init: R => {
    Object.assign(R, { q: 0, di: S.sb.n, pt: {}, pri: {}, tiri: {}, d: null, fic: 10 });
    sbGiro(R);
  },
  fa: () => 'lancia i dadi',
  // dal telefono: { posto: punti }
  vale: (R, v, i) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    const L = Object.entries(v);
    if (!L.length || L.length > SicBo.POSTI.length) return;
    if (!L.every(([k, n]) => /^\d{1,2}$/.test(k) && String(+k) === k && SicBo.POSTI[k] && Number.isInteger(n) && n > 0 && n % 10 === 0)) return; // prettier-ignore
    return SicBo.somma(v) <= sbHa(R, i) ? { ...v } : undefined;
  },
  finta: (R, i) => {
    const v = {};
    for (let n = 1 + rnd(3); n--; ) {
      const k = rnd(2) ? rnd(10) : rnd(52);
      v[k] = (v[k] || 0) + 10;
    }
    return SicBo.somma(v) <= sbHa(R, i) ? v : { [rnd(4)]: 10 };
  },
  view: R => {
    if (R.s === 'fine') return garaFine(R, 'Altra partita');
    const netti = Object.fromEntries(
      sbGioca(R)
        .map(i => [i, R.vin[i] - SicBo.somma(R.gio[i])])
        .filter(x => x[1] > 0),
    );
    const stretta = conFascia(); // una fascia in cima toglie posto
    return `<div class="sbg ${here().every(p => tel(p.id)) ? '' : 'avocesb'} ${stretta ? 'strettasb' : ''}"><div class="sbsx"><div id="sbPosto"></div>${sbVoci(R)}</div><div class="sbdx">${R.b?.corre ? time('breve') : `<p class="mid mu">Lancio ${R.q + 1} di ${R.di}</p>`}<p class="big l" role="status">${sbTitolo(R)}</p>${
      R.s === 'esito' ? `<div class="sbclass">${graduatoria(R, 6 - !!sbBeve(R).chi.length - stretta, netti)}</div>` : sbTavolo(R)
    }<div class="sbsotto">${sbSotto(R)}</div></div></div>`;
  },
  tavola: R => (R.s === 'fine' ? null : [['t', Tavola.puro(sbTitolo(R))], ...(R.s === 'lancia' ? [['puntini']] : [])]),
  chiuso: (R, b) => {
    R.gio = b.v;
    Object.assign(R.pri, b.v);
    sbVia(R);
  },
  dopo: R => R.s !== 'fine' && Vassoio.monta(R),
  telVoto: (R, i) => ({ ha: sbHa(R, i), pr: sbSolita(R, i) }),
  tel: (R, i) => {
    if (R.s === 'fine') return { v: 'attesa', t: miaPosizione(R, i), s: 'Partita finita.' };
    if (R.s === 'via' && R.ps[0] === i)
      return { v: 'sbG', k: `d${R.id}.${R.q}`, t: 'Lancia i dadi!', b: [['sbG', '', 'Lancia i dadi', 'pri']] };
    const mia = R.gio?.[i];
    if (!mia) return { v: 'attesa', t: 'Sic Bo', s: sbFerma(R) ? miaPosizione(R, i) : 'Questo lancio lo guardi.' };
    return {
      v: 'sbV',
      lib: 1, // si guarda e basta: se il telefono si scollega non lo si aspetta
      gio: mia,
      ...(sbFerma(R) && {
        d: R.d,
        vin: R.vin[i],
        ha: R.pt[i],
        pos: posto(R, i),
        zero: R.secchi.includes(i) ? 1 : 0,
        beve: sbBeve(R).chi.includes(i) ? 1 : 0,
      }),
    };
  },
  // se va via chi doveva lanciare, tocca a un altro
  uscito: (R, via) => {
    if (R.s === 'via' && via(R.ps[0])) sbVia(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sbQ: v => {
    S.sb.n = +v;
  },
  sbB: v => (S.sb.b = v),
  sbF: v => {
    S.R.fic = +v;
  },
  // a voce: un tocco su un posto ci mette una fiche; se non bastano i punti, quelli che restano
  sbP: v => {
    const R = S.R,
      i = R.b?.type === 'sb' && sbVoce(R);
    if (!i || !SicBo.POSTI[v]) return;
    const mia = (R.boz[i] = { ...sbMia(R, i) }),
      n = Math.min(R.fic, sbHa(R, i) - SicBo.somma(mia));
    if (n < 10) return say('Ha già puntato tutto');
    mia[v] = (mia[v] || 0) + n;
  },
  sbN: () => {
    const i = S.R.b?.type === 'sb' && sbVoce(S.R);
    if (i) S.R.boz[i] = {};
  },
  sbR: () => {
    const R = S.R,
      i = R.b?.type === 'sb' && sbVoce(R);
    if (i && sbSolita(R, i)) R.boz[i] = { ...sbSolita(R, i) };
  },
  sbO: () => {
    const R = S.R,
      i = R.b?.type === 'sb' && sbVoce(R);
    if (!i || !votato(i, sbMia(R, i))) return;
    delete R.boz[i];
    R.man = null;
  },
  sbG: () => sbLancia(S.R),
  sbA: () => sbAvanti(S.R),
  sbX: () => sbFerma(S.R) && premia(S.R),
});
