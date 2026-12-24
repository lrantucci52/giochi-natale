// Chi gioca nei giochi di squadra contro squadra: due o più squadre, oppure singole persone.
// Un lato è l'id di una squadra o di una persona: name, col e award funzionano con tutti e due. R.sq sono i lati in gioco.
const capo = id => (T(id) ? risponde(T(id))?.id : id),
  latoDi = (R, pid) => R.sq?.find(i => i === pid || (T(i) && P(pid)?.team === i)),
  dopo = (R, i, k = 1) => R.sq[(R.sq.indexOf(i) + k) % R.sq.length],
  capoTel = id => tel(capo(id));
// max quante squadre, tanti quante persone (se diverso)
const sfidaMax = R => (R.modo === 'pers' && R.tanti) || R.max;
const sfidaInit = (R, max, tanti) => {
  if (pronte().length < 2 && here().length > 3) {
    if (S.teams.length > 1) riempi();
    if (pronte().length < 2) makeTeams(here().length > 14 ? 3 : 2);
    say('Squadre fatte a caso');
  }
  R.s = 'set';
  R.max = max;
  R.tanti = tanti;
  R.modo = pronte().length > 1 ? 'sq' : 'pers';
  sfidaBase(R);
};
const sfidaBase = R => {
  const L = R.modo === 'sq' ? pronte() : here();
  R.sel = L.length <= sfidaMax(R) ? L.map(x => x.id) : R.modo === 'sq' ? L.slice(0, R.max).map(x => x.id) : [];
};
const latoTag = (id, t = '') =>
  `<span class="chip ${T(id) ? 'nudo t' : ''}" style="--h:${col(id)}">${T(id) ? '' : av(id)}${N(id)}${t}</span>`;
const sfidaView = R => {
  const sq = R.modo === 'sq',
    due = pronte().length > 1;
  return `<div class="blocco"><h3>Chi gioca?</h3>${
    due
      ? seg(
          'sfidaM',
          [
            ['sq', 'Squadre'],
            ['pers', 'Singole persone'],
          ],
          R.modo,
        )
      : ''
  }${
    sq
      ? `<div class="row">${pronte()
          .map(
            t =>
              `<button class="chip nudo t" style="--h:${t.col}" data-a="sfida" data-v="${t.id}" aria-pressed="${R.sel.includes(t.id)}">${esc(t.name)}<small class="capo2">${ico('crown')}${N(capo(t.id))}</small></button>`,
          )
          .join('')}</div>`
      : pick(here(), 'sfida', R.sel)
  }${sq ? btn('sqApri', 'Vedi o cambia le squadre', 'sm') : ''}${R.sel.length < 2 ? `<p class="mu">Toccate da 2 a ${sfidaMax(R)} ${sq ? 'squadre' : 'persone'}</p>` : ''}</div>`;
};
// il pulsante per partire c'è solo quando sono almeno due: qui si ferma il tocco arrivato un attimo dopo
const sfidaPochi = R => R.sel.length < 2 && (say('Scegliete chi gioca'), true);
// se una squadra resta vuota o chi gioca da solo va via, si riparte
const sfidaUscito = (R, via) => {
  R.sel = R.sel.filter(i => (T(i) ? team(i).length : !via(i)));
  if (R.s === 'set' || R.s === 'fine') return;
  if (R.sq.some(i => (T(i) ? !team(i).length : via(i)))) {
    say('Chi giocava è andato via: si ricomincia');
    start(R.g);
  }
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sfidaM: v => {
    S.R.modo = v;
    sfidaBase(S.R);
  },
  sfida: v => {
    const R = S.R;
    if (!R.sel.includes(v) && R.sel.length >= sfidaMax(R)) return say(`Al massimo ${sfidaMax(R)}: toccane uno per toglierlo`);
    toggle(R.sel, v);
  },
});
