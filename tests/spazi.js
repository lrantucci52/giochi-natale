// I browser prima di Chrome 84 non mettono lo spazio (gap) nelle righe e nelle colonne flessibili: lo fa js/comune/spazi-vecchi.js con i
// margini. Qui si prova su un browser nuovo, che sa già dove va tutto: si finge vecchio, si toglie lo spazio vero e ogni cosa deve
// restare al suo posto. In tutte le schermate di tutti i giochi: SPAZI=1 TEL=6 G=… node tests/gioca.js
const FINTO = () => {
  // appena caricato si dichiara vecchio, ma finché non si confronta gli spazi risultano zero e non tocca niente
  const altezza = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight');
  Object.defineProperty(Element.prototype, 'scrollHeight', { configurable: true, get: () => 0 });
  addEventListener('DOMContentLoaded', () => Object.defineProperty(Element.prototype, 'scrollHeight', altezza), true);
  const vero = self.getComputedStyle;
  self.stileVero = vero;
  self.spaziVeri = null;
  self.getComputedStyle = (e, k) => {
    const c = vero(e, k);
    if (k || !/flex|grid/.test(c.display)) return c;
    const g = self.spaziVeri?.get(e) || ['0px', '0px'];
    return new Proxy(c, {
      get: (_, x) =>
        g[2]?.[x] ? g[2][x] : x === 'rowGap' ? g[0] : x === 'columnGap' ? g[1] : typeof c[x] === 'function' ? c[x].bind(c) : c[x],
    });
  };
};
const CONFRONTA = () => {
  if (!self.Spazi && typeof Spazi === 'undefined') return ['manca js/comune/spazi-vecchi.js'];
  if (!Spazi.mancano) return ['il browser non si è finto vecchio'];
  document.getAnimations().forEach(a => a.pause());
  const tutti = [...document.body.querySelectorAll('*')].filter(e => !e.ownerSVGElement && e.getClientRects().length),
    misura = () => tutti.map(e => e.getBoundingClientRect()),
    prima = misura(),
    M = new Map(),
    inline = new Map();
  for (const e of tutti) {
    const c = stileVero(e);
    if (
      !(/flex/.test(c.display) || (e.tagName === 'BUTTON' && /grid/.test(c.display))) ||
      (!parseFloat(c.rowGap) && !parseFloat(c.columnGap))
    )
      continue;
    M.set(e, [c.rowGap, c.columnGap, { gridTemplateColumns: c.gridTemplateColumns, gridTemplateRows: c.gridTemplateRows }]);
    inline.set(e, [e.style.rowGap, e.style.columnGap]);
  }
  for (const e of M.keys()) e.style.rowGap = e.style.columnGap = '0px';
  spaziVeri = M;
  Spazi.bottoni = true;
  Spazi.metti();
  const dopo = misura(),
    no = [],
    chi = e => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).replace(/ /g, '.')}`;
  tutti.forEach((e, i) => {
    const a = prima[i],
      b = dopo[i],
      d = Math.max(...['left', 'top', 'width', 'height'].map(k => Math.abs(a[k] - b[k])));
    // basta il primo di ogni pezzo spostato: quelli dentro lo seguono
    if (d > 1.5 && !no.some(x => x[0].contains(e))) no.push([e, `${chi(e.parentElement)} > ${chi(e)}: ${Math.round(d)}px`]);
  });
  for (const [e, [r, c]] of inline) Object.assign(e.style, { rowGap: r, columnGap: c });
  spaziVeri = null;
  Spazi.bottoni = false;
  Spazi.metti();
  const resto = misura().filter((r, i) => Math.abs(r.top - prima[i].top) > 1.5 || Math.abs(r.left - prima[i].left) > 1.5).length;
  if (resto) no.push([null, `tolti i margini ${resto} elementi non tornano a posto`]);
  document.getAnimations().forEach(a => a.playState === 'paused' && a.play());
  return [M.size, ...no.map(x => x[1])];
};
module.exports = { FINTO, CONFRONTA };
