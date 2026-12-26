// Telefono: la Roulette russa. Chi è di turno ha in mano la stessa rivoltella della TV (js/comune/revolver.js) e preme il grilletto.
let rivoltella = null;
V.russa = s => {
  rivoltella ||= new Revolver();
  const d = { ...s.d, k: s.k },
    posto = el('div', { class: 'rulposto' }),
    nuovo = bozza.rul !== s.k;
  m.className = `c mrul ${d.f}`;
  if (nuovo) {
    bozza.rul = s.k;
    if (d.f === 'fermo') vibra([90, 60, 90]);
    if (d.f === 'tira') vibra([50, 110, 50, 400, 50, 110, 50, 340, 50, 110, 50]);
    if (d.f === 'clic') vibra(25);
    if (d.f === 'bum') {
      vibra([500, 80, 300]);
      try {
        const ac = (V.ac ||= new AudioContext());
        ac.resume();
        botto(ac, ac.destination, 0.8);
      } catch {}
    }
  }
  rivoltella.monta(posto, d, matchMedia('(prefers-reduced-motion: reduce)').matches);
  return [el('h1', {}, s.t), el('p', { class: 's' }, s.s), posto, el('div', { class: 'rultasti' }, ...pulsanti(s))];
};
