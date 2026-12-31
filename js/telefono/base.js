// Telefono: stato e piccole funzioni.
const $ = s => document.querySelector(s),
  m = $('#m');
const el = (t, a = {}, ...k) => {
  const e = document.createElement(t);
  for (const [n, v] of Object.entries(a))
    if (n === 'on') for (const x in v) e.addEventListener(x, v[x]);
    else if (v !== false && v != null) e.setAttribute(n, v);
  e.append(...k.filter(x => x != null && x !== false).map(x => (typeof x === 'string' ? senzaTv(conD(x)) : x)));
  return e;
};
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const COLORI = ['#e8483f', '#d96b00', '#b8860b', '#2f9e4f', '#0f8f8c', '#0a7fd6', '#5856d6', '#a03fc4', '#d13a78', '#7a6a58'];
const faccia = a => {
  const e = el('span', { class: 'av foto' });
  e.innerHTML = Avatar.svg(a);
  return e;
}; // solo numeri controllati, mai testo di altri
const av = (n, i, a) =>
  Avatar.ok(a)
    ? faccia(a)
    : el('span', { class: 'av', style: `--h:${COLORI[(+String(i).slice(1) || 0) % 10]}` }, [...n][0]?.toUpperCase() || '?');
// il personaggio in piedi, intero: o come in Personaggi.intero. Chi non ne ha uno valido resta senza
const inPiedi = (a, o = {}, classe = '') => {
  if (!Avatar.ok(a)) return null;
  const e = el('div', { class: `fg ${classe}`, 'aria-hidden': 'true' });
  e.innerHTML = Avatar.figura(a, o);
  return e;
};
let codice = decodeURIComponent(location.hash.slice(1))
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, ''),
  D,
  rete,
  chiave,
  host = null,
  seq = 0,
  mio = Date.now(),
  schermo = null,
  attesa = null,
  salto = null, // Che meme!: ha chiesto un'altra foto, o ci ha ripensato, e la TV non l'ha ancora saputo { k, v, da }
  prenota = null, // nome scritto prima di aver trovato la TV: parte appena risponde
  visto = 0,
  tornato = 0, // quando si è riaperta la pagina, dopo lo schermo spento o un'altra app
  motivo = '', // perché la TV non si sentiva: glielo si dice appena torna
  scarto = -1e9, // ora della TV meno ora del telefono
  su = 0,
  davanti = '', // la schermata che si ha davanti: k di quella disegnata, che può essere indietro rispetto a schermo
  premuto = false, // sta guardando un segreto
  dito = false, // sta toccando lo schermo
  rimandato = 0, // c'è da ridisegnare: 1 stessa pagina aggiornata, 2 pagina nuova
  aperto = null,
  modifica = false,
  bozza = {},
  mioAv = null,
  voce = 0,
  nuovo = false;
// più persone sullo stesso telefono (js/telefono/profili.js): questa pagina è nel riquadro di una di loro
const dentro = self !== top && new URLSearchParams(location.search).has('p');
let prof = dentro ? new URLSearchParams(location.search).get('p') : '';
// la serata senza TV (js/telefono/casa.js)
const SOLO = new URLSearchParams(location.search).has('solo');
let io = null;
try {
  io = JSON.parse(localStorage.getItem('giochi-natale-io'));
} catch {} // nome e avatar dell'ultima volta
if (prof) io = null; // quelli sono del proprietario del telefono
const K = () => 'giochi-natale-tel-' + codice + (prof && '-' + prof);
