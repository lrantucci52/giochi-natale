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
  pagine = { 'index.html': [...elenco.tv.css, ...elenco.tv.js], 't.html': [...elenco.telefono.css, ...elenco.telefono.js] };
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
      ...['index.html', 't.html', 'visite/tv.html', 'visite/telefono.html'].map(x => path.join(R, x)),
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
// i testi
const testi = pagine['index.html']
    .filter(x => x.startsWith('js/testi/'))
    .map(leggi)
    .join('\n'),
  { TESTI, ESEMPI, RUOLI, CONSIGLIATI } = new Function(
    'const REGOLE = {};' + testi + ';return {TESTI,ESEMPI,RUOLI,CONSIGLIATI}',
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
