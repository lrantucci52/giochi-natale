// Gioco: Nomi, cose e città. Esce una lettera, ognuno scrive una parola per categoria, poi si guardano tutte insieme.
// Valgono tutte: una parola si toglie solo se più della metà di chi vota dal telefono dice di no.
// R.cat le categorie della partita, R.let la lettera, R.w quello che ognuno ha scritto { id: { w: parole, f: ha finito, u: ultima versione } },
// R.gr[c] le parole di una categoria [{ w, ids, ko: non comincia con la lettera }], R.giri le categorie da guardare e R.c a che punto si è,
// R.vt[c] i voti { id: { no: parole bocciate, f: fatto } }, R.ov i punti cambiati a mano sulla TV, R.esi[c] i punti decisi.
const NOM_MIN = 3,
  NOM_MAX = 10,
  NOM_TANTE = 8, // oltre queste, quelle inventate non entrano da sole in gioco
  NOM_MIE = 12;
const nomTutte = () => [...TESTI.nomi.filter(adatta), ...S.nom.mie.map(t => ({ g: 'm', t }))],
  nomBuone = L => L.filter(t => nomTutte().some(x => x.t === t)),
  nomCognome = t => !!TESTI.nomi.find(x => x.t === t)?.n,
  nomGrande = t => t && t[0].toUpperCase() + t.slice(1);
// una categoria inventata: se c'è già si sceglie quella. Dà che cosa è successo, da dire a chi l'ha scritta
const nomAggiungi = testo => {
  const t = nomGrande(Parole.pulisci(testo));
  if (!t || !Parole.semplice(t)) return 'Scrivi una categoria.';
  const gia = nomTutte().find(x => Parole.semplice(x.t) === Parole.semplice(t));
  if (gia && S.nom.c.includes(gia.t)) return `«${gia.t}» c’è già.`;
  if (!gia) {
    if (S.nom.mie.length >= NOM_MIE) return `Ne avete già inventate ${NOM_MIE}.`;
    S.nom.mie.push(t);
  }
  if (S.nom.c.length >= NOM_TANTE) return `«${gia?.t || t}» aggiunta, ma siete già a ${S.nom.c.length}: si sceglie sulla TV.`;
  S.nom.c.push(gia?.t || t);
  return `«${gia?.t || t}» è in gioco.`;
};
/* LA LETTERA */
const nomVia = R => {
  R.q++;
  if (R.q >= S.nom.g) return premia(R);
  R.cat = nomBuone(R.cat);
  if (R.cat.length < NOM_MIN) R.cat = [...new Set([...R.cat, ...fresh().nom.c])].slice(0, 6); // la serata è diventata Soft
  Object.assign(R, { s: 'lettera', let: '', w: {}, ok: {}, stop: '', gr: [], giri: [], c: 0, vt: {}, ov: {}, esi: {}, giro: {} });
  here().forEach(p => segnaP(R, p.id, 0));
  clock(3);
};
// in prova solo le lettere per cui le persone d'esempio hanno le parole
const nomPesca = () => {
  const L = [
    ...LETTERE,
    ...(S.nom.l === 'facili' || S.prova ? '' : LETTERE_RARE),
    ...(S.nom.l === 'tutte' && !S.prova ? LETTERE_FUORI : ''),
  ];
  let n = L.filter(x => !S.nom.uscite.includes(x));
  if (!n.length) {
    S.nom.uscite = [];
    n = L;
  }
  const x = n[rnd(n.length)];
  S.nom.uscite.push(x);
  return x;
};
const nomK = R => `nm${R.id}.${R.q}`,
  nomKV = R => `nv${R.id}.${R.q}.${R.giri[R.c]}`;
const nomScrive = R => {
  R.let = nomPesca();
  R.s = 'scrive';
  if (S.nom.m === 'subito') clock(S.nom.t);
  beep(880, 0.3);
  nomProva(R);
};
// chi scrive dal telefono, e chi scrive su un foglio
const nomTel = () => conTel(here()).filter(p => !Tel.perso(p)),
  nomCarta = R => here().filter(p => !tel(p.id) && !R.w[p.id] && !p.f);
