// Punti, annullamenti e schermata Classifica.
// coppie [id, punti]: i punti di una squadra vanno anche a chi ne fa parte ed è presente
// i giochi per svago si giocano uguale, ma non danno punti alla classifica: si cambia dalla barra in fondo al gioco
const SVAGO = ['probabile', 'lati', 'ridere', 'navale', 'tombola'];
const inGara = g => !S.prova && !(S.svago[g] ?? SVAGO.includes(g));
const seGara = (con, senza = '') => (inGara(S.R.g) ? con : senza);
const award = (pairs, label) => {
  if (!label && S.R && !inGara(S.R.g)) {
    if (pairs.some(x => x[1] > 0)) good();
    if (S.prova) say('Prova: punti non segnati');
    return;
  }
  label ||= S.R ? G[S.R.g].n : 'A mano';
  const d = {},
    add = (i, n) => (d[i] = (d[i] || 0) + n);
  for (const [id, n] of pairs) {
    if (!n) continue;
    if (T(id)) {
      add(id, n);
      team(id).forEach(p => add(p.id, n));
    } else if (P(id)) {
      add(id, n);
      if (T(P(id).team)) add(P(id).team, n);
    }
  }
  if (!Object.keys(d).length) return;
  for (const i in d) (P(i) || T(i)).pts += d[i];
  const w = pairs.filter(x => x[1]),
    per = {};
  w.forEach(([i, n]) => (per[n] ||= []).push(name(i)));
  S.log.push({
    t: label,
    d,
    x: Object.keys(per)
      .sort((a, b) => b - a)
      .map(n => `${lista(per[n])} ${n > 0 ? '+' : '−'}${Math.abs(n)}`)
      .join(', '),
  });
  S.log = S.log.slice(-80);
  // l'avviso sta in alto tra titolo e pulsanti: corto, per non coprirli
  const [[primo, n]] = w;
  say(
    w.length > 3
      ? `Punti a ${w.length} persone`
      : w.length > 2
        ? `${name(primo)} ${n > 0 ? '+' : '−'}${Math.abs(n)}, e altri due`
        : S.log.at(-1).x,
  );
  if (w[0][1] > 0) good();
};
const give = (ids, n) => award(ids.map(i => [i, n]));
const undo = i => {
  const l = S.log.splice(i, 1)[0];
  if (l) {
    for (const k in l.d) {
      const x = P(k) || T(k);
      if (x) x.pts -= l.d[k];
    }
    say('Annullato: ' + l.x);
  }
};
const bars = L => {
  const m = Math.max(1, ...L.map(x => x.pts));
  return [...L]
    .sort((a, b) => b.pts - a.pts)
    .map(
      x =>
        `<div class="bar" style="--h:${col(x.id)}"><span class="p">${T(x.id) ? '' : av(x.id)}<span>${esc(x.name)}${x.off ? '<small>in pausa</small>' : ''}</span></span><i style="width:${(Math.max(0, x.pts) / m) * 100}%"></i><span class="u"><button class="tondo" data-a="pt" data-v="${x.id}|-1" aria-label="Togli un punto a ${esc(x.name)}">${ico('minus')}</button><b>${x.pts}</b><button class="tondo" data-a="pt" data-v="${x.id}|1" aria-label="Dai un punto a ${esc(x.name)}">${ico('plus')}</button></span></div>`,
    )
    .join('');
};

Object.assign(VIEW, {
  score: () => {
    if (!S.people.length) return vuoto('La classifica parte con le persone');
    const m = Math.max(...S.people.map(x => x.pts)),
      w = S.people.filter(x => x.pts === m);
    return `<div class="head" style="margin-bottom:1rem"><h2>${m < 1 ? 'Ancora tutto da giocare' : w.length > 4 ? `In ${w.length} in testa con ${punti(m)}` : 'In testa: ' + NN(w.map(x => x.id))}</h2>${btn('fine', ico('crown') + 'Chiudi la serata', 'pri')}</div><div class="due"><div class="${S.people.length > 10 ? 'col2' : ''}">${bars(S.people)}</div><div>${S.teams.length ? `<h3 style="margin-top:0">Squadre</h3>${bars(S.teams)}` : ''}${
      S.log.length
        ? `<h3 ${S.teams.length ? '' : 'style="margin-top:0"'}>Ultimi punti</h3><div class="lista">${S.log
            .map(
              (l, i) =>
                `<div><span class="g">${esc(l.t)}<small>${esc(l.x)}</small></span>${btn('undo', 'Annulla', 'sm', i)}</div>`,
            )
            .reverse()
            .slice(0, 7)
            .join('')}</div>`
        : ''
    }<div class="row l" style="margin-top:1.2rem">${btn('zero', sure === 'zero' ? 'Tocca ancora per azzerare tutto' : 'Azzera i punti', 'sm')}</div></div></div>`;
  },
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  pt: v => {
    const [id, n] = v.split('|');
    if (T(id)) {
      T(id).pts += +n;
      S.log.push({ t: 'A mano', d: { [id]: +n }, x: `${name(id)} ${n > 0 ? '+1' : '−1'}` });
    } else award([[id, +n]], 'A mano');
  },
  undo: v => undo(+v),
  zero: () => {
    if (sure !== 'zero') {
      sure = 'zero';
      return 1;
    }
    [...S.people, ...S.teams].forEach(x => (x.pts = 0));
    S.people.forEach(p => (p.shots = 0));
    Object.assign(S, { log: [], tab: {}, dita: {}, gara: {}, fin: null });
  },
});
