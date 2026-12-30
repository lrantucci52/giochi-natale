// Gioco: Indovina la parola. Si trova la parola nascosta con gli indizi delle lettere. Per divertirsi: non dà punti.
// Come è fatto un gioco: vedi js/tv/partita.js. Colori e tastiera: js/comune/lettere.js. Parole da trovare: js/testi/lettere.js.
// Due modi (S.lett.m): 'insieme', una griglia sulla TV e un tentativo a testa; 'ognuno', la stessa parola per tutti, ognuno sul suo telefono.
// R.s: gioco, gira (si scoprono le lettere dell'ultima parola), fine. R.w la parola, R.n quante lettere, R.t quanti tentativi, R.q quale parola.
// Insieme: R.ps chi scrive, R.r le parole provate, R.chi di chi sono (il numero della persona), R.scr quello che si sta scrivendo.
// Ognuno: R.tab { chi: parole provate }. R.no { chi: [quante volte, perché, parola] } l'ultima parola non accettata ('tv' se scritta lì).

/* le parole che si possono provare: un file per lunghezza, tutte di fila, che si scarica solo quando serve */
const Vocabolario = {
  t: {},
  async prendi(n) {
    if (Vocabolario.t[n] != null) return;
    Vocabolario.t[n] = '';
    try {
      const r = await fetch(`parole/${n}.txt`);
      if (r.ok) Vocabolario.t[n] = (await r.text()).trim();
    } catch {}
    if (!Vocabolario.t[n]) delete Vocabolario.t[n]; // si riprova alla prossima
  },
  // se l'elenco non è arrivato va bene tutto: meglio che non poter giocare
  ha(w) {
    const t = Vocabolario.t[w.length],
      n = w.length;
    if (!t) return true;
    let a = 0,
      b = t.length / n - 1;
    while (a <= b) {
      const c = (a + b) >> 1,
        x = t.substr(c * n, n);
      if (x === w) return true;
      if (x < w) a = c + 1;
      else b = c - 1;
    }
    return false;
  },
};
const letPesca = n => {
  const k = 'lettere' + n,
    L = VOCABOLI[n].map((_, i) => i),
    usate = (S.used[k] ||= []);
  let f = L.filter(i => !usate.includes(i));
  if (!f.length) {
    S.used[k] = usate.slice(-20);
    f = L.filter(i => !S.used[k].includes(i));
  }
  const i = f[rnd(f.length)];
  S.used[k].push(i);
  return VOCABOLI[n][i];
};
const letInsieme = () => S.lett.m === 'insieme' || !anyTel();
const letRighe = (R, id) => (R.ins ? R.r : R.tab[id] || []).map(w => [w, Lettere.colora(w, R.w)]);
const letTrovata = (R, L) => L.at(-1) === R.w;
const letFatto = (R, id) => letTrovata(R, R.tab[id] || []) || R.tab[id]?.length >= R.t;
const letGiocano = R => here().filter(p => tel(p.id) || R.tab[p.id]?.length);
// chi ha i tasti in mano: chi è di turno, o chi comanda se quella persona non ha il telefono (sulla TV si può sempre)
const letMano = R => {
  if (tel(R.ps[0])) return R.ps[0];
  const a = Comando.admin();
  return !S.soloPc && a && tel(a) && here().some(p => p.id === a) ? a : null;
};
const letTocca = R => {
  R.ps = here().length ? draw('lettere', 1) : [];
  R.scr = '';
  R.no = {};
};
const letNuova = R => {
  basta(R);
  Object.assign(R, { s: 'gioco', w: letPesca(R.n), r: [], chi: [], tab: {}, no: {}, scr: '', q: R.q + 1, mosse: R.mosse + 1 });
  if (R.ins) letTocca(R);
};
const letFine = R => {
  basta(R);
  R.s = 'fine';
  R.mosse++;
  const n = R.ins ? +letTrovata(R, R.r) : Object.values(R.tab).filter(L => letTrovata(R, L)).length;
  R.giocate++;
  if (n) {
    R.trovate++;
    vittoria();
  } else beep(196, 0.5, 'sine', 0.3);
};
// una parola provata, dalla TV (da: 'tv') o da un telefono
const letProva = (R, da, v) => {
  if (R.s !== 'gioco') return;
  const w = Lettere.pulita(v, R.n),
    chi = R.ins ? 'tv' : da,
    L = R.ins ? R.r : (R.tab[da] ||= []),
    prima = R.no[chi],
    no =
      w.length < R.n
        ? `Servono ${R.n} lettere`
        : L.includes(w)
          ? 'Questa l’avete già provata'
          : (R.ob && Lettere.manca(w, letRighe(R, da))) ||
            // un elenco non le ha proprio tutte: la stessa parola mandata due volte passa
            (Vocabolario.ha(w) || prima?.[2] === w ? '' : 'Non la conosco. Se esiste, inviala di nuovo');
  R.mosse++;
  if (no) {
    R.no[chi] = [(prima?.[0] || 0) + 1, no, w];
    if (R.ins) {
      R.scr = w;
      beep(180, 0.18, 'square', 0.1);
    }
    return;
  }
  delete R.no[chi];
  L.push(w);
  if (!R.ins) {
    const G = letGiocano(R).filter(p => tel(p.id)),
      fatti = G.filter(p => letFatto(R, p.id)).length;
    if (letFatto(R, da)) beep(letTrovata(R, L) ? 880 : 300, 0.15);
    if (fatti === G.length)
      traPoco(
        R,
        Lettere.durata(R.n) * 1000 + 600,
        () => R.s === 'gioco' && letTutti(R),
        () => letFine(R),
      );
    else if (fatti > G.length / 2 && !R.end && R.rest == null) clock(120);
    return;
  }
  R.chi.push(+R.ps[0].slice(1));
  R.scr = '';
  R.s = 'gira';
  [...Lettere.colora(w, R.w)].forEach((c, i) =>
    beep({ v: 784, g: 587, n: 262 }[c], 0.16, 'triangle', 0.22, i * Lettere.GIRO + 0.2),
  );
  letDopoGira(R);
};
const letTutti = R => letGiocano(R).every(p => letFatto(R, p.id) || !tel(p.id));
const letGirata = R => {
  if (R.s !== 'gira') return;
  if (letTrovata(R, R.r) || R.r.length >= R.t) return letFine(R);
  R.s = 'gioco';
  R.mosse++;
  letTocca(R);
};
const letDopoGira = R => {
  const n = R.mosse;
  R.attesa = Date.now();
  traPoco(
    R,
    calm ? 500 : Lettere.durata(R.n) * 1000 + 250,
    () => R.s === 'gira' && R.mosse === n,
    () => letGirata(R),
  );
};

