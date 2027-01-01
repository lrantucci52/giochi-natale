// Il disegno della ruota che estrae persone o scelte: spicchi, chiodini e quello che non gira. Usato dalla TV e, senza TV, dai telefoni.
// con poche voci gli spicchi si ripetono: le parti restano le stesse e la ruota è più bella da vedere
const giraSpicchi = L => {
  const volte = L.length && L.length < 5 ? Math.ceil(6 / L.length) : 1;
  let da = 0;
  return Array.from({ length: volte }, () => L)
    .flat()
    .map((x, k) => {
      const s = { ...x, i: k % L.length, da, a: da + (x.q / volte) * 360 };
      da = s.a;
      return s;
    });
};
// i chiodini: uno su ogni confine e, dove lo spicchio è largo, altri in mezzo
const giraChiodi = sp =>
  sp.flatMap(s => {
    const n = Math.max(1, Math.round((s.a - s.da) / 12));
    return Array.from({ length: n }, (_, i) => s.da + ((s.a - s.da) * i) / n);
  });
// pieni e tutti diversi dal vicino: ci si legge sopra il blu notte
const GIRA_TINTE = ['#ff6a58', '#ffc51f', '#3fc46a', '#4db8ff', '#ff8db4', '#ff9a3d', '#b48aff', '#2ecbc0'];
// il disco: spicchi, bordo e chiodini. vinto: l'angolo a cui è ferma, per lasciare acceso solo lo spicchio uscito
const giraDisegno = (L, vinto = null) => {
  const xy = (g, r) => [(r * Math.cos((g * Math.PI) / 180)).toFixed(2), (r * Math.sin((g * Math.PI) / 180)).toFixed(2)],
    pt = (g, r) => xy(g, r).join(' '),
    n = L.length,
    S0 = giraSpicchi(L),
    qui = vinto == null ? -1 : (((-vinto % 360) + 360) % 360) + 0.001,
    tinta = i => GIRA_TINTE[i === n - 1 && n > 1 && i % 8 === 0 ? 3 : i % 8];
  return `<circle r="96.5" fill="#1d1545"/><circle r="93.2" fill="none" stroke="#e3262e" stroke-width="4.6"/>${S0.map(s => {
    const t = s.t.length > 18 ? s.t.slice(0, 17) + '…' : s.t,
      arco = ((s.a - s.da) / 360) * 2 * Math.PI,
      f = Math.min(11, arco * 50 * 0.85, 60 / (t.length * 0.6)),
      spento = qui >= 0 && !(qui > s.da && qui <= s.a);
    return `<g ${spento ? 'class="girspento"' : ''}><path d="M0 0L${pt(s.da, 90)}A90 90 0 ${s.a - s.da > 180 ? 1 : 0} 1 ${pt(s.a, 90)}Z" fill="${tinta(s.i)}"/><text transform="rotate(${((s.da + s.a) / 2).toFixed(2)})" x="83" font-size="${f.toFixed(2)}">${esc(t)}</text></g>`;
  }).join('')}${giraChiodi(S0)
    .map(g => {
      const [x, y] = xy(g, 93);
      return `<circle cx="${x}" cy="${y}" r="1.9" class="chiodo"/>`;
    })
    .join('')}`;
};
// quello che non gira: il mozzo, che guarda la linguetta, e la linguetta
const GIRA_FERMO = `<svg viewBox="-100 -100 200 200" class="fermo" aria-hidden="true"><circle r="19" cy="1.8" fill="#1d1545"/><circle r="17" fill="#fffaf0" stroke="#1d1545" stroke-width="2.6"/><g stroke="#1d1545" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="-5" cy="-3" rx="4.8" ry="6" fill="#fff"/><ellipse cx="7" cy="-3" rx="4.8" ry="6" fill="#fff"/><path d="M-9.8 -3A4.8 6 0 0 1 -.2 -3zM2.2 -3A4.8 6 0 0 1 11.8 -3z" fill="#ff9a3d"/><path d="M-5 8Q3 13 10 6" fill="none"/></g><circle cx="-2.6" cy="-.6" r="2" fill="#1d1545"/><circle cx="9.4" cy="-.6" r="2" fill="#1d1545"/></svg>`,
  GIRA_LINGUETTA = '<path d="M104 -11C97 -11 86 -3 82 0C86 3 97 11 104 11A11 11 0 0 0 104 -11Z"/><circle cx="103.5" r="3.6"/>';
