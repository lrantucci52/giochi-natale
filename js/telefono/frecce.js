// Telefono: le Freccette. La freccetta va da sola a destra e a sinistra: un tocco la ferma, poi si riempie la barra della potenza
// e un altro tocco la lancia verso la TV. Le regole del tiro sono in js/comune/tiro.js, le stesse della TV.
// Dove finisce lo decide il momento dei due tocchi; quanto vale lo dice sempre la TV.
const Lancio = {
  t: null, // il tiro in corso
  k: '',
  e: null,
  crea() {
    const L = Lancio,
      e = (L.e = el('div', { class: 'fregioco' }));
    e.innerHTML =
      '<div class="frebordo"><canvas></canvas><canvas class="fresopra"></canvas><i class="freriga vert" hidden></i><canvas class="fremano" hidden></canvas></div>';
    L.bordo = e.firstChild;
    [L.bers, L.sopra, L.mano] = e.querySelectorAll('canvas');
    L.riga = e.querySelector('.freriga');
    e.append((L.barra = Tiro.barra()));
    L.barra.classList.add('c');
    L.dice = el('p', { class: 'fredillo', 'aria-live': 'polite' });
    L.tasto = el('button', { type: 'button', class: 'btn pri fretira' }, 'Ferma');
    // si tocca dove si vuole: conta il momento, non il posto. pointerdown e non click, che arriva quando il dito si alza
    L.zona = el('div', { class: 'frezona' }, e, L.dice, L.tasto);
    L.zona.addEventListener('pointerdown', ev => {
      if (ev.button > 0 || ev.isPrimary === false) return;
      ev.preventDefault();
      L.dito = performance.now();
      L.tocca(ev.timeStamp);
    });
    // tastiera e lettori di schermo
    L.tasto.addEventListener('click', ev => performance.now() - (L.dito || -1e9) > 700 && L.tocca(ev.timeStamp));
    L.zona.addEventListener('contextmenu', ev => ev.preventDefault());
    new ResizeObserver(() => L.misura()).observe(L.bordo);
    document.fonts?.load?.('600 25px Inter').then(
      () => ((L.lato = 0), L.misura()),
      () => {},
    );
  },
  puo: () =>
    schermo?.v === 'frecce' &&
    schermo.f === 'tira' &&
    Lancio.k === schermo.k &&
    Lancio.fatto !== schermo.k &&
    !schermo.pa &&
    !!Lancio.t,
  misura() {
    const L = Lancio,
      w = L.bordo.clientWidth;
    if (!w || w === L.lato) return;
    L.lato = w;
    const px = Math.min(3, devicePixelRatio || 1);
    Bersaglio.dipingi(L.bers, Math.round(w * px));
    L.sopra.width = L.sopra.height = Math.round(w * px * 1.24); // la coda di quelle in alto esce dal bersaglio
    L.piantate();
    L.mostra();
  },
  vista(x, y, z) {
    const s = 1000 / (1000 - z);
    return [-250 + (x + 250) * s, -(-110 + (y + 110) * s), s];
  },
  piantate(quante = schermo?.fr?.length) {
    const L = Lancio,
      c = L.sopra.getContext('2d'),
      W = L.sopra.width,
      s = W / 1.24 / 456,
      F = (schermo?.fr || []).slice(0, quante).map(([x, y]) => Bersaglio.posizione(x, y));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, W);
    c.setTransform(s, 0, 0, s, W / 2, W / 2);
    F.forEach(f => Bersaglio.ombra(c, f, L.vista));
    F.sort((a, b) => b.punta[1] - a.punta[1]).forEach(f => Bersaglio.freccia(c, { ...f, col: L.colore() }, L.vista));
  },
  colore: () => schermo?.col || Avatar.SFONDI?.[schermo?.me?.av?.[1]] || '#e3262e',
  gira() {
    const L = Lancio;
    if (L.giro) return;
    const passo = ora => {
      L.giro = 0;
      if (!L.e.isConnected || !L.puo()) return L.mostra();
      Tiro.passo(L.t, ora, schermo.liv);
      L.mostra();
      // la TV va avanti da sola: ogni tanto le si dice dove siamo
      if (Date.now() - (L.detto || 0) > 450) L.dillo();
      L.giro = requestAnimationFrame(passo);
    };
    L.giro = requestAnimationFrame(passo);
  },
  mostra() {
    const L = Lancio,
      t = L.puo() ? L.t : null;
    L.mano.hidden = L.riga.hidden = !t;
    Tiro.segna(L.barra, t, schermo?.liv);
    if (!t || !L.lato) return;
    const mm = L.lato / 456,
      x = (t.f ? t.x : Tiro.x(t.p)) * mm,
      u = t.f ? Tiro.onda(t.p) : 0,
      px = Math.min(3, devicePixelRatio || 1),
      h = Math.round(L.lato * 0.42);
    Tiro.inMano(L.mano, h * px, L.colore());
    L.mano.style.height = `${h}px`;
    L.mano.style.width = `${Math.round(h * 0.46)}px`;
    L.mano.style.marginLeft = `${-Math.round(h * 0.23)}px`;
    L.riga.style.transform = `translateX(${x}px)`;
    L.riga.classList.toggle('sta', !!t.f);
    // più è carica, più è tirata indietro
    L.mano.style.transform = `translate(${x}px,${u * 16}px) scale(${1 + u * 0.12})`;
  },
  dillo() {
    const L = Lancio;
    if (!L.puo()) return;
    L.detto = Date.now();
    spedisci({ t: 'mir', k: schermo.k, f: L.t.f, p: Math.round(L.t.p * 1000), x: Math.round((L.t.x || 0) * 10) });
  },
  tocca(quando) {
    const L = Lancio;
    if (!L.puo() || !L.t.visti.length) return;
    // due tocchi attaccati sono uno solo, venuto doppio
    if (performance.now() - (L.ultimo || 0) < 140) return;
    L.ultimo = performance.now();
    const r = Tiro.ferma(L.t, quando);
    vibra(r ? 22 : 10);
    if (!r) {
      L.dillo();
      L.scrivi();
      return L.mostra();
    }
    L.fatto = schermo.k;
    L.vola();
    L.mostra();
    L.scrivi();
    rispondi(r.map(v => Math.round(v * 10)).join());
  },
  // la freccetta esce dallo schermo in alto, verso la TV
  vola() {
    const L = Lancio,
      r = L.mano.getBoundingClientRect(),
      c = document.createElement('canvas');
    if (lancioCalmo() || !c.animate || !r.width) return;
    c.width = L.mano.width;
    c.height = L.mano.height;
    c.getContext('2d').drawImage(L.mano, 0, 0);
    c.className = 'frevia';
    c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(c);
    const su = r.bottom + 40;
    c.animate([{ transform: 'none' }, { transform: `translateY(${-su}px) scale(.45)` }], {
      duration: 270,
      easing: 'cubic-bezier(.3,.1,.8,.9)',
    }).onfinish = () => c.remove();
  },
  scrivi() {
    const L = Lancio,
      si = L.puo();
    L.dice.textContent = !si ? '' : L.t.f ? 'Più potenza, più in alto' : 'Ferma la direzione';
    L.tasto.textContent = si && L.t.f ? 'Lancia' : 'Ferma';
    L.tasto.disabled = !si;
  },
  apri(s) {
    const L = Lancio;
    if (!L.e) L.crea();
    if (L.k !== s.k) {
      L.k = s.k;
      clearTimeout(L.attende);
      const tira = s.f === 'tira';
      L.t = tira ? Tiro.nuovo() : null;
      if (tira) L.fatto = '';
      if (s.vola) {
        // qui si vede quando si è piantata anche sulla TV
        L.piantate(s.fr.length - 1);
        L.attende = setTimeout(() => {
          L.piantate();
          vibra(12);
        }, 430);
      } else L.piantate();
      if (tira) {
        L.detto = 0;
        if (!lancioCalmo()) L.mano.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      }
    }
    L.scrivi();
    L.gira();
  },
};
const lancioCalmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
V.frecce = s => {
  m.className = 'fretel';
  Lancio.apri(s);
  setTimeout(Lancio.mostra);
  return [
    el('div', { class: 'fretesta' }, el('h1', {}, s.t), el('p', { class: 's', role: 'status' }, s.s || ' ')),
    el(
      'div',
      { class: 'fredette', 'aria-label': 'Freccette di questo turno' },
      ...[0, 1, 2].map(i => el('b', { class: s.dette[i] ? 'su' : i === s.dette.length ? 'ora' : '' }, s.dette[i] || '')),
    ),
    Lancio.zona,
  ];
};
