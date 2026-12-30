// Indovina la parola: i colori delle lettere e la tastiera, uguali sulla TV e sul telefono.
const Lettere = {
  // solo le 21 lettere italiane: i tasti sono più grandi, e nessuna parola da trovare ne usa altre
  TASTI: ['qertuiop', 'asdfghl', 'zcvbnm'],
  NOMI: { v: 'al posto giusto', g: 'c’è, ma in un altro posto', n: 'non c’è' },
  GIRO: 0.26, // secondi tra una lettera e l'altra quando si scoprono
  // v giusta, g c'è ma altrove, n non c'è. Una lettera doppia si colora solo quante volte c'è davvero: prima le verdi, poi le gialle da sinistra
  colora(w, parola) {
    const resta = {},
      c = [...w].map((x, i) => {
        if (x === parola[i]) return 'v';
        resta[parola[i]] = (resta[parola[i]] || 0) + 1;
        return '';
      });
    return c.map((x, i) => x || (resta[w[i]] ? (resta[w[i]]--, 'g') : 'n')).join('');
  },
  // il colore di ogni tasto, dalle righe [parola, colori]: il verde vince sul giallo, il giallo sul grigio
  tasti(righe) {
    const t = {};
    for (const [w, c] of righe) [...w].forEach((x, i) => 'ngv'.indexOf(c[i]) > 'ngv'.indexOf(t[x]) && (t[x] = c[i]));
    return t;
  },
  // con «Indizi obbligatori»: che cosa manca alla parola nuova, o niente se va bene
  manca(w, righe) {
    for (const [v, c] of righe) {
      for (let i = 0; i < v.length; i++) if (c[i] === 'v' && w[i] !== v[i]) return `La lettera ${i + 1} è ${v[i].toUpperCase()}`;
      for (const x of new Set(v)) {
        const quante = [...v].filter((y, i) => y === x && c[i] !== 'n').length;
        if ([...w].filter(y => y === x).length < quante)
          return quante > 1 ? `Ci vogliono ${quante} ${x.toUpperCase()}` : `Usa anche la ${x.toUpperCase()}`;
      }
    }
    return '';
  },
  durata: n => (n - 1) * Lettere.GIRO + 0.5,
  pulita: (v, n) =>
    String(v)
      .toLowerCase()
      .replace(/[^abcdefghilmnopqrstuvz]/g, '')
      .slice(0, n),
};
