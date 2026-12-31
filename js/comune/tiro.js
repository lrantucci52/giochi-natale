// Freccette: come si tira, uguale sulla TV e sul telefono. La freccetta va da sola a destra e a sinistra: un tocco la ferma lì.
// Poi la barra della potenza sale e scende: un altro tocco lancia, e più è piena più la freccetta arriva in alto.
// Conta solo il momento del tocco: niente caso. La barra ha i colori di quello che si prende a ogni altezza, su quella riga.
const Tiro = (() => {
  const FINO = 186, // fin dove va di lato, in millimetri dal centro
    ALTO = 200, // barra vuota: tutto in basso, sotto i numeri; piena: sopra
    // millisecondi per andare da una parte all'altra e per riempire la barra. Provati con giocatori finti di tre bravure: vedi tests/frecce.js
    LIVELLI = {
      facile: { lato: 1300, forza: 1100, colori: 1 },
      normale: { lato: 950, forza: 800, colori: 1 },
      difficile: { lato: 700, forza: 580, colori: 0 },
    };
  // p: quante volte è già andata da una parte all'altra. Dopo quattro giri a vuoto va sempre più veloce: aspettare non conviene
  const onda = p => {
      const u = p % 2;
      return u < 1 ? u : 2 - u;
    },
    fretta = p => Math.min(1.6, 1 + 0.06 * Math.max(0, Math.floor(p) - 7)),
    latoX = p => FINO * (2 * onda(p) - 1),
    altoY = p => ALTO * (2 * onda(p) - 1);
  // un tiro: f 0 si sceglie la direzione, 1 la potenza
  const nuovo = (x = null) => ({ f: x == null ? 0 : 1, p: x == null ? Math.random() * 2 : 0, x, visti: [], ora: 0 });
  const passo = (t, ora, liv, lento = 1) => {
    // se la pagina è rimasta ferma si riprende da dov'era: nessun salto
    const dt = t.ora ? Math.max(0, Math.min(80, ora - t.ora)) : 0,
      L = LIVELLI[liv];
    t.ora = ora;
    t.p += (dt * fretta(t.p)) / ((t.f ? L.forza : L.lato) * lento);
    t.visti.push([ora, t.p]);
    if (t.visti.length > 12) t.visti.shift();
  };
  // il tocco: vale quello che si vedeva in quel momento, non quello che si disegna dopo. Tra un fotogramma e l'altro si va avanti
  // della parte giusta: se no su uno schermo a 60 Hz certe altezze non si potrebbero mai prendere. Dà [x, y] quando la freccetta parte
  const ferma = (t, quando = performance.now()) => {
    const V = t.visti,
      qui = V.reduce((a, v, i) => (v[0] <= quando - 8 ? i : a), 0),
      [ora, p0] = V[qui] || [quando, t.p],
      // quanto è andata avanti in un fotogramma
      [da, a] = qui ? [V[qui - 1], V[qui]] : [V[0], V[1]],
      resta = a && a[0] > da[0] ? Math.max(0, Math.min(1, (quando - 8 - ora) / (a[0] - da[0]))) * (a[1] - da[1]) : 0,
      p = p0 + resta;
    if (t.f) return [t.x, altoY(p)];
    Object.assign(t, { f: 1, x: latoX(p), p: 0, visti: [], ora: 0 });
    return null;
  };

  /* la barra */
  const COLORI = { nero: '#25231d', crema: '#e2d2aa', rosso: '#d8343a', verde: '#12905a', fuori: '#0d0d0f' };
  // che cosa si prende salendo sulla riga x: [da, a, colore]
  const bande = x => {
    const L = [];
    for (let y = -ALTO; y < ALTO; y += 0.5) {
      const { n, m } = Bersaglio.vale(x, y + 0.25),
        pari = Bersaglio.NUMERI.indexOf(n) % 2 === 0,
        c = !n
          ? 'fuori'
          : n === 25
            ? m === 2
              ? 'rosso'
              : 'verde'
            : m > 1
              ? pari
                ? 'rosso'
                : 'verde'
              : pari
                ? 'nero'
                : 'crema',
        u = L[L.length - 1];
      if (u && u[2] === c) u[1] = y + 0.5;
      else L.push([y, y + 0.5, c]);
    }
    return L;
  };
  const sfondo = x =>
    x == null
      ? ''
      : `linear-gradient(to top,${bande(x)
          .map(([a, b, c]) => [a, b].map(v => `${COLORI[c]} ${(((v + ALTO) / (2 * ALTO)) * 100).toFixed(2)}%`).join(','))
          .join(',')})`;
  const barra = () => {
    const e = document.createElement('div');
    e.className = 'freforza';
    e.innerHTML = '<span><i></i><div><i></i></div></span><b></b>';
    return e;
  };
  // la barra come si vede adesso. Si muove solo con transform: anche una TV lenta ci riesce
  const segna = (e, t, liv) => {
    const attiva = !!t && t.f === 1,
      k = attiva ? (LIVELLI[liv].colori ? t.x : 'pieni') : null;
    if (e.k !== k) {
      e.k = k;
      e.classList.toggle('su', attiva);
      e.classList.toggle('pieni', k === 'pieni');
      const s = typeof k === 'number' ? sfondo(k) : '';
      for (const i of e.querySelectorAll('i')) i.style.background = s;
    }
    const u = attiva ? onda(t.p) : 0,
      [posto, tacca] = e.children,
      pieno = posto.lastElementChild;
    pieno.style.transform = `translateY(${(1 - u) * 100}%)`;
    pieno.firstChild.style.transform = `translateY(${(u - 1) * 100}%)`;
    tacca.style.transform = `translateY(${-u * e.offsetHeight}px)`;
  };

  // la freccetta in mano, vista da dietro, dipinta una volta sola: la punta sta in alto al centro
  const inMano = (tela, alto, col) => {
    const w = Math.round(alto * 0.46);
    if (!alto || tela.k === `${alto}${col}`) return;
    tela.k = `${alto}${col}`;
    tela.width = w;
    tela.height = Math.round(alto);
    const c = tela.getContext('2d'),
      s = alto / 196;
    c.setTransform(s, 0, 0, s, w / 2, 3 * s);
    Bersaglio.freccia(c, { punta: [0, 0, 0], coda: Bersaglio.unita([0, -1, 0.62]), rulla: 0.52, col }, (x, y, z) => {
      const k = 620 / (620 - z);
      return [x * k, -y * k, k];
    });
  };
  return { FINO, ALTO, LIVELLI, onda, x: latoX, y: altoY, nuovo, passo, ferma, bande, barra, segna, inMano };
})();
