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
// il disco: spicchi, bordo e chiodini. vinto: l'angolo a cui è ferma, per lasciare acceso solo lo spicchio uscito
const giraDisegno = (L, vinto = null) => {
  const xy = (g, r) => [(r * Math.cos((g * Math.PI) / 180)).toFixed(2), (r * Math.sin((g * Math.PI) / 180)).toFixed(2)],
    pt = (g, r) => xy(g, r).join(' '),
    n = L.length,
    S0 = giraSpicchi(L),
    qui = vinto == null ? -1 : (((-vinto % 360) + 360) % 360) + 0.001,
    tinta = i => COLORI[i === n - 1 && n > 1 && i % COLORI.length === 0 ? 5 : i % COLORI.length];
  return `<circle r="96" fill="url(#girbordo)"/>${S0.map(s => {
    const t = s.t.length > 18 ? s.t.slice(0, 17) + '…' : s.t,
      arco = ((s.a - s.da) / 360) * 2 * Math.PI,
      f = Math.min(10, arco * 50 * 0.85, 62 / (t.length * 0.56)),
      spento = qui >= 0 && !(qui > s.da && qui <= s.a);
    return `<g ${spento ? 'class="girspento"' : ''}><path d="M0 0L${pt(s.da, 90)}A90 90 0 ${s.a - s.da > 180 ? 1 : 0} 1 ${pt(s.a, 90)}Z" fill="${tinta(s.i)}"/><text transform="rotate(${((s.da + s.a) / 2).toFixed(2)})" x="83" font-size="${f.toFixed(2)}">${esc(t)}</text></g>`;
  }).join('')}${giraChiodi(S0)
    .map(g => {
      const [x, y] = xy(g, 93);
      return `<circle cx="${x}" cy="${y}" r="1.5" class="chiodo"/>`;
    })
    .join('')}`;
};
// quello che non gira: la luce dall'alto, il mozzo e la linguetta
const GIRA_FERMO = `<svg viewBox="-100 -100 200 200" class="fermo" aria-hidden="true"><defs><linearGradient id="girluce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".2"/></linearGradient><linearGradient id="girmozzo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c3c7d0"/></linearGradient><linearGradient id="girbordo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4d57"/><stop offset="1" stop-color="#2b2d34"/></linearGradient></defs><circle r="90" fill="url(#girluce)"/><circle r="15" cy="1.6" fill="#0005"/><circle r="14" fill="url(#girmozzo)"/><circle r="5" fill="#2b2d34"/></svg>`;
