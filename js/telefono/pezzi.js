// Telefono: segreto da tenere premuto, moduli, punto «i».
const tieni = (s, testo) => {
  let visto = false; // «Ho visto» si accende dopo la parola, non dopo la spiegazione
  // il segreto è visibile solo mentre si tiene premuto
  const box = el('div', { class: 'seg2' }, el('span', { class: 's' }, 'Nascosto')),
    b = el('button', { class: 'btn pri hold' }, testo);
  // la «i» spiega la parola: anche lei si legge solo tenendo premuto, e da fuori è uguale per tutti
  const i =
    s.i &&
    el(
      'button',
      { class: 'btn hold spiega', 'aria-label': 'Tieni premuto per la spiegazione' },
      el('i', {}, 'i'),
      'Che cosa vuol dire?',
    );
  const spiega = e => {
    e.preventDefault();
    premuto = true;
    box.classList.add('on');
    box.replaceChildren(el('span', { class: 's' }, s.i));
  };
  const on = e => {
      e.preventDefault();
      premuto = visto = true;
      box.classList.add('on');
      if (box.closest('.ruolo')) {
        // il foglio si apre sopra la pagina, dalla parte opposta al dito: niente si sposta mentre si legge
        const r = b.getBoundingClientRect(),
          giu = r.top + r.bottom < innerHeight;
        box.style.cssText = giu
          ? `top:${r.bottom + 10}px;max-height:${innerHeight - r.bottom - 24}px`
          : `bottom:${innerHeight - r.top + 10}px;max-height:${r.top - 24}px`;
      }
      box.replaceChildren(
        s.l ? el('span', { class: 's' }, s.l) : '',
        s.w ? el('b', {}, s.w) : '',
        s.gr
          ? griglia(
              s.gr[0],
              [...s.gr[1]].map(x => el('span', { class: x === '.' ? 'o-' : x })),
              (s.gr[2] || []).map((x, k) => [k, x]),
            )
          : '',
        s.d ? el('span', { class: 's' }, s.d) : '',
        s.p ? el('div', { class: 'carta' }, ...s.p.map(([t, x]) => el('p', {}, el('b', {}, t), x))) : '',
      );
    },
    off = () => {
      if (!premuto) return;
      premuto = false;
      box.classList.remove('on');
      box.replaceChildren(el('span', { class: 's' }, 'Nascosto'));
      if (visto) s.fatto?.();
    };
  for (const [x, apri] of i
    ? [
        [b, on],
        [i, spiega],
      ]
    : [[b, on]]) {
    x.addEventListener('pointerdown', e => {
      x.setPointerCapture?.(e.pointerId);
      apri(e);
    });
    for (const y of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup']) x.addEventListener(y, off);
    x.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') apri(e);
    });
    x.addEventListener('contextmenu', e => e.preventDefault());
  }
  return i ? [box, b, i] : [box, b];
};
// con «unita» accanto al campo c'è che cosa si conta: i metri dopo il numero, «anno» prima
const modulo = (id, { unita, quieto, ...a }, testo, invia, altro) => {
  const i = el('input', { id, ...a, on: { input: () => (bozza[id] = i.value) } });
  i.value = bozza[id] ?? a.value ?? '';
  return el(
    'form',
    {
      class: 'o',
      on: {
        submit: e => {
          e.preventDefault();
          const v = i.value.trim();
          if (v) {
            i.blur();
            invia(v);
          }
        },
      },
    },
    unita ? el('label', { class: 'misura' + (unita === 'anno' ? ' prima' : '') }, i, el('span', {}, unita)) : i,
    altro || null,
    el('button', { class: quieto ? 'btn' : 'btn pri' }, testo),
  );
};
// una riga da scrivere con il pulsante di invio dentro, che si accende quando c'è qualcosa
const riga = ({ id, ...a }, invia) => {
  const i = el('input', { id, type: 'text', autocomplete: 'off', enterkeyhint: 'send', ...a }),
    b = el('button', { class: 'manda', 'aria-label': 'Manda' });
  b.innerHTML = ico('arrow-up');
  i.value = bozza[id] ?? '';
  b.disabled = !i.value.trim();
  i.addEventListener('input', () => {
    bozza[id] = i.value;
    b.disabled = !i.value.trim();
  });
  return el(
    'form',
    {
      class: 'riga3',
      on: {
        submit: e => {
          e.preventDefault();
          const v = i.value.trim();
          if (!v) return;
          i.blur();
          invia(v);
        },
      },
    },
    i,
    b,
  );
};
// «Che cosa fanno i ruoli?»: l'elenco dei ruoli di Lupus in partita, ognuno si tocca per la spiegazione. Uguale per tutti
const freccia = () => {
  const e = el('span', { class: 'freccia', 'aria-hidden': 'true' });
  e.innerHTML = ico('chevron-right');
  return e;
};
let ruoliOn = false,
  ruoloOn = '';
const ruoliView = L => {
  const tocca = f => ({
    click: () => {
      f();
      disegna();
    },
  });
  return el(
    'div',
    { class: 'ruoli' },
    el(
      'button',
      { class: 'btn', 'aria-expanded': ruoliOn, on: tocca(() => (ruoliOn = !ruoliOn)) },
      ruoliOn ? 'Chiudi l’elenco dei ruoli' : 'Che cosa fanno i ruoli?',
    ),
    ruoliOn &&
      el(
        'div',
        { class: 'lista' },
        ...L.map(k => {
          const x = RUOLI[k],
            on = ruoloOn === k;
          return el(
            'section',
            {},
            el(
              'button',
              { class: 'voceR', 'aria-expanded': on, on: tocca(() => (ruoloOn = on ? '' : k)) },
              Coperta.figura(k),
              el('span', {}, el('b', {}, x.n), el('small', {}, x.t)),
              freccia(),
            ),
            on &&
              el(
                'div',
                { class: 'carta' },
                ...[
                  ['Che cosa fa', x.b],
                  ['Per esempio', x.e],
                  ['Vince', x.v[0].toUpperCase() + x.v.slice(1) + '.'],
                ].map(([t, y]) => el('p', {}, el('b', {}, t), y)),
              ),
          );
        }),
      ),
  );
};
const inviato = s => el('p', { class: 'f', role: 'status' }, attesa ? 'Invio…' : s || 'Inviato. Puoi ancora cambiare idea.');
const info = s => {
  if (!s.es) return [];
  const k = s.k + (s.sp || ''),
    on = aperto === k;
  return [
    el(
      'button',
      {
        class: 'inf',
        'aria-expanded': on,
        'aria-label': on ? 'Nascondi gli esempi' : 'Mostra un esempio',
        on: {
          click: () => {
            aperto = on ? null : k;
            disegna();
          },
        },
      },
      'i',
    ),
    on ? el('div', { class: 'es' }, el('b', {}, 'Per esempio'), ...s.es.map(x => el('p', {}, x))) : null,
  ];
};
