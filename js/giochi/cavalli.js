// Gioco: Corsa dei cavalli. Come è fatto un gioco: vedi js/tv/partita.js. I nomi: js/testi/cavalli.js; la pista: js/giochi/cavalli-pista.js.
// R.c i cavalli in corsia: { i nome, p probabilità di vincere in centesimi, pt punti a chi lo indovina }. La somma dei p fa sempre 100.
// R.gio chi ha puntato su che cosa, R.ord l’arrivo dal primo all’ultimo: esce a caso con quelle probabilità, quindi il favorito può perdere.
// R.s: punta (si sceglie), corsa, arrivo.
const CAV_COLORI = ['#e8483f', '#0a84ff', '#ffd60a', '#bf5af2', '#ff8a1f', '#f4f4f6', '#ff6fae', '#17b8c4'],
  cavScuro = k => ['#ffd60a', '#f4f4f6'].includes(CAV_COLORI[k]); // sul giallo e sul bianco il numero è nero
// meno un cavallo è probabile, più vale
const cavPunti = p => (p >= 28 ? 1 : p >= 18 ? 2 : p >= 11 ? 3 : p >= 7 ? 4 : 5);
// un favorito, qualche buon cavallo e almeno uno a cui non crede nessuno
const cavProbabilita = n => {
  for (;;) {
    const w = Array.from({ length: n }, () => 0.12 + Math.random() ** 1.7),
      s = w.reduce((a, x) => a + x, 0),
      p = w.map(x => Math.round((x / s) * 100)),
      top = Math.max(...p);
    p[p.indexOf(top)] += 100 - p.reduce((a, x) => a + x, 0);
    const [alto, basso] = [Math.max(...p), Math.min(...p)];
    if (basso >= 3 && basso < 60 / n && alto <= 45 && alto > 150 / n && new Set(p).size === n) return p;
  }
};
// l'ordine d'arrivo: si estrae il primo con le sue probabilità, poi il secondo tra chi resta, e così via
const cavOrdine = c => {
  const resta = c.map((_, k) => k),
    r = [];
  while (resta.length) {
    let x = Math.random() * resta.reduce((a, k) => a + c[k].p, 0);
    const i = resta.findIndex(k => (x -= c[k].p) < 0);
    r.push(...resta.splice(i < 0 ? resta.length - 1 : i, 1));
  }
  return r;
};
const cavNome = (R, k) => TESTI.cavalli[R.c[k].i].t,
  cavCon = (R, k) => Object.keys(R.gio || R.b?.v || {}).filter(i => (R.gio || R.b.v)[i] === k && P(i)),
  cavNum = k => `<span class="cavnum ${cavScuro(k) ? 'scuro' : ''}" style="--h:${CAV_COLORI[k]}">${k + 1}</span>`;
