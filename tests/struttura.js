// Controllo veloce, senza browser: elenchi dei file, file pronti aggiornati, errori di scrittura, testi in ordine.
const fs = require('fs'),
  path = require('path'),
  { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'),
  O = path.join(__dirname, 'out'),
  no = [];
fs.mkdirSync(O, { recursive: true });
const bin = n =>
  require.resolve
    .paths('x')
    .map(d => path.join(d, n, 'bin', n + '.js'))
    .find(f => fs.existsSync(f)); // eslint e html-validate
const leggi = f => fs.readFileSync(path.join(R, f), 'utf8'),
  usati = new Set();
const elenco = JSON.parse(leggi('js/elenco.json')),
  pagine = {
    'index.html': [...elenco.tv.css, ...elenco.tv.js, ...elenco.finti.js], // i giocatori finti si caricano dentro questa pagina
    't.html': [...elenco.telefono.css, ...elenco.telefono.js],
    'occhiata.html': [...elenco.occhiata.css, ...elenco.occhiata.js],
  };
for (const p in pagine)
  for (const f of pagine[p]) {
    if (!fs.existsSync(path.join(R, f))) no.push(`${p}: manca ${f}`);
    usati.add(f);
  }
const giro = d =>
  fs
    .readdirSync(path.join(R, d), { withFileTypes: true })
    .flatMap(x => (x.isDirectory() ? giro(d + '/' + x.name) : d + '/' + x.name));
for (const f of [...giro('js'), ...giro('css')]) if (!usati.has(f) && f !== 'js/elenco.json') no.push('file mai caricato: ' + f);
// un selettore che il browser di una TV del 2021 non conosce qui non è uno stile perso: è un errore, e i telefoni restano senza risposte
for (const f of giro('js'))
  leggi(f)
    .split('\n')
    .forEach((x, i) => {
      if (
        /(querySelector(All)?|matches|closest|\$\$?)\((['"`]).*(:has\(|:is\(|:where\(|:not\([^()]*,)/.test(x) &&
        !/^\s*\/\//.test(x)
      )
        no.push(`${f}:${i + 1}: selettore troppo nuovo per le TV (:has, :is, :where, :not con la virgola)`);
      // la riserva di js/comune/browser-vecchi.js vale solo per quelle scritte in css/
      if (/style="[^"]*aspect-ratio/.test(x)) no.push(`${f}:${i + 1}: aspect-ratio va scritto in css/, con una variabile`);
    });
try {
  execFileSync('node', [path.join(__dirname, 'costruisci.js'), 'controlla'], { stdio: 'pipe' });
} catch (e) {
  no.push(`${e.stdout}${e.stderr}`.trim() + ' (node tests/costruisci.js)');
}
// tutti i file di una pagina insieme, come li vede il browser
for (const p in pagine) {
  const f = path.join(O, p.replace('.html', '.tutto.js'));
  fs.writeFileSync(
    f,
    pagine[p]
      .filter(x => x.startsWith('js/'))
      .map(leggi)
      .join('\n'),
  );
  try {
    execFileSync(
      'node',
      [bin('eslint'), '--no-eslintrc', '--no-ignore', '--max-warnings', '0', '-c', path.join(__dirname, '.eslintrc.json'), f],
      { stdio: 'pipe' },
    );
  } catch (e) {
    no.push(`${p}: ${e.stdout}${e.stderr}`);
  }
}
try {
  execFileSync(
    'node',
    [
      bin('html-validate'),
      '-c',
      path.join(__dirname, '.htmlvalidate.json'),
      ...['index.html', 't.html', 'occhiata.html', 'visite/tv.html', 'visite/telefono.html'].map(x => path.join(R, x)),
    ],
    { stdio: 'pipe' },
  );
} catch (e) {
  no.push(`${e.stdout}${e.stderr}`);
}
// lo stesso nome dato a due cose diverse nello stile: una rovina l'altra. Il telefono (21) può ritoccare quello comune
for (const p in pagine) {
  const visti = {};
  for (const f of pagine[p].filter(x => x.startsWith('css/') && !x.includes('/21-')))
    for (const [, n] of leggi(f).matchAll(/^(\.[\w-]+|@keyframes [\w-]+) \{/gm)) {
      if (visti[n]) no.push(`${p}: ${n} è definito due volte, in ${visti[n]} e in ${f}`);
      visti[n] = f;
    }
}
// un nome stilato da solo in un file di una parte del sito vale ovunque: se un altro file lo usa per un'altra cosa eredita anche quello.
// Qui sotto quelli condivisi di proposito; gli altri vanno chiamati in modo diverso
const CONDIVISI = new Set(
  (
    'av btn due qr ocanomi chi davanti dietro tavlato cartina faccina facce fonte fuori lista pila podio prima rovescia tarocco scorri sotto sottoz ' +
    'team teams volume carta ruoli f n s opt fascia gradu quadro ' +
    'disegno panno ' + // la copertina di un gioco, il tavolo delle carte
    'disco sbdadi quad foglio faccia'
  ) // gli stessi pezzi, ripresi dai telefoni nella serata senza TV (35-senza-tv.css)
    .split(' '),
);
for (const p in pagine) {
  const soli = {},
    usi = {};
  for (const f of pagine[p].filter(x => /^css\/(?!0[1-467]|11|15|27)/.test(x)))
    for (const [, sel] of leggi(f)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .matchAll(/([^{}]+)\{/g))
      for (const x of sel.split(',').map(x => x.trim())) {
        if (/^\.[\w-]+$/.test(x)) soli[x.slice(1)] ??= f;
        for (const [, c] of x.matchAll(/\.([a-zA-Z][\w-]*)/g)) (usi[c] ||= new Set()).add(f);
      }
  for (const c in soli)
    if (!CONDIVISI.has(c))
      for (const f of usi[c]) if (f !== soli[c]) no.push(`${p}: .${c} è di ${soli[c]}, ma lo usa anche ${f}`);
}
// i testi
const testi = pagine['index.html']
    .filter(x => x.startsWith('js/testi/'))
    .map(leggi)
    .join('\n'),
  { TESTI, ESEMPI, RUOLI, CONSIGLIATI, GUIDA } = new Function(
    'const REGOLE = {};' + testi + ';return {TESTI,ESEMPI,RUOLI,CONSIGLIATI,GUIDA}',
  )();
for (const k in TESTI) {
  const s = TESTI[k].map(x => JSON.stringify({ ...x, l: 0, es: 0 }).toLowerCase());
  if (new Set(s).size !== s.length) no.push('doppioni in ' + k);
  TESTI[k].forEach((x, i) => {
    if (Object.values(x).some(v => v === '' || v == null)) no.push(`${k} ${i}: testo vuoto`);
    if (x.es && (!Array.isArray(x.es) || x.es.length < 1 || x.es.length > 2))
      no.push(`${k} ${i}: gli esempi devono essere 1 o 2`);
    if (/[<>]|undefined/.test(JSON.stringify(x))) no.push(`${k} ${i}: caratteri strani`);
  });
}
// ogni domanda con un numero dice che cosa si conta: metri, anni, milioni di euro
for (const x of TESTI.numero) if (!x.u) no.push(`numero: manca l'unità in «${x.t}»`);
// ogni gioco ha la sua figura (tests/disegni.js)
const tipi = leggi('js/tv/elenco-giochi.js').split('const FRASI_G')[0];
for (const [, k] of tipi.matchAll(/'([a-z]+)'/g))
  if (!fs.existsSync(path.join(R, `figure/${k}.svg`))) no.push('manca la figura di ' + k);
// e la sua guida con le immagini (tests/guida.js)
for (const k of [
  'come',
  ...[...tipi.matchAll(/'([a-z]+)'/g)]
    .map(x => x[1])
    .filter(k => k === 'scopone' || fs.existsSync(path.join(R, `js/giochi/${k}.js`))),
]) {
  if (!GUIDA[k]) no.push('manca la guida di ' + k);
  (GUIDA[k] || []).forEach((x, i) => {
    const t = x.t || x,
      f = x.foto || k + (i + 1);
    for (const y of t.startsWith('TV: ') ? [f] : [f, f + 't'])
      if (!fs.existsSync(path.join(R, `guida/${y}.webp`))) no.push('manca l’immagine guida/' + y);
  });
}
// due pulsanti con lo stesso nome: vincerebbe l'ultimo, e l'altro smetterebbe di funzionare
const azioni = {};
for (const f of pagine['index.html'].filter(x => /^js\/(tv|giochi)\//.test(x)))
  for (const [, dentro] of leggi(f).matchAll(/Object\.assign\(ACT, \{\n([\s\S]*?)\n\}\);/g))
    for (const [, k] of dentro.matchAll(/^  (?:async )?([a-zA-Z]\w*)(?:: |\()/gm)) {
      if (azioni[k]) no.push(`il pulsante «${k}» è in ${azioni[k]} e in ${f}`);
      azioni[k] = f;
    }
for (let n = 5; n <= 30; n++) {
  const c = CONSIGLIATI[n];
  if (!c || c.lupi > Math.floor(n / 3)) no.push('ruoli consigliati per ' + n);
}
console.log(
  Object.entries(TESTI)
    .map(([k, v]) => k + ' ' + v.length)
    .join(', '),
  '| ruoli',
  Object.keys(RUOLI).length,
  '| esempi',
  Object.keys(ESEMPI).length,
);
console.log(no.length ? '!! ' + no.join('\n!! ') : 'struttura: nessun problema');
process.exit(no.length ? 1 : 0);
