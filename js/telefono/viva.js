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
  /* GLI AVVISI: quelli che sulla TV passano in alto */
  avviso(t) {
    let e = $('#avviso');
    if (!e) document.body.append((e = el('p', { id: 'avviso', role: 'status' })));
    e.textContent = senzaTv(t);
    e.classList.add('su');
    clearTimeout(Viva.basta);
    Viva.basta = setTimeout(() => e.classList.remove('su'), 3600);
  },
  /* I SUONI: li fa il telefono di chi comanda. Il browser li permette solo dopo un tocco */
  ac: null,
  sveglia() {
    if (!schermo?.cm?.ad) return;
    try {
      if (!Viva.ac) {
        if (navigator.audioSession) navigator.audioSession.type = 'ambient'; // la musica che sta andando non si ferma
        Viva.ac = new AudioContext();
        Viva.uscita = Viva.ac.createDynamicsCompressor();
        Viva.uscita.connect(Viva.ac.destination);
      }
      if (Viva.ac.state !== 'running') Viva.ac.resume();
    } catch {}
  },
  suoni(L) {
    for (const x of L)
      try {
        if (x[0] === 'parla') Viva.parla(x[1]);
        else if (Viva.ac?.state !== 'running') continue;
        else if (x[0] === 'botto') botto(Viva.ac, Viva.uscita, x[1]);
        else nota(Viva.ac, Viva.uscita, x);
      } catch {}
  },
  parla(t) {
    const v = speechSynthesis.getVoices().find(v => /^it/i.test(v.lang));
    speechSynthesis.cancel();
    if (!t || !v) return;
    const u = new SpeechSynthesisUtterance(t);
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.96;
    speechSynthesis.speak(u);
  },
  /* LE FACCINE di chi guarda: salgono ai lati, su tutti i telefoni */
  lato: 0,
  faccine(L) {
    const caso = n => Math.floor(Math.random() * n);
    let q = $('#reazioni');
    if (!q) document.body.append((q = el('div', { id: 'reazioni', 'aria-hidden': 'true' })));
    L.forEach(([v, n, i, a], k) => {
      if (q.children.length > 9) return;
      const e = el(
        'div',
        {
          style: `${(Viva.lato ^= 1) ? 'left' : 'right'}:${2 + caso(7)}%;--dx:${caso(40) - 20}px;--r:${caso(24) - 12}deg;animation-delay:${k * 90}ms`,
        },
        el('img', { src: `reazioni/${v}.webp`, alt: '' }),
        av(n, i, a),
      );
      q.append(e);
      setTimeout(() => e.remove(), 2700 + k * 90);
    });
  },
  /* LA RUOTA: la gira ogni telefono da sé, fino a dove si è fermata; chi arriva dopo la trova ferma */
  r: null,
  ruota(L, a, t) {
    const k = JSON.stringify([L, a, t]);
    if (Viva.r?.k === k) return Viva.r.e;
    const da = Viva.r?.a,
      disco = el('span', { class: 'gira' }),
      ferma = el('span', {}),
      nome = el('p', { class: 'tbt', role: 'status' }, ' '),
      e = el('div', { class: 'tbruota' }, el('div', { class: 'disco' }, disco, ferma), nome),
      voci = L.map(([t, q]) => ({ t, q })),
      scrivi = x => (disco.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${giraDisegno(voci, x)}</svg>`),
      fine = () => {
        scrivi(t ? a : null);
        nome.textContent = t || ' ';
        nome.hidden = !t;
      };
    ferma.innerHTML =
      GIRA_FERMO +
      '<svg viewBox="-100 -100 200 200" class="freccia" aria-hidden="true"><path d="M101 -7C97 -7.4 88 -2 86.5 0C88 2 97 7.4 101 7A7 7 0 0 0 101 -7Z"/><circle cx="101" r="2.4"/></svg>';
    disco.style.transform = `rotate(${a}deg)`;
    Viva.r = { k, a, e };
    const x =
      t && da != null && disco.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches
        ? disco.animate([{ transform: `rotate(${da - 1440}deg)` }, { transform: `rotate(${a + (a < da ? 360 : 0)}deg)` }], {
            duration: 4200,
            easing: 'cubic-bezier(0.15, 0.6, 0.15, 1)',
          })
        : null;
    if (!x) fine();
    else {
      scrivi(null);
      x.onfinish = () => {
        fine();
        vibra(20);
      };
    }
    return e;
  },
  /* I DADI: rotolano un attimo e si fermano */
  d: null,
  dadi(L, k) {
    if (Viva.d?.k === k) return Viva.d.e;
    const facce = el('div', { class: 'sbdadi' }),
      somma = el('p', { class: 'tbt', role: 'status' }, ' '),
      e = el('div', { class: 'tbdadi' }, facce, somma),
      metti = V => (facce.innerHTML = V.map(x => Bugia.dado(x)).join('')),
      nuovo = Viva.d && Viva.d.k !== k && !matchMedia('(prefers-reduced-motion: reduce)').matches,
      fine = () => {
        metti(L);
        somma.textContent = L.reduce((a, x) => a + x, 0);
      };
    Viva.d = { k, e };
    if (!nuovo) fine();
    else {
      let n = 0;
      const id = setInterval(() => {
        if (++n < 9) return metti(L.map(() => 1 + Math.floor(Math.random() * 6)));
        clearInterval(id);
        fine();
        vibra(15);
      }, 90);
      metti(L.map(x => 7 - x));
    }
    return e;
  },
  /* GLI ULTIMI CINQUE SECONDI in cifre, al posto della propria faccia: è l'unico punto che non copre niente */
  secondi() {
    const fine = !schermo?.pa && schermo?.tm?.[0],
      n = fine ? Math.ceil((fine - Date.now() - scarto) / 1000) : 0,
      si = n > 0 && n < 6,
      a = si && $('#h .av');
    let e = $('#secondi');
    if (!e) {
      if (!a) return;
      document.body.append((e = el('b', { id: 'secondi', 'aria-hidden': 'true' })));
    }
    e.hidden = !a;
    if (!a || e.textContent === String(n)) return;
    const r = a.getBoundingClientRect();
    e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
    e.textContent = n;
  },
};
if (SOLO) {
  addEventListener('pointerdown', Viva.sveglia, true);
  setInterval(Viva.secondi, 200);
}
