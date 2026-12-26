// Unisce e comprime i file di js/elenco.json in «pronti/»: la TV e il telefono caricano un file di stile e uno di codice.
// Da rifare dopo ogni modifica a css/ e js/: node tests/costruisci.js  (con «controlla» dice solo se è già tutto aggiornato).
// Mette da sé nelle pagine il numero di versione, che cambia quando cambia il contenuto.
const fs = require('fs'),
  path = require('path'),
  { createHash } = require('crypto'),
  { transformSync } = require('esbuild');
const R = path.join(__dirname, '..'),
  controlla = process.argv[2] === 'controlla',
  leggi = f => fs.readFileSync(path.join(R, f), 'utf8'),
  vecchi = [];
const scrivi = (f, testo) => {
  if (fs.existsSync(path.join(R, f)) && leggi(f) === testo) return;
  vecchi.push(f);
  if (!controlla) fs.writeFileSync(path.join(R, f), testo);
};
/* Un browser che non conosce :has() butta tutta la regola, anche per gli elementi scritti senza: ognuno dei due ha la sua */
const dividi = css =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{};]+)\{([^{}]*)\}/g, (tutta, sel, corpo) => {
    const L = sel.split(/,(?![^()]*\))/).map(x => x.trim()),
      con = L.filter(x => x.includes(':has(')),
      senza = L.filter(x => !x.includes(':has('));
    return con.length && senza.length ? `${senza.join()}{${corpo}}\n${con.join()}{${corpo}}` : tutta;
  });
const TESTATA = '/* Fatto da tests/costruisci.js: non modificare qui, i sorgenti sono in js/ e css/ */\n';
fs.mkdirSync(path.join(R, 'pronti'), { recursive: true });
for (const [nome, pagina] of [
  ['tv', 'index.html'],
  ['telefono', 't.html'],
  ['chi', 't.html'], // i personaggi di Indovina chi?: il telefono li prende solo quando servono
  ['regole', 't.html'], // e così i regolamenti
]) {
  const elenco = JSON.parse(leggi('js/elenco.json'))[nome];
  let html = leggi(pagina);
  for (const tipo of ['css', 'js']) {
    if (!elenco[tipo].length) continue;
    const f = `pronti/${nome}.${tipo}`,
      { code } = transformSync(
        (nome === 'chi' ? 'self.TESTI = {};\n' : '') +
          elenco[tipo].map(f => (tipo === 'css' ? dividi(leggi(f)) : leggi(f))).join('\n'),
        {
          loader: tipo,
          minify: true,
          // le TV hanno browser di qualche anno fa: lo stile si scrive anche per loro
          target: tipo === 'js' ? 'es2022' : ['chrome85', 'safari15'],
          charset: 'utf8',
          legalComments: 'none',
        },
      ),
      testo = TESTATA + code;
    scrivi(f, testo);
    // un’unione di rami può perdere la riga nella pagina: senza, il telefono non trova più quel file
    if (!html.includes(`${f}?v=`)) throw new Error(`${pagina} non carica più ${f}`);
    html = html.replace(new RegExp(`${f}\\?v=[^"]*`), `${f}?v=${createHash('sha256').update(testo).digest('hex').slice(0, 8)}`);
  }
  scrivi(pagina, html);
}
if (controlla && vecchi.length) {
  console.log('da ricostruire: ' + vecchi.join(', '));
  process.exit(1);
}
if (!controlla) console.log(vecchi.length ? 'fatti: ' + vecchi.join(', ') : 'già aggiornati');
