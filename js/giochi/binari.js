// Gioco: Binario morto. Uno guida il treno, gli altri in due squadre: ognuna difende chi sta sul suo binario e convince a investire gli altri.
// Chi resta sotto si segna un investimento; alla fine vince chi ne ha di meno. Carte: js/testi/binari.js, disegni: js/comune/passeggeri.js,
// il treno e i binari sulla TV: js/giochi/binari-treno.js, sul telefono: js/telefono/binari.js, le proposte dei compagni: js/tv/proposte.js.
// R.s: 'squadre' → 'inn' un innocente sul proprio binario → 'col' un colpevole su quello degli altri → 'mod' una modifica a chi si vuole →
// 'arringa' si parla → 'decidi' → 'treno' → 'ris' → … 'fine'. 'posa': le carte le ha messe il caso, si guarda e si va avanti.
// R.mac chi guida, R.sq le due squadre (0 rossa, 1 blu), R.cp i capitani, R.tr i due binari: [{ i carta, m: [modifiche] }],
// R.ma le carte in mano ('t0' e 't1' quelle dei capitani, poi quelle dei compagni), R.gio che cosa ha giocato ogni squadra in questo momento,
// R.pas il telefono che passa a una squadra che non ne ha, R.morti quante volte ognuno è finito sotto, R.gui quante volte ha guidato.
const BIN_ORA = ['inn', 'col', 'mod'],
  BIN_MAZZO = { inn: 'i', col: 'c', mod: 'x' };
const binTesto = (R, i) => TESTI.passeggeri[i].t.replaceAll('{m}', name(R.mac)),
  binDi = (R, id) => R.sq.findIndex(L => L.includes(id)),
  binAdesso = R => BIN_ORA.includes(R.s),
  binK = (R, t) => `bi${R.id}.${R.n}.${R.s}.${t}`,
  // tutte le carte in giro adesso: sui binari e nelle mani
  binFuori = R => [
    ...R.tr.flatMap(L => L.flatMap(x => [x.i, ...x.m])),
    ...Object.values(R.ma || {}).flat(),
    ...(R.gio || []).flatMap(x => (x ? [x.c] : [])),
  ];
// n carte da un mazzo: prima quelle viste meno volte (S.bin.u: 1 se è passata in mano, 100 se l'hanno letta tutti sui binari), così in una
// serata sui binari non si ripetono finché ce ne sono altre
const binPesca = (R, m, n) => {
  const u = (S.bin.u ||= {}),
    no = new Set(binFuori(R)),
    L = mix(numeri(TESTI.passeggeri).filter(i => TESTI.passeggeri[i].m === m && !no.has(i)))
      .sort((a, b) => (u[a] || 0) - (u[b] || 0))
      .slice(0, n);
  L.forEach(i => (u[i] = (u[i] || 0) + 1));
  return L;
};
const binLetta = i => (S.bin.u[i] = (S.bin.u[i] || 0) + 100);
// chi gioca per una squadra dal suo telefono: il capitano o, se il suo non va, un compagno
const binAttore = (R, t) => [R.cp[t], ...R.sq[t]].find(i => attivo(P(i))) || null;
// una squadra senza telefoni: se ce n'è uno da farsi passare lo usa, se no le carte le mette il caso
const binPuo = (R, t) =>
  S.bin.p !== 'caso' && (!!binAttore(R, t) || (R.sq[t].some(i => !P(i)?.f) && here().some(p => attivo(p))));