const nomPieno = (R, w) => R.cat.every((t, i) => w[i] && Parole.inizia(w[i], R.let, nomCognome(t)));
// hanno finito tutti: un attimo per vederlo, poi si passa alle parole
const nomTuttiFinito = R => {
  const L = nomTel();
  if (R.s !== 'scrive' || !L.length || nomCarta(R).length || !L.every(p => R.w[p.id]?.f)) return;
  const q = R.q;
  traPoco(
    R,
    700,
    () => R.q === q && R.s === 'scrive' && nomTel().every(p => R.w[p.id]?.f),
    () => nomFerma(R),
  );
};
// Si consegna quando si vuole, anche con qualche casella vuota. Il tempo per gli altri parte quando hanno scritto tutto i primi 1, 2 o 3,
// oppure quando ha consegnato almeno metà: così uno che consegna subito non mette fretta a nessuno.
const nomPrimi = () => Math.max(1, Math.min(S.nom.n, nomTel().length - 1)),
  nomPieni = R => Object.keys(R.w).filter(i => P(i) && R.w[i].f && nomPieno(R, R.w[i].w)).length,
  nomDati = R => Object.keys(R.w).filter(i => P(i) && R.w[i].f).length;
const nomConsegna = (R, id) => {
  if (nomPieni(R) >= nomPrimi() || nomDati(R) >= Math.max(2, nomTel().length / 2)) nomPrimo(R, id);
};
// i secondi per chi sta ancora scrivendo
const nomPrimo = (R, chi) => {
  if (R.stop) return;
  R.stop = chi;
  if (S.nom.m !== 'primo') return;
  clock(S.nom.p);
  if (side || shotOn) stop();
  beep(990, 0.5, 'triangle', 0.3);
};
// tempo finito: i telefoni mandano l'ultima versione, un paio di secondi bastano anche con la rete lenta
const nomFerma = R => {
  basta(R);
  buzz();
  if (!conTel(here()).length) return nomGuarda(R);
  R.s = 'raccoglie';
  clock(2.5);
};
/* LE PAROLE DI TUTTI */
const nomGuarda = R => {
  basta(R);
  R.gr = R.cat.map((t, i) => {
    const L = {};
    for (const id in R.w) {
      const w = P(id) && R.w[id].w[i];
      if (!w) continue;
      const k = '_' + (Parole.chiave(w) || w);
      (L[k] ||= { w: nomGrande(w), ids: [], ko: !Parole.inizia(w, R.let, nomCognome(t)) }).ids.push(id);
    }
    return Object.values(L).sort((a, b) => a.ko - b.ko || a.w.localeCompare(b.w, 'it'));
  });
  const carta = nomCarta(R).length;
  R.giri = R.cat.map((_, i) => i).filter(i => carta || R.gr[i].length);
  R.c = 0;
  if (!R.giri.length) return nomRis(R);
  nomApri(R);
};
const nomApri = R => {
  R.s = 'vota';
  basta(R);
  if (S.nom.v && !nomCarta(R).length) clock(S.nom.v);
  nomProvaVoto(R);
};
// quello che uno può bocciare: le parole degli altri che cominciano con la lettera giusta
const nomGiudica = (R, id) => R.gr[R.giri[R.c]].map((x, g) => [g, x]).filter(([, x]) => !x.ko && !x.ids.includes(id));
const nomVotanti = (R, c) => here().filter(p => p.f || R.vt[c]?.[p.id] || (tel(p.id) && !Tel.perso(p))),
  nomNo = (R, c, g) => Object.entries(R.vt[c] || {}).filter(([i, v]) => P(i) && !P(i).off && v.no.includes(g)).length;