/* la TV */
const letCella = (x, c, i, nuova) =>
  `<i class="let ${c || (x ? 'su' : '')} ${nuova ? 'letgira' : ''}" style="--k:${i}">${x ? x.toUpperCase() : ''}</i>`;
const letGriglia = R => {
  const L = letRighe(R),
    dice = L.map(([w, c]) => `${w}: ${[...w].map((x, i) => `${x} ${Lettere.NOMI[c[i]]}`).join(', ')}`).join('. '),
    no = R.s === 'gioco' && R.no.tv;
  return `<div class="letgri" role="img" aria-label="${dice || 'Ancora nessun tentativo'}">${Array.from(
    { length: R.t },
    (_, k) => {
      const [w, c] = L[k] || [k === L.length && R.s === 'gioco' ? R.scr : '', ''],
        u = k === L.length - 1;
      return `<div class="letriga ${k === L.length && R.s === 'gioco' ? 'ora' : ''} ${no && k === L.length ? `no${no[0] % 2}` : ''} ${u && R.s === 'fine' && w === R.w ? 'letsalta' : ''}">${Array.from(
        { length: R.n },
        (_, i) => letCella(w[i], c[i], i, u && R.s === 'gira'),
      ).join('')}${c && P('p' + R.chi[k]) ? av('p' + R.chi[k]) : ''}</div>`;
    },
  ).join('')}</div>`;
};
const letTastiera = R => {
  const t = Lettere.tasti(letRighe(R).slice(0, R.s === 'gira' ? -1 : undefined)),
    fermi = R.s === 'gira' ? 'disabled' : '',
    tasto = (v, testo, c, nome) =>
      `<button class="${c}" data-a="${v.length > 1 ? 'letI' : 'letK'}" data-v="${v}" data-pc="1" ${fermi} aria-label="${nome}">${testo}</button>`;
  return `<div class="lettast">${Lettere.TASTI.map(
    (r, k) =>
      `<div>${k === 2 ? tasto('invio', 'Invio', 'largo', 'Invio') : ''}${[...r].map(x => tasto(x, x.toUpperCase(), t[x] || '', x + (t[x] ? `, ${Lettere.NOMI[t[x]]}` : ''))).join('')}${k === 2 ? tasto('-', ico('delete'), 'largo', 'Cancella') : ''}</div>`,
  ).join('')}</div>`;
};
const letConto = R =>
  R.giocate > 1 ? mid(`${R.trovate === R.giocate ? 'Tutte trovate' : `Trovate ${R.trovate} su ${R.giocate}`}`, 'mu') : '';