// il telefono da passarsi: quello di chi guida, che non ha carte da nascondere; se no quello di chi ha già giocato
const binPresta = R => {
  if (!binAdesso(R)) return null;
  const manca = t => !R.gio[t] && binPuo(R, t) && !binAttore(R, t),
    va = su => attivo(P(su)) && (su === R.mac || R.gio[binDi(R, su)] || binDi(R, su) < 0);
  if (R.pas && manca(R.pas.t) && va(R.pas.su)) return R.pas;
  const t = [0, 1].find(manca),
    su = t == null ? null : [R.mac, ...here().map(p => p.id)].find(va);
  return (R.pas = su ? { t, su, ok: 0 } : null);
};
// il telefono è in mano a un altro (js/tv/segreti.js)
const binPrestato = (R, id) => !!R.pas?.ok && R.pas.su === id && binPresta(R) === R.pas;
const binCapo = (R, t) => {
  const L = R.sq[t].map(P).filter(Boolean),
    si = L.filter(attivo),
    x = si.length ? si : L,
    m = Math.min(...x.map(p => R.capo[p.id] || 0));
  return mix(x.filter(p => (R.capo[p.id] || 0) === m))[0]?.id;
};
// quanti turni: 0 finché volete, 'giro' uno a testa, se no quello che conviene in quanti siete
const binFinito = R => {
  if (!S.bin.t) return false;
  const L = here().map(p => R.gui[p.id] || 0),
    n = L.length;
  return S.bin.t === 'auto' && n > 7 ? R.n >= 6 : Math.min(...L) >= (n < 5 ? 2 : 1);
};
const binTurno = R => {
  const L = here(),
    gia = Object.values(R.morti);
  // chi arriva a partita iniziata parte da quanti ne hanno gli altri in media
  L.forEach(p => (R.morti[p.id] ??= gia.length ? Math.round(gia.reduce((a, b) => a + b, 0) / gia.length) : 0));
  const base = Math.min(...L.map(p => R.gui[p.id] ?? Infinity));
  L.forEach(p => (R.gui[p.id] ??= Number.isFinite(base) ? base : 0));
  const meno = Math.min(...L.map(p => R.gui[p.id])),
    chi = L.filter(p => R.gui[p.id] === meno),
    altri = chi.filter(p => p.id !== R.mac);
  R.n++;
  R.mac = mix(altri.length ? altri : chi)[0].id;
  // squadre nuove a ogni turno, uguali o quasi, e i telefoni divisi tra le due
  const altre = L.filter(p => p.id !== R.mac),
    x = rnd(2);
  R.sq = [[], []];
  [...mix(altre.filter(attivo)), ...mix(altre.filter(p => !attivo(p)))].forEach((p, i) => R.sq[(i + x) % 2].push(p.id));
  R.cp = [binCapo(R, 0), binCapo(R, 1)];
  Object.assign(R, {
    s: 'squadre',
    tr: [[], []],
    ma: {},
    gio: [null, null],
    pas: null,
    via: null,
    tu: null,
    nuovi: [],
    cambio: 0,
  });
  basta(R);
  Proposte.via(R);
};
const binFase = (R, s) => {
  Object.assign(R, { s, gio: [null, null], ma: {}, pas: null });
  Proposte.via(R);
  basta(R);
  for (const t of [0, 1]) {
    R.ma['t' + t] = binPesca(R, BIN_MAZZO[s], 3);
    // ai compagni carte loro da proporre: di meno se si è in tanti. Con le carte ufficiali vedono le tre del capitano
    if (S.bin.m === 'loro' && binPuo(R, t))
      R.sq[t].forEach(
        i => i !== R.cp[t] && (R.ma[i] = binPesca(R, BIN_MAZZO[s], R.sq[t].length > 7 ? 1 : R.sq[t].length > 3 ? 2 : 3)),
      );
  }
  R.tocca = [0, 1].some(t => binPuo(R, t));
  for (const t of [0, 1]) if (!binPuo(R, t)) binCaso(R, t);
  // se un telefono deve passare di mano non c'è fretta
  if (R.tocca && !binPresta(R)) clock(S.bin.s);
  binPronti(R);
};
const binDove = R => R.tr.flatMap((L, a) => L.map((_, b) => [a, b]));
// il tempo è finito, o la squadra non ha un telefono: la carta più proposta, se no una a caso tra quelle del capitano
const binCaso = (R, t) => {
  const voti = {};
  for (const [, v] of Proposte.lista(R, binK(R, t), R.sq[t])) {
    const k = JSON.stringify([v.g, v.su]);
    voti[k] = (voti[k] || 0) + 1;
  }
  const L = Object.keys(voti),
    top = Math.max(...Object.values(voti)),
    dove = binDove(R),
    [g, su] = L.length ? JSON.parse(mix(L.filter(k => voti[k] === top))[0]) : [mix(R.ma['t' + t])[0], dove[rnd(dove.length)]];
  R.gio[t] = { c: g, su: R.s === 'mod' ? su : null };
};
// tutte e due hanno giocato: le carte si scoprono insieme
const binPronti = R => {
  if (!binAdesso(R) || !R.gio[0] || !R.gio[1]) return;
  const s = R.s;
  R.nuovi = [];
  [0, 1].forEach(t => {
    const { c, su } = R.gio[t];
    if (s === 'mod') {
      R.tr[su[0]][su[1]].m.push(c);
      R.nuovi.push(su.join());
    } else {
      const a = s === 'inn' ? t : 1 - t;
      R.nuovi.push([a, R.tr[a].push({ i: c, m: [] }) - 1].join());
    }
    binLetta(c);
  });
  R.quando = Date.now();
  R.gio = [null, null];
  R.ma = {};
  R.pas = null;
  basta(R);
  beep(660, 0.1);
  if (!R.tocca && s !== 'mod') R.poiF = BIN_ORA[BIN_ORA.indexOf(s) + 1];
  if (s === 'mod') return binArringa(R);
  if (R.tocca) return binFase(R, BIN_ORA[BIN_ORA.indexOf(s) + 1]);
  R.s = 'posa';
};
const binArringa = R => {
  const t = tempoDi('binari');
  R.s = 'arringa';
  R.tu = S.bin.a === 'turni' && t > 0 ? rnd(2) : null;
  R.primo = R.tu;
  if (t > 0) clock(R.tu == null ? t : Math.round(t / 2));
};
const binTira = (R, v) => {
  if (!['arringa', 'decidi'].includes(R.s) || ![0, 1].includes(v)) return;
  R.via = v;
  R.sotto = R.sq[v].filter(P);
  R.sotto.forEach(i => (R.morti[i] = (R.morti[i] || 0) + 1));
  R.gui[R.mac] = (R.gui[R.mac] || 0) + 1;
  R.sq.forEach((L, t) => L[0] && (R.capo[R.cp[t]] = (R.capo[R.cp[t]] || 0) + 1));
  R.s = 'treno';
  R.quando = Date.now();
  clock(calm ? 1 : 5);
  R.len = 2; // un tempo che non si vede: niente ticchettio
  Treno.suona();
};
// dal meno al più investito: i primi tre livelli
const binOrdine = R =>
    here()
      .map(p => p.id)
      .filter(i => i in R.morti)
      .sort((a, b) => R.morti[a] - R.morti[b]),
  binLivelli = R => [...new Set(binOrdine(R).map(i => R.morti[i]))].slice(0, 3),
  binPosto = (R, i) =>
    1 +
    new Set(
      binOrdine(R)
        .map(j => R.morti[j])
        .filter(x => x < R.morti[i]),
    ).size,
  volte = n => (n ? `${n} ${n === 1 ? 'volta' : 'volte'}` : 'mai');
