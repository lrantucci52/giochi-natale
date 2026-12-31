// Telefono: una funzione per ogni tipo di schermata (v).
// scelta della squadra: si tocca, oppure a caso; il capitano decide il nome e può passare la corona
const squadre = me => [
  el(
    'div',
    { class: 'o' },
    ...me.squadre.map(([i, n, c, cap, P]) =>
      el(
        'button',
        { class: 'sqd', style: `--h:${c}`, 'aria-pressed': me.sq === i, on: { click: () => manda({ t: 'squadra', v: i }) } },
        el(
          'span',
          {},
          el('b', {}, n),
          el('small', {}, P.map(x => x[1] + (x[0] === cap ? ' (capitano)' : '')).join(', ') || 'Ancora nessuno'),
        ),
      ),
    ),
  ),
  el(
    'button',
    { class: 'btn', on: { click: () => manda({ t: 'squadra', v: 'caso' }) } },
    me.sq ? 'Cambiami a caso' : 'Mettimi a caso',
  ),
  ...(x =>
    x && x[3] === me.id
      ? [
          el('p', { class: 's' }, 'Sei il capitano: scegli il nome della squadra.'),
          modulo(
            'nsq',
            { type: 'text', maxlength: 20, autocomplete: 'off', 'aria-label': 'Nome della squadra', value: x[1], quieto: true },
            'Cambia nome',
            v => manda({ t: 'nomeS', v }),
          ),
          ...(x[4].length > 1
            ? [
                el('p', { class: 's' }, 'Oppure passa la fascia a'),
                el(
                  'div',
                  { class: 'o g' },
                  ...x[4]
                    .filter(p => p[0] !== me.id)
                    .map(p => el('button', { on: { click: () => manda({ t: 'capo', v: p[0] }) } }, p[1])),
                ),
              ]
            : []),
        ]
      : [])(me.squadre.find(x => x[0] === me.sq)),
];
// pulsanti che comandano la TV: fermi un attimo dopo il tocco, così non si preme due volte
const pulsanti = (s, classe = '', piu) =>
  (s.b || []).map(([a, v, l, c]) =>
    el(
      'button',
      {
        class: `btn ${c || ''} ${classe}`,
        on: {
          click: e => {
            if (Buz.presto()) return;
            e.currentTarget.parentNode.querySelectorAll('.btn').forEach(x => (x.disabled = true));
            vibra(15);
            manda({ t: 'act', k: s.k, a, v, ...piu?.(a) });
            setTimeout(() => m.querySelectorAll('.btn').forEach(x => (x.disabled = false)), 1500);
          },
        },
      },
      l,
    ),
  );
