// Telefono: Binario morto (regole: js/giochi/binari.js). Il capitano tocca una carta, la legge e la gioca; i compagni la propongono con una
// nota; chi guida il treno tira la leva. I due binari si vedono anche qui, uno accanto all'altro.
const Binari = {
  scelta: null, // la carta aperta: { k la schermata, g la carta, su dove va, di chi la propone }
  leva: null, // chi guida ha toccato un binario e deve confermare: [k, quale]
  figura(d, cattivo) {
    const e = el('span', { class: 'binfig' });
    if (d) e.innerHTML = Passeggeri.svg(d, cattivo);
    else e.innerHTML = ico('pencil-line');
    return e;
  },
  apri(x) {
    Binari.scelta = x;
    bozza.binN = '';
    disegna();
  },
  // [testo, disegno, cattivo, modifiche, nuova]; tocca(binario, posto) nella fase delle modifiche
  tracce: (tr, { giu = null, tocca, su } = {}) =>
    el(
      'section',
      { class: `bintr ${tocca ? 'scegli' : ''}` },
      ...tr.map((L, a) =>
        el(
          'div',
          { class: `l${a} ${giu === a ? 'giu' : ''}` },
          el('h2', {}, `Binario ${Passeggeri.BIN[a]}`),
          ...L.map(([t, d, c, mod, nuova], b) =>
            el(
              tocca ? 'button' : 'div',
              {
                class: `binpz ${c ? 'col' : ''} ${nuova ? 'fresco' : ''}`,
                ...(tocca ? { 'aria-pressed': su === `${a},${b}`, on: { click: () => tocca(a, b) } } : {}),
              },
              Binari.figura(d, c),
              el('b', {}, t),
              ...mod.map(x => el('small', {}, x)),
            ),
          ),
        ),
      ),
    ),
  dove: (s, su) => (su && s.tr[su[0]]?.[su[1]] ? `su «${s.tr[su[0]][su[1]][0]}»` : ''),
  // la mini scheda: la carta in grande, dove va e il tasto
  scheda(s) {
    const x = Binari.scelta,
      chiudi = () => {
        Binari.scelta = null;
        disegna();
      },
      pr = x.di && (s.pr || []).find(p => p[0][1] === x.di),
      c = pr ? pr[1] : s.c.find(y => y[0] === x.g);
    if (!c) return (Binari.scelta = null);
    const mod = s.fa === 'mod',
      su = x.su ?? (pr && pr[2]) ?? null,
      manca = mod && !su,
      nota = el('input', {
        id: 'binN',
        type: 'text',
        maxlength: Proposte.NOTA,
        placeholder: 'Una nota, se vuoi',
        autocomplete: 'off',
        enterkeyhint: 'done',
        'aria-label': 'Una nota per chi gioca',
        on: { input: () => (bozza.binN = nota.value) },
      });
    nota.value = bozza.binN || '';
    return Proposte.foglio(
      chiudi,
      pr
        ? el(
            'div',
            { class: 'prchi' },
            av(...pr[0]),
            el('span', {}, el('b', {}, `${pr[0][0]} propone`), pr[3] ? el('q', {}, pr[3]) : null),
          )
        : null,
      el(
        'div',
        { class: `bincg ${c[3] ? 'col' : ''} ${mod ? 'mod' : ''}` },
        mod ? null : Binari.figura(c[2], c[3]),
        el('b', {}, c[1]),
      ),
      mod ? el('p', { class: 's' }, 'A chi la dai?') : null,
      mod
        ? Binari.tracce(s.tr, {
            su: su?.join(),
            tocca: (a, b) => {
              Binari.scelta = { ...x, su: [a, b] };
              disegna();
            },
          })
        : null,
      s.capo ? null : nota,
      el(
        'button',
        {
          class: 'btn pri',
          disabled: manca ? '' : false,
          on: {
            click: () => {
              vibra(15);
              const v = { g: c[0], su: mod ? su : null, n: s.capo ? '' : nota.value.replace(/\s+/g, ' ').trim() };
              nota.blur();
              Binari.scelta = null;
              rispondi(v);
            },
          },
        },
        manca ? 'Scegli a chi darla' : s.capo ? 'Gioca questa' : `Proponi a ${s.a}`,
      ),
    );
  },
  carta: (s, c) =>
    el(
      'button',
      {
        class: `bincarta ${c[3] ? 'col' : ''} ${s.fa === 'mod' ? 'mod' : ''}`,
        'aria-pressed': s.my?.g === c[0],
        on: { click: () => Binari.apri({ k: s.k, g: c[0] }) },
      },
      s.fa === 'mod' ? null : Binari.figura(c[2], c[3]),
      el('b', {}, c[1]),
    ),
  // tirare la leva: due tocchi, perché non si torna indietro
  tasti(s) {
    const su = Binari.leva?.[0] === s.k ? Binari.leva[1] : null;
    if (su == null)
      return el(
        'div',
        { class: 'binleva' },
        ...s.b.map(([, v, l], a) =>
          el(
            'button',
            {
              class: `btn l${a}`,
              on: {
                click: () => {
                  Binari.leva = [s.k, v];
                  vibra(10);
                  disegna();
                },
              },
            },
            l,
          ),
        ),
      );
    return el(
      'div',
      { class: 'binleva conf' },
      el('p', { class: 's' }, `Il treno passa sul binario ${Passeggeri.BIN[su]}: chi è di quella squadra finisce sotto.`),
      el(
        'button',
        {
          class: `btn l${su}`,
          on: {
            click: e => {
              e.currentTarget.disabled = true;
              vibra(60);
              manda({ t: 'act', k: s.k, a: 'binL', v: su });
              Binari.leva = null;
            },
          },
        },
        'Tira la leva',
      ),
      el(
        'button',
        {
          class: 'btn',
          on: {
            click: () => {
              Binari.leva = null;
              disegna();
            },
          },
        },
        'Ci ripenso',
      ),
    );
  },
};
V.binari = s => {
  if (Binari.scelta && Binari.scelta.k !== s.k) Binari.scelta = null;
  m.className = 'binm';
  const mia = s.my && s.c?.find(c => c[0] === s.my.g),
    piena = s.capo || !mia; // dopo aver proposto si vede la propria proposta, e sotto le altre carte
  return [
    s.sq == null
      ? null
      : el('p', { class: `binmia l${s.sq}` }, `Squadra ${Passeggeri.SQ[s.sq].toLowerCase()}${s.per ? `, gioca ${s.per}` : ''}`),
    el('h1', {}, s.t),
    s.s && piena ? el('p', { class: 's' }, s.s) : null,
    s.capo && s.my ? el('p', { class: 'f', role: 'status' }, 'Invio…') : null,
    !piena
      ? el(
          'section',
          { class: 'prgruppo' },
          el('h2', {}, `Hai proposto a ${s.a}`),
          Proposte.riga([s.me.n, s.me.id, s.me.av], [mia[1], Binari.dove(s, s.my.su)].filter(Boolean).join(' '), s.my.n),
        )
      : null,
    s.leva ? Binari.tasti(s) : null,
    !piena ? el('p', { class: 's' }, 'Puoi cambiarla finché non si gioca.') : null,
    s.c ? el('div', { class: 'bincarte' }, ...s.c.map(c => Binari.carta(s, c))) : null,
    s.capo && !s.soli
      ? Proposte.gruppo(
          s.pr.map(p =>
            Proposte.riga(p[0], [p[1][1], Binari.dove(s, p[2])].filter(Boolean).join(' '), p[3], () =>
              Binari.apri({ k: s.k, di: p[0][1] }),
            ),
          ),
          'Ancora nessuna: arrivano qui.',
        )
      : null,
    s.tr?.some(L => L.length) ? Binari.tracce(s.tr) : null,
    Binari.scelta ? Binari.scheda(s) || null : null,
  ];
};
Tavola.righe.binari = (tr, giu) => Binari.tracce(tr, { giu });
