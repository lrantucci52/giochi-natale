// Squadre: creazione, capitani, spostamenti e schermata Squadre.
// squadre: quante se ne vuole, almeno due persone a testa; a caso, oppure vuote e ognuno sceglie dal telefono
const makeTeams = (n, vuote) => {
  const old = S.teams;
  S.teams = Array.from({ length: n }, (_, i) => ({
    ...(old[i] || { id: 't' + i, name: TN[i] || 'Squadra ' + (i + 1), col: COL[i % COL.length] }),
    cap: null,
  }));
  S.people.forEach(p => (p.team = null));
  if (!vuote) riempi();
  capi();
};
const riempi = () => mix(presenti().filter(p => !T(p.team))).forEach(p => (p.team = smallest())); // chi è senza squadra va a caso in quella più piccola
// ogni squadra ha sempre un capitano: il primo che ci entra. Chi è in pausa lo resta, intanto risponde un compagno (js/tv/capitani.js)
const capi = () =>
  S.teams.forEach(t => {
    if (!S.people.some(p => p.id === t.cap && p.team === t.id))
      t.cap = (team(t.id).find(p => p.tel) || team(t.id)[0])?.id || null;
  });
const smallest = () =>
  mix(S.teams)
    .map(t => [team(t.id).length, t.id])
    .sort((a, b) => a[0] - b[0])[0]?.[1] || null;
let scelto = '',
  avEd = '',
  avTab = 0; // persona toccata in Squadre, persona di cui si cambia l'avatar

Object.assign(VIEW, {
  teams: () => {
    const n = presenti().length,
      L = S.teams,
      max = Math.floor(n / 2),
      senza = presenti().filter(p => !T(p.team)),
      q = L.length || Math.min(S.quante || (n > 20 ? 4 : n > 14 ? 3 : 2), max),
      c = P(scelto),
      quante =
        max > 2
          ? `<span class="mu">Quante squadre</span><button class="tondo" data-a="quante" data-v="${q - 1}" ${q < 3 ? 'disabled' : ''} aria-label="Una squadra in meno">${ico('minus')}</button><b class="mid">${q}</b><button class="tondo" data-a="quante" data-v="${q + 1}" ${q >= max ? 'disabled' : ''} aria-label="Una squadra in più">${ico('plus')}</button>`
          : '';
    if (n < 4) return vuoto('Per le squadre servono almeno quattro persone');
    if (!L.length)
      return `<div class="stage">${figura('gruppo')}${big('Giocate a squadre?')}${mid('Potete spostarvi quando volete. Il capitano è il primo che entra: sceglie il nome e, nei giochi dove serve, risponde per tutti.', 'mu')}${quante ? row(quante) : ''}${row(btn('teams', ico('shuffle') + 'Fai le squadre a caso', 'pri', q), anyTel() ? btn('teamsV', 'Ognuno sceglie dal telefono', '', q) : '')}</div>`;
    return `<div class="row l">${quante}${btn('teams', ico('shuffle') + 'Rimescola', '', q)}${btn('teams', 'Senza squadre', '', 0)}</div>
    ${senza.length ? `<div class="team" style="--h:var(--c3);margin-top:1.2rem;align-items:center"><b style="width:100%">Ancora senza squadra</b>${senza.map(p => chip(p.id, 'scelto', scelto === p.id)).join('')}${btn('riempi', 'Mettili a caso', 'pri')}</div>` : ''}
    <div class="row l barra" style="margin-top:1rem">${
      c && !c.off
        ? `<b>${esc(c.name)}</b>${L.filter(t => t.id !== c.team)
            .map(
              t =>
                `<button class="btn" data-a="move" data-v="${t.id}"><span class="pallino" style="--h:${t.col}"></span>Sposta in ${esc(t.name)}</button>`,
            )
            .join('')}${T(c.team) && T(c.team).cap !== c.id ? btn('capo', ico('crown') + 'Fai capitano') : ''}`
        : '<p class="mu">Tocca una persona per spostarla o farla capitano. Dal telefono ognuno cambia squadra toccando il suo nome. I punti restano.</p>'
    }</div>
    <div class="teams ${L.length < 5 && n < 17 ? 'larghe' : ''}">${L.map(
      (t, i) =>
        `<div class="team" style="--h:${t.col}"><input type="text" id="tn${i}" data-team="${t.id}" value="${esc(t.name)}" maxlength="20" aria-label="Nome della squadra">${
          team(t.id)
            .sort((a, b) => (b.id === t.cap) - (a.id === t.cap))
            .map(p =>
              chip(
                p.id,
                'scelto',
                scelto === p.id,
                p.id === t.cap ? `<span class="capo" title="Capitano">${ico('crown')}</span>` : '',
              ),
            )
            .join('') || '<p class="mu">Nessuno, per ora</p>'
        }</div>`,
    ).join('')}</div>`;
  },
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  teams: v => {
    scelto = '';
    if (+v) makeTeams(+v);
    else {
      S.teams = [];
      S.people.forEach(p => (p.team = null));
    }
  },
  teamsV: v => makeTeams(+v, true),
  riempi: () => riempi(),
  scelto: v => (scelto = scelto === v ? '' : v),
  quante: v => {
    v = Math.max(2, Math.min(Math.floor(presenti().length / 2), +v));
    S.quante = v;
    if (S.teams.length) {
      const vuote = !presenti().some(p => T(p.team));
      makeTeams(v, vuote);
    }
  },
  move: v => {
    if (P(scelto) && T(v)) P(scelto).team = v;
    scelto = '';
  },
  capo: () => {
    const t = T(P(scelto)?.team);
    if (t) t.cap = scelto;
    scelto = '';
  },
});
