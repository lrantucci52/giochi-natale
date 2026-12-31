// Telefono: schermate con caselle e giochi che si muovono: cartelle della tombola, navi, bomba.
const vibra = x => !self.velata && navigator.vibrate?.(x); // iPhone non lo permette: lì parla lo schermo
let ultimo = 0; // ultimo numero della tombola già annunciato
const disegnoNave = (k, x, tag = 'b', a = {}) => {
  const e = el(tag, { class: 'nave', style: Flotta.area(x), ...a });
  e.innerHTML = Flotta.svg(k, x[3]);
  return e;
};
// navi: quelle da disegnare sopra le caselle, [quale, dove]
const griglia = (n, celle, navi = []) =>
  el(
    'div',
    { class: 'mare', style: `--n:${n}` },
    el('i', {}),
    ...[...'ABCDEFGHIJ'.slice(0, n)].map(x => el('i', {}, x)),
    ...celle.flatMap((c, i) => (i % n ? [c] : [el('i', {}, String(i / n + 1)), c])),
    ...navi.map(([k, x, giu]) => disegnoNave(k, x, 'b', giu ? { class: 'nave giu' } : {})),
  );
// una nave da sistemare: segue il dito, sotto si vede dove cadrebbe; un tocco la gira sul punto toccato
const nave = (mare, navi, k, lato, largo) => {
  const altre = navi.filter((_, i) => i !== k),
    [x, y, n, v] = navi[k],
    e = disegnoNave(k, navi[k], 'button', {
      'aria-label': `${Flotta.nomi[k]}, ${v ? 'in verticale' : 'in orizzontale'} da ${Flotta.nome(y * lato + x, lato)}. Tocca per girare`,
    }),
    metti = nuova => {
      bozza.no = !nuova;
      if (nuova) navi[k] = nuova;
      vibra(nuova ? 12 : 80);
      disegna();
    };
  let d = null, // il trascinamento in corso
    mosso = false;
  const dove = ev => {
    const lim = (a, max) => Math.min(max, Math.max(0, a));
    return [
      lim(x + Math.round((ev.clientX - d.x) / d.p), lato - (v ? 1 : n)),
      lim(y + Math.round((ev.clientY - d.y) / d.p), lato - (v ? n : 1)),
      n,
      v,
    ];
  };
  e.addEventListener('pointerdown', ev => {
    if (d) return;
    const [a, b] = mare.querySelectorAll('.o-'),
      p = b.getBoundingClientRect().left - a.getBoundingClientRect().left;
    mosso = false;
    d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, p, posa: el('u', { class: 'posa' }) };
    e.setPointerCapture?.(ev.pointerId);
  });
  e.addEventListener('pointermove', ev => {
    if (ev.pointerId !== d?.id) return;
    const dx = ev.clientX - d.x,
      dy = ev.clientY - d.y;
    if (!mosso && Math.hypot(dx, dy) < 7) return;
    if (!mosso) {
      mosso = true;
      e.classList.add('su');
      mare.append(d.posa);
    }
    e.style.transform = `translate(${dx}px, ${dy}px)`;
    const q = dove(ev);
    d.posa.style.cssText = Flotta.area(q);
    d.posa.classList.toggle('no', !Flotta.libera(q, altre, lato, largo));
  });
  const lascia = ev => {
    if (ev.pointerId !== d?.id) return;
    const q = mosso && ev.type === 'pointerup' && dove(ev);
    d.posa.remove();
    d = null;
    // se lì è occupato, va nel posto libero accanto
    if (q) metti(Flotta.vicino(q, altre, lato, largo, 2));
    else if (mosso) disegna();
  };
  for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, lascia);
  e.addEventListener('click', ev => {
    if (mosso) return;
    const r = e.getBoundingClientRect(),
      // la casella toccata resta ferma; dalla tastiera, quella in mezzo
      i = ev.detail
        ? Math.min(n - 1, Math.max(0, Math.floor((v ? (ev.clientY - r.top) / r.height : (ev.clientX - r.left) / r.width) * n)))
        : n >> 1,
      lim = a => Math.min(lato - n, Math.max(0, a));
    metti(Flotta.vicino(v ? [lim(x - i), y + i, n, 0] : [x + i, lim(y - i), n, 1], altre, lato, largo));
  });
  return e;
};
// le navi da affondare: quelle già affondate si spengono
const sagome = L => {
  const e = el('div', {});
  e.innerHTML = Flotta.fila(L);
  return e.firstChild;
};
Object.assign(V, {
  cartelle: s => {
    const u = new Set(s.u),
      n = s.u.at(-1);
    if (n && n !== ultimo) {
      if (s.c.some(c => c.includes(n))) vibra(60);
      if (s.ora) vibra([200, 80, 200, 80, 400]);
      ultimo = n;
    }
    return [
      el(
        'div',
        { class: 'estratto' },
        el('b', {}, n || '–'),
        el(
          'div',
          {},
          el('h1', {}, s.ora ? `${s.ora}!` : s.t),
          el(
            'p',
            { class: s.m && !s.ora ? 's quasi' : 's' },
            s.ora
              ? 'Dillo a tutti!'
              : s.m
                ? s.m
                : s.w.length
                  ? `Hai vinto: ${s.w.join(', ').toLowerCase()}`
                  : 'I numeri si segnano da soli.',
          ),
        ),
      ),
      ...s.c.map(c =>
        el(
          'div',
          { class: 'cartella' },
          ...c.map(x =>
            el(
              'span',
              {
                class: !x ? 'v' : x === n ? 'ora' : u.has(x) ? 'si' : '',
                'aria-label': x ? `${x}${u.has(x) ? ' uscito' : ''}` : false,
              },
              x || '',
            ),
          ),
        ),
      ),
    ];
  },
  // mettere le navi: si trascinano con il dito e si girano con un tocco
  flotta: s => {
    const lato = s.n,
      navi = (bozza.navi ||= s.navi.map(x => [...x])),
      pronte = s.my && JSON.stringify(s.my) === JSON.stringify(navi),
      mare = griglia(
        lato,
        Array.from({ length: lato * lato }, () => el('span', { class: 'o-' })),
      );
    mare.classList.add('porto');
    mare.append(...navi.map((_, k) => nave(mare, navi, k, lato, s.largo)));
    return [
      el('h1', {}, 'Metti le navi'),
      el(
        'p',
        { class: 's' },
        bozza.no
          ? `Lì non c’è posto: una nave non può stare ${s.largo ? 'attaccata a' : 'sopra'} un’altra.`
          : `Trascinale dove vuoi${s.largo ? ', mai attaccate' : ''}. Toccane una per girarla.`,
      ),
      mare,
      el(
        'div',
        { class: 'coppia' },
        el(
          'button',
          {
            class: 'btn',
            on: {
              click: () => {
                vibra(15);
                bozza.navi = Flotta.caso(lato, s.tipi, s.largo);
                disegna();
              },
            },
          },
          'Mischia',
        ),
        el(
          'button',
          { class: 'btn pri', disabled: pronte ? '' : false, on: { click: () => rispondi(navi.map(x => [...x])) } },
          pronte ? 'Flotta pronta' : 'Va bene così',
        ),
      ),
      pronte ? inviato('Guarda la TV. Finché non si comincia puoi ancora spostarle.') : null,
    ];
  },
  mira: s => {
    const c = bozza.mira ?? null;
    return [
      el('h1', {}, s.t),
      el('p', { class: 's' }, s.s),
      griglia(
        s.n,
        [...s.g].map((x, i) =>
          x === '.' && s.my == null
            ? el('button', {
                class: c === i ? 'o- ora' : 'o-',
                'aria-label': Flotta.nome(i, s.n),
                'aria-pressed': c === i,
                on: {
                  click: () => {
                    bozza.mira = i;
                    disegna();
                  },
                },
              })
            : el('span', { class: x === '.' ? 'o-' : x }),
        ),
        s.giu,
      ),
      sagome(s.giu.map(x => x[0])),
      el(
        'button',
        { class: 'btn pri', disabled: c == null || s.my != null ? '' : false, on: { click: () => rispondi(c) } },
        c == null ? 'Tocca una casella' : `Spara in ${Flotta.nome(c, s.n)}`,
      ),
    ];
  },
  // Tris: il campo intero sul telefono di chi gioca
  tris: s => {
    m.className = 'c';
    const campo = el(
      'div',
      { class: `tris ${s.o ? 'mio' : ''}`, style: s.cl ? `--s0:${s.cl[0]};--s1:${s.cl[1]}` : '' },
      ...s.c.map((x, i) => {
        const e =
          x == null && s.o
            ? el('button', {
                'aria-label': `Casella ${i + 1}`,
                on: {
                  click: ev => {
                    // il segno appare subito, senza aspettare la TV
                    campo.querySelectorAll('button').forEach(b => (b.disabled = true));
                    ev.currentTarget.innerHTML = Segno(s.io);
                    vibra(15);
                    manda({ t: 'act', k: s.k, a: s.na, v: i });
                  },
                },
              })
            : el('span', { class: s.li ? (s.li.includes(i) ? 'vinta' : 'spenta') : '' });
        if (x != null) e.innerHTML = Segno(x, i === s.ve ? 'via' : '');
        return e;
      }),
    );
    return [el('h1', {}, s.t), el('p', { class: 's' }, s.s), campo];
  },
  bomba: s => {
    m.className = 'c calda';
    if (bozza.b !== s.k) {
      bozza.b = s.k;
      vibra([120, 60, 120]);
    }
    const b = icona(['', '', 'miccia']);
    b.className = 'volante';
    return [
      el('div', { class: 'reggo' }, inPiedi(s.me?.av, { posa: 'regge' }), b),
      el('p', { class: 's forte' }, s.tit || 'Hai la bomba! Di’ ad alta voce'),
      el('p', { class: `parola ${s.t.length > 34 ? 'lunga' : ''}` }, s.t),
      ...pulsanti(s, 'grande pri'),
      ...pulsanti({ ...s, b: s.b2 }, 'lieve'),
    ];
  },
  botto: s => {
    m.className = `c boom ${s.mio ? 'mio' : ''}`;
    // lo scoppio una volta sola, anche se la schermata cambia perché qualcuno contesta
    if (bozza.b !== s.n) {
      bozza.b = s.n;
      if (s.mio) {
        vibra([500, 80, 300, 80, 700]);
        try {
          const ac = (V.ac ||= new AudioContext());
          ac.resume();
          botto(ac, ac.destination, 0.9);
        } catch {}
      }
    }
    return [
      s.mio ? inPiedi(s.me?.av, { posa: 'esulta', bocca: 'urla', guarda: [0, -1] }, 'saltato') : null,
      el('p', { class: 'parola insegna' }, 'BOOM!'),
      s.t ? el('p', { class: 's forte' }, s.t) : null,
      s.s ? el('p', { class: 's' }, s.s) : null,
      ...pulsanti(s),
      ...pulsanti({ ...s, b: s.b2 }, 'lieve'),
    ];
  },
});
