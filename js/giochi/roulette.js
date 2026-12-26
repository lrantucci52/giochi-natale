// Gioco: Roulette. Quella francese, con un solo zero: ognuno mette le fiches dal telefono dove vuole, poi uno lancia la pallina.
// Come è fatto un gioco: vedi js/tv/partita.js. Tavolo, puntate e disegno: js/comune/roulette.js. La ruota che gira: js/giochi/roulette-ruota.js.
// Due modi (S.ro.m): 'punti' la roulette del casinò, 'alc' quella alcolica: niente puntate, ognuno ha i suoi numeri (R.alc).
// R.s: punta, via (la lancia uno a turno), gira, esce, dona (solo alcolica: chi ha il numero sceglie chi beve), esito, fine.
// R.gio le puntate { chi: [[posto, punti]…] }, R.f il numero uscito, R.ang l'angolo a cui è ferma la ruota, R.usciti gli ultimi numeri,
// R.vin quanto torna a ognuno, R.prig le puntate in prigione, R.secchi chi era rimasto senza.
// Alcolica: R.num { numero: [chi…] }, R.chi chi beve, R.quanti i sorsi, R.pt i sorsi bevuti da ognuno.
const roHa = (R, i) => R.pt[i] ?? Roulette.PARTENZA;
const roGioca = R => Object.keys(R.gio || {}).filter(i => P(i));
const roMessi = (R, i) => Roulette.somma(R.gio?.[i] || []);
const roSolita = (R, i) => (R.pri[i] && Roulette.somma(R.pri[i]) <= roHa(R, i) ? R.pri[i] : null);
const roVoce = R => R.man || chiVota(R.b).find(i => !tel(i) && !(i in R.b.v));
const roMia = (R, i) => R.boz[i] || R.b.v[i] || [];
const roGiro = R => {
  Object.assign(R, { gio: null, f: null, vin: {}, secchi: [], boz: {}, ps: [], tor: {}, lib: {}, chi: [], quanti: 0 });
  if (R.alc) {
    roNumeri(R);
    return roVia(R);
  }
  here().forEach(p => (R.pt[p.id] ??= Roulette.PARTENZA));
  // chi ha tutto in prigione guarda questo giro
  const who = here().filter(p => roHa(R, p.id) >= 10);
  if (!who.length) {
    R.gio = {};
    return roVia(R);
  }
  R.s = 'punta';
  apriVoto(R, { t: `Giro ${R.q + 1} di ${R.di}`, who, type: 'ro' });
};
/* L'ALCOLICA: i 36 numeri divisi alla pari, metà rossi e metà neri; se non bastano tondi, qualcuno è di due persone */
const roNumeri = R => {
  const L = here().map(p => p.id),
    chiave = [...L].sort().join();
  if (R.chiave === chiave || !L.length) return;
  R.chiave = chiave;
  R.num = {};
  L.forEach(i => (R.pt[i] ??= 0));
  const tutti = mix(Array.from({ length: 36 }, (_, i) => i + 1)),
    rossi = tutti.filter(roRosso),
    neri = tutti.filter(n => !roRosso(n)),
    fila = rossi.flatMap((n, i) => [n, neri[i]]),
    testa = Math.max(1, Math.ceil(36 / L.length)),
    gente = mix(L);
  for (let k = 0; k < testa * L.length; k++) {
    const N0 = (R.num[fila[k % 36]] ||= []),
      // lo stesso numero non va due volte alla stessa persona: con testa ≤ 36 sono sempre caselle diverse
      chi = gente[Math.floor(k / testa)];
    N0.push(chi);
  }
};
const roSuoi = (R, i) =>
  Object.keys(R.num || {})
    .filter(n => R.num[n].includes(i))
    .map(Number)
    .sort((a, b) => a - b);
