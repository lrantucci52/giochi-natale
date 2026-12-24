// Telefono: Nomi, cose e città. Le parole da scrivere, quelle degli altri da bocciare, e le categorie inventate.
// Mentre si scrive la pagina non si ridisegna: secondi, avvisi e pulsante si aggiornano da soli. Le parole partono a ogni pausa,
// così quando il tempo finisce la TV ha già tutto; alla fine parte comunque l'ultima versione.
const NM = { invio: 0, da: 0 };
const nmParole = s => (bozza.w ||= s.c.map((_, i) => s.my?.w[i] || ''));
const nmPieno = s => {
  const w = nmParole(s).map(Parole.pulisci);
  return s.c.filter(([, n], i) => !w[i] || !Parole.inizia(w[i], s.l, n)).length;
};
const nmManda = (ultima = 0) => {
  clearTimeout(NM.invio);
  NM.invio = NM.da = 0;
  const s = schermo;
  if (s?.v !== 'nomi') return;
  const v = {
    w: nmParole(s).map(Parole.pulisci),
    f: bozza.finito && nmParole(s).some(x => Parole.pulisci(x)) ? 1 : 0,
    u: ultima,
  };
  if (JSON.stringify(v) === JSON.stringify(s.my)) return;
  attesa = { t: 'voto', k: s.k, v, da: Date.now() };
  schermo = { ...s, my: v };
  manda({ t: 'voto', k: s.k, v });
};
const nmDopo = () => {
  const ora = Date.now();
  NM.da ||= ora;
  clearTimeout(NM.invio);
  NM.invio = setTimeout(nmManda, Math.min(800, Math.max(0, NM.da + 2500 - ora)));
};
const nmResta = s => (s.f ? Math.max(0, Math.ceil((s.f - Date.now() - scarto) / 1000)) : null);
const nmVivo = () => {
  const s = schermo;
  if (s?.v !== 'nomi' || !$('#nmT')) return;
  const n = nmResta(s),
    chiuso = !!s.fin || n === 0,
    t = $('#nmT');
  t.textContent = chiuso ? 'Stop' : n != null ? n : s.ferma ? 'In pausa' : '';
  t.className = n != null && n <= 10 ? 'poco' : '';
  const a = chiuso
    ? 'Tempo finito!'
    : s.stop && s.stop !== s.me?.n
      ? `${s.stop} ha finito, sbrigati!`
      : s.primo && !s.stop
        ? `${s.n > 1 ? `I primi ${s.n} che scrivono tutto lasciano` : 'Chi scrive tutto per primo lascia'} ${s.primo} secondi agli altri`
        : 'Una parola per categoria';
  if ($('#nmS').textContent !== a) {
    $('#nmS').textContent = a;
    if (s.stop && !chiuso) vibra([60, 60, 60]);
  }
  if (chiuso && !bozza.chiuso) {
    bozza.chiuso = true;
    if (scrive()) document.activeElement.blur();
    nmManda(1);
    vibra(200);
    disegna();
  } else if (!chiuso && bozza.chiuso) {
    bozza.chiuso = false; // la TV ha rimesso il tempo
    disegna();
  }
};
setInterval(nmVivo, 250);
Object.assign(V, {
  nomi: s => {
    const w = nmParole(s),
      chiuso = !!bozza.chiuso;
    bozza.finito ??= !!s.my?.f;
    const fine = el('button', { class: 'btn pri' });
    const accendi = () => {
      const n = nmPieno(s),
        vuoto = n === s.c.length;
      if (vuoto) bozza.finito = false;
      fine.disabled = vuoto || chiuso || bozza.finito;
      fine.classList.toggle('pri', !n);
      fine.textContent = chiuso
        ? 'Tempo finito'
        : vuoto
          ? 'Scrivi almeno una parola'
          : bozza.finito
            ? 'Consegnato! Puoi ancora correggere'
            : n
              ? `Consegna così, ${n === 1 ? 'ne manca una' : `ne mancano ${n}`}`
              : schermo.primo && !schermo.stop
                ? 'Stop! Ho finito'
                : 'Ho finito';
    };
    const campi = s.c.map(([t, n], i) => {
      const nota = el('small', { class: 'errore' }),
        campo = el('input', {
          type: 'text',
          id: 'nm' + i,
          maxlength: Parole.LUNGA,
          autocomplete: 'off',
          autocorrect: 'off',
          spellcheck: 'false',
          enterkeyhint: i < s.c.length - 1 ? 'next' : 'done',
          placeholder: n ? `${s.l}… nome o cognome` : `${s.l}…`,
          disabled: chiuso ? '' : false,
          on: {
            input: () => {
              w[i] = campo.value;
              controlla();
              accendi();
              nmDopo();
            },
            change: () => nmManda(),
            keydown: e => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              const dopo = [...w.keys()].map(k => (i + 1 + k) % w.length).find(k => !w[k].trim());
              dopo == null ? campo.blur() : $('#nm' + dopo).focus();
            },
          },
        }),
        controlla = () => {
          const x = Parole.pulisci(w[i]),
            no = x && !Parole.inizia(x, s.l, n);
          nota.textContent = no ? `Deve cominciare per ${s.l}` : '';
          riga.classList.toggle('no', !!no);
        },
        riga = el('label', { class: 'nmr' }, el('span', {}, t, nota), campo);
      campo.value = w[i];
      controlla();
      return riga;
    });
    fine.addEventListener('click', () => {
      bozza.finito = true;
      vibra([40, 40, 40]);
      nmManda();
      disegna();
    });
    accendi();
    setTimeout(nmVivo);
    return [
      el(
        'div',
        { class: 'nmtop' },
        el('b', { 'aria-label': `Lettera ${s.l}` }, s.l),
        el('p', { id: 'nmS', role: 'status' }),
        el('span', { id: 'nmT' }),
      ),
      el('div', { class: 'nmcampi' }, ...campi),
      fine,
    ];
  },
  // le parole degli altri: si toccano solo quelle che non vanno
  boccia: s => {
    const my = s.my || { no: [], f: 0 };
    return [
      el('div', { class: 'nmtop' }, el('b', { 'aria-label': `Lettera ${s.l}` }, s.l), el('h1', { class: 'corto' }, s.t)),
      el('p', { class: 's' }, `Categoria ${s.q}. Segna solo quelle che non vanno bene.`),
      el(
        'div',
        { class: 'nmno' },
        ...s.o.map(([g, w]) =>
          el(
            'button',
            {
              'aria-pressed': my.no.includes(g),
              on: {
                click: () => {
                  vibra(10);
                  rispondi({
                    no: my.no.includes(g)
                      ? my.no.filter(x => x !== g)
                      : s.o.map(x => x[0]).filter(x => x === g || my.no.includes(x)),
                    f: my.f,
                  });
                },
              },
            },
            el('b', {}, w),
            el('span', {}, 'Non valida'),
          ),
        ),
      ),
      my.f
        ? el('p', { class: 'f', role: 'status' }, attesa ? 'Invio…' : 'Fatto. Finché non si va avanti puoi cambiare idea.')
        : el(
            'button',
            { class: 'btn pri', on: { click: () => rispondi({ no: my.no, f: 1 }) } },
            my.no.length
              ? `Conferma: ${my.no.length === 1 ? 'una non valida' : `${my.no.length} non valide`}`
              : 'Vanno bene tutte',
          ),
    ];
  },
  idea: s => [
    s.cm ? comandi(s) : null, // chi comanda sceglie le categorie da qui
    el('h1', {}, 'Inventa una categoria'),
    el('p', { class: 's' }, 'Se vi viene, bene. Se no si gioca con quelle pronte.'),
    modulo(
      'idea',
      {
        type: 'text',
        maxlength: Parole.LUNGA,
        placeholder: 'Cosa trovi in casa mia',
        autocomplete: 'off',
        'aria-label': 'La tua categoria',
      },
      attesa ? 'Invio…' : 'Aggiungi',
      v => rispondi(v),
    ),
    s.e ? el('p', { class: 'f', role: 'status' }, s.e) : null,
    ...(s.cm
      ? []
      : [
          el('p', { class: 's' }, 'Per ora si gioca con'),
          el('div', { class: 'nmno ferme' }, ...s.c.map(t => el('span', {}, t))),
        ]),
  ],
});
