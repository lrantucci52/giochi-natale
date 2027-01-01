// Lupus, il voto del villaggio. Prima i sospettati, poi (se si è scelto) le difese e il ballottaggio a due.
// LE REGOLE, in un posto solo (lupConta):
// - con il ballottaggio ci vanno sempre in due: i più votati. Se per un posto ci sono più nomi alla pari ci si mette d'accordo,
//   oppure decide la sorte con la stessa probabilità per tutti: una moneta se sono due, un sorteggio se sono di più (js/tv/pari.js);
// - senza ballottaggio esce subito il più votato; se in testa sono alla pari, o c'è il nome del gufo, si fa il ballottaggio;
// - se ogni giorno deve uscire qualcuno, anche la parità al ballottaggio si decide così; se no la parità salva tutti,
//   e nel primo voto c'è anche «Nessuno», che vince se è il più votato o è alla pari con il primo;
// - il nome del gufo si dice a voto chiuso e va al ballottaggio comunque: se ha vinto «Nessuno» ci va da solo, rogo o grazia;
// - al ballottaggio non votano mai i due sospettati: se resta una persona sola decide lei.
// R.fase 'v1' sospettati, 'v2' rogo. R.lv il voto in corso: { ord chi vota, i a chi tocca, v chi ha votato chi, o i nomi, modo, ult l'ultimo voto }.
// R.ct i voti contati, R.sos chi è al ballottaggio, R.d quante difese sono finite, R.pari la parità da decidere, per 'dif' o per 'rogo'.
// R.cv conteggio per alzata di mano: { o nomi, v voti segnati, max }.
const NESSUNO = 'nessuno';
const nomeV = i => (i === NESSUNO ? 'Nessuno' : name(i));
const votaUno = (R, i) => P(i) && !P(i).off && (vivo(R, i) || S.lup.fuori === 'vota');
const elettori = R => {
  // si parte da chi viene dopo l'ultimo uscito, come nel gioco in scatola
  const da = R.ps.indexOf(R.L.storia.at(-1)?.[0]) + 1;
  return [...R.ps.slice(da), ...R.ps.slice(0, da)].filter(i => votaUno(R, i));
};
// a turno finché si è in pochi; in tanti ci vorrebbe troppo, e si vota tutti insieme
const lupModo = (n = S.R.L ? elettori(S.R).length : lupGente().length) => S.lup.voto || (n > 12 ? 'insieme' : 'turno');
// voto segreto senza un telefono a testa: si scrive su un biglietto, se no lo vedrebbero tutti
const lupSchede = () => S.lup.voto === 'segreto';
const lupVota = (R, fase, who, o) => {
  const modo = lupModo(who.length),
    testo =
      fase === 'v2'
        ? { t: 'Chi va al rogo?' }
        : { t: 'Chi sospetti?', s: modo === 'segreto' ? 'Il tuo voto resta segreto.' : 'Il tuo voto si vede sulla TV.' };
  R.fase = R.s = fase;
  R.b = R.cv = null;
  R.lv = { ord: who, i: 0, v: {}, o, modo, testo };
  if (!who.length) return lupChiuso(R); // non è rimasto nessuno che può votare: d'accordo o a sorte
  if (modo === 'turno') return lupTocca(R);
  // tutti insieme: dal telefono se ce l'hanno tutti; se no si indica con il dito e si contano i voti toccando i nomi
  if (lupTel() || who.every(tel) || S.prova) apriVoto(R, { ...testo, nomi: 1, noself: 1, who, o: o.map(i => [i, nomeV(i)]) });
  else R.cv = { o, v: [], max: who.length };
};
// a turno: tocca al prossimo. Chi è senza telefono dice il nome e lo si tocca sulla TV
const lupTocca = R => {
  const l = R.lv;
  while (l.i < l.ord.length && !votaUno(R, l.ord[l.i])) l.i++;
  if (l.i >= l.ord.length) return lupChiuso(R);
  const i = l.ord[l.i];
  apriVoto(R, { ...l.testo, turno: 1, nomi: 1, noself: 1, who: [i], o: l.o.map(x => [x, nomeV(x)]) });
  if (tel(i)) {
    R.b.corre = 1; // se non risponde si passa al prossimo
    clock(30);
  } else {
    basta(R);
    if (!P(i).f) R.man = i;
  }
};
const lupVotato = (R, b) => {
  const l = R.lv;
  Object.assign(l.v, b.v);
  if (!b.turno) return lupChiuso(R);
  if (b.who[0] in b.v) l.ult = b.who[0];
  l.i++;
  lupTocca(R);
};
const contati = v => Object.values(v).reduce((c, x) => ((c[x] = (c[x] || 0) + 1), c), {});
// un momento per guardare com'è finita, poi si va avanti da soli
const lupChiuso = R => {
  R.b = R.man = null;
  R.ct = contati(R.lv.v);
  R.s = 'esito';
  clock(5);
};
const lupConta = (R, c) => {
  const L = R.L,
    gufo = L.gufo && vivo(R, L.gufo) ? L.gufo : null,
    forza = S.lup.obbligo,
    v = i => c[i] || 0;
  basta(R);
  R.cv = null;
  R.ct = c;
  if (R.fase === 'v1' && L.chiedi) {
    R.s = 'gufo'; // il narratore ha usato il PC: il nome del gufo si dice adesso, a voto chiuso
    return;
  }
  if (R.fase === 'v2') {
    const [a, b] = R.sos;
    if (b && v(a) === v(b)) return forza ? lupPari(R, R.sos, 1, 'rogo') : ACT.rogo('', 'pari');
    return ACT.rogo(!b || v(a) > v(b) ? a : b);
  }
  let nomi = L.vivi.filter(v);
  const cima = Math.max(0, ...nomi.map(v)),
    primi1 = nomi.filter(i => v(i) === cima);
  if (!forza && v(NESSUNO) >= cima) nomi = [];
  else if (!nomi.length)
    nomi = [...L.vivi]; // nessuno ha votato, ma qualcuno deve uscire: sono tutti alla pari
  else if (!S.lup.ballo && primi1.length === 1 && (!gufo || gufo === primi1[0])) return ACT.rogo(primi1[0]);
  else if (!S.lup.ballo) nomi = primi1;
  // i due posti: il nome del gufo, poi i più votati, un gruppo alla pari dopo l'altro
  R.sos = gufo ? [gufo] : [];
  const x = perPosti(
    nomi.filter(i => i !== gufo),
    c,
    2 - R.sos.length,
  );
  R.sos.push(...x.presi);
  if (x.pari.length) return lupPari(R, x.pari, x.posti, 'dif');
  lupSospetti(R);
};
// alla pari: il villaggio si mette d'accordo sui nomi che servono, se no si tira a sorte (js/tv/pari.js). per: 'dif' ballottaggio, 'rogo'
const lupPari = (R, fra, posti, per) => {
  const rogo = per === 'rogo';
  pariApri(R, {
    fra,
    posti,
    per,
    poi: 'lupPresi',
    chi: rogo ? 'Chi va al rogo?' : R.sos.length ? `Chi va al ballottaggio con ${name(R.sos[0])}?` : 'Chi va al ballottaggio?',
    esito: rogo ? { uno: 'Al rogo va', piu: '' } : { uno: 'Al ballottaggio va', piu: 'Al ballottaggio vanno' },
  });
  dico(R, racconta('pari'));
};
// grazia: è rimasto un nome solo perché l'altro ha lasciato la partita, e nessuno l'ha scelto da solo
const lupSospetti = (R, grazia) => {
  const L = R.sos;
  if (!L.length) return ACT.rogo('');
  if (L.length > 1) {
    basta(R);
    R.s = 'dif';
    R.d = 0;
    return dico(R, racconta('ballottaggio_due', { nomi: names(L) }));
  }
  if (S.lup.obbligo && !grazia) return ACT.rogo(L[0]);
  R.s = 'unico';
  dico(R, racconta('sospettato_unico', { nome: name(L[0]) }));
  const w = R.L.vivi.filter(i => i !== L[0]);
  if (lupTel() || w.every(tel) || S.prova)
    apriVoto(R, {
      t: `${name(L[0])}: rogo o grazia?`,
      who: w,
      o: [
        ['rogo', 'Rogo'],
        ['grazia', 'Grazia'],
      ],
    });
};
// qualcuno è andato via mentre si votava: si tolgono lui e i voti che ha preso
const lupUscito = (R, f) => {
  const resta = i => !f.includes(i),
    l = R.lv;
  if (R.s === 'v1' || (R.s === 'esito' && R.fase === 'v1')) {
    l.o = l.o.filter(resta);
    for (const i in l.v) if (!resta(i) || !resta(l.v[i])) delete l.v[i];
    if (R.s === 'esito') R.ct = contati(l.v);
    if (R.cv) {
      R.cv.o = R.cv.o.filter(resta);
      R.cv.v = R.cv.v.filter(resta);
    }
    if (!R.b) return;
    R.b.o = R.b.o.filter(([i]) => resta(i));
    for (const i in R.b.v) if (!resta(R.b.v[i])) delete R.b.v[i];
    if (R.b.turno && !resta(R.b.who[0])) lupTocca(R);
    return;
  }
  if (R.s === 'pari' && R.pari.per === 'dif' && ![...R.pari.fra, ...R.sos].every(resta)) {
    f.forEach(i => delete R.ct[i]);
    return lupConta(R, R.ct);
  }
  if (!R.sos || !['dif', 'v2', 'esito', 'unico', 'pari'].includes(R.s)) return;
  if (R.sos.every(resta)) {
    if (R.b?.turno && !resta(R.b.who[0])) lupTocca(R);
    return;
  }
  R.b = R.cv = R.pari = null;
  basta(R);
  R.sos = R.sos.filter(resta);
  lupSospetti(R, 1);
};

