// Estrazioni di persone e testi, con l’animazione dei nomi.
// chi è uscito in un'estrazione, dal meno al più recente: serve a non far toccare due volte di fila alla stessa persona
const uscito = (key, id) => {
  const c = (S.turns[key] ||= {});
  c.fila = [...(c.fila || []).filter(i => i !== id), id].slice(-60);
};
const usciti = (key, L, n = 1) => (S.turns[key]?.fila || []).filter(i => L.some(x => x.id === i)).slice(-n);
const fair = (key, L, prima = usciti(key, L)) => {
  // estrae tra chi è uscito meno volte, ma non chi è appena uscito se c'è un altro; chi arriva dopo parte alla pari
  const c = (S.turns[key] ||= {}),
    v = Object.keys(c)
      .filter(i => P(i) || T(i))
      .map(i => c[i]),
    base = v.length ? Math.min(...v) : 0;
  L.forEach(x => (c[x.id] ??= base));
  const m = Math.min(...L.map(x => c[x.id])),
    pari = L.filter(x => c[x.id] === m),
    altri = pari.filter(x => !prima.includes(x.id)),
    x = altri.length ? altri : pari,
    y = x[rnd(x.length)];
  c[y.id]++;
  uscito(key, y.id);
  return y.id;
};
const draw = (key, k, L = here()) => {
  const r = [],
    prima = usciti(key, L, k);
  while (r.length < k)
    r.push(
      fair(
        key,
        L.filter(x => !r.includes(x.id)),
        prima,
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
// Categorie scelte prima di iniziare, nei giochi che hanno categorie: { nomi, su }. Ogni testo dice la sua con k.
// S.kat[gioco] quali: nessuna = un po’ di tutto. Quelle che stasera hanno poche frasi adatte non si vedono e non contano
const katOk = g => {
    const { nomi } = G[g].categorie,
      tono = livelli(g) && S.liv !== 't';
    return categorieOk(
      nomi,
      TESTI[g].filter(x => !tono || x.l === S.liv),
    );
  },
  katDi = g => {
    if (!G[g]?.categorie || !S.kat[g]?.length) return [];
    const ok = katOk(g).map(x => x[0]);
    return S.kat[g].filter(k => ok.includes(k));
  };
const adatti = (key, ogni) => {
  const L = TESTI[key],
    f0 = G[key]?.filtro, // il gioco può limitare la pesca con una scelta fatta prima di iniziare
    kat = katDi(key),
    tutti = numeri(L).filter(i => (!f0 || f0(L[i])) && (!kat.length || kat.includes(L[i].k))),
    f = haDiff(key) && !ogni ? tutti.filter(i => L[i].f === S.diff) : tutti,
    l = S.liv === 't' || !livelli(key) ? f : f.filter(i => L[i].l === S.liv);
  return l.length ? l : f.length ? f : tutti;
};
const deal = key => {
  // pesca un testo mai uscito, del livello scelto. Finiti quelli passa alla difficoltà più vicina, e ricomincia solo quando sono finiti tutti
  const ok = OCCHIO ? occhioPesca(key) : adatti(key),
    last = S.used[key]?.at(-1),
    nuovi = L => L.filter(i => !S.used[key].includes(i));
  S.used[key] ||= [];
  let f = nuovi(ok);
  if (!f.length && haDiff(key)) {
    const lontano = i => Math.abs(TESTI[key][i].f - S.diff),
      altri = nuovi(adatti(key, 1)),
      m = Math.min(...altri.map(lontano));
    f = altri.filter(i => lontano(i) === m);
  }
  if (!f.length) {
    const tutti = [...ok, ...adatti(key, 1)];
    S.used[key] = S.used[key].filter(i => !tutti.includes(i));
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