const roSorsi = n => Math.ceil(n / 12) || 1;
// a chi tocca lanciare: chi l'ha fatto meno volte
const roVia = R => {
  R.s = 'via';
  const w = (R.alc ? here().map(p => p.id) : roGioca(R)).filter(i => !P(i).off),
    M = w.length ? w : here().map(p => p.id),
    min = Math.min(...M.map(i => R.tiri[i] || 0)),
    chi = mix(M.filter(i => (R.tiri[i] || 0) === min))[0];
  R.tiri[chi] = (R.tiri[chi] || 0) + 1;
  R.ps = [chi];
};
// i 37 numeri hanno tutti la stessa probabilità: come si lancia non conta
const roLancia = R => {
  if (R.s !== 'via') return;
  Object.assign(R, { s: 'gira', ps: [], f: rnd(37) });
};
const roEsce = R => {
  if (R.s !== 'gira') return;
  R.ang = Cilindro.fermo(R.f);
  R.usciti = [R.f, ...R.usciti].slice(0, 12);
  if (R.alc) {
    const suoi = (R.f ? R.num[R.f] || [] : here().map(p => p.id)).filter(i => P(i) && !P(i).off);
    R.quanti = roSorsi(R.f);
    R.chi = R.f && !roRosso(R.f) ? [] : suoi;
    R.di2 = R.f && !roRosso(R.f) ? suoi : []; // chi deve scegliere
  } else roConti(R);
  R.s = 'esce';
  const vince = !R.alc && roGioca(R).some(i => R.vin[i] > roMessi(R, i));
  R.f ? (vince || R.alc ? good() : beep(220, 0.3, 'sine', 0.2)) : jingle();
};
const roSemplice = k => Roulette.POSTI[k].t === 'semplice';
const roConti = R => {
  const { f } = R;
  // prima chi era in prigione: se vince riprende la puntata e basta, con un altro zero resta dentro
  for (const i in R.prig) {
    const L = R.prig[i];
    R.lib[i] = L.reduce((a, [k, n]) => a + (Roulette.POSTI[k].n.includes(f) ? n : 0), 0);
    R.prig[i] = f ? [] : L;
    if (P(i)) R.pt[i] = roHa(R, i) + R.lib[i];
  }
  for (const i of roGioca(R)) {
    R.vin[i] = 0;
    for (const [k, n] of R.gio[i]) {
      if (!f && roSemplice(k) && S.ro.z === 'meta') R.vin[i] += Math.floor(n / 2);
      else if (!f && roSemplice(k) && S.ro.z === 'prig') (R.prig[i] ||= []).push([k, n]);
      else R.vin[i] += Roulette.torna(k, n, f);
    }
    R.pt[i] += R.vin[i] - roMessi(R, i);
  }
  for (const i in R.pt)
    if (P(i) && R.pt[i] < 10 && !R.prig[i]?.length) {
      R.pt[i] = Roulette.MINIMO;
      R.secchi.push(i);
    }
};
// visto il numero: si passa alla classifica, o nell'alcolica a chi deve scegliere
const roDopo = R => {
  if (R.s !== 'esce') return;
  const L = R.alc ? R.di2.filter(i => P(i) && !P(i).off) : [];
  if (L.length && here().length > 1) {
    R.s = 'dona';
    apriVoto(R, {
      t: `Chi beve ${R.quanti > 1 ? R.quanti + ' sorsi' : 'un sorso'}?`,
      who: L.map(P),
      o: gente(here()),
      nomi: 1,
      noself: 1,
    });
    R.b.corre = 1;
    return clock(20);
  }
  roEsito(R);
};
const roEsito = R => {
  R.s = 'esito';
  if (R.alc) {
    R.chi = R.chi.filter(P);
    R.chi.forEach(i => (R.pt[i] = (R.pt[i] || 0) + R.quanti));
    return;
  }
  const max = Math.max(0, ...roGioca(R).flatMap(i => R.gio[i].filter(([k]) => Roulette.POSTI[k].n.includes(R.f)).map(([k]) => Roulette.POSTI[k].p))); // prettier-ignore
  if (max >= 17) {
    festa();
    jingle();
  }
};
// la partita finisce: a chi è ancora in prigione torna metà della puntata
const roFine = R => {
  if (R.s !== 'esito') return;
  if (R.alc) {
    basta(R);
    R.s = 'fine';
    return jingle();
  }
  for (const i in R.prig) if (P(i)) R.pt[i] += Math.floor(Roulette.somma(R.prig[i]) / 2);
  R.prig = {};
  premia(R);
};
const roAvanti = R => {
  if (R.s !== 'esito') return;
  if (R.q + 1 >= R.di) return roFine(R);
  R.q++;
  roGiro(R);
};
// c'è qualcuno in prigione?
const roDentro = R => Object.keys(R.prig || {}).some(i => P(i) && R.prig[i].length);
const roBeve = R => {
  if (S.ro.b === 'senza') return { chi: R.secchi.filter(P), t: `senza fiches: un sorso, e si riparte da ${Roulette.MINIMO}` };
  if (S.ro.b === 'zero' && R.f === 0) return { chi: here().map(p => p.id), t: 'un sorso: è uscito lo zero' };
  return { chi: [], t: '' };
};