const binFine = R => {
  if (R.s === 'fine') return;
  basta(R);
  R.s = 'fine';
  if (!R.giocati) return;
  const lv = binLivelli(R);
  let detto = '';
  award(
    binOrdine(R).flatMap(i => (lv.includes(R.morti[i]) ? [[i, 3 - lv.indexOf(R.morti[i])]] : [])),
    undefined,
    false,
    t => (detto = t),
  );
  Podio.parte(
    lv.length,
    () => S.R === R && S.view === 'game' && R.s === 'fine',
    () => {
      if (detto) say(detto);
      vittoria();
    },
  );
};
const binClassifica = (R, solo) => {
  const L = binOrdine(R).filter(i => !solo || solo(i));
  return L.length
    ? `<div class="gradu ${L.length > 8 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map((i, k) => `<div class="${binPosto(R, i) === 1 ? 'primo' : ''}" style="--k:${k}"><b class="posto">${binPosto(R, i)}</b>${av(i)}<span class="g">${N(i)}</span><b>${R.morti[i]}</b></div>`).join('')}</div>`
    : '';
};
// i due binari per i telefoni: [testo, disegno, 1 se colpevole, modifiche, 1 se appena arrivata]
const binTr = R =>
  R.tr.map((L, a) =>
    L.map((x, b) => {
      const c = TESTI.passeggeri[x.i];
      return [binTesto(R, x.i), c.d, c.m === 'c' ? 1 : 0, x.m.map(i => binTesto(R, i)), R.nuovi.includes([a, b].join()) ? 1 : 0];
    }),
  );
