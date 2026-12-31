// Stato della serata, salvataggio, piccole funzioni di base. Contiene anche gli elenchi che gli altri file riempiono:
// G i giochi, ACT le azioni dei pulsanti (data-a), VIEW le schermate.
const $ = s => document.querySelector(s),
  app = $('#app');
// la serata senza TV: questa pagina gira invisibile dentro un telefono (js/tv/casa.js)
const SOLO = self !== top && new URLSearchParams(location.search).has('casa');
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
/* DUE MISURE PER LE TV. Valgono per questo schermo, non per la serata.
   «Senza vetro», da sola: nel browser di una TV, o dove la pagina va a scatti (js/tv/avvio.js), si tolgono le sfocature e il 3D parte
   meno fitto. Le animazioni dei giochi restano tutte: sono metà del divertimento, e se il 3D non ce la fa la corsa passa da sola alla
   versione piatta. «Grafica leggera», solo se la si accende nelle impostazioni: niente animazioni né 3D. */
const Leggera = {
  posto: 'giochi-natale-leggera', // '1' accesa da chi gioca; 'auto' o '1' in -vetro: la pagina è andata a scatti
  TV: /smart-?tv|smart_tv|tizen|web0s|webos|netcast|hbbtv|bravia|viera|vidaa|philipstv|googletv|google tv|android ?tv|crkey|\baft\w/i,
  leggi(k = '') {
    try {
      return localStorage.getItem(Leggera.posto + k);
    } catch {
      return null;
    }
  },
  scrivi(v, k = '') {
    try {
      localStorage.setItem(Leggera.posto + k, v);
    } catch {}
  },
  mostra: (x = 'senzavetro') => document.documentElement.classList.add(x),
};
const leggera = SOLO || Leggera.leggi() === '1',
  senzaVetro = leggera || Leggera.TV.test(navigator.userAgent) || Leggera.leggi() === 'auto' || Leggera.leggi('-vetro') === '1';
// Le TV con Android dicono di essere larghe 960 punti, come un tablet piccolo: la pagina si disegna più grande e si riduce, così sta tutta
// nello schermo anche con la barra degli indirizzi. Le altre TV basse stringono i caratteri un po' di più di un computer (.tv)
if (Leggera.TV.test(navigator.userAgent)) {
  Leggera.mostra('tv');
  if (innerWidth > innerHeight && innerWidth < 1200)
    document
      .querySelector('meta[name=viewport]')
      ?.setAttribute('content', `width=${Math.round(Math.max(1280, (720 * innerWidth) / innerHeight))}`);
}
if (leggera) Leggera.mostra('leggera');
if (senzaVetro) Leggera.mostra();
const calm = leggera || matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORI = ['#e8483f', '#d96b00', '#b8860b', '#2f9e4f', '#0f8f8c', '#0a7fd6', '#5856d6', '#a03fc4', '#d13a78', '#7a6a58'];
// le squadre: colori pieni, chiari quanto basta per scriverci sopra in blu notte
const COL = [
    '#4db8ff',
    '#ff6a58',
    '#3fc46a',
    '#b48aff',
    '#ffc51f',
    '#2ecbc0',
    '#ff7fb8',
    '#a8d630',
    '#ff9636',
    '#d9a066',
    '#8fdcb0',
    '#ff9d9d',
    '#7fb4d6',
    '#d79bff',
    '#c9c3d6',
  ],
  TN = [
    'Procioni',
    'Cactus',
    'Polpi',
    'Dinosauri',
    'Yeti',
    'Funghi',
    'Robot',
    'Bradipi',
    'Ciambelle',
    'Fantasmi',
    'Pinguini',
    'Razzi',
    'Alieni',
    'Volpi',
    'Fenicotteri',
  ];
