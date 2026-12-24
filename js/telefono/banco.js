// Telefono: puntare con le fiches e giocare contro il banco (blackjack).
const Punta = { k: '', n: 0, L: [] };
// le fiches messe finora, una sull'altra: si toccano per toglierne una
const pilaMia = L =>
  L.length
    ? el(
        'button',
        {
          class: 'pilam',
          'aria-label': 'Togli l’ultima fiche',
          on: {
            click: () => {
              Punta.n -= Punta.L.pop();
              vibra(8);
              disegna();
            },
          },
        },
        ...L.slice(-10).map((v, i) => {
          const e = el('i', { style: `--i:${i}` });
          e.innerHTML = Fiches.svg(v);
          return e;
        }),
      )
    : el('p', { class: 'pilam vuota' }, 'Tocca le fiches');
Object.assign(V, {
  punta: s => {
    if (Punta.k !== s.k) Object.assign(Punta, { k: s.k, n: 0, L: [] });
    m.className = 'mia';
    const max = s.n[2],
      metti = L => {
        Punta.L = L;
        Punta.n = L.reduce((a, x) => a + x, 0);
        vibra(12);
        disegna();
      },
      sparita = Punta.via === s.k && Date.now() - Punta.da < 5000;
    return [
      el('div', { class: 'testam' }, el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null, tastoAiuto(s)),
      el(
        'div',
        { class: 'panno1' },
        pilaMia(Punta.L),
        el('b', { class: 'cifram' }, Punta.n || ''),
        el('small', {}, `Ti restano ${s.fi - Punta.n} fiches`),
      ),
      el(
        'div',
        { class: 'tagli' },
        ...s.ta.map(v => {
          const e = el('button', {
            'aria-label': `Aggiungi ${v}`,
            disabled: Punta.n + v > max ? '' : false,
            on: { click: () => metti([...Punta.L, v]) },
          });
          e.innerHTML = Fiches.svg(v);
          return e;
        }),
      ),
      el(
        'div',
        { class: 'tastim' },
        Punta.n
          ? el('button', { class: 'btn', on: { click: () => metti([]) } }, 'Togli tutto')
          : s.ul
            ? el('button', { class: 'btn', on: { click: () => metti(Fiches.conta(s.ul)) } }, `Come prima: ${s.ul}`)
            : null,
        el(
          'button',
          {
            class: 'btn pri',
            disabled: Punta.n < s.n[1] || sparita ? '' : false,
            on: {
              click: () => {
                Punta.via = s.k;
                Punta.da = Date.now();
                vibra(20);
                manda({ t: 'act', k: s.k, a: s.n[0], v: Punta.n });
                disegna();
                setTimeout(() => schermo.k === s.k && disegna(), 5100);
              },
            },
          },
          Punta.n ? `Punta ${Punta.n}` : 'Punta',
        ),
      ),
    ];
  },
  bj: s => {
    m.className = 'mia';
    const righe = Math.ceil(s.mn.length / 2),
      sotto = Math.max(0, Math.ceil((s.b?.length || 0) / 2) - 1) * 64 + (s.s ? (s.s.length > 36 ? 52 : 26) : 0),
      alta = Math.max(56, Math.min(210, (innerHeight - 418 - sotto - (righe - 1) * 80) / righe)),
      altaBanco = Math.max(58, Math.min(100, innerHeight * 0.115)),
      fila = (L, h) => {
        const w = Math.min(
          h * Francese.forma,
          (Math.min(innerWidth, 560) - 64) / (s.mn.length > 1 && L !== s.bn ? 2 : 1) / (1 + 0.44 * (L.length - 1)),
        );
        return el(
          'div',
          { class: 'filac', style: `--w:${w}px` },
          ...L.map(c => {
            const e = el('span', { class: 'faccina' });
            e.innerHTML = c < 0 ? Mazzo.dietro('f') : Mazzo.faccia(c, 'f');
            return e;
          }),
        );
      };
    return [
      el('div', { class: 'testam' }, el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null, tastoAiuto(s)),
      el('div', { class: 'panno1 bancom' }, el('p', {}, el('small', {}, 'Banco'), el('b', {}, s.bt)), fila(s.bn, altaBanco)),
      el(
        'div',
        { class: `manibj ${s.mn.length > 2 ? 'tante' : ''}` },
        ...s.mn.map(h =>
          el('div', { class: h.ora ? 'ora' : '' }, fila(h.c, alta), el('b', {}, h.t), el('small', {}, `Puntata ${h.b}`)),
        ),
      ),
      s.b?.length
        ? el('div', { class: `tastim ${s.b.length > 2 ? 'due' : ''}` }, ...pulsanti(s))
        : el('p', { class: 'f giocam' }, `Ti restano ${s.fi} fiches`),
    ];
  },
});
