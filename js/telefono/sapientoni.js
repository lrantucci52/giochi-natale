// Telefono: Jeopardy. Lo stesso tabellone della TV e la domanda aperta: chi è di turno tocca, gli altri seguono.
Object.assign(V, {
  // s.val i valori delle righe, s.c le colonne [categoria, caselle già usate], s.no non tocca a me
  tabellone: s => {
    m.className = 'largo';
    const nomi = s.c.some(([n]) => n);
    return [
      el('div', { class: 'qtesta' }, el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null),
      el(
        'div',
        { class: `tabq ${s.no ? 'guarda' : ''} ${nomi ? '' : 'miste'}`, style: `--n:${s.c.length};--r:${s.val.length}` },
        ...(nomi ? s.c.map(([n]) => el('b', { class: n.length > 14 ? 'lungo' : '' }, n)) : []),
        ...s.val.flatMap((v, i) =>
          s.c.map(([n, f], j) =>
            f.includes(i)
              ? el('span', {})
              : el(
                  s.no ? 'i' : 'button',
                  s.no
                    ? {}
                    : {
                        'aria-label': `${n || `Colonna ${j + 1}`} da ${v}`,
                        disabled: s.my != null ? '' : false,
                        on: {
                          click: e => {
                            e.currentTarget.classList.add('presa');
                            vibra(15);
                            rispondi(`${j}.${i}`);
                          },
                        },
                      },
                  String(v),
                ),
          ),
        ),
      ),
      nomi ? el('p', { class: 's gira' }, 'Gira il telefono per vederlo più grande') : null,
    ];
  },
  // s.cat la categoria e il valore, s.t la domanda, s.w la risposta quando c'è, s.s chi risponde o com'è andata
  domanda: s => {
    m.className = 'c';
    return [
      el('p', { class: 'catq' }, s.cat),
      el('p', { class: `parola lunga ${s.w ? 'gia' : ''}` }, s.t),
      s.w ? el('p', { class: 'parola', style: `--n:${largaParola(s.w)}` }, s.w) : null,
      s.s ? el('p', { class: 's' }, s.s) : null,
      s.b ? el('div', { class: 'due2t' }, ...pulsanti(s)) : null,
    ];
  },
});
