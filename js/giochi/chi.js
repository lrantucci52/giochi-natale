// Gioco: Indovina chi?. Ogni lato indovina il personaggio segreto di quello dopo. I personaggi: js/testi/chi.js, i disegni:
// js/comune/ritratto.js, chi gioca: js/tv/sfidanti.js, la scelta dal telefono: js/telefono/personaggi.js.
// Un personaggio è il suo numero in TESTI.chi, oppure «m0», «m1»… per quelli aggiunti da voi (S.chiMiei).
// Escono 50 personaggi uguali per tutti (R.rosa), ogni capitano ne sceglie uno in segreto (R.sc), poi nasce la scacchiera: i segreti e altri dei 50.
// R.c le caselle, R.seg la casella segreta di ogni lato, R.via le caselle abbassate da ogni lato, R.t di chi è il turno,
// R.f chiede | abbassa | tenta | esito.
const FILTRI = { t: () => true, r: x => x.r, f: x => !x.r, i: x => x.i };
const chiPersona = k => {
  const x = typeof k === 'string' ? null : TESTI.chi[k];
  return x
    ? { t: x.t, c: x.c, z: x.z, k }
    : { t: S.chiMiei[k.slice(1)] || '?', c: -1, z: `|||||${[...(S.chiMiei[k.slice(1)] || '?')][0].toUpperCase()}`, k };
};
// ne pesca n tra quelli mai usciti, poi tra gli altri
const chiPesca = (n, vale, gia) => {
  const usati = (S.used.chi ||= []),
    L = numeri(TESTI.chi).filter(i => vale(TESTI.chi[i]) && !gia.includes(i)),
    f = L.filter(i => !usati.includes(i)),
    r = [...mix(f), ...mix(L.filter(i => usati.includes(i)))].slice(0, n);
  S.used.chi = [...usati.filter(i => !r.includes(i)), ...r].slice(-400);
  return r;
};
// arriva a n personaggi partendo da quelli già dentro: metà veri e metà inventati, un terzo di donne, non più di un quarto
// dello stesso campo. pesca(quanti, che cosa, già dentro) li estrae
const chiMisto = (dentro, n, pesca) => {
  const noti = () => dentro.filter(k => typeof k === 'number').map(k => TESTI.chi[k]),
    pieno = c => noti().filter(x => x.c === c).length >= Math.ceil(n / 4);
  const aggiungi = (q, f, largo) => {
    for (let i = 0; i < q && dentro.length < n; i++) {
      const r = pesca(1, x => f(x) && (largo || !pieno(x.c)), dentro);
      if (!r.length) return;
      dentro.push(r[0]);
    }
  };
  aggiungi(Math.ceil(n / 3) - noti().filter(x => x.d).length, x => x.d);
  aggiungi(Math.round(n / 2) - noti().filter(x => !x.r).length, x => !x.r);
  aggiungi(n, x => x.r);
  aggiungi(n, () => true);
  aggiungi(n, () => true, 1);
  return mix(dentro);
};
// i 50 tra cui si sceglie, uguali per tutti: i vostri e gli altri a caso
const ROSA = 50;
const chiRosa = R => {
  const ok = FILTRI[R.filtro];
  R.rosa = chiMisto(
    S.chiMiei.map((_, i) => 'm' + i),
    ROSA,
    (n, f, gia) => chiPesca(n, x => ok(x) && f(x), gia),
  );
  R.sc = {};
};
// la scacchiera: i segreti, i vostri e altri presi dagli stessi 50
const chiGriglia = R => {
  const dentro = [...new Set(Object.values(R.sc))];
  for (const k of mix(R.rosa.filter(k => typeof k === 'string')))
    if (dentro.length < S.chiQ && !dentro.includes(k)) dentro.push(k);
  const ordine = chiMisto(dentro, S.chiQ, (n, f, gia) =>
    mix(R.rosa.filter(k => typeof k === 'number' && !gia.includes(k) && f(TESTI.chi[k]))).slice(0, n),
  );
  R.c = ordine.map(chiPersona);
  for (const a of R.sq) R.seg[a] = ordine.indexOf(R.sc[a]);
};
const chiTurno = R => R.sq[R.t],
  chiRestano = (R, a) => R.c.length - (R.via[a] || []).length;
