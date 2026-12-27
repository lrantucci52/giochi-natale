// Gioco: Mimi. Come è fatto un gioco: vedi js/tv/partita.js. Le parole: js/testi/mimi.js, { t: parola, k: categoria }.
// Uno mima, la sua squadra indovina, le altre controllano. La parola sta sul telefono di chi mima e su quelli delle altre squadre, mai sulla TV.
// Due modi di giocare (S.mim.m, in partita R.m): 'timer' più parole possibili prima che finisca il tempo, 1 punto l'una;
// 'crono' una parola per turno, si somma il tempo che ci mettete e vince chi ne ha usato meno. Chi non indovina prende il tempo massimo.
// R.s: 0 chi mima, 1 conto alla rovescia, 2 si gioca, 3 come è andato il turno, 9 fine.
// R.usc: { i: parola, e: 'si' | 'no' | 'passo' | 'tempo' }, u: 1 per l'ultima. R.ult: con il timer, a tempo finito, si chiede com'è andata l'ultima.
// R.pt: punti, o decimi di secondo con il cronometro. R.giri: turni già fatti da ogni squadra. R.max: tempo massimo in secondi, R.ms: quanto ci hanno messo.
const mimSquadre = () => S.teams.filter(t => team(t.id).length > 1);
const mimCrono = (R = S.R) => (R?.g === 'mimi' && R.m ? R.m : S.mim.m) === 'crono';
// chi gioca adesso: tutte le squadre, oppure solo quelle pari allo spareggio (R.spa: i loro id)
const mimGiro = R => {
  const L = mimSquadre(),
    pari = L.filter(t => R.spa?.includes(t.id));
  return pari.length > 1 ? pari : L;
};
const mimFatti = (R, t) => R.giri[t.id] || 0;
const mimPorta = R =>
  porta(
    [R.ps[0]],
    team(R.team)
      .map(p => p.id)
      .filter(i => i !== R.ps[0]),
  );