const nomBase = (R, c, g) => {
  const x = R.gr[c][g];
  return (
    R.esi[c]?.[g] ?? R.ov[c + '.' + g] ?? (x.ko || nomNo(R, c, g) > nomVotanti(R, c).length / 2 ? 0 : x.ids.length > 1 ? 5 : 10)
  );
};
// con S.nom.x la parola di chi è rimasto l'unico ad averne scritta una valida vale 20
const nomPt = (R, c, g) => {
  const n = nomBase(R, c, g),
    solo =
      S.nom.x &&
      n === 10 &&
      R.esi[c]?.[g] == null &&
      R.ov[c + '.' + g] == null &&
      here().length > 1 &&
      !R.gr[c].some((_, k) => k !== g && nomBase(R, c, k)) &&
      !here().some(p => R.ov[`${c}.${p.id}`]);
  return solo ? 20 : n;
};
const nomFatti = R => {
  const c = R.giri[R.c],
    L = nomVotanti(R, c).filter(p => nomGiudica(R, p.id).length);
  return [L.filter(p => R.vt[c]?.[p.id]?.f).length, L.length];
};
const nomTuttiVotato = R => {
  const k = nomKV(R),
    ok = () => {
      const [n, tutti] = nomFatti(R);
      return n === tutti && !nomCarta(R).length;
    };
  if (R.s !== 'vota' || !ok()) return;
  traPoco(
    R,
    1100,
    () => R.s === 'vota' && nomKV(R) === k && ok(),
    () => nomAvanti(R),
  );
};
// si riguarda la categoria R.c: i voti restano, si possono cambiare
const nomRivede = R => {
  const c = R.giri[R.c];
  delete R.esi[c];
  for (const i in R.vt[c]) R.vt[c][i].f = 0;
  nomApri(R);
};
const nomAvanti = R => {
  const c = R.giri[R.c];
  R.esi[c] = R.gr[c].map((_, g) => nomPt(R, c, g)); // deciso: chi si scollega dopo non cambia più niente
  if (++R.c < R.giri.length) return nomApri(R);
  // all’ultima categoria si passa ai punti da soli: se una parola andava cambiata, si può tornare indietro
  ripensabile({ ...R, c: R.c - 1 });
  nomRis(R);
};
const nomRis = R => {
  basta(R);
  R.giro = {};
  const da = (id, n) => (R.giro[id] = (R.giro[id] || 0) + n);
  for (const c of R.giri) {
    R.gr[c].forEach((x, g) => x.ids.forEach(id => da(id, R.esi[c][g])));
    for (const p of here()) da(p.id, R.ov[`${c}.${p.id}`] || 0);
  }
  for (const id in R.giro) if (P(id)) segnaP(R, id, R.giro[id]);
  R.s = 'ris';
  if (Object.values(R.giro).some(n => n > 0)) festa();
};
/* PARTITA DI PROVA: le persone d'esempio scrivono, finiscono e votano da sole */
const nomProva = R => {
  if (!S.prova) return;
  const q = R.q,
    n = LETTERE.indexOf(R.let);
  here()
    .filter(p => p.f)
    .forEach((p, k) => {
      const w = R.cat.map(t => {
          const L = n < 0 ? null : NOMI_PROVA[t]?.split('|')[n].split(',');
          return L && Math.random() < 0.9 ? L[rnd(L.length)] : '';
        }),
        passo = 1800 + rnd(1600) + k * 250;
      w.forEach((_, i) =>
        setTimeout(
          () => {
            if (S.R !== R || R.q !== q || R.s !== 'scrive' || !P(p.id)?.f) return;
            const x = w.map((y, j) => (j <= i ? y : ''));
            G.nomi.voto(R, p.id, nomK(R), { w: x, f: nomPieno(R, x) ? 1 : 0 });
            aggiorna();
          },
          passo * (i + 1),
        ),
      );
    });
};
const nomProvaVoto = R => {
  if (!S.prova) return;
  const k = nomKV(R);
  here()
    .filter(p => p.f)
    .forEach(p =>
      setTimeout(
        () => {
          if (S.R !== R || R.s !== 'vota' || nomKV(R) !== k || !P(p.id)?.f) return;
          G.nomi.voto(R, p.id, k, { no: [], f: 1 });
          aggiorna();
        },
        2500 + rnd(3500),
      ),
    );
};
/* SCHERMATE */
const nomSetView = R => {
  const c = S.nom.c,
    miei = S.nom.mie,
    tutte = TESTI.nomi.filter(adatta),
    chip = t => `<button class="chip nudo" data-a="nomC" data-v="${esc(t)}" aria-pressed="${c.includes(t)}">${esc(t)}</button>`,
    gruppi = [
      ...NOMI_GRUPPI.map(([g, t]) => [g, t, tutte.filter(x => x.g === g).length])
        .filter(x => x[2])
        .map(([g, t, n]) => [g, `${t} (${n})`]),
      ['m', miei.length ? `Le vostre (${miei.length})` : 'Le vostre'],
    ],
    tab = gruppi.some(x => x[0] === R.tab) ? R.tab : 'c',
    via =
      c.length >= NOM_MIN
        ? btn('nomV', ico('play') + `Si parte con ${c.length} categorie`, 'pri')
        : mid(`Sceglietene almeno ${NOM_MIN}`, 'mu');
  if (!R.altre && c.length >= NOM_MIN)
    return `<div class="blocco nomset solo"><h3>Si gioca con queste</h3><ul class="scelte1 ferme">${c.map(t => `<li>${esc(t)}</li>`).join('')}</ul><div class="row">${btn('nomZ', ico('shuffle') + 'Mescola', 'sm')}${apriScelte(`Scegli tra ${tutte.length + miei.length}`)}</div></div>${via}`;
  return `<div class="due pari nomset"><div class="blocco"><h3>${tutte.length + miei.length} categorie</h3><div class="scorri">${seg('nomB', gruppi, tab)}</div>${
    tab === 'm'
      ? `<p class="mu">Inventatele voi${anyTel() ? ', qui o dal telefono' : ''}: cosa trovi in casa di Marco, frasi di tua madre…</p><form class="add" id="nomF"><input type="text" id="nomI" placeholder="Una categoria vostra" maxlength="${Parole.LUNGA}" autocomplete="off" aria-label="Una categoria vostra"><button class="btn pri" aria-label="Aggiungi">${ico('plus')}</button></form>${
          miei.length
            ? `<div class="row many">${miei.map(t => `<span class="coppiac">${chip(t)}<button class="tondo" data-a="nomY" data-v="${esc(t)}" aria-label="Elimina ${esc(t)}">${ico('x')}</button></span>`).join('')}</div>`
            : ''
        }`
      : `<div class="row many">${tutte
          .filter(x => x.g === tab)
          .map(x => chip(x.t))
          .join('')}</div>`
  }</div><div class="blocco"><h3>Si gioca con queste</h3><ol class="scelte1">${c.map(t => `<li><button data-a="nomC" data-v="${esc(t)}" aria-label="Togli ${esc(t)}"><span>${esc(t)}</span>${ico('x')}</button></li>`).join('')}</ol><div class="row l">${btn('nomZ', ico('shuffle') + 'Mescola', 'sm')}</div></div></div>${via}`;
};
const nomTessera = (l, id = '') => `<div class="lettera" ${id && `id="${id}"`}>${l}</div>`;
const nomScriveView = R => {
  const L = here().filter(p => tel(p.id) || R.w[p.id]),
    carta = nomCarta(R).length,
    n = p => R.w[p.id]?.w.filter(Boolean).length || 0,
    corre = R.end || R.rest != null;
  return `${mid(`Lettera ${R.q + 1} di ${S.nom.g}`, 'mu')}<div class="nomdue">${nomTessera(R.let)}<ol class="nomcat ${R.cat.length > 6 ? 'due2' : ''}">${R.cat.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
  ${corre ? time('breve') : ''}${mid(
    S.nom.m === 'subito'
      ? 'Una parola per categoria, tutte con questa lettera'
      : R.stop
        ? `<b>${R.stop === 'tv' ? 'Qualcuno' : N(R.stop)}</b> ha finito! Gli altri si sbrighino`
        : nomPieni(R)
          ? `${nomPieni(R) === 1 ? 'Uno ha' : `${nomPieni(R)} hanno`} finito. Al ${nomPrimi()}º partono ${S.nom.p} secondi`
          : `${nomPrimi() === 1 ? 'Il primo che scrive tutto fa' : `I primi ${nomPrimi()} che scrivono tutto fanno`} partire ${S.nom.p} secondi per gli altri`,
    R.stop ? '' : 'mu',
  )}
  ${L.length ? `<div class="vota ${L.length > 10 ? 'folla' : ''}">${L.map(p => `<div class="${R.w[p.id]?.f ? 'si' : n(p) ? 'vivo' : ''}">${av(p.id)}${N(p.id)}<small>${n(p)} di ${R.cat.length}</small></div>`).join('')}</div>` : ''}
  ${carta ? mid(L.length ? 'Chi è senza telefono scrive su un foglio' : 'Scrivete su un foglio, una parola per categoria', 'mu') : ''}
  ${row(S.nom.m === 'primo' && !R.stop ? btn('nomH', 'Qualcuno ha finito', carta ? 'pri' : '') : btn('nomS', 'Basta così', carta ? 'pri' : ''))}`;
};
const nomVotaView = R => {
  const c = R.giri[R.c],
    L = R.gr[c],
    carta = nomCarta(R),
    segno = n => (n == null ? '<i class="mu">–</i>' : `<i class="${n ? '' : 'mu'}">${n ? '+' + n : '0'}</i>`),
    [n, tutti] = nomFatti(R),
    tante = L.length + carta.length;
  return `<div class="nomdue piccola">${nomTessera(R.let)}<div>${mid(`Categoria ${R.c + 1} di ${R.giri.length}`, 'mu')}${big(esc(R.cat[c]), 'l')}</div></div>${R.end || R.rest != null ? time('breve') : ''}
  <div class="parole ${tante > 18 ? 'fitta' : tante > 8 ? 'media' : ''}">${L.map((x, g) => {
    const pt = nomPt(R, c, g),
      no = nomNo(R, c, g);
    return `<button class="${pt ? '' : 'via'}" data-a="nomT" data-v="${g}" aria-label="${esc(x.w)}, di ${NN(x.ids)}: ${pt} punti. Tocca per cambiare"><span class="g"><b>${esc(x.w)}</b><small>${x.ids.length > 3 ? `${N(x.ids[0])} e altri ${x.ids.length - 1}` : NN(x.ids)}${x.ko ? `, non è con la ${R.let}` : no ? `, <em>${no} no</em>` : ''}</small></span>${segno(pt)}</button>`;
  }).join(
    '',
  )}${carta.map(p => `<button class="carta2" data-a="nomT" data-v="${p.id}" aria-label="Punti a ${N(p.id)}, su carta"><span class="g"><b>${N(p.id)}</b><small>legge dal foglio</small></span>${segno(R.ov[`${c}.${p.id}`])}</button>`).join('')}</div>
  ${mid(
    carta.length
      ? 'Toccate la parola o il nome per cambiare i punti: 10 se è l’unica, 5 se l’ha scritta anche un altro'
      : tutti
        ? `Una non va bene? Toccate «Non valida» sul telefono: con più della metà dei voti vale zero. <b>${n} di ${tutti}</b> hanno controllato`
        : 'Una non va bene? Toccatela qui',
    'mu',
  )}${row(btn('nomN', R.c < R.giri.length - 1 ? 'Avanti' : 'I punti', 'pri'), R.c ? altro(btn('nomI', 'Categoria di prima', 'sm')) : '')}`;
};
G.nomi = {
  n: 'Nomi, cose e città',
  sub: 'Una lettera, una parola per categoria',
  cerca: 'nome cosa citta fiumi categorie lettera alfabeto stop parole',
  ic: 'notebook-pen',
  c: '#2f8f5b',
  tv: 'Una parola per categoria, tutte con la stessa lettera.',
  telefoni: 1,
  squadre: 2,
  prep: 1,
  how: [
    'Esce una lettera. Sul telefono ognuno scrive una parola per categoria che comincia così.',
    'Se non trovi tutto puoi consegnare lo stesso: le caselle vuote valgono zero.',
    'Poi si guardano le parole di tutti, una categoria alla volta. Valgono tutte: chi non è d’accordo tocca «Non valida» dal telefono, e se lo fa più della metà vale zero.',
    '10 punti se l’hai scritta solo tu, 5 se l’ha scritta anche un altro.',
    'Il tempo lo scegliete prima: parte quando i primi 1, 2 o 3 hanno scritto tutto, oppure è un massimo uguale per tutti.',
    'Gli articoli non contano: «Il cane» va bene per la C. Per i personaggi famosi vale anche il cognome.',
    'Le categorie si scelgono prima, e se ne possono inventare di vostre, anche dal telefono.',
    'Senza telefono si scrive su un foglio e i punti si segnano toccando il nome sulla TV.',
    'In classifica: 3 punti al primo della partita, 2 al secondo, 1 al terzo.',
  ],
  // con due o tre telefoni non si possono aspettare i primi tre: si vedono solo le scelte che cambiano qualcosa
  opz: () => [
    [
      'Il tempo',
      S.nom.m === 'subito'
        ? 'Un tempo massimo dalla lettera: si può usare tutto, nessuno mette fretta'
        : `Parte quando ${nomPrimi() === 1 ? 'il primo ha scritto tutto' : `i primi ${nomPrimi()} hanno scritto tutto`}`,
      seg(
        'nomM',
        [
          [1, 'Dopo il primo'],
          [2, 'Dopo 2'],
          [3, 'Dopo 3'],
          ['subito', 'Tempo massimo'],
        ].filter(([n]) => !(n > 1) || n < nomTel().length),
        S.nom.m === 'subito' ? 'subito' : nomPrimi(),
      ),
    ],
    S.nom.m === 'primo'
      ? [
          'Quanto tempo',
          'Quello che resta agli altri',
          seg(
            'nomP',
            [10, 20, 30, 60].map(x => [x, x + ' s']),
            S.nom.p,
          ),
        ]
      : [
          'Quanto tempo',
          'Per scrivere tutte le parole',
          seg(
            'nomD',
            [60, 90, 120, 180].map(x => [x, x + ' s']),
            S.nom.t,
          ),
        ],
    [
      'Quante lettere',
      'Una a giro, giocano tutti',
      seg(
        'nomQ',
        [3, 5, 8, 12].map(x => [x, x]),
        S.nom.g,
      ),
    ],
    [
      'Quali lettere',
      {
        it: 'Senza H, J, K, W, X e Y',
        facili: 'Senza H, J, K, W, X, Y e senza Q, U, Z',
        tutte: 'Tutto l’alfabeto, anche H e le straniere',
      }[S.nom.l],
      seg(
        'nomX',
        [
          ['it', 'Italiane'],
          ['facili', 'Facili'],
          ['tutte', 'Tutte'],
        ],
        S.nom.l,
      ),
    ],
    [
      'Se scrivi solo tu',
      S.nom.x ? 'La parola vale 20, quando gli altri non hanno trovato niente' : 'La parola vale 10, come le altre uniche',
      seg(
        'nomU',
        [
          [0, '10 punti'],
          [1, '20 punti'],
        ],
        S.nom.x,
      ),
    ],
    [
      'Tempo per votare',
      'Per ogni categoria. Se avete votato tutti si va avanti prima',
      seg(
        'nomW',
        [
          [15, '15 s'],
          [30, '30 s'],
          [60, '60 s'],
          [0, 'Senza'],
        ],
        S.nom.v,
      ),
    ],
  ],
  init: R => {
    S.nom.c = nomBuone(S.nom.c);
    Object.assign(R, { s: 'set', q: -1, pt: {}, tab: 'c', idee: {} });
  },
  view: R => {
    if (R.s === 'set') return nomSetView(R);
    if (R.s === 'fine') return garaFine(R);
    if (R.s === 'lettera')
      return `${mid(`Lettera ${R.q + 1} di ${S.nom.g}`, 'mu')}${nomTessera('?', 'lett')}${mid('Pronti a scrivere…')}${count()}`;
    if (R.s === 'scrive') return nomScriveView(R);
    if (R.s === 'raccoglie') return `${nomTessera(R.let)}${big('Stop!')}${mid('Giù i telefoni, adesso si legge', 'mu')}`;
    if (R.s === 'vota') return nomVotaView(R);
    return `${mid(`Lettera ${R.let}, ${R.q + 1} di ${S.nom.g}`, 'mu')}${graduatoria(R, 16, R.giro)}${row(btn('nomA', R.q + 1 < S.nom.g ? 'Avanti' : 'Chi ha vinto?', 'pri'), ripTasto('Torna alle parole'))}`;
  },
  // le lettere girano finché non si ferma su una
  dopo: R => {
    const e = $('#lett');
    if (R.s !== 'lettera' || !e || e.gira || calm) return;
    e.gira = setInterval(() => (e.isConnected ? (e.textContent = LETTERE[rnd(LETTERE.length)]) : clearInterval(e.gira)), 90);
  },
  tel: (R, id) => {
    if (R.s === 'set') {
      const x = R.idee[id] || { n: 0 };
      return { v: 'idea', k: `ni${R.id}.${x.n}`, e: x.e, c: S.nom.c, my: null, lib: 1 };
    }
    if (R.s === 'lettera') return { v: 'attesa', t: 'Preparati a scrivere', s: 'Tra un attimo esce la lettera.' };
    if (R.s === 'scrive' || R.s === 'raccoglie')
      return {
        v: 'nomi',
        k: nomK(R),
        l: R.let,
        c: R.cat.map(t => [t, nomCognome(t) ? 1 : 0]),
        my: R.w[id] ?? null,
        f: R.s === 'scrive' ? R.end || 0 : 0,
        ferma: R.rest != null ? 1 : 0,
        stop: R.stop && (R.stop === 'tv' ? 'Qualcuno' : name(R.stop)),
        primo: S.nom.m === 'primo' ? S.nom.p : 0,
        n: nomPrimi(),
        fin: R.s === 'raccoglie' ? 1 : 0,
      };
    if (R.s === 'vota') {
      const c = R.giri[R.c],
        o = nomGiudica(R, id);
      return o.length
        ? {
            v: 'boccia',
            k: nomKV(R),
            t: R.cat[c],
            l: R.let,
            q: `${R.c + 1} di ${R.giri.length}`,
            o: o.map(([g, x]) => [g, x.w]),
            my: R.vt[c]?.[id] ?? null,
            lib: 1,
          }
        : { v: 'attesa', t: R.cat[c], s: 'Guarda la TV.' };
    }
    if (R.s === 'ris') {
      const righe = R.giri.flatMap(c => {
        const g = R.gr[c].findIndex(x => x.ids.includes(id));
        return g < 0 ? [] : [`${R.gr[c][g].w}: ${R.esi[c][g] || 'zero'}`];
      });
      return {
        v: 'attesa',
        t: R.giro[id] ? `+${R.giro[id]} punti` : 'Zero punti',
        s: [...righe, miaPosizione(R, id) + '.'].join('\n'),
      };
    }
    return { v: 'attesa', t: miaPosizione(R, id), s: 'Partita finita.' };
  },
  voto: (R, id, k, v) => {
    if (R.s === 'set') {
      const x = R.idee[id] || { n: 0 };
      if (k !== `ni${R.id}.${x.n}`) return;
      const e = nomAggiungi(v);
      R.idee[id] = { n: x.n + 1, e };
      return;
    }
    if ((R.s === 'scrive' || R.s === 'raccoglie') && k === nomK(R)) {
      if (!Array.isArray(v?.w)) return;
      const x = { w: R.cat.map((_, i) => Parole.pulisci(v.w[i])), f: v.f ? 1 : 0, u: v.u ? 1 : 0 };
      if (x.f && !x.w.some(Boolean)) x.f = 0;
      R.w[id] = x;
      if (x.f && R.s === 'scrive') {
        nomConsegna(R, id);
        nomTuttiFinito(R);
      }
      if (x.u) {
        R.ok[id] = 1;
        if (R.s === 'raccoglie' && nomTel().every(p => R.ok[p.id])) nomGuarda(R);
      }
      return;
    }
    if (R.s !== 'vota' || k !== nomKV(R) || !Array.isArray(v?.no)) return;
    const c = R.giri[R.c],
      ok = nomGiudica(R, id).map(x => x[0]);
    (R.vt[c] ||= {})[id] = { no: ok.filter(g => v.no.includes(g)), f: v.f ? 1 : 0 };
    nomTuttiVotato(R);
  },
  end: R => {
    if (R.s === 'lettera') nomScrive(R);
    else if (R.s === 'scrive') nomFerma(R);
    else if (R.s === 'raccoglie') nomGuarda(R);
    else if (R.s === 'vota') nomAvanti(R);
  },
  ripreso: nomRivede,
  uscito: R => G.nomi.senza(R),
  // qualcuno è andato via o gioca senza telefono: forse si aspettava solo lui
  senza: R => {
    if (R.s === 'scrive') nomTuttiFinito(R);
    else if (R.s === 'vota') {
      if (nomCarta(R).length) basta(R);
      nomTuttiVotato(R);
    }
  },
  pulisci: R => {
    S.nom.c = nomBuone(S.nom.c);
    if (!R.cat || nomBuone(R.cat).length === R.cat.length) return;
    if (R.s === 'lettera' || R.s === 'scrive') {
      R.q--;
      nomVia(R);
      if (side) stop();
    } else R.giri = R.giri.filter((c, i) => i <= R.c || nomBuone([R.cat[c]]).length);
  },
};

