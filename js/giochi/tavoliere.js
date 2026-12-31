// Forza 4, dama e scacchi: la partita è una sola. Che cosa cambia da un gioco all'altro sta in forza4.js, dama.js e scacchi.js (TVL),
// le regole in *-regole.js, il disegno in js/comune/tavoliere.js. Due persone o due squadre: chi gioca lo decide js/tv/sfidanti.js.
// R.s: set, gioco, esito (solo forza 4: tra una partita e l'altra), fine. R.sq i due lati: il primo è il Rosso o il Bianco.
// R.pos la posizione, R.storia quelle di prima, R.u l'ultima mossa (js/comune/tavoliere.js) e R.da quando è stata fatta, R.presa le caselle già
// toccate sulla TV, R.prom la promozione da scegliere, R.giri quante mosse ha fatto ogni lato (di chi è il turno in squadra),
// R.ore i secondi che restano a testa, R.patta chi l'ha proposta, R.pt le partite vinte, R.prox chi sfida chi ha vinto.
// S.tvl: m forza 4 al meglio di (1, 3, 5), chi muove in squadra ('turno' una mossa a testa, 'capo'), aiuti 1 se si vedono le mosse, minuti a testa.
const TVL = {};
const tvlL = R => {
  // le mosse di adesso: le chiedono la pagina e tutti i telefoni, si calcolano una volta sola
  if (tvlL.pos !== R.g + R.pos) [tvlL.pos, tvlL.L] = [R.g + R.pos, TVL[R.g].E.mosse(R.pos)];
  return tvlL.L;
};
const tvlT = R => TVL[R.g].E.turno(R.pos),
  tvlVeloce = R => R.g === 'forza4',
  tvlOro = R => !tvlVeloce(R) && R.min;
// chi fa la mossa per un lato. In squadra una mossa a testa, in ordine; oppure sempre il capitano. giu: quante mosse più avanti
const tvlChi = (R, k, giu = 0) => {
  const id = R.sq[k];
  if (!T(id)) return id;
  const L = team(id);
  return R.chi === 'capo' || !L.length ? capo(id) : L[(R.giri[k] + giu) % L.length].id;
};
// chi ha il tavoliere in mano: chi muove, o chi comanda se quella persona non ha il telefono (sulla TV si può sempre)
const tvlMano = R => {
  const chi = tvlChi(R, tvlT(R)),
    a = Comando.admin();
  if (tel(chi)) return chi;
  return !S.soloPc && a && tel(a) && accesoT(P(a)) ? a : null;
};
const tvlOrologio = R => {
  if (tvlVeloce(R)) return clock(tempoDi(R.g));
  if (!R.min) return basta(R);
  clock(R.ore[tvlT(R)]);
};
// i secondi di un lato, adesso
const tvlOra = (R, k) => (k === tvlT(R) && R.s === 'gioco' ? Math.max(0, (R.rest ?? R.end - Date.now()) / 1000) : R.ore[k]),
  tvlMin = s => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
