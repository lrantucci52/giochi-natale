// Il foglio di Disegna e indovina, uguale sul telefono e sulla TV. Un disegno è un elenco di mosse:
// [colore, spessore, x, y, x, y…] comincia una linea, [-1, x, y…] la continua, ['a'] annulla l'ultima, ['x'] pulisce tutto.
// Le misure vanno da 0 a 1000, così il disegno è lo stesso su ogni schermo.
const COLORI_T = ['#111111', '#e3262e', '#ff8a00', '#ffcf1a', '#2fa84f', '#0a84ff', '#8a3ffc', '#ff6fb5', '#8a5a33', '#ffffff'], // l'ultimo è la gomma
  SPESSORI = [7, 16, 38];
const Tela = () => {
  const mosse = [], // tutto quello che è successo, nell'ordine
    linee = []; // quello che si vede: { c, s, p: [x, y…] } oppure { x: 1 } dopo aver pulito
  let foglio = null,
    ctx = null;
  const pezzo = (l, da) => {
    // dal punto «da» in poi, con curve morbide tra i punti a metà strada
    const { p } = l,
      k = foglio.width / 1000,
      n = p.length / 2;
    ctx.strokeStyle = ctx.fillStyle = COLORI_T[l.c];
    ctx.lineWidth = SPESSORI[l.s] * k;
    ctx.lineCap = ctx.lineJoin = 'round';
    if (n === 1) {
      ctx.beginPath();
      ctx.arc(p[0] * k, p[1] * k, ctx.lineWidth / 2, 0, 7);
      return ctx.fill();
    }
    const x = i => p[2 * i] * k,
      y = i => p[2 * i + 1] * k,
      mx = i => (x(i) + x(i + 1)) / 2,
      my = i => (y(i) + y(i + 1)) / 2;
    ctx.beginPath();
    const i0 = Math.max(1, da - 1);
    if (i0 === 1) ctx.moveTo(x(0), y(0));
    else ctx.moveTo(mx(i0 - 1), my(i0 - 1));
    for (let i = i0; i < n - 1; i++) ctx.quadraticCurveTo(x(i), y(i), mx(i), my(i));
    ctx.lineTo(x(n - 1), y(n - 1));
    ctx.stroke();
  };
  const bianco = () => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, foglio.width, foglio.height);
  };
  const tutto = () => {
    if (!ctx) return;
    bianco();
    linee.slice(linee.findLastIndex(l => l.x) + 1).forEach(l => pezzo(l, 0));
  };
  const buona = m =>
    Array.isArray(m) &&
    m.length < 900 &&
    (m[0] === 'a' ||
      m[0] === 'x' ||
      (m.every(Number.isFinite) &&
        (m[0] === -1 ? m.length % 2 === 1 : m[0] in COLORI_T && m[1] in SPESSORI && m.length > 3 && m.length % 2 === 0)));
  return {
    mosse,
    linee,
    fai(m) {
      if (!buona(m)) m = ['a0']; // una mossa rovinata non ferma quelle dopo
      mosse.push(m);
      const l = linee.at(-1);
      if (m[0] === 'a') {
        linee.pop();
        tutto();
      } else if (m[0] === 'x') {
        if (l && !l.x) linee.push({ x: 1 });
        tutto();
      } else if (m[0] === -1) {
        if (!l?.p) return;
        const da = l.p.length / 2;
        l.p.push(...m.slice(1));
        if (ctx) pezzo(l, da);
      } else if (m[0] !== 'a0') {
        linee.push({ c: m[0], s: m[1], p: m.slice(2) });
        if (ctx) pezzo(linee.at(-1), 0);
      }
    },
    // il dito che si muove: si vede subito, senza contarla come mossa (la registra chi la manda)
    segui(p) {
      const l = linee.at(-1);
      if (!l?.p) return;
      const da = l.p.length / 2;
      l.p.push(...p);
      if (ctx) pezzo(l, da);
    },
    // lato in pixel; il foglio di prima si può buttare: qui c'è tutto per rifarlo
    monta(e, lato) {
      foglio = e;
      ctx = e.getContext('2d');
      e.width = e.height = Math.round(lato);
      tutto();
    },
    get foglio() {
      return foglio;
    },
    vuota: () => !linee.length,
  };
};
