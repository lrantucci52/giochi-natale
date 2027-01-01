// Telefono, serata senza TV: le cose di tutti che di solito si vedono sulla TV (che righe sono: js/tv/tavola.js).
const Tavola = {
  facce: L => el('div', { class: 'tbfacce' }, ...L.map(([n, i, a]) => el('span', {}, av(n, i, a), n))),
  // un testo con le parti in grassetto
  frase: t => t.split(/\u0002|\u0003/).map((x, k) => (k % 2 ? el('b', {}, x) : x)),
  tanti: L => L.map(r => Tavola.righe[r[0]](...r.slice(1))),
  righe: {
    su: t => el('p', { class: 'tbsu' }, t),
    t: t => el('p', { class: `tbt ${t.length > 60 ? 'lunga' : /[\p{L}\p{N}]/u.test(t) ? '' : 'emo'}` }, ...Tavola.frase(t)),
    p: t => el('p', { class: 'tbp' }, ...Tavola.frase(t)),
    m: t => el('p', { class: 's' }, ...Tavola.frase(t)),
    h: t => el('h2', { class: 'tbh' }, t),
    chi: (t, L) =>
      t
        ? el('section', { class: 'tb' }, el('h2', {}, t), Tavola.facce(L))
        : L.length < 3
          ? el('div', { class: 'tbvolti' }, ...L.map(([n, i, a]) => el('span', {}, av(n, i, a), el('b', {}, n))))
          : el('section', { class: 'tb' }, Tavola.facce(L)),
    ruoli: L =>
      el(
        'section',
        { class: 'tb tbruoli' },
        ...L.map(([c, [n, i, a]]) =>
          el('div', {}, i ? av(n, i, a) : null, el('span', {}, el('b', {}, n), el('small', {}, ...Tavola.frase(c)))),
        ),
      ),
    lati: L =>
      el(
        'section',
        { class: 'tb tblati' },
        ...L.map(([t, F]) =>
          el('div', {}, el('h2', {}, el('span', {}, ...Tavola.frase(t)), el('b', {}, String(F.length))), Tavola.facce(F)),
        ),
      ),
    voti: L => {
      const n = x => parseInt(x, 10) || 0,
        max = Math.max(1, ...L.map(x => n(x[1])));
      return el(
        'section',
        { class: 'tb tbvoti' },
        ...L.map(([t, v, F, si]) =>
          el(
            'div',
            { class: si ? 'si' : '' },
            F.length ? el('span', { class: 'tbmazzo' }, ...F.slice(0, 3).map(x => av(...x))) : null,
            el('span', {}, ...Tavola.frase(t)),
            el('b', {}, v),
            n(v) && !v.includes('º') ? el('i', { style: `width:${Math.round((n(v) / max) * 100)}%` }) : null,
          ),
        ),
      );
    },
    punti: L =>
      el(
        'section',
        { class: `tbpunti ${L.length > 2 ? 'tre' : ''} ${L.some(x => x[3]) ? '' : 'pari'}` },
        ...L.map(([n, p, c, su, nota]) =>
          el(
            'div',
            { class: su ? 'su' : '', style: `--h:${c}` },
            el('span', {}, n),
            el('b', {}, ...Tavola.frase(p)),
            nota ? el('small', {}, ...Tavola.frase(nota)) : null,
          ),
        ),
      ),
    cl: (L, t) =>
      el(
        'section',
        { class: 'tb' },
        t ? el('h2', {}, t) : null,
        el(
          'ol',
          {},
          ...L.map(([pos, n, i, a, x]) =>
            el(
              'li',
              { class: `${pos === 1 && x > 0 ? 'primo' : ''} ${i === schermo.me?.id ? 'io' : ''}` },
              el('b', {}, String(pos)),
              av(n, i, a),
              el('span', {}, n),
              el('b', {}, String(x)),
            ),
          ),
        ),
      ),
    vince: (t, n, F) =>
      el(
        'section',
        { class: 'tbvince' },
        el('img', { src: 'figure/coppa.svg', alt: '', width: 560, height: 420 }),
        el('p', { class: 's' }, ...Tavola.frase(t)),
        el('p', { class: 'tbt' }, ...Tavola.frase(n)),
        F.length > 1 ? Tavola.facce(F) : null,
      ),
    righe: L =>
      el(
        'section',
        { class: `tb tbrighe ${L.some(x => x[1].length > 26) ? 'lunghe' : ''}` },
        ...L.map(([f, t, su, nota]) =>
          el(
            'div',
            { class: ['', 'su', 'tocca'][su || 0] },
            f ? av(...f) : null,
            f ? el('span', {}, f[0], nota ? el('small', {}, nota) : null) : null,
            t ? el('b', {}, ...Tavola.frase(t)) : null,
          ),
        ),
      ),
    voci: L =>
      L.length < 2
        ? el('p', { class: 'tbp' }, ...Tavola.frase(L[0]))
        : el('section', { class: 'tb tbvoci' }, ...L.map(t => el('p', {}, ...Tavola.frase(t)))),
    // [[testo, sotto, 1 giusta 0 sbagliata]]
    esiti: L =>
      el(
        'section',
        { class: 'tb tbesiti' },
        ...L.map(([t, x, si]) =>
          el(
            'div',
            { class: si ? 'si' : 'no' },
            el('span', {}, t, x ? el('small', {}, x) : null),
            el('b', { 'aria-label': si ? 'Giusta' : 'Sbagliata' }, si ? '✓' : '✗'),
          ),
        ),
      ),
    passi: L =>
      el(
        'div',
        { class: 'tbpassi', role: 'img', 'aria-label': `${L.filter(x => x && x !== 'ora').length} su ${L.length}` },
        ...L.map(x => el('i', { class: x }, { si: '✓', no: '✗' }[x] || '')),
      ),
    tab: L =>
      el(
        'section',
        { class: 'tbtab' },
        ...L.map(([n, t, p, c]) =>
          el('div', { class: c }, t ? el('span', {}, t) : el('i', {}, String(n)), t ? el('b', {}, String(p)) : null),
        ),
      ),
    meme: (f, v) => memeIntero(f, v),
    mari: (n, L) =>
      el(
        'section',
        { class: `tbmari n${L.length}` },
        ...L.map(([nome, c, su, g, giu, ult]) =>
          el(
            'div',
            { class: su ? 'su' : '', style: `--h:${c}` },
            el('h2', {}, nome),
            griglia(
              n,
              [...g].map((x, i) => el('span', { class: `${x === '.' ? 'o-' : x} ${i === ult ? 'ult' : ''}` })),
              giu,
            ),
          ),
        ),
      ),
    facce: L =>
      el(
        'section',
        { class: 'tbscacchi' },
        ...L.map(([t, z, c, giu]) => persona(t, z, c, { class: `faccia ${giu ? 'giu' : ''}`, disabled: '' })),
      ),
    bersaglio: L => {
      const c = (Tavola.disco ||= el('canvas', { 'aria-hidden': 'true' }));
      if (!Tavola.dipinto) {
        Tavola.dipinto = 1;
        Bersaglio.dipingi(c, 680);
      }
      return el(
        'div',
        { class: 'tbbers' },
        c,
        ...L.map(([x, y]) => el('i', { style: `left:${50 + (x / 456) * 100}%;top:${50 - (y / 456) * 100}%` })),
      );
    },
    quadrante: (p, a, b, k, x) => {
      Viva.puntata(k, p);
      const e = (Viva.q.e = el('div', { class: 'tbquad' }));
      e.innerHTML = Quadrante.svg({ n: x ? p : Viva.ago.x, ...x });
      return el('section', { class: 'tbsint' }, e, el('p', {}, el('b', {}, a), el('b', {}, b)));
    },
    rulli: L =>
      el(
        'section',
        { class: 'tbrulli' },
        ...L.map(s => {
          const e = el('div', { class: s < 0 ? 'girando' : '' });
          e.innerHTML = s < 0 ? Slot.SIMBOLI.map((_, k) => Slot.figura(k)).join('') : Slot.figura(s);
          return e;
        }),
      ),
    ruota: (L, a, t) => Viva.ruota(L, a, t),
    dadi: (L, k) => Viva.dadi(L, k),
    gare: L =>
      el(
        'section',
        { class: 'tb tbgare' },
        ...L.map(([a, ca, b, cb, r, F]) =>
          el(
            'div',
            {},
            el('span', { style: `--h:${ca}` }, a),
            el('b', {}, r.join(' - ')),
            el('span', { style: `--h:${cb}` }, b),
            F.length ? el('span', { class: 'tbmazzo' }, ...F.slice(0, 6).map(x => av(...x))) : null,
          ),
        ),
      ),
    tela: k => Viva.vediTela(k),
    corsa: L => {
      requestAnimationFrame(Viva.muovi);
      return el(
        'section',
        { class: 'tbcorsa' },
        ...L.map(([n, c, k, F]) =>
          el(
            'div',
            { style: `--h:${c}` },
            el('p', {}, el('span', {}, n), el('span', { class: 'tbmazzo' }, ...F.slice(0, 5).map(x => av(...x)))),
            el('div', {}, el('i', {}, el('img', { src: `cavalli/${k - 1}.svg`, alt: '' })), el('b', {}, String(k))),
          ),
        ),
        el('p', { class: 'tbt tbcronaca', role: 'status' }, Viva.c?.t || 'Pronti…'),
      );
    },
    pista: (T, L) => {
      // a serpente, dal basso; l'arrivo occupa tutto il posto che resta nell'ultima fila
      const n = T.length,
        col = n > 30 ? 7 : 6,
        file = Math.ceil(n / col);
      return el(
        'section',
        { class: 'tbpista', style: `--col:${col}` },
        ...[...T].map((c, i) => {
          const r = Math.floor(i / col),
            x = ocaDaSegno(c),
            qui = L.filter(y => y[0] === i + 1),
            ult = i + 1 === n,
            da = r % 2 ? col - (i % col) : (i % col) + 1,
            e = el('div', {
              style: `--c:${ocaColore(x)};grid-row:${file - r};grid-column:${ult ? (r % 2 ? `1/${da + 1}` : `${da}/-1`) : da}`,
              class: ult ? 'meta' : '',
            });
          e.innerHTML = ico(ocaIcona(x));
          e.append(
            el('small', {}, String(i + 1)),
            ...qui.slice(0, 4).map(y => el('i', { class: y[3] ? 'su' : '', style: `--h:${y[2]}` }, y[1] ? av(...y[1]) : null)),
          );
          if (qui.length > 1) e.classList.add('tanti');
          return e;
        }),
      );
    },
    puntini: () => el('div', { class: 'tbpunt', 'aria-hidden': 'true' }, el('i'), el('i'), el('i')),
    timbro: (t, si) => el('p', { class: `timbrata ${si ? '' : 'no'}` }, ...Tavola.frase(t)),
    carta: L => el('section', { class: 'tbcarta' }, ...Tavola.tanti(L)),
  },
  // dentro la pagina: quello che sta in cima, e il resto prima dei pulsanti di chi comanda
  metti(parti, s) {
    const domande = (s.cm?.v || []).map(g => g.t), // chi comanda la legge già sopra i suoi tasti
      L = Tavola.tanti(s.tb.filter(r => r[0] !== 'su' && !domande.includes(r[1])));
    // chi aspetta guarda la partita: la figura e il nome del gioco lasciano il posto
    if (s.v === 'attesa' && s.g) {
      const via = parti.filter(e => e.matches?.('.disegno,.icona,.posto') || (e.matches?.('h1,.s') && !e.textContent));
      via.forEach(e => parti.splice(parti.indexOf(e), 1));
      m.className = 'tavola';
    }
    const q = parti.findIndex(e => e.matches?.('.cm,.qrinvito,.reaz,.ruolo,.copre'));
    parti.splice(q < 0 ? parti.length : q, 0, ...L);
    parti.unshift(...Tavola.tanti(s.tb.filter(r => r[0] === 'su')));
  },
};
// fuori dai giochi: far entrare gli altri. Finché si è soli il codice è già aperto
const invito = s => {
  const su = bozza.inv ?? s.inv < 2;
  return [
    el(
      'section',
      { class: 'qrinvito' },
      ...(su ? Invito.parti() : []),
      s.inv > 1 || !su
        ? el(
            'button',
            {
              class: `btn ${su ? 'sm2' : ''}`,
              on: {
                click: () => {
                  bozza.inv = !su;
                  disegna();
                },
              },
            },
            su ? 'Chiudi il codice' : 'Fai entrare gli amici',
          )
        : null,
    ),
  ];
};