/* quello che si legge */
const roSquat = i => !P(i)?.beve && !P(i)?.f;
const roQuantiSquat = R => (R.quanti > 1 ? `${R.quanti} squat` : 'uno squat');
const roNomi = (L, max = 24) => L.length === 1 || (L.length < 4 && NN(L).replace(/<[^>]*>/g, '').length <= max);
const roDi = L => (roNomi(L, 16) ? `<b>${NN(L)}</b>` : 'due di voi');
const roTutti = (R, L) => L.length > 1 && L.length === here().length;
const roNumero = (n, c = '') => `<span class="ronum ${Roulette.colore(n)} ${c}">${n}</span>`;
const roNetto = (R, i) => (R.vin[i] || 0) + (R.lib[i] || 0) - roMessi(R, i);
const roTitolo = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      manca = w.filter(i => !(i in R.b.v)),
      n = w.length - manca.length,
      voce = roVoce(R);
    if (voce) return `Punta <b>${N(voce)}</b>`;
    if (!n) return R.q + 1 === R.di ? 'Ultimo giro: puntate' : 'Fate il vostro gioco';
    if (manca.length && roNomi(manca)) return `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`;
    return n === 1 ? `Ha puntato uno su ${w.length}` : `Hanno puntato in ${n} su ${w.length}`;
  }
  if (R.s === 'via') return `<b>${N(R.ps[0])}</b>, lancia!`;
  if (R.s === 'gira') return 'Rien ne va plus';
  if (R.s === 'dona') {
    const L = chiVota(R.b);
    return roNomi(L) && L.length < 3 && NN(L).length < 18 ? `<b>${NN(L)}</b>, chi beve?` : 'Scegliete chi beve';
  }
  if (R.alc) {
    if (R.s === 'esce')
      return !R.f
        ? 'Zero: tutti!'
        : R.di2.length
          ? `È di ${roDi(R.di2)}: fa bere`
          : R.chi.length
            ? `È di ${roDi(R.chi)}`
            : 'Non è di nessuno';
    if (!R.chi.length) return 'Questa volta non beve nessuno';
    // il titolo parla di chi beve; se tra loro non beve nessuno, degli squat
    const L = R.chi.filter(i => !roSquat(i)),
      chi = L.length ? L : R.chi,
      [verbo, quanti] = L.length
        ? [chi.length > 1 ? 'bevono' : 'beve', R.quanti > 1 ? `${R.quanti} sorsi` : 'un sorso']
        : [chi.length > 1 ? 'fanno' : 'fa', roQuantiSquat(R)];
    // un nome lungo sta già sotto la faccia: nel titolo resta solo quanto
    if (chi.length === 1 && names(chi).length > 14) return `<b>${quanti[0].toUpperCase() + quanti.slice(1)}</b>`;
    return roTutti(R, chi) ? `${L.length ? 'Bevete' : 'Fate'} tutti <b>${quanti}</b>` : `<b>${roNomi(chi, 16) ? NN(chi) : `In ${chi.length}`}</b> ${verbo} <b>${quanti}</b>`; // prettier-ignore
  }
  const meglio = Math.max(0, ...roGioca(R).map(i => roNetto(R, i))),
    chi = roGioca(R).filter(i => roNetto(R, i) === meglio);
  if (!meglio) return roGioca(R).length ? 'Vince il banco' : 'Nessuno ha puntato';
  return !roNomi(chi, 16)
    ? `In ${chi.length} vincono <b>${Roulette.numero(meglio)}</b>`
    : `<b>${NN(chi)}</b> ${chi.length > 1 ? 'vincono' : 'vince'} <b>${Roulette.numero(meglio)}</b>`;
};
// che numero è: colore, pari o dispari, metà
const roDice = n =>
  !n ? 'Zero' : `${roRosso(n) ? 'Rosso' : 'Nero'}, ${n % 2 ? 'dispari' : 'pari'}, ${n < 19 ? 'da 1 a 18' : 'da 19 a 36'}`;
