// Gioco: Rispondi o bevi. Come è fatto un gioco: vedi js/tv/partita.js. Le domande: js/testi/bevi.js, più quelle tenute da voi (S.bevMie).
// R.ps chi fa la domanda e chi risponde. R.i la domanda pronta, R.frase quella scritta; nessuna delle due: è detta a voce.
// R.s: 'chi' (sceglie a chi farla), 0 la domanda, 1 risponde o beve?, 2 ha risposto: vale?, 4 com'è finita (R.si 1 ha risposto).
// R.solo 1 se ha detto no uno solo: chi ha risposto può chiedere il voto, una volta (R.rif). S.bev.n quante volte ognuno non ha risposto.
const BEVI_MIE = 60; // quante domande vostre si possono tenere
{
  // quelle tenute stanno in fondo alle pronte, nella loro categoria. Restano nella serata, sul computer
  const pronte = TESTI.bevi;
  Object.defineProperty(TESTI, 'bevi', { get: () => (S.bevMie.length ? [...pronte, ...S.bevMie] : pronte) });
}
const beviDi = R => R.frase ?? (R.i == null ? null : tx(R).t),
  // le persone d'esempio bevono tutte: così provando si vede com'è il gioco
  beviBeve = id => !!(P(id)?.beve || P(id)?.f),
  beviTanti = n => (n > 2 ? 'tre sorsi' : n > 1 ? 'due sorsi' : 'un sorso'),
  beviConta = (id, piu) => (S.bev.q === 'su' ? (S.bev.n[id] || 0) + piu : S.bev.q),
  beviSorsi = R => beviTanti(beviConta(R.ps[1], 0)),
  // che cosa gli tocca se non risponde adesso
  beviPosta = R => (beviBeve(R.ps[1]) ? beviTanti(beviConta(R.ps[1], 1)) : 'una penitenza'),
  beviRifa = R => R.s === 4 && !R.si && R.solo && !R.rif && here().length > 2,
  // la domanda pronta si vede sulla TV solo quando è fatta, o se si sta scegliendo lì
  beviQui = R => !tel(R.ps[0]) || (!!R.qui && R.qui === R.quiK),
  beviScelgono = R => {
    const L = others(R.ps[0]),
      n = L.filter(p => p.id !== S.bev.u);
    return n.length > 1 ? n : L; // mai due volte di fila la stessa persona
  };
