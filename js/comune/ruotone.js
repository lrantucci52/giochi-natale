// Il Ruotone: gli spicchi, i bonus e quanto rendono, uguali alla TV e al telefono. Nome, disegno e bonus sono nostri.
// La ruota ha 48 spicchi uguali. c è quanti spicchi ha ogni posto: escono c volte su 48.
// Un numero rende la puntata per quel numero; un bonus rende quello che capita giocandolo, e in media vale 48 diviso c.
// Così ogni posto rende in media quello che si punta: tests/ruotone.js rifà i conti da capo.
const Ruotone = {
  // un numero e un bonus, un numero e un bonus: metà della ruota è fatta di bonus, e quando rallenta ce n'è sempre uno lì accanto
  SPICCHI: [...'041506240715063405160427041506240715063405160427'].map(Number),
  POSTI: [
    { n: '×4', su: 'sul 4', c: 12, x: 4, t: '#2f6df6' },
    { n: '×8', su: 'sull’8', c: 6, x: 8, t: '#b86200' },
    { n: '×12', su: 'sul 12', c: 4, x: 12, t: '#8b45e6' },
    { n: '×24', su: 'sul 24', c: 2, x: 24, t: '#4a5060' },
    { n: 'Pacchi', su: 'sui pacchi', c: 8, f: 'pacco', m: 'pacchi', da: 1, a: 25, t: '#d42a34' },
    { n: 'Pallina', su: 'sulla pallina', c: 6, f: 'pallina', m: 'pallina', da: 2, a: 20, t: '#14823f' },
    { n: 'Renne', su: 'sulle renne', c: 6, f: 'renna', m: 'renne', da: 1, a: 20, t: '#c0267a' },
    { n: 'Slitta', su: 'sulla slitta', c: 4, f: 'slitta', m: 'slitta', da: 6, a: 198, t: '#0a7f92' },
  ],
  // quanto mette la casa a testa quando esce un bonus
  CASA: 10,
  // bonus Pacchi: quindici pacchi, uno a testa. In media 6
  PACCHI: [1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 6, 8, 10, 15, 25],
  // bonus Pallina: dodici caselle, tutte con la stessa probabilità. 0 raddoppia tutto e si rilancia. In media 8
  CASELLE: [0, 0, 2, 2, 3, 3, 4, 5, 7, 8, 10, 20],
  FILE: 12, // file di chiodi
  // bonus Renne: quattro renne, ognuno sceglie la sua. Quanto rende chi arriva prima, seconda, terza, quarta. In media 8
  ARRIVO: [20, 8, 3, 1],
  RENNE: [
    { n: 'Cometa', t: '#ff4d5e' },
    { n: 'Fulmine', t: '#ffb300' },
    { n: 'Freccia', t: '#21c36b' },
    { n: 'Cupido', t: '#3d9bff' },
  ],
  // bonus Slitta: a ogni tappa si scende o si resta; metà delle volte la slitta cade e si prende CADE. In media 12, qualunque cosa si scelga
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
  figura: (f, c = '') => `<img class="rnfig ${c}" src="ruotone/${f}.webp" alt="" width="224" height="224">`,
  figure: null,
  carica: () =>
    (Ruotone.figure ||= Promise.all(
      ['pacco', 'pallina', 'renna', 'slitta', 'stella'].map(async f => {
        const i = new Image();
        i.src = `ruotone/${f}.webp`;
        await i.decode().catch(() => {});
        return [f, i];
      }),
    ).then(Object.fromEntries)),
  // la ruota ferma, disegnata una volta sola: a girarla ci pensa la scheda video. Lo spicchio 0 comincia in alto e si va in senso orario
  async disegna(c, px) {
    const I = await Ruotone.carica(),
      x = c.getContext('2d'),
      R = px / 2,
      A = (2 * Math.PI) / 48;
    c.width = c.height = px;
    x.translate(R, R);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    Ruotone.SPICCHI.forEach((s, k) => {
      const p = Ruotone.POSTI[s],
        g = x.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
      x.save();
      x.rotate(k * A);
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, R * 0.995, -Math.PI / 2, -Math.PI / 2 + A);
      x.closePath();
      x.fillStyle = p.t;
      x.fill();
      if (p.x) {
        x.fillStyle = '#0b0f1c80';
        x.fill();
      }
      // più scuro verso il centro, e una luce sul bordo
      g.addColorStop(0, '#000a');
      g.addColorStop(0.55, '#0003');
      g.addColorStop(0.82, '#fff0');
      g.addColorStop(1, p.x ? '#ffffff20' : '#ffffff4d');
      x.fillStyle = g;
      x.fill();
      x.rotate(A / 2);
      x.fillStyle = '#fff';
      if (p.x) {
        x.font = `800 ${R * (p.x > 9 ? 0.066 : 0.082)}px Inter, system-ui, sans-serif`;
        x.shadowColor = '#0008';
        x.shadowBlur = R * 0.012;
        x.fillText(String(p.x), 0, -R * 0.885);
        x.shadowBlur = 0;
      } else {
        // il bordo d'oro dei bonus
        x.beginPath();
        x.arc(0, 0, R * 0.972, -Math.PI / 2 - A / 2, -Math.PI / 2 + A / 2);
        x.lineWidth = R * 0.016;
        x.strokeStyle = '#ffd76a';
        x.stroke();
        const d = R * 0.122;
        if (I[p.f].naturalWidth) x.drawImage(I[p.f], -d / 2, -R * 0.972, d, d);
        x.save();
        x.translate(0, -R * 0.665);
        x.rotate(-Math.PI / 2);
        x.font = `800 ${R * 0.062}px Inter, system-ui, sans-serif`;
        x.fillText(p.n.toUpperCase(), 0, 0);
        x.restore();
      }
      x.restore();
    });
    // i raggi dorati, con un chiodino in cima
    for (let k = 0; k < 48; k++) {
      x.save();
      x.rotate(k * A);
      x.fillStyle = '#f6d27a';
      x.fillRect(-R * 0.0022, -R * 0.99, R * 0.0044, R * 0.8);
      x.beginPath();
      x.arc(0, -R * 0.982, R * 0.0095, 0, 7);
      x.fillStyle = '#fff3cf';
      x.fill();
      x.restore();
    }
  },
};