// le fiches sul tavolo: su ogni posto la faccia di chi ci ha messo di più, quanti altri e il totale
const roFiches = R => {
  const M = new Map(),
    voce = R.s === 'punta' && roVoce(R),
    metti = (i, L) =>
      L.forEach(([k, n]) => {
        if (!M.has(k)) M.set(k, []);
        M.get(k).push([i, n]);
      });
  if (R.s === 'punta') {
    for (const i of chiVota(R.b)) if (i !== voce && R.b.v[i]) metti(i, R.b.v[i]);
    if (voce) metti(voce, roMia(R, voce));
  } else for (const i of roGioca(R)) metti(i, R.gio[i]);
  for (const i in R.prig || {}) if (P(i) && R.s !== 'esce') metti(i, R.prig[i].map(([k, n]) => [k, n, 1])); // prettier-ignore
  const uscito = R.s === 'esce';
  return [...M]
    .map(([k, L]) => {
      L.sort((a, b) => b[1] - a[1]);
      const tot = L.reduce((a, x) => a + x[1], 0),
        vince = uscito && Roulette.POSTI[k].n.includes(R.f),
        altri = new Set(L.map(x => x[0])).size - 1;
      return `<span class="romessa ${Roulette.taglio(tot)} ${uscito ? (vince ? 'rovince' : 'roperde') : ''} ${L.some(x => x[0] === voce) ? 'mia' : ''}" style="${Roulette.punto(k)}">${av(L[0][0])}<small>${altri ? `+${altri}` : Roulette.corto(tot)}</small></span>`;
    })
    .join('');
};
const roTavolo = R => {
  const voce = R.s === 'punta' && roVoce(R),
    uscito = R.f != null && R.s !== 'gira',
    classe = k => (uscito ? (Roulette.POSTI[k].n.includes(R.f) ? (Roulette.POSTI[k].t === 'pieno' ? 'roesce' : 'ropreso') : 'rospento') : ''); // prettier-ignore
  if (!R.alc) return Roulette.tavolo({ a: voce ? 'roP' : '', classe, sopra: roFiches(R) });
  const SCRITTE = {
    dozzina: p => `<b>${['Un sorso', 'Due sorsi', 'Tre sorsi'][(p.n[0] - 1) / 12]}</b>`,
    semplice: p => (p.d === 'Rosso' ? '<b>Beve chi ce l’ha</b>' : '<b>Chi ce l’ha fa bere un altro</b>'),
    pieno: p => {
      const [n] = p.n,
        L = n ? (R.num[n] || []).filter(P) : [];
      return n ? `<span class="rosuo">${L.slice(0, 2).map(av).join('')}</span>` : '<small>Tutti</small>';
    },
  };
  return Roulette.tavolo({ alc: 1, dentro: k => SCRITTE[Roulette.POSTI[k].t]?.(Roulette.POSTI[k]) || '', classe });
};
// chi è senza telefono sceglie sulla TV chi beve: le facce prendono il posto del tavolo
const roScelta = (R, io) =>
  `<div class="row many rochi ${here().length > 16 ? 'folla' : ''}">${opzioni(R.b, io)
    .map(([v]) => `<button class="chip" data-a="roD" data-v="${io}|${v}">${av(v)}${N(v)}</button>`)
    .join('')}</div>`;
