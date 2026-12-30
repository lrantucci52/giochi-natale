// Telefono: le Freccette. Con il dito si sposta il mirino sul bersaglio (sulla TV si muove insieme), poi si striscia la freccetta in su:
// parte da qui e si pianta sulla TV. Basta il dito, senza sensori: su iPhone chiederebbero un permesso.
// Dove finisce lo decide il telefono con mirino e gesto (js/comune/bersaglio.js, lancio); quanto vale lo dice sempre la TV.
const Lancio = {
  x: 0, // dov'è il mirino, in millimetri dal centro
  y: 0,
  k: '',
  partita: '',
  nota: '',
  e: null,
  crea() {
    const L = Lancio,
      b = (L.e = el('div', {
        class: 'frebordo',
        tabindex: 0,
        role: 'application',
        'aria-label': 'Bersaglio. Con le frecce sposti il mirino, con Invio lanci',
      }));
    b.innerHTML = '<canvas></canvas><canvas></canvas><i class="fremira su"></i>';
    [L.bers, L.sopra] = b.querySelectorAll('canvas');
    L.mirino = b.lastChild;
    L.pista = el('div', { class: 'frepista' }, el('canvas', { 'aria-hidden': 'true' }), el('span', {}));
    L.dardo = L.pista.firstChild;
    L.dice = L.pista.lastChild;
    L.muoviMirino(b);
    L.prendi(L.pista);
    b.addEventListener('keydown', ev => {
      const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[ev.key];
      if (d && L.puo()) L.va(L.x + d[0], L.y + d[1]);
      else if (['Enter', ' '].includes(ev.key) && L.puo()) {
        // senza gesto: la mano sbaglia quanto un lancio normale
        const c = Bersaglio.LIVELLI[schermo.liv].caso,
          g = () => c * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
        L.lancia({ x: g(), y: g(), gradi: 0, forza: 0 });
      } else return;
      ev.preventDefault();
    });
    for (const e of [b, L.pista]) e.addEventListener('contextmenu', ev => ev.preventDefault());
    new ResizeObserver(() => L.misura()).observe(b);
    document.fonts?.load?.('600 25px Inter').then(
      () => ((L.lato = 0), L.misura()),
      () => {},
    );
  },
  puo: () => schermo?.v === 'frecce' && schermo.f === 'tira' && Lancio.fatto !== schermo.k && !schermo.pa,
  misura() {
    const L = Lancio,
      w = L.e.clientWidth;
    if (!w || w === L.lato) return;
    L.lato = w;
    const px = Math.min(3, devicePixelRatio || 1);
    Bersaglio.dipingi(L.bers, Math.round(w * px));
    L.sopra.width = L.sopra.height = Math.round(w * px);
    L.piantate();
    L.disegnaDardo();
    L.segui();
  },
  vista(x, y, z) {
    const s = 1000 / (1000 - z);
    return [-250 + (x + 250) * s, -(-110 + (y + 110) * s), s];
  },
  piantate(quante = schermo?.fr?.length) {
    const L = Lancio,
      c = L.sopra.getContext('2d'),
      W = L.sopra.width,
      s = W / 456,
      F = (schermo?.fr || []).slice(0, quante).map(([x, y]) => Bersaglio.posizione(x, y));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, W);
    c.setTransform(s, 0, 0, s, W / 2, W / 2);
    F.forEach(f => Bersaglio.ombra(c, f, L.vista));
    F.sort((a, b) => b.punta[1] - a.punta[1]).forEach(f => Bersaglio.freccia(c, { ...f, col: L.colore() }, L.vista));
  },
  colore: () => schermo?.col || Avatar.SFONDI?.[schermo?.me?.av?.[1]] || '#e3262e',
  // la freccetta da lanciare, con la punta in su
  disegnaDardo() {
    const L = Lancio,
      h = L.pista.clientHeight - 26,
      px = Math.min(3, devicePixelRatio || 1);
    if (!h) return;
    const w = Math.round(h * 0.5);
    L.dardo.width = w * px;
    L.dardo.height = h * px;
    L.dardo.style.width = `${w}px`;
    L.dardo.style.height = `${h}px`;
    const c = L.dardo.getContext('2d'),
      s = (h * px * 0.9) / 180;
    c.setTransform(s, 0, 0, s, (w * px) / 2, h * px * 0.04);
    Bersaglio.freccia(c, { punta: [0, 0, 0], coda: Bersaglio.unita([0, -1, 0.3]), rulla: 0.5, col: L.colore() }, (x, y, z) => {
      const k = 700 / (700 - z);
      return [x * k, -y * k, k];
    });
  },
  va(x, y) {
    const L = Lancio,
      r = Math.hypot(x, y),
      k = r > 200 ? 200 / r : 1;
    [L.x, L.y] = [x * k, y * k];
    if (L.nota) L.scrivi('');
    L.segui();
    L.dillo();
  },
  tremito: () => (!lancioCalmo() && Lancio.puo() ? Bersaglio.trema(performance.now(), schermo.liv) : [0, 0]),
  segui() {
    const L = Lancio,
      [a, b] = L.tremito(),
      s = L.lato / 456;
    L.mirino.style.transform = `translate(${(L.x + a) * s}px,${-(L.y + b) * s}px)`;
  },
  // la mano che trema: il mirino si muove appena finché tocca a noi
  gira() {
    if (Lancio.giro) return;
    const passo = () => {
      Lancio.giro = 0;
      if (!Lancio.e.isConnected || !Lancio.puo()) return;
      Lancio.segui();
      if (Bersaglio.LIVELLI[schermo.liv].trema && !lancioCalmo()) Lancio.giro = requestAnimationFrame(passo);
    };
    Lancio.giro = requestAnimationFrame(passo);
  },
  // il mirino sulla TV: undici volte al secondo, e l'ultima posizione arriva sempre
  dillo(subito) {
    const L = Lancio,
      ora = Date.now(),
      manca = 90 - (ora - (L.detto || 0));
    if (manca > 0 && !subito)
      return void (L.poi ||= setTimeout(() => {
        L.poi = 0;
        L.dillo(true);
      }, manca));
    if (!L.puo()) return;
    L.detto = ora;
    spedisci({ t: 'mir', k: schermo.k, x: Math.round(L.x * 10), y: Math.round(L.y * 10) });
  },
  // il dito non copre il punto: il mirino si sposta di quanto si sposta lui. Un tocco secco lo porta lì
  muoviMirino(b) {
    const L = Lancio;
    let da = null;
    b.addEventListener('pointerdown', e => {
      if (da || !L.puo()) return;
      b.setPointerCapture?.(e.pointerId);
      da = { id: e.pointerId, x: e.clientX, y: e.clientY, mx: L.x, my: L.y, t: e.timeStamp, mosso: false };
    });
    b.addEventListener('pointermove', e => {
      if (!da || e.pointerId !== da.id || !L.puo()) return;
      const dx = e.clientX - da.x,
        dy = e.clientY - da.y,
        s = (456 / L.lato) * 0.8;
      if (!da.mosso && Math.hypot(dx, dy) < 7) return;
      da.mosso = true;
      L.va(da.mx + dx * s, da.my - dy * s);
    });
    const via = e => {
      if (!da || e.pointerId !== da.id) return;
      if (!da.mosso && e.type === 'pointerup' && e.timeStamp - da.t < 400 && L.puo()) {
        const r = b.getBoundingClientRect(),
          s = 456 / r.width;
        L.va((e.clientX - r.left - r.width / 2) * s, -(e.clientY - r.top - r.height / 2) * s);
        vibra(8);
      }
      da = null;
    };
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(x, via);
  },
  // si prende la freccetta e si striscia in su: contano la direzione e la velocità degli ultimi istanti
  prendi(e) {
    const L = Lancio;
    let id = null,
      P0 = [],
      da = null;
    const torna = () => {
      if (!lancioCalmo() && L.dardo.animate)
        L.dardo.animate([{ transform: L.dardo.style.transform || 'none' }, { transform: 'none' }], {
          duration: 220,
          easing: 'cubic-bezier(.2,1.4,.4,1)',
        });
      L.dardo.style.transform = '';
    };
    e.addEventListener('pointerdown', ev => {
      if (id != null || !L.puo()) return;
      id = ev.pointerId;
      e.setPointerCapture?.(id);
      da = [ev.clientX, ev.clientY];
      P0 = [[ev.clientX, ev.clientY, ev.timeStamp]];
      e.classList.add('presa');
      vibra(8);
    });
    e.addEventListener('pointermove', ev => {
      if (ev.pointerId !== id) return;
      P0.push([ev.clientX, ev.clientY, ev.timeStamp]);
      if (P0.length > 40) P0.shift();
      L.dardo.style.transform = `translate(${ev.clientX - da[0]}px,${ev.clientY - da[1]}px)`;
    });
    const lascia = ev => {
      if (ev.pointerId !== id) return;
      id = null;
      e.classList.remove('presa');
      if (ev.type !== 'pointerup' || !L.puo()) return torna();
      P0.push([ev.clientX, ev.clientY, ev.timeStamp]);
      const u = P0.at(-1),
        a = P0.find(p => u[2] - p[2] <= 90),
        dx = u[0] - a[0],
        dy = u[1] - a[1],
        v = Math.hypot(dx, dy) / Math.max(8, u[2] - a[2]);
      if (da[1] - u[1] < 24 || dy > -12 || v < 0.3 || Math.abs(dx) > -dy * 1.4) {
        torna();
        return L.scrivi(da[1] - u[1] > 24 || Math.abs(u[0] - da[0]) > 24 ? 'Più deciso, e verso l’alto' : 'Strisciala in su');
      }
      L.lancia(Bersaglio.lancio(dx, dy, v, schermo.liv), dx, dy);
    };
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, lascia);
  },
  // dove finisce, in decimi di millimetro: mirino, mano che trema e gesto. Fino al bordo del bersaglio e un poco oltre
  arrivo(o) {
    const [a, b] = Lancio.tremito(),
      n = v => Math.round(Math.max(-2300, Math.min(2300, v * 10)));
    return `${n(Lancio.x + a + o.x)},${n(Lancio.y + b + o.y)}`;
  },
  lancia(o, dx = 0, dy = -1) {
    const L = Lancio,
      qui = L.arrivo(o);
    L.fatto = schermo.k;
    L.nota =
      Math.abs(o.gradi) > 7
        ? `Storta verso ${o.gradi > 0 ? 'destra' : 'sinistra'}`
        : o.forza > 0.12
          ? 'Forte: è salita'
          : o.forza < -0.12
            ? 'Piano: è scesa'
            : '';
    vibra(22);
    L.vola(dx, dy);
    rispondi(qui);
  },
  // la freccetta esce dallo schermo in alto, verso la TV
  vola(dx, dy) {
    const L = Lancio,
      r = L.dardo.getBoundingClientRect(),
      c = document.createElement('canvas');
    L.dardo.style.transform = '';
    L.pista.classList.add('vuota');
    if (lancioCalmo() || !c.animate) return;
    c.width = L.dardo.width;
    c.height = L.dardo.height;
    c.getContext('2d').drawImage(L.dardo, 0, 0);
    c.className = 'frevia';
    c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(c);
    const su = r.bottom + 40,
      lato = Math.max(-0.5, Math.min(0.5, dx / -dy || 0));
    c.animate(
      [
        { transform: 'none' },
        { transform: `translate(${lato * su}px,${-su}px) rotate(${(Math.atan(lato) * 57.3).toFixed(1)}deg) scale(.5)` },
      ],
      { duration: 270, easing: 'cubic-bezier(.3,.1,.8,.9)' },
    ).onfinish = () => c.remove();
  },
  scrivi(t) {
    const L = Lancio;
    L.nota = t;
    L.dice.textContent = t || (L.puo() ? 'Strisciala in su' : '');
  },
  apri(s) {
    const L = Lancio,
      partita = s.k.split('.')[0];
    if (!L.e) L.crea();
    if (L.partita !== partita) {
      L.partita = partita;
      L.x = L.y = 0;
      L.nota = '';
    }
    if (L.k === s.k) return;
    L.k = s.k;
    clearTimeout(L.attende);
    const tira = s.f === 'tira';
    if (tira) L.fatto = '';
    L.pista.classList.toggle('vuota', !tira);
    if (s.vola) {
      // qui si vede quando si è piantata anche sulla TV
      L.piantate(s.fr.length - 1);
      L.attende = setTimeout(() => {
        L.piantate();
        vibra(12);
      }, 430);
    } else L.piantate();
    if (tira) {
      setTimeout(() => {
        L.disegnaDardo();
        L.dillo(true);
      });
      if (!lancioCalmo())
        L.dardo.animate?.(
          [
            { transform: 'translateY(60%)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          {
            duration: 260,
            easing: 'cubic-bezier(.2,.9,.3,1)',
          },
        );
    }
    L.gira();
  },
};
const lancioCalmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
V.frecce = s => {
  m.className = 'fretel';
  Lancio.apri(s);
  Lancio.scrivi(Lancio.nota);
  setTimeout(Lancio.segui);
  return [
    el('div', { class: 'fretesta' }, el('h1', {}, s.t), el('p', { class: 's', role: 'status' }, s.s || ' ')),
    Lancio.e,
    el(
      'div',
      { class: 'fredette', 'aria-label': 'Freccette di questo turno' },
      ...[0, 1, 2].map(i => el('b', { class: s.dette[i] ? 'su' : i === s.dette.length ? 'ora' : '' }, s.dette[i] || '')),
    ),
    Lancio.pista,
  ];
};