const binCarta = (R, i) => {
  const c = TESTI.passeggeri[i];
  return [i, binTesto(R, i), c.d || '', c.m === 'c' ? 1 : 0];
};
const BIN_FARE = {
  inn: ['Un innocente sul vostro binario', 'Più è simpatico, più è difficile investirvi.'],
  col: ['Un colpevole sul binario degli altri', 'Il peggiore che avete: deve far passare il treno di là.'],
  mod: ['Una modifica a chi volete', 'Salva uno dei vostri o rovina uno dei loro.'],
};
// la schermata di chi sceglie una carta: decide il capitano, gli altri propongono
const binScegli = (R, t, chi, prestito) => {
  const capo = prestito || chi === binAttore(R, t),
    k = binK(R, t),
    ma = (capo || S.bin.m !== 'loro' ? R.ma['t' + t] : R.ma[chi]) || [];
  return {
    v: 'binari',
    k,
    sq: t,
    capo: capo ? 1 : 0,
    fa: R.s,
    t: BIN_FARE[R.s][0],
    s: capo ? BIN_FARE[R.s][1] : `Gioca ${name(binAttore(R, t))}. Proponi una carta: la vede solo chi gioca.`,
    c: ma.map(i => binCarta(R, i)),
    tr: binTr(R),
    ...(capo
      ? {
          pr: Proposte.lista(R, k, R.sq[t]).map(([x, v]) => [x, binCarta(R, v.g), v.su, v.n]),
          soli: R.sq[t].length < 2 ? 1 : undefined,
        }
      : { my: Proposte.mia(R, k, chi), a: name(binAttore(R, t)) }),
  };
};
G.binari = {
  n: 'Binario morto',
  sub: 'Chi investe il treno?',
  cerca: 'treno tram trolley carrello binari leva capitano colpevoli innocenti macchinista trauma dilemma investire',
  ic: 'train-front',
  c: '#c2410c',
  min: 3,
  tv: 'Due binari, un treno: convincete chi guida a investire gli altri.',
  how: [
    'A turno uno guida il treno. Gli altri si dividono in due squadre, una per binario, e ogni squadra ha un capitano.',
    'Ogni squadra mette un innocente sul suo binario, un colpevole su quello degli altri e una modifica a chi vuole.',
    'Poi si parla: convincete chi guida a passare sull’altro binario. Quando ha deciso, tira la leva.',
    'Le carte le gioca il capitano dal telefono. I compagni gli propongono le loro, con una nota, senza farsi sentire.',
    'Chi sta sul binario scelto si segna un investimento. Alla fine vince chi ne ha di meno.',
  ],
  telefoni: 1,
  opz: () => [
    [
      'Il capitano',
      S.bin.c === 'voi' ? 'Lo scegliete voi a ogni turno, toccando il nome' : 'A sorte, uno nuovo a ogni turno',
      seg(
        'binC',
        [
          ['sorte', 'A sorte'],
          ['voi', 'Lo scegliete voi'],
        ],
        S.bin.c,
      ),
    ],
    [
      'Quanti turni',
      S.bin.t === 'auto'
        ? here().length > 7
          ? 'Sei turni: dura circa mezz’ora'
          : here().length < 5
            ? 'Ognuno guida due volte'
            : 'Ognuno guida una volta'
        : S.bin.t
          ? here().length < 5
            ? 'Ognuno guida due volte'
            : 'Ognuno guida una volta'
          : 'Finite voi quando volete',
      seg(
        'binT',
        [
          ['auto', 'Consigliati'],
          ['giro', 'Guidano tutti'],
          [0, 'Senza limite'],
        ],
        S.bin.t,
      ),
    ],
    inFondo([
      'Le carte dei compagni',
      S.bin.m === 'loro' ? 'Ognuno ha carte sue da proporre al capitano' : 'Tre per squadra: tutti vedono quelle del capitano',
      seg(
        'binM',
        [
          ['loro', 'Una mano a testa'],
          ['tre', 'Tre per squadra'],
        ],
        S.bin.m,
      ),
    ]),
    inFondo([
      'Chi mette le carte',
      S.bin.p === 'caso'
        ? 'Le mette il caso: si parla e basta, ed è più veloce'
        : 'Le squadre, dal telefono. Senza telefoni le mette il caso',
      seg(
        'binP',
        [
          ['tel', 'Le squadre'],
          ['caso', 'Il caso'],
        ],
        S.bin.p,
      ),
    ]),
    inFondo([
      'Tempo per la carta',
      'Se finisce si gioca la carta più proposta, o una a caso',
      seg(
        'binS2',
        [
          [40, '40 s'],
          [60, '60 s'],
          [90, '90 s'],
        ],
        S.bin.s,
      ),
    ]),
    inFondo([
      'Come si parla',
      S.bin.a === 'turni' ? 'Metà del tempo a una squadra, poi all’altra' : 'Tutti insieme, uno sull’altro',
      seg(
        'binA',
        [
          ['insieme', 'Tutti insieme'],
          ['turni', 'Una alla volta'],
        ],
        S.bin.a,
      ),
    ]),
    sorsoOpz('binari', 'Chi finisce sotto', 'Chi finisce sotto il treno beve un sorso, se ha scelto di bere'),
  ],
  tempi: { s: 'Per convincere chi guida', L: [60, 90, 120], base: 90, altro: [30, 600] },
  stessa: { inn: 'b', col: 'b', mod: 'b', posa: 'b', arringa: 'b', decidi: 'b', treno: 'b', ris: 'b' },
  init: R => {
    Object.assign(R, { n: 0, giocati: 0, mac: null, morti: {}, gui: {}, capo: {}, nuovi: [], tr: [[], []] });
    binTurno(R);
  },
  view: R => {
    if (R.s === 'fine') return binFineView(R);
    if (R.s === 'squadre') return binSquadreView(R);
    return binTreniView(R);
  },
  tel: (R, id) => {
    const t = binDi(R, id),
      mac = id === R.mac,
      chi = name(R.mac),
      k = `bi${R.id}.${R.n}.${R.s}`;
    if (R.s === 'fine')
      return !R.giocati || !(id in R.morti)
        ? attendi('Partita finita.', 'Guarda la TV.')
        : attendi(
            `${binPosto(R, id)}° posto`,
            R.morti[id] ? `Sei finito sotto ${volte(R.morti[id])}.` : 'Il treno non ti ha mai preso.',
          );
    if (!mac && t < 0) return attendi(G.binari.n, 'Entri al prossimo turno. Intanto aiuta chi guida a decidere.');
    if (R.s === 'squadre')
      return mac
        ? {
            v: 'attesa',
            k,
            t: 'Guidi tu il treno',
            s: 'Gli altri provano a convincerti. Alla fine decidi su quale binario passare.',
            b: [['binV', '', 'Si parte', 'pri']],
            chi: volti([id]),
          }
        : {
            v: 'attesa',
            k,
            t: `Squadra ${Passeggeri.SQ[t].toLowerCase()}`,
            s: `${R.cp[t] === id ? 'Il capitano sei tu: giochi le carte per tutti.' : `Capitano: ${name(R.cp[t])}.`} Guida ${chi}.`,
            chi: volti(R.sq[t]),
            calmo: 1,
            ...(S.bin.c === 'voi' && R.cp[t] !== id ? { b: [['binCp', id, 'Faccio io il capitano', '']] } : {}),
          };
    const p = binPresta(R);
    if (p?.su === id) {
      const x = R.cp[p.t];
      if (p.ok) return { ...binScegli(R, p.t, x, 1), per: name(x) };
      return {
        v: 'parola',
        k: `${k}.${p.t}.p`,
        t: 'Passa il telefono a',
        w: name(x),
        s: `Gioca la carta per la squadra ${Passeggeri.SQ[p.t].toLowerCase()}. Poi te lo ridà.`,
        b: [['binIo', String(p.t), `Sono ${name(x)}`, 'pri']],
        lib: 1,
      };
    }
    if (binAdesso(R)) {
      if (mac)
        return {
          v: 'binari',
          k,
          t: 'Le squadre scelgono',
          s: 'Tra poco tocca a te: intanto guarda chi c’è sui binari.',
          tr: binTr(R),
          calmo: 1,
        };
      if (!R.gio[t] && binAttore(R, t)) return binScegli(R, t, id);
      return {
        v: 'binari',
        k: `${k}.${t}.a`,
        sq: t,
        t: R.gio[t] ? 'Carta giocata' : `Tocca a ${name(R.cp[t])}`,
        s: R.gio[t] ? 'Si scopre quando hanno scelto anche gli altri.' : 'Usa il telefono di un altro.',
        tr: binTr(R),
      };
    }
    if (R.s === 'posa')
      return { v: 'binari', k: `${k}.${R.poiF}`, sq: t < 0 ? undefined : t, t: 'Guarda chi arriva', s: '', tr: binTr(R) };
    if (['arringa', 'decidi'].includes(R.s))
      return mac
        ? {
            v: 'binari',
            k,
            t: 'Su quale binario passi?',
            s: R.s === 'arringa' ? 'Ascoltali, poi tira la leva quando vuoi.' : 'Tempo scaduto: decidi.',
            tr: binTr(R),
            leva: 1,
            b: [
              ['binL', '0', 'Binario rosso', ''],
              ['binL', '1', 'Binario blu', ''],
            ],
          }
        : {
            v: 'binari',
            k,
            sq: t,
            t: R.s === 'decidi' ? `Decide ${chi}` : R.tu == null || R.tu === t ? `Convinci ${chi}` : 'Adesso parlano gli altri',
            s: R.s === 'decidi' ? 'Silenzio in carrozza.' : 'Il treno deve passare dall’altra parte.',
            tr: binTr(R),
          };
    if (R.s === 'treno') return attendi('Il treno parte…', 'Guarda la TV.');
    if (mac) return { ...attendi('Fatto', `Sotto ci è finita la squadra ${Passeggeri.SQ[R.via].toLowerCase()}.`), k };
    return attendi(
      R.via === t ? 'Il treno è passato su di voi' : 'Salvi!',
      R.via === t
        ? `Finora ti ha preso ${volte(R.morti[id] || 0)}. ${sorsoTel(R, R.sotto, id)}`.trim()
        : R.morti[id]
          ? `Finora ti ha preso ${volte(R.morti[id])}.`
          : 'Il treno non ti ha ancora mai preso.',
    );
  },
  // le carte giocate e le proposte: v = { g carta, su: [binario, posto] o null, n nota }
  voto: (R, id, k, v) => {
    if (!binAdesso(R) || !v || typeof v !== 'object') return;
    const p = binPresta(R),
      prestito = p?.su === id && p.ok,
      t = prestito ? p.t : binDi(R, id);
    if (t < 0 || R.gio[t] || k !== binK(R, t)) return;
    const capo = prestito || binAttore(R, t) === id,
      mie = capo || S.bin.m !== 'loro' ? R.ma['t' + t] : R.ma[id] || [],
      prop = capo ? Proposte.lista(R, k, R.sq[t]).map(x => x[1].g) : [],
      su = R.s === 'mod' ? binDove(R).find(x => x.join() === String(v.su)) : null;
    if (![...mie, ...prop].includes(v.g) || su === undefined) return;
    if (!capo) return Proposte.metti(R, k, id, { g: v.g, su, n: Proposte.nota(v.n) });
    R.gio[t] = { c: v.g, su };
    beep(520, 0.08);
    binPronti(R);
  },
  end: R => {
    if (binAdesso(R)) {
      [0, 1].forEach(t => R.gio[t] || binCaso(R, t));
      return binPronti(R);
    }
    if (R.s === 'arringa') {
      if (R.tu != null && R.tu === R.primo) {
        R.tu = 1 - R.tu;
        clock(Math.round(tempoDi('binari') / 2));
        return buzz();
      }
      buzz();
      R.s = 'decidi';
    } else if (R.s === 'treno') {
      R.s = 'ris';
      R.giocati++;
    }
  },
  // senza TV i due binari li vede ognuno sul suo telefono
  tavola: R =>
    R.s === 'fine'
      ? null
      : R.s === 'squadre'
        ? [['lati', [0, 1].map(t => [`Squadra ${Passeggeri.SQ[t].toLowerCase()}`, R.sq[t].map(Tavola.faccia)])]]
        : [['binari', binTr(R), R.s === 'ris' ? R.via : null]],
  // che cosa si aspetta da chi ha i pulsanti sul telefono
  fa: R => (R.s === 'squadre' ? 'fa partire il treno' : 'tira la leva'),
  uscito: (R, via) => {
    if (R.s === 'fine') return;
    if (here().length < 3) {
      say('In due non si può: servono almeno tre persone');
      if (R.giocati) return binFine(R);
      S.view = 'home';
      S.R = null;
      return;
    }
    if (['treno', 'ris'].includes(R.s)) return;
    const L = R.sq.map(x => x.filter(i => !via(i)));
    if (via(R.mac) || L.some(x => !x.length)) {
      say('È cambiato chi gioca: si rifanno le squadre');
      R.n--;
      return binTurno(R);
    }
    R.sq = L;
    R.cp = R.cp.map((c, t) => (via(c) ? binCapo(R, t) : c));
  },
  corr: R => binOrdine(R).map(id => ({ k: 'morti', id, v: R.morti[id], min: 0, cosa: 'investimenti' })),
  corrFa: (R, k, id, v) => {
    if (k !== 'morti' || !(id in R.morti) || !Number.isInteger(+v) || +v < 0 || R.s === 'treno') return;
    const prima = R.morti[id];
    R.morti[id] = +v;
    return prima;
  },
  corrNota: 'Quante volte ognuno è finito sotto il treno. Vince chi ne ha di meno.',
};