const letAncora = () =>
  row(
    btn('letA', 'Un’altra parola', S.casuale ? '' : 'pri'),
    S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso', 'pri') : btn('go', 'Tutti i giochi', '', 'home'),
  );
const letSoluzione = R =>
  `<div class="letgri sola" role="img" aria-label="${R.w}"><div class="letriga">${[...R.w].map((x, i) => letCella(x, 'v', i)).join('')}</div></div>`;
// quanto è grande una casella: in rem, che sulla TV seguono lo schermo; su uno schermo stretto in centesimi della larghezza
const letMisura = R =>
  `--u:${Math.min(33.5 / R.t - 0.45, 35 / R.n - 0.45, 6).toFixed(2)}rem;--s:${Math.min(82 / R.n - 1.4, 13).toFixed(1)}vw`;
const letLato = R => {
  if (R.s === 'fine')
    return letTrovata(R, R.r)
      ? `${big('Trovata!')}${mid(R.r.length === 1 ? 'Al primo colpo.' : `Al tentativo ${R.r.length} di ${R.t}. L’ha chiusa <b>${N('p' + R.chi.at(-1))}</b>.`)}${letConto(R)}${letAncora()}`
      : `${mid('La parola era', 'mu')}${letSoluzione(R)}${letConto(R)}${letAncora()}`;
  const no = R.s === 'gioco' && R.no.tv;
  return `${R.ps[0] ? `<div class="letchi">${av(R.ps[0])}<p>${N(R.ps[0])}<small>${R.s === 'gira' ? 'ha scritto la parola' : `tentativo ${R.r.length + 1} di ${R.t}`}</small></p></div>` : ''}${letTastiera(R)}<p class="mid letdice" role="status">${no ? no[1] : ''}</p>${R.s === 'gioco' && here().length > 1 ? `<div class="row">${altro(btn('letS', 'Scrive un altro', 'sm'), btn('letF', 'Dite la parola', 'sm'))}</div>` : ''}`;
};
// quante griglie per fila e quanto grandi, in rem, perché stiano tutte nello schermo: si prova ogni numero di file e si tiene la più grande
const letPosti = (R, quanti, sopra) => {
  const px = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
    alto = innerHeight / px - sopra - (occhiata() || nuoviView() || assentiView() ? 5 : 0);
  let q = 1,
    c = 0;
  for (let x = Math.min(quanti, quanti > 10 ? 10 : 6); x >= 1; x--) {
    const file = Math.ceil(quanti / x),
      u = Math.min(
        1.35,
        ((alto - (file - 1) * 0.9) / file - (quanti > 10 ? 2.4 : 3.9)) / R.t / 1.15,
        (78 / x - 0.9) / R.n / 1.15,
      );
    if (u > c + 0.02) [q, c] = [x, u];
  }
  return `--q:${q};--c:${Math.max(0.34, c).toFixed(2)}rem;--w:${Math.min(12, 78 / q - 0.9).toFixed(1)}rem`;
};
// ognuno per sé: sulla TV solo i colori, le lettere sarebbero un aiuto
const letTutteView = R => {
  const L = letGiocano(R),
    fine = R.s === 'fine',
    senza = here().filter(p => !tel(p.id)),
    n = p => (letTrovata(R, R.tab[p.id] || []) ? R.tab[p.id].length : 99),
    fatti = L.filter(p => letFatto(R, p.id)).length;
  if (fine) L.sort((a, b) => n(a) - n(b));
  return `${
    fine
      ? `${mid(L.some(p => n(p) < 99) ? 'La parola era' : 'Non l’ha trovata nessuno. Era', 'mu')}${letSoluzione(R)}`
      : `${R.end || R.rest != null ? time('breve') : big('Scrivete dal telefono', 'l')}`
  }<div class="lettutti ${L.length > 10 ? 'tanti' : ''}" style="${letPosti(R, L.length, fine ? 25 : senza.length && senza.length < 9 ? 27 : 24)}">${L.map(
    p => {
      const r = letRighe(R, p.id),
        k = n(p);
      return `<div class="${letFatto(R, p.id) ? (k < 99 ? 'si' : 'persa') : ''}"><span class="letmini" style="--n:${R.n}">${Array.from({ length: R.t }, (_, y) => [...(r[y]?.[1] || ' '.repeat(R.n))].map(c => `<i class="${c === ' ' ? '' : c}"></i>`).join('')).join('')}</span><b>${av(p.id)}<span>${N(p.id)}</span></b>${L.length > 10 ? '' : `<small>${k < 99 ? (k === 1 ? 'al primo colpo' : `in ${k} tentativi`) : letFatto(R, p.id) ? 'non trovata' : r.length ? `${r.length} di ${R.t}` : 'ci pensa'}</small>`}</div>`;
    },
  ).join(
    '',
  )}</div>${!fine && senza.length && senza.length < 9 ? mid(`${NN(senza.map(p => p.id))}: ${senza.length > 1 ? 'giocate' : 'gioca'} in coppia con chi ha il telefono`, 'mu') : ''}${
    fine ? letAncora() : btn('letF', `Basta così: ${fatti} di ${L.length}`, fatti && fatti === L.length ? 'pri' : '')
  }`;
};

