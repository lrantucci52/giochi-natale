// La pagina prima di ogni gioco: come si gioca, le scelte (punti, difficoltà, tono, quelle del gioco) e «Avvia partita».
// Le scelte stanno solo qui: a partita iniziata non si toccano più. Un gioco aggiunge le sue con opz: () => [[titolo, spiegazione, comandi]];
// (un quarto pezzo va sotto, a tutta larghezza); parola: 1 se ha una parola segreta (js/tv/segreti.js), prep: 1 se dopo ha una sua pagina di preparazione.
const apri = g => {
  preparaGente(g);
  S.R = { g, id: ++S.bn, s: 'prima', sel: [], ps: [] };
  S.view = 'game';
};
const sw = (a, on, t, v = '') =>
  `<button class="sw" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="${v}" aria-label="${t}"></button>`;
const primaOpz = g => {
  const o = G[g],
    r = [];
  if (!S.prova)
    r.push([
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
  if (livelli(g))
    r.push([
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
  if (o.parola)
    r.push([
      'La parola segreta',
      S.segreti === 'gira'
        ? 'Appare sulla TV: chi non la deve vedere si gira'
        : anyTel()
          ? 'Appare solo sul telefono di chi la deve vedere'
          : 'Nessun telefono collegato: ne basta uno per squadra',
      seg(
        'segreti',
        [
          ['tel', 'Sui telefoni'],
          ['gira', 'Sulla TV'],
        ],
        S.segreti,
      ),
    ]);
  return [...r, ...(o.opz?.() || [])];
};
// una pagina leggera: i primi tre punti delle regole e, se le scelte sono tante, le prime tre. Il resto è a un tocco
const primaView = R => {
  const o = G[R.g],
    tutte = primaOpz(R.g),
    poche = !R.altre && (tutte.length > 5 || tutte.some(x => x[3])),
    L = poche ? tutte.slice(0, 3) : tutte,
    nascoste = poche ? tutte.slice(3).map((x, i) => (i ? x[0][0].toLowerCase() + x[0].slice(1) : x[0])) : [],
    qrQui = S.net && !anyTel() && ((o.parola && S.segreti !== 'gira') || o.telefoni),
    sq = o.teams && S.teams.filter(t => team(t.id).length);
  return `<div class="prima"><div><h2>Come si gioca</h2><ol>${o.how
    .slice(0, 3)
    .map(x => `<li>${x}</li>`)
    .join(
      '',
    )}</ol>${o.how.length > 3 ? `<div>${btn('regole', ico('book-open') + 'Tutte le regole', 'sm')}</div>` : ''}${o.need ? `<p class="mu">${o.need}.</p>` : ''}${o.crediti ? `<p class="crediti">${o.crediti}</p>` : ''}</div>
  <div>${
    L.length
      ? `<div class="lista">${L.map(([t, s, c, sotto]) => `<div><span class="g"><b>${t}</b><small>${s}</small></span>${c}${sotto ? `<div class="sottoz">${sotto}</div>` : ''}</div>`).join('')}${nascoste.length ? `<button class="altre" data-a="altreS" data-v=""><span class="g"><b>Altre scelte</b><small>${lista(nascoste)}</small></span>${ico('chevron-right')}</button>` : ''}</div>`
      : ''
  }${sq ? `<div class="row l"><span class="mu">Squadre</span>${sq.map(t => `<span class="chip nudo t" style="--h:${t.col}">${esc(t.name)}&ensp;<b>${team(t.id).length}</b></span>`).join('')}${btn('go', 'Cambia', 'sm', 'teams')}</div>` : ''}${
    qrQui
      ? `<div class="qrpoco">${qr()}<p><b>Collegate i telefoni</b><br><span class="mu">Inquadrate il codice. ${codice()}</span></p></div>`
      : ''
  }${btn('avvia', o.prep ? 'Avanti' : ico('play') + 'Avvia partita', 'pri grande')}</div></div>`;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  play: v => {
    S.casuale = false;
    S.giro = 1;
    apri(v);
  },
  avvia: () => {
    const g = S.R.g;
    S.giro = 1;
    if (!S.prova && !S.fatti.includes(g)) S.fatti.push(g);
    if (g === 'cinque') S.gara = {}; // la gara di Cinque secondi riparte da zero
    start(g);
  },
  altreS: () => {
    S.R.altre = 1;
  },
  segreti: v => (S.segreti = v),
  diff: v => {
    S.diff = +v;
  },
  liv: v => (S.liv = v),
  gara: v => (S.svago[S.R.g] = !+v),
});
