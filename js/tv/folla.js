// I personaggi in piedi: chi è entrato, con il suo nome sul nastro, e la banda della prima pagina.
// Si muove la figura intera (una trasformazione, non costa niente alle TV vecchie); ogni tanto uno cambia posa di scatto, come nei cartoni.
const NOME = 'Caciara'; // il nome del sito, dappertutto sulla TV
const insegna = (t, c = '') =>
  `<p class="insegna ${c}" aria-label="${t}">${[...t].map((x, i) => (x === ' ' ? ' ' : `<span aria-hidden="true" style="--i:${i}">${x}</span>`)).join('')}</p>`;
const Folla = (() => {
  const VIVE = ['saluta', 'esulta', 'fianchi', 'indica'],
    arrivati = new Set(); // chi è già apparso non salta di nuovo dentro a ogni ridisegno
  // la banda della prima pagina: [personaggio, colore, cappello], sinistra, altezza dei piedi, misura, posa
  const BANDA = [
    [[13, 0], 90, 17, 0.8, 'fianchi'],
    [[20, 0], 72, 20, 0.8, 'esulta'],
    [[6, 2], 53, 19, 0.82, 'saluta'],
    [[3, 0], 36, 17, 0.76, 'esulta'],
    [[16, 7], 84, 3, 0.98, 'saluta'],
    [[9, 7], 66, 4, 1.04, 'fianchi'],
    [[0, 0], 46, 1, 1.12, 'saluta'],
    [[8, 7], 25, 0, 1, 'esulta'],
  ];
  const una = (a, posa, stile, classe = '') => `<div class="fg ${classe}" style="${stile}" data-av="${a.join()}">${Avatar.figura(a, { posa })}</div>`;
  const banda = () =>
    `<div class="primascena" aria-hidden="true"><i class="prato"></i><div class="banda">${BANDA.map(([a, x, y, s, posa], i) => una(a, posa, `left:${x}%;bottom:${y}%;--m:${s};--k:${i}`)).join('')}</div></div>`;
  const gente = (L, extra = () => '') => {
    const n = L.length;
    for (const id of [...arrivati]) if (!L.some(p => p.id === id)) arrivati.delete(id);
    return `<div class="gente q${n > 20 ? 4 : n > 12 ? 3 : n > 7 ? 2 : 1}">${L.map((p, i) => {
      const nuovo = !arrivati.has(p.id);
      arrivati.add(p.id);
      return `<div class="uno">${una(p.av, nuovo ? 'esulta' : VIVE[(i * 3) % 3], `--k:${i}`, nuovo ? 'arriva' : '')}<span class="nastro"><b>${N(p.id)}</b>${extra(p)}</span></div>`;
    }).join('')}</div>`;
  };
  // uno per volta cambia posa; solo dove ci sono figure in piedi, mai mentre si preme
  setInterval(() => {
    if (premendo || document.hidden || calm) return;
    const L = document.querySelectorAll('.banda .fg, .gente .fg');
    if (!L.length) return;
    const e = L[rnd(L.length)],
      a = e.dataset.av.split(',').map(Number);
    e.innerHTML = Avatar.figura(a, { posa: VIVE[rnd(VIVE.length)], chiusi: rnd(6) ? 0 : 'su' }, 'scatto');
  }, 900);
  return { banda, gente };
})();
