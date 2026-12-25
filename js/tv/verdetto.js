// Com’è andata a te: mentre la TV mostra il risultato, ognuno legge il suo sul telefono.
// Un gioco può dire la sua con mio(R, id) → [titolo, spiegazione]; se no bastano i punti appena presi (R.presi, li scrive award).
const segnaPresi = (R, pairs) => {
  const d = {};
  for (const [id, n] of pairs) for (const p of T(id) ? team(id) : [P(id)]) if (p && n) d[p.id] = (d[p.id] || 0) + n;
  R.presi = { d, gara: inGara(R.g) };
};
const verdetto = (R, p) => {
  const x = R.presi;
  // vale finché il gioco resta lì: alla domanda dopo sparisce
  if (x) x.m ??= momento(R);
  const n = x?.gara && x.m === momento(R) ? x.d[p.id] || 0 : 0,
    mio = R.b ? null : G[R.g].mio?.(R, latoId(p) || p.id),
    preso = n > 0 ? `${punti(n)} per te` : `${punti(-n)} in meno`;
  if (mio) return attendi(mio[0], [mio[1], n && `${preso}.`].filter(Boolean).join('\n'));
  return n ? attendi(`${preso}${n > 0 ? '!' : ''}`, 'Guarda la TV.') : null;
};
// fine di una partita: L i lati (persone o squadre) che hanno vinto
const finita = (L, lato) =>
  L.includes(lato)
    ? [L.length > 1 ? 'Pareggio!' : T(lato) ? 'Avete vinto!' : 'Hai vinto!', L.length > 1 ? `Alla pari: ${names(L)}.` : '']
    : [`${L.length > 1 ? 'Vincono' : 'Vince'} ${names(L)}`, ''];
