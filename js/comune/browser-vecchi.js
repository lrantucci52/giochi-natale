// Funzioni che mancano ai browser delle TV di qualche anno fa.
if (![].at)
  Array.prototype.at = String.prototype.at = function (i) {
    return this[i < 0 ? this.length + i : i];
  };
if (!''.replaceAll)
  String.prototype.replaceAll = function (a, b) {
    return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === 'function' ? b(a) : b);
  };
if (![].findLast)
  Array.prototype.findLast = function (f) {
    for (let i = this.length; i--; ) if (f(this[i], i, this)) return this[i];
  };
if (![].findLastIndex)
  Array.prototype.findLastIndex = function (f) {
    for (let i = this.length; i--; ) if (f(this[i], i, this)) return i;
    return -1;
  };
if (!Element.prototype.replaceChildren)
  Element.prototype.replaceChildren = function (...L) {
    this.textContent = '';
    this.append(...L);
  };
// prima di Chrome 84: le animazioni in corso non si possono elencare, e allora non se ne ferma nessuna
if (!Element.prototype.getAnimations) Element.prototype.getAnimations = () => [];
// e nemmeno si può aspettare che una finisca (la carta che vola via dal telefono)
if (self.Animation && !('finished' in Animation.prototype))
  Object.defineProperty(Animation.prototype, 'finished', {
    get() {
      return new Promise(fatto => {
        if (this.playState === 'finished') return fatto(this);
        for (const x of ['finish', 'cancel']) this.addEventListener(x, () => fatto(this));
      });
    },
  });
// :focus-visible, il contorno di quello che si è scelto con la tastiera o il telecomando (css/02-comune.css)
try {
  document.querySelector(':focus-visible');
} catch {
  document.documentElement.classList.add('senzafuoco');
}
/* PROPORZIONI. Prima di Chrome 88 e di Safari 15 aspect-ratio non c'è: il tavolo della roulette, il tris, la griglia della Battaglia
   navale e il foglio del disegno sarebbero alti zero. L'altezza si calcola qui, dalla larghezza (o al contrario, dove è scritta quella).
   Le regole che la usano si riconoscono da --ar, aggiunta da tests/costruisci.js. */
if (!self.CSS?.supports?.('aspect-ratio', '1')) {
  const cerca = (regole, L = []) => {
    for (const r of regole)
      if (r.style?.getPropertyValue('--ar') && !/::?(before|after)/.test(r.selectorText))
        L.push([r.selectorText, !!parseFloat(r.style.height) || /\(/.test(r.style.height)]);
      else if (r.cssRules) cerca(r.cssRules, L);
    return L;
  };
  let regole = null;
  const misura = e => {
    const [a, b = 1] = getComputedStyle(e).getPropertyValue('--ar').split('/').map(Number);
    // «auto»: qui decide lo stile. Si toglie solo quello che si era messo qui: la misura può averla scritta spazi-vecchi.js
    if (!a) {
      if (e.arMessa) e.style.removeProperty(e.arMessa);
      e.arMessa = '';
      return;
    }
    const lato = e.daAlta ? e.offsetHeight : e.offsetWidth,
      px = `${e.daAlta ? (lato * a) / b : (lato * b) / a}px`,
      dove = e.daAlta ? 'width' : 'height';
    if (lato && e.style[dove] !== px) e.style[(e.arMessa = dove)] = px;
  };
  const visti = new WeakSet(),
    occhio = new ResizeObserver(L => L.forEach(x => misura(x.target)));
  const tutte = () => {
    if (!regole) {
      regole = [...document.styleSheets].flatMap(f => cerca(f.cssRules));
      regole.tutte = regole.map(x => x[0]).join() || 'x-niente';
    }
    for (const e of document.querySelectorAll(regole.tutte)) {
      e.daAlta = regole.some(([s, alta]) => alta && e.matches(s));
      misura(e);
      if (visti.has(e)) continue;
      visti.add(e);
      occhio.observe(e);
    }
  };
  addEventListener('DOMContentLoaded', () => {
    new MutationObserver(tutte).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
    tutte();
  });
}