const tvlVia = R => {
  Object.assign(R, {
    s: 'gioco',
    pos: TVL[R.g].E.inizio(R.nr % 2),
    storia: [],
    u: null,
    presa: [],
    prom: null,
    patta: null,
    come: '',
    li: null,
    ore: [R.min * 60, R.min * 60],
    turno: (R.turno || 0) + 1,
  });
  R.mosse++;
  tvlOrologio(R);
  tvlFinta(R);
};
const tvlPartita = R => {
  Object.assign(R, {
    m: tvlVeloce(R) ? S.tvl.m : 1,
    chi: S.tvl.chi,
    aiuti: S.tvl.aiuti,
    min: tvlVeloce(R) ? 0 : S.tvl[R.g],
    pt: [0, 0],
    giri: [0, 0],
    nr: 0,
    vince: null,
  });
  R.mosse ||= 0;
  Tavoliere.prepara(R.g);
  tvlVia(R);
};
// finita una partita: v chi l'ha vinta (0, 1, null se è pari), come è finita
const tvlFinita = (R, v, come, li) => {
  const serve = (R.m + 1) / 2;
  if (tvlOro(R)) R.ore[tvlT(R)] = tvlOra(R, tvlT(R));
  Object.assign(R, { come, li: li || null, presa: [], prom: null, patta: null, vince: v });
  R.mosse++;
  if (v != null) R.pt[v]++;
  if (tvlVeloce(R) && (v == null || R.pt[v] < serve)) {
    R.s = 'esito';
    clock(6);
    return v == null ? beep(200, 0.35, 'sine', 0.3) : setTimeout(good, calm ? 0 : 500);
  }
  R.s = 'fine';
  basta(R);
  // chi resta aspetta un altro sfidante: tra chi non gioca, quello che ha giocato meno
  R.fatte ||= {};
  R.sq.forEach(i => (R.fatte[i] = (R.fatte[i] || 0) + 1));
  R.prox = null;
  const altri = (R.modo === 'sq' ? pronte() : here()).filter(x => !R.sq.includes(x.id)),
    poche = Math.min(...altri.map(x => R.fatte[x.id] || 0)),
    L = altri.filter(x => (R.fatte[x.id] || 0) === poche);
  if (v != null && L.length) R.prox = L[rnd(L.length)].id;
  if (v == null) return give(R.sq, 1);
  give([R.sq[v]], TVL[R.g].punti);
  vittoria();
};
const tvlMossa = (R, id) => {
  if (!TVL[R.g] || R.s !== 'gioco') return;
  const m = tvlL(R).find(x => x.id === id),
    { E } = TVL[R.g];
  if (!m) return;
  const c = E.celle(R.pos),
    k = tvlT(R);
  if (tvlOro(R)) R.ore[k] = tvlOra(R, k);
  R.storia.push(R.pos);
  R.pos = E.fai(R.pos, m);
  R.giri[k]++;
  R.mosse++;
  R.u = {
    n: R.mosse,
    p: m.p,
    via: m.via.map(i => [i, c[i]]),
    ...(m.torre ? { torre: m.torre } : {}),
    ...(R.g === 'dama' && E.celle(R.pos)[m.p[m.p.length - 1]] !== c[m.p[0]] ? { dama: 1 } : {}),
  };
  R.da = Date.now();
  R.presa = [];
  R.prom = null;
  if (R.patta !== k) R.patta = null; // muovere vuol dire dire di no
  R.rip = null;
  tvlSuono(R);
  const e = E.esito(R.pos, R.storia);
  if (e) return tvlFinita(R, e.v, e.t, e.li);
  tvlOrologio(R);
  tvlFinta(R);
};
// il pezzo si sente quando si posa: legno per dama e scacchi, plastica per i gettoni, che rimbalzano
const tvlSuono = R => {
  const { u, g } = R,
    d = calm ? 0 : Tavoliere.durata(g, u) / 1000,
    tocco = (at, v = 0.3) => {
      beep(g === 'forza4' ? 330 : 190, 0.05, 'triangle', v, at);
      beep(g === 'forza4' ? 1250 : 720, 0.025, 'square', v * 0.22, at);
    };
  if (g === 'forza4') [0.57, 0.87, 0.99].forEach((x, i) => tocco(d * x, [0.34, 0.14, 0.06][i]));
  else if (g === 'dama' && u.via.length) u.via.forEach((_, i) => tocco((d * (i + 1)) / u.via.length));
  else tocco(d * 0.85, u.via.length ? 0.42 : 0.3);
  if (g === 'scacchi' && Scacchi.scacco(R.pos)) beep(880, 0.22, 'sine', 0.2, d + 0.05);
};
// le persone d'esempio muovono da sole: prendono quello che possono, se no una mossa a caso
const tvlFinta = R => {
  const chi = P(tvlChi(R, tvlT(R)));
  if (!chi?.f && !chi?.finto) return;
  const n = R.mosse;
  traPoco(
    R,
    1500,
    () => R.s === 'gioco' && R.mosse === n,
    () => {
      const { E } = TVL[R.g],
        k = tvlT(R),
        L = mix(tvlL(R)),
        vince = L.find(m => E.esito(E.fai(R.pos, m), R.storia)?.v === k),
        prende = L.filter(m => m.via.length);
      tvlMossa(R, (vince || prende[0] || L[0]).id);
    },
  );
};
const tvlObbligo = R => R.g === 'dama' && R.aiuti && R.s === 'gioco' && tvlL(R)[0]?.via.length > 0;
// quello che serve per disegnare, uguale sulla TV e sui telefoni
const tvlDisegno = R => ({
  c: TVL[R.g].E.celle(R.pos),
  u: R.u || undefined,
  sc: R.g === 'scacchi' && Scacchi.scacco(R.pos) ? Scacchi.re(R.pos, tvlT(R)) : undefined,
  li: R.li || undefined,
  matto: R.s === 'fine' && R.come === 'Scacco matto' ? Scacchi.re(R.pos, tvlT(R)) : undefined,
  ob: tvlObbligo(R) ? [...new Set(tvlL(R).map(m => m.p[0]))] : undefined,
});
const tvlCampo = R => {
  const { E } = TVL[R.g],
    o = tvlDisegno(R),
    L = R.s === 'gioco' ? tvlL(R) : [],
    al = Tavoliere.arrivi(L, R.presa),
    k = tvlT(R),
    chiama = i =>
      `data-a="tvlT" data-v="${i}" aria-label="${Tavoliere.casella(R.g, i)}${o.c[i] === '.' || R.g === 'forza4' ? '' : `, ${Tavoliere.nome(R.g, o.c[i])}`}"`,
    // con gli aiuti si tocca solo dove si può: con il telecomando ci sono meno caselle da attraversare
    si = R.prom
      ? []
      : R.g === 'forza4'
        ? L.map(m => m.p[0])
        : R.aiuti
          ? [...new Set([...L.map(m => m.p[0]), ...al])]
          : [...o.c].flatMap((x, i) => (E.lato(x) === k || R.presa.length ? [i] : []));
  return Tavoliere.html({
    ...o,
    g: R.g,
    chi: k,
    presa: R.presa,
    al: R.aiuti ? al : [],
    mossa: !calm && R.u && Date.now() - R.da < Tavoliere.durata(R.g, R.u),
    tasti: si.map(i => [i, chiama(i)]),
    classe: R.no ? `tvlno${R.no % 2}` : '',
  }).replace(/<\/div>$/, `${R.prom ? Tavoliere.promozione(k, x => `data-a="tvlP" data-v="${x}"`) : ''}</div>`);
};
// un lato: chi è, il suo colore, l'orologio, i pezzi che ha mangiato
const tvlLato = (R, k) => {
  const id = R.sq[k],
    ora = tvlT(R) === k && R.s === 'gioco',
    chi = tvlChi(R, k),
    poi = T(id) && R.chi !== 'capo' && team(id).length > 1 && tvlChi(R, k, 1);
  return `<div class="tvllato ${ora ? 'ora' : ''} ${R.s !== 'gioco' && R.vince === k ? 'primo' : ''}"><div class="tvlchi"><span class="tvlmio ${R.g === 'forza4' ? '' : 'tvllegno'}">${Tavoliere.icona(R.g, TVL[R.g].pezzo[k])}</span>${inPiedi(T(id) ? chi : id, R.s === 'fine' || R.s === 'esito' ? (R.vince === k ? 'esulta' : R.vince == null ? 'fianchi' : 'triste') : ora ? 'indica' : 'fermo', k)}<b class="nastro">${N(id)}</b></div>${
    T(id)
      ? `<p class="tvlsq"><span>${ora ? 'Muove ' : ''}<b>${N(chi)}</b>${poi ? `<small>poi ${N(poi)}</small>` : ''}</span></p>`
      : ''
  }${tvlOro(R) ? `<p class="tvlora cifre" data-tvl="${k}">${tvlMin(tvlOra(R, k))}</p>` : ''}${R.m > 1 ? `<p class="tvlpt cifre" aria-label="partite vinte">${R.pt[k]}</p>` : ''}${tvlPresi(R, k)}</div>`;
};
// i pezzi mangiati da un lato, dal più importante; negli scacchi anche di quanto si è avanti
const tvlPresi = (R, k) => {
  if (R.g === 'forza4') return '';
  const { E } = TVL[R.g],
    ha = pos => [...E.celle(pos)].filter(x => E.lato(x) === 1 - k),
    ora = ha(R.pos);
  if (R.g === 'dama') {
    const n = 12 - ora.length;
    return `<div class="tvlpresi ${n > 8 ? 'tanti' : ''}" aria-label="${n} mangiati">${n ? `<span>${Tavoliere.icona('dama', 'bn'[1 - k]).repeat(n)}</span>` : ''}</div>`;
  }
  const L = ha(R.storia[0] || R.pos);
  // un pedone promosso non è stato mangiato: si contano i tipi, e mai meno di zero
  const presi = [...'qrbnp'].flatMap(z => {
      const q = Y => Y.filter(x => x.toLowerCase() === z).length,
        manca = Math.max(0, q(L) - q(ora));
      return Array(z === 'p' ? Math.max(0, manca - tvlPromossi(L, ora)) : manca).fill(z);
    }),
    vale = Y => [...Y].reduce((s, x) => s + ({ q: 9, r: 5, b: 3, n: 3, p: 1 }[x.toLowerCase()] || 0), 0),
    miei = [...E.celle(R.pos)].filter(x => E.lato(x) === k),
    piu = vale(miei) - vale(ora);
  return `<div class="tvlpresi ${presi.length > 8 ? 'tanti' : ''}">${presi.length ? `<span>${presi.map(z => Tavoliere.icona('scacchi', k ? z.toUpperCase() : z)).join('')}</span>` : ''}${piu > 0 ? `<b>+${piu}</b>` : ''}</div>`;
};
const tvlPromossi = (prima, ora) =>
  [...'qrbn'].reduce((s, z) => {
    const q = Y => Y.filter(x => x.toLowerCase() === z).length;
    return s + Math.max(0, q(ora) - q(prima));
  }, 0);
