// La classifica di una partita dove, a pari punti, sta davanti chi ha usato meno tempo (Otto al volo, Tutto sbagliato).
// R.pt i punti e R.tm i decimi di secondo di ogni persona o squadra; R.aSq se si gioca a squadre.
const puntiT = (R, n) => (G[R.g].conta || punti)(n); // «7 punti», o come li conta quel gioco
const oreT = d =>
  d >= 600 ? `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')}` : `${Math.floor(d / 10)},${d % 10} s`;
const primaT = (R, a, b) => R.pt[b] - R.pt[a] || (R.tm[a] || 0) - (R.tm[b] || 0);
const ordineT = R =>
  Object.keys(R.pt)
    .filter(i => P(i) || T(i))
    .sort((a, b) => primaT(R, a, b));
const postoT = (R, i) => 1 + ordineT(R).filter(j => primaT(R, i, j) > 0).length;
// il tempo si scrive solo dove serve a capire l’ordine: tra chi ha gli stessi punti
const pariT = (R, i) => R.pt[i] > 0 && ordineT(R).some(j => j !== i && R.pt[j] === R.pt[i]);
const classT = (R, quanti = 16) => {
  const L = ordineT(R).slice(0, quanti);
  return `<div class="gradu ${L.length > 4 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map(
    (i, k) =>
      `<div class="${postoT(R, i) === 1 && R.pt[i] > 0 ? 'primo' : ''}" style="--k:${k}"><b class="posto">${postoT(R, i)}</b>${T(i) ? '' : av(i)}<span class="g">${N(i)}</span>${pariT(R, i) ? `<small>${oreT(R.tm[i] || 0)}</small>` : ''}<b>${R.pt[i]}</b></div>`,
  ).join('')}</div>`;
};
// i premi, una volta sola: da soli 3, 2 e 1 ai primi tre posti; a squadre 3 a ognuno della squadra che vince
const classTFine = R => {
  if (R.s === 9) return;
  basta(R);
  const L = ordineT(R).filter(i => R.pt[i] > 0);
  R.w = L.filter(i => postoT(R, i) === 1);
  if (R.aSq) give(R.w, 3);
  else award(L.filter(i => postoT(R, i) < 4).map(i => [i, 4 - postoT(R, i)]));
  R.s = 9;
  R.w.length ? vittoria() : buzz();
};
const classTView = (R, nota = '') =>
  `${
    R.w.length
      ? `<div class="vinceT">${R.aSq || R.w.length > 3 ? '' : `<span class="facce">${R.w.map(av).join('')}</span>`}${mid(R.w.length > 1 ? 'Pareggio tra' : R.aSq ? 'Vince la squadra' : 'Vince', 'mu')}${big(NN(R.w))}${mid(`${puntiT(R, R.pt[R.w[0]])}${R.w.length < 2 && pariT(R, R.w[0]) ? ', e meno tempo degli altri' : ''}`, 'mu')}</div>`
      : big('Non ha vinto nessuno', 'l')
  }${nota}${ordineT(R).length > 1 ? classT(R) : ''}${again('Altra partita')}`;
// chi legge le domande: uno degli altri, meglio se con il telefono acceso
const chiLegge = (R, no) => {
  const L = here().filter(p => !no.includes(p.id)),
    con = L.filter(p => tel(p.id) && !Tel.perso(p));
  return fair(R.g, con.length ? con : L);
};
// chi legge segna dal computer: non ha il telefono, oppure hanno toccato «Fai da qui»
const segnaQui = (R, f) => R.qui === R.quiK || !attivo(P(f?.su[0]));
// dove sono le domande: sul telefono di chi legge, o su quello che gli hanno prestato
const leggeView = (R, f) =>
  f
    ? avviso(
        f.presta
          ? `Domande e risposte arrivano sul telefono di <b>${N(f.presta)}</b>: passalo a ${N(R.ps[0])}`
          : `Domande e risposte sono solo sul telefono di <b>${N(R.ps[0])}</b>`,
        'smartphone',
      )
    : '';
const classTMio = (R, id) => {
  if (R.s !== 9) return null;
  const io = T(id) ? id : R.aSq ? P(id)?.team : id;
  if (R.w.includes(io) || !(io in R.pt)) return finita(R.w, io);
  return [`${postoT(R, io)}° con ${puntiT(R, R.pt[io])}`, R.w.length ? `Vince ${names(R.w)}.` : ''];
};
