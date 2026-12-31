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
/* Quello che i browser delle TV e dei telefoni di qualche anno fa non sanno leggere ha accanto una riserva: i colori mescolati
   diventano il primo dei due, l'altezza «viva» della finestra quella normale. Le proporzioni (aspect-ratio) si ripetono in --ar,
   che js/comune/browser-vecchi.js legge dove servono */
const RISERVE = [
  [
    'color:color-mix(in srgb,red,red)',
    /color-mix\(in srgb, *((?:var\([^()]*\)|#\w+|[a-z]+))[^,]*,(?:[^()]|\([^()]*\))*\)/g,
    '$1',
  ],
  ['height:1dvh', /(\d)[ds]vh/g, '$1vh'],
];
// inset, padding-inline, margin-inline, padding-block… (Chrome 87) si scrivono lato per lato: il sito è solo da sinistra a destra
const LATI = { inline: ['left', 'right'], block: ['top', 'bottom'] };
const valori = x => x.trim().match(/(?:[^\s()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g);
const lati = corpo =>
  corpo
    .replace(/(padding|margin)-(inline|block):([^;]*)/g, (_, cosa, verso, x) => {
      const [a, b = a] = valori(x);
      return `${cosa}-${LATI[verso][0]}:${a};${cosa}-${LATI[verso][1]}:${b}`;
    })
    .replace(/(^|[;\s])inset:([^;]*)/g, (_, prima, x) => {
      const [a, b = a, c = a, d = b] = valori(x);
      return `${prima}top:${a};right:${b};bottom:${c};left:${d}`;
    });
const riserva = css =>
  css.replace(/([^{};]+)\{([^{}]*)\}/g, (tutta, sel, corpo) => {
    const L = corpo.split(';');
    let dopo = '';
    for (const [prova, cerca, al] of RISERVE) {
      const no = L.filter(x => x.search(cerca) >= 0).map(x => x.replace(cerca, al));
      if (no.length) dopo += `\n@supports not (${prova}){${sel}{${no.join(';')}}}`;
    }
    return `${sel}{${lati(corpo).replace(/aspect-ratio:([^;]*)/g, '$&;--ar:$1')}}${dopo}`;
  });
const TESTATA = '/* Fatto da tests/costruisci.js: non modificare qui, i sorgenti sono in js/ e css/ */\n';
fs.mkdirSync(path.join(R, 'pronti'), { recursive: true });
for (const [nome, pagina] of [
  ['tv', 'index.html'],
  ['telefono', 't.html'],
  ['chi', 't.html'], // i personaggi di Indovina chi?: il telefono li prende solo quando servono
  ['regole', 't.html'], // e così i regolamenti
  ['occhiata', 'occhiata.html'],
  ['finti', 'occhiata.html'], // i giocatori finti di «Dai un’occhiata»
]) {
  const elenco = JSON.parse(leggi('js/elenco.json'))[nome];
  let html = leggi(pagina);
  for (const tipo of ['css', 'js']) {
    if (!elenco[tipo].length) continue;
    const f = `pronti/${nome}.${tipo}`,
      { code } = transformSync(
        (nome === 'chi' ? 'self.TESTI = {};\n' : '') +
          elenco[tipo].map(f => (tipo === 'css' ? riserva(dividi(leggi(f))) : leggi(f))).join('\n'),
        {
          loader: tipo,
          minify: true,
          // le TV hanno browser di qualche anno fa: codice e stile si scrivono anche per loro (76 è quello delle Samsung del 2020)
          target: tipo === 'js' ? 'es2019' : ['chrome76', 'safari14'],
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
