// La carta segreta: coperta è uguale per tutti, un tocco la apre in grande e la gira, un altro la ricopre.
// Si usa aggiungendo carta: 1 a un segreto (v: 'segreto') o a un ruolo. Campi, tutti facoltativi tranne w:
//   w il segreto, l una riga piccola sopra, d una sotto, fig la figura di un ruolo di Lupus (se no la carta ha solo la scritta),
//   gr una griglia, p [[titolo, testo]] che cosa sapere adesso, i oppure es [[titolo, testo]] quello che si legge con la «i»,
//   atti [[valore, scritta]] le scelte da fare sulla carta (my quelle fatte, ok il tasto per finire), b come si chiama la carta,
//   ck cambia quando cambia il momento: la carta si ricopre. ic l'icona del dorso.
// Si ricopre da sola anche dopo 40 secondi senza toccarla e quando si mette via il telefono.
const Coperta = {
  su: null, // quale carta è aperta
  spiega: false,
  fatto: '',
  via: 0,
  poi: null, // che cosa fare quando si ricopre
  chiave: s => `${s.ck || s.k || ''}|${s.w}`,
  svg(html, c = 'figura') {
    const e = el('span', { class: c });
    e.innerHTML = html;
    return e;
  },
  figura: k => Coperta.svg(CartaR.ruolo(k)),
  dorso: s =>
    Coperta.svg(CartaR.dorso(s.fig || !schermo?.g ? undefined : scuro(schermo.g[1]), s.ic || schermo?.g?.[0] || 'moon')),
  // nella pagina: la carta coperta, da toccare
  piccola: s =>
    el(
      'button',
      { class: `copre ${s.su ? 'su' : ''}`, on: { click: () => Coperta.apri(s) } },
      Coperta.dorso(s),
      el('span', {}, el('b', {}, s.b || 'La tua carta'), el('small', {}, 'Toccala per girarla')),
    ),
  // la schermata in cui si guarda il segreto la prima volta. Se il telefono è di un altro, si conferma prima di ridarlo
  pagina(s) {
    m.className = 'c';
    const passa = !!s.s,
      vista = s.my || Coperta.fatto === s.k;
    return [
      el('h1', {}, s.t),
      el(
        'p',
        { class: 's' },
        s.s || (vista ? 'Puoi rigirarla quando vuoi. Poi guarda la TV.' : 'È coperta: girala senza farla vedere agli altri.'),
      ),
      el(
        'button',
        {
          class: 'copre grande',
          'aria-label': 'Gira la carta',
          on: {
            click: () =>
              Coperta.apri(s, () => {
                if (schermo.k !== s.k) return; // si è già andati avanti
                Coperta.fatto = s.k;
                if (!passa && !s.my) rispondi(true);
                else disegna();
              }),
          },
        },
        Coperta.dorso(s),
        el('b', {}, 'Tocca per girarla'),
      ),
      passa
        ? el('button', { class: 'btn pri', disabled: vista ? false : '', on: { click: () => rispondi(true) } }, 'Ho visto')
        : null,
    ];
  },
  apri(s, poi) {
    Coperta.su = Coperta.chiave(s);
    Coperta.poi = poi;
    Coperta.spiega = false;
    vibra(12);
    const e = el('div', {
      id: 'cartona',
      class: 'cartona',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': s.b || 'La tua carta',
    });
    // un tocco dove non ci sono pulsanti ricopre la carta
    e.addEventListener('click', x => !x.target.closest('button') && Coperta.chiudi());
    e.addEventListener('pointerdown', Coperta.aspetta);
    $('#cartona')?.remove();
    document.body.append(e);
    Coperta.riempi(s);
    e.querySelector('.rigira').focus({ preventScroll: true });
    Coperta.aspetta();
  },
  aspetta() {
    clearTimeout(Coperta.via);
    Coperta.via = setTimeout(() => Coperta.chiudi(), 40000);
  },
  chiudi(subito) {
    const e = $('#cartona'),
      poi = Coperta.poi;
    clearTimeout(Coperta.via);
    Coperta.su = Coperta.poi = null;
    if (!e || e.classList.contains('via')) return;
    e.id = '';
    e.classList.add('via');
    e.querySelectorAll('.sotto-c,.rigira,.squadra').forEach(x => (x.style.visibility = 'hidden')); // svanisce solo la carta
    setTimeout(() => e.remove(), subito ? 0 : 260);
    poi?.();
  },
  // la pagina si è aggiornata: la carta aperta mostra le novità, oppure si ricopre se il momento è passato
  guarda(s) {
    if (!Coperta.su) return;
    const c = s.v === 'segreto' && s.carta ? s : s.ruolo?.carta ? s.ruolo : null;
    if (!c || Coperta.chiave(c) !== Coperta.su || modifica) return Coperta.chiudi(true);
    Coperta.riempi(c);
  },
  riempi(s) {
    const e = $('#cartona'),
      prima = e.childElementCount,
      righe = L => L.map(([t, x]) => el('p', {}, el('b', {}, t), x)),
      es = s.es && Array.isArray(s.es[0]) ? s.es : s.i ? [['Che cosa vuol dire', s.i]] : null,
      sel = s.my || [],
      y = e.querySelector('.sotto-c')?.scrollTop || 0;
    const sotto = el(
      'div',
      { class: 'sotto-c' },
      Coperta.spiega && es
        ? el('div', { class: 'carta spiegata' }, ...righe(es))
        : el(
            'div',
            { class: 'carta' },
            s.d ? el('p', {}, s.d) : null,
            ...righe(s.p || []),
            s.atti
              ? el(
                  'div',
                  { class: 'atti' },
                  ...s.atti.map(([v, t]) =>
                    el(
                      'button',
                      {
                        'aria-pressed': sel.includes(v),
                        on: {
                          click: () => {
                            vibra(10);
                            s.my = sel.includes(v)
                              ? sel.filter(x => x !== v)
                              : [...sel.filter(x => (x === 'salva') !== (v === 'salva')), v]; // una pozione per tipo
                            rispondi(s.my);
                            Coperta.riempi(s);
                          },
                        },
                      },
                      t,
                    ),
                  ),
                  el(
                    'button',
                    {
                      class: 'btn pri',
                      on: {
                        click: () => {
                          manda({ t: 'visto', k: schermo.k });
                          Coperta.chiudi();
                        },
                      },
                    },
                    s.ok,
                  ),
                )
              : null,
          ),
    );
    if (prima) {
      e.querySelector('.sotto-c').replaceWith(sotto);
      e.querySelector('.inf')?.setAttribute('aria-expanded', Coperta.spiega);
      sotto.scrollTop = y;
      return;
    }
    const faccia = s.fig
      ? Coperta.figura(s.fig)
      : el(
          'div',
          { class: `faccia-w ${String(s.w).length > 16 ? 'lunga' : ''}` },
          s.l ? el('small', {}, s.l) : null,
          s.w ? el('b', {}, s.w) : null,
          s.gr
            ? griglia(
                s.gr[0],
                [...s.gr[1]].map(x => el('span', { class: x === '.' ? 'o-' : x })),
                (s.gr[2] || []).map((x, k) => [k, x]),
              )
            : null,
        );
    e.replaceChildren(
      el(
        'div',
        { class: 'rovescia on' },
        el('div', {}, Coperta.dorso(s)),
        el('div', { class: 'davanti' }, faccia),
        es
          ? el(
              'button',
              {
                class: 'inf',
                'aria-label': 'Spiegazione con un esempio',
                'aria-expanded': false,
                on: {
                  click: () => {
                    Coperta.spiega = !Coperta.spiega;
                    Coperta.riempi(s);
                    $('#cartona .sotto-c').scrollTop = 0;
                  },
                },
              },
              'i',
            )
          : '',
      ),
      s.fig ? el('p', { class: 'squadra' }, s.l) : '',
      sotto,
      el('button', { class: 'btn rigira', on: { click: () => Coperta.chiudi() } }, 'Ricopri la carta'),
    );
  },
};
// il colore del gioco, più scuro, per il dorso
const scuro = c =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(c.slice(i, i + 2), 16) * 0.5)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
document.addEventListener('visibilitychange', () => document.hidden && Coperta.chiudi(true));
addEventListener('keydown', e => e.key === 'Escape' && Coperta.chiudi());
