/* LA SCALETTA. Chi vuole spunta i giochi di stasera: stanno insieme al posto dei consigliati e «A caso» pesca solo tra quelli.
   Gli altri restano nei loro tipi. Finché non si sceglie niente non cambia nulla e non c’è niente in più da vedere.
   S.scal.L i giochi scelti, S.scal.st a che punto sono: niente = da fare, 'r' = fatto ma può ricapitare, 'x' = fatto, non esce più. */
let scelgo = false; // si stanno spuntando i giochi
const STATI_G = { '': 'Da fare', r: 'Può ricapitare', x: 'Non ricapita più' };
// si scelgono i giochi, non gli attrezzi (ruota, dadi, premi)
const siSceglie = k => !!G[k] || ['santa', 'libero'].includes(k);
const scelti = () => S.scal.L.filter(k => TILES.includes(k));
const statoG = k => S.scal.st[k] || '';
const casoBtn = () =>
  S.cat === 'tutti' && !S.cerca
    ? scelgo
      ? ''
      : btn('scegliG', ico('check') + (scelti().length ? 'Cambia i giochi scelti' : 'Scegli i giochi di stasera'))
    : btn('caso', ico('dices') + (scelti().some(k => G[k]) ? 'A caso tra gli scelti' : 'Gioco a caso'));
const sceltiView = () => {
  const L = scelti();
  return `<div class="tiles scelti ${L.length > 8 ? '' : `grandi n${L.length}`}">${L.map(
    k =>
      `<div class="cella" data-st="${statoG(k)}">${scheda(k, L.length > 8)}<button class="statoG" data-a="statoG" data-v="${k}" aria-label="${infoG(k).n}: ${STATI_G[statoG(k)]}. Tocca per cambiare">${statoG(k) ? ico('check') : ''}${STATI_G[statoG(k)]}</button></div>`,
  ).join('')}</div>`;
};
// da quali giochi pesca «A caso», quando c’è una scaletta: prima quelli da fare, poi quelli che possono ricapitare
const pescaScelti = n => {
  const vivi = scelti().filter(k => G[k] && statoG(k) !== 'x'),
    si = vivi.filter(k => n >= minimo(k)),
    L = si.length ? si : vivi,
    nuovi = L.filter(k => !statoG(k) && !S.casuali.includes(k) && k !== S.R?.g);
  return nuovi.length ? nuovi : L;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  scegliG: () => {
    S.cat = 'tutti';
    S.cerca = '';
    scelgo = true;
  },
  spuntaG: k => {
    if (!TILES.includes(k)) return 2;
    toggle(S.scal.L, k);
    delete S.scal.st[k];
  },
  sceltoG: () => {
    scelgo = false;
    if (scelti().length) S.cat = '';
  },
  statoG: k => {
    const s = { '': 'r', r: 'x', x: '' }[statoG(k)];
    if (s) S.scal.st[k] = s;
    else delete S.scal.st[k];
  },
});
