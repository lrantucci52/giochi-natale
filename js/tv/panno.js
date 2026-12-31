// Il panno: il tavolo dei giochi di carte sulla TV. Un gioco dice dove sta ogni cosa adesso (G[g].scena), e quello che si è
// spostato ci va da solo, volando. Il panno resta sempre lo stesso anche se la pagina si ridisegna: sta sopra il riquadro #panno.
// scena(R, t) → { carte: [{ id, c, x, y, r, s, z, giu, rit, da }], pezzi: [{ id, x, y, h, k, z, rit, da }] }
// x y il centro, r gradi, s grandezza (1 = t.c), giu coperta, rit secondi di ritardo, da da dove arriva la prima volta, h il contenuto, k la classe.
// si sta in piedi intorno al tavolo finché si gioca; quando si contano i punti (R.voci) il panno prende tutto il posto
const attorno = R => G[R.g].posti && !R.voci;
const Panno = {
  box: null,
  vivi: new Map(),
  chi: '',
  misura: '',
  monta(R) {
    const qui = $('#panno');
    if (!qui) return Panno.via();
    if (!Panno.box) {
      Panno.box = document.createElement('div');
      Panno.box.id = 'strato';
      Panno.box.setAttribute('aria-hidden', 'true');
      document.body.append(Panno.box);
      // la pagina cambia gioco, o il riquadro cambia misura
      new MutationObserver(() => $('#panno') || Panno.via()).observe(app, { childList: true });
      Panno.occhio = new ResizeObserver(() => S.view === 'game' && S.R && G[S.R.g].scena && Panno.disegna(S.R));
    }
    if (Panno.riquadro !== qui) {
      if (Panno.riquadro) Panno.occhio.unobserve(Panno.riquadro);
      Panno.riquadro = qui;
      Panno.occhio.observe(qui);
    }
    Panno.disegna(R);
  },
  via() {
    if (!Panno.box) return;
    Panno.box.hidden = true;
    Panno.box.replaceChildren();
    Panno.vivi.clear();
    Panno.chi = '';
  },
  disegna(R) {
    const q = Panno.riquadro;
    if (!q?.isConnected) return;
    const r = q.getBoundingClientRect(),
      w = Math.round(r.width),
      h = Math.round(r.height),
      b = Panno.box,
      m = G[R.g].mazzo || 'n',
      chi = [R.g, R.id, R.nr].join(),
      nuovo = Panno.chi !== chi,
      misura = `${w} ${h}`,
      cambiaMisura = misura !== Panno.misura;
    if (!w || !h) return;
    if (nuovo) Panno.via();
    Panno.chi = chi;
    Panno.misura = misura;
    b.hidden = false;
    b.className = `panno-${R.g} ${attorno(R) ? 'attorno' : ''}`;
    b.style.cssText = `left:${r.left + scrollX}px;top:${r.top + scrollY}px;width:${w}px;height:${h}px`;
    const t = { w, h, rem: parseFloat(getComputedStyle(document.documentElement).fontSize) },
      sc = G[R.g].scena(R, t),
      cw = sc.c || t.c,
      ch = cw / Mazzo.FORMA[m],
      restano = new Set(),
      // al primo disegno, o se cambia la misura, niente vola: è già tutto al suo posto
      fermo = calm || (nuovo ? !sc.apre : cambiaMisura);
    b.style.setProperty('--cw', cw + 'px');
    b.style.setProperty('--ch', ch + 'px');
    b.classList.toggle('fermo', fermo);
    const posa = (e, o, dw, dh) => {
      e.style.transform = `translate3d(${(o.x - dw / 2).toFixed(1)}px,${(o.y - dh / 2).toFixed(1)}px,0) rotate(${o.r || 0}deg) scale(${o.s ?? 1})`;
    };
    const metti = (o, carta) => {
      const k = (carta ? 'c' : 'p') + o.id;
      restano.add(k);
      let e = Panno.vivi.get(k),
        nato = !e;
      if (nato) {
        e = document.createElement('div');
        if (carta) e.innerHTML = '<div class="gira"><div class="davanti"></div><div class="dietro"></div></div>';
        b.append(e);
        Panno.vivi.set(k, e);
      }
      const cl = `${carta ? 'cr' : 'pz'} ${o.k || ''}`;
      if (e.cl !== cl) e.className = e.cl = cl;
      if (carta) {
        const [d, v] = e.firstChild.children;
        if (e.faccia !== o.c && o.c != null) {
          e.faccia = o.c;
          d.innerHTML = Mazzo.faccia(o.c, m);
        }
        if (!v.firstChild && (o.giu || o.da?.giu)) v.innerHTML = Mazzo.dietro(m);
      } else if (e.dentro !== o.h) e.innerHTML = e.dentro = o.h;
      const [dw, dh] = carta ? [cw, ch] : [0, 0];
      if (nato && o.da && !fermo) {
        // parte da dove dice il gioco, poi va al suo posto
        e.style.transition = 'none';
        if (carta) {
          e.firstChild.style.transition = 'none';
          e.firstChild.classList.toggle('giu', !!(o.da.giu ?? o.giu));
        }
        posa(e, { ...o, ...o.da }, dw, dh);
        e.style.opacity = o.da.o ?? 1;
        e.getBoundingClientRect();
        e.style.transition = '';
        if (carta) e.firstChild.style.transition = '';
      }
      e.style.zIndex = o.z ?? (carta ? 2 : 1);
      e.style.opacity = o.o ?? 1;
      e.style.setProperty('--rit', (o.rit || 0) + 's');
      if (o.v) e.style.setProperty('--v', o.v + 's');
      else e.style.removeProperty('--v');
      posa(e, o, dw, dh);
      if (carta) e.firstChild.classList.toggle('giu', !!o.giu);
    };
    for (const o of sc.pezzi || []) metti(o, false);
    for (const o of sc.carte || []) metti(o, true);
    for (const [k, e] of Panno.vivi)
      if (!restano.has(k)) {
        Panno.vivi.delete(k);
        e.remove();
      }
    if (fermo) requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('fermo')));
  },
};
// il rumore di una carta sul tavolo, e quello del mazzo che si mischia
const fruscio = (at = 0, forza = 0.5, dura = 0.07, tono = 2600) => {
  if (!S.sound) return;
  try {
    audio();
    const n = Math.floor(ac.sampleRate * dura),
      buf = ac.createBuffer(1, n, ac.sampleRate),
      d = buf.getChannelData(0),
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    f.type = 'bandpass';
    f.frequency.value = tono;
    f.Q.value = 0.7;
    g.gain.value = forza;
    s.buffer = buf;
    s.connect(f).connect(g).connect(uscita);
    s.start(ac.currentTime + 0.01 + at);
  } catch {}
};
const cartaGiu = () => {
  fruscio(0.12, 0.7, 0.06, 1900);
  beep(130, 0.07, 'sine', 0.22, 0.13);
};
const mischia = (n = 14, passo = 0.055) => {
  for (let i = 0; i < n; i++) fruscio(i * passo, 0.35 + Math.random() * 0.15, 0.05, 2400 + Math.random() * 1200);
};
/* DOVE CI SI SIEDE. n posti intorno al tavolo, in senso antiorario dal basso, come si gioca con le carte italiane (orario per le altre).
   Per ogni posto: x y da 0 a 1, e nx ny la direzione verso il centro. */
