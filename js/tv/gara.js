// I punti dentro una partita lunga (Trivia, Disegna e indovina, Carte, Meme): R.pt punti di ognuno. Alla fine i primi tre livelli
// prendono 3, 2 e 1 punto nella classifica della serata.
const segnaP = (R, id, n) => (R.pt[id] = (R.pt[id] || 0) + n);
const ordinati = R =>
  Object.keys(R.pt)
    .filter(i => P(i))
    .sort((a, b) => R.pt[b] - R.pt[a]);
// in tanti si leggono solo n risposte: chi è rimasto fuori ha la precedenza la volta dopo. R.dette quante volte è toccato a ognuno
const turnoLettura = (R, ids, n) => {
  const L = mix(
    mix(ids)
      .sort((a, b) => (R.dette[a] || 0) - (R.dette[b] || 0))
      .slice(0, n),
  );
  L.forEach(i => (R.dette[i] = (R.dette[i] || 0) + 1));
  return L;
};
const livelliP = R => [...new Set(ordinati(R).map(i => R.pt[i]))].filter(x => x > 0);
// sul telefono di chi gioca: a che punto è
const miaPosizione = (R, id) => (R.pt[id] ? `${posto(R, id)}° con ${punti(R.pt[id])}` : 'Ancora a zero');
// a pari punti lo stesso posto, e dopo due primi c'è il secondo: è lo stesso conto dei premi e del podio
const posto = (R, i) =>
  1 +
  new Set(
    ordinati(R)
      .map(j => R.pt[j])
      .filter(x => x > R.pt[i]),
  ).size;
// la classifica della partita, in due colonne se si è in tanti
// piu: i punti dell'ultimo giro, accanto al nome
// quali: chi ci va, di partenza tutti
const graduatoria = (R, quanti = 30, piu = {}, quali = () => true) => {
  const L = ordinati(R).filter(quali).slice(0, quanti);
  return L.length
    ? `<div class="gradu ${L.length > 8 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map((i, k) => `<div class="${posto(R, i) === 1 && R.pt[i] ? 'primo' : ''}" style="--k:${k}"><b class="posto">${posto(R, i)}</b>${av(i)}<span class="g">${N(i)}</span>${piu[i] ? `<small>+${piu[i]}</small>` : ''}<b>${R.pt[i]}</b></div>`).join('')}</div>`
    : '';
};
const podioTre = R => {
  const lv = livelliP(R).slice(0, 3),
    c = k => {
      const g = lv.length > k ? ordinati(R).filter(i => R.pt[i] === lv[k]) : [];
      return Podio.gradino(k, g, punti(lv[k]));
    };
  return lv.length ? `<div class="podio">${c(1)}${c(0)}${c(2)}</div>` : mid('Nessuno ha fatto punti');
};
const premia = R => {
  if (R.s === 'fine') return; // i premi si danno una volta sola
  basta(R);
  const lv = livelliP(R).slice(0, 3);
  let detto = '';
  award(
    ordinati(R).flatMap(i => (lv.includes(R.pt[i]) ? [[i, 3 - lv.indexOf(R.pt[i])]] : [])),
    undefined,
    false,
    t => (detto = t),
  );
  R.s = 'fine';
  if (!lv.length) return buzz();
  Podio.parte(
    lv.length,
    () => S.R === R && S.view === 'game' && R.s === 'fine',
    () => {
      if (detto) say(detto);
      vittoria();
    },
  );
};
// gli altri, accanto al podio: chi ci è salito si vede già lì
const restoGara = R => {
  const terzo = livelliP(R)[2];
  return terzo ? graduatoria(R, 16, {}, i => R.pt[i] < terzo) : '';
};
const garaFine = (R, dopo = 'Altra partita', extra = '') =>
  `<div class="finale ${Podio.classe()}">${podioTre(R)}${restoGara(R)}</div>${mid(seGara('In classifica: 3 punti al punteggio più alto, 2 al secondo, 1 al terzo', ''), 'mu')}${extra}${again(dopo)}`;
