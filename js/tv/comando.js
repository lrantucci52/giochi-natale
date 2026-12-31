/* CHI COMANDA DAL TELEFONO. L'admin ha sul telefono i pulsanti che si vedono sulla TV: sceglie i giochi, le opzioni, va avanti.
   È il primo che entra. I co-admin lo aiutano a scegliere e ad avviare i giochi; a partita iniziata comanda solo l'admin.
   Se l'admin si scollega o non gioca, il primo co-admin prende il suo posto finché non torna. Il computer funziona sempre.
   S.guide: prima l'admin, poi i co-admin. S.soloPc: comanda solo il computer.
   I pulsanti si leggono dalla pagina e si premono davvero quelli: nessun gioco ha codice in più.
   Due tocchi insieme non fanno danni: ogni comando dice per quale schermata è, e se intanto è cambiata non vale. */
const Comando = {
  // restano sul computer: correggono i punti, aprono finestre, file o campi da riempire lì, oppure senza la pagina intorno non si capiscono
  MAI: [
    'regole',
    'guarda',
    'fotoA',
    'fotoX',
    'full',
    'consiglio',
    'sullaTv',
    'mandaLink',
    'ricarica',
    'aggiungi',
    'statoG',
    'ocaU',
    'ritocca',
    'info',
    'pt',
    'undo',
    'corr',
    'corrA',
    'corrU',
    'zero',
    'lupI',
    'briG', // le carte in mano non passano dai Comandi
    'treG',
    'treS',
    'treA',
    'treF',
    'pokL',
    'pokC',
    'pokT',
    'unoG',
    'unoJ',
  ],
  // nella serata senza TV un computer non c'è: i punti li corregge l'admin dal telefono, e quello che riguarda lo schermo non serve
  SOLI: {
    si: ['ritocca', 'pt', 'undo', 'corr', 'corrA', 'corrU', 'zero'],
    no: ['tema', 'leggera', 'copiaS', 'copiaA', 'codiceN', 'reset', 'prima'],
  },
  escluso(e, i) {
    const a = e.dataset.a,
      mai = Comando.MAI.includes(a);
    if (!SOLO) return mai;
    return (
      (mai && !(Comando.SOLI.si.includes(a) && i === Comando.admin())) ||
      Comando.SOLI.no.includes(a) ||
      (a === 'impoP' && e.dataset.v === 'reg')
    );
  },
  // nessuno di quelli che comandano si fa sentire da un po'
  assente: () =>
    !S.soloPc &&
    Tel.su > 0 &&
    S.guide.length > 0 &&
    S.guide.every(i => !P(i)?.tel || P(i).senza || Tel.muto(P(i), SOLO ? 20000 : 40000)), // senza TV nessun altro può andare avanti
  scegli() {
    if (S.soloPc) return;
    S.guide = S.guide.filter(i => P(i)?.tel && !P(i).f && !P(i).finto);
    // chi comandava ha il telefono spento: lo sostituisce uno con il telefono acceso, finché non torna. Se no nessuno potrebbe andare avanti
    const c = S.guide.some(i => i !== S.supplente && accesoT(P(i)) && !P(i).off);
    if (S.supplente && (c || !S.guide.includes(S.supplente) || !accesoT(P(S.supplente)))) {
      S.guide = S.guide.filter(i => i !== S.supplente);
      S.supplente = '';
    }
    if (S.guide.some(i => !P(i).off)) {
      const altro =
        !S.supplente && Comando.assente() && S.people.find(x => !x.f && !x.finto && !x.off && accesoT(x) && !S.guide.includes(x.id));
      if (altro) {
        S.guide.push((S.supplente = altro.id));
        say(`${altro.name} comanda dal telefono finché non torna ${name(S.guide[0])}`);
      }
      return;
    }
    const q = S.people.find(x => x.tel && !x.f && !x.finto && !x.off);
    if (!q) return;
    S.guide.push(q.id);
    say(`${q.name} può comandare dal telefono`);
  },
  // l'admin di adesso: il primo che c'è e ha il telefono acceso
  admin: () => S.guide.find(i => P(i) && accesoT(P(i)) && !P(i).off) || S.guide[0],
  // a partita iniziata i co-admin non hanno i pulsanti, tranne quelli che un gioco lascia anche a loro: G[gioco].coadmin
  solo: i => (i !== Comando.admin() && S.view === 'game' && S.R?.s !== 'prima' ? G[S.R.g].coadmin : null),
  puo: i =>
    S.guide.includes(i) &&
    !P(i)?.off &&
    (i === Comando.admin() || S.view !== 'game' || S.R?.s === 'prima' || (!!Comando.solo(i) && !!Comando.tasti(i).length)),
  firma() {
    const R = (S.view === 'game' && S.R) || {},
      s = (S.view === 'santa' && S.santa) || {};
    return [
      ...[
        S.view,
        S.giro,
        shotOn ? 'sh' : '',
        inPausa() ? 'pa' : '',
        $('#regole').open ? 'fi' : '',
        side ? `pan${side}.${persA}.${impoP}` : '',
        R.id,
        R.s,
        R.i,
        R.f,
        R.q,
        R.n,
        R.c,
        R.giro,
        R.t,
        R.pag,
      ],
      ...[R.mosse, R.d?.n, R.L?.passo, R.b?.k, R.man, s.ph, s.k, s.st, s.show, santaVede],
    ]
      .map(x => (x == null || typeof x === 'object' ? '' : x))
      .join('|');
  },
  // Persone e Impostazioni aperte dal telefono: una persona alla volta, e niente punti, file o cancellazioni
  pannello() {
    const q = x => [...$('#side').querySelectorAll(x)];
    if (P(avEd)?.av) return q('.btn[data-a=avE]');
    if (side === true)
      return persA
        ? q(`.pers .sottoz [data-a],[data-a=off][data-v="${persA}"],[data-a=persA][data-v="${persA}"]`)
        : q('[data-a=side],[data-a=persA],.pers [data-a=off]');
    if (SOLO && side === 'corr') return q('.corr [data-a],[data-a=corrU],.btn[data-a=side]');
    if (side === 'impo' && impoP === 'dati') return q(SOLO ? '[data-a=impoP],[data-a=zero]' : '[data-a=impoP]');
    if (side === 'impo') return q('[data-a]').filter(e => SOLO || e.dataset.v !== 'dati');
    return q('[data-a=side]');
  },
  // il campo da riempire che c'è adesso: la risposta di chi gioca a voce, la puntata, il nome di chi non ha il telefono
  campo() {
    if (shotOn || $('#regole').open || inPausa()) return null;
    const f = side ? side === true && !persA && $('#side #add') : $('#app #manF, #app #sapF, #app #impF'),
      i = f && f.querySelectorAll('input:not([type=checkbox])');
    // le scritte di un meme: una alla volta, e con l'ultima si segna la battuta
    if (f && f.matches('.piu')) {
      // quelle già arrivate si rimettono al loro posto: se intanto risponde un altro la pagina si ridisegna
      const di = `${S.R.b.k}.${S.R.man}`;
      if (Comando.scritte.di !== di) Comando.scritte = { di, L: [] };
      i.forEach((x, k) => (x.value ||= Comando.scritte.L[k] || ''));
      const k = [...i].findIndex(x => !x.value.trim());
      return k < 0 ? null : { f, i: i[k], k, altre: [...i].slice(k + 1).some(x => !x.value.trim()) };
    }
    return i?.length === 1 ? { f, i: i[0] } : null;
  },
  // gli elementi che si possono toccare adesso, nell'ordine della pagina
  tasti(i) {
    const suoi = i && Comando.solo(i);
    if (suoi && (shotOn || side || inPausa())) return [];
    if ($('#regole').open) return []; // si chiude con «chiudiF»
    const box = shotOn
      ? [...$('#shot').querySelectorAll('[data-a]')]
      : side
        ? Comando.pannello()
        : inPausa()
          ? [...$('#inpausa').querySelectorAll('[data-a]')]
          : [
              ...app.querySelectorAll('[data-a]'),
              ...$('#nav').querySelectorAll('[data-a]'),
              ...$('#top').querySelectorAll('[data-a=caso],[data-a=go],[data-a=pausa],[data-a=side],[data-a=impo]'),
            ];
    const { pc } = turno();
    return box.filter(
      e =>
        !e.disabled &&
        (!suoi || suoi.includes(e.dataset.a)) &&
        !e.dataset.pc &&
        !pc.has(e.dataset.a) &&
        e.offsetParent &&
        !Comando.escluso(e, i),
    );
  },
  testo(e) {
    if (e.dataset.tel) return e.dataset.tel; // scritto apposta per il telefono, più corto
    // senza la pagina intorno non si capirebbe di chi si parla: si legge il nome intero
    if (e.dataset.a === 'persA') return persA ? 'Torna alle persone' : name(e.dataset.v);
    if (['telSi', 'telNo'].includes(e.dataset.a)) {
      const n = name(S.phones[e.dataset.v]?.vuole);
      return e.dataset.a === 'telSi' ? `Sì, il telefono nuovo è di ${n}` : `No, non è ${n}`;
    }
    if (e.dataset.a === 'undo') return `Annulla: ${S.log[+e.dataset.v]?.x}`;
    if (e.dataset.a === 'tema') return `TV ${S.tema === 'light' ? 'chiara' : 'scura'}: cambia`;
    if (e.dataset.a === 'off' && !persA && side === true) return `Rientra ${name(e.dataset.v)}`;
    if (e.dataset.a === 'cambia') return e.getAttribute('aria-label') || e.textContent;
    // niente :has() qui: i browser delle TV fino al 2022 non lo conoscono, si fermerebbero e chi comanda non riceverebbe più niente
    const b = e.matches('.tile,.opt,.rapido,.altre') && e.querySelector('b');
    if (b) return b.textContent;
    const c = e.cloneNode(true);
    c.querySelectorAll('[aria-hidden],small').forEach(x => x.remove());
    const t = c.textContent.replace(/\s+/g, ' ').trim();
    return !t || /^[\d\s]*$/.test(t) ? e.getAttribute('aria-label') || t : t;
  },
  icona(g) {
    const o = G[g] || TINFO[g];
    return o ? [o.ic, o.c, g] : 0;
  },
  tipo(e) {
    if (e.closest('#nav,#top')) return 'z';
    if (e.dataset.a === 'side') return 'z';
    if (e.dataset.a === 'persA') return persA ? 'b' : 'c';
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
  // la domanda scritta sulla TV sopra ai pulsanti («Chi l’ha detto per primo?»): senza, sul telefono si leggerebbero solo i nomi
  domanda(casa) {
    const e = casa.previousElementSibling,
      t = e && !e.querySelector('[data-a]') && e.textContent.trim();
    return t && t.endsWith('?') && t.length < 60 ? t : undefined;
  },
  // { k la schermata, t che cosa c'è sulla TV, v i gruppi: { t, s, q, L: [[tipo, a, v, testo, acceso, sotto]] } }
  schermata(i) {
    const L = [],
      campo = Comando.campo(),
      solo = i && Comando.solo(i),
      fi = $('#regole').open;
    let prima = null;
    for (const e of Comando.tasti(i)) {
      const k = Comando.tipo(e),
        chi = e.closest('.pers'),
        riga = chi ? null : e.closest('.lista > div,.rp'),
        casa =
          k === 'z'
            ? 'z'
            : riga ||
              (chi && chi.parentNode) ||
              e.closest('.seg,.tiles,.row,.scelte1,.parole,.vota,.provini,.quiz,.opts') ||
              e.parentNode;
      if (casa !== prima) {
        const tit =
          riga?.querySelector('.g,.pnome > span:last-child') ||
          e.closest('.team')?.querySelector('h3') ||
          (k === 's'
            ? (casa.previousElementSibling?.matches('h3') && casa.previousElementSibling) ||
              e.closest('.blocco')?.querySelector('h3')
            : e.closest('.indice section')?.firstChild);
        L.push({
          t: chi
            ? persA && name(persA)
            : (tit && (tit.querySelector?.('b')?.textContent || tit.firstChild?.textContent)) || Comando.domanda(casa),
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
        ...(k === 'g' ? [Comando.icona(e.dataset.v), e.querySelector('.note')?.textContent || 0] : []),
      ]);
    }
    return {
      k: Comando.firma(),
      pr: S.view === 'game' && S.R?.s === 'prima' && !side && !S.R.chi ? 1 : undefined, // la pagina prima della partita
      ce: !side && !solo && !fi && $('#cerca') ? S.cerca : undefined, // la pagina dei giochi: si cerca anche dal telefono
      c: campo
        ? [campo.i.getAttribute('aria-label'), campo.i.type === 'number' ? 1 : 0, campo.i.maxLength, side ? 'Aggiungi' : 'Segna']
        : undefined,
      t: solo
        ? 'Tu e l’admin potete scrivere o correggere le parole sulla TV.'
        : fi
          ? 'Sulla TV c’è una finestra aperta.'
          : side
            ? { true: 'Persone', corr: 'Correggi la partita', impo: IMPO[impoP]?.[0] || 'Impostazioni' }[side] ||
              'Sulla TV è aperto un pannello.'
            : S.view === 'game' && S.R?.sqv
              ? `Toccate una persona per spostarla ${S.teams.length > 2 ? 'nella squadra dopo' : 'nell’altra squadra'}.`
              : app.querySelector('.scambi')?.textContent,
      // le griglie grandi (battaglia navale) si toccano sulla TV o hanno già la loro schermata
      v: fi ? [{ L: [['p', 'chiudiF', '', 'Chiudi la finestra', 0, 0]] }] : L.filter(x => x.L.length <= 45),
    };
  },
  fa(id, m) {
    if (!Comando.puo(id)) return;
    // si cerca un gioco: lettera per lettera, quindi vale anche se intanto la pagina è cambiata
    if (m.a === 'cerca') {
      const c = !side && !Comando.solo(id) && $('#cerca');
      if (!c || typeof m.v !== 'string') return;
      c.value = m.v.slice(0, 30);
      return c.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (m.k !== Comando.firma()) return;
    // in due sullo stesso pulsante: vale il primo tocco, il secondo non deve disfarlo o saltare un passaggio
    const u = Comando.ultimo,
      ora = Date.now();
    if (u && u.id !== id && u.a === m.a && ora - u.ora < 1500) return;
    // le regole o un’altra finestra lasciate aperte sul computer: si chiudono come con il loro pulsante, senza confermare niente
    if (m.a === 'chiudiF') return $('#regole').open && $('#regole').close();
    if (m.a === 'campo') {
      const c = Comando.campo();
      if (!c || typeof m.v !== 'string' || !m.v.trim()) return;
      Comando.ultimo = { id, a: m.a, ora };
      c.i.value = c.i.type === 'number' ? parseFloat(m.v.replace(',', '.')) : m.v.trim().slice(0, 90);
      if (c.k != null) Comando.scritte.L[c.k] = c.i.value;
      if (c.i.value && !c.altre) c.f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      return;
    }
    const e = Comando.tasti(id).find(e => e.dataset.a === m.a && (e.dataset.v ?? '') === m.v);
    if (!e) return;
    Comando.ultimo = { id, a: m.a, ora };
    e.click();
  },
  // la riga nel pannello Persone
  riga() {
    const L = S.people.filter(p => p.tel && !p.f && !p.off),
      g = S.guide.filter(P);
    if (!L.length) return '';
    const [a, ...co] = g;
    return `<div class="lista comanda"><div><span class="g"><b>${a ? `Admin: ${N(a)}` : 'Si comanda solo dalla TV'}</b><small>${
      co.length
        ? `Co-admin: ${NN(co)}`
        : a
          ? 'Dal telefono sceglie i giochi e va avanti. La TV funziona sempre'
          : 'Potete dare i comandi anche a un telefono'
    }</small></span>${btn('guidaC', Comando.aperto ? 'Fatto' : 'Cambia', 'sm')}${
      Comando.aperto
        ? `<div class="sottoz row many"><p>Admin<small>Comanda tutto dal telefono</small></p>${L.map(x => chip(x.id, 'guida', x.id === a)).join('')}<button class="chip nudo" data-a="guida" data-v="nessuno" aria-pressed="${!a}">Nessuno</button></div>${
            a && L.length > 1
              ? `<div class="sottoz row many"><p>Co-admin<small>Scelgono e avviano i giochi. Durante la partita comanda l’admin</small></p>${L.filter(
                  x => x.id !== a,
                )
                  .map(x => chip(x.id, 'coadmin', co.includes(x.id)))
                  .join('')}</div>`
              : ''
          }`
        : ''
    }</div></div>`;
  },
  aperto: 0,
  ultimo: null,
  scritte: {}, // la battuta a metà di chi risponde a voce: { di: voto e persona, L: scritte }
};
Object.assign(ACT, {
  guidaC: () => {
    Comando.aperto = Comando.aperto ? 0 : 1;
  },
  // l'admin è uno solo: chi lo era prima lascia il posto
  guida: v => {
    S.supplente = '';
    S.guide = P(v) ? [v, ...S.guide.slice(1).filter(i => i !== v)] : [];
    S.soloPc = !S.guide.length && !SOLO;
    say(S.soloPc ? 'Adesso si comanda solo dalla TV' : `Adesso l’admin è ${name(v)}`);
  },
  coadmin: v => {
    if (!P(v) || v === S.guide[0]) return;
    S.supplente = '';
    toggle(S.guide, v);
    say(S.guide.includes(v) ? `${name(v)} è co-admin` : `${name(v)} non è più co-admin`);
  },
  // chi comanda può smettere, se resta qualcun altro
  smette: v => {
    if (S.guide.length > 1) S.guide = S.guide.filter(i => i !== v);
  },
});
