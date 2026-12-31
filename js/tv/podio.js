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
  // un gradino con chi ci sta sopra: k 0, 1 o 2. Sul primo, se c’è posto, anche la coppa
  gradino: (k, L, testo) =>
    L.length
      ? `<div class="p${k + 1}"><span class="facce n${Math.min(4, L.length)}">${L.slice(0, 3).map(av).join('')}${!k && L.length < 3 ? '<img class="coppa" src="figure/coppa.webp" alt="" width="480" height="475">' : ''}</span><span class="gradino"><span><b>${L.length > 3 ? L.length + (soloCapi() ? ' squadre' : ' persone') : NN(L)}</b>${testo}</span></span></div>`
      : '',
  sale: () => Podio.posto > 1 && Podio.vale(),
  classe: () => (Podio.sale() || (Podio.posto === 1 && Date.now() < Podio.fino && Podio.vale()) ? `sale da${Podio.posto}` : ''),
};