const chiAvanti = R => {
  if (!R.vinti.length) ripBasta();
  R.q = null;
  // chi ha sbagliato il nome ha perso: se resta uno solo, vince lui
  const vivi = R.sq.filter(i => !R.out[i]);
  if (vivi.length === 1 && !R.vinti.length) {
    R.vinti = vivi;
    R.solo = 1;
  }
  // vince subito il primo che indovina: gli altri non hanno un altro turno
  if (R.vinti.length) {
    R.s = 'fine';
    give(R.vinti, 3);
    vittoria();
    return;
  }
  for (;;) {
    if (++R.t >= R.sq.length) R.t = 0;
    const a = chiTurno(R);
    if (R.out[a]) continue;
    if (!R.salta[a]) break;
    R.salta[a] = 0;
  }
  R.f = 'chiede';
  R.n++;
};
const chiProva = (R, i) => {
  const a = chiTurno(R);
  ripensabile(R);
  R.prova = i;
  R.f = 'esito';
  if (R.seg[dopo(R, a)] === i) {
    R.vinti.push(a);
    good();
  } else {
    if (!R.via[a].includes(i)) R.via[a].push(i);
    (S.chiN === 'perso' ? R.out : R.salta)[a] = 1;
    buzz();
  }
};
const chiVia = R => {
  for (const i of R.sq) R.sc[i] ??= R.rosa[rnd(R.rosa.length)];
  chiGriglia(R);
  Object.assign(R, { s: 'gioco', t: -1, f: '', salta: {}, out: {}, vinti: [], n: 0 });
  chiAvanti(R);
};
// un nome con una parola lunga va scritto più piccolo, se no si spezza
const chiNome = x => `<b class="${/\S{11}/.test(x.t) ? 'lungo' : ''}">${esc(x.t)}</b>`;
const chiFaccia = (x, c = '') => `<span class="av foto ritratto ${c}">${Ritratto.svg(x.z, x.c)}</span>`;
const chiScacchiera = (R, a, tocca) =>
  `<div class="scacchi n${R.c.length}">${R.c
    .map((x, i) => {
      const giu = a && R.via[a].includes(i),
        dentro = `${chiFaccia(x)}${chiNome(x)}`;
      return `<button class="casella ${giu ? 'giu' : ''}" data-a="${tocca}" data-v="${i}" ${tocca === 'chiT' ? `aria-pressed="${giu}"` : giu ? 'disabled' : ''}>${dentro}</button>`;
    })
    .join('')}</div>`;
// il capitano senza telefono sceglie su quello di un altro, che se lo fa passare: R.pren { lato chi sceglie, su il telefono, st: 0 da passare, 1 sta scegliendo }
const chiPresta = R => {
  const p = R.pren;
  if (p && R.sq.includes(p.lato) && !capoTel(p.lato) && vicini().some(x => x.id === p.su)) return p;
  const lato = R.sq.find(i => !capoTel(i) && R.sc[i] == null),
    su =
      lato &&
      porta(
        [capo(lato)],
        here().flatMap(x => (latoDi(R, x.id) && latoDi(R, x.id) !== lato ? [x.id] : [])),
      )?.su[0];
  return (R.pren = su ? { lato, su, st: 0 } : null);
};
const chiPrestaTel = (R, id) => {
  const p = chiPresta(R),
    a = latoDi(R, id);
  // prima sceglie per sé, poi lo presta
  if (p?.su !== id || (a && capo(a) === id && R.sc[a] == null)) return null;
  const chi = name(capo(p.lato)),
    k = `cq${R.id}.${R.giri}.${p.lato}.${p.st}`;
  if (R.sc[p.lato] != null)
    return {
      v: 'parola',
      k: k + 'f',
      t: 'Il tuo personaggio',
      w: chiPersona(R.sc[p.lato]).t,
      s: 'Tienilo a mente, poi premi «Fatto» e ridai il telefono.',
      b: [
        ['chiPre', 'fatto', 'Fatto', 'pri'],
        ['chiPre', 'altro', 'Ne voglio un altro', ''],
      ],
    };
  return p.st
    ? { v: 'personaggio', k, o: R.rosa, miei: S.chiMiei, my: null }
    : {
        v: 'parola',
        k,
        t: `Passa il telefono a ${chi}`,
        w: 'Scegli il personaggio',
        s: 'Gli altri non guardano.',
        b: [['chiPre', 'via', `Sono ${chi}`, 'pri']],
      };
};
// i 50 tra cui si sceglie; con «tocca» si sceglie qui: solo se si prova da soli, senza telefono
const chiRosaView = (R, tocca) =>
  `<div class="scacchi n50">${R.rosa
    .map(k => {
      const x = chiPersona(k),
        d = `${chiFaccia(x)}${chiNome(x)}`;
      return tocca ? `<button class="casella" data-a="chiK" data-v="${k}">${d}</button>` : `<div class="casella">${d}</div>`;
    })
    .join('')}</div>`;