/* azioni dei pulsanti */
const nomImposta = k => v => {
  S.nom[k] = k === 'l' ? v : +v;
};
Object.assign(ACT, {
  nomM: v => {
    if (v === 'subito') S.nom.m = v;
    else Object.assign(S.nom, { m: 'primo', n: +v });
  },
  nomP: nomImposta('p'),
  nomD: nomImposta('t'),
  nomQ: nomImposta('g'),
  nomX: nomImposta('l'),
  nomW: nomImposta('v'),
  nomB: v => {
    S.R.tab = v;
  },
  nomC: v => {
    if (!S.nom.c.includes(v) && S.nom.c.length >= NOM_MAX) return say(`Al massimo ${NOM_MAX}: toglietene una`);
    toggle(S.nom.c, v);
  },
  nomY: v => {
    for (const k of ['mie', 'c']) S.nom[k] = S.nom[k].filter(x => x !== v);
  },
  // le vostre restano; il resto si mescola, metà classiche e metà no
  nomZ: () => {
    const mie = S.nom.c.filter(t => S.nom.mie.includes(t)).slice(0, 6),
      L = mix(TESTI.nomi.filter(adatta)),
      n = 6 - mie.length,
      cl = L.filter(x => x.g === 'c').slice(0, Math.ceil(n / 2)),
      al = L.filter(x => x.g !== 'c').slice(0, n - cl.length);
    S.nom.c = [...cl, ...al].map(x => x.t).concat(mie);
  },
  nomV: () => {
    S.R.cat = nomBuone(S.nom.c);
    nomVia(S.R);
  },
  nomU: v => {
    S.nom.x = +v;
  },
  nomH: () => S.R.s === 'scrive' && nomPrimo(S.R, 'tv'),
  nomS: () => S.R.s === 'scrive' && nomFerma(S.R),
  // punti a mano: (20,) 10, 5, 0 e da capo. Si parte da quello che c'è
  nomT: v => {
    const R = S.R,
      c = R.giri[R.c],
      k = `${c}.${v}`,
      ora = v in R.gr[c] ? nomPt(R, c, +v) : R.ov[k];
    R.ov[k] = { 20: 10, 10: 5, 5: 0 }[ora] ?? (S.nom.x ? 20 : 10);
  },
  nomI: () => {
    S.R.c--;
    nomRivede(S.R);
  },
  nomN: () => S.R.s === 'vota' && nomAvanti(S.R),
  nomA: () => {
    ripBasta();
    nomVia(S.R);
  },
});