const POSTI = {};
const postiIntorno = (n, orario) => {
  const k = n + (orario ? 'o' : '');
  if (POSTI[k]) return POSTI[k];
  const giro = [],
    passi = 720;
  for (let i = 0, lungo = 0; i <= passi; i++) {
    const a = Math.PI / 2 - (i / passi) * 2 * Math.PI,
      curva = v => Math.sign(v) * Math.abs(v) ** 0.55,
      x = curva(Math.cos(a)) * 1.75,
      y = curva(Math.sin(a));
    if (i) lungo += Math.hypot(x - giro[i - 1].x, y - giro[i - 1].y);
    giro.push({ x, y, lungo });
  }
  return (POSTI[k] = Array.from({ length: n }, (_, i) => {
    const j = giro.findIndex(p => p.lungo >= (giro[passi].lungo * i) / n - 1e-9),
      q = giro[j],
      a = giro[(j + 8) % passi],
      b = giro[(j - 8 + passi) % passi],
      l = Math.hypot(a.x - b.x, a.y - b.y),
      m = orario ? -1 : 1;
    // il verso del bordo, girato di un quarto, guarda il centro
    return { x: 0.5 + (m * q.x) / 3.5, y: 0.5 + q.y / 2, nx: (m * (a.y - b.y)) / l, ny: -(a.x - b.x) / l };
  }));
};
// dove va tutto quello che ha davanti chi è seduto al posto i: il nome, le carte in mano a ventaglio, il mucchietto accanto
// piedi: chi è seduto si vede in piedi sul bordo del tavolo (chiSiede qui sotto), largo `piedi` rem
const sedia = (t, n, i, { alta, larga, carte = 1, orario, stretta = 0.5, piedi = 0 }) => {
  const p = postiIntorno(n, orario)[i],
    { rem, w, h } = t,
    fh = (piedi * 1.34 + 1.5) * rem,
    mx = piedi ? (piedi / 2 + 1) * rem : 4.4 * rem,
    my = piedi ? fh / 2 : 2 * rem,
    x = mx + p.x * (w - 2 * mx),
    y = my + p.y * (h - 2 * my),
    lat = Math.abs(p.nx) > 0.5,
    giro = Math.round((Math.atan2(p.ny, p.nx) * 180) / Math.PI + 90),
    via = piedi
      ? Math.abs(p.nx) * (piedi / 2 + 0.7) * rem + Math.abs(p.ny) * (fh / 2 + 0.1 * rem) + alta / 2
      : Math.abs(p.nx) * 3.5 * rem + Math.abs(p.ny) * 2 * rem + alta / 2,
    cx = x + p.nx * via,
    cy = y + p.ny * via,
    mano = j => {
      const d = j - (carte - 1) / 2,
        giu = Math.abs(d) * Math.abs(d) * alta * 0.012 * Math.min(1, (7 / carte) ** 2);
      return {
        x: cx - p.ny * d * larga * stretta - p.nx * giu,
        y: cy + p.nx * d * larga * stretta - p.ny * giu,
        r: giro + d * Math.min(6, 40 / carte),
      };
    },
    fuori = ((carte - 1) / 2) * larga * stretta + larga * 1.25;
  return { ...p, px: x, py: y, lat, giro, mano, mucchio: { x: cx + p.ny * fuori, y: cy - p.nx * fuori, r: giro } };
};
// chi è seduto: il personaggio in piedi, che guarda il centro, e il cartellino col nome. o come in Personaggi.intero
const chiSiede = (id, q, dopo = '', o = {}) =>
  `<span class="chi piedi"><span class="fg">${P(id)?.av ? Avatar.figura(P(id).av, { guarda: [q.nx, q.ny], ...o }) : av(id)}</span><span class="nastro"><b>${N(id)}</b>${dopo}</span></span>`;
