// Stato della serata, salvataggio, piccole funzioni di base. Contiene anche gli elenchi che gli altri file riempiono:
// G i giochi, ACT le azioni dei pulsanti (data-a), VIEW le schermate.
const $ = s => document.querySelector(s),
  app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rnd = n => Math.floor(Math.random() * n);
const mix = a => {
  a = [...a];
  for (let i = a.length; i > 1;) {
    const j = rnd(i--);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORI = ['#e8483f', '#d96b00', '#b8860b', '#2f9e4f', '#0f8f8c', '#0a7fd6', '#5856d6', '#a03fc4', '#d13a78', '#7a6a58'];
const COL = [
    '#0a84ff',
    '#ff453a',
    '#30b158',
    '#bf5af2',
    '#ff9f0a',
    '#14a3a0',
    '#e0558f',
    '#8a7a2f',
    '#5e5ce6',
    '#a2684a',
    '#5a8f3c',
    '#c93a5e',
    '#4a86a8',
    '#9a6fd0',
    '#7d7d86',
  ],
  TN = [
    'Renne',
    'Elfi',
    'Panettoni',
    'Pandori',
    'Befane',
    'Zampogne',
    'Torroni',
    'Slitte',
    'Lenticchie',
    'Cotechini',
    'Fiocchi',
    'Ghirlande',
    'Pinguini',
    'Struffoli',
    'Tombole',
  ];
const FREQ = { mai: ['Mai', 0, 0, 0], raro: ['Ogni tanto', 6, 9, 15], medio: ['Normale', 3, 5, 8], spesso: ['Spesso', 1, 3, 3] }; // manche minime, massime, minuti tra uno e l'altro
const fresh = () => ({
  people: [],
  teams: [],
  gone: {},
  phones: {},
  net: null,
  n: 1,
  bn: 0,
  view: 'home',
  used: {},
  turns: {},
  log: [],
  tab: {},
  dita: {},
  gara: {},
  meta: 5,
  freq: 'medio',
  cap: 3,
  left: 4,
  lastAt: 0,
  lastShot: '',
  sound: true,
  tema: 'dark',
  liv: 't',
  R: null,
  santa: null,
  santaT: false, // i regali li votano tutti
  fin: null,
  lup: null,
  beve: false,
  libero: { t: '', n: 1, sel: [] },
  sec: 60,
});
let S = fresh(),
  tick = 0,
  shotOn = null,
  msgT = 0,
  sure = '',
  spinT = 0,
  side = false,
  fermo = false; // i giochi sono stati aperti in un'altra scheda
const save = () => {
  if (fermo) return;
  try {
    localStorage.setItem('giochi-natale-tv', JSON.stringify(S));
  } catch {}
};
const load = () => {
  try {
    return JSON.parse(localStorage.getItem('giochi-natale-tv'));
  } catch {
    return null;
  }
};

const G = {},
  ACT = {},
  VIEW = {};
