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
const livelli = k => TESTI[k].some(x => x.l === 'h') && TESTI[k].some(x => x.l === 's');
const deal = key => {
  // pesca un testo mai uscito, del livello scelto; ricomincia solo quando sono finiti
  const L = TESTI[key],
    ok = L.map((_, i) => i).filter(i => S.liv === 't' || !livelli(key) || L[i].l === S.liv),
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
  let k = 0;
  spinT = setInterval(() => {
    if (!els[0].isConnected) return clearInterval(spinT);
    if (++k > 13) {
      clearInterval(spinT);
      els.forEach((e, i) => (e.textContent = ends[i]));
      beep(990, 0.25);
    } else {
      els.forEach((e, i) => (e.textContent = L[(k + i) % L.length]));
      beep(400 + k * 20, 0.04, 'square', 0.06);
    }
  }, 85);
};