// a chi tocca dire su chi punta, tra quelli senza telefono: quello toccato, o il primo che manca
const cavVoce = R => R.man || chiVota(R.b).find(i => !tel(i) && !(i in R.b.v));
// chi beve: { chi, t che cosa succede, tu la stessa cosa detta a uno solo }
const cavBeve = R => {
  const [primo] = R.ord,
    hanno = k => Object.keys(R.gio).filter(i => R.gio[i] === k && P(i)),
    vince = hanno(primo),
    ultimo = R.ord.at(-1);
  if (S.cav.b === 'perde') {
    const L = Object.keys(R.gio).filter(i => R.gio[i] !== primo && P(i));
    return { chi: L, t: L.length > 1 ? 'bevono un sorso' : 'beve un sorso' };
  }
  if (S.cav.b === 'ultimo') {
    const L = hanno(ultimo);
    return { chi: L, t: `${L.length > 1 ? 'avevano' : 'aveva'} l’ultimo: un sorso` };
  }
  if (S.cav.b === 'regala') {
    const n = Math.min(3, R.c[primo].pt);
    return {
      chi: vince,
      t: `${vince.length > 1 ? 'danno' : 'dà'} ${n === 1 ? 'un sorso' : n + ' sorsi'} a chi ${vince.length > 1 ? 'vogliono' : 'vuole'}`,
      da: n,
    };
  }
  return { chi: [], t: '' };
};
const cavScheda = (R, k) => {
  const x = R.c[k],
    t = TESTI.cavalli[x.i],
    chi = cavCon(R, k),
    voce = R.b && cavVoce(R),
    posto = R.s === 'arrivo' ? R.ord.indexOf(k) + 1 : 0,
    dentro = `<span class="su">${cavNum(k)}<b class="posiz" data-posto="${k}">${posto ? posto + 'º' : ''}</b></span><b class="nome">${esc(t.t)}</b>${R.s === 'punta' ? `<small>${esc(t.d)}</small>` : ''}<span class="quota"><b>${x.p}%</b><small>${punti(x.pt)}</small></span><span class="tifosi ${chi.length > 8 ? 'folla' : ''}">${chi.map(av).join('')}</span>`,
    classe = `cavallo ${posto === 1 ? 'primo' : ''}`;
  return voce
    ? `<button class="${classe}" data-a="cavP" data-v="${k}" style="--h:${CAV_COLORI[k]}" aria-label="${esc(t.t)}, numero ${k + 1}, vince ${x.p} volte su 100">${dentro}</button>`
    : `<div class="${classe}" style="--h:${CAV_COLORI[k]}">${dentro}</div>`;
};
G.cavalli = {
  n: 'Corsa dei cavalli',
  sub: 'Puntate e tifate',
  min: 2,
  ic: 'chess-knight',
  c: '#2b8f64',
  cerca: 'ippodromo scommesse quote puntare gara bere cavallo',
  tv: 'Puntate su un cavallo e fate il tifo.',
  how: [
    'Ognuno punta su un cavallo, dal telefono o qui. Accanto al nome c’è quante volte su 100 vince.',
    'Poi si corre. Il favorito vince più spesso degli altri, ma può anche arrivare ultimo.',
    'Chi ha il cavallo vincente prende i punti: pochi con il favorito, fino a 5 con quello a cui non credeva nessuno.',
    'Prima di iniziare si decide chi beve. Chi non beve fa il verso del cavallo.',
    'Non si puntano soldi. Le probabilità sono vere: chi vince è estratto a caso con quelle.',
  ],
  telefoni: 1,
  opz: () => [
    [
      'Quanti cavalli',
      S.cav.n > 6 ? 'Più sono, più è difficile indovinare' : 'Quelli in gara a ogni corsa',
      seg(
        'cavN',
        [4, 6, 8].map(n => [n, n]),
        S.cav.n,
      ),
    ],
    [
      'Chi beve un sorso',
      {
        perde: 'Tutti, tranne chi ha il cavallo vincente',
        ultimo: 'Solo chi ha puntato sul cavallo che arriva ultimo',
        regala: 'Chi vince fa bere chi vuole, fino a 3 sorsi',
        no: 'Si gioca solo per i punti',
      }[S.cav.b],
      seg(
        'cavB',
        [
          ['perde', 'Chi perde'],
          ['ultimo', 'Chi ha l’ultimo'],
          ['regala', 'Decide chi vince'],
          ['no', 'Nessuno'],
        ],
        S.cav.b,
      ),
    ],
  ],
  init: R => {
    const p = cavProbabilita(S.cav.n);
    R.c = p.map(p => ({ i: deal('cavalli'), p, pt: cavPunti(p) }));
    R.s = 'punta';
    apriVoto(R, {
      t: 'Su chi punti?',
      who: here(),
      o: R.c.map((x, k) => [k, cavNome(R, k)]),
      // sul telefono: numero, colore, nome, probabilità e punti
      tel: { v: 'cavalli', c: R.c.map((x, k) => [CAV_COLORI[k], cavNome(R, k), x.p, x.pt, cavScuro(k) ? 1 : 0]) },
    });
  },
  view: R => {
    let titolo = '',
      sotto = '';
    if (R.s === 'punta') {
      const w = chiVota(R.b),
        manca = w.filter(i => !(i in R.b.v)),
        n = w.length - manca.length,
        voce = cavVoce(R),
        voci = w.filter(i => !tel(i));
      titolo = voce
        ? `<b>${N(voce)}</b>, su chi punti?`
        : !n
          ? 'Puntate dal telefono'
          : manca.length && manca.length < 4
            ? `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`
            : `Hanno puntato in ${n} su ${w.length}`;
      sotto = `${
        voce && voci.length > 1 && voci.length < 9
          ? `<div class="row many">${voci.map(i => `<button class="chip" data-a="man" data-v="${i}" aria-pressed="${i === voce}">${av(i)}${N(i)}${i in R.b.v ? `&ensp;${cavNum(R.b.v[i])}` : ''}</button>`).join('')}</div>`
          : ''
      }${R.b.corre ? time('breve') : ''}${btn('chiudiV', n ? `Si parte: ${n} di ${w.length}` : 'Si parte', n === w.length ? 'pri' : '')}`;
    } else if (R.s === 'corsa') sotto = '<div class="strada" aria-hidden="true"><i id="strada"></i></div>';
    else {
      const [k] = R.ord,
        v = cavCon(R, k),
        b = cavBeve(R),
        tutti = b.chi.length === Object.keys(R.gio).length;
      titolo = `Vince <b>${esc(cavNome(R, k))}</b>`;
      sotto = `<p class="mid cavfine"><span>${
        v.length ? seGara(`${punti(R.c[k].pt)} a <b>${NN(v)}</b>`, `Bravi: <b>${NN(v)}</b>`) : 'Nessuno ci aveva puntato'
      }</span>${b.chi.length ? `<span>${ico('martini')} <b>${b.chi.length < 6 ? NN(b.chi) : tutti ? 'Tutti' : `In ${b.chi.length}`}</b> ${b.t}</span>` : ''}</p>${again('Altra corsa')}`;
    }
    return `<div class="cavalli ${R.s}"><p class="big l cronaca" id="cronaca" role="status">${titolo}</p><div class="cavcampo" id="cavCampo"></div><div class="cavschede n${R.c.length}">${R.c.map((_, k) => cavScheda(R, k)).join('')}</div><div class="cavsotto">${sotto}</div></div>`;
  },
  // senza TV: la corsa vista di lato, poi l'ordine d'arrivo
  tavola: R => {
    if (R.s === 'punta') return [];
    if (R.s === 'corsa') return [['corsa', R.c.map((_, k) => [cavNome(R, k), CAV_COLORI[k], k + 1, volti(cavCon(R, k))])]];
    const b = cavBeve(R),
      chi = i => volti(cavCon(R, i));
    return [
      ['t', `Vince ${cavNome(R, R.ord[0])}`],
      ['voti', R.ord.map((k, i) => [cavNome(R, k), `${i + 1}º`, chi(k), i ? 0 : 1])],
      ...(b.chi.length ? [['p', `\u0002${names(b.chi)}\u0003 ${b.t}`]] : []),
    ];
  },
  chiuso: (R, b) => {
    R.gio = b.v;
    R.ord = cavOrdine(R.c);
    R.via = pistaCopione(R.ord);
    R.s = 'corsa';
  },
  dopo: R => Pista.monta(R),
  stessa: { punta: 'pista', corsa: 'pista', arrivo: 'pista' },
  tel: (R, id) => {
    const k = R.gio?.[id];
    if (R.s === 'corsa')
      return k == null
        ? { v: 'attesa', t: 'Si corre!', s: 'Guarda la TV.' }
        : { v: 'attesa', t: `Forza ${cavNome(R, k)}!`, s: `Il tuo è il numero ${k + 1}. Guarda la TV.` };
    if (R.s !== 'arrivo' || k == null) return null;
    const posto = R.ord.indexOf(k) + 1,
      b = cavBeve(R),
      sorso = !b.chi.includes(id)
        ? ''
        : b.da
          ? `Fai bere ${b.da === 1 ? 'un sorso' : b.da + ' sorsi'} a chi vuoi.`
          : 'Un sorso, oppure fai il verso del cavallo.';
    return {
      v: 'attesa',
      t: posto === 1 ? 'Hai vinto!' : `${posto}º posto`,
      s: `${posto === 1 ? `${cavNome(R, k)} ce l’ha fatta${seGara(`: ${punti(R.c[k].pt)}`)}.` : `Ha vinto ${cavNome(R, R.ord[0])}.`}${sorso && '\n' + sorso}`,
    };
  },
  // chi va via non conta più: le facce e i sorsi si leggono da chi c'è
  uscito: () => {},
};
// il primo ha tagliato il traguardo e la ripresa è finita: punti a chi l'aveva scelto
const cavArrivo = R => {
  R.s = 'arrivo';
  give(cavCon(R, R.ord[0]), R.c[R.ord[0]].pt);
  if (cavCon(R, R.ord[0]).length) festa();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  cavN: v => {
    S.cav.n = +v;
  },
  cavB: v => (S.cav.b = v),
  // chi è senza telefono dice il cavallo e si tocca qui; poi tocca da solo al prossimo
  cavP: v => {
    const R = S.R,
      i = R.b && cavVoce(R);
    if (R.g !== 'cavalli' || !i) return;
    R.man = null;
    votato(i, +v);
  },
});