const mimConta = (R, e) => R.usc.filter(x => x.e === e).length;
const mimPassi = R => {
  const n = passiDi('mimi');
  return n === PASSI_LIBERI ? n : Math.max(0, n - mimConta(R, 'passo'));
};
// 0 = tutti mimano una volta, ma mai più di 6 turni a squadra
const mimPer = () => S.mim.g || Math.min(6, Math.max(2, ...mimSquadre().map(t => team(t.id).length)));
/* il cronometro va avanti, ma sotto è un conto alla rovescia dal tempo massimo: così pausa e scadenza sono quelle di tutti i giochi */
const mimPassato = R => Math.max(0, R.max * 1000 - (R.rest ?? Math.max(0, R.end - Date.now())));
const mimOra = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const mimTempo = d => `${mimOra(d * 100)},${d % 10}`; // da decimi di secondo
const mimValeT = R => (R.ms == null || R.nulla ? R.max * 10 : R.ms); // quanto si segna per questo turno, in decimi
const mimTurno = R => (mimCrono(R) ? mimValeT(R) : mimConta(R, 'si'));
// quanto ha una squadra, compreso il turno appena finito
const mimDel = (R, t) => (R.pt[t.id] || 0) + (t.id === R.team && (R.s === 3 || (R.s === 2 && !mimCrono(R))) ? mimTurno(R) : 0);
const mimScritto = (R, n) => (mimCrono(R) ? mimTempo(n) : punti(n));
// tocca alla squadra che ha giocato meno turni, nell'ordine estratto all'inizio
const mimDopo = R => {
  if (R.spa && mimSquadre().filter(t => R.spa.includes(t.id)).length < 2) return; // lo spareggio è rimasto senza avversari
  const posto = t => (R.ord.includes(t.id) ? R.ord.indexOf(t.id) : 99);
  return mimGiro(R)
    .filter(t => mimFatti(R, t) < R.per)
    .sort((a, b) => mimFatti(R, a) - mimFatti(R, b) || posto(a) - posto(b))[0];
};
const mimNuovo = R => {
  Object.assign(R, { team: mimDopo(R).id, s: 0, usc: [], ult: 0, spin: 1, pre: null, ms: null, nulla: 0, resto: 0, cam: null });
  R.q++;
  R.ps = [fair('mimi', team(R.team))];
  R.i = deal('mimi');
};
const mimVince = R => {
  const L = mimGiro(R),
    v = L.map(t => R.pt[t.id] || 0),
    m = mimCrono(R) ? Math.min(...v) : Math.max(...v);
  return L.filter(t => (R.pt[t.id] || 0) === m).map(t => t.id);
};
const MIM_ESITI = { si: ['Indovinata', 'check'], no: ['Non vale', 'x'], passo: ['Passo', 'chevron-right'], ...ESITO_TEMPO };
// una squadra al lato dello schermo: nome, punti, a che punto è e chi c'è. Accesa quella che gioca
const mimLato = (R, t, vicini) => {
  const su = R.s < 9 ? t.id === R.team : R.w.includes(t.id),
    L = team(t.id),
    quanti = Math.max(...mimSquadre().map(x => team(x.id).length)), // le due schede restano alte uguali
    tanti = quanti > 5,
    n = mimFatti(R, t) + (R.s === 3 && t.id === R.team ? 1 : 0),
    prima = mimCrono(R) && !n; // senza tempi, zero sembrerebbe il migliore
  return `<div class="mimsq ${su ? 'su' : ''}" style="--h:${t.col}"><h3>${esc(t.name)}</h3><p class="mimn ${mimCrono(R) ? 'ore' : ''}">${prima ? '–' : mimCrono(R) ? mimTempo(mimDel(R, t)) : mimDel(R, t)}</p><small>${
    prima ? 'Ancora nessun tempo' : mimCrono(R) ? 'In tutto' : mimDel(R, t) === 1 ? 'punto' : 'punti'
  }</small>${
    R.s < 9 && !R.spa
      ? `<span class="mimgiri" role="img" aria-label="${n} turni fatti su ${R.per}">${Array.from({ length: R.per }, (_, i) => `<i class="${i < n ? 'si' : ''}"></i>`).join('')}</span>`
      : ''
  }${
    !vicini
      ? ''
      : tanti
        ? `<div class="mimfacce">${L.map(p => av(p.id)).join('')}</div>`
        : `<ul>${L.map(p => `<li class="${R.s < 3 && p.id === R.ps[0] ? 'ora' : ''}">${av(p.id)}<span>${N(p.id)}</span></li>`).join('')}${'<li aria-hidden="true"></li>'.repeat(quanti - L.length)}</ul>`
  }</div>`;
};
// le squadre di qua e di là, il gioco in mezzo. Oltre sei squadre stanno in fila sotto
const mimCampo = (R, dentro) => {
  const L = mimSquadre();
  if (L.length > 6)
    return `<div class="mimi tante"><div class="mimc">${dentro}</div><div class="mimfila">${L.map(t => mimLato(R, t)).join('')}</div></div>`;
  const meta = Math.ceil(L.length / 2),
    lato = X => `<div class="mimlato">${X.map(t => mimLato(R, t, L.length === 2)).join('')}</div>`;
  return `<div class="mimi ${L.length > 2 ? 'piu' : ''}">${lato(L.slice(0, meta))}<div class="mimc">${dentro}</div>${lato(L.slice(meta))}</div>`;
};
G.mimi = {
  n: 'Mimi',
  sub: 'Solo gesti, niente parole',
  cerca: 'mimo mimare gesti sciarada charades film squadre',
  ic: 'drama',
  c: '#12806a',
  tv: 'Fai indovinare la parola solo con i gesti.',
  teams: 1,
  parola: 1,
  porta: R => mimPorta(R),
  pc: 1, // chi mima ha le mani occupate: segna chi è più comodo, anche dal computer
  tempi: {
    get s() {
      return mimCrono() ? 'Quanto avete al massimo per una parola' : 'Quanto dura un turno';
    },
    get L() {
      return mimCrono() ? [60, 120, 180] : [60, 90, 120];
    },
    base: () => (mimCrono() ? 180 : 60),
  },
  get how() {
    return [
      mimCrono()
        ? 'Una persona mima una parola e la sua squadra la deve indovinare. Il cronometro conta quanto ci mettete, fino a {tempo}.'
        : 'Una persona mima e la sua squadra indovina più parole possibili in {tempo}.',
      `La parola appare sul telefono di chi mima e delle altre squadre, che controllano. ${S.mim.r ? 'I rumori si possono fare, le parole no.' : 'Niente parole, niente rumori, neanche muovere le labbra.'}`,
      mimCrono()
        ? 'I tempi si sommano: vince la squadra che ne ha usato di meno.'
        : 'Ogni parola indovinata è 1 punto, anche l’ultima se la dite allo scadere: a tempo finito si chiede. Vince chi ne ha di più.',
      'Vietato anche indicare le cose nella stanza e disegnare lettere. Se succede si tocca «Non vale» e si passa a un’altra parola.',
      'Sono permessi i gesti di sempre: quante parole sono, film, canzone, «ci siete quasi».',
      '3 punti in classifica a ognuno della squadra che vince.',
    ];
  },
  categorie: { nomi: MIMI_K },
  opz: () => [
    [
      'Timer o cronometro',
      mimCrono() ? 'Una parola a turno: vince chi ci mette meno' : 'Più parole possibili prima che finisca il tempo',
      seg(
        'mimM',
        [
          ['timer', 'Timer'],
          ['crono', 'Cronometro'],
        ],
        S.mim.m,
      ),
    ],
    [
      'Turni per squadra',
      S.mim.g ? 'Ogni volta mima una persona diversa' : 'Ognuno mima una volta, fino a 6 turni a squadra',
      seg(
        'mimG',
        [0, 2, 3, 4, 6].map(n => [n, n || 'Tutti']),
        S.mim.g,
      ),
    ],
    passiOpz('mimi'),
    [
      'Rumori',
      S.mim.r ? 'Si possono fare versi e rumori, ma mai parole' : 'Bocca chiusa: si usa solo il corpo',
      seg(
        'mimR',
        [
          [0, 'Vietati'],
          [1, 'Permessi'],
        ],
        S.mim.r,
      ),
    ],
  ],
  init: R => {
    const L = mimSquadre();
    Object.assign(R, {
      m: S.mim.m,
      max: tempoDi('mimi'),
      per: mimPer(),
      q: -1,
      giri: {},
      pt: Object.fromEntries(L.map(t => [t.id, 0])),
      ord: mix(L.map(t => t.id)),
    });
    mimNuovo(R);
  },
  view: R => {
    const f = R.s < 3 && mimPorta(R),
      a = N(R.ps[0]),
      cr = mimCrono(R),
      dopo = R.s === 3 && mimAncora(R);
    if (R.s === 0)
      return mimCampo(
        R,
        `${R.spa ? avviso('Spareggio: un turno a testa', 'swords') : ''}${cast(['Mima'])}${mid(`Indovina la squadra <b>${N(R.team)}</b>`)}${portaView(f && !f.presta && here().some(p => p.team !== R.team && tel(p.id)) ? { t: `La parola è sul telefono di <b>${a}</b> e di chi controlla` } : f, '')}${btn('mimVia', R.resto ? 'Si riprende' : cr ? 'Via al cronometro' : `Via, ${aParole(R.max)}`, 'pri')}`,
      );
    if (R.s === 1) return mimCampo(R, `${count()}${mid(`Mima <b>${a}</b>`)}`);
    if (R.s === 2) {
      const p = R.usc.at(-1),
        passi = mimPassi(R);
      return mimCampo(
        R,
        `${cr ? `<div class="tempo"><div class="clock" id="mimT" role="timer">${mimOra(mimPassato(R))}</div>${mid(`Al massimo ${aParole(R.max)}`, 'mu')}</div>` : time()}${mimSquadre().length < 3 ? `${mid('Mima', 'mu')}<div class="difronte">${volto(R.ps[0])}</div>` : mid(`Mima <b>${a}</b>`)}${cr ? '' : big(mimConta(R, 'si') === 1 ? '1 indovinata' : `${mimConta(R, 'si')} indovinate`)}${row(btn('mimE', 'Indovinata', 'ok', 'si'), btn('mimE', 'Non vale', '', 'no'), passi ? btn('mimE', passoTesto(passi), '', 'passo') : '')}${p ? mid(`Prima era <b>${esc(TESTI.mimi[p.i].t)}</b>`, 'mu') : ''}`,
      );
    }
    if (R.ult)
      return mimCampo(
        R,
        ultimaView(
          tx(R).t,
          btn('mimE', 'Indovinata', 'ok', 'si'),
          btn('mimE', 'Non indovinata', '', 'tempo'),
          btn('mimE', 'Non vale', '', 'no'),
        ),
      );
    if (R.s === 3) {
      const u = R.usc.at(-1),
        avanti = btn('mimN', dopo ? 'Avanti' : 'Chi ha vinto?', 'pri');
      if (cr)
        return mimCampo(
          R,
          `${mid(R.ms == null ? 'Tempo scaduto! Era' : 'La parola era', 'mu')}${big(esc(TESTI.mimi[R.ms == null ? R.i : u.i].t), 'l')}<p class="mimris">${mimTempo(mimValeT(R))}</p>${mid(R.ms == null ? 'Si segna il tempo massimo' : R.nulla ? 'Non valeva: si segna il tempo massimo' : `Il tempo della squadra <b>${N(R.team)}</b>`, 'mu')}${avanti}${R.ms == null ? '' : btn('mimZ', R.nulla ? 'Invece valeva' : 'Non era valida', 'sm')}`,
        );
      return mimCampo(
        R,
        `${mid(`Tempo! Squadra <b>${N(R.team)}</b>`, 'mu')}${big(punti(mimConta(R, 'si')))}${
          carteUscite(R.usc, TESTI.mimi, MIM_ESITI, 'mimX', 6) || mid('Nessuna parola', 'mu')
        }${avanti}`,
      );
    }
    return mimCampo(
      R,
      `${mid(R.w.length > 1 ? 'Pareggio tra' : 'Vince la squadra', 'mu')}${big(NN(R.w))}${mid(cr ? `${mimTempo(R.pt[R.w[0]] || 0)} in tutto` : punti(R.pt[R.w[0]] || 0), 'mu')}${again('Altra partita')}`,
    );
  },
  tel: (R, id) => {
    if (R.s > 3) return null;
    const mia = P(id)?.team === R.team;
    if (R.s === 3 && !R.ult) return attendi(`${mia ? 'Voi' : name(R.team)}: ${mimScritto(R, mimTurno(R))}`, 'Guarda la TV.');
    const f = mimPorta(R),
      cr = mimCrono(R);
    if (!f) return null;
    const mima = f.su.includes(id);
    if (!mima && (mia || !T(P(id)?.team)))
      return !mia
        ? null
        : R.ult
          ? ultimaAttesa()
          : R.s === 2
            ? attendi('Indovina!', `Guarda ${name(R.ps[0])} e di’ tutto quello che ti viene in mente.`, [R.ps[0]])
            : attendi('Indovini tu', `Mima ${name(R.ps[0])}.`);
    if (R.s < 2)
      return mima
        ? portaPassa(f, id, [R.ps[0]]) ||
            pronto(
              R,
              'mimVia',
              '',
              'Ora mimi tu',
              `La parola appare qui. ${S.mim.r ? 'Niente parole.' : 'Bocca chiusa: solo gesti.'}`,
            )
        : attendi('Controlli tu', `Vedrai la parola di ${name(R.ps[0])}. Se parla o indica qualcosa tocchi «Non vale».`);
    const x = tx(R),
      n = x.t.split(/[\s’]+/).length,
      passi = mimPassi(R);
    return {
      v: 'parola',
      k: `mm${R.id}.${R.q}.${R.usc.length}`,
      t: R.ult ? 'Tempo! L’hanno indovinata?' : mima ? 'Mima' : `Controlla ${name(R.ps[0])}`,
      w: x.t,
      s: `${MIMI_K[x.k]}, ${n > 1 ? `${n} parole` : 'una parola'}`,
      b: R.ult
        ? [
            ['mimE', 'si', 'Indovinata', 'ok'],
            ['mimE', 'tempo', 'Non indovinata', ''],
            ...(mima ? [] : [['mimE', 'no', 'Non vale', '']]),
          ]
        : mima
          ? [['mimE', 'si', 'Indovinata', 'ok'], ...(passi ? [['mimE', 'passo', passoTesto(passi, 1), '']] : [])]
          : [
              ['mimE', 'si', cr ? 'Indovinata, ferma il tempo' : 'Indovinata', 'ok'],
              ['mimE', 'no', 'Non vale', ''],
            ],
      ...(mima ? {} : { lib: 1 }),
    };
  },
  mio: (R, id) => (R.s === 9 ? finita(R.w, T(id) ? id : P(id).team) : null),
  senza: R => portaSenza(R),
  // il cronometro va in avanti: i numeri li scrive lui, non il conto alla rovescia di tutti
  get tic() {
    return S.R?.s === 2 && mimCrono() ? mimTic : undefined;
  },
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      portaTempo(R, R.max);
      beep(880);
    } else {
      R.s = 3;
      R.ult = mimCrono(R) ? 0 : 1; // con il cronometro, allo scadere è comunque il tempo massimo
      buzz();
    }
  },
  pulisci: R => {
    if (!adatta(tx(R))) R.i = deal('mimi');
  },
  // con il cronometro si correggono i secondi, se no i punti
  corr: R =>
    mimCrono(R)
      ? Object.keys(R.pt)
          .filter(T)
          .map(id => ({ k: 'sec', id, v: Math.round(R.pt[id] / 10), min: 0, cosa: 'secondi' }))
      : corrPunti(R),
  corrFa: (R, k, id, v) => {
    if (k !== 'sec' || typeof R.pt[id] !== 'number' || !(+v >= 0)) return;
    const prima = R.pt[id] / 10;
    R.pt[id] = Math.round(+v * 10);
    return prima;
  },
  get corrNota() {
    return mimCrono() ? 'Il numero sono i secondi usati fin qui.' : 'Il numero sono i punti di questa partita.';
  },
  uscito: (R, via) => {
    if (R.s === 9) return;
    if (mimSquadre().length < 2) return start('mimi');
    if (R.s < 3 && (via(R.ps[0]) || P(R.ps[0]).team !== R.team || team(R.team).length < 2)) {
      basta(R);
      mimDopo(R) ? mimNuovo(R) : mimFine(R);
    }
  },
};
let mimSec = -1;
const mimTic = R => {
  const e = $('#mimT'),
    t = mimOra(mimPassato(R)),
    l = left();
  if (e && e.textContent !== t) e.textContent = t;
  e?.classList.toggle('fine', l <= 10);
  if (l !== mimSec && l && l <= 5) beep(l === 1 ? 760 : 560, 0.12);
  mimSec = l;
};
// dopo questo turno se ne gioca un altro? Anche lo spareggio, se finite pari
const mimAncora = R => {
  const Q = {
    ...R,
    giri: { ...R.giri, [R.team]: (R.giri[R.team] || 0) + 1 },
    pt: { ...R.pt, [R.team]: mimDel(R, T(R.team) || {}) },
  };
  return !!mimDopo(Q) || (!R.spa && mimVince(Q).length > 1);
};
const mimFine = R => {
  R.w = mimVince(R);
  if (R.w.length > 1 && !R.spa) {
    R.spa = R.w;
    R.per = Math.max(...R.w.map(i => R.giri[i] || 0)) + 1;
    return mimNuovo(R);
  }
  give(R.w, 3);
  R.s = 9;
  vittoria();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  // timer e cronometro hanno tempi diversi: cambiando modo si torna a quello consigliato
  mimM: v => {
    if (S.mim.m === v) return;
    S.mim.m = v;
    delete S.tempi.mimi;
  },
  mimG: v => {
    S.mim.g = +v;
  },
  mimR: v => {
    S.mim.r = +v;
  },
  mimVia: () => {
    if (S.R.s !== 0 || mancaTel(S.R)) return;
    S.R.s = 1;
    clock(3);
  },
  mimE: e => {
    const R = S.R;
    if (R.g !== 'mimi' || !(R.ult ? ['si', 'no', 'tempo'] : R.s === 2 ? ['si', 'no', 'passo'] : []).includes(e)) return;
    if (e === 'passo' && !mimPassi(R)) return;
    R.usc.push({ i: R.i, e, u: R.ult });
    if (e === 'si' && mimCrono(R)) {
      R.ms = Math.min(R.max * 10, Math.round(mimPassato(R) / 100));
      basta(R);
      R.s = 3;
      return good();
    }
    if (R.ult) R.ult = 0;
    else R.i = deal('mimi');
    e === 'si' ? good() : e === 'no' ? buzz() : beep(420, 0.08);
  },
  // correggere a fine turno
  mimX: k => {
    const x = S.R.usc[+k];
    x.e = altroEsito(MIM_ESITI, x);
  },
  mimZ: () => {
    S.R.nulla = S.R.nulla ? 0 : 1;
  },
  mimN: () => {
    const R = S.R;
    if (R.s !== 3) return;
    if (T(R.team)) {
      R.pt[R.team] = mimDel(R, T(R.team));
      R.giri[R.team] = (R.giri[R.team] || 0) + 1;
    }
    mimDopo(R) ? mimNuovo(R) : mimFine(R);
  },
});
