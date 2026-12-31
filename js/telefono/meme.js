// Telefono: Che meme!. La battuta sopra la foto o in più caselle dentro la foto, da spostare col dito; e la scelta tra sei foto.
// le proporzioni, e da dove si guarda se una parte è vuota
const fotoStile = f => `--r:${(f.w / f.h).toFixed(3)}${f.p == null ? '' : `;object-position:${f.p}`}`;
// la foto da riempire: resta la stessa finché non cambia, così non lampeggia
let quadro = null;
const quadroDi = f => {
  if (quadro?.src === f.src) return quadro;
  const i = el('img', {
    src: f.src,
    alt: f.t,
    style: f.p ? `object-position:${f.p}` : '',
    referrerpolicy: 'no-referrer',
    draggable: 'false',
  });
  quadro = { src: f.src, i, rotta: false };
  // se non si carica si guarda quella sulla TV
  i.addEventListener('error', () => {
    quadro.rotta = true;
    i.hidden = true;
  });
  return quadro;
};
// dove nascono le caselle aggiunte: in basso, in alto, poi al centro
const NUOVE = [
  [4, 80, 92, 18, 'b', 0, ''],
  [4, 2, 92, 18, 'b', 0, ''],
  [15, 38, 70, 24, 'b', 0, ''],
  [25, 55, 50, 18, 'b', 0, ''],
];
// il meme finito, da guardare: la battuta sopra e le scritte al loro posto
const memeIntero = (f, v) => {
  const { t = '', b = [] } = typeof v === 'string' ? { t: v } : v || {};
  return el(
    'figure',
    { class: 'tbmeme' },
    t ? el('p', { class: 'sopra' }, t) : null,
    el(
      'div',
      { class: 'istantanea', style: `--r:${(f.w / f.h).toFixed(3)}` },
      el('img', { src: f.src, alt: f.t, style: f.p ? `object-position:${f.p}` : '', referrerpolicy: 'no-referrer' }),
      ...b.map(q => {
        const { f: h, righe } = Scritte.adatta(q[6], q, f.w / f.h);
        return el('span', { class: `scritta ${q[4]}`, style: Scritte.stile(q, h) }, righe.join('\n'));
      }),
    ),
  );
};
// chiedere un'altra foto, o ripensarci: la TV la cambia quando lo chiede metà dei telefoni
const mandaSalto = () => {
  salto.da = Date.now();
  manda({ t: 'voto', k: 'salta' + salto.k, v: salto.v });
};
const saltaFoto = s => {
  vibra(10);
  salto = { k: s.k, v: !s.salta, da: 0 };
  schermo = { ...schermo, salta: salto.v };
  mandaSalto();
  disegna();
};
// B = { t: la battuta sopra la foto, b: le caselle, su: quale si scrive (-1 quella sopra) }
const battuta = s => {
  if (bozza.m) return bozza.m;
  const { t = '', b = [] } = s.my || {},
    vuote = s.my ? b.map(q => [...q]) : Scritte.vuote(s.foto.b);
  return (bozza.m = { t, b: vuote, su: !t && vuote.length ? 0 : -1 });
};
const casella = (s, k) => {
  const B = battuta(s),
    r = s.foto.w / s.foto.h,
    q = B.b[k],
    e = el('button', { type: 'button' });
  const scrivi = () => {
      const { f, righe } = Scritte.adatta(q[6] || `Scritta ${k + 1}`, q, r);
      e.className = `scritta ${q[4]} ${B.su === k ? 'scelta' : ''} ${q[6] ? '' : 'vuota'}`;
      e.style.cssText = Scritte.stile(q, q[6] ? f : Math.min(f, 6));
      e.textContent = righe.join('\n');
      e.setAttribute('aria-label', `Scritta ${k + 1}: ${q[6] || 'vuota'}. Si sposta con il dito o con le frecce`);
    },
    sposta = (x, y) => {
      q[0] = Math.round(Math.min(100 - q[2], Math.max(0, x)));
      q[1] = Math.round(Math.min(100 - q[3], Math.max(0, y)));
      scrivi();
    };
  let da = null,
    mossa = false;
  e.addEventListener('pointerdown', ev => {
    if (da) return;
    const F = e.parentElement.getBoundingClientRect();
    da = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, q0: q[0], q1: q[1], w: F.width, h: F.height };
    mossa = false;
    e.setPointerCapture?.(ev.pointerId);
  });
  e.addEventListener('pointermove', ev => {
    if (da?.id !== ev.pointerId) return;
    const dx = ev.clientX - da.x,
      dy = ev.clientY - da.y;
    if (!mossa && Math.hypot(dx, dy) < 6) return;
    if (!mossa) vibra(8);
    mossa = true;
    sposta(da.q0 + (dx / da.w) * 100, da.q1 + (dy / da.h) * 100);
  });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, () => (da = null));
  e.addEventListener('click', () => scegliScritta(s, k, !mossa));
  e.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[ev.key];
    if (!d) return;
    ev.preventDefault();
    sposta(q[0] + d[0], q[1] + d[1]);
  });
  scrivi();
  return Object.assign(e, { scrivi });
};
const scegliScritta = (s, k, fuoco = true) => {
  battuta(s).su = k;
  disegna();
  if (fuoco) document.getElementById('txt')?.focus({ preventScroll: true });
};
// più grande o più piccola, restando al suo posto e dentro la foto
const ingrandisci = (q, x) => {
  const l = Math.min(100, Math.max(14, Math.round(q[2] * x))),
    a = Math.min(100, Math.max(7, Math.round(q[3] * x)));
  q[0] = Math.round(Math.min(100 - l, Math.max(0, q[0] + (q[2] - l) / 2)));
  q[1] = Math.round(Math.min(100 - a, Math.max(0, q[1] + (q[3] - a) / 2)));
  q[2] = l;
  q[3] = a;
};
Object.assign(V, {
  meme: s => {
    const B = battuta(s),
      f = s.foto,
      Q = quadroDi(f);
    if (B.su >= B.b.length) B.su = B.b.length - 1;
    const q = B.b[B.su],
      caselle = B.b.map((_, k) => casella(s, k)),
      sopra = el('p', { class: 'sopra' }, B.t),
      manda = el('button', { class: 'btn pri' }, s.my ? 'Cambia battuta' : 'Invia'),
      pieno = () => !!Scritte.pulisci(B),
      accendi = () => (manda.disabled = !pieno()),
      tasto = (a, scritta, click, piu = {}) => el('button', { type: 'button', 'aria-label': a, on: { click }, ...piu }, scritta),
      cambia = fai => () => {
        vibra(8);
        fai();
        disegna();
      };
    sopra.hidden = !B.t;
    const i = el('input', {
      id: 'txt',
      type: 'text',
      autocomplete: 'off',
      maxlength: q ? Scritte.lettere(q, f.w / f.h) : Scritte.SOPRA,
      placeholder: q ? `Scritta ${B.su + 1}` : 'La tua battuta',
      'aria-label': q ? `Scritta ${B.su + 1} dentro la foto` : 'La battuta sopra la foto',
      on: {
        input: () => {
          if (q) {
            q[6] = i.value;
            caselle[B.su].scrivi();
          } else {
            B.t = i.value;
            sopra.textContent = B.t;
            sopra.hidden = !B.t.trim();
          }
          accendi();
        },
        // Invio sulla tastiera passa alla prossima casella vuota; quando sono piene manda
        keydown: e => {
          const dopo = B.b.findIndex((x, k) => k > B.su && !x[6].trim());
          if (e.key !== 'Enter' || !q || dopo < 0) return;
          e.preventDefault();
          scegliScritta(s, dopo);
        },
      },
    });
    i.value = q ? q[6] : B.t;
    accendi();
    return [
      el(
        'div',
        { class: 'testata' },
        el('h1', { class: 'corto' }, s.t),
        s.salta == null
          ? null
          : el('button', { class: 'salta', 'aria-pressed': String(s.salta), on: { click: () => saltaFoto(s) } }, 'Altra foto'),
      ),
      s.salta ? el('p', { class: 's nota', role: 'status' }, 'Cambia se la chiede metà di voi.') : null,
      el(
        'div',
        { class: `quadro ${Q.rotta ? 'rotta' : ''}` },
        sopra,
        el('div', { class: 'istantanea', style: `--r:${(f.w / f.h).toFixed(3)}` }, Q.i, ...caselle),
      ),
      Q.rotta ? el('p', { class: 's' }, 'Qui la foto non si vede: guardala sulla TV.') : null,
      el(
        'form',
        {
          class: 'o battuta',
          on: {
            submit: e => {
              e.preventDefault();
              const v = Scritte.pulisci(B);
              if (!v) return;
              i.blur();
              rispondi(v);
            },
          },
        },
        i,
        el(
          'div',
          { class: 'schede', role: 'group', 'aria-label': 'Dove scrivi' },
          tasto('Sopra la foto', 'Sopra', () => scegliScritta(s, -1), { 'aria-pressed': B.su < 0 }),
          ...B.b.map((_, k) =>
            tasto(`Scritta ${k + 1} dentro la foto`, String(k + 1), () => scegliScritta(s, k), { 'aria-pressed': B.su === k }),
          ),
          B.b.length < Scritte.MAX
            ? tasto(
                'Aggiungi una scritta dentro la foto',
                B.b.length ? '+' : '+ Nella foto',
                () => {
                  // la prima libera tra le posizioni pronte
                  const n = NUOVE.find(x => !B.b.some(y => Math.abs(x[1] - y[1]) < 12)) || NUOVE.at(-1);
                  B.b.push([...n]);
                  scegliScritta(s, B.b.length - 1);
                },
                { class: 'piu' },
              )
            : null,
        ),
        q
          ? el(
              'div',
              { class: 'schede attrezzi', role: 'group', 'aria-label': 'Aspetto della scritta' },
              tasto(
                'Più piccola',
                'A−',
                cambia(() => ingrandisci(q, 0.84)),
              ),
              tasto(
                'Più grande',
                'A+',
                cambia(() => ingrandisci(q, 1.2)),
              ),
              tasto(
                q[4] === 'n' ? 'Scritta bianca' : 'Scritta nera',
                q[4] === 'n' ? 'Bianca' : 'Nera',
                cambia(() => (q[4] = q[4] === 'n' ? 'b' : 'n')),
              ),
              tasto(
                'Togli questa scritta',
                'Togli',
                cambia(() => {
                  B.b.splice(B.su, 1);
                  B.su = Math.min(B.su, B.b.length - 1);
                }),
              ),
            )
          : null,
        manda,
      ),
      s.my
        ? inviato('Inviata! Puoi ancora cambiarla.')
        : q
          ? el('p', { class: 's nota' }, 'Le scritte si spostano col dito.')
          : null,
    ];
  },
  provini: s => [
    el('h1', {}, 'Scegli la foto'),
    el('p', { class: 's' }, 'Tutti dovranno scriverci una battuta.'),
    el(
      'div',
      { class: 'provini' },
      ...s.o.map(([k, f]) =>
        el(
          'button',
          {
            'aria-label': f.t,
            'aria-pressed': bozza.k === k,
            on: {
              click: () => {
                vibra(10);
                bozza.k = k;
                disegna();
              },
            },
          },
          el('img', { src: f.src, alt: '', style: fotoStile(f), referrerpolicy: 'no-referrer' }),
        ),
      ),
    ),
    s.altre ? el('button', { class: 'btn', on: { click: () => rispondi('altre') } }, 'Altre sei') : null,
    el(
      'button',
      { class: 'btn pri sotto', disabled: bozza.k == null || attesa ? '' : false, on: { click: () => rispondi(bozza.k) } },
      bozza.k == null ? 'Tocca una foto' : 'Questa',
    ),
  ],
});
