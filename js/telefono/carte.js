// Telefono: le carte di Carte senza vergogna. bozza.b che cosa c'è in ogni buco: il numero di una carta, un testo scritto, o niente.
const cartaTesto = (s, x) => (x == null ? null : typeof x === 'string' ? x : s.o.find(o => o[0] === x)?.[1]);
Object.assign(V, {
  carte: s => {
    // se la serata diventa Soft alcune carte cambiano: quelle che non ha più in mano lasciano il buco vuoto
    const persa = x => typeof x === 'number' && !s.o.some(o => o[0] === x);
    if (Array.isArray(attesa?.v) && attesa.v.some(persa)) attesa = s.my = null;
    if (bozza.b) bozza.b = bozza.b.map(x => (persa(x) ? null : x));
    const n = s.f.length - 1,
      B = (bozza.b ||= s.my ? [...s.my] : Array(n).fill(null)),
      piena = B.every(x => x != null),
      data = s.my != null && JSON.stringify(s.my) === JSON.stringify(B),
      cambio = attesa?.v === 'cambia',
      scritte = B.filter(x => typeof x === 'string').length;
    // la carta va nel buco indicato, se no nel primo vuoto; con un buco solo prende il posto di quella che c'è
    const metti = (x, dove = B.indexOf(null)) => {
      if (dove < 0) dove = n === 1 ? 0 : -1;
      if (dove < 0) return;
      const da = B.indexOf(x);
      if (da >= 0) B[da] = B[dove];
      B[dove] = x;
      vibra(10);
      disegna();
    };
    const togli = i => {
      B[i] = null;
      disegna();
    };
    let k = -1;
    const frase = el(
      'p',
      { class: 'frase' },
      ...montaFrase(
        s.f,
        B.map(x => cartaTesto(s, x)),
      ).map(([t, c]) => {
        if (!c) return t;
        const i = ++k;
        return el(
          'span',
          {
            role: 'button',
            tabindex: 0,
            class: `buco ${t == null ? '' : 'pieno'}`,
            'data-buco': i,
            'aria-label': t == null ? `Buco ${i + 1}, vuoto` : `${t}. Tocca per toglierla`,
            on: { click: () => t != null && togli(i) },
          },
          t ?? '\u2003\u2003\u2003',
        );
      }),
    );
    const carta = ([id, t]) => {
      const c = el('button', { class: `carta1 ${B.includes(id) ? 'usata' : ''}`, 'aria-pressed': B.includes(id) }, t);
      let da = null,
        ombra = null;
      const sotto = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.dataset?.buco != null);
      c.addEventListener('pointerdown', e => {
        da = [e.clientX, e.clientY];
        c.setPointerCapture?.(e.pointerId);
      });
      c.addEventListener('pointermove', e => {
        if (!da) return;
        const dx = e.clientX - da[0],
          dy = e.clientY - da[1];
        if (!ombra) {
          if (Math.hypot(dx, dy) < 9) return;
          const r = c.getBoundingClientRect();
          ombra = c.cloneNode(true);
          ombra.classList.add('ombra');
          ombra.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
          document.body.append(ombra);
          c.classList.add('usata');
        }
        ombra.style.transform = `translate(${dx}px,${dy}px) scale(.94)`;
        const q = sotto(e);
        document.querySelectorAll('.buco.qui').forEach(x => x !== q && x.classList.remove('qui'));
        q?.classList.add('qui');
      });
      const fine = e => {
        if (!da) return;
        da = null;
        if (!ombra) {
          if (e.type === 'pointerup') B.includes(id) ? togli(B.indexOf(id)) : metti(id);
          return;
        }
        const q = e.type === 'pointerup' && sotto(e);
        ombra.remove();
        ombra = null;
        q ? metti(id, +q.dataset.buco) : disegna();
      };
      c.addEventListener('pointerup', fine);
      c.addEventListener('pointercancel', fine);
      c.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          B.includes(id) ? togli(B.indexOf(id)) : metti(id);
        }
      });
      return c;
    };
    return [
      frase,
      bozza.scrive
        ? modulo(
            'lib',
            {
              type: 'text',
              maxlength: 45,
              placeholder: 'Scrivi la tua carta',
              autocomplete: 'off',
              'aria-label': 'La tua carta',
            },
            'Metti nel buco',
            v => {
              bozza.scrive = false;
              bozza.lib = '';
              metti(v.replace(/\s+/g, ' ').trim());
              disegna();
            },
          )
        : el(
            'button',
            {
              class: 'btn pri',
              disabled: !piena || data || cambio ? '' : false,
              on: { click: () => rispondi([...B]) },
            },
            data
              ? attesa
                ? 'Invio…'
                : 'Giocata. Guarda la TV'
              : piena
                ? s.my
                  ? 'Cambia la mia frase'
                  : 'Gioca questa frase'
                : n > 1
                  ? `Riempi i ${n} buchi`
                  : 'Scegli una carta',
          ),
      el(
        'div',
        { class: `mano ${cambio ? 'via' : ''}` },
        ...s.o.map(carta),
        s.jolly > scritte
          ? el(
              'button',
              {
                class: 'carta1 libera',
                on: {
                  click: () => {
                    bozza.scrive = !bozza.scrive;
                    disegna();
                    $('#lib')?.focus();
                  },
                },
              },
              'Scrivi la tua',
              el('small', {}, s.jolly - scritte === 1 ? 'Te ne resta 1' : `Te ne restano ${s.jolly - scritte}`),
            )
          : null,
      ),
      s.cam && s.my == null
        ? el(
            'button',
            {
              class: 'btn cambiatutte',
              disabled: cambio ? '' : false,
              on: {
                click: () => {
                  bozza = {};
                  attesa = { t: 'voto', k: s.k, v: 'cambia', da: Date.now() };
                  manda({ t: 'voto', k: s.k, v: 'cambia' });
                  disegna();
                },
              },
            },
            cambio ? 'Arrivano le carte nuove…' : 'Cambia tutte le carte, una volta sola',
          )
        : null,
    ];
  },
});