G.bevi = {
  n: 'Rispondi o bevi',
  min: 2,
  sub: 'La verità o un sorso',
  cerca: 'obbligo o verita domande scomode sorso bere drink segreti',
  ic: 'beer',
  c: '#c2571a',
  tv: 'Una domanda scomoda: rispondi davanti a tutti, oppure bevi.',
  telefoni: 1,
  categorie: {
    // davanti ai parenti di droghe non si parla: lì restano solo quelle sull'alcol
    get nomi() {
      return [...TEMI_BEVI.map(t => (S.sera === 's' && t === 'Alcol e droghe' ? 'Alcol' : t)), 'Le vostre'];
    },
    su: 1,
  },
  ok: {
    scelte: {
      chiede: ['Chi ha chiesto', 'Chi ha fatto la domanda dice se la risposta vale'],
      tutti: ['Tutti', 'Gli altri votano se la risposta vale. Se siete pari vi mettete d’accordo, o moneta'],
    },
    base: () => 'chiede',
  },
  how: [
    'Uno fa una domanda scomoda a un altro: la scrive dal telefono, la dice a voce o se la fa suggerire.',
    'Chi la riceve sceglie: risponde la verità davanti a tutti, oppure beve. Chi non beve fa una mini penitenza.',
    '1 punto a chi risponde.',
    'Se la risposta è una scusa non vale, e si beve.',
  ],
  opz: () => [
    [
      'Chi non risponde',
      S.bev.q === 'su'
        ? 'Un sorso la prima volta, due la seconda, poi tre. Chi non beve fa una mini penitenza'
        : `Beve ${+S.bev.q > 1 ? 'due sorsi' : 'un sorso'}. Chi non beve fa una mini penitenza`,
      seg(
        'beviQ',
        [
          [1, 'Un sorso'],
          [2, 'Due sorsi'],
          ['su', 'Sempre di più'],
        ],
        S.bev.q,
      ),
    ],
    [
      'A chi si chiede',
      S.bev.a === 'sceglie' ? 'Chi fa la domanda sceglie a chi farla' : 'Escono a caso tutti e due',
      seg(
        'beviA2',
        [
          ['caso', 'A sorteggio'],
          ['sceglie', 'Sceglie chi chiede'],
        ],
        S.bev.a,
      ),
    ],
    [
      'Quanto ci pensa',
      S.bev.t ? `Ha ${aParole(S.bev.t)} per decidere, poi beve` : 'Chi riceve la domanda decide con calma',
      seg(
        'beviT2',
        [
          [0, 'Quanto vuole'],
          [10, '10 s'],
          [20, '20 s'],
        ],
        S.bev.t || 0,
      ),
    ],
    okOpz('bevi'),
    quantiOpz('bevi', 'Quante domande', 'Una a testa'),
    ...(S.bevMie.length
      ? [
          [
            'Le vostre domande',
            `${S.bevMie.length === 1 ? 'Una tenuta' : `${S.bevMie.length} tenute`} da voi: escono insieme alle altre`,
            btn('beviL', S.R?.mie ? 'Fatto' : 'Guarda', 'sm'),
            S.R?.mie
              ? `<div class="bevimie">${S.bevMie
                  .map(
                    (x, k) =>
                      `<p><span>${esc(x.t)}</span><button class="tondo" data-a="beviX" data-v="${k}" aria-label="Elimina: ${esc(x.t)}">${ico('x')}</button></p>`,
                  )
                  .join('')}</div>`
              : '',
          ],
        ]
      : []),
  ],
  ripreso: R => {
    if (R.s === 1 && S.bev.t) clock(S.bev.t);
  },
  init: R => {
    if (S.bev.a === 'sceglie' && here().length > 2) {
      R.ps = [fair('beviC', here())];
      R.s = 'chi';
      return;
    }
    const b = fair('bevi', here());
    R.ps = [fair('beviC', others(b)), b];
  },
  fa: R => ({ chi: 'sceglie a chi chiedere', 0: 'sceglie la domanda', 1: 'sceglie', 2: 'dice se la risposta vale' })[R.s],
  view: R => {
    const [a, b] = R.ps,
      q = beviDi(R);
    if (R.s === 'chi')
      return `<div class="mano">${av(a)}<p class="big">${N(a)}</p></div>${mid('A chi fai la domanda?')}${pick(beviScelgono(R), 'beviC', [])}${row(btn('beviK', ico('dices') + 'A caso', 'sm'))}${giroView('bevi')}`;
    if (R.s === 0) {
      const qui = beviQui(R),
        testa = cast(['Fa la domanda', 'Risponde']);
      return `${testa}${
        q && qui
          ? card(esc(q), info(R), 'l')
          : qui
            ? mid(`${N(a)}, fai una domanda a ${N(b)}. Più è scomoda, meglio è`, 'mu')
            : ''
      }${q ? row(btn('beviV', 'Usa questa', 'pri', R.i), unaltra()) : row(btn('hint', 'Suggerisci una domanda', 'pri'), btn('beviA', 'Domanda fatta a voce'))}${giroView('bevi')}`;
    }
    const f = q
        ? `<div class="bevidom">${card(esc(q), '', q.length > 60 ? 'l' : '')}</div>`
        : big(R.s === 1 ? `Ascoltate ${N(a)}` : 'La domanda a voce', 'l'),
      chi = `<div class="mano">${av(b)}<p class="big">${N(b)}</p></div>`;
    if (R.s === 1)
      return `${f}${chi}${mid(`La verità, oppure <b>${beviPosta(R)}</b>`)}${S.bev.t ? time('breve') : ''}${row(btn('beviR', 'Rispondo', 'pri grande'), btn('beviB', beviBeve(b) ? ico('beer') + 'Bevo' : 'Penitenza', 'grande'), altro(btn('beviU', 'Un’altra domanda', 'sm')))}`;
    if (R.s === 'pari') return f + pariView(R);
    if (R.s === 2)
      return `${f}${chi}${mid(`<b>${N(b)}</b> risponde: ascoltate`)}${R.b ? votoView(R) : `${okDi('bevi') === 'chiede' ? mid(`${N(a)}, la risposta vale?`, 'mu') : mid('La risposta vale?', 'mu')}${row(btn('beviG', 'Vale', 'pri', 1), btn('beviG', 'Non vale', '', 0))}`}`;
    const fine = giroFine('bevi', 'La prossima');
    if (R.si) return `${f}${chi}${big('Ha risposto!', 'l')}${fine}`;
    const rifa = beviRifa(R) && !tel(b) ? btn('beviD', 'Non siete d’accordo? Si vota', 'sm') : '';
    return `${q ? mid(esc(q), 'mu') : ''}${chi}${
      R.m == null
        ? `${R.scade ? mid('Tempo scaduto', 'mu') : ''}<p class="big bevisorso">${ico('beer')}<span>Beve ${beviSorsi(R)}</span></p>${rifa}`
        : `${mid(R.detta ? 'La risposta non vale: mini penitenza' : R.scade ? 'Tempo scaduto: mini penitenza' : 'Non risponde: mini penitenza', 'mu')}${card(TESTI.penitenze[R.m].t, '', 'l')}${row(btn('miniN', 'Cambia penitenza', 'sm'), rifa)}`
    }${fine}`;
  },
  chiuso: (R, b) => {
    const c = conta(b);
    R.solo = 0;
    if (!c.si && !c.no) return; // nessun voto: si tocca «Vale» o «Non vale»
    if (c.si !== c.no) return beviFine(R, (c.si || 0) > (c.no || 0));
    pariApri(R, {
      fra: ['si', 'no'],
      nomi: { si: 'Vale', no: 'Non vale' },
      poi: 'beviPari',
      chi: `La risposta di ${name(R.ps[1])} vale?`,
    });
  },
  tel: (R, id) => {
    const [a, b] = R.ps,
      q = beviDi(R);
    if (R.s === 'pari') return pariTel(R);
    if (R.s === 'chi')
      return id === a
        ? {
            v: 'guida',
            k: `bc${R.id}`,
            t: 'A chi fai la domanda?',
            na: 'beviC',
            nomi: 1,
            o: gente(beviScelgono(R)),
            sel: [],
            b: [['beviK', '', 'A caso', '']],
          }
        : null;
    if (R.s === 0) {
      if (id === b) return attendi('Tra poco tocca a te', `${name(a)} prepara una domanda per te.`);
      if (id !== a) return null;
      const pronta = R.i != null;
      return {
        v: 'frase',
        k: `bv${R.id}`,
        t: `Una domanda a ${name(b)}`,
        s: pronta ? 'Usa questa, oppure scrivine una tua.' : 'Scrivila tu, oppure fattela suggerire.',
        ini: 'La tua domanda…',
        sp: q || undefined,
        es: pronta ? tx(R).es : undefined,
        b: [
          ...(pronta ? [['beviV', R.i, 'Usa questa', 'pri']] : []),
          ['hint', '', pronta ? 'Un’altra' : 'Suggeriscimi una domanda', ''],
        ],
        b2: pronta ? undefined : [['beviA', '', 'La dico a voce', '']],
      };
    }
    if (R.s === 1) {
      if (id === a) return attendi('Domanda fatta', `${name(b)} sceglie: risponde o beve?`);
      if (id !== b) return null;
      return {
        v: 'parola',
        k: `br${R.id}`,
        t: `${name(a)} ti chiede`,
        w: q || 'Ascolta la domanda',
        s: `Rispondi a voce, la verità. Oppure ${beviBeve(b) ? 'bevi ' : 'fai '}${beviPosta(R)}.`,
        b: [
          ['beviR', '', 'Rispondo', 'pri'],
          ['beviB', '', beviBeve(b) ? 'Bevo' : 'Faccio la penitenza', ''],
        ],
      };
    }
    if (R.s === 2) {
      if (id === b)
        return attendi(
          'Rispondi ad alta voce',
          R.b || okDi('bevi') === 'tutti' ? 'Gli altri votano se vale.' : `${name(a)} dice se vale.`,
        );
      if (id !== a || R.b) return null;
      return {
        v: 'parola',
        k: `bg${R.id}`,
        t: `Ascolta ${name(b)}`,
        w: 'La risposta vale?',
        s: q || undefined,
        b: [
          ['beviG', 1, 'Vale', 'pri'],
          ['beviG', 0, 'Non vale', ''],
        ],
      };
    }
    // chi ha scritto una domanda la può tenere tra quelle pronte: solo dal suo telefono, e senza fermare gli altri
    if (id === a && R.frase && !R.ten && S.bevMie.length < BEVI_MIE)
      return {
        v: 'parola',
        k: `bt${R.id}`,
        t: 'Bella domanda?',
        w: R.frase,
        s: 'Se la tieni, può uscire di nuovo tra quelle suggerite.',
        b: [['beviT', '', 'Tienila', '']],
        calmo: 1,
        lib: 1,
      };
    if (id === b && !R.si && (R.m != null || beviRifa(R)))
      return {
        v: 'parola',
        k: `bp${R.id}`,
        t: R.detta ? 'La risposta non vale' : R.scade ? 'Tempo scaduto' : 'Non hai risposto',
        w: R.m == null ? `Bevi ${beviSorsi(R)}` : 'Mini penitenza',
        s: R.m == null ? undefined : TESTI.penitenze[R.m].t,
        b: beviRifa(R) ? [['beviD', '', 'Non è giusto: si vota', '']] : [],
        calmo: 1,
        lib: 1,
      };
    return null;
  },
  mio: (R, id) => (R.s !== 4 || id !== R.ps[1] ? null : R.si ? ['Hai risposto!', ''] : [`Bevi ${beviSorsi(R)}`, 'Salute!']),
  voto: (R, id, k, v) => {
    if (R.s !== 0 || R.ps[0] !== id || k !== `bv${R.id}`) return;
    const t = String(v).replace(/\s+/g, ' ').trim().slice(0, 90);
    if (!t) return;
    R.i = null;
    R.frase = t[0].toUpperCase() + t.slice(1) + (/[.?!…]$/.test(t) ? '' : '?');
    beviFatta(R);
  },
  // non ha deciso in tempo
  end: R => {
    if (R.s !== 1) return;
    R.scade = 1;
    beviFine(R, 0);
  },
};
// la domanda è fatta: adesso l'altro decide, con il tempo se lo avete scelto
const beviFatta = R => {
  R.s = 1;
  if (S.bev.t) clock(S.bev.t);
};
const beviFine = (R, si) => {
  const b = R.ps[1];
  ripensabile(R);
  R.si = si ? 1 : 0;
  R.s = 4;
  S.bev.u = b;
  if (si) return award([[b, 1]]);
  S.bev.n[b] = (S.bev.n[b] || 0) + 1;
  R.m = beviBeve(b) ? null : TESTI.penitenze.indexOf(unoDi(TESTI.penitenze));
  buzz();
};
const beviVota = (R, L) =>
  apriVoto(R, {
    t: `La risposta di ${name(R.ps[1])} vale?`,
    s: beviDi(R) || undefined,
    who: L,
    barre: 1,
    o: [
      ['si', 'Vale'],
      ['no', 'Non vale'],
    ],
  });