G.lettere = {
  n: 'Indovina la parola',
  min: 1,
  sub: 'Sei tentativi, lettere colorate',
  cerca: 'wordle parole lettere verdi gialle lingo tentativi nascosta',
  ic: 'whole-word',
  c: '#2b8a5f',
  tv: 'Provate una parola: i colori dicono quali lettere ci sono.',
  telefoni: 1,
  senzaPunti: true,
  stessa: { gira: 'gioco', fine: 'gioco' },
  how: [
    'C’è una parola nascosta. Se ne prova una e ogni lettera si colora: verde è al posto giusto, gialla c’è ma va spostata, grigia non c’è.',
    'Insieme si scrive un tentativo a testa, e gli altri aiutano. Oppure ognuno cerca la stessa parola sul suo telefono.',
    'È per divertirsi: niente punti.',
  ],
  opz: () => [
    [
      'Quante lettere',
      {
        4: 'Corta, ma ce ne sono tante simili',
        5: 'La misura di sempre',
        6: 'Un po’ più lunga',
        7: 'Lunga',
        8: 'Per chi ama le parole',
      }[S.lett.n],
      seg(
        'letN',
        [4, 5, 6, 7, 8].map(x => [x, x]),
        S.lett.n,
      ),
    ],
    [
      'Come si gioca',
      letInsieme()
        ? S.lett.m === 'insieme'
          ? 'Una parola sola sulla TV, un tentativo a testa'
          : 'Senza telefoni si gioca insieme sulla TV'
        : 'La stessa parola per tutti, ognuno sul suo telefono',
      seg(
        'letM',
        [
          ['insieme', 'Tutti insieme'],
          ['ognuno', 'Ognuno per sé'],
        ],
        letInsieme() ? 'insieme' : 'ognuno',
      ),
    ],
    [
      'Tentativi',
      { 5: 'Uno in meno del solito', 6: 'Quelli di sempre', 8: 'Con più calma' }[S.lett.t],
      seg(
        'letT',
        [5, 6, 8].map(x => [x, x]),
        S.lett.t,
      ),
    ],
    [
      'Indizi',
      S.lett.o ? 'Le lettere trovate vanno usate in ogni tentativo dopo' : 'Si può provare qualsiasi parola',
      seg(
        'letO',
        [
          [0, 'Liberi'],
          [1, 'Obbligatori'],
        ],
        S.lett.o,
      ),
    ],
  ],
  init: R => {
    Vocabolario.prendi(S.lett.n);
    Object.assign(R, {
      ins: letInsieme() ? 1 : 0,
      n: S.lett.n,
      t: S.lett.t,
      ob: S.lett.o,
      q: -1,
      mosse: 0,
      giocate: 0,
      trovate: 0,
      spin: 0,
    });
    letNuova(R);
  },
  view: R =>
    R.ins
      ? `<div class="letscena" style="${letMisura(R)}">${letGriglia(R)}<div class="letdx">${letLato(R)}</div></div>`
      : `<div class="letsoli" style="${letMisura({ n: R.n, t: 8 })}">${letTutteView(R)}</div>`,
  dopo: R => {
    if (R.n && Vocabolario.t[R.n] == null) Vocabolario.prendi(R.n); // pagina ricaricata a metà partita
    // ricaricata proprio mentre si scoprivano le lettere: nessuno manderebbe più avanti
    if (R.s === 'gira' && Date.now() - R.attesa > 9000) letDopoGira(R);
  },
  // i tasti li ha solo chi scrive, se ha il telefono: sulla TV la tastiera resta da guardare
  suo: R => (R.ins && R.s === 'gioco' && tel(R.ps[0]) ? [[R.ps[0], 'letK letI']] : []),
  fa: R => R.s === 'gioco' && 'scrive la parola',
  tel: (R, id) => {
    const fine = R.s === 'fine',
      r = letRighe(R, id),
      io = R.ins ? R.s === 'gioco' && letMano(R) === id : !fine && !letFatto(R, id),
      no = R.no[R.ins ? 'tv' : id],
      trovata = letTrovata(R, R.ins ? R.r : R.tab[id] || []);
    if (!R.ins && !fine && !tel(id)) return null;
    const primo = !R.ins && fine && letGiocano(R).sort((a, b) => R.tab[a.id]?.length - R.tab[b.id]?.length || 0)[0]?.id;
    return {
      v: 'lettere',
      k: `le${R.id}.${R.q}.${R.ins ? R.mosse : `${r.length}.${no?.[0] || 0}.${fine ? 'f' : ''}`}`,
      p: `${R.id}.${R.q}`, // la partita: la griglia e quello che si sta scrivendo restano finché non cambia
      n: R.n,
      r,
      ri: R.t,
      ins: R.ins || undefined,
      io: io ? 1 : 0,
      tu: io && R.ins ? 1 : undefined,
      lib: R.ins && io ? undefined : 1,
      w: fine ? R.w : undefined,
      no: io && no ? no : undefined,
      t: fine
        ? trovata
          ? 'Trovata!'
          : 'La parola era'
        : R.ins
          ? io
            ? R.ps[0] === id
              ? 'Tocca a te'
              : `Scrivi per ${name(R.ps[0])}`
            : R.s === 'gira'
              ? 'Vediamo…'
              : R.ps[0]
                ? `Scrive ${name(R.ps[0])}`
                : 'Aspettiamo'
          : trovata
            ? 'Trovata!'
            : letFatto(R, id)
              ? 'Tentativi finiti'
              : 'Trova la parola',
      s: fine
        ? ''
        : R.ins
          ? io
            ? ''
            : 'Aiutate a voce.'
          : letFatto(R, id)
            ? 'Aspetta gli altri: la parola si scopre alla fine.'
            : '',
      ...(fine && (R.ins ? R.ps[0] : primo) === id ? { b: [['letA', '', 'Un’altra parola', 'pri']] } : {}),
    };
  },
  voto: (R, id, k, v) => {
    if (G.lettere.tel(R, id)?.k !== k || typeof v !== 'string') return;
    if (R.ins ? letMano(R) === id : !letFatto(R, id)) letProva(R, id, v);
  },
  // il telefono di chi scriveva non c'è più: scrive chi c'è, dalla TV o da chi comanda
  uscito: (R, via) => {
    if (!here().length) {
      S.view = 'home';
      S.R = null;
    } else if (R.ins) {
      if (R.s === 'gioco' && (!R.ps[0] || via(R.ps[0]))) {
        letTocca(R);
        R.mosse++;
      }
    } else if (R.s === 'gioco' && Object.keys(R.tab).length && letTutti(R)) letFine(R);
  },
  end: R => letFine(R),
};
// le lettere mentre le scrive un telefono: si vedono subito sulla TV, senza salvare né ridisegnare la pagina
const letViva = (tid, m) => {
  const R = S.view === 'game' && S.R,
    id = S.phones[tid]?.pid;
  if (!R || R.g !== 'lettere' || !R.ins || R.s !== 'gioco' || !P(id) || letMano(R) !== id || inPausa()) return;
  if (G.lettere.tel(R, id).k !== m.k) return;
  const prima = R.scr;
  R.scr = Lettere.pulita(m.v, R.n);
  letScrivi(R);
  if (R.scr.length > prima.length) beep(520 + R.scr.length * 30, 0.05, 'sine', 0.12);
};
const letScrivi = R => {
  const e = $('#app .letriga.ora');
  if (!e) return;
  e.querySelectorAll('.let').forEach((x, i) => {
    x.textContent = (R.scr[i] || '').toUpperCase();
    x.className = `let ${R.scr[i] ? 'su' : ''}`;
  });
  app.fatto = ''; // la pagina non è più quella disegnata l'ultima volta
};