const roUsciti = R =>
  R.usciti.length ? `<div class="rousciti" aria-label="Ultimi numeri">${R.usciti.map((n, i) => roNumero(n, i ? '' : 'ultimo')).join('')}</div>` : ''; // prettier-ignore
const roSotto = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      n = w.filter(i => i in R.b.v).length,
      voce = roVoce(R),
      voci = w.filter(i => !tel(i)),
      mia = voce && roMia(R, voce),
      messi = voce && Roulette.somma(mia),
      ha = voce && roHa(R, voce);
    return `${
      voce && voci.length > 1 && voci.length < 13
        ? `<div class="row soloav">${voci.map(i => `<button class="chip ${i in R.b.v ? 'fatta' : ''}" data-a="man" data-v="${i}" aria-pressed="${i === voce}" aria-label="${N(i)}">${av(i)}</button>`).join('')}</div>`
        : ''
    }${R.b.corre ? time('breve') : ''}${
      voce
        ? `<div class="row"><span class="mu">Ha ${punti(ha)}. Ogni tocco</span>${seg(
            'roF',
            Roulette.FICHES.map(x => [x, x]),
            R.fic,
          )}${messi ? btn('roN', 'Togli', 'sm') : roSolita(R, voce) ? btn('roR', 'Come prima', 'sm') : ''}</div>`
        : roUsciti(R)
    }<div class="row">${voce && messi ? btn('roO', `Punta ${Roulette.numero(messi)}`, 'pri') : ''}${btn('chiudiV', n ? `Si gira: ${n} di ${w.length}` : 'Si gira', !voce && n === w.length ? 'pri' : '')}</div>`;
  }
  if (R.s === 'via') return `${roUsciti(R)}${btn('roG', 'Lancia la pallina', 'pri')}`;
  if (R.s === 'gira') return roUsciti(R);
  if (R.s === 'dona') {
    return `${time('breve')}${mid(roVoce(R) ? `${N(roVoce(R))} sceglie qui` : 'Si sceglie dal telefono', 'mu')}`;
  }
  if (R.s === 'esce') return `<p class="rodice">${roNumero(R.f)}<b>${roDice(R.f)}</b></p>`;
  const ultimo = R.q + 1 >= R.di,
    b = R.alc ? { chi: [] } : roBeve(R),
    dentro = roDentro(R),
    non = R.alc ? R.chi.filter(roSquat) : [];
  return `${b.chi.length ? `<p class="mid"><span>${ico('martini')} <b>${roTutti(R, b.chi) ? 'Tutti' : roNomi(b.chi) ? NN(b.chi) : `In ${b.chi.length}`}</b> ${b.t}</span></p>` : ''}${
    // chi non beve, quando qualcun altro beve: se non beve nessuno lo dice già il titolo
    non.length && non.length < R.chi.length
      ? mid(
          `${roNomi(non) ? `<b>${NN(non)}</b> ${non.length > 1 ? 'fanno' : 'fa'}` : 'Chi non beve fa'} ${roQuantiSquat(R)}`,
          'mu',
        )
      : ''
  }${dentro ? mid(ultimo ? 'Ultimo giro: a chi ha puntate in prigione torna la metà' : 'Zero: le puntate su rosso, nero e simili restano in prigione', 'mu') : ''}${row(btn('roA', ultimo ? (R.alc ? 'Com’è andata' : 'La classifica') : 'Prossimo giro', 'pri'), ultimo ? '' : altro(btn('roX', 'Finiamo qui', 'sm')))}`;
};
// la fine dell'alcolica: niente punti, solo chi ha bevuto di più
const roFinale = R => {
  const L = ordinati(R).filter(i => R.pt[i]),
    primi = L.filter(i => R.pt[i] === R.pt[L[0]]);
  return `${big(!L.length ? 'Non è toccato a nessuno' : roNomi(primi) ? `${primi.length > 1 ? 'Hanno' : 'Ha'} perso <b>${NN(primi)}</b>` : `Hanno perso in ${primi.length}`, 'l')}${mid('Quanti sorsi, o squat, a testa', 'mu')}<div class="rofine">${graduatoria(R, Object.keys(R.pt).length > 8 ? 12 : 6)}</div>${again('Altra partita')}`;
};
G.roulette = {
  n: 'Roulette',
  sub: 'Rosso, nero e fiches',
  min: 2,
  ic: 'roulette',
  c: '#0b6b45',
  cerca: 'casinò scommesse fiches puntare rosso nero zero croupier pallina numeri alcolica bere betting',
  get tv() {
    return S.ro.m === 'alc'
      ? 'Esce un tuo numero? Rosso bevi, nero fai bere.'
      : 'Fate il vostro gioco, poi si lancia la pallina.';
  },
  get senzaPunti() {
    return S.ro.m === 'alc';
  },
  get how() {
    return S.ro.m === 'alc'
      ? [
          'I 36 numeri sono divisi tra voi: i tuoi li vedi sul telefono e sul tavolo. A turno uno lancia la pallina.',
          'Esce un tuo numero rosso: bevi. Esce un tuo numero nero: scegli chi beve. Esce lo zero: un sorso a tutti.',
          'Fino al 12 è un sorso, fino al 24 due, fino al 36 tre. Chi non beve fa altrettanti squat.',
          'Alla fine perde chi ne ha bevuti di più. Si beve a sorsi, mai alla goccia, e chi guida non beve.',
        ]
      : [
          `Partite tutti con ${Roulette.PARTENZA} punti. A ogni giro mettete le fiches dal telefono: sui numeri, sulle righe tra i numeri, sui colori.`,
          'Uno lancia la pallina. Meno numeri copri, più vinci: un numero solo paga 35 a 1, rosso o nero 1 a 1.',
          `Se esce lo zero perdono tutti quelli che non ci hanno puntato, con una regola a parte per rosso, nero e simili.`,
          `Chi resta senza fiches riparte da ${Roulette.MINIMO}.`,
          'Niente soldi. Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
        ];
  },
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'Come si gioca',
      S.ro.m === 'alc' ? 'Senza puntate: beve chi ha il numero che esce' : 'Come al casinò, con le fiches e i punti',
      seg(
        'roM',
        [
          ['punti', 'Classica'],
          ['alc', 'Alcolica'],
        ],
        S.ro.m,
      ),
    ],
    [
      'Quanti giri',
      S.ro.m === 'alc' ? 'Circa venticinque secondi a giro' : 'Circa quarantacinque secondi a giro',
      seg(
        'roQ',
        [6, 10, 15].map(n => [n, n]),
        S.ro.n,
      ),
    ],
    ...(S.ro.m === 'alc'
      ? []
      : [
          [
            'Se esce lo zero',
            {
              meta: 'Su rosso, nero, pari, dispari e metà torna metà della puntata',
              prig: 'Le stesse puntate restano lì: se vincono al giro dopo si riprendono',
              perse: 'Si perde tutto, tranne quello che era sullo zero',
            }[S.ro.z],
            seg(
              'roZ',
              [
                ['meta', 'Torna metà'],
                ['prig', 'In prigione'],
                ['perse', 'Tutto perso'],
              ],
              S.ro.z,
            ),
          ],
          [
            'Chi beve un sorso',
            {
              senza: 'Chi finisce le fiches',
              zero: 'Tutti, quando esce lo zero',
              no: 'Si gioca solo per i punti',
            }[S.ro.b],
            seg(
              'roB',
              [
                ['senza', 'Chi resta senza'],
                ['zero', 'Allo zero'],
                ['no', 'Nessuno'],
              ],
              S.ro.b,
            ),
          ],
        ]),
  ],
  init: R => {
    Object.assign(R, { q: 0, di: S.ro.n, alc: S.ro.m === 'alc' ? 1 : 0, pt: {}, pri: {}, prig: {}, tiri: {}, usciti: [], ang: 0, fic: 10 }); // prettier-ignore
    roGiro(R);
  },
  fa: () => 'lancia la pallina',
  // dal telefono: [[posto, punti]…], ogni posto una volta sola
  vale: (R, v, i) => {
    if (R.b.type !== 'ro') return v;
    if (!Array.isArray(v) || !v.length || v.length > Roulette.POSTI.length) return;
    if (!v.every(x => Array.isArray(x) && x.length === 2 && Roulette.POSTI[x[0]] && Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[1] > 0 && x[1] % 10 === 0)) return; // prettier-ignore
    if (new Set(v.map(x => x[0])).size !== v.length) return;
    return Roulette.somma(v) <= roHa(R, i) ? v.map(x => [x[0], x[1]]) : undefined;
  },
  finta: (R, i) => {
    if (R.b.type !== 'ro') return mix(opzioni(R.b, i))[0][0];
    // chi gioca per prova punta un po' ovunque: più spesso su colori, dozzine e numeri
    const L = [];
    for (let n = 1 + rnd(3); n--;) L.push([rnd(3) ? (rnd(2) ? 151 + rnd(6) : 1 + rnd(36)) : rnd(157), 10]);
    const v = Roulette.unisci(L);
    return Roulette.somma(v) <= roHa(R, i) ? v : [[153, 10]];
  },
  ambiente: () => 'rosala',
  view: R => {
    if (R.s === 'fine') return R.alc ? roFinale(R) : garaFine(R, 'Altra partita');
    const netti = Object.fromEntries(
      roGioca(R)
        .map(i => [i, roNetto(R, i)])
        .filter(x => x[1] > 0),
    );
    const stretta = occhiata() || nuoviView() || assentiView();
    return `<div class="rog ${R.alc ? 'roalc' : ''} ${here().every(p => tel(p.id)) ? '' : 'avocero'} ${stretta ? 'strettaro' : ''}"><div id="roPosto"></div><div class="rodx"><p class="mid mu">Giro ${R.q + 1} di ${R.di}</p><p class="big l" role="status">${roTitolo(R)}</p>${
      R.s === 'esito' && !R.alc
        ? `<div class="rovetro">${graduatoria(R, 6 - !!roBeve(R).chi.length - roDentro(R) - (stretta ? 1 : 0), netti)}</div>`
        : R.s === 'esito'
          ? `<div class="robevono ${R.chi.length > 16 ? 'folla tantissimi' : R.chi.length > 8 ? 'folla' : ''}">${R.chi
              .slice(0, 30)
              .map(i => `<span>${av(i)}<b>${N(i)}</b></span>`)
              .join('')}</div>`
          : R.s === 'dona' && roVoce(R)
            ? roScelta(R, roVoce(R))
            : roTavolo(R)
    }<div class="rosotto">${roSotto(R)}</div></div></div>`;
  },
  chiuso: (R, b) => {
    if (b.type === 'ro') {
      R.gio = b.v;
      Object.assign(R.pri, b.v);
      return roVia(R);
    }
    // chi non sceglie in tempo fa bere uno a caso
    R.chi = [...new Set(b.who.filter(i => P(i) && !P(i).off).map(i => (P(b.v[i]) ? b.v[i] : mix(opzioni(b, i).filter(o => P(o[0]) && !P(o[0]).off))[0]?.[0])))].filter(Boolean); // prettier-ignore
    roEsito(R);
  },
  dopo: R => R.s !== 'fine' && Cilindro.monta(R),
  telVoto: (R, i) => (R.b.type === 'ro' ? { ha: roHa(R, i), pr: roSolita(R, i), us: R.usciti.slice(0, 5) } : {}),
  tel: (R, i) => {
    if (R.s === 'fine') return R.alc ? { v: 'attesa', t: R.pt[i] ? `${R.pt[i]} ${roSquat(i) ? 'squat' : R.pt[i] > 1 ? 'sorsi' : 'sorso'}` : roSquat(i) ? 'Neanche uno squat' : 'Neanche un sorso', s: 'Partita finita.' } : { v: 'attesa', t: miaPosizione(R, i), s: 'Partita finita.' }; // prettier-ignore
    const suoi = R.alc ? roSuoi(R, i) : [];
    if (R.ps[0] === i && R.s === 'via')
      return {
        v: 'roL',
        k: `l${R.id}.${R.q}`,
        t: 'Lancia la pallina!',
        a: Math.round(R.ang),
        ...(R.alc && { suoi }),
        b: [['roG', '', 'Lancia la pallina', 'pri']],
      };
    // finché gira niente messaggi in più: la stessa schermata dal lancio al numero uscito
    const f = R.s === 'gira' || R.s === 'via' ? null : R.f;
    if (R.alc) {
      if (!suoi.length) return { v: 'attesa', t: 'Roulette', s: 'Entri al prossimo giro.' };
      return {
        v: 'roA',
        lib: 1,
        suoi,
        ...(f != null && { f }),
        ...(R.s === 'esito' && { fine: 1, bevi: R.chi.includes(i) ? R.quanti : 0, squat: +roSquat(i) }),
      };
    }
    const mia = R.gio?.[i];
    if (!mia) return { v: 'attesa', t: 'Roulette', s: R.prig[i]?.length ? 'Hai le fiches in prigione: guarda se escono.' : R.s === 'esito' ? miaPosizione(R, i) : 'Questo giro lo guardi.' }; // prettier-ignore
    return {
      v: 'roV',
      lib: 1, // si guarda e basta: se il telefono si scollega non lo si aspetta
      gio: mia,
      ...(f != null && { f }),
      ...((R.s === 'esito' || R.s === 'esce') && {
        fine: 1,
        vin: roNetto(R, i),
        ha: R.pt[i],
        pos: posto(R, i),
        ...(!R.f && S.ro.z === 'prig' && { pr: Roulette.somma(R.prig[i] || []), ult: +(R.q + 1 >= R.di) }),
        senza: R.secchi.includes(i) ? 1 : 0,
        beve: roBeve(R).chi.includes(i) ? 1 : 0,
      }),
    };
  },
  // se va via chi doveva lanciare, tocca a un altro
  uscito: (R, via) => {
    if (R.s === 'via' && via(R.ps[0])) roVia(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  roM: v => (S.ro.m = v),
  roQ: v => {
    S.ro.n = +v;
  },
  roZ: v => (S.ro.z = v),
  roB: v => (S.ro.b = v),
  roF: v => {
    S.R.fic = +v;
  },
  // a voce: un tocco sul tavolo ci mette una fiche; se non bastano i punti, quelli che restano
  roP: v => {
    const R = S.R,
      i = R.b?.type === 'ro' && roVoce(R);
    if (!i) return;
    const mia = roMia(R, i),
      n = Math.min(R.fic, Math.floor((roHa(R, i) - Roulette.somma(mia)) / 10) * 10);
    if (n < 10) return say('Ha già puntato tutto');
    R.boz[i] = Roulette.unisci([...mia, [+v, n]]);
  },
  roN: () => {
    const i = S.R.b?.type === 'ro' && roVoce(S.R);
    if (i) S.R.boz[i] = [];
  },
  roR: () => {
    const R = S.R,
      i = R.b?.type === 'ro' && roVoce(R);
    if (i && roSolita(R, i)) R.boz[i] = roSolita(R, i).map(x => [...x]);
  },
  roO: () => {
    const R = S.R,
      i = R.b?.type === 'ro' && roVoce(R);
    if (!i || !votato(i, roMia(R, i))) return;
    delete R.boz[i];
    R.man = null;
  },
  roG: () => roLancia(S.R),
  roD: v => {
    const [i, chi] = v.split('|');
    if (S.R.s === 'dona' && S.R.b) votato(i, chi);
  },
  roA: () => roAvanti(S.R),
  roX: () => roFine(S.R),
});
