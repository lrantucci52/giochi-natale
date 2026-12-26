// Funzioni che mancano ai browser delle TV di qualche anno fa.
if (![].at)
  Array.prototype.at = String.prototype.at = function (i) {
    return this[i < 0 ? this.length + i : i];
  };
if (![].findLast)
  Array.prototype.findLast = function (f) {
    for (let i = this.length; i--;) if (f(this[i], i, this)) return this[i];
  };
if (![].findLastIndex)
  Array.prototype.findLastIndex = function (f) {
    for (let i = this.length; i--;) if (f(this[i], i, this)) return i;
    return -1;
  };
if (!Element.prototype.replaceChildren)
  Element.prototype.replaceChildren = function (...L) {
    this.textContent = '';
    this.append(...L);
  };
