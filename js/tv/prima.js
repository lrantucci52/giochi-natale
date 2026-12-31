// La pagina prima di ogni gioco: come si gioca, le scelte (punti, difficoltà, tono, quelle del gioco) e «Avvia partita».
// Le scelte stanno solo qui: a partita iniziata non si toccano più. Un gioco aggiunge le sue con opz: () => [[titolo, spiegazione, comandi]];
// (un quarto pezzo va sotto, a tutta larghezza); parola: 1 se ha una parola segreta (js/tv/segreti.js), prep: 1 se dopo ha una sua pagina di preparazione,
// prepT che cosa scrivere sul tasto che ci porta.
const apri = g => {
  rientrano();
  preparaGente(g);
  S.R = { g, id: ++S.bn, s: 'prima', sel: [], ps: [] };
  S.view = 'game';
};
// una variante in più: sta dopo tutte le altre, dentro «Altre scelte»
const inFondo = x => Object.assign(x, { dopo: 1 });
const sw = (a, on, t, v = '') =>
  `<button class="sw" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="${v}" aria-label="${t}"></button>`;
// le categorie dei testi: «Un po’ di tutto», oppure quelle toccate
const katOpz = g => {
  const L = katDi(g),
    c = (v, t, on) => `<button class="chip nudo" data-a="kat" data-v="${g}|${v}" aria-pressed="${on}">${t}</button>`;
  return [
    'Categorie',
    (L.length ? (L.length === 1 ? 'Solo quella' : `${L.length} scelte da voi`) : 'Mescolate, un po’ per tipo') +
      (G[g].categorie.nota || ''),
    '',
    `<div class="row many l">${c('', 'Un po’ di tutto', !L.length)}${katOk(g)
      .map(([i, x]) => c(i, x, L.includes(i)))
      .join('')}</div>`,
  ];
};
// chi dà l’ok nei giochi dove si risponde a voce: G[g].ok = { scelte: { chiave: [nome, spiegazione] }, base: () => chiave }. S.ok[g] quella scelta
const okDi = g => (G[g].ok.scelte[S.ok[g]] ? S.ok[g] : G[g].ok.base()),
  okOpz = g => [
    'Chi dà l’ok',
    G[g].ok.scelte[okDi(g)][1],
    seg(
      'okG',
      Object.entries(G[g].ok.scelte).map(([k, [t]]) => [`${g}|${k}`, t]),
      `${g}|${okDi(g)}`,
    ),
  ];
