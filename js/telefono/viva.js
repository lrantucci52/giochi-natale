/* global COLORI_T, SPESSORI */
// Telefono, serata senza TV: quello che si muove dal vivo. Il disegno degli altri e la corsa dei cavalli (js/tv/viva.js).
const Viva = {
  arriva(k, v) {
    Viva[k]?.(v);
  },
  /* IL DISEGNO: si guarda soltanto. Lo stesso foglio resta finché non cambia turno */
  f: null, // { k, tela, n mosse avute, e il foglio, coda }
  foglio(k) {
    if (Viva.f?.k === k) return Viva.f;
    const f = (Viva.f = {
      k,
      tela: Tela(),
      n: 0,
      coda: [],
      e: el('canvas', { class: 'foglio guarda', role: 'img', 'aria-label': 'Il disegno' }),
    });
    manda({ t: 'disda', k, n: 0 });
    return f;
  },
  tela({ k, i, o }) {
    const f = Viva.f;
    if (!f || f.k !== k) return;
    // ne manca un pezzo: si richiede, ma non a ogni messaggio
    if (i > f.n) {
      if (Date.now() - (f.chiesto || 0) > 700) {
        f.chiesto = Date.now();
        manda({ t: 'disda', k, n: f.n });
      }
      return;
    }
    o.slice(f.n - i).forEach(m => {
      f.n++;
      // i punti uno alla volta, così il tratto scorre
      if (m[0] === -1) for (let j = 1; j < m.length; j += 2) f.coda.push([-1, m[j], m[j + 1]]);
      else f.coda.push(m);
    });
    if (f.anima || !f.coda.length) return;
    const passo = () => {
      for (let n = Math.max(1, Math.ceil(f.coda.length / 10)); n > 0 && f.coda.length; n--) f.tela.fai(f.coda.shift());
      f.anima = f.coda.length ? requestAnimationFrame(passo) : 0;
    };
    f.anima = requestAnimationFrame(passo);
  },
  vediTela(k) {
    const f = Viva.foglio(k);
    requestAnimationFrame(() => {
      const l = f.e.clientWidth * Math.min(3, devicePixelRatio);
      if (l && f.tela.foglio !== f.e) f.tela.monta(f.e, l);
    });
    return f.e;
  },
  /* SINTONIA: chi non ha la lancetta in mano la vede muoversi */
  q: {},
  ago: Quadrante.insegui(n => Quadrante.muovi(Viva.q.e, n)),
  puntata(k, p) {
    if (Viva.q.k !== k) {
      Viva.q.k = k;
      Viva.ago.metti(p);
    } else if (Viva.ago.meta !== p) Viva.ago.va(p);
  },
  lancetta([k, p]) {
    if (k === Viva.q.k) Viva.ago.va(p);
  },
  /* LA CORSA: x quanta strada ha fatto ognuno, da 0 a 100; t la telecronaca */
  c: null,
  corsa(v) {
    Viva.c = v;
    Viva.muovi();
  },
  muovi() {
    const v = Viva.c,
      L = v && [...document.querySelectorAll('.tbcorsa > div')];
    if (!L || L.length !== v.x.length) return;
    const primo = Math.max(...v.x);
    L.forEach((e, k) => {
      e.style.setProperty('--x', v.x[k]);
      e.classList.toggle('primo', v.x[k] === primo && primo > 1);
    });
    const t = document.querySelector('.tbcronaca');
    if (t && t.textContent !== v.t) t.textContent = v.t;
  },
};
