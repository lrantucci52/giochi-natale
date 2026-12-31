// I colori della stanza di ogni gioco (js/comune/tinte.js): le scritte si leggono su ogni sfondo, in chiaro e in scuro, qualunque sia il colore.
// Senza browser: node tests/tinte.js
const fs = require('fs'),
  radice = __dirname + '/../',
  leggi = f => fs.readFileSync(radice + f, 'utf8');
const Tinte = new Function(leggi('js/comune/tinte.js') + ';return Tinte')();
const colori = new Set([Tinte.CASA, '#ffc51f', '#1fae5a', '#2a6df0']); // anche i colori di Uno
for (const d of ['js/giochi/', 'js/tv/'])
  for (const f of fs.readdirSync(radice + d))
    for (const [, c] of leggi(d + f).matchAll(/\bc: '(#[0-9a-f]{6})'/g)) colori.add(c);
const luce = c =>
    [1, 3, 5]
      .map(i => parseInt(c.slice(i, i + 2), 16) / 255)
      .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0),
  contrasto = (a, b) => {
    const [x, y] = [luce(a), luce(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
let errori = 0,
  prove = 0;
const almeno = (che, a, b, n) => {
  prove++;
  const q = contrasto(a, b);
  if (q >= n) return;
  errori++;
  console.log('!!', che, a, 'su', b, q.toFixed(2), 'invece di', n);
};
for (const c of colori) {
  for (const chiaro of [0, 1]) {
    const t = { '--card': '#fffaf0', '--c2': '#ffeccb', ...Tinte.di(c, chiaro) },
      tx = chiaro ? '#1d1545' : '#ffffff';
    for (const s of ['--bg', '--luce', '--card', '--c2']) {
      almeno(`${c} ${chiaro ? 'chiaro' : 'scuro'} testo ${s}`, tx, t[s], chiaro ? 6 : 7);
      almeno(`${c} ${chiaro ? 'chiaro' : 'scuro'} testo tenue ${s}`, chiaro ? '#4b4172' : t['--mu'], t[s], 3.6);
    }
  }
  almeno(`${c} copertina`, '#1d1545', Tinte.copertina(c), 5);
}
console.log(`tinte: ${colori.size} colori, ${prove} prove, errori ${errori}`);
process.exit(errori ? 1 : 0);