const tvlNo = R => {
  R.no = (R.no || 0) + 1;
  beep(180, 0.16, 'square', 0.1);
};
const tvlTocca = (R, i) => {
  if (R.s !== 'gioco') return;
  if (tvlVeloce(R)) return tvlMossa(R, String(i % 7));
  const x = Tavoliere.tocca(tvlL(R), R.presa, i);
  if (!x) {
    if (R.presa.length || !R.aiuti) tvlNo(R);
    R.presa = [];
  } else if (x.presa) {
    R.presa = x.presa;
    beep(300, 0.03, 'triangle', 0.12);
  } else if (x.fatta.length > 1) R.prom = x.fatta.map(m => m.id);
  else tvlMossa(R, x.fatta[0].id);
};
const tvlSotto = R => {
  if (R.s === 'esito') return btn('tvlA', 'Avanti', 'pri');
  if (R.s === 'fine')
    return row(
      R.prox ? btn('tvlX', `Sfida ${N(R.prox)}`, 'pri') : '',
      btn('tvlV', 'Rivincita', R.prox ? '' : 'pri'),
      S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso') : btn('go', 'Tutti i giochi', '', 'home'),
      altro(btn('next', 'Scegliete chi gioca', 'sm')),
    );
  if (R.patta != null)
    return row(
      mid(`<b>${N(R.sq[R.patta])}</b> propone la patta`),
      btn('tvlD', 'Accetta', 'sm', 'si'),
      btn('tvlD', 'No', 'sm', 'no'),
    );
  if (tvlVeloce(R)) return '';
  return `<div class="row">${altro(
    btn('tvlD', sure === 'tvlD' ? 'Tocca ancora: patta' : 'Patta, siamo d’accordo', 'sm', 'due'),
    btn('tvlR', sure === 'tvlR' ? 'Tocca ancora: si arrende' : `${N(R.sq[tvlT(R)])} si arrende`, 'sm', tvlT(R) + '?'),
  )}</div>`;
};
const tvlTitolo = R => {
  const { nomi } = TVL[R.g],
    k = tvlT(R);
  if (R.s === 'gioco')
    return `<div class="row"><p class="mid">${
      R.g === 'scacchi' && Scacchi.scacco(R.pos) ? '<b class="tvlscacco">Scacco!</b> ' : ''
    }Tocca a <b>${N(tvlChi(R, k))}</b>, ${nomi[k]}${tvlObbligo(R) ? ': deve mangiare' : ''}</p>${tvlVeloce(R) ? `<b class="mid cifre" id="clock" role="timer">${left()}</b>` : ''}</div>`;
  return `<div class="tvlesito">${big(R.vince == null ? (R.s === 'esito' ? 'Pari: si rigioca' : 'Patta') : `Vince ${N(R.sq[R.vince])}!`, 'l')}${tvlVeloce(R) ? '' : mid(R.come, 'mu')}</div>`;
};
const tvlView = R => {
  if (R.s === 'set') return `${sfidaView(R)}${R.sel.length > 1 ? btn('tvlV', 'Si gioca', 'pri') : ''}`;
  return `${tvlTitolo(R)}<div class="tvlscena ${tvlVeloce(R) ? 'tvlscena-f' : ''} ${R.s === 'fine' ? 'finita' : ''}">${tvlLato(R, 0)}${tvlCampo(R)}${tvlLato(R, 1)}</div>${tvlSotto(R)}`;
};
const tvlTel = (R, id) => {
  if (R.s === 'set') return null;
  const l = latoDi(R, id),
    k = R.sq.indexOf(l),
    t = tvlT(R),
    chi = tvlChi(R, t),
    va = R.s === 'gioco' && tvlMano(R) === id,
    { nomi } = TVL[R.g],
    scacco = R.g === 'scacchi' && Scacchi.scacco(R.pos);
  if (!l && !va)
    return attendi(
      `${name(R.sq[0])} contro ${name(R.sq[1])}`,
      R.s === 'gioco'
        ? `Tocca a ${name(chi)}. Guarda la TV.`
        : `${R.vince == null ? 'Pari' : `Vince ${name(R.sq[R.vince])}`}. Guarda la TV.`,
    );
  const gioca = R.s === 'gioco' && !tvlVeloce(R) && l && (T(l) ? tvlChi(R, k) === id || capo(l) === id : true),
    chiede = gioca && R.patta === 1 - k,
    L = T(l) && R.chi !== 'capo' ? team(l) : [],
    // quando tocca a me, in squadra: quante mosse della mia squadra mancano
    fra = L.findIndex((_, i) => tvlChi(R, k, i) === id) - (t === k);
  return {
    v: 'tavoliere',
    k: `tv${R.id}.${R.mosse}.${R.s}.${R.patta ?? ''}`,
    tg: R.g,
    n: R.u?.n || 0,
    gi: !tvlVeloce(R) && (l ? k : t) ? 1 : undefined,
    io: va || !l ? t : k,
    nm: R.sq.map(name),
    pt: R.m > 1 ? R.pt : undefined,
    ...tvlDisegno(R),
    t:
      R.s === 'gioco'
        ? va
          ? chi === id
            ? tvlObbligo(R)
              ? 'Devi mangiare'
              : scacco
                ? 'Sei sotto scacco'
                : 'Tocca a te'
            : `Muovi per ${name(chi)}`
          : `Tocca a ${name(chi)}`
        : R.vince == null
          ? R.s === 'fine'
            ? 'Patta'
            : 'Pari: si rigioca'
          : R.vince === k
            ? R.s === 'fine'
              ? 'Hai vinto!'
              : 'Presa!'
            : `Vince ${name(R.sq[R.vince])}`,
    s:
      R.s !== 'gioco'
        ? tvlVeloce(R) && R.vince != null
          ? undefined
          : R.come
        : !va && L.length > 1 && fra >= 0
          ? fra === 0
            ? 'La prossima mossa della squadra è tua.'
            : `Prima di te ${fra === 1 ? 'c’è un compagno' : `ci sono ${fra} compagni`}.`
          : va && chi !== id
            ? `Gioca ${nomi[t]}.`
            : undefined,
    ai: R.aiuti ? 1 : undefined,
    // l'orologio che va lo fa scorrere il telefono, da «e»: i suoi secondi si mandano solo se è fermo, se no la schermata cambierebbe sempre
    or: tvlOro(R)
      ? {
          t: [0, 1].map(x => (x === t && R.s === 'gioco' && R.rest == null ? 0 : Math.ceil(tvlOra(R, x)))),
          k: R.s === 'gioco' ? t : -1,
          e: R.rest == null ? R.end || 0 : 0,
        }
      : undefined,
    calmo: va && chi === id ? undefined : 1,
    ...(va ? { na: 'tvlM', o: tvlL(R).map(m => [m.id, '', m.p, m.via, ...(m.torre ? [m.torre] : [])]) } : {}),
    ...(chiede
      ? {
          b: [
            ['tvlD', 'si', 'Accetta la patta', 'pri'],
            ['tvlD', 'no', 'No, si continua'],
          ],
          pp: name(R.sq[R.patta]),
        }
      : gioca
        ? {
            b: [...(R.patta === k ? [] : [['tvlD', String(k), 'Proponi patta']]), ['tvlR', String(k), 'Mi arrendo']],
            pa: R.patta === k ? 1 : undefined,
          }
        : {}),
  };
};
/* quello che è uguale per i tre giochi: ognuno aggiunge nome, regole e scelte sue */
const tvlGioco = o => ({
  min: 2,
  prep: 1,
  corrNota: 'Si torna indietro di una mossa alla volta.',
  corr: R =>
    R.s === 'gioco' && (R.storia.length || R.rip?.length)
      ? [
          {
            k: 'mosse',
            id: '-',
            v: R.storia.length,
            min: 0,
            max: R.storia.length + (R.rip?.length || 0),
            nome: 'Mosse fatte',
            cosa: 'mosse',
          },
        ]
      : [],
  corrFa: (R, k, id, v) => {
    const n = R.storia.length,
      tutte = [...R.storia, R.pos, ...(R.rip || [])];
    if (R.s !== 'gioco' || !tutte[+v] || !Number.isInteger(+v)) return;
    for (let i = Math.min(n, +v); i < Math.max(n, +v); i++) R.giri[TVL[R.g].E.turno(tutte[i])] += +v > n ? 1 : -1;
    if (tvlOro(R)) R.ore[tvlT(R)] = tvlOra(R, tvlT(R));
    Object.assign(R, {
      storia: tutte.slice(0, +v),
      pos: tutte[+v],
      rip: tutte.slice(+v + 1),
      u: null,
      presa: [],
      prom: null,
      patta: null,
    });
    R.mosse++;
    tvlOrologio(R);
    return n;
  },
  init: R => {
    sfidaInit(R, 2);
    if (R.sel.length < 2) R.sel = draw(R.g, 2);
    Tavoliere.prepara(R.g);
  },
  tavola: () => [], // il tavoliere, gli orologi e chi muove sono già su ogni telefono
  view: tvlView,
  tel: tvlTel,
  fa: () => 'muove',
  stessa: { esito: 'gioco', fine: 'gioco' },
  // i pulsanti sulla TV spariscono quando la mossa è sul telefono di chi gioca
  suo: R => (R.s === 'gioco' ? [[tvlChi(R, tvlT(R)), 'tvlT tvlP']] : []),
  dopo: R => {
    if (!R.u || calm) return;
    Tavoliere.anima($('#app .tvl'), R.g, R.u, 0, Date.now() - R.da);
  },
  tic: R => {
    if (!tvlOro(R) || R.s !== 'gioco') return;
    const k = tvlT(R),
      s = tvlOra(R, k),
      e = $(`#app [data-tvl="${k}"]`),
      t = tvlMin(s);
    if (!e || e.textContent === t) return;
    e.textContent = t;
    e.classList.toggle('poco', s <= 30);
    if (s <= 10) beep(560, 0.08);
  },
  uscito: sfidaUscito,
  end: R => {
    if (R.s === 'esito') return tvlAvanti(R);
    if (tvlVeloce(R)) {
      const L = tvlL(R);
      say('Tempo scaduto: mossa a caso');
      return tvlMossa(R, L[rnd(L.length)].id);
    }
    const k = tvlT(R);
    R.ore[k] = 0;
    // chi finisce il tempo perde, ma non se l'altro non potrebbe mai dare matto (FIDE 6.9)
    if (R.g === 'scacchi' && !Scacchi.puoVincere(R.pos, 1 - k)) tvlFinita(R, null, 'Tempo finito, ma l’altro non può dare matto');
    else tvlFinita(R, 1 - k, `${name(R.sq[k])} ha finito il tempo`);
  },
  ...o,
});
const tvlAvanti = R => {
  R.nr++; // comincia l'altro
  R.vince = null;
  tvlVia(R);
};
// chi gioca in squadra, uguale per tutti e tre: ha senso solo se ci sono le squadre
const tvlOpzChi = () => [
  'In squadra muove',
  S.tvl.chi === 'turno'
    ? 'Una mossa a testa, in ordine. Gli altri possono consigliare'
    : 'Solo il capitano. Gli altri possono consigliare',
  seg(
    'tvlS',
    [
      ['chi|turno', 'Uno alla volta'],
      ['chi|capo', 'Il capitano'],
    ],
    'chi|' + S.tvl.chi,
  ),
];
const tvlOpzAiuti = () => [
  'Mosse possibili',
  S.tvl.aiuti ? 'Toccato un pezzo si vede dove può andare' : 'Si gioca a memoria',
  seg(
    'tvlS',
    [
      ['aiuti|1', 'Si vedono'],
      ['aiuti|0', 'Nascoste'],
    ],
    'aiuti|' + S.tvl.aiuti,
  ),
];
const tvlOpzOre = (g, L) => [
  'Tempo a testa',
  S.tvl[g] ? 'Per tutta la partita: chi lo finisce perde' : 'Ognuno pensa quanto vuole',
  seg('tvlS', [...L.map(x => [`${g}|${x}`, `${x} min`]), [`${g}|0`, 'Senza limite']], `${g}|${S.tvl[g]}`),
];

