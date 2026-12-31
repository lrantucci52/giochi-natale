// Il Ruotone: gli spicchi, i bonus e quanto rendono, uguali alla TV e al telefono. Nome, disegno e bonus sono nostri.
// La ruota ha 48 spicchi uguali. c è quanti spicchi ha ogni posto: escono c volte su 48.
// Un numero rende la puntata per quel numero; un bonus rende quello che capita giocandolo, e in media vale 48 diviso c.
// Così ogni posto rende in media quello che si punta: tests/ruotone.js rifà i conti da capo.
const Ruotone = {
  // un numero e un bonus, un numero e un bonus: metà della ruota è fatta di bonus, e quando rallenta ce n'è sempre uno lì accanto
  SPICCHI: [...'041506240715063405160427041506240715063405160427'].map(Number),
  POSTI: [
    { n: '×4', su: 'sul 4', c: 12, x: 4, t: '#4db8ff' },
    { n: '×8', su: 'sull’8', c: 6, x: 8, t: '#ff8a1c' },
    { n: '×12', su: 'sul 12', c: 4, x: 12, t: '#b48aff' },
    { n: '×24', su: 'sul 24', c: 2, x: 24, t: '#fffaf0' },
    {
      n: 'Pacchi',
      su: 'sui pacchi',
      c: 8,
      f: 'pacco0',
      m: 'pacchi',
      da: 1,
      a: 25,
      t: '#ff6a58',
    },
    {
      n: 'Pallina',
      su: 'sulla pallina',
      c: 6,
      f: 'pallina',
      m: 'pallina',
      da: 2,
      a: 20,
      t: '#3fc46a',
    },
    {
      n: 'Tori',
      su: 'sui tori',
      c: 6,
      f: 'toro',
      m: 'tori',
      da: 1,
      a: 20,
      t: '#ff8db4',
    },
    {
      n: 'Razzo',
      su: 'sul razzo',
      c: 4,
      f: 'razzo',
      m: 'razzo',
      da: 6,
      a: 198,
      t: '#ffc51f',
    },
  ],
  // quanto mette la casa a testa quando esce un bonus
  CASA: 10,
  // bonus Pacchi: quindici pacchi, uno a testa. In media 6
  PACCHI: [1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 6, 8, 10, 15, 25],
  // bonus Pallina: dodici caselle, tutte con la stessa probabilità. 0 raddoppia tutto e si rilancia. In media 8
  CASELLE: [0, 0, 2, 2, 3, 3, 4, 5, 7, 8, 10, 20],
  FILE: 12, // file di chiodi
  // bonus Tori: quattro tori, ognuno sceglie il suo. Quanto rende chi arriva primo, secondo, terzo, quarto. In media 8
  ARRIVO: [20, 8, 3, 1],
  // stesso ordine dei disegni ruotone/toro0-3.svg
  TORI: [
    { n: 'Fulmine', t: '#ffc51f' },
    { n: 'Bistecca', t: '#ff6a58' },
    { n: 'Tornado', t: '#4db8ff' },
    { n: 'Gasolio', t: '#b48aff' },
  ],
  // bonus Razzo: a ogni tappa si scende o si resta; metà delle volte il razzo cade e si prende CADE. In media 12, qualunque cosa si scelga
  TAPPE: [12, 18, 30, 54, 102, 198],
  CADE: 6,
  PARTENZA: 200,
  MINIMO: 50, // chi resta a zero riparte da qui
  FICHES: [10, 50, 100],
  somma: v => v.reduce((a, x) => a + x, 0),
  numero: n =>
    n < 1e6
      ? n.toLocaleString('it-IT', { useGrouping: true })
      : `${(n / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 1 })} mln`,
  rende: p => (p.x ? `${p.x} volte la puntata` : `da ×${p.da} a ×${p.a}`),
  figura: (f, c = '') => `<img class="rnfig ${c}" src="ruotone/${f}.svg" alt="" width="224" height="224">`,
  figure: null,
  carica: () =>
    (Ruotone.figure ||= Promise.all(
      ['pacco0', 'pallina', 'toro', 'razzo', 'stella'].map(async f => {
        const i = new Image();
        i.src = `ruotone/${f}.svg`;
        await i.decode().catch(() => {});
        return [f, i];
      }),
    ).then(Object.fromEntries)),
  INK: '#1d1545', // il contorno, uguale in tutto il sito (--ink)
  // la ruota ferma, disegnata una volta sola: a girarla ci pensa la scheda video. Lo spicchio 0 comincia in alto e si va in senso orario
  async disegna(c, px) {
    const I = await Ruotone.carica(),
      x = c.getContext('2d'),
      R = px / 2,
      A = (2 * Math.PI) / 48;
    await document.fonts?.load('40px Insegna').catch(() => {});
    c.width = c.height = px;
    x.translate(R, R);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.strokeStyle = Ruotone.INK;
    // uno spicchio, dal centro fino a r
    const spicchio = r => {
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, r, -Math.PI / 2 - A / 2, -Math.PI / 2 + A / 2);
      x.closePath();
    };
    Ruotone.SPICCHI.forEach((s, k) => {
      const p = Ruotone.POSTI[s];
      x.save();
      x.rotate((k + 0.5) * A);
      spicchio(R * 0.995);
      x.fillStyle = p.t;
      x.fill();
      x.lineWidth = R * 0.007;
      x.stroke();
      x.fillStyle = Ruotone.INK;
      if (p.x) {
        x.font = `${R * (p.x > 9 ? 0.06 : 0.082)}px Insegna, system-ui, sans-serif`;
        x.fillText(String(p.x), 0, -R * 0.88);
      } else {
        // il disegno del bonus in un tondo chiaro, e il nome verso il centro
        const d = R * 0.108;
        x.beginPath();
        x.arc(0, -R * 0.885, R * 0.054, 0, 7);
        x.fillStyle = '#fffaf0';
        x.fill();
        if (I[p.f].naturalWidth) x.drawImage(I[p.f], -d / 2, -R * 0.885 - d / 2, d, d);
        x.fillStyle = Ruotone.INK;
        x.translate(0, -R * 0.62);
        x.rotate(-Math.PI / 2);
        x.font = `${R * 0.066}px Insegna, system-ui, sans-serif`;
        x.fillText(p.n, 0, 0);
      }
      x.restore();
    });
    // i chiodini
    x.lineWidth = R * 0.006;
    x.fillStyle = '#fffaf0';
    for (let k = 0; k < 48; k++) {
      x.beginPath();
      x.arc(Math.sin(k * A) * R * 0.98, -Math.cos(k * A) * R * 0.98, R * 0.012, 0, 7);
      x.fill();
      x.stroke();
    }
  },
};
