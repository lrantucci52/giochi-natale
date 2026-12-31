// Telefono: disegno della pagina.
// la pagina che si vede: quando ne arriva un’altra si riparte dall’alto. Nelle partite a carte e alla lavagna la mossa dopo è la stessa pagina
let paginaOra = '';
const pagina = (s, vista) =>
  [
    vista,
    s.g?.[2],
    ['mano', 'bj', 'poker', 'tela', 'sintonia', 'lettere', 'tavoliere', 'frecce', 'buzzer'].includes(vista) ? '' : s.k,
    ['attesa', 'idea', 'comandi'].includes(vista) ? s.cm?.k.split('|', 9).join('|') : '',
  ].join();
const disegna = () => {
  const s = schermo;
  if (!s) return;
  rimandato = 0;
  davanti = s.k;
  if (nuovo && s.me && !s.err && !modifica) {
    modifica = 'avatar';
    // quello dell'ultima volta, oppure quello che ha assegnato la TV
    mioAv ||= Avatar.ok(io?.av) ? io.av : Avatar.ok(s.me.av) ? s.me.av : Avatar.caso();
    voce = Avatar.gruppo(mioAv[0]);
    manda({ t: 'av', v: mioAv });
  }
  const a = document.activeElement,
    f = a?.tagName === 'INPUT' && a.id,
    c = f && a.type === 'text' ? a.selectionStart : null;
  $('#h').replaceChildren(
    ...(s.me
      ? [
          el(
            'button',
            {
              'aria-label': 'Cambia nome e preferenze',
              on: {
                click: () => {
                  modifica = !modifica;
                  mioAv = null;
                  nuovo = false;
                  disegna();
                },
              },
            },
            av(s.me.n, s.me.id, s.me.av),
            s.me.per
              ? el('span', { class: 'per' }, s.me.n, el('small', {}, 'per ' + s.me.per))
              : el('span', { class: 'mio' }, s.me.n),
          ),
          // chi comanda: i pulsanti della TV si aprono anche mentre si vota o si scrive
          s.cm && (modifica === 'comandi' || ((cmBreve(s) || !['attesa', 'idea'].includes(s.v)) && !modifica))
            ? el(
                'button',
                {
                  class: 'apricm',
                  'aria-pressed': String(modifica === 'comandi'),
                  on: {
                    click: () => {
                      modifica = modifica === 'comandi' ? false : 'comandi';
                      disegna();
                    },
                  },
                },
                'Comandi',
              )
            : '',
          // le regole del gioco, sempre a portata di mano: prima e durante
          s.me.rg ? libretto() : '',
          el('span', { class: 'p' }, String(s.me.pts), el('span', {}, Math.abs(s.me.pts) === 1 ? ' punto' : ' punti')),
        ]
      : []),
  );
  m.className = '';
  if (modifica === 'regole' && !s.me?.rg) modifica = false;
  // non comanda più, o il telefono è in mano a un altro: si torna subito al gioco
  if (modifica === 'comandi' && !s.cm) modifica = false;
  const vista =
      s.err != null && s.v === 'nome'
        ? 'nome'
        : modifica && s.me
          ? modifica === true
            ? 'nome'
            : modifica === 'squadra' && !s.me.squadre
              ? 'nome'
              : modifica
          : s.v,
    parti = (V[vista] || V.attesa)(s).filter(Boolean);
  if (s.ruolo && !modifica)
    parti.splice(
      s.ruolo.su ? (vista === 'attesa' ? 3 : 2) : parti.length, // di notte sta sopra i nomi: prima si legge che cosa fare, poi si tocca
      0,
      s.ruolo.carta
        ? Coperta.piccola(s.ruolo)
        : el(
            'div',
            { class: `o ruolo ${s.ruolo.su ? 'su' : ''}` },
            ...(r => [r[1], r[0]])(tieni(s.ruolo, `Tieni premuto: ${s.ruolo.b || 'il mio ruolo'}`)).map(x => {
              if (x.className !== 'seg2') x.className = 'btn hold';
              return x;
            }),
          ),
    );
  if (s.tb && !modifica) Tavola.metti(parti, s);
  // chi comanda va avanti da qui, senza cercare il tasto dentro «Comandi»
  const vai = !modifica && Vai.barra(s);
  if (vai) parti.push(vai);
  const x = m.querySelector('.vaichi .cmg')?.scrollLeft || 0; // segnato un nome, la riga resta dov'era
  m.replaceChildren(...parti);
  if (vai) m.querySelectorAll('.vaichi .cmg').forEach(e => (e.scrollLeft = x));
  document.body.style.setProperty('--vai', `${vai ? vai.offsetHeight : 0}px`); // la missione segreta sta sopra la barra
  const p = pagina(s, vista);
  Cerca.mostra();
  if (p !== paginaOra && !(f && document.getElementById(f))) scrollTo(0, 0);
  paginaOra = p;
  Coperta.guarda(s);
  Fronte.guarda();
  document.body.classList.toggle('notte', !!s.notte && !modifica);
  if (s.g) document.body.style.setProperty('--g', s.g[1]);
  const tinta = s.g?.[1] || Tinte.CASA; // la stessa stanza che c’è in TV
  if (tinta !== Tema.tinta) {
    Tema.tinta = tinta;
    Tema.metti();
  }
  missione();
  if (vista === 'carte') m.classList.toggle('scorre', document.documentElement.scrollHeight > innerHeight + 4);
  if (f) {
    const n = document.getElementById(f);
    if (n) {
      n.focus({ preventScroll: true });
      if (c != null)
        try {
          n.setSelectionRange(c, c);
        } catch {}
    }
  }
};
// il tempo che si vede sulla TV: una riga sul bordo in alto che si accorcia, del colore del gioco, e negli ultimi cinque secondi diventa rossa
const tempo = ({ tm, g }) => {
  const e = $('#tm');
  e.hidden = !tm;
  if (tm && e.di === tm[0]) return;
  e.di = tm?.[0];
  if (!tm) return;
  const resta = (tm[0] - Date.now() - scarto) / 1000,
    // !important: vale anche con «Riduci movimento»
    style = `--g: ${g?.[1]}; animation: tm ${tm[1]}s linear ${resta - tm[1]}s both, tmfine .3s ${resta - 5}s both !important`;
  e.replaceChildren(el('i', { style }));
};
const chiediCodice = t => {
  m.className = '';
  m.replaceChildren(
    el('h1', {}, t),
    el('p', { class: 's' }, 'Inquadra il QR code sulla TV, oppure scrivi qui il codice che vedi sotto.'),
    modulo(
      'cod',
      {
        type: 'text',
        maxlength: 9,
        placeholder: 'Codice',
        autocapitalize: 'characters',
        autocomplete: 'off',
        'aria-label': 'Codice',
      },
      'Entra',
      v => {
        const pagina = (dentro ? parent : self).location;
        pagina.hash = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
        pagina.reload();
      },
    ),
  );
};
