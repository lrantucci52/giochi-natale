// «Dai un’occhiata»: la TV e un telefono, uno accanto all’altro, tutti e due veri (js/comune/occhio.js). Qui si mettono in misura e basta.
self.Filo = {}; // da una pagina all’altra: { canale: chi lo ascolta }
const TV_L = 1366,
  TV_H = 768,
  TEL_L = 390,
  TEL_H = 780,
  tele = document.querySelector('#tele'),
  cell = document.querySelector('#cell');
const leggi = (dove, k) => {
  try {
    return dove.getItem(k);
  } catch {
    return null;
  }
};
const oggetto = t => {
  try {
    return JSON.parse(t) || {};
  } catch {
    return {};
  }
};
// la prova di prima vale finché si ricarica la pagina; chi torna qui dal sito comincia da capo. Dalla serata vera si copiano solo
// il nome, la faccia e le preferenze dello schermo
const giro = performance.getEntriesByType?.('navigation')[0]?.type;
let codice = giro === 'reload' && leggi(self.sessionStorage, 'giochi-natale-occhiata');
if (!codice) {
  codice = Array.from({ length: 8 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith('giochi-natale')) sessionStorage.removeItem(k);
    sessionStorage.setItem('giochi-natale-occhiata', codice);
    for (const k of ['giochi-natale-tema', 'giochi-natale-leggera', 'giochi-natale-leggera-vetro']) {
      const v = leggi(self.localStorage, k);
      if (v != null) sessionStorage.setItem(k, v);
    }
  } catch {}
}
const io = oggetto(leggi(self.localStorage, 'giochi-natale-io')),
  sera = oggetto(leggi(self.localStorage, 'giochi-natale-tv'));
self.Inizio = { codice, n: typeof io.n === 'string' ? io.n.slice(0, 16) : '', av: io.av, tema: sera.tema, sera: sera.sera };

const riquadro = (casa, src, titolo) => {
  const f = document.createElement('iframe');
  f.title = titolo;
  f.src = src;
  casa.querySelector('.vetro').append(f);
  return f;
};
const prova = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('prova'),
  q = '?occhio' + (prova ? '&prova=' + prova : ''),
  fTv = riquadro(tele, 'index.html' + q, 'La TV'),
  fTel = riquadro(cell, `t.html${q}#${codice}`, 'Il tuo telefono');

// quanto è grande ognuno. In piedi (un telefono): la TV in alto, larga quanto lo schermo, e sotto il telefono a grandezza vera
const misura = () => {
  const W = innerWidth,
    H = innerHeight - document.querySelector('#alto').offsetHeight,
    inPiedi = W < H * 1.05 && W < 900,
    metti = (casa, f, l, h, k) => {
      f.style.width = `${l}px`;
      f.style.height = `${h}px`;
      f.style.transform = `scale(${k})`;
      Object.assign(casa.querySelector('.vetro').style, { width: `${l * k}px`, height: `${h * k}px` });
    };
  document.body.classList.toggle('inpiedi', inPiedi);
  if (inPiedi) {
    const k = Math.min(W / TV_L, (H * 0.42) / TV_H);
    metti(tele, fTv, TV_L, TV_H, k);
    metti(cell, fTel, W, Math.max(240, Math.floor(H - TV_H * k - 6)), 1);
    return;
  }
  // il bordo, lo spazio attorno e il cartellino col nome
  const bordo = 2 * Math.max(9, W * 0.008),
    sotto = Math.max(34, H * 0.06),
    aria = Math.max(12, W * 0.012),
    alto = H - bordo - sotto - aria,
    kT = Math.min(alto / TEL_H, (W * 0.34) / TEL_L),
    kV = Math.min(alto / TV_H, (W - TEL_L * kT - 2 * bordo - 3 * aria) / TV_L);
  document.body.style.setProperty('--bordo', `${bordo / 2}px`);
  metti(tele, fTv, TV_L, TV_H, kV);
  metti(cell, fTel, TEL_L, TEL_H, kT);
};
misura();
addEventListener('resize', misura);

// il cartellino del telefono dice quando c’è qualcosa da fare lì
const cartello = cell.querySelector('.nome');
setInterval(() => {
  let tocca = false;
  try {
    tocca = !!fTel.contentWindow.profilo?.().tocca;
  } catch {}
  if (cell.classList.contains('tocca') === tocca) return;
  cell.classList.toggle('tocca', tocca);
  cartello.textContent = tocca ? 'Tocca a te' : 'Il tuo telefono';
}, 400);

// quello che i giocatori finti dicono a voce (js/tv/finti-voci.js): un fumetto sotto la TV, che resta finché non parla un altro
const fumetto = document.querySelector('#fumetto');
let zitto;
self.Fumetto = (chi, t) => {
  clearTimeout(zitto);
  fumetto.textContent = '';
  const b = document.createElement('b');
  b.textContent = chi;
  fumetto.append(b, ` ${t}`);
  fumetto.classList.remove('su');
  void fumetto.offsetWidth; // l'animazione riparte
  fumetto.classList.add('su');
  tele.classList.add('parla');
  zitto = setTimeout(() => {
    fumetto.classList.remove('su');
    tele.classList.remove('parla');
  }, 7000);
};

// IL TELECOMANDO CON LE FRECCE (js/tv/telecomando.js): dove sulla TV non c’è più niente verso il telefono si passa di là, e viceversa
const PASSI = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] };
const versoTel = ([dx, dy]) => (document.body.classList.contains('inpiedi') ? dy > 0 : dx > 0);
const tastiTel = () =>
  [...fTel.contentDocument.querySelectorAll('button,a[href],input,select,summary,[data-a]')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !e.disabled && !e.closest('[hidden]');
  });
const primoTel = L => L.find(x => x.matches('.pri')) || L.find(x => !x.closest('header')) || L[0];
const mettiTel = e => {
  if (e.tabIndex < 0) e.setAttribute('tabindex', '-1');
  e.focus({ preventScroll: true });
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
self.Passa = passo => {
  const L = versoTel(passo) ? tastiTel() : [],
    e = primoTel(L);
  if (!e) return;
  fTel.contentWindow.focus();
  mettiTel(e);
};
fTel.addEventListener('load', () =>
  fTel.contentWindow.addEventListener('keydown', e => {
    const t = e.target,
      passo = PASSI[e.keyCode];
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.keyCode === 13 && t.dataset?.a && !/^(BUTTON|A|INPUT|SELECT)$/.test(t.tagName)) t.click();
    // dentro una scritta le frecce di lato spostano il cursore
    if (!passo || (passo[0] && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.value)) return;
    const L = tastiTel(),
      ora = L.includes(t) && t,
      dopo = ora ? self.Verso?.(ora, passo, L) : primoTel(L);
    e.preventDefault();
    if (dopo) mettiTel(dopo);
    else if (versoTel([-passo[0], -passo[1]])) self.AllaTv?.();
    else fTel.contentDocument.scrollingElement.scrollBy(0, passo[1] * 120);
  }),
);