/* il telecomando e la tastiera del computer */
let letFisica = false; // l'ultimo tasto era una lettera: allora Invio manda la parola, se no preme il tasto evidenziato
document.addEventListener('keydown', e => {
  const R = S.view === 'game' && S.R,
    box = R && R.g === 'lettere' && R.s === 'gioco' && !side && !shotOn && !$('#regole').open && $('#app .lettast');
  if (!box || !box.querySelector('[data-a]') || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
  const passo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (passo) {
    letFisica = false;
    const file = [...box.children].map(r => [...r.children]),
      y = file.findIndex(r => r.includes(document.activeElement));
    let a;
    if (y < 0) {
      // da fuori si entra nella tastiera; dai pulsanti sotto solo andando in su
      if (document.activeElement?.closest?.('#top,#nav')) return;
      a = passo[1] < 0 ? file[2][3] : file[1][3];
    } else if (passo[0]) {
      const r = file[y];
      a = r[(r.indexOf(document.activeElement) + passo[0] + r.length) % r.length];
    } else {
      const r = file[y + passo[1]],
        centro = x => (q => q.left + q.width / 2)(x.getBoundingClientRect()),
        qui = centro(document.activeElement);
      if (!r) {
        const fuori = passo[1] < 0 ? $('#top [data-a]') : box.parentNode.querySelector('.row [data-a]');
        if (!fuori) return;
        a = fuori;
      } else a = r.reduce((m, x) => (Math.abs(centro(x) - qui) < Math.abs(centro(m) - qui) ? x : m));
    }
    e.preventDefault();
    return a.focus();
  }
  const lettera = e.key.length === 1 && Lettere.pulita(e.key, 1);
  if (lettera) ACT.letK(lettera);
  else if (e.key === 'Backspace') ACT.letI('-');
  else if (e.key === 'Enter' && letFisica) ACT.letI('invio');
  else return;
  letFisica = true;
  e.preventDefault();
  aggiorna();
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  letN: v => {
    S.lett.n = +v;
  },
  letM: v => {
    if (v === 'ognuno' && !anyTel()) return say('Per giocare ognuno per sé servono i telefoni');
    S.lett.m = v;
  },
  letT: v => {
    S.lett.t = +v;
  },
  letO: v => {
    S.lett.o = +v;
  },
  letK: v => {
    const R = S.R;
    if (R.s !== 'gioco' || R.scr.length >= R.n) return;
    R.scr += v;
    beep(520 + R.scr.length * 30, 0.05, 'sine', 0.12);
  },
  letI: v => {
    const R = S.R;
    if (v === '-') R.scr = R.scr.slice(0, -1);
    else letProva(R, 'tv', R.scr);
  },
  letS: () => {
    const R = S.R;
    if (R.s !== 'gioco') return;
    letTocca(R);
    R.mosse++;
  },
  letF: () => {
    if (S.R.s === 'gioco') letFine(S.R);
  },
  letA: () => {
    if (S.R.s === 'fine') letNuova(S.R);
  },
});