/* le schermate della TV */
const facciaV = i => (i === NESSUNO ? `<span class="av nulla" aria-hidden="true">${ico('ban')}</span>` : av(i));
const N2 = i => (i === NESSUNO ? 'Nessuno' : N(i));
// un nome lungo si scrive più piccolo, invece di andare a capo a metà
const lunghezza = i => {
  const n =
    i === NESSUNO
      ? 7
      : Math.max(
          ...name(i)
            .split(' ')
            .map(x => x.length),
        );
  return n > 10 ? 'nlungo piu' : n > 7 ? 'nlungo' : '';
};
// i nomi con i voti che arrivano: sotto ognuno, chi l'ha votato. toccano: si vota toccando un nome sulla TV
const urna = (R, { L, voti, toccano, conta: soli }) => {
  const c = soli || contati(voti),
    cima = Math.max(0, ...L.map(i => c[i] || 0)),
    tot = Math.max(1, cima),
    n = L.length,
    col = n < 6 ? n : n < 9 ? 4 : n < 13 ? 6 : n < 22 ? 7 : 8,
    posti = n < 6 ? 14 : n < 13 ? 8 : 6;
  return `<div class="urna ${n < 6 ? 'pochi' : n > 12 ? 'tanti' : ''}" style="--c:${col}">${L.map(i => {
    const q = c[i] || 0,
      chi = soli ? [] : Object.keys(voti).filter(x => voti[x] === i),
      tag = toccano && i !== toccano ? 'button' : 'div';
    return `<${tag} class="scheda ${q && q === cima ? 'piuvoti' : ''}" ${tag === 'button' ? `data-a="manV" data-v="${i}"` : ''}><i class="livello" data-chi="${i}" style="height:${Math.round((q / tot) * 100)}%"></i><span class="tizio">${facciaV(i)}<b class="${lunghezza(i)}">${N2(i)}</b></span><b class="quantiV">${q || ''}</b><span class="da">${chi
      .slice(0, posti)
      .map(x => `<span class="gett" data-voto="${x}|${i}" title="${N(x)}">${av(x)}</span>`)
      .join('')}${chi.length > posti ? `<small>+${chi.length - posti}</small>` : ''}</span></${tag}>`;
  }).join('')}</div>`;
};
const votoLive = R => {
  const l = R.lv,
    b = R.b,
    voti = { ...l.v, ...b.v },
    chi = b.who[0];
  if (l.modo === 'segreto') return votoView(R);
  if (b.turno) {
    const poi = l.ord.slice(l.i + 1).find(i => votaUno(R, i)),
      ult = chi in b.v ? chi : l.ult,
      tocca = R.man && (lupTel() || !narrTel() || narrPassivo(R)) ? chi : null;
    return `<div class="tocca-a">${av(chi)}<p class="big l">Vota ${N(chi)}</p>${poi ? `<span class="mu mid">poi ${N(poi)}</span>` : ''}</div>${
      R.man
        ? mid(tocca ? `${N(chi)} dice un nome ad alta voce: toccatelo qui.` : `${N(chi)} dice un nome ad alta voce.`, 'mu')
        : R.end || R.rest != null
          ? time('breve')
          : ''
    }${urna(R, { L: l.o, voti, toccano: tocca })}<p class="mid ultimoV" role="status">${ult ? `<b>${N(ult)}</b> ha votato <b>${N2(voti[ult])}</b>` : '&nbsp;'}</p>${btn('chiudiV', 'Salta il suo voto', 'sm')}`;
  }
  const w = chiVota(b),
    manca = w.filter(i => !(i in b.v)),
    aVoce = manca.filter(i => !tel(i));
  return `${b.corre ? time('breve') : ''}${
    R.man
      ? mid(`<b>${N(R.man)}</b> dice un nome ad alta voce: toccatelo qui.`)
      : manca.length && manca.length < 5
        ? mid(`${manca.length > 1 ? 'Mancano' : 'Manca'} solo <b>${NN(manca)}</b>`, 'mu')
        : mid(`Hanno votato <b>${w.length - manca.length} su ${w.length}</b>`, 'mu')
  }${urna(R, { L: l.o, voti, toccano: R.man })}${
    aVoce.length && !R.man
      ? `<div class="row ${aVoce.length > 8 ? 'many' : ''}"><span class="mu">Senza telefono</span>${aVoce.map(i => chip(i, 'man', false)).join('')}</div>`
      : ''
  }${R.man ? '' : btn('chiudiV', 'Chiudi il voto', manca.length ? 'sm' : 'pri')}`;
};
const contaView = R =>
  `${mid(lupSchede() ? 'Scrivete un nome su un biglietto e piegatelo. Uno li apre: per ogni biglietto tocca il nome, senza dire chi l’ha scritto.' : 'Al tre indicate tutti insieme. Per ogni dito puntato, toccate il nome.')}<div class="row conta-v">${nomiCv(
    R,
  )
    .map(i => {
      const n = quantiV(R, i);
      return `<button class="chip" data-a="contaV" data-v="${i}" aria-pressed="${!!n}">${facciaV(i)}${N2(i)}<b class="voti">${n}</b></button>`;
    })
    .join(
      '',
    )}</div>${row(btn('contaF', `Conferma: ${R.cv.v.length} ${R.cv.v.length === 1 ? 'voto' : 'voti'} su ${R.cv.max}`, R.cv.v.length ? 'pri' : ''), R.cv.v.length ? btn('contaX', 'Togli l’ultimo', 'sm') : '')}`;