const FREQ = { mai: ['Mai', 0, 0], raro: ['Raramente', 35, 60], medio: ['Ogni tanto', 20, 35], spesso: ['Spesso', 10, 20] }; // minuti tra uno e l'altro, minimo e massimo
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
  dita: {}, // Chi è più probabile: quante volte è stato il più votato
  mai: {}, // Non ho mai: quante volte ha detto «io sì», su maiN frasi
  maiN: 0,
  frasi: [], // e per quali frasi: { t, top, n }
  gara: {},
  meta: 5,
  freq: 'raro',
  cap: 2,
  prossimo: 0, // quando può uscire il prossimo shottino
  lastShot: '',
  sound: true,
  vol: 80,
  tema: 'light',
  consiglio: 0, // 1 = letto il consiglio per chi usa un telefono o un tablet come schermo principale
  sera: 'n', // serata Soft ('s': niente che parli di sesso, in nessun gioco) o Normale ('n')
  capi: 0, // nei giochi dove si può: 1 = rispondono solo i capitani (js/tv/capitani.js)
  liv: 't', // tono delle frasi: s soft, h hard, t tutti e due
  diff: 2, // difficoltà di domande e parole: 1 facile, 2 media, 3 difficile
  con: 'scegli', // Quanto mi conosci?: si 'scegli' tra quattro risposte, si 'scrivi' o risponde chi preme il 'buzzer'
  tabu: 0, // Taboo: turni per squadra (0 = tutti parlano una volta)
  sapE: 'perde', // Jeopardy: chi sbaglia 'perde' i punti, oppure 'niente'
  sapM: 'turni', // Jeopardy: 'turni' ognuno dal suo telefono, 'preno' chi si prenota per primo, 'uno' solo chi comanda
  ovv: { a: 300, d: 'tutte' }, // La più ovvia: a quanti punti si vince, domande 'tutte' o solo quelle di uno 'studio'
  raf: { m: '', g: 0, c: 0, e: 0, via: [] }, // Otto al volo: 'soli' o 'sq' (vuoto = lo decide quanti siete), turni a testa (0 = consigliati), 1 se la categoria la sceglie chi legge, 1 se l'errore toglie un punto, categorie già giocate
  rov: { n: 21 }, // Tutto sbagliato: quante domande di fila (21, 15 o 10)
  sin: { m: 'squadre', p: 10, carte: 7, lato: 1, rec: 1, w: 'normale', dove: 'tel', vedi: 8 }, // Sintonia: a 'squadre' o tutti 'insieme', punti per vincere, coppie se si gioca insieme, 1 se le altre squadre dicono sinistra o destra, 1 se chi fa centro e resta dietro gioca ancora, bersaglio 'largo' | 'normale' | 'stretto', dove si vede: 'tel' | 'tv' (scoperto un momento, con gli altri girati), per quanti secondi: 0 finché chi guarda non lo copre
  mim: { m: 'timer', g: 0, r: 0 }, // Mimi: 'timer' o 'crono', turni per squadra (0 = tutti mimano una volta), 1 se si possono fare rumori
  par: { c: '', f: 0, n: 1, chi: '', L: [], via: [] }, // Parole a caso: tipo, difficoltà (0 = tutte), quante, chi le vede (vuoto = tutti), quelle uscite adesso e quelle già uscite
  lett: { m: 'insieme', n: 5, t: 6, o: 0 }, // Indovina la parola: tutti 'insieme' o 'ognuno' per sé, quante lettere, quanti tentativi, 1 se gli indizi trovati vanno usati
  fro: { c: 't', d: 1 }, // Chi sono io?: di 'tutto', persone vere 'r' o inventati 'f'; 1 se escono solo i famosissimi
  tris: { m: 3, tre: 0 }, // Tris: al meglio di quanti (0 senza fine), e se ognuno tiene solo tre segni
  tvl: { m: 1, chi: 'turno', aiuti: 1, dama: 5, scacchi: 10 }, // Forza 4, dama, scacchi: forza 4 al meglio di, in squadra muove uno alla volta ('turno') o il 'capo', 1 se si vedono le mosse, minuti a testa (0 senza limite)
  cav: { n: 6, b: 'perde' }, // Corsa dei cavalli: quanti, e chi beve: chi 'perde', chi ha 'ultimo', se lo 'regala' chi vince, 'no' nessuno
  sch: { n: 3, p: 4, b: 'perde' }, // Schedina: giornate, partite tra cui scegliere (4, 6, 8 o 10), chi beve: chi 'perde', se lo 'regala' chi vince, 'no' nessuno
  rn: { n: 10, b: 'zero', t: 'tutti' }, // Ruotone: quanti giri, chi beve (chi resta a 'zero', al 'bonus' chi non ci aveva puntato, 'no' nessuno), chi gioca i bonus ('tutti' o 'chi' ci ha puntato)
  // Roulette: 'punti' la classica o 'alc' l'alcolica, quanti giri, con lo zero la puntata su rosso e simili torna a 'meta', va in 'prig' o si 'perse',
  ro: { m: 'punti', n: 10, z: 'meta', b: 'senza' }, // chi beve: chi resta 'senza' fiches, tutti allo 'zero', 'no' nessuno
  sb: { n: 10, b: 'zero' }, // Sic Bo: quanti lanci, chi beve: chi resta a 'zero', chi a ogni lancio ha perso di più ('peggio'), 'no' nessuno
  // Slot: ognuno il suo giro ('uno') o uno per tutti ('tutti'), quanti giri in ognuno dei due modi (t, n), chi beve:
  slot: { m: 'uno', t: 3, n: 10, b: 'secco' }, // chi resta a 'secco', al 'tris' chi non ce l'ha, 'no' nessuno
  tav: {}, // giochi di carte: { gioco: scelte fatte prima di iniziare } (js/tv/tavolo.js)
  oca: { p: '', n: 50, o: '', d: [], a: '', s: 0 }, // L’oca ubriaca: una a testa ('uno') o a squadre ('sq'), caselle, ordine: a caso o con i dadi dal più 'alto' o dal più 'basso', d che cosa c'è da bere, a 'basta' se per vincere basta arrivarci, s 1 se ci si scambia di posto
  dadi: { n: 2, e: [] }, // i dadi: quanti, e l'ultimo lancio
  vostre: {}, // gioco: 1 = frasi e domande inventate da voi invece di quelle pronte
  passi: {}, // gioco: quante parole si possono saltare in un turno (99 = senza limite)
  tempi: {}, // gioco: secondi scelti, se non va bene il tempo consigliato (tempi in ogni gioco)
  tempoSuo: {}, // gioco: 1 = il tempo lo decidete voi, con meno e più (solo dove tempi.altro)
  svago: {}, // gioco: true = per svago, false = in gara (se manca vale SVAGO, in js/tv/punti.js)
  cat: '', // tipo di giochi aperto nella pagina «Giochi»: vuoto = Scelti o, senza scaletta, Consigliati (js/tv/elenco-giochi.js)
  scal: { L: [], st: {} }, // la scaletta: i giochi scelti e a che punto sono, 'r' fatto ma può ricapitare, 'x' non esce più (js/tv/scaletta.js)
  fatti: [], // giochi già avviati stasera
  cerca: '',
  casuali: [], // già usciti con «Gioco a caso»
  quanti: {}, // gioco: quante persone o frasi per giro, se non va bene il numero consigliato
  giro: 1, // a che punto è il giro
  casuale: false, // si sta andando avanti a giochi a caso
  premi: {},
  // La ruota (js/tv/ruota.js)
  gir: {
    m: '',
    via: [],
    p: [],
    pr: 0,
    chi: '',
    s: [
      { t: 'Sì', w: 1 },
      { t: 'No', w: 1 },
    ],
    c: [
      { t: '', w: 1 },
      { t: '', w: 1 },
      { t: '', w: 1 },
    ],
    a: 0,
    e: null,
  },
  quizT: 0, // Jeopardy: 1 = tutte le categorie insieme, una a sorpresa in ogni casella
  chiMiei: [], // Indovina chi: personaggi aggiunti da voi
  chiQ: 24, // e quanti sulla scacchiera
  guide: [], // chi comanda dal telefono: l'admin e poi i co-admin (js/tv/comando.js)
  soloPc: false,
  R: null,
  prova: null, // partita di prova con persone d'esempio (js/tv/prova.js)
  aggiungi: false, // nella prima pagina si è scelto «Aggiungi giocatori»
  visto: false, // si è già passati ai giochi: la prima pagina non torna da sola
  santa: null,
  santaT: false, // i regali li votano tutti
  fin: null,
  lup: null,
  beve: false,
  libero: { t: '', n: 1, sel: [] },
  nav: { tira: 'fino', largo: 0 }, // Battaglia navale: i tiri di un turno (fino: finché si colpisce | uno | salve), 1 se le navi non si toccano
  chiN: 'perso', // Indovina chi: chi sbaglia il nome ha 'perso' oppure 'salta' un turno
  kat: {}, // categorie scelte, gioco per gioco (js/tv/estrazioni.js)
  ok: {}, // chi dà l'ok alle risposte a voce, gioco per gioco (js/tv/prima.js)
  maiS: 1, // Non ho mai: 1 se chi l'ha fatto, e ha scelto di bere, beve anche un sorso
  proM: 0, // Chi è più probabile: 1 se uno sceglie in segreto e gli altri indovinano chi (js/giochi/probabile-uno.js)
  proV: 0, // Chi è più probabile: 1 se dopo il voto si vede chi ha votato la persona al primo posto
  sorso: {}, // gioco: 1 se dopo il voto qualcuno beve un sorso (js/tv/sorso.js)
  verT: 0, // Vero o falso: 1 se si dicono due verità e una bugia
  strT: 0, // Stress quiz: 1 se disturbano tutti
  bev: { q: 1, a: 'caso', n: {}, u: '', t: 0 }, // Rispondi o bevi: t secondi per decidere (0 = quanto vuole), sorsi di chi non risponde (1 | 2 | 'su' uno in più ogni volta, fino a 3), a chi si chiede ('caso' | 'sceglie' chi fa la domanda), quante volte ognuno non ha risposto, chi ha giocato per ultimo
  bevMie: [], // e le domande scritte da voi che avete tenuto: { t, k, l } come in js/testi/bevi.js
  bom: { g: '', v: 0, n: 8, c: 'cat', p: 'caso', q: 0 }, // La bomba: fino all'ultimo o a botti ('' lo decidono le persone), vite (0 = lo decidiamo noi), botti, categorie ('cat') lettere ('let') o tutte e due ('mix'), a chi passa ('caso' | 'giro'), 1 se il tema cambia a ogni passaggio
  bomF: 0, // La bomba: 1 se al botto c'è anche una mini penitenza
  cinP: 1, // Cinque secondi: 1 se la frase sbagliata passa a un altro
  numS: 0, // Chi va più vicino: 1 se non si può superare la risposta
  tomR: 0, // Tombola: 1 se non si vincono due premi con la stessa riga
  tomB: 0, // Tombola: 1 se c'è anche il tombolino
  intRad: 0, // L'intesa vincente: 1 se si può raddoppiare
  tabP: 'loro', // Taboo: ogni Taboo dà un punto agli altri ('scatola': anche ogni passo), oppure 'meno' (ne toglie uno a chi parla)
  sec: 60,
  bombaM: 'tel',
  miccia: 'm', // La bomba: corta, media, lunga, 's' si accorcia
  car: { f: 5, n: 7, l: 1, t: 90, g: 0 }, // Carte: frasi, carte in mano, carte libere, secondi, 1 se sceglie un giudice
  mem: { s: 'caso', f: 5, l: 8, t: 60, solo: 0, g: 0 }, // Meme: chi sceglie la foto (caso | uno), quante foto, quante battute si leggono (0 = tutte), secondi, solo foto vostre, 1 se sceglie un giudice
  dis: { r: 2, t: 75 }, // Disegna e indovina: round, secondi del primo
  tri: { n: 10, t: 15, k: [], d: 2, m: 'tutti', e: 1 }, // Trivia: quante domande, secondi, categorie (nessuna = tutte), quanto vale l’ultima (2 il doppio, 1 come le altre), rispondono 'tutti' insieme o chi preme il 'buzzer', 1 se col buzzer chi sbaglia perde i punti
  buz: { m: 'tutti', p: 5 }, // Buzzer: chi fa le domande ('tutti' premono, uno 'fisso' o a 'turno' le fa e non preme), a quanti punti si vince (0 senza limite)
  // Binario morto: capitano a 'sorte' o scelto da 'voi', turni ('auto', 'giro' tutti guidano, 0 senza limite), carte da proporre 'loro' o le 'tre' del capitano,
  // le mettono le squadre dal 'tel' o il 'caso', secondi per la carta, si parla 'insieme' o a 'turni', u quante volte è già uscita ogni carta
  bin: { c: 'sorte', t: 'auto', m: 'loro', p: 'tel', s: 60, a: 'insieme', u: {} },
  // L'impostore: sa la categoria, ha un aiuto, quanti sono (0 = deciso da noi, -1 = a sorpresa), parole nel primo giro (0 = deciso da noi), infiltrato,
  // e le altre scelte, spiegate in js/giochi/impostore.js; L l'ordine scelto l'ultima volta
  imp: { cat: true, aiuto: false, n: 0, g: 0, inf: 0, par: 'voce', ord: 'caso', voto: 'uno', fine: 'avanti', ind: true, L: [] },
  noRe: 0, // 1 se le reazioni dai telefoni sono spente (js/tv/reazioni.js)
  mis: { on: false, ogni: 12, poi: 0, cur: null, conta: {}, ultimo: '' }, // Sfida segreta (js/tv/missione.js)
  emo: 't', // Emoji: 'f' solo film, 's' solo serie, 't' tutti e due
  lin: { n: 10, t: 15 }, // Riconosci la lingua: frasi, secondi
  fak: { n: 10, t: 20, m: 1 }, // Riconosci la fake news: quante, secondi, notizie per volta (1, oppure 3 con una falsa e senza tempo)
  conC: 1, // Quanto mi conosci: quante domande può cambiare chi è di turno (dal computer si cambia sempre)
  // Nomi, cose e città: categorie scelte, quelle vostre, lettere da giocare, quando parte il tempo (primo | subito), dopo quanti che finiscono,
  // secondi che restano agli altri, secondi dall'inizio, secondi per votare (0 = senza tempo), quali lettere (it | facili | tutte), 1 se chi è l'unico ad avere scritto prende 20, già uscite
  nom: {
    c: ['Nome di persona', 'Cosa', 'Città', 'Animale', 'Personaggio famoso', 'Motivo per lasciare qualcuno'],
    mie: [],
    g: 5,
    m: 'primo',
    n: 1,
    p: 20,
    t: 90,
    v: 30,
    l: 'it',
    x: 0,
    uscite: [],
  },
  ril: false, // Lo faresti per soldi: dopo il voto si chiede la cifra a chi ha detto no
});
let S = fresh(),
  tick = 0,
  shotOn = null,
  msgT = 0,
  sure = '',
  spinT = 0,
  side = false,
  fermo = false; // i giochi sono stati aperti in un'altra scheda
