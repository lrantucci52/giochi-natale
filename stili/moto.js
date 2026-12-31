// Il motore delle tre prove di stile: ogni cosa è un filo di chiavi nel tempo, così la stessa scena
// si guarda dal vivo o si ferma a un istante preciso (vai(t)) per farne un filmato.
// Solo transform e opacity: va liscio anche sul browser di una TV vecchia.
(function () {
  const C = {
    lin: t => t, hold: () => 0, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), out5: t => 1 - Math.pow(1 - t, 5),
    io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    el: t => t === 0 || t === 1 ? t : Math.pow(2, -9 * t) * Math.sin((t * 9 - .75) * 2.0944) + 1,
    rim: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; }
  };
  const fili = [], opere = [], $ = s => typeof s === 'string' ? document.querySelector(s) : s;
  const NEUTRO = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, k: 0, o: 1 };
  // chiavi: [istante, { x, y, s, sx, sy, r (gradi), k (inclinazione), o }, curva con cui si arriva qui]
  function K(el, chiavi) {
    const e = $(el); if (!e) throw Error('manca ' + el);
    let prima = NEUTRO; const p = chiavi.map(([t, v, c]) => ({ t, v: prima = Object.assign({}, prima, v), c: C[c || 'out'] }));
    fili.push({ e, p, u: '' }); return e;
  }
  const O = f => opere.push(f);
  function a(p, t) {
    if (t <= p[0].t) return p[0].v;
    for (let i = 1; i < p.length; i++) if (t < p[i].t) {
      const A = p[i - 1], B = p[i], q = B.c((t - A.t) / (B.t - A.t)), v = {};
      for (const n in NEUTRO) v[n] = A.v[n] + (B.v[n] - A.v[n]) * q; return v;
    }
    return p[p.length - 1].v;
  }
  const n = x => Math.round(x * 1000) / 1000;
  function vai(t) {
    for (const f of fili) {
      const v = a(f.p, t), tr = `translate(${n(v.x)}px,${n(v.y)}px) rotate(${n(v.r)}deg) skewX(${n(v.k)}deg) scale(${n(v.s * v.sx)},${n(v.s * v.sy)})`, u = tr + v.o;
      if (u === f.u) continue; f.u = u; const s = f.e.style;
      s.transform = tr; s.opacity = n(v.o); s.visibility = v.o <= .001 ? 'hidden' : 'visible';
    }
    for (const f of opere) f(t);
  }
  // un numero che dipende dal tempo, con le stesse curve
  const tra = (t, t0, t1, a0 = 0, a1 = 1, c = 'out') => t <= t0 ? a0 : t >= t1 ? a1 : a0 + (a1 - a0) * C[c]((t - t0) / (t1 - t0));
  const caso = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function adatta() { const p = $('#palco'), w = p.offsetWidth, h = p.offsetHeight, s = Math.min(innerWidth / w, innerHeight / h); p.style.transform = `translate(${(innerWidth - w * s) / 2}px,${(innerHeight - h * s) / 2}px) scale(${s})`; }
  const DURA = 15;
  function parti() {
    adatta(); addEventListener('resize', adatta);
    const f = new URLSearchParams(location.search).get('t');
    if (f !== null) return vai(+f);
    let t0 = null; (function giro(o) { if (t0 === null) t0 = o; vai(((o - t0) / 1000) % DURA); requestAnimationFrame(giro); })(performance.now());
  }
  Object.assign(window, { K, O, vai, tra, caso, parti, DURA, $$: s => [...document.querySelectorAll(s)], $ });
})();
// Il copione, uguale per tutti e tre gli stili (secondi)
const TEMPI = { entra: [2.0, 2.6, 3.2, 3.7], cambio: 4.9, gioco: 6.0, passa: [8.4, 9.8], boom: 11.2, esito: 12.5 };
const NOMI = ['Marco', 'Giulia', 'Luca', 'Chiara'], TEMA = 'Cose che trovi sotto un sedile dell’auto';
