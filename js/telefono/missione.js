// Telefono: la sfida segreta. Sta sopra a tutto, ma si apre da sola solo quando non c'è altro da fare.
let misAperta = false, // il foglio è aperto
  misParola = false, // la parola si vede
  misBecca = false, // sta dicendo chi l'ha beccato
  misInvio = null,
  misK = '';
const misManda = v => {
  misInvio = { t: 'mis', k: schermo.mis.k, v, da: Date.now() };
  manda(misInvio);
  vibra(15);
  missione();
};
const missione = () => {
  const b = $('#mis'),
    s = schermo?.mis,
    b1 = (t, f, c = '') => el('button', { class: `btn ${c}`, disabled: misInvio ? '' : false, on: { click: f } }, t);
  if (misInvio && s?.k !== misInvio.k) misInvio = null;
  if (s && s.k !== misK) {
    const nuova = s.k.split('.')[0] !== misK.split('.')[0];
    if (nuova) misParola = false;
    misK = s.k;
    misBecca = false;
    if (nuova || s.s === 'scaduta') {
      misAperta = 'appena può';
      vibra([80, 80, 80]);
    } else if (s.s !== 'offerta') misAperta = false;
  }
  if (!s) misAperta = false;
  if (misAperta === 'appena può' && ['attesa', 'squadra'].includes(schermo.v) && !modifica) misAperta = true;
  const su = misAperta === true;
  b.hidden = !s;
  b.className = su ? 'su' : 'giu';
  if (!s) return b.replaceChildren();
  // chi è seduto accanto non deve capire: solo un cerchietto grigio in un angolo
  if (!su) {
    const c = el('button', {
      class: s.s === 'detta' ? 'fatta' : '',
      'aria-label': 'La mia sfida segreta',
      on: {
        click: () => {
          if (s.s === 'detta') return;
          misAperta = true;
          misParola = s.s === 'corso';
          missione();
        },
      },
    });
    c.innerHTML = ico('venetian-mask');
    return b.replaceChildren(c);
  }
  const chiudi = b1('Nascondi', () => {
    misAperta = false;
    missione();
  });
  if (s.s === 'scaduta')
    return b.replaceChildren(
      el('h1', {}, 'Tempo scaduto'),
      el('p', {}, `«${s.w}» non l’hai detta. Resta tra noi due.`),
      b1('Va bene', () => misManda('ok'), 'pri'),
    );
  if (!misParola)
    return b.replaceChildren(
      el('h1', {}, 'Sfida segreta'),
      el('p', {}, 'È solo per te. Metti il telefono in modo che nessuno veda, e non fare quella faccia.'),
      b1(
        'Fammela vedere',
        () => {
          misParola = true;
          missione();
        },
        'pri',
      ),
      s.s === 'offerta' ? b1('Stavolta no', () => misManda('no')) : chiudi,
    );
  if (s.sh)
    return b.replaceChildren(
      el('p', {}, 'A sorpresa, solo per te'),
      el('h1', { class: 'w' }, 'Uno shottino'),
      el('p', {}, 'Lo sai soltanto tu. Bevilo quando ti va, oppure lascia stare: nessuno lo saprà mai.'),
      b1('Bevuto', () => misManda('bevuto'), 'pri'),
      b1('Stavolta no', () => misManda('no')),
      chiudi,
    );
  if (misBecca)
    return b.replaceChildren(
      el('h1', {}, 'Chi ti ha beccato?'),
      el('div', { class: 'o g' }, ...s.g.map(([id, n]) => b1(n, () => misManda(id)))),
      b1('Indietro', () => {
        misBecca = false;
        missione();
      }),
    );
  b.replaceChildren(
    el('p', {}, 'Infila nei discorsi'),
    el('h1', { class: 'w' }, s.w),
    el(
      'p',
      {},
      `Dilla ad alta voce davanti ad almeno due persone, senza farti scoprire. Hai ${s.min} minuti${s.s === 'offerta' ? '' : ' da quando hai accettato'}. La ritrovi nel cerchietto in basso.`,
    ),
    ...(s.s === 'offerta'
      ? [
          b1('Accetto', () => misManda('si'), 'pri'),
          s.cam ? b1('Cambia parola', () => misManda('cambia')) : null,
          b1('Stavolta no', () => misManda('no')),
        ]
      : [
          b1('L’ho detta', () => misManda('detta'), 'pri'),
          b1('Mi hanno beccato', () => {
            misBecca = true;
            missione();
          }),
          chiudi,
        ]
    ).filter(Boolean),
  );
};
