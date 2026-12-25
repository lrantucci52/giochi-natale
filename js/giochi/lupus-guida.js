// Lupus, la guida del narratore: chi chiamare, che cosa leggere e che cosa toccare, un passo per volta.
// guida(R) prepara i dati per il suo telefono (V.guida): lì ci sono i nomi e le risposte, che sulla TV non passano mai.
// La TV (nottata) mostra in grande chi si sveglia e che cosa deve fare: dipende solo dal ruolo chiamato, mai da chi è o da che cosa sceglie.
// Se il narratore usa il PC (lupPc) lì ci sono anche le frasi da leggere, e al mattino tocca chi non si sveglia: R.s 'segna'.
// L.pc si racconta dal PC; L.voluto l'ha scelto lui, anche se ha il telefono acceso: allora il suo telefono non guida più.
const narrTel = () => attivo(P(S.lup.narr));
const lupPc = () => !lupTel() && (!!S.R?.L?.pc || !tel(S.lup.narr));
const narrPassivo = R => !!R.L?.pc && (!!R.L.voluto || R.s === 'notte');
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
const giroNotte = R => (lupPc() ? chiamatiPc(R) : chiamati(R));
// il primo ancora da chiamare, dopo k se k è quello di adesso
const prossimo = (R, k) => giroNotte(R).find(x => x !== k && !R.L.fatti.includes(x));
const primaL = k => k[0].toUpperCase() + k.slice(1);
// chi non arriva al mattino se la notte finisce così, con quello che ha scelto ognuno. v chi hanno scelto i lupi
const lupMorti = (R, v) => {
  const L = R.L,
    st = diRuolo(R, 'strega').length ? L.st.v : [],
    g = protegge(R) && scelte(R, 'guardia').find(i => i !== L.prot),
    cura = L.heal && v && st.includes('salva'),
    vel = L.pois && st.find(x => x[0] === 'x')?.slice(1);
  return [
    ...new Set([
      ...(v && v !== g && !cura && L.r[v] !== 'criceto' ? [v] : []),
      ...scelte(R, 'veggente').filter(i => L.r[i] === 'criceto'),
      ...(vel && vivo(R, vel) ? [vel] : []),
    ]),
  ];
};
// come si chiama un ruolo: t e tv per chi si sveglia, si da leggere. La notte in cui i lupi si riconoscono e basta è diversa
const voceDi = (R, k) => {
  const x = CHIAMATE[k],
    p = k === 'lupo' && !morde(R) ? x.prima : {},
    pc = lupPc();
  return {
    ...x,
    tv:
      p.tv || (pc && x.tvPc) || x.tv + (k === 'guardia' && R.L.notte > 2 ? ' Non può essere la stessa della notte scorsa.' : ''),
    si: p.si || (pc && x.siPc) || x.si[R.L.notte % x.si.length],
    pc: p.pc || x.pc,
  };
};
// il momento in cui si chiama un ruolo
const chiamata = (R, k) => {
  const L = R.L,
    x = voceDi(R, k),
    ci = diRuolo(R, k),
    m = L.man[k],
    tutti = giroNotte(R),
    poi = prossimo(R, k),
    vai = (t, c = 'pri') => [
      ['passoF', '', poi ? `${t}, ${CHIAMATE[poi].b}` : t, c],
      ...(tutti.indexOf(k) > 0 ? [['passoI', '', 'Torna indietro', '']] : []),
    ],
    g = {
      mo: `Notte ${L.notte}, chiamata ${tutti.indexOf(k) + 1} di ${tutti.length}`,
      t: x.t,
      fig: k,
      leggi: x.si,
      fai: x.fai,
      poi: x.no,
      b: vai('Fatto'),
    };
  if (!ci.length) return { ...g, fai: 'Questo ruolo è già fuori: leggi lo stesso, aspetta 5 secondi e vai avanti.' };
  if (k === 'massoni' || (k === 'lupo' && !morde(R)))
    return { ...g, fai: `Niente da toccare: aspetta che si guardino. ${ci.length > 1 ? 'Sono' : 'È'} ${names(ci)}.` };
  if (k === 'medium')
    return { ...g, esito: `${name(L.rogo)} ${L.eraLupo ? 'era un lupo: pollice su' : 'non era un lupo: pollice giù'}` };
  if (k === 'strega') {
    const o = stregaO(R, L.man.lupo).map(([v, l]) => (v[0] === 'x' ? [v, name(v.slice(1)), P(v.slice(1)).av] : [v, l])),
      salva = o[0]?.[0] === 'salva';
    return {
      ...g,
      fai: `${L.man.lupo ? `I lupi hanno scelto ${name(L.man.lupo)}: indica quella persona alla strega.` : 'I lupi non hanno scelto nessuno.'}${o.length ? '' : ' Ha finito le pozioni.'}`,
      na: 'stPick',
      o,
      nomi: 1,
      // la pozione che salva sta da sola, sopra i nomi
      sopra: salva ? 1 : 0,
      tit: o.length > (salva ? 1 : 0) ? 'Vuole eliminare qualcuno? Tocca il nome' : '',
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
    b: m ? vai('Fatto') : vai('Nessuna scelta', ''),
  };
};
// che cosa ha fatto ogni ruolo stanotte, in poche parole
const riassunto = (R, k) => {
  const L = R.L,
    m = scelte(R, k)[0],
    st = L.st.v,
    x = st.find(y => y[0] === 'x')?.slice(1);
  if (!diRuolo(R, k).length) return 'già fuori';
  if (k === 'massoni' || (k === 'lupo' && !morde(R))) return 'si sono riconosciuti';
  if (k === 'medium') return `${name(L.rogo)} ${L.eraLupo ? 'era un lupo' : 'non era un lupo'}`;
  if (k === 'strega')
    return (
      [st.includes('salva') && L.man.lupo && `salva ${name(L.man.lupo)}`, x && `elimina ${name(x)}`].filter(Boolean).join(', ') ||
      'nessuna pozione'
    );
  if (!m) return 'nessuna scelta';
  return (
    {
      veggente: `${name(m)}, ${eLupo(R, m) ? 'è un lupo' : 'non è un lupo'}`,
      guardia: `protegge ${name(m)}`,
      mitomane: `${name(m)}, ${eLupo(R, m) ? 'diventa un lupo' : L.r[m] === 'veggente' ? 'diventa veggente' : 'resta un contadino'}`,
    }[k] || name(m)
  );
};
// prima di svegliare tutti il narratore rilegge la notte: vede chi non arriva al mattino, e se ha sbagliato tocca la riga
const riepilogo = R => {
  const L = R.L,
    v = vittima(R),
    fuori = lupMorti(R, v),
    cac = fuori.find(i => L.r[i] === 'cacciatore');
  return {
    mo: `Notte ${L.notte}`,
    t: 'Com’è andata',
    esito: fuori.length
      ? `Al mattino ${names(fuori)} non si ${fuori.length > 1 ? 'svegliano' : 'sveglia'}`
      : 'Al mattino ci sono ancora tutti',
    fai: [
      v &&
        !fuori.includes(v) &&
        `I lupi hanno scelto ${name(v)}, ma ${L.r[v] === 'criceto' ? 'il criceto mannaro non lo possono eliminare' : L.st.v.includes('salva') && L.heal ? 'la strega usa la pozione che salva' : 'la guardia protegge quella persona'}.`,
      cac && `${name(cac)} era il cacciatore: appena tutti sono svegli sceglie chi portare con sé.`,
      'Hai sbagliato a segnare? Tocca la riga e correggi.',
    ]
      .filter(Boolean)
      .join(' '),
    b: [['nFine', '', 'Sveglia il villaggio', 'pri']],
    passi: giroNotte(R).map(k => [k, { lupo: 'Lupi' }[k] || RUOLI[k].n, 'fatto', riassunto(R, k)]),
  };
};
const guida = R => {
  const L = R.L;
  if (narrPassivo(R))
    return {
      t: 'Racconti dal PC',
      fai: 'Le frasi da leggere e i tasti sono sulla TV.',
      b: [['lupTelN', '', 'Racconta dal telefono', '']],
    };
  const fine = lupVince(R),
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
    if (L.passo) return chiamata(R, L.passo);
    const ora = prossimo(R);
    if (!ora) return riepilogo(R);
    return {
      t: `Notte ${L.notte}`,
      leggi: L.fatti.length ? '' : (L.leggi ?? L.frase),
      fai: L.fatti.length ? '' : 'Quando c’è silenzio, chiama il primo ruolo.',
      b: [['passoA', ora, primaL(CHIAMATE[ora].b), 'pri']],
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
      fai: 'Il voto è chiuso. Di’ a tutti chi ha scelto il gufo e tocca il nome: va al ballottaggio.',
      na: 'gufoV',
      o: gente(L.vivi.map(P)),
      nomi: 1,
      sel: [],
      b: [['gufoV', 'nessuno', 'Nessuno', '']],
    };
  if (R.s === 'alba')
    return {
      t: `Mattina del giorno ${L.notte}`,
      leggi: L.leggi ?? L.frase,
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
      leggi: L.leggi ?? L.frase,
      fai: lupTempo(R)
        ? 'Il tempo è sulla TV. Il voto parte solo quando tocchi «Si vota»: da lì non si discute più.'
        : L.libero
          ? 'Non c’è un tempo massimo. Quando avete finito tocca «Si vota»: da lì non si discute più.'
          : 'Il tempo è finito. Tocca «Si vota» e la discussione si chiude.',
      b: [
        ['lupV1', '', 'Si vota', 'pri'],
        ['lupSp', '', 'Dai una spinta', ''],
        ...(lupTempo(R) ? [['pausa', '', 'Pausa', '']] : []),
      ],
    };
  if (R.s === 'esito') return { t: 'I voti', fai: 'Sono sulla TV.', b: [['lupEs', '', 'Avanti', 'pri']] };
  if (R.s === 'pari') {
    const p = R.pari;
    return {
      t: 'Pari merito',
      leggi: L.leggi ?? L.frase,
      ...(p.presi
        ? { fai: 'Decide la sorte: guardate la TV.' }
        : {
            fai: `${p.chi} Se si mettono d’accordo tocca ${p.posti > 1 ? `${p.posti} nomi` : 'il nome'}, se no tira a sorte.`,
            na: 'pariS',
            o: gente(p.fra.map(P)),
            nomi: 1,
            sel: p.sel,
            b: [
              ...(p.sel.length === p.posti ? [['pariOk', '', pariEsito(p, p.sel), 'pri']] : []),
              ['pariM', '', p.fra.length === 2 ? 'Lancia la moneta' : 'Tira a sorte', ''],
            ],
          }),
    };
  }
  if (R.b?.turno) {
    const i = R.b.who[0];
    return {
      t: `Vota ${name(i)}`,
      leggi: R.lv.i ? '' : (L.leggi ?? L.frase),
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
      leggi: L.leggi ?? L.frase,
      fai: `Votano dal telefono: ${w.filter(i => i in R.b.v).length} su ${w.length}.`,
      b: [['chiudiV', '', 'Chiudi il voto', '']],
    };
  }
  if (R.cv)
    return {
      t: { v1: 'Chi sospettate?', v2: 'Chi va al rogo?' }[R.s],
      leggi: R.s === 'v2' ? '' : (L.leggi ?? L.frase),
      fai: `${lupSchede() ? 'Ognuno scrive un nome su un biglietto e lo piega. Aprili tu: per ogni biglietto tocca il nome, senza dire chi l’ha scritto.' : 'Al tre indicano tutti insieme. Per ogni dito puntato, tocca il nome.'}${R.s === 'v2' ? ` Non votano ${names(R.sos)}.` : ''}`,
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
    const parla = lupTempo(R),
      chi = R.sos[R.d],
      poi = R.sos[R.d + 1];
    return {
      t: 'Al ballottaggio',
      leggi: parla || R.d ? '' : (L.leggi ?? L.frase),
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
      leggi: L.leggi ?? L.frase,
      fai: `Votano gli altri ${lupSchede() ? 'con un biglietto piegato' : 'per alzata di mano'}. In parità, grazia.`,
      b: [
        ['lupUn', 'rogo', 'Rogo', 'pri'],
        ['lupUn', 'grazia', 'Grazia', ''],
      ],
    };
  if (R.s === 'rogo')
    return {
      t: 'Il villaggio ha deciso',
      leggi: L.leggi ?? L.frase,
      ...(cac || { b: [['lupNotte', '', fine ? 'Scopri chi ha vinto' : 'Cala la notte', 'pri']] }),
    };
  return { t: { fine: 'Partita finita' }[R.s] || 'Lupus in fabula', fai: 'Guarda la TV.' };
};
// la notte sulla TV: chi si sveglia legge da lontano che cosa deve fare. Con il PC ci sono anche le frasi del narratore
const nottata = R => {
  const L = R.L,
    pc = lupPc(),
    k = L.passo,
    ora = prossimo(R, k),
    leggi = (t, dopo) =>
      `<div class="leggi"><small>Leggi ad alta voce</small>${esc(t)}${dopo ? `<small class="dopo">Quando hanno finito</small>${esc(dopo)}` : ''}</div>`,
    tuo = pc ? '' : btn('lupPc', 'Racconta dal PC', 'sm');
  if (k) {
    const x = voceDi(R, k),
      c = giroNotte(R);
    return `<div class="sveglia" style="--luce:${TINTE_CARTE[k][0]}">${CartaR.ruolo(k)}<div><p class="mid mu">Notte ${L.notte}</p>${big(esc(x.t))}<p class="compito">${esc(x.tv)}</p><p class="mid mu">${['lupo', 'massoni'].includes(k) ? 'Poi richiudete' : 'Poi richiudi'} gli occhi, quando lo dice il narratore.</p></div></div>${
      pc
        ? `${leggi(x.si, x.no)}<p class="nota mu">${esc(x.pc)}${k === 'lupo' || L.notte < 2 ? '' : ' Se questo ruolo è già fuori, leggi lo stesso e aspetta 5 secondi.'}</p>${row(btn('passoF', ora ? `Fatto, ${CHIAMATE[ora].b}` : 'Fatto', 'pri'), c.indexOf(k) ? btn('passoI', 'Torna indietro', 'sm') : '')}`
        : ''
    }`;
  }
  if (!ora)
    return `<div class="luna"></div>${big('La notte è finita')}<p class="compito">${pc ? 'Adesso il narratore sveglia tutti.' : 'Occhi chiusi ancora un momento.'}</p>${pc ? leggi('È mattina, aprite tutti gli occhi.') + btn('lupSeg', 'Sono tutti svegli', 'pri') : ''}`;
  const inizio = !L.fatti.length;
  return `<div class="luna"></div>${big(`Notte ${L.notte}`)}<p class="compito">Chiudete tutti gli occhi. Apriteli solo quando il narratore chiama il vostro ruolo.</p>${
    pc
      ? `${inizio ? leggi(L.leggi ?? L.frase) : ''}${mid(`${N(S.lup.narr)}, tieni a mente le scelte: qui non si scrive niente di segreto.`, 'mu')}${btn('passoA', primaL(CHIAMATE[ora].b), 'pri', ora)}`
      : `${inizio ? storia(R) : ''}${tuo}`
  }`;
};
const nomiTv = (R, a, scelti = []) =>
  `<div class="row chi-tv ${R.L.vivi.length > 14 ? 'many' : ''}">${R.L.vivi.map(i => chip(i, a, scelti.includes(i))).join('')}</div>`;
const segnaTv = R =>
  `${big('Chi non si sveglia?')}${mid(`${N(S.lup.narr)}, tocca chi è uscito stanotte. Se non è uscito nessuno vai avanti.`)}${nomiTv(R, 'segna', R.L.segna)}${btn('segnaF', R.L.segna.length ? `Conferma: ${R.L.segna.length === 1 ? 'esce una persona' : `escono in ${R.L.segna.length}`}` : 'Ci sono ancora tutti', 'pri')}`;
const gufoTv = R =>
  `${big('Chi ha scelto il gufo?')}${mid(`Il voto è chiuso. ${N(S.lup.narr)}, di’ a tutti il nome e toccalo: va al ballottaggio.`)}${nomiTv(R, 'gufoV')}${btn('gufoV', 'Nessuno', 'sm', 'nessuno')}`;

Object.assign(ACT, {
  passoA: v => {
    if (chiamati(S.R).includes(v) || chiamatiPc(S.R).includes(v)) S.R.L.passo = v;
  },
  passoF: () => {
    const L = S.R.L;
    if (L.passo && !L.fatti.includes(L.passo)) L.fatti.push(L.passo);
    // si va dritti al ruolo dopo; se si correggeva una riga si torna al riepilogo
    L.passo = prossimo(S.R) || null;
  },
  passoI: () => {
    const L = S.R.L,
      c = giroNotte(S.R),
      k = c[c.indexOf(L.passo) - 1];
    if (!k) return;
    L.fatti = L.fatti.filter(x => x !== k);
    L.passo = k;
  },
  // il narratore torna a usare il telefono
  lupTelN: () => {
    const R = S.R,
      L = R.L;
    L.pc = L.voluto = 0;
    if (L.passo && !chiamati(R).includes(L.passo)) L.passo = null;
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
