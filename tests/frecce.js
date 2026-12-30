// FRECCE=1 in gioca.js: dalla TV, con le sole frecce del telecomando, si arriva a ogni tasto e quello scelto è nello schermo e non è coperto.
module.exports = () => {
  const prima = Frecce.su;
  Frecce.su = true;
  const box = Frecce.box(),
    L = Frecce.tutti(box),
    no = [],
    scritta = e =>
      `${e.dataset.a || e.id || e.tagName}.${e.dataset.v || ''} «${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24)}»`;
  Frecce.su = prima;
  if (!L.length || document.querySelector('.rnsipario,.sipario')) return no;
  // tutti i tasti raggiunti partendo da quello principale
  const visti = new Set([Frecce.primo(box)]),
    coda = [...visti];
  while (coda.length) {
    const a = coda.shift();
    for (const p of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const e = Frecce.verso(a, p, L);
      if (e && !visti.has(e)) {
        visti.add(e);
        coda.push(e);
      }
    }
  }
  const persi = L.filter(e => !visti.has(e));
  if (persi.length) no.push(`non si raggiunge: ${persi.slice(0, 6).map(scritta).join(', ')} (${persi.length} su ${L.length})`);
  // e indietro: da ogni tasto si torna a quello principale
  const verso = new Map(L.map(e => [e, [[1, 0], [-1, 0], [0, 1], [0, -1]].map(p => Frecce.verso(e, p, L)).filter(Boolean)])), // prettier-ignore
    torna = new Set([Frecce.primo(box)]);
  for (let n = -1; n !== torna.size; ) {
    n = torna.size;
    for (const [e, V] of verso) if (V.some(x => torna.has(x))) torna.add(e);
  }
  const fermi = L.filter(e => !torna.has(e));
  if (fermi.length) no.push(`non si torna da: ${fermi.slice(0, 6).map(scritta).join(', ')} (${fermi.length} su ${L.length})`);
  for (const e of L) {
    const q = e.getBoundingClientRect();
    if (q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) continue; // ci si arriva scorrendo
    const x = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2);
    if (x && !e.contains(x) && !x.contains(e) && !x.closest('#nav,#msg,#top,#scorri,label'))
      no.push(`coperto: ${scritta(e)} da ${x.className || x.tagName}`);
    if (Math.min(q.width, q.height) < innerHeight / 34 && !e.closest('label'))
      no.push(`piccolo: ${scritta(e)} ${Math.round(q.width)}×${Math.round(q.height)}`);
  }
  return no;
};