const nomiCv = R => R.cv.o.filter(i => i === NESSUNO || vivo(R, i));
const quantiV = (R, i) => R.cv.v.filter(x => x === i).length;
const lupVotoView = R => {
  const L = R.L,
    voto = () => (R.cv ? contaView(R) : R.b ? votoLive(R) : ''),
    gufo = L.gufo && vivo(R, L.gufo) ? L.gufo : null,
    facce = c =>
      `<div class="cast ${c}">${R.sos.map((i, k) => `<div class="${c === 'difese' ? (k < R.d ? 'fatto' : k === R.d ? 'ora' : '') : ''}">${av(i)}<p class="big" style="--n:${largaParola(N(i))}">${N(i)}</p><p class="mu mid">${[R.ct?.[i] && R.fase === 'v1' ? `${R.ct[i]} ${R.ct[i] === 1 ? 'voto' : 'voti'}` : '', i === gufo ? 'scelto dal gufo' : ''].filter(Boolean).join(', ')}</p></div>`).join('')}</div>`;
  if (R.s === 'v1') return `${big('Chi sospettate?', 'l')}${mid('La discussione è chiusa.', 'mu')}${voto()}`;
  if (R.s === 'esito') {
    const chi = Object.keys(R.ct).sort((a, b) => R.ct[b] - R.ct[a]);
    return `${big(R.fase === 'v2' ? 'Il voto è chiuso' : 'I voti', 'l')}${chi.length ? urna(R, { L: chi.slice(0, 16), voti: R.lv.v, conta: R.lv.modo === 'segreto' && R.ct }) : mid('Nessuno ha votato')}${btn('lupEs', 'Avanti', 'pri')}`;
  }
  if (R.s === 'dif') {
    const parla = lupTempo(R),
      chi = R.sos[R.d],
      poi = R.sos[R.d + 1];
    return `${big('Ballottaggio', 'l')}${storia(R)}${facce('difese')}${
      parla
        ? time() + row(btn('difVia', poi ? `Ha finito, tocca a ${N(poi)}` : 'Ha finito, si vota', 'pri'))
        : chi
          ? row(btn('difVia', `Si difende ${N(chi)}: 20 secondi`, 'pri'), btn('lupV2', 'Salta le difese', 'sm'))
          : btn('lupV2', 'Si vota: chi va al rogo?', 'pri')
    }`;
  }
  if (R.s === 'v2')
    return `${big('Chi va al rogo?', 'l')}${R.b?.turno ? '' : mid(R.lv.ord.length === 1 ? `Decide <b>${N(R.lv.ord[0])}</b>: può votare solo chi non è al ballottaggio.` : `Votano gli altri, non ${NN(R.sos)}.`, 'mu')}${voto()}`;
  if (R.s === 'unico')
    return `${big(`${N(R.sos[0])}: rogo o grazia?`, 'l')}${storia(R)}${facce('')}${R.b ? votoView(R) : `${mid(`Votano gli altri ${lupSchede() ? 'con un biglietto piegato' : 'per alzata di mano'}. In parità, grazia.`)}${row(btn('lupUn', 'Rogo', 'pri', 'rogo'), btn('lupUn', 'Grazia', '', 'grazia'))}`}`;
  return pariView(R);
};
// dopo ogni disegno si muove solo quello che è appena cambiato: il voto che arriva e il livello che sale
const lupMosse = { k: '', visti: new Set(), alti: {} };
const lupDopo = R => {
  const k = `${R.id}|${R.L?.notte}|${R.fase}`,
    M = lupMosse;
  if (M.k !== k) Object.assign(M, { k, visti: new Set(), alti: {} });
  for (const e of app.querySelectorAll('[data-voto]')) {
    if (M.visti.has(e.dataset.voto)) continue;
    M.visti.add(e.dataset.voto);
    if (!calm)
      e.animate(
        [
          { transform: 'translateY(-3.5rem) scale(2)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 460, easing: 'cubic-bezier(.2,1.3,.4,1)' },
      );
  }
  for (const e of app.querySelectorAll('.livello')) {
    const c = e.dataset.chi,
      h = e.style.height,
      era = M.alti[c] || '0%';
    if (era !== h && !calm) e.animate([{ height: era }, { height: h }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    M.alti[c] = h;
  }
};

Object.assign(ACT, {
  // parte solo con questo tasto, che c'è solo di giorno: ce l'hanno il narratore, il computer e, se racconta il sito, l'admin
  lupV1: () => {
    const R = S.R;
    if (R.s !== 'giorno') return;
    basta(R);
    R.sos = [];
    R.ct = null;
    dico(R, `La discussione è chiusa. ${racconta('voto')}`);
    lupVota(R, 'v1', elettori(R), [...R.L.vivi, ...(S.lup.obbligo ? [] : [NESSUNO])]);
  },
  lupEs: () => {
    if (S.R.s === 'esito') lupConta(S.R, S.R.ct);
  },
  // chi è uscito dalla parità: con due al ballottaggio finale va al rogo, prima prende i posti che restano
  lupPresi: presi => {
    const R = S.R;
    if (R.s !== 'pari') return;
    if (R.fase === 'v2') return ACT.rogo(presi[0]);
    R.sos.push(...presi);
    lupSospetti(R);
  },
  difVia: () => {
    const R = S.R,
      parla = lupTempo(R);
    if (R.s !== 'dif') return;
    basta(R);
    if (parla) R.d++;
    if (R.d < R.sos.length) clock(20);
    else ACT.lupV2();
  },
  lupV2: () => {
    const R = S.R;
    if (R.s !== 'dif') return;
    basta(R);
    lupVota(
      R,
      'v2',
      elettori(R).filter(i => vivo(R, i) && !R.sos.includes(i)),
      R.sos,
    );
  },
  lupUn: v => {
    const R = S.R;
    R.b = null;
    if (v === 'rogo') return ACT.rogo(R.sos[0]);
    ACT.rogo('', R.sos[0]);
  },
  contaV: v => {
    const c = S.R.cv;
    if (c.v.length >= c.max) return say(`I voti sono già ${c.max}: se avete sbagliato, «Togli l’ultimo»`);
    c.v.push(v);
    beep(420 + c.v.length * 30, 0.08, 'sine', 0.2);
  },
  contaX: () => S.R.cv.v.pop(),
  contaF: () => {
    const R = S.R;
    if (R.cv) lupConta(R, contati(R.cv.v));
  },
  // v chi esce; se non esce nessuno, salvo è chi ha avuto la grazia oppure 'pari'
  rogo: (v, salvo) => {
    const R = S.R,
      L = R.L;
    basta(R);
    L.ultimo = v || null;
    L.graziato = salvo && salvo !== 'pari' ? salvo : null;
    L.pari = salvo === 'pari';
    if (v) {
      L.rogo = v;
      L.eraLupo = eLupo(R, v);
      uccidi(R, v, 'rogo');
      buzz();
    }
    R.s = 'rogo';
    dico(
      R,
      v
        ? racconta('rogo', { nome: name(v) }) + (L.cac ? ' ' + racconta('cacciatore', { nome: name(v) }) : '')
        : L.graziato
          ? racconta('grazia', { nome: name(salvo) })
          : racconta('nessuno'),
    );
    lupAvanti(R);
  },
});
/* senza TV: chi ha votato chi. Con il voto segreto si dicono solo i numeri */
const lupTavola = R => {
  if (R.s === 'notte' || R.s === 'segna') return []; // si dorme: quello che c'è da leggere ce l'ha chi racconta
  if (R.s !== 'esito' && !(R.b && R.lv && R.lv.modo !== 'segreto')) return null;
  const esito = R.s === 'esito',
    voti = esito ? R.lv.v : { ...R.lv.v, ...R.b.v },
    c = esito ? R.ct : contati(voti),
    L = Object.keys(c).sort((a, b) => c[b] - c[a]),
    segreto = R.lv.modo === 'segreto',
    chi = i => (segreto ? [] : volti(Object.keys(voti).filter(x => voti[x] === i && P(x)))),
    R0 = [
      ['t', esito ? 'I voti' : R.s === 'v1' ? 'Chi sospettate?' : 'Chi va al rogo?'],
      ...(L.length
        ? [['voti', L.map(i => [i === NESSUNO ? 'Nessuno' : name(i), String(c[i]), chi(i)])]]
        : [['m', esito ? 'Nessuno ha votato' : 'Ancora nessun voto']]),
    ];
  return esito ? R0 : [...R0.slice(0, 1), ...(R.b.turno ? [['p', `Vota \u0002${name(R.b.who[0])}\u0003`]] : []), ...R0.slice(1)];
};