const primaOpz = g => {
  const o = G[g],
    r = [], // le prime due restano in vista: difficoltà e quello che cambia davvero il gioco
    poi = [];
  if (haDiff(g))
    r.push([
      'Difficoltà',
      { 1: 'Per scaldarsi', 2: 'Serve pensarci un po’', 3: 'Per chi non ha paura di sbagliare' }[S.diff],
      seg(
        'diff',
        [
          [1, 'Facile'],
          [2, 'Media'],
          [3, 'Difficile'],
        ],
        S.diff,
      ),
    ]);
  if (!S.prova && !o.senzaPunti)
    poi.push([
      'Punti',
      inGara(g) ? 'Valgono per la classifica della serata' : 'Solo per divertirsi, la classifica non cambia',
      seg(
        'gara',
        [
          [1, 'In gara'],
          [0, 'Per svago'],
        ],
        inGara(g) ? 1 : 0,
      ),
    ]);
  if (capiPuo(g)) poi.push(capiOpz(g));
  if (o.vostre && !(o.frasi && anyTel()))
    r.push([
      o.vostre,
      S.vostre[g]
        ? 'Le inventate voi, al momento. Se non vi vengono, la TV suggerisce'
        : 'Le propone la TV, e si possono cambiare',
      seg(
        'vostreS',
        [
          [0, 'Pronte'],
          [1, 'Inventate da voi'],
        ],
        S.vostre[g] ? 1 : 0,
      ),
    ]);
  const kat = o.categorie && katOpz(g);
  if (kat && o.categorie.su) r.push(kat);
  if (livelli(g) && !vostreDi(g))
    poi.push([
      'Tono delle frasi',
      { s: 'Sfidanti, ma le può leggere anche la nonna', h: 'Sconce e scomode', t: 'Un po’ e un po’' }[S.liv],
      seg(
        'liv',
        [
          ['s', 'Soft'],
          ['h', 'Hard'],
          ['t', 'Tutte e due'],
        ],
        S.liv,
      ),
    ]);
  const altre = o.opz?.() || [];
  if (o.tempi && !o.tempi.via?.()) poi.unshift(tempoRiga(g));
  // quelle che si aprono in una seconda riga (categorie, foto vostre) stanno in fondo
  return [
    ...r,
    ...altre.filter(x => !x[3] && !x.dopo),
    ...poi,
    ...altre.filter(x => x[3] || x.dopo),
    ...(kat && !o.categorie.su ? [kat] : []),
  ];
};
// una pagina leggera: i primi tre punti delle regole e, se le scelte sono più di tre, le prime due. Il resto è a un tocco
// chi gioca questa volta: un tocco lascia fuori una persona solo per questo gioco
const chiGioca = R => {
  const L = veri().filter(p => !p.off || p.solo),
    dentro = L.filter(p => !p.off).length;
  return `<div class="blocco">${big('Chi gioca?', 'l')}${mid(`Toccate chi salta <b>${G[R.g].n}</b>. Tiene i punti e la squadra, e rientra da solo al prossimo gioco.`, 'mu')}<div class="row ${L.length > 14 ? 'many' : ''}" style="max-width:76rem">${L.map(
    p =>
      `<button class="chip ${p.off ? 'fuori' : ''}" data-a="saltaG" data-v="${p.id}" aria-pressed="${!p.off}">${av(p.id)}${N(p.id)}</button>`,
  ).join('')}</div>${btn('chiGioca', `Fatto, siete in ${dentro}`, 'pri')}</div>`;
};
// nelle pagine da preparare (Jeopardy, Lupus…): quello che va già bene così sta dietro un tasto solo
const apriScelte = t => btn('altreS', t, 'sm');
const primaView = R => {
  if (R.chi) return chiGioca(R);
  const o = G[R.g],
    tutte = primaOpz(R.g),
    poche = !R.altre && (tutte.length > 3 || tutte.some(x => x[3])),
    L = poche ? tutte.slice(0, 2) : tutte,
    nascoste = poche ? tutte.slice(2).map((x, i) => (i ? x[0][0].toLowerCase() + x[0].slice(1) : x[0])) : [],
    senzaTel = mancaTel(R), // la parola segreta non può stare sulla TV: prima si collega un telefono
    qrQui = S.net && !anyTel() && (senzaTel || o.telefoni),
    capitani = capiVa(R.g),
    sq = (o.sqPuo || capitani) && pronte();
  return `<div class="prima" style="--g:${o.c};--cop:${Tinte.copertina(o.c)};--bordo:${Tinte.bordo(o.c)}"><div class="copertina">${o.testata?.() || figura(R.g)}<h2>Come si gioca</h2><ol>${o.how
    .slice(0, 3)
    .map(x => `<li>${conTempo(R.g, x)}</li>`)
    .join(
      '',
    )}</ol><div class="row l">${btn('regole', ico('book-open') + 'Tutte le regole', 'sm')} ${guidaTasto(R.g, 'Guarda un turno')}</div>${o.need ? `<p class="mu">${o.need}.</p>` : ''}${o.crediti ? `<p class="crediti">${o.crediti}</p>` : ''}</div>
  <div>${
    L.length
      ? `<div class="lista">${L.map(([t, s, c, sotto]) => `<div><span class="g"><b>${t}</b><small>${s}</small></span>${c}${sotto ? `<div class="sottoz">${sotto}</div>` : ''}</div>`).join('')}${nascoste.length ? `<button class="altre" data-a="altreS" data-v=""><span class="g"><b>Altre scelte</b><small>${lista(nascoste)}</small></span>${ico('chevron-right')}</button>` : ''}</div>`
      : ''
  }${
    S.prova
      ? ''
      : `<div class="row l"><span class="mu">Giocate in</span><b class="mid">${presenti().length}</b>${
          veri().some(p => p.solo)
            ? `<span class="mu">Fuori: ${NN(
                veri()
                  .filter(p => p.solo)
                  .map(p => p.id),
              )}</span>`
            : ''
        }${btn('chiGioca', veri().some(p => p.solo) ? 'Cambia' : 'Qualcuno non gioca?', 'sm')}</div>`
  }${sq ? `<div class="row l"><span class="mu">Squadre</span>${sq.length ? '' : '<b class="mid">Nessuna</b>'}${sq.map(t => `<span class="chip nudo t" style="--h:${t.col}">${esc(t.name)}&ensp;${capitani ? `<small class="capo2">${ico('crown')}${N(capo(t.id))}</small>` : `<b>${team(t.id).length}</b>`}</span>`).join('')}${btn('sqApri', sq.length ? 'Cambia' : 'Giocate a squadre', 'sm')}</div>` : ''}${
    qrQui
      ? `<div class="qrpoco">${qr()}<p><b>${senzaTel ? 'Serve almeno un telefono' : 'Collegate i telefoni'}</b><br><span class="mu">${senzaTel ? `${perche(R)}. Ne basta uno, ve lo passate. ` : ''}Inquadrate il codice. ${codice()}</span></p></div>`
      : ''
  }${
    senzaTel
      ? ''
      : btn(
          'avvia',
          o.teams ? 'Avanti: le squadre' : o.prep ? o.prepT?.() || 'Avanti' : ico('play') + 'Avvia partita',
          'pri grande',
        )
  }</div></div>`;
};

