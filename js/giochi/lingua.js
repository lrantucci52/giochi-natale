// Gioco: Riconosci la lingua. Una frase straniera, cinque lingue. Le frasi: js/testi/lingua.js.
// R.L le frasi scelte, R.q quale, R.nomi chi sta al posto di {nome}, R.o l'ordine delle lingue, R.v chi ha risposto che cosa, R.pt i punti.
// Nella stessa partita mai due volte la stessa lingua né due frasi che vogliono dire la stessa cosa.
const linPesca = n => {
  const T = TESTI.lingua,
    usate = (S.used.lingua ||= []),
    presa = [],
    // prima quelle del livello scelto, poi le vicine; tra queste prima le mai uscite
    peso = i => Math.abs(T[i].f - S.diff) * 10 + (usate.includes(i) ? 5 : 0);
  for (const i of mix(numeri(T)).sort((a, b) => peso(a) - peso(b))) {
    if (presa.length === n) break;
    if (!presa.some(j => T[j].c === T[i].c || T[j].x === T[i].x)) presa.push(i);
  }
  S.used.lingua = [...usate.filter(i => !presa.includes(i)), ...presa].slice(-Math.floor(T.length * 0.7));
  return presa.sort((a, b) => T[a].f - T[b].f || Math.random() - 0.5);
};
const linFrase = R => TESTI.lingua[R.L[R.q]];
const linNome = (R, t) => t.replaceAll('{nome}', R.nomi[R.q]);
const linAvanti = R => {
  R.q++;
  if (R.q >= R.L.length) return premia(R);
  Object.assign(R, { o: mix([0, 1, 2, 3, 4]), v: {}, sel: [], voce: [], detta: [], s: 'dom' }); // 0 è la giusta
  clock(S.lin.t);
  const q = R.q;
  if (S.prova)
    here()
      .filter(p => p.f)
      .forEach(p =>
        setTimeout(
          () => {
            if (S.R === R && R.q === q && R.s === 'dom') linRisponde(R, p.id, Math.random() < 0.5 ? R.o.indexOf(0) : rnd(5));
          },
          1500 + Math.random() * (S.lin.t - 3) * 1000,
        ),
      );
};
const linRisponde = (R, id, k) => {
  if (R.s !== 'dom' || id in R.v || !(k in R.o)) return;
  R.v[id] = k;
  const tutti = triVotano();
  beep(420 + (Object.keys(R.v).length / Math.max(1, tutti.length)) * 480, 0.08, 'sine', 0.2);
  const q = R.q;
  if (tutti.every(p => p.id in R.v || (!p.f && Tel.perso(p))) && !senzaTel().length)
    traPoco(
      R,
      500,
      () => R.s === 'dom' && R.q === q,
      () => linSvela(R),
    );
  aggiorna();
};
const linSvela = R => {
  basta(R);
  const d = linFrase(R);
  R.giu = R.o.indexOf(0);
  R.voce = aVoce(R).map(p => p.id);
  R.bravi = Object.keys(R.v).filter(i => P(i) && R.v[i] === R.giu);
  R.s = 'ris';
  here().forEach(p => segnaP(R, p.id, 0));
  R.bravi.forEach(i => segnaP(R, i, d.f));
  R.bravi.length ? good() : buzz();
};
// i punti segnati a mano, una volta sola: prima chi ha detto la lingua a voce, poi chi ha indovinato che cosa vuol dire
const linSegna = R => {
  if (R.s === 'ris') {
    R.detta = R.sel.filter(i => P(i) && !(i in R.v)); // chi l'ha detta giusta a voce
    R.detta.forEach(i => segnaP(R, i, linFrase(R).f));
  }
  if (R.s === 'trad') R.sel.filter(P).forEach(i => segnaP(R, i, 1));
  R.sel = [];
};
// la voce c'è solo se il computer ha quella lingua: se manca il pulsante non si vede
const linVoce = d => window.speechSynthesis?.getVoices().find(v => v.lang.replace('_', '-').startsWith(d.v.split('-')[0] + '-'));
window.speechSynthesis?.getVoices(); // il primo giro le fa caricare
const linAscolta = d => (linVoce(d) ? btn('linV', ico('volume-2') + 'Ascolta', 'sm') : '');
G.lingua = {
  n: 'Riconosci la lingua',
  min: 2,
  sub: 'E poi che cosa vuol dire',
  cerca: 'straniera traduzione idioma paese indovina',
  ic: 'languages',
  c: '#0b7f8c',
  tv: 'Che lingua è? Sceglietene una.',
  telefoni: 1,
  squadre: 2,
  stessa: { ris: 'dom', trad: 'dom' },
  how: [
    'Sulla TV appare una frase in un’altra lingua, con cinque risposte. Ognuno tocca la sua sul telefono: non si può cambiare.',
    'Chi non ha il telefono dice la lettera a voce, e dopo si segna sulla TV.',
    'Scoperta la lingua, provate a indovinare che cosa vuol dire. Poi toccate «Traduci».',
    'Una lingua facile vale 1 punto, una media 2, una difficile 3. Chi indovina il significato ne prende 1 in più.',
    'Dentro molte frasi c’è il nome di uno di voi.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
  ],
  opz: () => [
    [
      'Quante frasi',
      'Ogni volta una lingua diversa',
      seg(
        'linN',
        [5, 10, 15].map(n => [n, n]),
        S.lin.n,
      ),
    ],
    [
      'Tempo per rispondere',
      '',
      seg(
        'linT',
        [10, 15, 20].map(n => [n, n + ' s']),
        S.lin.t,
      ),
    ],
  ],
  init: R => {
    const L = linPesca(S.lin.n);
    Object.assign(R, {
      L,
      nomi: L.map(i => (/{nome}/.test(TESTI.lingua[i].t) ? name(fair('linN', presenti())) : '')),
      q: -1,
      pt: {},
      v: {},
      s: 'via',
    });
    clock(3);
  },
  view: R => {
    if (R.s === 'via') return `${big('Pronti?')}${count()}`;
    if (R.s === 'fine') return garaFine(R);
    const d = linFrase(R),
      tot = triVotano().length,
      n = Object.keys(R.v).length,
      testa = `<p class="mid mu">${R.q + 1} di ${R.L.length}, ${['facile', 'media', 'difficile'][d.f - 1]}</p><p class="big l domanda${forestiera(d.t)}" lang="${d.v}" dir="${d.d ? 'rtl' : 'ltr'}">${esc(linNome(R, d.t))}</p>`;
    if (R.s === 'trad')
      return `${testa}${mid(`${d.c}. Vuol dire:`, 'mu')}${card(esc(linNome(R, d.x)), '', 'l')}${mid('Qualcuno l’aveva indovinata?', 'mu')}${pick(here())}${row(btn('linA', R.q + 1 < R.L.length ? 'Avanti' : 'Chi ha vinto?', 'pri'), linAscolta(d))}`;
    const ris = R.s === 'ris';
    return `${testa}<div class="quattro cinque ${ris ? 'ris' : ''}">${R.o.map((x, k) => `<div class="${ris && !x ? 'giusta' : ''}" style="--h:${COLORI4[k]}"><b>${'ABCDE'[k]}</b><span>${[d.c, ...d.e][x]}</span>${ris && tot ? `<i>${Object.values(R.v).filter(v => v === k).length || ''}</i>` : ''}</div>`).join('')}</div>${
      ris
        ? `${R.bravi.length ? `<div class="row many">${R.bravi.map(i => tag(i)).join('')}</div>` : tot ? nessunoTel(R) : ''}${
            aVoce(R).length ? `${mid('Chi l’ha detta giusta a voce?', 'mu')}${pick(aVoce(R))}` : ''
          }${aVoce(R).length > 8 ? '' : mid('E che cosa vorrà dire?')}${row(btn('linD', 'Traduci', 'pri'), linAscolta(d), altro(btn('linX', 'Finiamo qui', 'sm')))}`
        : `${time('breve')}${row(tot ? `<span class="mid mu">${n ? `${n} ${n === 1 ? 'ha' : 'hanno'} risposto su ${tot}` : 'Rispondete dal telefono'}</span>` : '', linAscolta(d), btn('linS', 'Mostra la risposta', 'sm'))}`
    }`;
  },
  tel: (R, id) => {
    if (R.s === 'via') return { v: 'attesa', t: 'Pronti?', s: 'La frase arriva anche qui.' };
    if (R.s === 'fine') return { v: 'attesa', t: miaPosizione(R, id), s: 'Partita finita.' };
    const d = linFrase(R);
    return {
      v: 'quiz',
      k: `li${R.id}.${R.q}`,
      t: linNome(R, d.t),
      o: R.o.map(x => [d.c, ...d.e][x]),
      my: R.v[id] ?? null,
      lib: 1,
      ...(R.s === 'dom'
        ? {}
        : {
            giu: R.giu,
            es: !(id in R.v) ? 'Non hai risposto' : R.v[id] === R.giu ? `Giusta! +${d.f}, sei a ${R.pt[id]}` : 'Sbagliata',
            ...(R.s === 'ris'
              ? detteAVoce(R, id, R.sel.includes(id))
              : detteAVoce(R, id, R.detta.includes(id), `Giusta! +${d.f}, sei a ${R.pt[id]}`)),
          }),
    };
  },
  voto: (R, id, k, v) => {
    if (k === `li${R.id}.${R.q}`) linRisponde(R, id, v);
  },
  // quello che deve ancora uscire e non va bene per una serata Soft
  pulisci: R => {
    const ok = (_, q) => q <= R.q || adatta(TESTI.lingua[R.L[q]]);
    R.nomi = R.nomi.filter(ok); // un nome per frase: si tolgono insieme
    R.L = R.L.filter(ok);
  },
  uscito: () => {},
  end: R => {
    if (R.s === 'dom') linSvela(R);
    else linAvanti(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  linN: v => {
    S.lin.n = +v;
  },
  linT: v => {
    S.lin.t = +v;
  },
  linS: () => linSvela(S.R),
  linX: () => {
    linSegna(S.R);
    premia(S.R);
  },
  linD: () => {
    linSegna(S.R);
    S.R.s = 'trad';
  },
  linA: () => {
    linSegna(S.R);
    linAvanti(S.R);
  },
  linV: () => {
    const R = S.R,
      d = linFrase(R),
      u = new SpeechSynthesisUtterance(linNome(R, d.t));
    u.lang = d.v;
    u.voice = linVoce(d);
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    return 1;
  },
});