// quello che aiuta il capitano a rispondere
const chiFatti = x => {
  const p = typeof x.k === 'number' && TESTI.chi[x.k];
  if (!p) return '';
  return [
    p.r ? 'persona reale' : 'inventato',
    p.d ? 'donna' : 'uomo',
    p.r ? (p.i ? 'italiana' : 'straniera') : p.i ? 'italiano' : '',
    p.r && p.v != null ? (p.v ? 'in vita' : 'non più in vita') : '',
    CAMPI[p.c].toLowerCase(),
  ]
    .filter(Boolean)
    .join(', ');
};

G.chi = {
  n: 'Indovina chi?',
  parola: 'ruolo',
  min: 2,
  prep: 1,
  sub: 'Personaggi famosi',
  cerca: 'personaggi famosi squadre domande',
  ic: 'user-round-search',
  capi: 1,
  c: '#c04fd8',
  tv: 'Domande da sì o no: scoprite il personaggio dell’altra squadra.',
  how: [
    `La TV mostra ${ROSA} personaggi a caso, uguali per tutti. Il capitano di ogni squadra ne sceglie uno in segreto.`,
    'Poi ne restano 24 sulla scacchiera, uguale per tutti: dentro ci sono anche quelli scelti.',
    'A turno una squadra fa una domanda da sì o no sul personaggio degli altri. Poi il capitano abbassa quelli esclusi.',
    'Invece della domanda si può tentare il nome. Attenti: chi sbaglia ha perso, o salta un turno se lo scegliete prima.',
    'Vince subito chi indovina per primo: 3 punti.',
  ],
  opz: () => [
    [
      'Se sbagli il nome',
      S.chiN === 'perso' ? 'Siete fuori: chi resta va avanti' : 'Si continua, ma saltate il turno dopo',
      seg(
        'chiNo',
        [
          ['perso', 'Hai perso'],
          ['salta', 'Salti un turno'],
        ],
        S.chiN,
      ),
    ],
  ],
  init: R => {
    sfidaInit(R, 4);
    Object.assign(R, { filtro: 't', c: [], rosa: [], giri: 0, seg: {}, sc: {}, via: {}, agg: {} });
  },
  view: R => {
    const miei = S.chiMiei;
    if (R.s === 'set')
      return `<div class="due pari">${sfidaView(R)}<div class="blocco"><h3>Personaggi</h3>${seg(
        'chiF',
        [
          ['t', 'Tutti'],
          ['r', 'Persone reali'],
          ['f', 'Inventati'],
          ['i', 'Solo italiani'],
        ],
        R.filtro,
      )}${
        R.altre
          ? `<div class="row l"><span>Sulla scacchiera</span>${seg(
              'chiQ',
              [16, 24, 30].map(n => [n, n]),
              S.chiQ,
            )}</div><form class="add" id="chiA"><input type="text" id="chiN" placeholder="Aggiungi un personaggio tuo" maxlength="24" autocomplete="off" aria-label="Aggiungi un personaggio"><button class="btn pri" aria-label="Aggiungi">${ico('plus')}</button></form>${row(btn('chiNoi', 'Metti anche i vostri nomi', 'sm'))}${
              miei.length
                ? `<div class="row many">${miei.map((x, i) => `<button class="chip nudo" data-a="chiX" data-v="${i}" aria-label="Togli ${esc(x)}">${esc(x)}${ico('x')}</button>`).join('')}</div>`
                : ''
            }`
          : `<div class="row">${apriScelte('Aggiungi i vostri')}</div>`
      }</div></div>${R.sel.length > 1 ? btn('chiG', 'Avanti, i capitani scelgono', 'pri') : ''}`;
    if (R.s === 'segreti') {
      const senza = R.sq.find(i => !capoTel(i) && R.sc[i] == null),
        tutti = R.sq.every(i => R.sc[i] != null);
      const p = chiPresta(R);
      if (senza && !p && !daSoli()) return serveTel(R);
      if (senza && !p && R.apre === senza)
        return `${mid(`<b>${N(senza)}</b>, tocca il tuo personaggio e tienilo a mente`)}${chiRosaView(R, 1)}`;
      return `${mid(tutti ? `<b>Tutti pronti.</b> Adesso ne restano ${S.chiQ}, con dentro i vostri` : `Guardateli bene: ogni capitano ne sceglie uno in segreto${senza && !p ? '' : ', dal telefono'}`)}<div class="row">${R.sq.map(i => latoTag(i, R.sc[i] != null ? ico('check') : '')).join('')}</div>${p ? avviso(`<b>${N(capo(p.lato))}</b> sceglie sul telefono di <b>${N(p.su)}</b>`, 'smartphone') : ''}${chiRosaView(R)}${row(
        senza && !p
          ? btn('chiAp', `Sceglie ${N(T(senza) ? capo(senza) : senza)}`, 'pri', senza)
          : btn('chiVia', tutti ? 'Si comincia' : 'Scegli a caso per chi manca', tutti ? 'pri' : ''),
        Object.keys(R.sc).length ? '' : btn('chiAl', 'Altri 50', ''),
      )}`;
    }
    if (R.s === 'fine')
      return `${mid(R.solo ? 'Gli altri hanno sbagliato il nome: vince' : 'Ha indovinato per primo', 'mu')}${big(NN(R.vinti))}<div class="row svelati">${R.sq
        .map(i => {
          const x = R.c[R.seg[i]];
          return `<div style="--h:${col(i)}">${chiFaccia(x)}<p>${N(i)} aveva</p><b>${esc(x.t)}</b></div>`;
        })
        .join('')}</div>${again('Altra partita')}`;
    const a = chiTurno(R),
      b = dopo(R, a),
      stato = `<div class="row">${R.sq.map(i => `<span class="chip nudo t ${i === a ? 'attivo' : ''}" style="--h:${col(i)}">${N(i)}<b>${R.vinti.includes(i) ? ico('check') : R.out[i] ? ico('x') : chiRestano(R, i)}</b></span>`).join('')}</div>`;
    if (R.f === 'esito') {
      const si = R.vinti.includes(a) && R.seg[b] === R.prova,
        x = R.c[R.prova];
      return `${stato}${mid(`${N(a)} dice`)}${chiFaccia(x, 'grande')}${big(esc(x.t))}${mid(si ? 'Giusto! Era il personaggio segreto.' : `No, non è il personaggio. ${R.out[a] ? `${N(a)}: partita finita.` : 'Al prossimo giro saltano il turno.'}`)}${row(btn('chiN', 'Avanti', 'pri'), ripTasto())}`;
    }
    const testa =
      R.f === 'chiede'
        ? mid(`<b>${N(a)}</b> fa una domanda a <b>${N(b)}</b>${R.q == null ? '' : `: «${CHI_DOMANDE[R.q].t}»`}`)
        : R.f === 'abbassa'
          ? mid(`Risposta: <b>${R.risp ? 'sì' : 'no'}</b>. ${N(a)}, ${T(a) ? 'abbassate' : 'abbassa'} i personaggi esclusi`)
          : mid(
              `${N(a)}, quale nome ${T(a) ? 'dite' : 'dici'}?${S.chiN === 'perso' ? (T(a) ? ' Se sbagliate avete perso' : ' Se sbagli hai perso') : ''}`,
            );
    return `${stato}${testa}${chiScacchiera(R, a, R.f === 'tenta' ? 'chiPr' : 'chiT')}${
      R.f === 'chiede'
        ? row(
            btn('chiR', 'Ha risposto sì', 'ok', 1),
            btn('chiR', 'Ha risposto no', '', 0),
            btn('chiP', 'Tentano il nome'),
            altro(btn('chiH', 'Suggerisci una domanda', 'sm'), btn('chiR', 'Non si può dire', 'sm', -1)),
          )
        : R.f === 'abbassa'
          ? row(btn('chiN', 'Fatto', 'pri'), ripTasto())
          : btn('chiP', 'Ci ripensano')
    }`;
  },
  // senza TV: quanti ne restano a ognuno, e la scacchiera di chi sta indovinando
  tavola: R => {
    if (R.s === 'segreti')
      return [
        ['p', R.sq.every(i => R.sc[i] != null) ? 'Tutti pronti' : 'Ogni capitano sceglie in segreto'],
        Tavola.lati(R, i => (R.sc[i] != null ? '✓' : '…')),
      ];
    const faccia = (i, giu) => [R.c[i].t, R.c[i].z, R.c[i].c, giu ? 1 : 0];
    if (R.s === 'fine')
      return [
        ['vince', R.solo ? 'Gli altri hanno sbagliato il nome: vince' : 'Ha indovinato per primo', names(R.vinti), []],
        ...R.sq.flatMap(i => [
          ['m', `Il personaggio di \u0002${name(i)}\u0003`],
          ['facce', [faccia(R.seg[i])]],
        ]),
      ];
    if (R.s !== 'gioco') return null;
    const a = chiTurno(R),
      b = dopo(R, a),
      stato = Tavola.lati(R, i => (R.vinti.includes(i) ? '✓' : R.out[i] ? '✗' : chiRestano(R, i)), a);
    if (R.f === 'esito') {
      const si = R.vinti.includes(a) && R.seg[b] === R.prova;
      return [
        ['p', `\u0002${name(a)}\u0003: è lui o lei?`],
        ['facce', [faccia(R.prova)]],
        ['timbro', si ? 'Giusto!' : 'No', si ? 1 : 0],
        ...(si ? [] : [['m', R.out[a] ? `${name(a)}: partita finita.` : 'Al prossimo giro si salta il turno.']]),
        stato,
      ];
    }
    return [
      R.f === 'chiede'
        ? ['p', `\u0002${name(a)}\u0003 fa una domanda a \u0002${name(b)}\u0003`]
        : R.f === 'abbassa'
          ? ['p', `Risposta: \u0002${R.risp ? 'sì' : 'no'}\u0003. ${name(a)} abbassa gli esclusi`]
          : ['p', `\u0002${name(a)}\u0003 sta per dire il nome`],
      stato,
      ['facce', R.c.map((_, i) => faccia(i, R.via[a].includes(i)))],
    ];
  },
  tel: (R, id) => {
    const a = latoDi(R, id),
      mio = a && capo(a) === id;
    if (R.s === 'set')
      return S.chiMiei.length < 12
        ? {
            v: 'testo',
            lib: 1,
            k: `ca${R.id}.${R.agg[id] || 0}`,
            max: 24,
            t: 'Aggiungi un personaggio famoso',
            s: R.agg[id] ? 'Aggiunto! Se vuoi, scrivine un altro.' : 'Se vuoi: comparirà tra quelli da scegliere.',
          }
        : { v: 'attesa', t: 'Indovina chi?', s: 'I personaggi aggiunti bastano. Guarda la TV.' };
    const pre = R.s === 'segreti' && chiPrestaTel(R, id);
    if (pre) return pre;
    if (!a) return { v: 'attesa', t: 'Indovina chi?', s: 'Stavolta fai il tifo. Guarda la TV.' };
    if (R.s === 'segreti')
      return mio
        ? { v: 'personaggio', k: `cs${R.id}.${R.giri}`, o: R.rosa, miei: S.chiMiei, my: R.sc[a] ?? null }
        : {
            v: 'attesa',
            t: R.sc[a] == null ? 'Quasi pronti' : 'Scelto!',
            s:
              R.sc[a] == null
                ? `${name(capo(a))} sceglie il personaggio della squadra: consigliatelo sottovoce.`
                : `Avete ${chiPersona(R.sc[a]).t}. Non ditelo a nessuno.`,
          };
    if (R.s !== 'gioco') return null;
    const t = chiTurno(R),
      b = dopo(R, t),
      caselle = () => R.c.map((x, i) => [i, x.t, x.z, x.c]);
    if (mio && a === t) {
      if (R.f === 'chiede')
        return {
          v: 'parola',
          k: `ct${R.id}.${R.n}.${R.q}`,
          t: 'Tocca alla tua squadra',
          w: 'Fate una domanda',
          s: R.q == null ? `A voce, a ${name(b)}: da sì o no.` : `Per esempio: ${CHI_DOMANDE[R.q].t}`,
          b: [
            ['chiH', '', 'Suggerisci', ''],
            ['chiP', '', 'Diciamo il nome', 'pri'],
          ],
        };
      if (R.f === 'abbassa')
        return {
          v: 'facce',
          k: `cb${R.id}.${R.n}`,
          m: 1,
          t: `Risposta: ${R.risp ? 'sì' : 'no'}`,
          s: 'Tocca i personaggi da escludere.',
          my: R.via[a],
          o: caselle(),
        };
      if (R.f === 'tenta')
        return {
          v: 'facce',
          k: `cp${R.id}.${R.n}`,
          t: 'Chi è?',
          s: T(a)
            ? S.chiN === 'perso'
              ? 'Attenti: se sbagliate avete perso.'
              : 'Se sbagliate saltate il prossimo turno.'
            : S.chiN === 'perso'
              ? 'Attenzione: se sbagli hai perso.'
              : 'Se sbagli salti il prossimo turno.',
          my: null,
          o: caselle().filter(([i]) => !R.via[a].includes(i)),
        };
    }
    if (mio && a === b && R.f === 'chiede') {
      const x = R.c[R.seg[a]];
      return {
        v: 'parola',
        k: `cr${R.id}.${R.n}`,
        t: `${name(t)} fa una domanda`,
        w: 'Che cosa rispondi?',
        s: chiFatti(x)
          ? `Il vostro: ${chiFatti(x)}. Se è un’opinione, decidete voi.`
          : 'Se è un’opinione, vale quello che pensa la tua squadra.',
        b: [
          ['chiR', 1, 'Sì', 'ok'],
          ['chiR', 0, 'No', 'pri'],
          ['chiR', -1, 'Non si può dire', ''],
        ],
      };
    }
    if (R.f === 'esito') {
      const si = R.vinti.includes(t);
      return attendi(
        a === t ? (si ? 'Avete indovinato!' : 'Sbagliato!') : `${name(t)} ${si ? 'ha indovinato' : 'ha sbagliato'}`,
        'Guarda la TV.',
      );
    }
    // chi ha sbagliato il nome non gioca più, ma il suo personaggio è ancora da scoprire
    if (R.out[a])
      return attendi(
        T(a) ? 'Siete fuori' : 'Sei fuori',
        `Tocca a ${name(t)}. ${T(a) ? 'Rispondete' : 'Rispondi'} ancora alle domande sul personaggio.`,
      );
    return attendi(
      a === t
        ? 'Tocca alla tua squadra'
        : R.f === 'tenta'
          ? `${name(t)} prova a dire il nome`
          : a === b
            ? R.f === 'abbassa'
              ? 'Avete risposto'
              : 'Fanno la domanda a voi'
            : `Tocca a ${name(t)}`,
      'Guarda la TV.',
    );
  },
  mio: (R, id) => (R.s === 'fine' ? finita(R.vinti, latoDi(R, id)) : null),
  suo: R =>
    R.s === 'gioco' && R.f !== 'esito'
      ? [
          [capo(chiTurno(R)), 'chiT chiPr chiP chiH' + (R.f === 'abbassa' ? ' chiN' : '')],
          [capo(dopo(R, chiTurno(R))), 'chiR'],
        ]
      : [],
  ruolo: (R, id) => {
    const a = latoDi(R, id);
    return a && R.s === 'gioco'
      ? {
          b: 'il personaggio',
          l: 'Il personaggio della tua squadra',
          w: R.c[R.seg[a]].t,
          d: `Lo deve scoprire ${name(R.sq[(R.sq.indexOf(a) + R.sq.length - 1) % R.sq.length])}.`,
        }
      : null;
  },
  voto: (R, id, k, v) => {
    if (R.s === 'set') {
      if (k === `ca${R.id}.${R.agg[id] || 0}` && chiAggiungi(v)) R.agg[id] = (R.agg[id] || 0) + 1;
      return;
    }
    const a = latoDi(R, id),
      p = R.s === 'segreti' && R.pren;
    if (p && p.su === id && p.st && k === `cq${R.id}.${R.giri}.${p.lato}.1`) {
      if (R.rosa.includes(v)) R.sc[p.lato] = v;
      return;
    }
    if (!a || capo(a) !== id) return;
    if (k === `cs${R.id}.${R.giri}` && R.s === 'segreti' && R.rosa.includes(v)) R.sc[a] = v;
    else if (R.s === 'gioco' && chiTurno(R) === a) {
      if (k === `cb${R.id}.${R.n}` && R.f === 'abbassa' && Array.isArray(v))
        R.via[a] = [...new Set(v.filter(i => R.c[i]).map(Number))];
      if (k === `cp${R.id}.${R.n}` && R.f === 'tenta' && R.c[v] && !R.via[a].includes(+v)) chiProva(R, +v);
    }
  },
  letto: (R, id, k) => {
    if (R.s === 'gioco' && k === `cb${R.id}.${R.n}` && R.f === 'abbassa' && capo(chiTurno(R)) === id) chiAvanti(R);
  },
  uscito: sfidaUscito,
};
const chiAggiungi = t => {
  t = String(t).replace(/\s+/g, ' ').trim().slice(0, 24);
  const L = S.chiMiei;
  if (!t || L.length >= 12) return false;
  if (!L.some(x => x.toLowerCase() === t.toLowerCase())) L.push(t);
  return true;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  chiNo: v => {
    S.chiN = v;
  },
  chiF: v => (S.R.filtro = v),
  chiQ: v => {
    S.chiQ = +v;
  },
  chiX: v => {
    S.chiMiei.splice(+v, 1);
  },
  chiNoi: () => {
    const c = here().filter(p => !S.chiMiei.some(x => x.toLowerCase() === p.name.toLowerCase()));
    c.forEach(p => chiAggiungi(p.name));
    if (S.chiMiei.length >= 12) say('Se ne possono aggiungere 12: togliete chi volete');
  },
  chiG: () => {
    const R = S.R;
    if (sfidaPochi(R)) return;
    R.sq = mix(R.sel);
    R.sq.forEach(i => (R.via[i] = []));
    chiRosa(R);
    R.s = 'segreti';
  },
  chiAp: v => (S.R.apre = v),
  // sul telefono prestato
  chiPre: v => {
    const R = S.R,
      p = R.pren;
    if (R.g !== 'chi' || R.s !== 'segreti' || !p) return;
    if (v === 'via') p.st = 1;
    else if (v === 'altro') delete R.sc[p.lato];
    else R.pren = null;
  },
  chiAl: () => {
    S.R.giri++;
    chiRosa(S.R);
  },
  chiK: v => {
    const R = S.R,
      k = v[0] === 'm' ? v : +v;
    if (R.rosa.includes(k)) R.sc[R.apre] = k;
    R.apre = null;
    say('Scelto. Potete girarvi');
  },
  chiVia: () => chiVia(S.R),
  chiR: v => {
    const R = S.R;
    if (+v < 0) {
      R.q = null;
      R.n++;
      return say('Non si può dire: fate un’altra domanda');
    }
    ripensabile(R);
    R.risp = +v;
    R.f = 'abbassa';
  },
  chiH: () => {
    const R = S.R,
      L = numeri(CHI_DOMANDE).filter(i => i !== R.q);
    R.q = L[rnd(L.length)];
  },
  chiP: () => (S.R.f = S.R.f === 'tenta' ? 'chiede' : 'tenta'),
  chiT: v => {
    const R = S.R;
    toggle(R.via[chiTurno(R)], +v);
  },
  chiPr: v => chiProva(S.R, +v),
  chiN: () => chiAvanti(S.R),
});
