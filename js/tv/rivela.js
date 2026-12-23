// Il momento in cui si scopre com'è andata: un attimo di suspense, la classifica dei voti svelata dal basso, i nomi che arrivano uno a uno.
// svela: rullo di tamburi, la schermata G[gioco].svela(R), poi l'azione «poi».
const svela = (R, poi, sec = 1.5) => {
  R.s = 'svela';
  R.poi = poi;
  clock(sec);
  rullo(sec);
};
const suspense = t => `${mid(t, 'mu')}<div class="attesa3" aria-hidden="true"><i></i><i></i><i></i></div>`;
// nomi che compaiono uno dopo l'altro (solo la prima volta che la schermata appare)
const arrivano = (L, t = () => '') => L.map((i, k) => `<span class="pop" style="--k:${k}">${tag(i, t(i))}</span>`).join('');

/* classifica dei voti: R.ct i voti di ognuno, R.fila le posizioni dalla prima all'ultima, R.k quante se ne vedono già (dal fondo) */
const PODIO = 6; // righe al massimo: gli altri vanno insieme nell'ultima
const podioInizia = R => {
  const L = Object.keys(R.ct).sort((a, b) => R.ct[b] - R.ct[a]),
    gruppi = [];
  for (const i of L) {
    const g = gruppi.at(-1);
    if (g && R.ct[g[0]] === R.ct[i]) g.push(i);
    else gruppi.push([i]);
  }
  // chi è alla pari sta sulla stessa riga; se le righe sono troppe le ultime si uniscono
  while (gruppi.length > PODIO) gruppi.splice(-2, 2, gruppi.slice(-2).flat());
  R.fila = gruppi;
  R.k = 0;
  R.s = 'podio';
  podioPasso(R);
};
const podioPasso = R => {
  const mancano = R.fila.length - R.k,
    ultimo = mancano === 1;
  clock(ultimo ? 2 : 0.95);
  if (ultimo) rullo(2);
  else beep(330 + R.k * 70, 0.12, 'triangle', 0.25);
};
// vero finché c'è ancora qualcosa da svelare
const podioAvanti = R => {
  R.k++;
  if (R.k >= R.fila.length) return false;
  podioPasso(R);
  return true;
};
const podioView = (R, righe = PODIO) => {
  const n = R.fila.length,
    max = R.ct[R.fila[0][0]];
  return `<div class="scala">${R.fila
    .slice(0, righe)
    .map((g, i) => {
      const si = n - i <= R.k || R.s !== 'podio',
        v = R.ct[g[0]],
        nuova = R.s === 'podio' && n - i === R.k;
      return `<div class="${si ? 'si' : ''} ${nuova ? 'nuova' : ''} ${i ? '' : 'primo'}"><b class="posto">${i + 1}</b>${
        si
          ? `<span class="facce">${g.slice(0, 5).map(av).join('')}</span><span class="g">${g.length > 3 ? `${g.slice(0, 2).map(N).join(', ')} e altri ${g.length - 2}` : NN(g)}<i style="width:${Math.round((v / max) * 100)}%"></i></span><b class="v">${g.some(x => R.ct[x] !== v) ? `1–${v}` : v} ${v === 1 ? 'voto' : 'voti'}</b>`
          : '<span class="g ignoto">?</span>'
      }</div>`;
    })
    .join('')}</div>`;
};
