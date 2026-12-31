// Punti, annullamenti e schermata Classifica.
// I punti sono delle persone: quelli di una squadra sono la somma dei suoi componenti, anche in pausa.
// coppie [id, punti]: i punti dati a una squadra vanno a ognuno dei presenti che ne fa parte
// i giochi per svago si giocano uguale, ma non danno punti alla classifica: si cambia nella pagina prima.
// punta: () => vero quando, con le scelte fatte, il gioco vive dei punti e di partenza è in gara
const SVAGO = ['probabile', 'mai', 'bevi', 'lati', 'navale', 'tombola'];
const inGara = g => !S.prova && !G[g].senzaPunti && !(S.svago[g] ?? (SVAGO.includes(g) && !G[g].punta?.()));
const seGara = (con, senza = '') => (inGara(S.R.g) ? con : senza);
const puntiS = t => S.people.filter(p => p.team === t).reduce((a, p) => a + p.pts, 0);
// segreto: la TV dice solo quante persone hanno preso punti, non chi (i nomi direbbero chi ha votato chi)
// dillo: la fine di una partita annuncia i punti dopo il podio, non subito
const award = (
  pairs,
  label,
  segreto,
  dillo = (t, su) => {
    if (su) good();
    if (t) say(t);
  },
) => {
  if (!label && S.R) segnaPresi(S.R, pairs);
  if (!label && S.R && !inGara(S.R.g)) {
    dillo(
      S.prova && 'Prova: punti non segnati',
      pairs.some(x => x[1] > 0),
    );
    return;
  }
  label ||= S.R ? G[S.R.g].n : 'A mano';
  const d = {},
    add = (i, n) => (d[i] = (d[i] || 0) + n);
  for (const [id, n] of pairs) {
    if (!n) continue;
    if (T(id)) team(id).forEach(p => add(p.id, n));
    else if (P(id)) add(id, n);
  }
  if (!Object.keys(d).length) return;
  for (const i in d) P(i).pts += d[i];
  const w = pairs.filter(x => x[1]),
    per = {};
  w.forEach(([i, n]) => (per[n] ||= []).push(name(i)));
  const quanti = Object.keys(d).length;
  S.log.push({
    t: label,
    d,
    x: segreto
      ? `Punti a ${quanti === 1 ? 'una persona' : `${quanti} persone`}`
      : Object.keys(per)
          .sort((a, b) => b - a)
          .map(n => `${lista(per[n])} ${n > 0 ? '+' : '−'}${Math.abs(n)}`)
          .join(', '),
  });
  S.log = S.log.slice(-80);
  // l'avviso sta in alto tra titolo e pulsanti: corto, per non coprirli
  const [[primo, n]] = w;
  dillo(
    segreto
      ? S.log.at(-1).x
      : w.length > 3
        ? `Punti a ${w.length} ${soloCapi() ? 'squadre' : 'persone'}`
        : w.length > 2
          ? `${name(primo)} ${n > 0 ? '+' : '−'}${Math.abs(n)}, e altri due`
          : S.log.at(-1).x,
    w[0][1] > 0,
  );
};
const give = (ids, n) => award(ids.map(i => [i, n]));
const undo = i => {
  const l = S.log.splice(i, 1)[0];
  if (l) {
    for (const k in l.d) {
      const x = P(k);
      if (x) x.pts -= l.d[k];
    }
    say('Annullato: ' + l.x);
  }
};
const puntiZero = () => {
  S.people.forEach(p => (p.pts = p.shots = 0));
  Object.assign(S, { log: [], tab: {}, dita: {}, frasi: [], gara: {}, mai: {}, maiN: 0, fin: null });
};
let ritocco = false; // in Classifica si stanno correggendo i punti a mano: l'elenco delle persone, che intanto non cambia ordine
const bars = L => {
  const m = Math.max(1, ...L.map(x => x.pts));
  return [...L]
    .sort((a, b) => (ritocco ? ritocco.indexOf(a.id) - ritocco.indexOf(b.id) : b.pts - a.pts))
    .map(
      x =>
        `<div class="bar" style="--h:${col(x.id)}"><span class="p">${av(x.id)}<span>${esc(x.name)}${x.off ? '<small>in pausa</small>' : ''}</span></span><i style="width:${(Math.max(0, x.pts) / m) * 100}%"></i><span class="u">${ritocco ? `<button class="tondo" data-a="pt" data-v="${x.id}|-1" aria-label="Togli un punto a ${esc(x.name)}">${ico('minus')}</button>` : ''}${ritocco ? `<input type="number" step="1" data-pts="${x.id}" value="${x.pts}" aria-label="Punti di ${esc(x.name)}">` : `<b>${x.pts}</b>`}${ritocco ? `<button class="tondo" data-a="pt" data-v="${x.id}|1" aria-label="Dai un punto a ${esc(x.name)}">${ico('plus')}</button>` : ''}</span></div>`,
    )
    .join('');
};

