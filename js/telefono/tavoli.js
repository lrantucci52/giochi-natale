// Telefono: schermate con caselle e giochi che si muovono: cartelle della tombola, navi, tabellone del quiz, bomba.
const vibra = x => navigator.vibrate?.(x); // iPhone non lo permette: lì parla lo schermo
let ultimo = 0; // ultimo numero della tombola già annunciato
const griglia = (n, celle) =>
  el(
    'div',
    { class: 'mare', style: `--n:${n}` },
    el('i', {}),
    ...[...'ABCDEFGHIJ'.slice(0, n)].map(x => el('i', {}, x)),
    ...celle.flatMap((c, i) => (i % n ? [c] : [el('i', {}, String(i / n + 1)), c])),
  );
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
            { class: 's' },
            s.ora ? 'Dillo a tutti!' : s.w.length ? `Hai vinto: ${s.w.join(', ').toLowerCase()}` : 'I numeri si segnano da soli.',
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
  // mettere le navi: si tocca una nave, poi la casella dove spostarla
  flotta: s => {
    const lato = s.n,
      navi = (bozza.navi ||= s.navi.map(x => [...x])),
      k = (bozza.k ??= 0),
      cambia = nave => {
        if (
          !Flotta.libera(
            nave,
            navi.filter((_, i) => i !== k),
            lato,
          )
        )
          return false;
        navi[k] = nave;
        disegna();
        return true;
      },
      no = () => {
        vibra(80);
        bozza.no = 1;
        disegna();
        bozza.no = 0;
      },
      di = navi.map(x => Flotta.celle(x).map(([x, y]) => y * lato + x)),
      celle = Array.from({ length: lato * lato }, (_, i) => {
        const j = di.findIndex(c => c.includes(i));
        return el('button', {
          class: j < 0 ? 'o-' : j === k ? 'n ora' : 'n',
          'aria-label': Flotta.nome(i, lato) + (j < 0 ? '' : ', nave'),
          on: {
            click: () => {
              if (j >= 0 && j !== k) {
                bozza.k = j;
                return disegna();
              }
              const [, , n, v] = navi[k],
                x = i % lato,
                y = Math.floor(i / lato);
              // la nave parte da qui; se sborda, si accosta al bordo
              cambia([v ? x : Math.min(x, lato - n), v ? Math.min(y, lato - n) : y, n, v]) || no();
            },
          },
        });
      }),
      pronte = s.my && JSON.stringify(s.my) === JSON.stringify(navi);
    return [
      el('h1', {}, 'Metti le navi'),
      el(
        'p',
        { class: 's' },
        bozza.no ? 'Lì non ci sta: le navi non si toccano.' : 'Tocca una nave, poi la casella dove spostarla.',
      ),
      griglia(lato, celle),
      el(
        'div',
        { class: 'coppia' },
        el(
          'button',
          {
            class: 'btn',
            on: {
              click: () => {
                const [x, y, n, v] = navi[k];
                // gira sul posto, oppure nel punto libero più vicino
                const posti = [];
                for (let b = 0; b < lato; b++) for (let a = 0; a < lato; a++) posti.push([a, b, n, v ? 0 : 1]);
                posti.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
                posti.some(cambia) || no();
              },
            },
          },
          'Gira',
        ),
        el(
          'button',
          {
            class: 'btn',
            on: {
              click: () => {
                bozza.navi = Flotta.caso(lato, s.tipi);
                disegna();
              },
            },
          },
          'Mischia',
        ),
      ),
      el(
        'button',
        { class: 'btn pri', disabled: pronte ? '' : false, on: { click: () => rispondi(navi.map(x => [...x])) } },
        pronte ? 'Flotta pronta' : 'Vanno bene così',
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
      ),
      el(
        'button',
        { class: 'btn pri', disabled: c == null || s.my != null ? '' : false, on: { click: () => rispondi(c) } },
        c == null ? 'Tocca una casella' : `Spara in ${Flotta.nome(c, s.n)}`,
      ),
    ];
  },
  tabellone: s => [
    el('h1', {}, s.t),
    s.s ? el('p', { class: 's' }, s.s) : null,
    ...s.c.map(([n, f], j) =>
      el(
        'div',
        { class: 'riga' },
        n ? el('b', {}, n) : null,
        el(
          'div',
          { style: `--n:${s.val.length}` },
          ...s.val.map((v, i) =>
            f.includes(i)
              ? el('span', {})
              : el('button', { disabled: s.my != null ? '' : false, on: { click: () => rispondi(`${j}.${i}`) } }, String(v)),
          ),
        ),
      ),
    ),
  ],
  bomba: s => {
    m.className = 'c calda';
    if (bozza.b !== s.k) {
      bozza.b = s.k;
      vibra([120, 60, 120]);
    }
    return [
      el('p', { class: 's' }, 'Hai la bomba! Di’ ad alta voce'),
      el('p', { class: 'parola' }, s.t),
      ...pulsanti(s, 'grande pri'),
    ];
  },
  botto: s => {
    m.className = `c ${s.tu ? 'boom' : ''}`;
    if (bozza.b !== s.k) {
      bozza.b = s.k;
      if (s.tu) {
        vibra([500, 80, 300, 80, 700]);
        try {
          const ac = (V.ac ||= new AudioContext());
          ac.resume();
          botto(ac, ac.destination, 0.9);
        } catch {}
      }
    }
    return [el('p', { class: 'parola' }, 'BOOM!'), s.t ? el('p', { class: 's' }, s.t) : null];
  },
});