// quanto è larga la figura di chi è seduto, in rem, e il pezzo da mettere al posto i. o la posa, dopo quello che sta accanto al nome
const piediT = (t, n) => (t.w < 420 ? 2.6 : n > 8 ? 4.1 : n > 6 ? 5 : 5.2);
const inSedia = (R, n, i, q, { tocca, prende, k = '', dopo, o } = {}) => ({
  id: 's' + i,
  x: q.px,
  y: q.py,
  k: `sedia s${n > 8 ? 3 : n > 6 ? 2 : 1} ${q.lat ? 'lat' : ''} ${tocca ? 'tocca' : ''} ${prende ? 'prende' : ''} ${k}`,
  h: chiSiede(R.po[i], q, dopo, o || (prende ? { posa: 'esulta', bocca: 'ride' } : { posa: tocca ? 'indica' : 'fermo' })),
  z: 60,
});
// fine di una mano: ogni lato mette in fila le carte che valgono (val), dalla più preziosa, e i punti di R.punti salgono
const filePunti = (R, t, c, ch, val) => {
  const n = lati(R),
    // il tavolo con le persone intorno è più piccolo, con gli angoli tondi
    tondo = !!G[R.g].posti,
    alta = (t.h - (tondo ? 8 * t.rem : 0)) / n,
    s = Math.min(0.92, (alta * 0.62) / ch),
    carte = [],
    pezzi = [];
  for (let l = 0; l < n; l++) {
    const L = [...R.prese[l]].filter(val).sort((a, b) => val(b) - val(a) || a - b),
      y = (tondo ? 4.5 * t.rem : 0) + alta * (l + 0.5),
      sx = t.rem * (tondo ? 20.4 : 17.4),
      dx = t.w - sx - t.rem * (tondo ? 5.2 : 1.5) - c * s,
      passo = Math.min(c * s * 0.78, dx / Math.max(1, L.length - 1));
    pezzi.push({
      id: 'l' + l,
      x: t.rem * (tondo ? 5 : 1.8),
      y,
      k: `conto ${R.p === 'dopo' && [R.vinta].flat().includes(l) ? 'su' : ''}`,
      h: `<span><span class="facce">${delLato(R, l).map(av).join('')}</span><b>${esc(chiLato(R, l))}</b></span><strong class="cifre" data-conta="${R.punti[l]}">${R.punti[l]}</strong>`,
    });
    [...R.prese[l].filter(x => !val(x)), ...L].forEach(x => {
      const i = L.indexOf(x);
      carte.push(
        i < 0
          ? { id: x, c: x, x: -c * 2, y, s, giu: 1, o: 0 }
          : { id: x, c: x, x: sx + (c * s) / 2 + i * passo, y, r: 0, s, z: 10 + i, rit: 0.15 + i * 0.07 },
      );
    });
  }
  return { carte, pezzi };
};
