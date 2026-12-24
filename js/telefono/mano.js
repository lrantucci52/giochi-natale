// Telefono: le carte in mano. La stessa mano serve a tutti i giochi con le carte: la TV dice quali carte (s.h), quali si possono
// giocare adesso (s.o) e che cosa c'è sul tavolo (s.tav); qui si tocca una carta, si alza, e si gioca con il pulsante,
// con un secondo tocco o tirandola verso l'alto. Le carte sono sempre gli stessi elementi, così scivolano invece di saltare.
const Mano = {
  carte: new Map(), // carta → elemento, con dentro dove sta adesso
  su: null, // la carta alzata
  via: null, // la carta appena giocata: { c, k, da }
  box: null,
  // quante righe e quanto grandi: la misura più comoda da toccare che sta nello spazio
  misura(n, W, H, forma) {
    let m = null;
    for (let righe = 1; righe <= 4; righe++) {
      const col = Math.ceil(n / righe);
      if (righe > 1 && col < 3) break;
      for (const vx of [1.06, 0.9, 0.75, 0.62, 0.5, 0.4])
        for (const vy of [1.05, 0.8, 0.6, 0.45]) {
          if (righe === 1 && vy < 1) continue;
          const w = Math.min(W / (1 + (col - 1) * vx), (H / (1 + (righe - 1) * vy)) * forma, 190),
            // quanto se ne vede e si tocca, più che quanto è grande
            voto =
              Math.min(w * Math.min(vx, 1), 74) * 2 +
              w * 0.5 * Math.min(vx, 1) * Math.min(vy, 1) -
              (vx < 1 ? 6 : 0) -
              (vy < 1 ? 4 : 0) -
              righe * 2;
          if (!m || voto > m.voto) m = { voto, righe, col, w, h: w / forma, vx, vy };
        }
    }
    return m;
  },
  // le carte tue, disposte in un riquadro largo W e alto H
  ventaglio(s, W, H) {
    const box = (Mano.box ||= el('div', { class: 'ventaglio' })),
      L = s.h.filter(c => !(Mano.via && Mano.via.c === c && Mano.via.k === s.k && Date.now() - Mano.via.da < 5000)),
      p = Mano.misura(Math.max(L.length, 1), W, H - 26, Mazzo.FORMA[s.m]),
      buone = s.o && s.o.map(o => o[0]),
      righe = Array.from({ length: p.righe }, (_, r) => L.slice(r * p.col, (r + 1) * p.col));
    if (Mano.su != null && !L.includes(Mano.su)) Mano.su = null;
    const alto = 26 + p.h * (1 + (righe.filter(r => r.length).length - 1) * p.vy);
    box.style.cssText = `width:${W}px;height:${alto}px;--cw:${p.w}px`;
    for (const [c, e] of Mano.carte)
      if (!L.includes(c)) {
        Mano.carte.delete(c);
        e.remove();
      }
    let ritardo = 0;
    righe.forEach((R, r) =>
      R.forEach((c, i) => {
        let e = Mano.carte.get(c);
        const nata = !e;
        if (nata) {
          e = Mano.nuova(c, s.m);
          Mano.carte.set(c, e);
        }
        const larga = p.w * (1 + (R.length - 1) * p.vx),
          x = (W - larga) / 2 + i * p.w * p.vx,
          su = Mano.su === c,
          y = 26 + r * p.h * p.vy - (su ? 22 : 0),
          prima = e.dove;
        e.dove = [x, y];
        e.style.cssText = `transform:translate(${x}px,${y}px);z-index:${r * 30 + i}`;
        e.className = `cartam ${su ? 'su' : ''} ${buone && !buone.includes(c) ? 'no' : ''}`;
        e.setAttribute('aria-pressed', su);
        if (nata) {
          e.animate(
            [
              { transform: `translate(${W / 2 - p.w / 2}px,${-H * 0.7}px) rotate(-8deg) scale(.7)`, opacity: 0 },
              { transform: `translate(${x}px,${y}px)`, opacity: 1 },
            ],
            { duration: 380, delay: ritardo, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
          );
          ritardo += 90;
        } else if (prima && (prima[0] !== x || prima[1] !== y))
          e.animate([{ transform: `translate(${prima[0]}px,${prima[1]}px)` }, { transform: `translate(${x}px,${y}px)` }], {
            duration: 240,
            easing: 'cubic-bezier(.2,.8,.2,1)',
          });
        if (e.parentNode !== box) box.append(e);
      }),
    );
    return box;
  },
  nuova(c, m) {
    const e = el('button', { 'aria-label': Mazzo.nome(c, m) });
    e.innerHTML = Mazzo.faccia(c, m);
    let da = null;
    e.addEventListener('pointerdown', ev => {
      da = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, tira: false };
      e.setPointerCapture?.(ev.pointerId);
    });
    e.addEventListener('pointermove', ev => {
      if (ev.pointerId !== da?.id) return;
      const dx = ev.clientX - da.x,
        dy = ev.clientY - da.y;
      if (!da.tira && Math.hypot(dx, dy) < 8) return;
      da.tira = true;
      e.style.transform = `translate(${e.dove[0] + dx}px,${e.dove[1] + dy}px) scale(1.05)`;
      e.style.zIndex = 200;
      e.classList.toggle('pronta', dy < -70 && Mano.buona(c));
    });
    const lascia = ev => {
      if (ev.pointerId !== da?.id) return;
      const d = da,
        su = d.tira && ev.type === 'pointerup' && ev.clientY - d.y < -70;
      da = null;
      if (!d.tira) {
        if (ev.type === 'pointerup') Mano.tocca(c);
        return;
      }
      e.dove = [e.dove[0] + ev.clientX - d.x, e.dove[1] + ev.clientY - d.y];
      if (su && Mano.buona(c)) Mano.gioca(c);
      else disegna();
    };
    for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, lascia);
    e.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      Mano.tocca(c);
    });
    return e;
  },
  buona: c => !!schermo.o?.some(o => o[0] === c),
  tocca(c) {
    if (Mano.su === c && Mano.buona(c)) return Mano.gioca(c);
    Mano.su = Mano.su === c ? null : c;
    vibra(8);
    disegna();
  },
  // parte subito, senza aspettare la TV; se la TV non risponde la carta torna in mano
  gioca(c) {
    const e = Mano.carte.get(c),
      s = schermo;
    if (!Mano.buona(c) || (Mano.via?.k === s.k && Date.now() - Mano.via.da < 5000)) return;
    Mano.via = { c, k: s.k, da: Date.now() };
    Mano.su = null;
    vibra(20);
    manda({ t: 'act', k: s.k, a: s.na, v: c });
    const r = e.getBoundingClientRect(),
      o = e.cloneNode(true);
    o.className = 'cartam vola';
    o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`;
    document.body.append(o);
    o.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translateY(${-r.top - r.height}px) scale(.8)`, opacity: 0.9 },
      ],
      { duration: 330, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' },
    ).finished.finally(() => o.remove());
    disegna();
    setTimeout(() => schermo.k === s.k && schermo.v === 'mano' && disegna(), 5100);
  },
};
// una carta da guardare, non da toccare
const cartina = (c, m, sotto, classe = '') => {
  const f = el('span', { class: 'faccina' });
  f.innerHTML = Mazzo.faccia(c, m);
  return el('div', { class: `cartina ${classe}` }, f, sotto ? el('small', {}, sotto) : null);
};
// quello che c'è sul tavolo, in piccolo: per non dover sempre alzare gli occhi
const tavoloPiccolo = s =>
  el(
    'div',
    { class: 'tavolino' },
    s.br != null || s.sm != null
      ? s.br != null
        ? cartina(s.br, s.m, s.bl || 'Briscola', `bri ${s.co != null ? 'u' + s.co : ''}`)
        : (() => {
            const e = el('div', { class: 'cartina bri' });
            e.innerHTML = `${Mazzo.semino(s.sm)}<small>Briscola</small>`;
            return e;
          })()
      : null,
    el(
      'div',
      { class: 'giocate' },
      ...(s.tav.length ? s.tav.map(([c, n]) => cartina(c, s.m, n)) : [el('p', { class: 's' }, s.tx || 'Nessuna carta sul tavolo')]),
    ),
  );