const DOVE = OCCHIO ? 'giochi-natale-occhio' : SOLO ? 'giochi-natale-casa' : 'giochi-natale-tv';
let scorta = 0;
const save = () => {
  if (fermo) return;
  if (SOLO) Casa.sporca = true;
  try {
    const js = JSON.stringify(S);
    localStorage.setItem(DOVE, js);
    // ogni mezzo minuto anche una copia di scorta, per quando la prima non si legge più
    if (Date.now() - scorta > 30000) {
      scorta = Date.now();
      localStorage.setItem(DOVE + '-scorta', js);
    }
  } catch {}
};
const serataOk = d =>
  !!d && Array.isArray(d.people) && Array.isArray(d.teams) && d.people.every(p => p?.id && p.name && !isNaN(p.pts));
const salvata = k => {
  try {
    const d = JSON.parse(localStorage.getItem(`${DOVE}${k && '-' + k}`));
    return serataOk(d) ? d : null;
  } catch {
    return null;
  }
};
// una serata salvata con una versione di prima: quello che manca, anche dentro i gruppi di scelte, prende il valore di partenza
const completaSerata = d => {
  const s = fresh();
  for (const k in d) s[k] = s[k] && d[k] && [s[k], d[k]].every(x => x.constructor === Object) ? { ...s[k], ...d[k] } : d[k];
  return s;
};
const load = () => salvata('') || salvata('scorta');
const metteDaParte = () => {
  try {
    localStorage.setItem(DOVE + '-prima', JSON.stringify(S));
  } catch {}
};

const G = {},
  ACT = {},
  VIEW = {};
