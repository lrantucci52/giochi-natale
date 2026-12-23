// Telefono: segreto da tenere premuto, moduli, punto «i».
const tieni = (s, testo) => {
  // il segreto è visibile solo mentre si tiene premuto
  const box = el('div', { class: 'seg2' }, el('span', { class: 's' }, 'Nascosto')),
    b = el('button', { class: 'btn pri hold' }, testo);
  const on = e => {
      e.preventDefault();
      premuto = true;
      box.replaceChildren(
        s.l ? el('span', { class: 's' }, s.l) : '',
        s.w ? el('b', {}, s.w) : '',
        s.gr
          ? griglia(
              s.gr[0],
              [...s.gr[1]].map(x => el('span', { class: x === '.' ? 'o-' : x })),
            )
          : '',
        s.d ? el('span', { class: 's' }, s.d) : '',
      );
    },
    off = () => {
      if (!premuto) return;
      premuto = false;
      box.replaceChildren(el('span', { class: 's' }, 'Nascosto'));
      s.fatto?.();
    };
  b.addEventListener('pointerdown', e => {
    b.setPointerCapture?.(e.pointerId);
    on(e);
  });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(x, off);
  b.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') on(e);
  });
  b.addEventListener('keyup', off);
  b.addEventListener('contextmenu', e => e.preventDefault());
  return [box, b];
};
const modulo = (id, a, testo, invia, altro) => {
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
    i,
    altro || null,
    el('button', { class: 'btn pri' }, testo),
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