/* azioni dei pulsanti */
Object.assign(ACT, {
  tvlS: v => {
    const [k, x] = v.split('|');
    S.tvl[k] = k === 'chi' ? x : +x;
  },
  // la prima volta i lati escono a caso, alla rivincita si scambiano i colori
  tvlV: () => {
    const R = S.R;
    if (R.s === 'set' && sfidaPochi(R)) return;
    R.sq = R.s === 'set' ? mix(R.sel) : [R.sq[1], R.sq[0]];
    tvlPartita(R);
  },
  // chi vince resta, e lo sfida un altro
  tvlX: () => {
    const R = S.R,
      vince = R.sq[R.vince];
    if (!vince || !R.prox) return;
    R.sq = R.vince ? [vince, R.prox] : [R.prox, vince];
    tvlPartita(R);
  },
  tvlT: v => tvlTocca(S.R, +v),
  tvlP: v =>
    tvlMossa(
      S.R,
      S.R.prom?.find(x => x[4] === v),
    ),
  tvlM: v => tvlMossa(S.R, v),
  tvlA: () => {
    if (S.R.s === 'esito') tvlAvanti(S.R);
  },
  tvlD: v => {
    const R = S.R;
    if (R.s !== 'gioco') return;
    if (v === 'no') R.patta = null;
    else if (v === 'si') return tvlFinita(R, null, 'Patta d’accordo');
    else if (v === 'due') {
      if (sure !== 'tvlD') {
        sure = 'tvlD';
        return 1;
      }
      return tvlFinita(R, null, 'Patta d’accordo');
    } else R.patta = +v;
    R.mosse++; // cambia la schermata dei due telefoni
  },
  tvlR: v => {
    const R = S.R;
    if (R.s !== 'gioco') return;
    // dalla TV si chiede conferma; il telefono l'ha già chiesta
    if (v[1] && sure !== 'tvlR') {
      sure = 'tvlR';
      return 1;
    }
    const k = +v[0];
    tvlFinita(R, 1 - k, `${name(R.sq[k])} si arrende`);
  },
});

