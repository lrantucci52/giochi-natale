// Le squadre, un momento prima di giocare: si vedono, si spostano le persone con un tocco e, se non ci sono, si creano qui.
// R.sqv: 1 ultimo passo prima di «si gioca» (giochi con teams: 1), 2 aperta dalla pagina prima o da «Chi gioca?» e si torna lì.
const squadreMax = () => Math.min(TN.length, Math.floor(here().length / 2));
// una squadra da uno non ha nessuno a cui far indovinare
const squadreOk = () => S.teams.length > 1 && S.teams.every(t => team(t.id).length > 1);
const squadreGioco = R => {
  const n = S.teams.length,
    max = squadreMax(),
    folla = here().length > 16,
    piu = (v, i, t, no) =>
      `<button class="tondo" data-a="sqN" data-v="${v}" ${no ? 'disabled' : ''} aria-label="${t}">${ico(i)}</button>`;
  return `<div class="squadre ${folla ? 'folla' : ''}">${big('Le squadre', 'l')}${mid(`Toccate una persona per spostarla${anyTel() ? '. Dal telefono ognuno sceglie la sua' : ''}`, 'mu')}<div class="teams">${S.teams
    .map(
      t =>
        `<div class="team" style="--h:${t.col}"><h3>${esc(t.name)}<span class="mu">${team(t.id).length}</span></h3>${team(t.id)
          .sort((a, b) => (b.id === t.cap) - (a.id === t.cap))
          .map(
            p =>
              `<button class="chip" data-a="sqSposta" data-v="${p.id}" aria-label="Sposta ${N(p.id)}">${av(p.id)}${N(p.id)}${p.id === t.cap ? `<span class="capo" title="Capitano">${ico('crown')}</span>` : ''}</button>`,
          )
          .join('')}</div>`,
    )
    .join('')}</div>${row(
    max > 2
      ? `<span class="row quante">${piu(n - 1, 'minus', 'Una squadra in meno', n < 3)}<b class="mid">${n} squadre</b>${piu(n + 1, 'plus', 'Una squadra in più', n >= max)}</span>`
      : '',
    btn('sqMix', ico('shuffle') + 'Rimescola'),
    G[R.g].teams || R.s !== 'prima' ? '' : btn('sqNo', 'Senza squadre'),
  )}${squadreOk() ? btn('sqVia', R.sqv === 1 ? ico('play') + 'Si gioca così' : 'Vanno bene così', 'pri grande') : '<p class="mid mu">Ogni squadra deve avere almeno due persone</p>'}</div>`;
};
const squadreApri = (R, come) => {
  R.sqv = come;
  if (pronte().length < 2) makeTeams(here().length > 14 ? 3 : 2);
  else riempi();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sqApri: () => squadreApri(S.R, 2),
  sqN: v => makeTeams(Math.max(2, Math.min(squadreMax(), +v))),
  sqMix: () => makeTeams(S.teams.length),
  sqNo: () => {
    ACT.teams(0);
    S.R.sqv = 0;
  },
  // un tocco: nella squadra dopo
  sqSposta: v => {
    const p = P(v),
      i = S.teams.findIndex(t => t.id === p?.team);
    if (!p) return;
    p.team = S.teams[(i + 1) % S.teams.length].id;
    capi();
  },
  sqVia: () => {
    const R = S.R,
      gioca = R.sqv === 1;
    if (!squadreOk()) return;
    R.sqv = 0;
    if (gioca) partenza(R.g);
    else if (R.s === 'set') sfidaBase(R);
  },
});
