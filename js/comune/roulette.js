// La roulette francese, un solo zero: l'ordine della ruota, tutte le puntate del tavolo e quelle della ruota, uguali alla TV e al telefono.
// Il tavolo si misura in caselle, sdraiato come sulla TV: x va dallo zero (0) alle colonne (13), y dal 3 in alto fino a rosso e nero.
// Sul telefono sta in piedi: la x scende e la y va da destra a sinistra, come a guardarlo dalla parte di chi gioca.
const roRosso = n => [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(n);
const Roulette = {
  RUOTA: [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12,
    35, 3, 26,
  ],
  FICHES: [10, 50, 100],
  PARTENZA: 200,
  MINIMO: 50, // chi resta senza riparte da qui
  colore: n => (!n ? 'roverde' : roRosso(n) ? 'rorosso' : 'ronero'),
  // ogni posto dove si può puntare: n i numeri coperti, p quante volte paga, x y dove va la fiche, d come si chiama
  POSTI: (() => {
    const P0 = [],
      metti = (t, p, n, x, y, d) => P0.push({ t, p, n, x, y, d }),
      col = n => Math.ceil(n / 3), // in che colonna x sta un numero
      riga = n => (3 - (n % 3)) % 3,
      serie = (da, quanti) => Array.from({ length: quanti }, (_, i) => da + i),
      tutti = serie(1, 36);
    metti('pieno', 35, [0], 0.5, 1.5, 'Zero');
    for (const n of tutti) metti('pieno', 35, [n], col(n) + 0.5, riga(n) + 0.5, `Numero ${n}`);
    // coppie: due numeri vicini, e lo zero con 1, 2 e 3
    for (const n of [1, 2, 3]) metti('coppia', 17, [0, n], 1, riga(n) + 0.5, `Coppia 0-${n}`);
    for (const n of tutti) {
      if (n % 3) metti('coppia', 17, [n, n + 1], col(n) + 0.5, riga(n), `Coppia ${n}-${n + 1}`);
      if (n < 34) metti('coppia', 17, [n, n + 3], col(n) + 1, riga(n) + 0.5, `Coppia ${n}-${n + 3}`);
    }
    metti('terzina', 11, [0, 1, 2], 1, 2, 'Terzina 0-1-2');
    metti('terzina', 11, [0, 2, 3], 1, 1, 'Terzina 0-2-3');
    for (let n = 1; n < 37; n += 3) metti('terzina', 11, serie(n, 3), col(n) + 0.5, 3, `Terzina da ${n} a ${n + 2}`);
    metti('carré', 8, [0, 1, 2, 3], 1, 3, 'Carré da 0 a 3');
    for (const n of tutti)
      if (n % 3 && n < 33)
        metti('carré', 8, [n, n + 1, n + 3, n + 4], col(n) + 1, riga(n), `Carré ${n}-${n + 1}-${n + 3}-${n + 4}`);
    for (let n = 1; n < 33; n += 3) metti('sestina', 5, serie(n, 6), col(n) + 1, 3, `Sestina da ${n} a ${n + 5}`);
    for (const k of [0, 1, 2])
      metti('dozzina', 2, serie(1 + 12 * k, 12), 3 + 4 * k, 3.5, `Dozzina da ${1 + 12 * k} a ${12 + 12 * k}`);
    for (const k of [1, 2, 3])
      metti('colonna', 2, tutti.filter(n => (n - k) % 3 === 0), 13.5, 3.5 - k, `Colonna del ${k}`); // prettier-ignore
    [
      ['Da 1 a 18', n => n < 19],
      ['Pari', n => n % 2 === 0],
      ['Rosso', n => roRosso(n)],
      ['Nero', n => !roRosso(n)],
      ['Dispari', n => n % 2],
      ['Da 19 a 36', n => n > 18],
    ].forEach(([d, si], k) => metti('semplice', 1, tutti.filter(si), 2 + 2 * k, 4.5, d)); // prettier-ignore
    return P0;
  })(),
  dove: L => Roulette.POSTI.findIndex(x => x.n.length === L.length && x.n.every((n, i) => n === L[i])),
  // le puntate della ruota: più fiches insieme, su un pezzo di ruota
  // [nome, [[numeri del posto, quante fiches]…]]
  SETTORI: [
    ['Vicini dello zero', [[[0, 2, 3], 2], [[4, 7], 1], [[12, 15], 1], [[18, 21], 1], [[19, 22], 1], [[25, 26, 28, 29], 2], [[32, 35], 1]]], // prettier-ignore
    [
      'Serie 5/8',
      [
        [[5, 8], 1],
        [[10, 11], 1],
        [[13, 16], 1],
        [[23, 24], 1],
        [[27, 30], 1],
        [[33, 36], 1],
      ],
    ],
    [
      'Orfanelli',
      [
        [[1], 1],
        [[6, 9], 1],
        [[14, 17], 1],
        [[17, 20], 1],
        [[31, 34], 1],
      ],
    ],
    [
      'Gioco zero',
      [
        [[0, 3], 1],
        [[12, 15], 1],
        [[26], 1],
        [[32, 35], 1],
      ],
    ],
  ],
  // un numero e i due vicini per parte sulla ruota
  vicini: n => {
    const k = Roulette.RUOTA.indexOf(n);
    return [-2, -1, 0, 1, 2].map(d => Roulette.RUOTA[(k + d + 37) % 37]);
  },
  // quanto torna una puntata: quella che si è messa più la vincita. Con lo zero le chance semplici si vedono a parte
  torna: (k, soldi, f) => (Roulette.POSTI[k].n.includes(f) ? soldi * (Roulette.POSTI[k].p + 1) : 0),
  somma: L => L.reduce((a, x) => a + x[1], 0),
  // più fiches sullo stesso posto diventano una sola
  unisci: L => {
    const o = new Map();
    for (const [k, n] of L) o.set(k, (o.get(k) || 0) + n);
    return [...o];
  },
  paga: k => `paga ${Roulette.POSTI[k].p} a 1`,
  numero: n =>
    n < 1e6
      ? n.toLocaleString('it-IT', { useGrouping: true })
      : `${(n / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 1 })} mln`,
  // sulla fiche c'è poco posto: 1.200 diventa 1,2k
  corto: n =>
    n < 1000
      ? String(n)
      : n < 1e6
        ? `${(n / 1e3).toLocaleString('it-IT', { maximumFractionDigits: n < 1e4 ? 1 : 0 })}k`
        : `${(n / 1e6).toLocaleString('it-IT', { maximumFractionDigits: n < 1e7 ? 1 : 0 })}M`,
  taglio: n => (n < 50 ? 'f10' : n < 100 ? 'f50' : n < 500 ? 'f100' : 'f500'),
  fiche: (n, c = '') => `<b class="rofic ${Roulette.taglio(n)} ${c}">${Roulette.corto(n)}</b>`,
  // il tavolo. dritto: 1 sul telefono; alc: quello dell'alcolica, senza colonne e con due sole caselle in fondo, rosso e nero; a: l'azione, se si può toccare; dentro(k): che cosa scrivere in più in una casella; sopra: le fiches
  tavolo({ dritto = 0, alc = 0, a = '', dentro = () => '', classe = () => '', sopra = '' }) {
    const [W, H] = dritto ? [5, 14] : [alc ? 13 : 14, 5],
      box = (x, y, w, h) => {
        const [X, Y, L, A] = dritto ? [5 - y - h, x, h, w] : [x, y, w, h];
        return `left:${(X / W) * 100}%;top:${(Y / H) * 100}%;width:${(L / W) * 100}%;height:${(A / H) * 100}%`;
      },
      tag = a ? 'button' : 'div',
      pezzo = (k, c, stile, testo) =>
        `<${tag} class="${c} ${classe(k)}" style="${stile}" ${a ? `data-a="${a}" data-v="${k}" aria-label="${Roulette.POSTI[k].d}, ${Roulette.paga(k)}"` : ''}>${testo}</${tag}>`,
      z = 0.17, // quanto è larga la striscia sulle righe, per parte
      out = [];
    Roulette.POSTI.forEach((p, k) => {
      const { t, n, x, y } = p;
      if (alc && (t === 'colonna' || (t === 'semplice' && !/Rosso|Nero/.test(p.d)))) return;
      if (t === 'pieno')
        out.push(pezzo(k, `ron ${Roulette.colore(n[0])}`, n[0] ? box(x - 0.5, y - 0.5, 1, 1) : box(0, 0, 1, 3), `<b>${n[0]}</b>${dentro(k)}`)); // prettier-ignore
      else if (t === 'dozzina') out.push(pezzo(k, 'rof', box(x - 2, 3, 4, 1), dentro(k) || `<b>${n[0]}-${n[11]}</b>`));
      else if (t === 'colonna') out.push(pezzo(k, 'rof', box(13, y - 0.5, 1, 1), dentro(k) || '<b>2:1</b>'));
      else if (t === 'semplice')
        out.push(
          pezzo(
            k,
            `rof ${p.d === 'Rosso' ? 'rorosso' : p.d === 'Nero' ? 'ronero' : ''}`,
            alc ? box(p.d === 'Rosso' ? 1 : 7, 4, 6, 1) : box(x - 1, 4, 2, 1),
            dentro(k) || `<b>${{ 'Da 1 a 18': '1-18', 'Da 19 a 36': '19-36' }[p.d] || p.d}</b>`,
          ),
        );
      else if (a) {
        // le strisce sulle righe: lunghe tra due numeri, piccole negli angoli
        const lungoX = x % 1 !== 0,
          lungoY = y % 1 !== 0,
          w = lungoX ? 1 - 2 * z : 2 * z,
          h = lungoY ? 1 - 2 * z : 2 * z;
        out.push(pezzo(k, 'roriga', box(x - w / 2, y - h / 2, w, h), ''));
      }
    });
    return `<div class="rotav ${dritto ? 'dritto' : ''}">${out.join('')}${sopra}</div>`;
  },
  // dove sta una fiche, in centesimi del tavolo
  punto(k, dritto) {
    const { t, x: x0, y } = Roulette.POSTI[k],
      x = x0 + ({ dozzina: 1.3, semplice: 0.6 }[t] || 0); // accanto alla scritta, non sopra
    return dritto ? `left:${((5 - y) / 5) * 100}%;top:${(x / 14) * 100}%` : `left:${(x / 14) * 100}%;top:${(y / 5) * 100}%`;
  },

  /* LA RUOTA, disegnata una volta sola: a farla girare ci pensa la scheda video. I raggi sono in parti del lato: 1 è il bordo */
  R: { legno: 1, pista: 0.86, scende: 0.76, numeri: 0.7, caselle: 0.585, centro: 0.45, palla: 0.81, ferma: 0.52 },
  tondo(x, r, colore, buco = 0) {
    x.beginPath();
    x.arc(0, 0, r, 0, 2 * Math.PI);
    if (buco) x.arc(0, 0, buco, 2 * Math.PI, 0, true);
    x.fillStyle = colore;
    x.fill();
  },
  // un metallo o un legno lucido: la luce gira intorno (dove il browser è vecchio, di traverso)
  lucido(x, r, L) {
    const g = x.createConicGradient ? x.createConicGradient(0.6, 0, 0) : x.createLinearGradient(-r, -r, r, r);
    L.concat(L[0]).forEach((c, i) => g.addColorStop(i / L.length, c));
    return g;
  },
  // la parte ferma: il bordo di legno, la pista della pallina e i rombi
  cornice(c, px) {
    const x = c.getContext('2d'),
      S0 = px / 2,
      r = Roulette.R,
      { tondo, lucido } = Roulette;
    c.width = c.height = px;
    x.translate(S0, S0);
    tondo(x, S0 * 0.998, lucido(x, S0, ['#6b3514', '#a35a26', '#5a2a0f', '#8b4a1e', '#4b220b', '#9a5424']));
    // le venature
    x.globalAlpha = 0.16;
    for (let i = 0; i < 26; i++) {
      x.beginPath();
      x.arc(
        Math.sin(i * 7) * S0 * 0.012,
        Math.cos(i * 5) * S0 * 0.012,
        S0 * (r.pista + 0.012 + (i / 26) * 0.12),
        i,
        i + 2.4 + (i % 4),
      );
      x.lineWidth = S0 * 0.0028;
      x.strokeStyle = i % 2 ? '#2a1004' : '#f1b172';
      x.stroke();
    }
    x.globalAlpha = 1;
    let g = x.createRadialGradient(0, 0, S0 * r.pista, 0, 0, S0);
    g.addColorStop(0, '#0009');
    g.addColorStop(0.18, '#0000');
    g.addColorStop(0.62, '#ffffff2e');
    g.addColorStop(0.86, '#0000');
    g.addColorStop(1, '#000a');
    tondo(x, S0 * 0.998, g, S0 * r.pista);
    const oro = ['#fff0bd', '#b57d24', '#f2c661', '#8c5a12', '#f9dc92', '#a06c1a'];
    tondo(x, S0 * (r.pista + 0.008), lucido(x, S0, oro), S0 * (r.pista - 0.004));
    // la pista e lo scivolo
    g = x.createRadialGradient(0, 0, S0 * r.numeri, 0, 0, S0 * r.pista);
    g.addColorStop(0, '#2c1306');
    g.addColorStop(0.36, '#7a4019');
    g.addColorStop(0.42, '#3d1b08');
    g.addColorStop(0.72, '#6d3613');
    g.addColorStop(1, '#2a1105');
    tondo(x, S0 * (r.pista - 0.004), g);
    // otto rombi d'oro sullo scivolo
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate(((i + 0.5) * Math.PI) / 4);
      x.translate(0, -S0 * 0.742);
      const l = S0 * (i % 2 ? 0.03 : 0.018),
        a = S0 * (i % 2 ? 0.011 : 0.026);
      x.beginPath();
      x.moveTo(0, -a);
      x.lineTo(l, 0);
      x.lineTo(0, a);
      x.lineTo(-l, 0);
      x.closePath();
      x.shadowColor = '#000b';
      x.shadowBlur = S0 * 0.012;
      x.fillStyle = '#f2c661';
      x.fill();
      x.shadowBlur = 0;
      x.fillStyle = '#fff3cf';
      x.beginPath();
      x.moveTo(0, -a);
      x.lineTo(l, 0);
      x.lineTo(0, 0);
      x.closePath();
      x.fill();
      x.restore();
    }
  },
  // la parte che gira, grande come tutta la ruota: numeri, caselle e centro. Il primo della lista sta in alto, in mezzo
  disco(c, px) {
    const x = c.getContext('2d'),
      S0 = px / 2,
      r = Roulette.R,
      A = (2 * Math.PI) / 37,
      { tondo, lucido } = Roulette,
      TINTE = { rorosso: ['#d2222f', '#8d0f1a'], ronero: ['#26282e', '#0b0c0f'], roverde: ['#12935a', '#07502f'] },
      oro = ['#fff0bd', '#b57d24', '#f2c661', '#8c5a12', '#f9dc92', '#a06c1a'],
      spicchio = (da, a, colore) => {
        x.beginPath();
        x.arc(0, 0, S0 * a, -Math.PI / 2 - A / 2, -Math.PI / 2 + A / 2);
        x.arc(0, 0, S0 * da, -Math.PI / 2 + A / 2, -Math.PI / 2 - A / 2, true);
        x.closePath();
        x.fillStyle = colore;
        x.fill();
      };
    c.width = c.height = px;
    x.translate(S0, S0);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    Roulette.RUOTA.forEach((n, k) => {
      const [chiaro, scuro] = TINTE[Roulette.colore(n)];
      x.save();
      x.rotate(k * A);
      spicchio(r.caselle, r.numeri, chiaro);
      // la casella è una conca: più scura verso il fondo
      const g = x.createLinearGradient(0, -S0 * r.caselle, 0, -S0 * r.centro);
      g.addColorStop(0, scuro);
      g.addColorStop(0.55, chiaro);
      g.addColorStop(1, scuro);
      spicchio(r.centro, r.caselle, g);
      x.fillStyle = '#fff';
      x.font = `750 ${S0 * 0.074}px Inter, system-ui, sans-serif`;
      x.fillText(String(n), 0, -S0 * 0.641);
      x.restore();
    });
    // i divisori
    for (let k = 0; k < 37; k++) {
      x.save();
      x.rotate((k + 0.5) * A);
      x.fillStyle = '#e9c678';
      x.fillRect(-S0 * 0.0035, -S0 * r.caselle, S0 * 0.007, S0 * (r.caselle - r.centro));
      x.fillStyle = '#ffffff66';
      x.fillRect(-S0 * 0.0012, -S0 * r.numeri, S0 * 0.0024, S0 * (r.numeri - r.caselle));
      x.restore();
    }
    tondo(x, S0 * (r.numeri + 0.007), lucido(x, S0, oro), S0 * (r.numeri - 0.004));
    tondo(x, S0 * (r.caselle + 0.004), lucido(x, S0, oro), S0 * (r.caselle - 0.004));
    // il cono di legno
    x.shadowColor = '#000c';
    x.shadowBlur = S0 * 0.04;
    tondo(x, S0 * r.centro, lucido(x, S0, ['#7a3f19', '#b56a30', '#6a3212', '#a05a27', '#5a280d', '#a96329']));
    x.shadowBlur = 0;
    let g = x.createRadialGradient(0, 0, 0, 0, 0, S0 * r.centro);
    g.addColorStop(0, '#ffd9a055');
    g.addColorStop(0.55, '#0000');
    g.addColorStop(1, '#0009');
    tondo(x, S0 * r.centro, g);
    tondo(x, S0 * (r.centro + 0.006), lucido(x, S0, oro), S0 * (r.centro - 0.008));
    // la croce d'oro
    x.shadowColor = '#000a';
    x.shadowBlur = S0 * 0.03;
    for (let i = 0; i < 4; i++) {
      x.save();
      x.rotate((i * Math.PI) / 2 + 0.3);
      g = x.createLinearGradient(-S0 * 0.02, 0, S0 * 0.02, 0);
      g.addColorStop(0, '#8c5a12');
      g.addColorStop(0.4, '#fff0bd');
      g.addColorStop(1, '#a06c1a');
      x.fillStyle = g;
      x.fillRect(-S0 * 0.014, -S0 * 0.245, S0 * 0.028, S0 * 0.245);
      x.translate(0, -S0 * 0.255);
      g = x.createRadialGradient(-S0 * 0.012, -S0 * 0.014, 0, 0, 0, S0 * 0.04);
      g.addColorStop(0, '#fffbe6');
      g.addColorStop(0.5, '#e8b549');
      g.addColorStop(1, '#8c5a12');
      tondo(x, S0 * 0.036, g);
      x.restore();
    }
    tondo(x, S0 * 0.115, lucido(x, S0, oro));
    x.shadowBlur = 0;
    g = x.createRadialGradient(-S0 * 0.03, -S0 * 0.035, 0, 0, 0, S0 * 0.09);
    g.addColorStop(0, '#fffbe6');
    g.addColorStop(0.45, '#f2c661');
    g.addColorStop(1, '#8c5a12');
    tondo(x, S0 * 0.085, g);
  },
};
