/* CHI COMANDA DAL TELEFONO. Una persona sola ha sul telefono i pulsanti che si vedono sulla TV: sceglie i giochi, le opzioni, va avanti.
   È la prima che entra; si cambia in «Persone» o dal suo telefono. Il computer funziona sempre.
   S.guida la persona, oppure 'nessuno'. I pulsanti si leggono dalla pagina e si premono davvero quelli: nessun gioco ha codice in più.
   Due tocchi insieme non fanno danni: ogni comando dice per quale schermata è, e se intanto è cambiata non vale. */
const Comando = {
  // restano sul computer: aprono finestre, file o campi da riempire lì, oppure senza la pagina intorno non si capiscono
  MAI: ['regole', 'fotoA', 'fotoX', 'full', 'consiglio', 'ricarica', 'aggiungi', 'statoG'],
  scegli() {
    if (S.guida === 'nessuno') return;
    const p = P(S.guida);
    if (p && p.tel && !p.off && !p.f) return;
    const q = S.people.find(x => x.tel && !x.f && !x.off);
    S.guida = q?.id || '';
    if (q) say(`${q.name} può comandare dal telefono`);
  },
  firma() {
    const R = (S.view === 'game' && S.R) || {},
      s = (S.view === 'santa' && S.santa) || {};
    return [
      ...[S.view, S.giro, shotOn ? 'sh' : '', side ? 'pan' : '', R.id, R.s, R.i, R.f, R.q, R.n, R.c, R.giro, R.t, R.pag],
      ...[R.mosse, R.d?.n, R.L?.passo, R.b?.k, R.man, s.ph, s.k, s.st],
    ]
      .map(x => (x == null || typeof x === 'object' ? '' : x))
      .join('|');
  },
  // gli elementi che si possono toccare adesso, nell'ordine della pagina
  tasti() {
    if ($('#regole').open) return [];
    const box = shotOn
      ? [...$('#shot').querySelectorAll('[data-a]')]
      : side
        ? [...$('#side').querySelectorAll('[data-a=side]')]
        : [
            ...app.querySelectorAll('[data-a]'),
            ...$('#nav').querySelectorAll('[data-a]'),
            ...$('#top').querySelectorAll('[data-a=caso],[data-a=go]'),
          ];
    return box.filter(
      e =>
        !e.disabled &&
        e.offsetParent &&
        !Comando.MAI.includes(e.dataset.a) &&
        // chi risponde a voce si segna da qui, chi scrive ha bisogno della tastiera del computer
        !(e.dataset.a === 'man' && S.R?.b?.type !== 'scegli'),
    );
  },
  testo(e) {
    if (e.matches('.tile')) return e.querySelector('b').textContent;
    const c = e.cloneNode(true);
    c.querySelectorAll('[aria-hidden],small').forEach(x => x.remove());
    const t = c.textContent.replace(/\s+/g, ' ').trim();
    return !t || /^[\d\s]*$/.test(t) ? e.getAttribute('aria-label') || t : t;
  },
  tipo(e) {
    if (e.closest('#nav,#top')) return 'z';
    for (const [k, c] of [
      ['s', '.seg button'],
      ['w', '.sw'],
      ['g', '.tile'],
      ['n', '.tondo'],
      ['p', '.btn.pri'],
      ['b', '.btn'],
    ])
      if (e.matches(c)) return k;
    return 'c';
  },
  // { k la schermata, t che cosa c'è sulla TV, v i gruppi: { t, s, q, L: [[tipo, a, v, testo, acceso, sotto]] } }
  schermata() {
    const L = [];
    let prima = null;
    for (const e of Comando.tasti()) {
      const k = Comando.tipo(e),
        riga = e.closest('.lista > div'),
        casa =
          k === 'z' ? 'z' : riga || e.closest('.seg,.tiles,.row,.scelte1,.parole,.vota,.provini,.quiz,.opts') || e.parentNode;
      if (casa !== prima) {
        const tit =
          riga?.querySelector('.g') ||
          (k === 's' ? e.closest('.blocco')?.querySelector('h3') : e.closest('.indice section')?.firstChild);
        L.push({
          t: (tit && (tit.querySelector?.('b')?.textContent || tit.firstChild?.textContent)) || undefined,
          q: riga?.querySelector('.quanti')?.textContent,
          L: [],
        });
        prima = casa;
      }
      const on = e.getAttribute('aria-pressed') ?? e.getAttribute('aria-checked') ?? (e.getAttribute('aria-current') && 'true');
      L.at(-1).L.push([
        k,
        e.dataset.a,
        e.dataset.v ?? '',
        Comando.testo(e),
        on === 'true' ? 1 : 0,
        (k === 'g' && e.querySelector('small')?.textContent) || 0,
      ]);
    }
    return {
      k: Comando.firma(),
      t: $('#regole').open
        ? 'Sul computer c’è una finestra aperta: chiudetela da lì.'
        : side
          ? 'Sul computer è aperto un pannello.'
          : undefined,
      // le griglie grandi (battaglia navale) si toccano sulla TV o hanno già la loro schermata
      v: L.filter(x => x.L.length <= 45),
    };
  },
  fa(id, m) {
    if (id !== S.guida || m.k !== Comando.firma()) return;
    Comando.tasti()
      .find(e => e.dataset.a === m.a && (e.dataset.v ?? '') === m.v)
      ?.click();
  },
  // la riga nel pannello Persone
  riga() {
    const L = S.people.filter(p => p.tel && !p.f && !p.off),
      p = P(S.guida);
    if (!L.length) return '';
    return `<div class="lista comanda"><div><span class="g"><b>${p ? `Comanda ${esc(p.name)}` : 'Comanda solo il computer'}</b><small>${p ? 'Dal suo telefono sceglie i giochi e va avanti. Il computer funziona sempre' : 'Potete dare i comandi anche a un telefono'}</small></span>${btn('guidaC', Comando.aperto ? 'Chiudi' : 'Cambia', 'sm')}${
      Comando.aperto
        ? `<div class="sottoz row many">${L.map(x => chip(x.id, 'guida', x.id === S.guida)).join('')}<button class="chip nudo" data-a="guida" data-v="nessuno" aria-pressed="${!p}">Solo il computer</button></div>`
        : ''
    }</div></div>`;
  },
  aperto: 0,
};
Object.assign(ACT, {
  guidaC: () => {
    Comando.aperto = Comando.aperto ? 0 : 1;
  },
  guida: v => {
    S.guida = v;
    Comando.aperto = 0;
    say(P(v) ? `Adesso comanda ${name(v)}` : 'Adesso si comanda solo dal computer');
  },
});
