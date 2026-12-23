// Estrazioni di persone e testi, con l’animazione dei nomi.
const fair = (key, L) => {
  // estrae tra chi è uscito meno volte; chi arriva dopo parte alla pari
  const c = (S.turns[key] ||= {}),
    v = Object.keys(c)
      .filter(i => P(i) || T(i))
      .map(i => c[i]),
    base = v.length ? Math.min(...v) : 0;
  L.forEach(x => (c[x.id] ??= base));
  const m = Math.min(...L.map(x => c[x.id])),
    x = L.filter(x => c[x.id] === m),
    y = x[rnd(x.length)];
  c[y.id]++;
  return y.id;
};
const draw = (key, k, L = here()) => {
  const r = [];
  while (r.length < k)
    r.push(
      fair(
        key,
        L.filter(x => !r.includes(x.id)),
      ),
    );
  return r;
};
// Serata Soft: le voci «h» (sesso, cose pesanti) non escono da nessuna parte. Ogni estrazione di testi passa da queste tre.
const adatta = x => S.sera !== 's' || x.l !== 'h',
  numeri = L => L.map((_, i) => i).filter(i => adatta(L[i])),
  unoDi = L => {
    const n = L.filter(adatta);
    return n[rnd(n.length)];
  };
// le categorie di un quiz che stasera hanno abbastanza domande: [numero, nome]
const categorieOk = (nomi, L) => nomi.map((x, i) => [i, x]).filter(([i]) => L.filter(x => x.k === i && adatta(x)).length >= 5);
// il tono si sceglie solo dove di frasi soft e hard ce ne sono abbastanza
const livelli = k => S.sera !== 's' && ['h', 's'].every(l => TESTI[k]?.filter(x => x.l === l).length > TESTI[k]?.length / 6);
const haDiff = k => k === 'sapientoni' || !!TESTI[k]?.some(x => x.f); // f = difficoltà: 1 facile, 2 media, 3 difficile
const adatti = key => {
  const L = TESTI[key],
    f0 = G[key]?.filtro, // il gioco può limitare la pesca con una scelta fatta prima di iniziare
    tutti = numeri(L).filter(i => !f0 || f0(L[i])),
    f = haDiff(key) ? tutti.filter(i => L[i].f === S.diff) : tutti,
    l = S.liv === 't' || !livelli(key) ? f : f.filter(i => L[i].l === S.liv);
  return l.length ? l : f.length ? f : tutti;
};
const deal = key => {
  // pesca un testo mai uscito, del livello scelto; ricomincia solo quando sono finiti
  const ok = adatti(key),
    last = S.used[key]?.at(-1);
  let f = ok.filter(i => !(S.used[key] ||= []).includes(i));
  if (!f.length) {
    S.used[key] = S.used[key].filter(i => !ok.includes(i));
    f = ok.length > 1 ? ok.filter(i => i !== last) : ok;
  }
  const i = f[rnd(f.length)];
  S.used[key].push(i);
  return i;
};
const tx = R => TESTI[R.g][R.i];
const spin = (els, L, ends) => {
  clearInterval(spinT);
  if (!els.length || calm || L.length < 2) return;
  // le facce compaiono solo alla fine: se no si sa già chi esce
  const facce = els.flatMap(e => [...e.parentElement.querySelectorAll('.av')]),
    mostra = on => facce.forEach(f => f.classList.toggle('attende', !on));
  let k = 0;
  mostra(false);
  spinT = setInterval(() => {
    if (!els[0].isConnected) return clearInterval(spinT);
    if (++k > 13) {
      clearInterval(spinT);
      els.forEach((e, i) => (e.textContent = ends[i]));
      mostra(true);
      beep(990, 0.25);
    } else {
      els.forEach((e, i) => (e.textContent = L[(k + i) % L.length]));
      beep(400 + k * 20, 0.04, 'square', 0.06);
    }
  }, 85);
};