const tastoAiuto = s =>
  s.aiuto &&
  el(
    'button',
    {
      class: 'btn sm2',
      on: {
        click: () => {
          Aiuto.apri(s.aiuto);
        },
      },
    },
    AIUTI[s.aiuto].b,
  );
Object.assign(V, {
  mano: s => {
    m.className = 'mia';
    Mazzo.prendi(s.m);
    // la carta appena pescata è già alzata
    if (s.alza != null && Mano.alzata !== s.k) {
      Mano.alzata = s.k;
      Mano.su = s.alza;
    }
    const W = Math.min(innerWidth - 32, 560),
      altri = s.b?.length || 0,
      // il pulsante per giocare sta accanto agli altri; i quattro colori sono due righe
      basso = altri > 3 ? 62 * Math.ceil(altri / 2) : altri > 1 || (altri && !s.o) ? 62 : 0,
      sopra = 300 + (s.ami ? 74 * s.ami.length : 0) + basso,
      su = Mano.su,
      nome = su != null && s.h.includes(su) ? Mazzo.il(su, s.m) : '';
    return [
      el('div', { class: 'testam' }, el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null, tastoAiuto(s)),
      tavoloPiccolo(s),
      ...(s.ami || []).map(([n, L]) =>
        // tante carte: si coprono un po’, ma l’angolo si vede sempre
        el(
          'div',
          { class: 'amico', style: `--copre:${Math.min(8, (W - 88 - 38) / Math.max(1, L.length - 1) - 38)}px` },
          el('small', {}, `Le carte di ${n}`),
          el('div', {}, ...L.map(c => cartina(c, s.m))),
        ),
      ),
      Mano.ventaglio(s, W, Math.max(130, innerHeight - sopra - 76)),
      s.av?.[su] ? el('p', { class: 'f avvisom' }, s.av[su]) : null,
      el(
        'div',
        { class: `tastim ${altri > 3 ? 'due' : ''}` },
        ...pulsanti(s),
        s.o?.length
          ? el(
              'button',
              { class: 'btn pri giocam', disabled: su != null && Mano.buona(su) ? false : '', on: { click: () => Mano.gioca(Mano.su) } },
              nome ? `Gioca ${nome}` : 'Tocca una carta',
            )
          : s.o || altri
            ? null
            : el('p', { class: 'f giocam' }, 'Intanto puoi già scegliere la carta'),
      ),
    ];
  },
  // chi guarda: il tavolo in piccolo e per chi fa il tifo
  tifo: s => {
    Mazzo.prendi(s.m);
    return [el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null, tavoloPiccolo(s), ...pulsanti(s), tastoAiuto(s)];
  },
});
// girato il telefono o cambiata la barra del browser, le carte si rimettono a posto
addEventListener('resize', () => schermo?.v === 'mano' && !dito && disegna());
