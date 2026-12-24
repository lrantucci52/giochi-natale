// Lupus, la guida del narratore: in ogni momento gli dice chi chiamare, che cosa leggere e che cosa toccare.
// guida(R) prepara i dati per il suo telefono (V.guida). Sulla TV quei dati non passano mai.
// Il narratore può usare anche il PC (lupPc): la TV gli mostra solo chi chiamare e che cosa leggere (guidaTv), uguale qualunque cosa succeda.
// Al mattino, con gli occhi aperti, tocca chi non si sveglia: R.s 'segna'.
const narrTel = () => attivo(P(S.lup.narr));
const lupPc = () => !lupTel() && (!!S.R?.L?.pc || !tel(S.lup.narr));
const chiamati = R => {
  // i ruoli da chiamare stanotte, nell'ordine giusto; si chiamano anche se eliminati, se no si capirebbe chi erano
  const n = R.L.notte,
    c = k => R.L.orig.includes(k);
  return [
    n === 1 && c('massoni') && 'massoni',
    n > 1 && c('medium') && R.L.rogo && 'medium',
    c('guardia') && protegge(R) && 'guardia',
    'veggente',
    'lupo',
    c('strega') && morde(R) && 'strega',
    c('gufo') && 'gufo',
    n === 2 && c('mitomane') && 'mitomane',
  ].filter(Boolean);
};
// dal PC i lupi si chiamano prima del veggente: così il narratore, che li vede svegliarsi, sa già che cosa rispondergli.
// Il criceto si sveglia la prima notte, solo per farsi vedere
const chiamatiPc = R => {
  const c = chiamati(R).filter(k => k !== 'lupo');
  c.splice(c.indexOf('veggente'), 0, 'lupo');
  if (c.includes('strega')) c.splice(c.indexOf('lupo') + 1, 0, ...c.splice(c.indexOf('strega'), 1));
  if (R.L.notte === 1 && R.L.orig.includes('criceto')) c.splice(c.indexOf('veggente'), 0, 'criceto');
  return c;
};
// il momento in cui si chiama un ruolo
const chiamata = (R, k) => {
  const L = R.L,
    x = CHIAMATE[k],
    ci = diRuolo(R, k),
    m = L.man[k],
    g = {
      t: x.b,
      fig: k,
      leggi: k === 'lupo' && !morde(R) ? x.prima[0] : x.si[L.notte % x.si.length],
      fai: x.fai,
      poi: x.no,
      b: [['passoF', '', 'Fatto', 'pri']],
    };
  if (!ci.length) return { ...g, fai: 'È stato eliminato: chiamalo lo stesso, aspetta 5 secondi e vai avanti.' };
  if (k === 'massoni' || (k === 'lupo' && !morde(R)))
    return { ...g, fai: `Niente da toccare: aspetta che si guardino. ${ci.length > 1 ? 'Sono' : 'È'} ${names(ci)}.` };
  if (k === 'medium')
    return { ...g, esito: `${name(L.rogo)} ${L.eraLupo ? 'era un lupo: pollice su' : 'non era un lupo: pollice giù'}` };
  if (k === 'strega') {
    const o = stregaO(R, L.man.lupo);
    return {
      ...g,
      fai: L.man.lupo
        ? `I lupi hanno scelto ${name(L.man.lupo)}: indicaglielo. ${o.length ? 'Poi tocca che cosa vuole fare.' : 'Ha finito le pozioni.'}`
        : 'I lupi non hanno scelto nessuno.',
      na: 'stPick',
      o,
      sel: L.st.v,
    };
  }
  const si = {
    veggente: () => (eLupo(R, m) ? 'È un lupo: pollice su' : 'Non è un lupo: pollice giù'),
    mitomane: () =>
      eLupo(R, m)
        ? 'Diventa un lupo: mani ad artiglio'
        : L.r[m] === 'veggente'
          ? 'Diventa veggente: dito sull’occhio'
          : 'Resta un contadino: scuoti la testa',
  }[k];
  return {
    ...g,
    fai:
      k === 'guardia' && lupVietato(R)
        ? `${x.fai} Stanotte ${ci.includes(lupVietato(R)) ? 'non può scegliere se stessa' : `non può scegliere ${name(lupVietato(R))}`}: è lo stesso nome della notte scorsa.`
        : k === 'veggente' && ci.length > 1
          ? 'Ora i veggenti sono due: si accordano su un nome. ' + x.fai
          : x.fai,
    na: 'nPick',
    o: gente(
      L.vivi
        .filter(i =>
          k === 'lupo' ? !eLupo(R, i) : k === 'guardia' ? i !== lupVietato(R) && (S.lup.io || !ci.includes(i)) : !ci.includes(i),
        )
        .map(P),
    ),
    nomi: 1,
    sel: m ? [m] : [],
    esito: m && si ? si() : undefined,
    b: [['passoF', '', m ? 'Fatto' : 'Nessuna scelta, vai avanti', m ? 'pri' : '']],
  };
};
const guida = R => {
  const L = R.L,
    fine = lupVince(R),
    n = R.ps.filter(i => P(i) && !R.vis[i]).length,
    cac = L.cac && {
      fai: `${name(L.cac)} dice un nome ad alta voce: toccalo.`,
      na: 'cac',
      o: gente(L.vivi.map(P)),
      nomi: 1,
      sel: [],
      b: [],
    };
  if (R.s === 'ruoli')
    return {
      t: 'Sei il narratore',
      fai: n
        ? `Ognuno guarda il suo ruolo in segreto. ${n > 1 ? `Mancano ${n} persone` : 'Manca una persona'}.`
        : 'Tutti hanno visto il loro ruolo. Quando c’è silenzio, comincia.',
      b: [['lupNotte', '', n ? 'Comincia lo stesso' : 'Comincia la prima notte', n ? '' : 'pri']],
    };
  if (R.s === 'notte') {
    const c = chiamati(R),
      ora = c.find(k => !L.fatti.includes(k));
    return {
      t: `Notte ${L.notte}`,
      ...(L.passo
        ? chiamata(R, L.passo)
        : {
            leggi: L.fatti.length ? '' : L.frase,
            fai: ora
              ? L.fatti.length
                ? 'Adesso chiama il prossimo.'
                : 'Leggi, aspetta il silenzio, poi chiama il primo ruolo.'
              : 'Li hai chiamati tutti.',
            b: ora ? [] : [[lupPc() && !L.man.lupo ? 'lupSeg' : 'nFine', '', 'Sveglia il villaggio', 'pri']],
          }),
      passi: c.map(k => [k, CHIAMATE[k].b, L.passo === k ? 'qui' : L.fatti.includes(k) ? 'fatto' : k === ora ? 'ora' : '']),
    };
  }
  if (R.s === 'segna')
    return {
      t: 'Chi non si sveglia?',
      fai: 'Fai aprire gli occhi a tutti, poi tocca chi è uscito stanotte.',
      na: 'segna',
      o: gente(L.vivi.map(P)),
      nomi: 1,
      sel: L.segna,
      b: [['segnaF', '', L.segna.length ? 'Conferma' : 'Ci sono ancora tutti', 'pri']],
    };
  if (R.s === 'gufo')
    return {
      t: 'Chi ha scelto il gufo?',
      fai: 'Dillo a tutti e tocca il nome: va al ballottaggio.',
      na: 'gufoV',
      o: gente(L.vivi.map(P)),
      nomi: 1,
      sel: [],
      b: [['gufoV', 'nessuno', 'Nessuno', '']],
    };
  if (R.s === 'alba')
    return {
      t: `Mattina del giorno ${L.notte}`,
      leggi: L.frase,
      ...(cac || {
        b: [
          ['lupG', '', fine ? 'Scopri chi ha vinto' : 'Avvia la discussione', 'pri'],
          ...(L.foto ? [['lupCorr', '', 'Correggi chi è uscito', '']] : []),
        ],
      }),
    };
  if (R.s === 'giorno')
    return {
      t: 'Si discute',
      leggi: L.frase,
      fai: 'Il tempo è sulla TV. Se si bloccano, dai una spinta.',
      b: [
        ['lupV1', '', 'Si vota', 'pri'],
        ['lupSp', '', 'Dai una spinta', ''],
        ['pausa', '', 'Pausa', ''],
      ],
    };
  if (R.s === 'esito') return { t: 'I voti', fai: 'Sono sulla TV.', b: [['lupEs', '', 'Avanti', 'pri']] };
  if (R.s === 'moneta') return { t: 'Pari merito', leggi: L.frase, fai: 'Decide la sorte: guardate la TV.' };
  if (R.b?.turno) {
    const i = R.b.who[0];
    return {
      t: `Vota ${name(i)}`,
      leggi: R.lv.i ? '' : L.frase,
      ...(R.man
        ? {
            fai: `${name(i)} dice un nome ad alta voce: toccalo.`,
            na: 'manV',
            o: opzioni(R.b, i),
            nomi: 1,
            sel: [],
          }
        : { fai: `${name(i)} vota dal telefono. I voti sono sulla TV.` }),
      b: [['chiudiV', '', 'Salta il suo voto', '']],
    };
  }
  if (R.b) {
    const w = chiVota(R.b);
    return {
      t: R.b.t,
      leggi: L.frase,
      fai: `Votano dal telefono: ${w.filter(i => i in R.b.v).length} su ${w.length}.`,
      b: [['chiudiV', '', 'Chiudi il voto', '']],
    };
  }
  if (R.cv)
    return {
      t: { v1: 'Chi sospettate?', v2: 'Chi va al rogo?' }[R.s],
      leggi: R.s === 'v2' ? '' : L.frase,
      fai: `Al tre indicano tutti insieme. Per ogni dito puntato, tocca il nome.${R.s === 'v2' ? ` Non votano ${names(R.sos)}.` : ''}`,
      na: 'contaV',
      o: nomiCv(R).map(i => [i, nomeV(i)]),
      nomi: 1,
      sel: [],
      ct: nomiCv(R).map(i => quantiV(R, i)),
      b: [
        ['contaF', '', `Conferma: ${R.cv.v.length} su ${R.cv.max}`, R.cv.v.length ? 'pri' : ''],
        ...(R.cv.v.length ? [['contaX', '', 'Togli l’ultimo', '']] : []),
      ],
    };
  if (R.s === 'dif') {
    const parla = R.end || R.rest != null,
      chi = R.sos[R.d],
      poi = R.sos[R.d + 1];
    return {
      t: 'Al ballottaggio',
      leggi: parla || R.d ? '' : L.frase,
      fai: parla ? `Sta parlando ${name(chi)}.` : '',
      b: chi
        ? [
            [
              'difVia',
              '',
              parla ? (poi ? `Ha finito, tocca a ${name(poi)}` : 'Ha finito, si vota') : `Si difende ${name(chi)}`,
              'pri',
            ],
            ...(parla ? [] : [['lupV2', '', 'Salta le difese', '']]),
          ]
        : [['lupV2', '', 'Si vota: chi va al rogo?', 'pri']],
    };
  }
  if (R.s === 'unico')
    return {
      t: `${name(R.sos[0])}: rogo o grazia?`,
      leggi: L.frase,
      fai: 'Votano gli altri per alzata di mano. In parità, grazia.',
      b: [
        ['lupUn', 'rogo', 'Rogo', 'pri'],
        ['lupUn', 'grazia', 'Grazia', ''],
      ],
    };
  if (R.s === 'rogo')
    return {
      t: 'Il villaggio ha deciso',
      leggi: L.frase,
      ...(cac || { b: [['lupNotte', '', fine ? 'Scopri chi ha vinto' : 'Cala la notte', 'pri']] }),
    };
  return { t: { fine: 'Partita finita' }[R.s] || 'Lupus in fabula', fai: 'Guarda la TV.' };
};
// la notte dal PC: a sinistra chi chiamare, a destra che cosa leggere. Niente nomi e niente risposte: la TV la vedono tutti
const guidaTv = R => {
  const L = R.L,
    c = chiamatiPc(R),
    k = L.passo,
    x = k && CHIAMATE[k],
    ora = c.find(y => !L.fatti.includes(y)),
    leggi = x ? (k === 'lupo' && !morde(R) ? x.prima[0] : x.si[L.notte % x.si.length]) : L.fatti.length ? '' : L.frase;
  return `<div class="guida"><div class="passi">${big(`Notte ${L.notte}`, 'l')}${c
    .map(
      y =>
        `<button class="btn ${y === ora && !k ? 'pri' : ''} ${L.fatti.includes(y) ? 'fatto' : ''} ${y === k ? 'qui' : ''}" data-a="passoA" data-v="${y}" ${y === k ? 'aria-current="step"' : ''}>${L.fatti.includes(y) ? ico('check') : ''}${esc(CHIAMATE[y].b)}</button>`,
    )
    .join('')}${btn('lupSeg', 'Sveglia il villaggio', ora ? '' : 'pri')}</div>
  <div class="cosa">${x ? `<div class="chiama">${CartaR.ruolo(k)}<h2>${esc(x.b)}</h2></div>` : '<div class="luna"></div>'}${leggi ? `<div class="leggi"><small>Leggi ad alta voce</small>${esc(leggi)}</div>` : ''}${mid(
    esc(
      x
        ? (k === 'lupo' && !morde(R) ? 'Guarda chi sono.' : x.pc) +
            (k === 'lupo' || L.notte < 2 ? '' : ' Se quel ruolo è già fuori, chiamalo lo stesso e aspetta 5 secondi.')
        : ora
          ? `${name(S.lup.narr)}, chiama i ruoli uno alla volta e tieni a mente le scelte: qui non si scrive niente di segreto.`
          : 'Li hai chiamati tutti.',
    ),
    'mu',
  )}${x ? `<div class="leggi"><small>Alla fine leggi</small>${esc(x.no)}</div>${btn('passoF', 'Fatto', 'pri')}` : ''}</div></div>`;
};
const segnaTv = R =>
  `${big('Chi non si sveglia?', 'l')}${mid(`Tutti aprono gli occhi. ${N(S.lup.narr)}, tocca chi è uscito stanotte.`, 'mu')}<div class="row ${R.L.vivi.length > 14 ? 'many' : ''}" style="max-width:76rem">${R.L.vivi.map(i => chip(i, 'segna', R.L.segna.includes(i))).join('')}</div>${btn('segnaF', R.L.segna.length ? 'Conferma' : 'Ci sono ancora tutti', 'pri')}`;
const gufoTv = R =>
  `${big('Chi ha scelto il gufo?', 'l')}${mid(`${N(S.lup.narr)}, dillo a tutti e tocca il nome: va al ballottaggio.`, 'mu')}<div class="row ${R.L.vivi.length > 14 ? 'many' : ''}" style="max-width:76rem">${R.L.vivi.map(i => chip(i, 'gufoV', false)).join('')}</div>${btn('gufoV', 'Nessuno', 'sm', 'nessuno')}`;

Object.assign(ACT, {
  passoA: v => {
    if (chiamati(S.R).includes(v) || chiamatiPc(S.R).includes(v)) S.R.L.passo = v;
  },
  passoF: () => {
    const L = S.R.L;
    if (L.passo && !L.fatti.includes(L.passo)) L.fatti.push(L.passo);
    L.passo = null;
  },
  nPick: v => {
    const L = S.R.L;
    if (L.passo) L.man[L.passo] = L.man[L.passo] === v ? null : v;
  },
  stPick: v => {
    const s = S.R.L.st;
    if (v === 'salva') toggle(s.v, v);
    else s.v = s.v.includes(v) ? s.v.filter(x => x !== v) : [...s.v.filter(x => x === 'salva'), v];
  },
});