// «Nessuno» tra i nomi da votare
const nessunoAv = () => {
  const e = el('span', { class: 'av nulla' });
  e.innerHTML = ico('ban');
  return e;
};
// le persone già in lista: se ne prende il posto toccando il nome. Quelle con il telefono acceso stanno dietro un tasto
const posti = (L, err) => {
  const liberi = L.filter(x => x[3] !== 2),
    presi = L.filter(x => x[3] === 2),
    nomi = L =>
      el(
        'div',
        { class: 'o g' },
        ...L.map(([i, n, a, c]) =>
          el(
            'button',
            {
              'aria-pressed': bozza.sono === i,
              on: {
                click: () => {
                  // chi stava giocando ha già un ruolo o una parola segreta: si chiede conferma
                  if (c && bozza.sono !== i) {
                    bozza.sono = i;
                    return disegna();
                  }
                  bozza.sono = null; // se dicono di no si ricomincia da capo
                  manda({ t: 'sono', v: i });
                },
              },
            },
            av(n, i, a),
            bozza.sono === i ? `Sì, sono ${n}` : n,
          ),
        ),
      );
  return [
    ...(liberi.length
      ? [
          el(
            'p',
            { class: 's' },
            liberi.some(x => x[3])
              ? 'Stavi già giocando? Tocca il tuo nome: ritrovi punti, squadra e ruolo.'
              : 'Oppure sei già in lista? Tocca il tuo nome.',
          ),
          nomi(liberi),
        ]
      : []),
    ...(presi.length
      ? bozza.presi || err // «Ada sta già giocando: tocca il tuo nome qui sotto»: il nome si deve vedere
        ? [
            el(
              'p',
              { class: 's' },
              'Hanno il telefono collegato: per prendere il loro posto serve il loro sì, o quello della TV.',
            ),
            nomi(presi),
          ]
        : [
            el(
              'button',
              {
                class: 'btn',
                on: {
                  click: () => {
                    bozza.presi = 1;
                    disegna();
                  },
                },
              },
              'Prendi il posto di qualcuno',
            ),
          ]
      : []),
  ];
};
let scelgoAv = false; // chi è appena entrato ha aperto la scelta del personaggio
const tastoIco = (i, t, fa) => {
  const e = el('button', { class: 'btn', on: { click: fa } });
  e.innerHTML = ico(i) + t;
  return e;
};
const V = {
  // chi entra ha già il suo personaggio: lo tiene con un tocco, ne prende un altro a caso, o apre la scelta (pochi per volta, per tipo)
  avatar: s => {
    mioAv ||= Avatar.ok(s.me.av) ? s.me.av : Avatar.caso();
    const cambia = a => {
        mioAv = a;
        voce = Avatar.gruppo(a[0]);
        vibra(8);
        manda({ t: 'av', v: a });
        disegna();
      },
      apri = !nuovo || scelgoAv,
      palco = el('div', { class: `palcoav ${apri ? 'basso' : ''}` });
    palco.innerHTML = `<i class="palchetto"></i>${Avatar.figura(mioAv, { posa: 'saluta' }, 'scatto')}`;
    const scelta = apri
      ? [
          el(
            'div',
            { class: 'seg voci', role: 'group', 'aria-label': 'Tipo di personaggio' },
            ...Avatar.GRUPPI.map((x, i) =>
              el('button', { 'aria-pressed': voce === i, on: { click: () => ((voce = i), disegna()) } }, x[0]),
            ),
          ),
          el(
            'div',
            { class: 'pezzi' },
            ...Avatar.GRUPPI[voce][1].map((nome, k) => {
              const i = voce * Avatar.QUANTI + k,
                e = el('button', {
                  'aria-pressed': mioAv[0] === i,
                  'aria-label': nome,
                  on: { click: () => cambia([i, ...mioAv.slice(1)]) },
                });
              e.innerHTML = Avatar.svg([i, mioAv[1]]);
              return e;
            }),
          ),
          el(
            'div',
            { class: 'tinte', role: 'group', 'aria-label': 'Colore' },
            ...Avatar.SFONDI.map((c, i) =>
              el('button', {
                style: `--h:${c}`,
                'aria-label': Avatar.COLORI[i],
                'aria-pressed': mioAv[1] === i,
                on: { click: () => cambia([mioAv[0], i, ...mioAv.slice(2)]) },
              }),
            ),
          ),
          el(
            'div',
            { class: 'cappelli', role: 'group', 'aria-label': 'Cappello' },
            ...[null, ...Avatar.CAPPELLI].map((x, k) => {
              const e = el('button', {
                'aria-pressed': (mioAv[2] ?? -1) === k - 1,
                'aria-label': x ? `Cappello: ${x[0]}` : 'Senza cappello',
                on: { click: () => cambia([...mioAv.slice(0, 2), ...(x ? [k - 1] : [])]) },
              });
              e.innerHTML = x ? Avatar.cappello(k - 1) : ico('ban');
              return e;
            }),
          ),
        ]
      : [
          el(
            'div',
            { class: 'fianco' },
            tastoIco('dices', 'Un altro', () => {
              vibra(8);
              mioAv = null;
              manda({ t: 'av', v: 'caso' }); // lo sceglie la TV: sa quali sono già presi
            }),
            tastoIco('pencil', 'Scelgo io', () => ((scelgoAv = true), disegna())),
          ),
        ];
    return [
      el('h1', {}, nuovo ? 'Questo sei tu' : 'Il tuo personaggio'),
      el(
        'div',
        { class: 'edav' },
        palco,
        ...scelta,
        el(
          'button',
          {
            class: 'btn pri sotto',
            on: {
              click: () => {
                manda({ t: 'av', v: mioAv });
                try {
                  if (!prof) localStorage.setItem('giochi-natale-io', JSON.stringify({ n: s.me.n, av: mioAv }));
                } catch {}
                mioAv = null;
                scelgoAv = false;
                const g = s.me.squadre && nuovo;
                nuovo = false;
                modifica = g ? 'squadra' : false;
                disegna();
              },
            },
          },
          nuovo ? 'Va bene così' : 'Fatto',
        ),
      ),
    ];
  },
  squadra: s => [
    el('h1', {}, s.me.sq ? 'La tua squadra' : 'Scegli la squadra'),
    ...(s.me.squadre ? squadre(s.me) : []),
    modifica
      ? el(
          'button',
          {
            class: 'btn pri',
            on: {
              click: () => {
                modifica = false;
                disegna();
              },
            },
          },
          'Fatto',
        )
      : null,
  ],
  nome: s =>
    Riporta.pagina(s) || [
      // la prima volta, se non c’è una lista di nomi da scorrere. Resta anche quando arriva chi c’è già: il tasto non deve spostarsi
      !s.me && !s.err && !bozza.presi && !s.libere?.some(x => x[3] !== 2) && !(dentro && prof) ? icona([0, 0, 'gruppo']) : null,
      el('h1', {}, s.me ? 'Il tuo nome' : dentro && prof ? 'Chi gioca da qui?' : 'Ciao! Come ti chiami?'),
      s.err ? el('p', { class: 's', role: 'alert', style: 'color:var(--ac)' }, s.err) : null,
      modulo(
        'nome',
        {
          type: 'text',
          maxlength: 16,
          placeholder: 'Nome',
          autocomplete: 'given-name',
          'aria-label': 'Nome',
          value: s.me?.n || (s.err ? '' : io?.n) || '',
        },
        s.me ? 'Salva' : 'Entra',
        v => {
          if (!s.me) nuovo = true;
          modifica = false;
          const o = { t: 'nome', v, b: !!bozza.beve };
          bozza = {};
          // chi entra vede subito che è partito, e il nome si ripete finché non lo si vede arrivato: un messaggio può perdersi
          if (!s.me) {
            prenota = o;
            if (host) manda(o);
            m.className = 'c';
            m.replaceChildren(
              el('h1', {}, `Ciao ${v.trim()}!`),
              el('p', { class: 's' }, SOLO ? 'Un attimo…' : 'Ti collego alla TV…'),
            );
            return;
          }
          manda(o);
        },
        s.me
          ? null
          : el(
              'label',
              { class: 'riga2' },
              el(
                'span',
                {},
                el('b', {}, 'Mini sorpresa alcolica'),
                el('small', {}, 'Ogni tanto può toccarti uno shottino. Si cambia quando vuoi.'),
              ),
              el('input', {
                type: 'checkbox',
                class: 'sw',
                role: 'switch',
                id: 'beve',
                checked: bozza.beve ? '' : false,
                on: { change: e => (bozza.beve = e.target.checked) },
              }),
            ),
      ),
      ...posti(s.libere || [], s.err),
      ...(s.me
        ? [
            el(
              'button',
              {
                class: 'btn',
                on: {
                  click: () => {
                    modifica = 'avatar';
                    if (Avatar.ok(s.me.av)) voce = Avatar.gruppo(s.me.av[0]);
                    disegna();
                  },
                },
              },
              'Cambia immagine',
            ),
            ...(s.me.squadre
              ? [
                  el(
                    'button',
                    {
                      class: 'btn',
                      on: {
                        click: () => {
                          modifica = 'squadra';
                          disegna();
                        },
                      },
                    },
                    'Squadra: ' + (s.me.squadre.find(x => x[0] === s.me.sq)?.[1] || 'scegli'),
                  ),
                ]
              : []),
            el(
              'div',
              { class: 'lista' },
              el(
                'div',
                {},
                'Mini sorpresa alcolica',
                el('button', {
                  class: 'sw',
                  role: 'switch',
                  'aria-checked': !!s.me.beve,
                  'aria-label': 'Mini sorpresa alcolica',
                  on: { click: () => manda({ t: 'beve', v: !s.me.beve }) },
                }),
              ),
              s.me.mis == null
                ? null
                : el(
                    'div',
                    {},
                    el('span', {}, el('b', {}, 'Sfida segreta'), el('small', {}, 'Ogni tanto può arrivarti una sorpresa')),
                    el('button', {
                      class: 'sw',
                      role: 'switch',
                      'aria-checked': !!s.me.mis,
                      'aria-label': 'Sfida segreta',
                      on: { click: () => manda({ t: 'nomis', v: !!s.me.mis }) },
                    }),
                  ),
              Tema.riga(),
              el(
                'div',
                {},
                el('span', {}, el('b', {}, 'Sono in pausa'), el('small', {}, 'Non ti estraggono e nessuno ti aspetta')),
                el('button', {
                  class: 'sw',
                  role: 'switch',
                  'aria-checked': !!s.me.off,
                  'aria-label': 'Sono in pausa',
                  on: { click: () => manda({ t: 'pausa', v: !s.me.off }) },
                }),
              ),
              ...Profili.righe(s),
            ),
            el(
              'button',
              {
                class: 'btn',
                on: {
                  click: () => {
                    modifica = false;
                    if (s.err) manda({ t: 'ok' });
                    disegna();
                  },
                },
              },
              'Torna al gioco',
            ),
            Registro.tutto().length
              ? el(
                  'details',
                  { class: 'registro' },
                  el('summary', {}, 'Collegamento di questo telefono'),
                  el(
                    'div',
                    { class: 'lista' },
                    ...Registro.righe().map(([o, x]) => el('div', {}, el('span', {}, x), el('small', {}, o))),
                  ),
                )
              : null,
          ]
        : dentro && parent.profili.L.length > 1
          ? [el('button', { class: 'btn', on: { click: () => parent.profili.togli(prof) } }, 'Annulla')]
          : []),
    ],
  // si aspetta: di che gioco si parla, a chi tocca, come sto andando
  attesa: s => {
    // chi comanda è nella pagina dei giochi: niente saluto, si sceglie subito
    if (s.cm?.ce != null && !s.chi && !s.ruolo && !s.rientra && !s.ann)
      return [
        ...(s.inv < 2 ? invito(s) : []), // si è ancora soli: prima di tutto il codice da far inquadrare
        el('h1', {}, 'A che si gioca?'),
        ...pulsanti(s),
        ...(s.inv > 1 ? invito(s) : []),
        s.re ? reazioni() : null,
        comandi(s),
      ];
    m.className = `c ${s.cm?.pr ? 'poco' : ''}`; // chi comanda ha le scelte sotto: la figura si fa piccola
    // fuori dai giochi c’è il proprio personaggio, in piedi
    const mia = !s.g && !s.pag && s.me && (inPiedi(s.me.av, { posa: 'saluta' }, 'ciao') || av(s.me.n, s.me.id, s.me.av));
    return [
      s.chi?.length ? el('div', { class: 'chigioca' }, ...s.chi.map(x => av(...x))) : s.g ? icona(s.g) : mia,
      el('h1', {}, s.t),
      s.s
        ? el(
            'p',
            { class: 's' },
            s.cm && !s.g
              ? s.cm.ad
                ? 'Comandi tu: i giochi si scelgono da qui' + (SOLO ? '.' : ', o dalla TV.')
                : 'Sei co-admin: puoi scegliere e avviare i giochi.'
              : s.s,
          )
        : null,
      s.me?.pos && !s.ruolo
        ? el('p', { class: 'posto' }, el('b', {}, `${s.me.pos[0]}°`), ` su ${s.me.pos[1]} in classifica`)
        : null,
      s.rientra ? el('button', { class: 'btn pri', on: { click: () => manda({ t: 'pausa', v: false }) } }, s.rientra) : null,
      s.ann ? el('button', { class: 'btn', on: { click: () => manda({ t: 'sono', v: '' }) } }, 'Annulla') : null,
      ...pulsanti(s),
      ...(s.inv ? invito(s) : []),
      s.ruoli ? ruoliView(s.ruoli) : null,
      s.re ? reazioni() : null,
      s.cm ? comandi(s) : null,
      mia && !s.cm && !s.rientra && !s.ann && !s.b?.length
        ? el(
            'button',
            {
              class: 'btn rifai',
              on: {
                click: () => {
                  modifica = 'avatar';
                  disegna();
                },
              },
            },
            'Cambia personaggio',
          )
        : null,
    ];
  },
  scegli: s => {
    const nomi = s.o.length > 2 && s.nomi,
      fitta = nomi || s.fi || s.due,
      due = s.o.length === 2 && !s.m && !s.li,
      my = s.my;
    return [
      el('h1', {}, s.t),
      s.s ? el('p', { class: 's' }, s.s) : null,
      s.sp ? el('p', { class: 'spunto' }, s.sp) : null,
      ...info(s),
      el(
        'div',
        {
          class: `o ${fitta ? 'g' : ''} ${s.x ? 'via' : ''} ${due ? 'x' : ''} ${my != null && !s.m ? 'f' : ''} ${s.fi ? 'fitte' : ''}`,
        },
        ...s.o.map(([v, l, a]) =>
          el(
            'button',
            {
              'aria-pressed': s.m ? (my || []).includes(v) : my === v,
              on: {
                click: () => {
                  if (s.no?.includes(v)) return Coperta.apri(s.ruolo);
                  if (s.fermo) return; // la scelta fatta non si cambia, ma da fuori la pagina è uguale a quella degli altri
                  navigator.vibrate?.(10);
                  rispondi(s.m ? ((my || []).includes(v) ? my.filter(x => x !== v) : [...(my || []), v]) : v);
                },
              },
            },
            nomi ? (v === 'nessuno' ? nessunoAv() : av(l, v, a)) : null,
            l,
          ),
        ),
      ),
      s.ok ? el('button', { class: 'btn pri', on: { click: () => manda({ t: 'visto', k: s.k }) } }, s.ok) : null,
      my != null && !s.m && !s.b?.length ? inviato(s.inv) : null,
      ...pulsanti(s),
    ];
  },
  // Trivia: quattro risposte colorate come sulla TV; la prima toccata resta. vf: due sole, vera o fake; sp che cosa è successo, link gli articoli
  // s.a: è un compagno del capitano, propone e può cambiare idea; s.pr: è il capitano, e legge le proposte
  quiz: s => [
    s.giu == null
      ? null
      : el('p', { class: `verd ${(s.vo ?? s.my === s.giu) ? 'si' : s.vo === 0 ? '' : 'no'}`, role: 'status' }, s.es),
    el('h1', { class: `dom${forestiera(s.t)}`, dir: 'auto' }, s.t),
    el(
      'div',
      { class: `o q4 ${s.vf ? 'vf' : s.o.length < 4 ? 'lunghe' : ''}` },
      ...s.o.map((t, k) =>
        el(
          'button',
          {
            style: `--h:${(s.vf ? ['#3fc46a', '#ff6a58'] : ['#ff6a58', '#4db8ff', '#ffc51f', '#3fc46a', '#b48aff'])[k]}`,
            class:
              s.giu === k
                ? 'giusta'
                : s.my === k
                  ? s.giu == null
                    ? 'mia'
                    : 'sbagliata'
                  : (s.a ? s.giu : (s.my ?? s.giu)) != null || s.no?.includes(k)
                    ? 'spenta'
                    : '',
            disabled: (s.a ? s.giu : (s.my ?? s.giu)) != null || s.no?.includes(k) ? '' : false,
            on: {
              click: () => {
                if (Buz.presto()) return;
                vibra(15);
                rispondi(k);
              },
            },
          },
          s.vf ? null : el('b', {}, 'ABCDE'[k]),
          el('span', {}, t),
          Proposte.facce(s, k),
        ),
      ),
    ),
    s.a ? Proposte.nota(s) : null,
    s.my != null && s.giu == null && !s.a
      ? el('p', { class: 'f', role: 'status' }, attesa ? 'Invio…' : 'Risposta data. Guarda la TV.')
      : null,
    s.sp ? el('p', { class: 's' }, s.sp) : null,
    s.link?.length
      ? el(
          'p',
          { class: 'fonti' },
          ...s.link
            .filter(([, u]) => /^https:\/\//.test(u))
            .map(([t, u, da]) =>
              el('a', { class: 'fonte', href: u, target: '_blank', rel: 'noopener noreferrer' }, `${t} (${da})`),
            ),
        )
      : null,
  ],
  segreto: s => {
    if (s.carta) return Coperta.pagina(s);
    const b = el(
      'button',
      { class: 'btn', disabled: !s.my && '', on: { click: () => rispondi(true) } },
      s.my ? 'Fatto, guarda la TV' : 'Ho visto',
    );
    if (s.my) b.disabled = true;
    return [
      el('h1', {}, s.t),
      el('p', { class: 's' }, s.s || 'Tieni il telefono verso di te: si vede solo mentre tieni premuto.'),
      ...tieni(
        {
          ...s,
          fatto: () => {
            if (!s.my) b.disabled = false;
          },
        },
        'Tieni premuto per vedere',
      ),
      b,
    ];
  },
  testo: s => [
    el('h1', {}, s.t),
    s.s ? el('p', { class: 's' }, s.s) : null,
    ...info(s),
    modulo(
      'txt',
      {
        type: 'text',
        maxlength: s.max || 90,
        placeholder: s.ph || 'La tua risposta',
        autocomplete: 'off',
        'aria-label': s.ph || 'La tua risposta',
        value: s.my || '',
      },
      s.my ? 'Cambia risposta' : 'Invia',
      v => rispondi(v),
    ),
    s.my ? inviato('Inviata: «' + s.my + '»') : null,
    ...pulsanti(s),
  ],
  // la frase da votare: una pronta, una scritta, o detta a voce
  frase: s => [
    el('h1', {}, s.t),
    el('p', { class: 's' }, s.s),
    s.sp ? el('p', { class: 'spunto' }, s.sp) : null,
    ...info(s),
    s.b?.length ? el('div', { class: 'fianco' }, ...pulsanti(s).reverse()) : null,
    riga({ id: 'fra', placeholder: s.ini, 'aria-label': s.et || 'Scrivi la tua frase', maxlength: s.max || 90 }, v =>
      rispondi(v),
    ),
    ...pulsanti({ ...s, b: s.b2 }, 'lieve'),
  ],
  numero: s => [
    el('h1', {}, s.t),
    s.s ? el('p', { class: 's' }, s.s) : null,
    modulo(
      'num',
      {
        type: 'number',
        inputmode: 'decimal',
        step: 'any',
        placeholder: 'Il tuo numero',
        'aria-label': 'Il tuo numero' + (s.u ? ': ' + s.u : ''),
        unita: s.u,
        value: s.my ?? '',
      },
      s.a ? `Proponi a ${s.a}` : s.my != null ? 'Cambia numero' : 'Invia',
      v => rispondi(+v),
    ),
    s.a ? Proposte.nota(s) : null,
    Proposte.lette(s),
    s.my != null && !s.a
      ? inviato('Inviato: ' + (s.u === 'anno' ? s.my : s.my.toLocaleString('it-IT') + (s.u && s.my !== 1 ? ' ' + s.u : '')))
      : null,
  ],
  voto: s => {
    const n = el('p', { class: 'n' }, bozza.voto ?? s.my ?? 50),
      r = el('input', {
        id: 'voto',
        type: 'range',
        min: 1,
        max: 100,
        'aria-label': 'Voto da 1 a 100',
        on: {
          input: () => {
            bozza.voto = r.value;
            n.textContent = r.value;
          },
        },
      });
    r.value = bozza.voto ?? s.my ?? 50;
    return [
      el('h1', {}, s.t),
      s.s ? el('p', { class: 's' }, s.s) : null,
      n,
      r,
      el(
        'button',
        { class: 'btn pri', on: { click: () => rispondi(+r.value) } },
        s.my != null ? 'Cambia voto' : 'Conferma il voto',
      ),
      s.my != null ? inviato(`Inviato: ${s.my} su 100`) : null,
    ];
  },
  // il narratore di Lupus: che cosa leggere, che cosa fare, chi chiamare
  guida: s => {
    const premi = (a, v) => ({
      click: () => {
        vibra(10);
        manda({ t: 'act', k: s.k, a, v });
      },
    });
    const freccia = () => {
        const e = el('i', { class: 'freccia' });
        e.innerHTML = ico('chevron-right');
        return e;
      },
      scelta = ([v, l, a], i, faccia) =>
        el(
          'button',
          { 'aria-pressed': s.sel.includes(v) || !!s.ct?.[i], on: premi(s.na, v) },
          faccia ? (v === 'nessuno' ? nessunoAv() : av(l, v, a)) : null,
          l,
          s.ct ? el('b', { class: 'voti' }, s.ct[i]) : null,
        ),
      nomi = (s.o || []).slice(s.sopra || 0),
      titolo = el('div', {}, s.mo ? el('p', { class: 'mo' }, s.mo) : null, el('h1', {}, s.t));
    return [
      s.fig ? el('div', { class: 'chiama' }, Coperta.figura(s.fig), titolo) : titolo,
      s.leggi ? el('div', { class: 'leggi' }, el('small', {}, 'Leggi ad alta voce'), s.leggi) : null,
      s.passi && s.esito ? el('p', { class: 'esito', role: 'status' }, s.esito) : null,
      s.fai ? el('p', { class: 's' }, s.fai) : null,
      s.sopra ? el('div', { class: 'o' }, scelta(s.o[0], 0)) : null,
      s.tit ? el('p', { class: 's' }, s.tit) : null,
      nomi.length
        ? el('div', { class: `o ${s.nomi ? 'g' : ''}` }, ...nomi.map((x, i) => scelta(x, i + (s.sopra || 0), s.nomi)))
        : null,
      // la notte riletta: una riga per ruolo, si tocca per correggerla
      s.passi
        ? el(
            'div',
            { class: 'lista notteL' },
            ...s.passi.map(([k, t, , c]) =>
              el('button', { on: premi('passoA', k) }, el('b', {}, t), el('span', {}, c), freccia()),
            ),
          )
        : null,
      // quello che chiude il momento resta in vista anche con tanti nomi
      s.poi || s.passi
        ? el(
            'div',
            { class: 'fondo' },
            !s.passi && s.esito ? el('p', { class: 'esito', role: 'status' }, s.esito) : null,
            s.poi ? el('div', { class: 'leggi' }, el('small', {}, 'Quando hanno finito leggi'), s.poi) : null,
            ...pulsanti(s).slice(0, 1),
          )
        : null,
      ...pulsanti(s).slice(s.poi || s.passi ? 1 : 0),
    ];
  },
  parola: s => (
    (m.className = 'c'),
    [
      el('p', { class: 's' }, s.t),
      // la parola è una carta pescata; in Taboo sotto ci sono le vietate, come sulla carta vera
      el(
        'div',
        { class: `pescata ${s.no ? 'conno' : ''}` },
        el('p', { class: `parola ${s.lunga || s.w.length > 34 ? 'lunga' : ''}`, style: `--n:${largaParola(s.w)}` }, s.w),
        s.no ? el('ul', { class: 'vietate', 'aria-label': 'Parole vietate' }, ...s.no.map(x => el('li', {}, x))) : null,
      ),
      s.s ? el('p', { class: 's' }, s.s) : null,
      ...info(s),
      ...pulsanti(s),
    ]
  ),
};