/* azioni dei pulsanti */
const binScelta = k => v => {
  S.bin[k] = v;
};
Object.assign(ACT, {
  binC: binScelta('c'),
  binM: binScelta('m'),
  binP: binScelta('p'),
  binA: binScelta('a'),
  binT: v => {
    S.bin.t = v === '0' ? 0 : v;
  },
  binS2: v => {
    S.bin.s = +v;
  },
  // si parte: il primo innocente di ogni binario lo mette il caso
  binV: () => {
    const R = S.R;
    if (R.g !== 'binari' || R.s !== 'squadre') return;
    const [a, b] = binPesca(R, 'i', 2);
    R.tr = [[{ i: a, m: [] }], [{ i: b, m: [] }]];
    [a, b].forEach(binLetta);
    R.nuovi = ['0,0', '1,0'];
    R.quando = Date.now();
    binFase(R, 'inn');
  },
  binCp: v => {
    const R = S.R,
      t = R.g === 'binari' && R.s === 'squadre' ? binDi(R, v) : -1;
    if (t >= 0) R.cp[t] = v;
  },
  binIo: v => {
    const p = S.R.g === 'binari' && binPresta(S.R);
    if (p && p.t === +v) p.ok = 1;
  },
  // chi manca non sceglie: decide il caso, o le proposte dei compagni
  binS: () => {
    const R = S.R;
    if (R.g !== 'binari' || !binAdesso(R)) return;
    G.binari.end(R);
  },
  binP2: () => {
    const R = S.R;
    if (R.g === 'binari' && R.s === 'posa') binFase(R, R.poiF);
  },
  binL: v => {
    if (S.R.g === 'binari') binTira(S.R, +v);
  },
  binN: () => {
    const R = S.R;
    if (R.g !== 'binari' || R.s !== 'ris') return;
    if (binFinito(R)) binFine(R);
    else binTurno(R);
  },
  binX: () => {
    const R = S.R;
    if (R.g === 'binari' && R.s !== 'treno') binFine(R);
  },
});