// le squadre: somma dei punti di chi ne fa parte; se non sono in numero uguale si vede anche quanto fa a testa
const barsS = () => {
  const L = S.teams
      .map(t => [t, puntiS(t.id), S.people.filter(p => p.team === t.id).length])
      .filter(x => x[2])
      .sort((a, b) => b[1] - a[1]),
    m = Math.max(1, ...L.map(x => x[1])),
    pari = new Set(L.map(x => x[2])).size < 2;
  return L.map(
    ([t, p, n]) =>
      `<div class="bar" style="--h:${t.col}"><span class="p"><span>${esc(t.name)}${pari ? '' : `<small>${n} ${n === 1 ? 'persona' : 'persone'}, ${(p / n).toLocaleString('it-IT', { maximumFractionDigits: 1 })} a testa</small>`}</span></span><i style="width:${(Math.max(0, p) / m) * 100}%"></i><span class="u"><b>${p}</b></span></div>`,
  ).join('');
};

Object.assign(VIEW, {
  score: () => {
    if (!S.people.length) return vuoto('La classifica parte con le persone');
    const m = Math.max(...S.people.map(x => x.pts)),
      w = S.people.filter(x => x.pts === m);
    return `<div class="head" style="margin-bottom:1rem"><h2>${m < 1 ? 'Ancora tutto da giocare' : w.length > 4 ? `In ${w.length} in testa con ${punti(m)}` : 'In testa: ' + NN(w.map(x => x.id))}</h2>${ritocco ? btn('ritocca', ico('check') + 'Fatto', 'pri') : btn('ritocca', 'Correggi i punti', 'sm') + btn('fine', ico('crown') + 'Chiudi la serata', 'sm')}</div>${ritocco ? '<p class="mu" style="margin-bottom:1rem">Tocca più o meno, oppure scrivi il numero giusto. Ogni correzione resta in «Ultimi punti» e si può annullare.</p>' : ''}<div class="due"><div class="${S.people.length > 10 ? 'col2' : ''}">${bars(S.people)}</div><div>${S.teams.length ? `<h3 style="margin-top:0">Squadre<small>La somma dei punti di chi ne fa parte</small></h3>${barsS()}` : ''}${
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
    }</div></div>`;
  },
});

// solo dal computer. Più tocchi di fila sulla stessa persona sono una correzione sola: si annulla tutta insieme
const correggi = (id, n) => {
  const p = P(id),
    u = S.log.at(-1);
  if (!p || !Number.isInteger(n) || !n) return;
  if (u?.mano !== id) S.log.push({ t: 'Correzione', mano: id, d: { [id]: 0 }, x: '' });
  const l = S.log.at(-1);
  p.pts += n;
  l.d[id] += n;
  l.x = `${p.name} ${l.d[id] < 0 ? '−' : '+'}${Math.abs(l.d[id])}`;
  if (!l.d[id]) S.log.pop();
  S.log = S.log.slice(-80);
  save();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  pt: v => {
    const [id, n] = v.split('|');
    correggi(id, +n);
  },
  ritocca: () => {
    ritocco = ritocco ? false : [...S.people].sort((a, b) => b.pts - a.pts).map(p => p.id);
  },
  undo: v => undo(+v),
  zero: () => {
    if (sure !== 'zero') {
      sure = 'zero';
      return 1;
    }
    puntiZero();
  },
});