/* il telecomando e le frecce della tastiera: da una casella si va alla più vicina, in quella direzione, tra quelle che si possono toccare */
document.addEventListener('keydown', e => {
  const R = S.view === 'game' && S.R,
    box = R && TVL[R.g] && R.s === 'gioco' && !side && !shotOn && !$('#regole').open && $('#app .tvl'),
    passo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!box || !passo) return;
  const L = [...box.querySelectorAll('button[data-a]')],
    qui = document.activeElement,
    centro = x => (q => [q.left + q.width / 2, q.top + q.height / 2])(x.getBoundingClientRect());
  if (!L.length) return;
  let a;
  if (!L.includes(qui)) {
    // dai pulsanti sopra si entra scendendo, da quelli sotto salendo
    if (qui?.closest?.('#top,#nav') && passo[1] < 1) return;
    a = passo[1] > 0 && qui?.closest?.('.row') && !qui.closest('#top') ? null : L[L.length >> 1];
  } else {
    const [x, y] = centro(qui),
      lungo = b => (centro(b)[0] - x) * passo[0] + (centro(b)[1] - y) * passo[1],
      storto = b => Math.abs((centro(b)[0] - x) * passo[1]) + Math.abs((centro(b)[1] - y) * passo[0]),
      avanti = L.filter(b => lungo(b) > 4),
      peso = b => lungo(b) + storto(b) * 2.2;
    a = avanti.length
      ? avanti.reduce((m, b) => (peso(b) < peso(m) ? b : m))
      : passo[1] && (passo[1] < 0 ? $('#top [data-a]') : box.parentNode.parentNode.querySelector('.tvlscena ~ .row [data-a]'));
  }
  if (!a) return;
  e.preventDefault();
  a.focus();
});