const partenza = g => {
  S.giro = 1;
  if (!S.prova && !S.fatti.includes(g)) S.fatti.push(g);
  if (g === 'cinque') S.gara = {}; // la gara di Cinque secondi riparte da zero
  if (g === 'bevi') S.bev.n = {}; // e i rifiuti di Rispondi o bevi
  start(g);
  sipario(g);
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  play: v => {
    S.casuale = false;
    S.giro = 1;
    apri(v);
  },
  avvia: () => {
    const R = S.R;
    if (mancaTel(R)) return;
    Schermo.daSolo();
    if (G[R.g].teams) squadreApri(R, 1);
    else partenza(R.g);
  },
  kat: v => {
    const [g, k] = v.split('|');
    if (k === '') S.kat[g] = [];
    else toggle((S.kat[g] = katDi(g)), +k);
    if (S.kat[g].length === katOk(g).length) S.kat[g] = []; // tutte vuol dire un po’ di tutto
  },
  okG: v => {
    const [g, k] = v.split('|');
    S.ok[g] = k;
  },
  chiGioca: () => {
    S.R.chi = !S.R.chi;
  },
  saltaG: v => {
    const p = P(v);
    if (!p) return;
    if (p.off) p.off = p.solo = false;
    else if (veri().filter(x => !x.off).length <= minimo(S.R.g))
      return say(`Per ${G[S.R.g].n} servono almeno ${minimo(S.R.g)} persone`);
    else p.off = p.solo = true;
  },
  altreS: () => {
    S.R.altre = 1;
  },
  diff: v => {
    S.diff = +v;
  },
  vostreS: v => {
    S.vostre[S.R.g] = +v;
  },
  passiS: v => {
    S.passi[S.R.g] = +v;
  },
  liv: v => (S.liv = v),
  gara: v => (S.svago[S.R.g] = !+v),
});
