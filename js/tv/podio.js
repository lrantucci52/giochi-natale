// IL PODIO CHE SI SCOPRE: prima il terzo, poi il secondo, un rullo di tamburi e il primo. I punti sono già segnati e salvati:
// qui si decide solo che cosa si vede, e se la pagina si ricarica si vede tutto. Intanto i telefoni non dicono com'è andata.
// Podio.parte(quanti posti, vale, fine): vale() dice se si è ancora lì, fine() fa partire la festa insieme al primo posto.
const Podio = {
  posto: 0, // l'ultimo scoperto: 3, 2, 1; 4 se ancora nessuno
  fino: 0, // il primo posto entra una volta sola: dopo la pagina torna quella di sempre
  vale: () => false,
  t: 0,
  parte(n, vale, fine) {
    clearTimeout(Podio.t);
    Podio.posto = 0;
    if (calm || n < 2) return fine();
    const L = n > 2 ? [3, 2, 1] : [2, 1];
    Podio.vale = vale;
    Podio.posto = 4;
    const passo = () => {
      if (!vale()) return void (Podio.posto = 0);
      const p = (Podio.posto = L.shift());
      if (p === 1) {
        Podio.fino = Date.now() + 1200;
        fine();
      } else {
        beep(p === 3 ? 392 : 494, 0.3, 'triangle', 0.3);
        if (p === 2) rullo(1.5);
        Podio.t = setTimeout(passo, p === 2 ? 1550 : 1000);
      }
      aggiorna();
    };
    Podio.t = setTimeout(passo, 700);
  },
  // un gradino con chi ci sta sopra, in piedi: k 0, 1 o 2. Sul primo, se c’è posto, anche la coppa
  gradino: (k, L, testo) =>
    L.length
      ? `<div class="p${k + 1}"><span class="facce n${Math.min(4, L.length)}">${L.slice(0, 3)
          .map((i, j) => inPiedi(i, k ? (k === 1 ? 'saluta' : 'fianchi') : 'esulta', j))
          .join(
            '',
          )}${!k && L.length < 3 ? '<img class="coppa" src="figure/coppa.svg" alt="" width="560" height="420">' : ''}</span><span class="gradino"><span><b style="--n:${largaParola(L.length > 3 ? 'persone' : NN(L))}">${L.length > 3 ? L.length + (soloCapi() ? ' squadre' : ' persone') : NN(L)}</b>${testo}</span><i aria-hidden="true">${k + 1}</i></span></div>`
      : '',
  sale: () => Podio.posto > 1 && Podio.vale(),
  classe: () => (Podio.sale() || (Podio.posto === 1 && Date.now() < Podio.fino && Podio.vale()) ? `sale da${Podio.posto}` : ''),
};
// quante lettere ha la parola più lunga: il foglio di stile ci regola la grandezza, così un nome non va mai a capo a metà
const largaParola = t =>
  Math.max(
    6,
    ...t
      .replace(/<[^>]+>|&[^;]+;/g, '')
      .split(/\s+/)
      .map(x => x.length),
  );
// una persona in piedi; se è una squadra resta il suo bollo
const inPiedi = (i, posa, k = 0) =>
  P(i)?.av ? `<span class="fg" style="--k:${k}">${Avatar.figura(P(i).av, { posa })}</span>` : av(i);
// chi ha vinto, dove il podio non serve: in piedi accanto al nome, con la coppa; di una squadra si vedono tutti
const vincitori = (L, nota = '', titolo) => {
  const sq = !P(L[0]),
    chi = sq ? (L.length > 1 ? [] : team(L[0]).map(p => p.id)) : L;
  return `<div class="vincitori">${chi.length === 1 ? inPiedi(chi[0], 'esulta') : ''}<img class="coppa" src="figure/coppa.svg" alt="" width="560" height="420"><div>${mid(titolo || (L.length > 1 ? 'Pareggio tra' : sq ? 'Vince la squadra' : 'Vince'), 'mu')}<p class="big" style="--n:${largaParola(NN(L))}">${NN(L)}</p>${nota ? mid(nota) : ''}${chi.length > 1 && chi.length < 9 ? `<div class="facce">${chi.map((i, k) => inPiedi(i, k % 2 ? 'saluta' : 'esulta', k)).join('')}</div>` : ''}</div></div>`;
};
// com'è andata, battuto come un timbro su un cartoncino: va 1 bene, 0 male
const timbrata = (t, va = 1) => `<p class="timbrata ${va ? '' : 'no'}">${t}</p>`;
