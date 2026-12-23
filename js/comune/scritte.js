// Le scritte dentro le foto dei meme, uguali sul telefono e sulla TV.
// Una casella è [x, y, larghezza, altezza, colore, gradi, testo]: percentuali della foto, dall'angolo in alto a sinistra;
// colore «b» bianco con il bordo nero, «n» nero per le parti chiare. Una battuta è { t: sopra la foto, b: [caselle] }.
const Scritte = {
  MAX: 5,
  LETTERE: 60,
  SOPRA: 90,
  misura: null,
  larga: testo => {
    const c = (Scritte.misura ||= document.createElement('canvas').getContext('2d'));
    c.font = '800 100px Inter, sans-serif';
    return c.measureText(testo).width;
  },
  // sotto il 3,2% dell'altezza della foto non si legge più dal divano
  minima: r => 3.2 / r,
  // quante lettere stanno in una casella senza diventare illeggibili
  lettere: ([, , l, a], r) => Math.max(12, Math.min(Scritte.LETTERE, Math.round((l * a) / r / (Scritte.minima(r) ** 2 * 0.62)))),
  // la scritta più grande che sta nella casella: { f: altezza del carattere in centesimi della larghezza della foto, righe }
  adatta(testo, [, , l, a], r) {
    const parole = testo.split(' '),
      alta = a / r, // tutto in centesimi della larghezza della foto
      spazio = Scritte.larga('A A') - Scritte.larga('AA'),
      W = parole.map(p => Scritte.larga(p)),
      prova = f => {
        const righe = [[]];
        let x = 0;
        parole.forEach((p, i) => {
          const w = (W[i] * f) / 100;
          if (righe.at(-1).length && x + w + (spazio * f) / 100 > l * 0.98) {
            righe.push([]);
            x = 0;
          }
          x += w + (righe.at(-1).length ? (spazio * f) / 100 : 0);
          righe.at(-1).push(p);
        });
        return { f, righe: righe.map(q => q.join(' ')), sta: righe.length * f * 1.06 <= alta && Math.max(...W) * f <= l * 98 };
      },
      minimo = Scritte.minima(r);
    let f = Math.min(alta / 1.06, 14 / r);
    while (f > minimo && !prova(f).sta) f *= 0.95;
    return prova(Math.max(f, minimo));
  },
  // le caselle di partenza di una foto, ancora vuote
  vuote: (b = []) => b.slice(0, Scritte.MAX).map(([x, y, l, a, c, g = 0]) => [x, y, l, a, c, g, '']),
  // chi scrive senza telefono: un testo per casella, oppure uno solo sopra la foto
  riempi: (b, testi) =>
    b ? { t: '', b: Scritte.vuote(b).map((q, i) => [...q.slice(0, 6), testi[i] || '']) } : { t: testi[0] || '', b: [] },
  // lo stile di una casella con la sua scritta
  stile: ([x, y, l, a, , g], f) =>
    `left:${x}%;top:${y}%;width:${l}%;height:${a}%;${g ? `rotate:${g}deg;` : ''}font-size:${f.toFixed(2)}cqw`,
  // quello che arriva da un telefono si controlla: numeri dentro la foto, testi corti, caselle vuote via
  pulisci(v) {
    const o = typeof v === 'string' ? { t: v } : v && typeof v === 'object' ? v : {},
      testo = (x, n) => (typeof x === 'string' ? x : '').replace(/\s+/g, ' ').trim().slice(0, n).trim(),
      n = (x, a, b) => Math.min(b, Math.max(a, Math.round(+x) || 0)),
      b = (Array.isArray(o.b) ? o.b : [])
        .slice(0, Scritte.MAX)
        .filter(Array.isArray)
        .map(([x, y, l, a, c, g, s]) => {
          const w = n(l, 8, 100),
            h = n(a, 5, 100);
          return [n(x, 0, 100 - w), n(y, 0, 100 - h), w, h, c === 'n' ? 'n' : 'b', n(g, -45, 45), testo(s, Scritte.LETTERE)];
        })
        .filter(x => x[6]),
      t = testo(o.t, Scritte.SOPRA);
    return t || b.length ? { t, b } : null;
  },
  // tutta su una riga, per gli elenchi e per leggerla
  riga: v => (typeof v === 'string' ? v : [v?.t, ...(v?.b || []).map(x => x[6])].filter(Boolean).join(' / ')),
};
