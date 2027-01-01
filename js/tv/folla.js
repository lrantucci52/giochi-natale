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
    [[28, 0], 90, 17, 0.8, 'fianchi'],
    [[20, 0], 72, 20, 0.8, 'esulta'],
    [[6, 2], 53, 19, 0.82, 'saluta'],
    [[21, 6], 36, 17, 0.76, 'fianchi'],
    [[31, 2], 84, 3, 0.98, 'indica'],
    [[9, 7], 66, 4, 1.04, 'brinda'],
    [[0, 0], 46, 1, 1.12, 'saluta'],
    [[7, 7], 25, 0, 1, 'fianchi'],
  ];
  const una = (a, posa, stile, classe = '') =>
    `<div class="fg ${classe}" style="${stile}" ${posa === 'brinda' ? 'data-beve="1" ' : ''}data-av="${a.join()}">${Avatar.figura(a, { posa })}</div>`;
  const banda = () =>
    `<div class="primascena" aria-hidden="true"><i class="pavimento"></i><div class="banda">${BANDA.map(([a, x, y, s, posa], i) => una(a, posa, `left:${x}%;bottom:${y}%;--m:${s};--k:${i}`)).join('')}</div></div>`;
  const gente = (L, extra = () => '') => {
    const n = L.length;
    for (const id of [...arrivati]) if (!L.some(p => p.id === id)) arrivati.delete(id);
    return `<div class="gente q${n > 14 ? 4 : n > 10 ? 3 : n > 7 ? 2 : 1}">${n ? '<i class="pavimento"></i>' : ''}${L.map(
      (p, i) => {
        const nuovo = !arrivati.has(p.id);
        arrivati.add(p.id);
        return `<div class="uno">${una(p.av, p.beve ? 'brinda' : nuovo ? 'esulta' : VIVE[(i * 3) % 3], `--k:${i}`, nuovo ? 'arriva' : '')}<span class="nastro"><b>${N(p.id)}</b>${extra(p)}</span></div>`;
      },
    ).join('')}</div>`;
  };
  // il palco di un gioco: chi gioca, in piedi sulla pista in fondo alla pagina. Per ognuno o(id) può dire:
  // posa, guarda, bocca, sotto (sotto al nome), davanti (quello che ha davanti ai piedi), c (classe: 'ora' chi è di turno, 'via' chi è fuori), a (il tasto che è lui).
  // Chi non cambia non salta a ogni ridisegno: la figura è la stessa
  const ritti = (L, o = () => ({}), sopra = '') => {
    const n = L.length,
      due = n > 16, // su due file
      fw = Math.min(due ? 4.6 : 8.6, 76 / ((due ? Math.ceil(n / 2) : n) * 1.24 + 0.7));
    return `<div class="ritti ${due ? 'file2' : ''}" style="--fw:${fw.toFixed(2)}rem">${sopra}${L.map((id, i) => {
      const { posa = 'fermo', c = '', sotto = '', davanti = '', a, ...x } = o(id, i),
        tasto = a ? 'button' : 'div';
      return `<${tasto} class="uno ${c}"${a ? ` data-a="${a}" data-v="${id}"` : ''} data-chi="${id}">${`<div class="fg" style="--k:${i}">${Avatar.figura(P(id).av, { posa, ...x })}</div>`}${davanti}<span class="nastro"><b>${N(id)}</b>${sotto}</span></${tasto}>`;
    }).join('')}</div>`;
  };
  // da che parte guardare per vedere chi sta al posto j, stando al posto i
  const verso = (i, j) => (j < 0 ? [0, -0.8] : i === j ? [0, -1] : [i < j ? 1 : -1, -0.5]);
  // una stella da scoppio: due strati col contorno
  const stella = (() => {
    const giro = (R, r, n, da) =>
      Array.from({ length: n * 2 }, (_, i) => {
        const a = da + (i * Math.PI) / n,
          k = (i % 2 ? r : R) * (1 - 0.13 * ((i * 7) % 3));
        return `${(k * 1.35 * Math.cos(a)).toFixed(0)},${(k * Math.sin(a)).toFixed(0)}`;
      }).join(' ');
    const f = (p, c) => `<polygon points="${p}" fill="${c}" stroke="#1d1545" stroke-width="9" stroke-linejoin="round"/>`;
    return `<svg class="stella" viewBox="-560 -410 1120 820" aria-hidden="true">${f(giro(400, 235, 13, 0.1), '#ff3d2e')}${f(giro(300, 180, 13, 0.3), '#ffc51f')}</svg>`;
  })();
  // chi è uscito: la lapide, e dietro il suo fantasma
  const lapide =
    '<svg class="lapide" viewBox="0 0 120 100" aria-hidden="true"><path d="M22 92V44Q22 8 60 8T98 44V92z" fill="#bdb9cd" stroke="#1d1545" stroke-width="6" stroke-linejoin="round"/><path d="M84 88V44Q84 24 70 17Q94 20 94 46V88z" fill="#9691ad"/><text x="58" y="58" text-anchor="middle">RIP</text><path d="M40 70H76" stroke="#1d1545" stroke-width="5" stroke-linecap="round"/><path d="M8 94Q14 74 24 90Q30 78 38 92M84 92Q92 76 98 90Q106 78 112 94" fill="#3fc46a" stroke="#1d1545" stroke-width="5" stroke-linejoin="round"/></svg>';
  const fantasma = id => `<div class="fantasma">${inPiedi(id, 'fermo')}${lapide}</div>`;
  // uno per volta cambia posa; solo dove ci sono figure in piedi, mai mentre si preme
  setInterval(() => {
    if (premendo || document.hidden || calm) return;
    const L = document.querySelectorAll('.banda .fg, .gente .fg');
    if (!L.length) return;
    const e = L[rnd(L.length)],
      a = e.dataset.av.split(',').map(Number);
    e.innerHTML = Avatar.figura(
      a,
      { posa: e.dataset.beve ? 'brinda' : VIVE[rnd(VIVE.length)], chiusi: rnd(6) ? 0 : 'su' },
      'scatto',
    );
  }, 900);
  return { banda, gente, ritti, verso, stella, lapide, fantasma };
})();
// una parola che scoppia in mezzo alla TV e se ne va da sola: «Uno!», «+4». Non tocca la partita e non ferma niente
const colpo = (t, sotto = '') => {
  if (calm || document.hidden) return;
  $('#colpo')?.remove();
  const e = document.createElement('div');
  e.id = 'colpo';
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `${Folla.stella}${insegna(t)}${sotto ? `<span class="nastro"><b>${esc(sotto)}</b></span>` : ''}`;
  document.body.append(e);
  setTimeout(() => e.remove(), 1500);
};