const beviScelto = (R, id) => {
  R.ps = [R.ps[0], id];
  R.s = 0;
  const c = (S.turns.bevi ||= {});
  c[id] = (c[id] || 0) + 1;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  beviQ: v => {
    S.bev.q = v === 'su' ? v : +v;
  },
  beviT2: v => {
    S.bev.t = +v;
  },
  beviA2: v => {
    S.bev.a = v;
  },
  beviC: v => {
    const R = S.R;
    if (R.s === 'chi' && beviScelgono(R).some(p => p.id === v)) beviScelto(R, v);
  },
  beviK: () => {
    const R = S.R;
    if (R.s !== 'chi') return;
    const L = beviScelgono(R);
    beviScelto(R, L[rnd(L.length)].id);
  },
  // la domanda è fatta: quella pronta, oppure detta a voce
  beviV: v => {
    const R = S.R;
    if (R.s === 0 && R.i != null && String(R.i) === String(v)) beviFatta(R);
  },
  beviA: () => {
    const R = S.R;
    if (R.s !== 0) return;
    R.i = R.frase = null;
    beviFatta(R);
  },
  // si torna alla scelta: quella di prima, scritta o pronta, non c'è più
  beviU: () => {
    const R = S.R;
    if (R.s !== 1) return;
    basta(R);
    R.i = R.frase = null;
    R.s = 0;
  },
  beviR: () => {
    const R = S.R;
    if (R.s !== 1) return;
    basta(R);
    R.s = 2;
    R.detta = 1;
    const L = conTel(others(R.ps[1]));
    if (okDi('bevi') === 'tutti' && (L.length || S.prova)) beviVota(R, others(R.ps[1]));
  },
  beviB: () => {
    if (S.R.s !== 1) return;
    basta(S.R);
    beviFine(S.R, 0);
  },
  beviG: v => {
    const R = S.R;
    if (R.s !== 2 || R.b) return;
    R.solo = okDi('bevi') === 'chiede' ? 1 : 0;
    beviFine(R, +v);
  },
  beviPari: ([v]) => {
    S.R.s = 2;
    beviFine(S.R, v === 'si');
  },
  beviD: () => {
    const R = S.R,
      [a, b] = R.ps;
    if (!beviRifa(R)) return;
    S.bev.n[b]--;
    Object.assign(R, { rif: 1, s: 2, m: null });
    // votano tutti tranne chi ha appena deciso
    beviVota(
      R,
      others(b).filter(p => p.id !== a),
    );
  },
  beviT: () => {
    const R = S.R;
    if (R.s !== 4 || !R.frase || R.ten) return;
    R.ten = 1;
    const u = t => Parole.semplice(t);
    if (TESTI.bevi.some(x => u(x.t) === u(R.frase))) return say('Questa domanda c’è già');
    S.bevMie.push({ t: R.frase, k: TEMI_BEVI.length, l: S.sera === 's' ? 's' : 'h' });
    say('Domanda tenuta');
  },
  beviL: () => {
    S.R.mie = S.R.mie ? 0 : 1;
    S.R.altre = 1;
  },
  beviX: v => {
    const i = TESTI.bevi.length - S.bevMie.length + +v;
    if (!S.bevMie[+v]) return;
    S.bevMie.splice(+v, 1);
    S.used.bevi = (S.used.bevi || []).filter(x => x !== i).map(x => (x > i ? x - 1 : x));
  },
});
