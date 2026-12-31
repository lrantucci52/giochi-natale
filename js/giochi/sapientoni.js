// Gioco: Jeopardy, quiz a tabellone. Le domande: js/testi/sapientoni.js. Chi gioca: js/tv/sfidanti.js.
// S.sapM come si gioca. 'turni': chi è di turno sceglie la casella, risponde solo lui a voce e segna, dal suo telefono.
// 'preno': un presentatore vede la risposta e giudica, gli altri si prenotano. 'uno': come a turni, ma tutto dalla TV o da chi comanda.
// S.sapE se chi sbaglia perde i punti ('perde') o no ('niente'); in partita R.mal. A turno le domande sono le stesse per tutti.
// R.tab il tabellone (k la categoria di ogni colonna: null se sono tutte insieme), R.pt i punti, R.t chi sceglie, R.d la domanda aperta.
const VALORI = [100, 200, 300, 400, 500];
const sapPt = n => n.toLocaleString('it-IT').replace('-', '−');
const sapPunti = (R, fatto = () => false) =>
  `<div class="row">${R.sq.map(i => `<span class="chip nudo t ${i === R.sq[R.t] && R.s === 'tab' ? 'attivo' : ''}" style="--h:${col(i)}">${N(i)}<b>${sapPt(R.pt[i])}</b>${fatto(i) ? ico('check') : ''}</span>`).join('')}</div>`;
const sapPunta = (R, i) => Math.max(500, R.pt[i]),
  sapFinaleMax = (R, i) => (R.pt[i] > 0 ? R.pt[i] : 300);
const puntata = (R, i, v) => Math.round(Math.min(sapFinaleMax(R, i), Math.max(0, +v || 0)));
const sapPresenta = R => {
  if (S.sapM !== 'preno') return null;
  // meglio chi non gioca, poi chi non è capitano; se si gioca da soli, solo chi resta fuori
  const L = conTel(here()).filter(p => !R.sel.includes(p.id)),
    voto = p => (latoDi({ sq: R.sel }, p.id) ? 1 : 0) + (S.teams.some(t => t.cap === p.id) ? 1 : 0) + (Tel.perso(p) ? 4 : 0);
  return L.sort((a, b) => voto(a) - voto(b))[0]?.id || null;
};
const sapRimaste = R => R.tab.reduce((n, c) => n + R.val.length - c.f.length, 0);
// a turno si comincia un altro giro solo se c'è una casella per ciascuno
const sapChiude = R => {
  R.d = null;
  R.s = sapRimaste(R) >= (R.pres || R.t ? 1 : R.sq.length) ? 'tab' : 'finP';
  if (R.s === 'finP') {
    const L = numeri(FINALI),
      u = (S.used.finali ||= []),
      n = L.filter(i => !u.includes(i)),
      x = (n.length ? n : L)[rnd(n.length || L.length)];
    u.push(x);
    Object.assign(R, { fin: x, pu: {}, ris: {}, ok: [] });
  }
};
// quanto è difficile la domanda di ogni riga del tabellone, dalla prima all'ultima
const RIGHE = {
  5: { 1: [1, 1, 2, 2, 3], 2: [1, 2, 3, 4, 5], 3: [3, 3, 4, 4, 5] },
  3: { 1: [1, 2, 3], 2: [2, 3, 4], 3: [3, 4, 5] },
};
// la domanda si pesca quando si apre la casella: così non si sprecano quelle delle caselle rimaste chiuse
const sapPesca = (R, k, i) => {
  const u = (S.used.sapientoni ||= []),
    v = RIGHE[R.val.length][S.diff][i] * 100,
    vicino = x => Math.abs(x - v),
    L = numeri(TESTI.sapientoni).filter(j => TESTI.sapientoni[j].k === k),
    n = L.filter(j => !u.includes(j));
  if (!n.length) S.used.sapientoni = u.filter(j => !L.includes(j));
  const M = n.length ? n : L,
    m = Math.min(...M.map(j => vicino(TESTI.sapientoni[j].v))),
    f = M.filter(j => vicino(TESTI.sapientoni[j].v) === m),
    x = f[rnd(f.length)];
  if (x != null) S.used.sapientoni.push(x);
  return x;
};
// tutte insieme: ogni casella prende una categoria diversa, finché ce ne sono
const sapMista = R => {
  const ok = categorieOk(CATEGORIE, TESTI.sapientoni).map(x => x[0]);
  R.mazzo = (R.mazzo || []).filter(k => ok.includes(k));
  if (!R.mazzo.length) R.mazzo = mix(ok);
  return R.mazzo.pop();
};
// «Serata soft» accesa a metà: le colonne che non hanno più domande adatte prendono un'altra categoria, e la domanda aperta cambia
const sapPulisci = R => {
  const ok = categorieOk(CATEGORIE, TESTI.sapientoni).map(x => x[0]),
    libere = L => mix(ok.filter(k => !L.includes(k)));
  if (R.cat) {
    R.cat = R.cat.filter(k => ok.includes(k));
    while (R.s === 'set' && R.cat.length < 3) R.cat.push(libere(R.cat)[0]);
  }
  for (const c of R.tab || [])
    if (c.k != null && !ok.includes(c.k) && c.f.length < R.val.length) c.k = libere(R.tab.map(x => x.k))[0] ?? ok[rnd(ok.length)];
  if (['dom', 'doppio'].includes(R.s) && !adatta(TESTI.sapientoni[R.d.i])) {
    const [j, i] = R.d.c;
    R.d.i = sapPesca(R, R.tab[j].k ?? sapMista(R), i);
    if (R.s === 'dom') sapParte(R);
  }
  if (R.s === 'spa' && !R.spa.vista && !adatta(TESTI.sapientoni[R.spa.i])) sapSpareggio(R);
};
// si apre la domanda: chi si prenota ha il tempo dopo il tocco, chi è di turno da subito
const sapParte = R => {
  const d = R.d;
  R.s = 'dom';
  R.bz = null;
  if (R.pres && !d.solo) return Buzzer.apri(R);
  if (R.pres) d.prn = R.sq[R.t];
  clock(tempoDi('sapientoni') * (R.pres ? 2 : 1));
};
// a turno: chi dice se la risposta era giusta. Il primo degli avversari che ha un telefono, a partire da chi gioca dopo
const sapGiudice = R => {
  const a = R.sq[R.t];
  return (okDi('sapientoni') === 'altri' && R.sq.map((_, k) => dopo(R, a, k)).find(i => i !== a && capoTel(i))) || a;
};
const sapEsito = (R, i, giusto) => {
  const d = R.d;
  ripensabile(R);
  if (giusto) R.pt[i] += d.val;
  else if (R.mal !== 'niente') R.pt[i] -= d.val;
  if (giusto) {
    d.vince = i;
    R.t = R.sq.indexOf(i);
    R.s = 'ris';
    good();
    return basta(R);
  }
  buzz();
  d.no.push(i);
  d.prn = null;
  basta(R);
  if (d.solo || !R.pres || R.sq.every(x => d.no.includes(x))) R.s = 'ris';
  else Buzzer.sbaglia(R); // se un altro si era già prenotato tocca a lui
};
// com'è andata la domanda, in una riga
const sapDetto = R => {
  const d = R.d,
    perso = R.mal !== 'niente' && d.no.length ? d.no : [];
  return d.vince
    ? `<b>${N(d.vince)}</b> guadagna ${sapPt(d.val)}`
    : perso.length
      ? `<b>${NN(perso)}</b> ${perso.length > 1 ? 'perdono' : 'perde'} ${sapPt(d.val)}`
      : 'Nessuno l’ha presa';
};
const sapFine = R => {
  const v = R.sq.map(i => R.pt[i]),
    lv = [...new Set(v)].sort((a, b) => b - a);
  R.top = R.sq.filter(i => R.pt[i] === lv[0]);
  const vinto = R.spa && R.top.includes(R.spa.w) ? R.spa.w : null, // chi ha preso lo spareggio
    due = vinto ? R.top.filter(i => i !== vinto) : lv.length > 1 && R.top.length === 1 ? R.sq.filter(i => R.pt[i] === lv[1]) : [];
  if (vinto) R.top = [vinto];
  award([...R.top.map(i => [i, 3]), ...due.map(i => [i, 1])]);
  R.s = 'fine';
  vittoria();
};
// pari in testa dopo la finale: una domanda secca, vale il primo che si prenota (R.spa: L chi è pari, i la domanda, prn chi risponde, w chi vince)
const sapSpareggio = R => {
  const m = Math.max(...R.sq.map(i => R.pt[i])),
    L = R.sq.filter(i => R.pt[i] === m);
  if (L.length < 2) return sapFine(R);
  const u = (S.used.sapientoni ||= []),
    T1 = TESTI.sapientoni,
    ok = categorieOk(CATEGORIE, T1).map(x => x[0]),
    M = numeri(T1).filter(j => ok.includes(T1[j].k) && T1[j].v >= 200 && T1[j].v <= 400),
    n = M.filter(j => !u.includes(j)),
    i = (n.length ? n : M)[rnd(n.length || M.length)];
  u.push(i);
  R.spa = { L, i, prn: null, n: (R.spa?.n || 0) + 1 };
  R.s = 'spa';
  Buzzer.apri(R);
  jingle();
};
const sapTabellone = R =>
  `<div class="quiz ${R.tab[0].k == null ? 'miste' : ''}" style="--n:${R.tab.length}">${R.tab
    .map(
      (c, j) =>
        `<div>${c.k == null ? '' : `<b class="${CATEGORIE[c.k].length > 14 ? 'lungo' : ''}">${CATEGORIE[c.k]}</b>`}${R.val.map((_, i) => (c.f.includes(i) ? '<span></span>' : `<button data-a="sapQ" data-v="${j}.${i}" aria-label="${CATEGORIE[c.k] || `Colonna ${j + 1}`} da ${R.val[i]}">${R.val[i]}</button>`)).join('')}</div>`,
    )
    .join('')}</div>`;

// cinque categorie a caso, tra quelle adatte alla serata
const sapCaso = () => mix(categorieOk(CATEGORIE, TESTI.sapientoni).map(x => x[0])).slice(0, 5);
G.sapientoni = {
  n: 'Jeopardy',
  min: 2,
  sub: 'Quiz a categorie',
  capi: 1,
  pc: 1,
  cerca: 'sapientoni quiz domande categorie squadre',
  ic: 'lightbulb',
  c: '#4a4fe0',
  tv: 'Scegliete una casella e rispondete.',
  tempi: {
    s: 'Per rispondere',
    get L() {
      return S.sapM === 'preno' ? [10, 20, 30] : [20, 30, 60];
    },
    base: () => (S.sapM === 'preno' ? 10 : 30),
  },
  how: [
    'Scegliete le categorie, oppure tutte insieme: sul tabellone ci sono domande che valgono da 100 a 500.',
    'Uno sceglie una casella dal suo telefono e risponde a voce, entro {tempo}. Risponde solo lui: poi appare la risposta, e chi gioca dopo dice se era giusta.',
    'Poi tocca al prossimo, tra le caselle rimaste. Alla fine tutti hanno avuto lo stesso numero di domande.',
    'Giusto: si prendono i punti. Sbagliato: si perdono, oppure non succede niente. Lo decidete prima di partire.',
    'Se preferite, vale il primo che si prenota: un presentatore vede la risposta e decide, e se uno sbaglia ci provano gli altri. Anche questo si sceglie prima.',
    'Una casella nasconde il Doppio rischio: chi l’ha scelta decide quanto puntare. Se chi sbaglia non perde niente, vale il doppio e basta.',
    'Alla fine c’è una domanda per tutti, con una puntata segreta. 3 punti in classifica alla prima squadra, 1 alla seconda. Se in testa siete pari c’è uno spareggio.',
  ],
  buz: {
    vale: R => ['dom', 'spa'].includes(R.s),
    tv: R => (R.s === 'spa' ? 'sapSp' : 'sapPr'),
    chi: R => (R.s === 'spa' ? R.spa.L : R.sq.filter(i => !R.d.no.includes(i))),
    lato: latoDi,
    primo: (R, x) => {
      if (R.s === 'spa') return void (R.spa.prn = x.id);
      R.d.prn = x.id;
      clock(tempoDi('sapientoni'));
    },
  },
  corr: R => (R.sq && R.pt ? corrPunti(R).map(x => ({ ...x, passo: 100 })) : []),
  init: R => {
    sfidaInit(R, 8, 30);
    Object.assign(R, { cat: sapCaso(), corto: 0, pres: sapPresenta(R) });
  },
  prep: 1,
  telefoni: 1,
  ok: {
    scelte: {
      altri: ['Gli avversari', 'Quando appare la risposta decide chi gioca dopo'],
      lui: ['Chi risponde', 'Quando appare la risposta lo dice chi ha risposto'],
    },
    base: () => 'altri',
  },
  opz: () => [
    ...(anyTel()
      ? [
          [
            'Come si risponde',
            {
              turni: 'Uno alla volta: chi sceglie la casella risponde',
              preno: 'Vale il primo che si prenota, un presentatore decide',
              uno: 'Uno alla volta, ma sceglie e segna tutto chi comanda',
            }[S.sapM],
            seg(
              'sapMo',
              [
                ['turni', 'A turno'],
                ['preno', 'Chi si prenota'],
                ['uno', 'Solo chi comanda'],
              ],
              S.sapM,
            ),
          ],
          ...(S.sapM === 'turni' ? [okOpz('sapientoni')] : []),
        ]
      : []),
    [
      'Se sbagli',
      S.sapE === 'perde' ? 'Una domanda da 300 sbagliata toglie 300' : 'Si tenta senza paura, si rischia solo nella finale',
      seg(
        'sapEr',
        [
          ['perde', 'Perdi i punti'],
          ['niente', 'Non perdi niente'],
        ],
        S.sapE,
      ),
    ],
  ],
  fa: R => (R.s === 'tab' ? 'sceglie la domanda' : R.bz && ['dom', 'spa'].includes(R.s) && 'si prenota'),
  inTanti: R => R.bz && ['dom', 'spa'].includes(R.s) && 'Prenotatevi',
  pulisci: sapPulisci,
  suo: R => (R.s === 'tab' && S.sapM !== 'uno' ? [[capo(R.sq[R.t]), 'sapQ']] : []),
  view: R => {
    if (R.s === 'set') {
      const n = R.cat.length,
        ok = categorieOk(CATEGORIE, TESTI.sapientoni),
        // a sinistra chi gioca e come, a destra le categorie: tutto in una schermata
        come = `<div class="blocco"><h3>Come si gioca</h3>${seg(
          'sapL',
          [
            [0, S.quizT ? '25 domande' : '5 domande per categoria'],
            [1, S.quizT ? 'Veloce, 15 domande' : 'Veloce, 3 domande'],
          ],
          R.corto,
        )}${S.sapM !== 'preno' && R.sel.length > 1 ? `<p class="mu">${sapGiri(R)}</p>` : ''}${S.sapM === 'preno' && conTel(here()).length ? `<div class="row"><span>Presentatore</span>${R.pres ? tag(R.pres) : '<b>Nessuno</b>'}${btn('sapP', 'Cambia', 'sm')}</div>` : ''}</div>`;
      return `<div class="due pari"><div class="pila">${sfidaView(R)}${come}</div>${R.altre ? '' : `<div class="blocco"><h3>${S.quizT ? 'Tutte le categorie insieme' : 'Si gioca con queste'}</h3>${S.quizT ? '<p class="mu">In ogni casella ce n’è una diversa: la scoprite quando l’aprite.</p>' : `<ul class="scelte1 ferme">${R.cat.map(i => `<li>${CATEGORIE[i]}</li>`).join('')}</ul>`}<div class="row">${S.quizT ? '' : btn('sapK', ico('shuffle') + 'Altre a caso', 'sm')}${apriScelte('Scegliete voi')}</div></div></div>`}${
        R.altre
          ? `<div class="blocco"><h3>Quali categorie?</h3>${seg(
              'sapTutte',
              [
                [0, 'Da 3 a 6, scelte da voi'],
                [1, 'Tutte insieme'],
              ],
              S.quizT,
            )}${
              S.quizT
                ? '<p class="mu">In ogni casella ce n’è una diversa: la scoprite quando l’aprite.</p>'
                : `<div class="row many">${ok
                    .map(
                      ([i, x]) =>
                        `<button class="chip nudo" data-a="sapC" data-v="${i}" aria-pressed="${R.cat.includes(i)}">${x}</button>`,
                    )
                    .join('')}</div><div class="row">${btn('sapK', ico('shuffle') + 'Altre a caso', 'sm')}</div>`
            }</div></div>`
          : ''
      }${(S.quizT || n > 2) && R.sel.length > 1 ? btn('sapV', 'Avvia partita', 'pri') : ''}`;
    }
    if (R.s === 'tab')
      return `${sapPunti(R)}${mid(
        `Sceglie <b>${N(R.sq[R.t])}</b>${S.sapM !== 'uno' && capoTel(R.sq[R.t]) ? ', dal telefono o da qui' : ''}${R.tab[0].k == null ? '. La categoria è una sorpresa' : ''}`,
      )}${sapTabellone(R)}`;
    const d = R.d,
      q = d && TESTI.sapientoni[d.i],
      sopra =
        d &&
        mid(
          `${CATEGORIE[q.k]}, ${d.solo ? (R.mal !== 'niente' ? 'doppio rischio da' : 'vale doppio:') : 'da'} ${sapPt(d.val || 0)}`,
          'mu',
        );
    if (R.s === 'doppio') {
      const a = R.sq[R.t];
      return `${mid(CATEGORIE[q.k], 'mu')}${big('Doppio rischio!')}${mid(`Risponde solo <b>${N(a)}</b>. Quanto puntate? Da 1 a ${sapPt(sapPunta(R, a))}`)}${capoTel(a) ? mid(`${N(capo(a))} può scriverlo dal telefono`, 'mu') : ''}<form class="add" id="sapF"><input type="number" id="sapI" min="1" max="${sapPunta(R, a)}" step="1" inputmode="numeric" autocomplete="off" aria-label="Quanto puntate"><button class="btn pri">Punta</button></form>`;
    }
    if (R.s === 'dom') {
      const card1 = card(q.t, '', !R.pres || d.prn || q.t.length > 60 ? 'l' : ''),
        liberi = R.sq.filter(i => !d.no.includes(i));
      if (R.pres)
        return `${sopra}${card1}${
          d.prn
            ? `<div class="row"><span class="chip nudo t pieno grosso" style="--h:${col(d.prn)}">${N(d.prn)}</span></div>${R.end || R.rest != null ? time('breve') : mid('Tempo scaduto!')}${mid(`${N(R.pres)} ha la risposta e decide`, 'mu')}${row(btn('sapG', 'Giusta', 'ok', 1), btn('sapG', R.bz && Buzzer.coda(R)[0] ? `Sbagliata, tocca a ${N(Buzzer.coda(R)[0].id)}` : 'Sbagliata', '', 0))}${R.bz?.L.length > 1 ? Buzzer.fila(R, 5, true) : ''}`
            : `${mid(d.no.length ? `${NN(d.no)} ha sbagliato. Chi si prenota?` : 'Vale chi preme per primo')}<div class="row">${R.sq.map(i => `<button class="chip nudo t" style="--h:${col(i)}" data-a="sapPr" data-v="${i}" ${liberi.includes(i) ? '' : 'disabled'}>${N(i)}<b>${sapPt(R.pt[i])}</b></button>`).join('')}</div>${btn('sapN', 'Non la sa nessuno', 'sm')}`
        }`;
      const a = R.sq[R.t];
      return `${sopra}${card1}${mid(`Risponde <b>${N(a)}</b>`)}${time('breve')}${btn('sapM', 'Mostra la risposta', 'pri')}${sapPunti(R)}`;
    }
    if (R.s === 'risp') {
      const a = R.sq[R.t];
      return `${mid(q.t, 'mu')}${card(q.c)}${mid(`${d.scade ? 'Tempo! ' : ''}<b>${N(a)}</b> l’ha detta giusta?`)}${row(btn('sapS', 'Sì', 'ok', 1), btn('sapS', 'No', '', 0))}`;
    }
    if (R.s === 'ris')
      return `${mid(q.t, 'mu')}${card(q.c)}${mid(sapDetto(R))}${sapPunti(R)}${row(btn('sapA', 'Avanti', 'pri'), ripTasto())}`;
    if (R.s === 'finP') {
      const carta = R.sq.filter(i => !capoTel(i)),
        ok = R.sq.every(i => R.pu[i] != null);
      return `${big('Domanda finale')}${mid('Ogni squadra punta in segreto una parte dei suoi punti. Chi è a zero o sotto può puntare fino a 300.')}${mid(`${R.mal !== 'niente' ? '' : 'Qui chi sbaglia perde la puntata. '}${sapRimaste(R) ? 'Le caselle rimaste non bastano per un giro intero.' : ''}`, 'mu')}${carta.length ? `<div class="nums">${carta.map(i => `<label for="pu${i}">${N(i)}, fino a ${sapPt(sapFinaleMax(R, i))}<input type="number" id="pu${i}" data-punta="${i}" min="0" max="${sapFinaleMax(R, i)}" value="${R.pu[i] ?? ''}" inputmode="numeric"></label>`).join('')}</div>` : ''}${sapPunti(R, i => R.pu[i] != null)}${row(btn('sapD', ok ? 'Mostra la domanda' : 'Mostra la domanda lo stesso', ok ? 'pri' : ''), altro(btn('sapX', 'Finiamo qui', 'sm')))}`;
    }
    if (R.s === 'spa') {
      const { L, i, prn, vista } = R.spa,
        x = TESTI.sapientoni[i];
      return `${mid('Spareggio: vale il primo che si prenota', 'mu')}${card(x.t, vista ? mid(x.c) : '', 'l')}${
        vista
          ? `${mid(`<b>${N(prn)}</b> l’ha detta giusta?`)}${row(btn('sapSg', 'Sì, vince', 'ok', 1), btn('sapSg', 'No, un’altra domanda', '', 0))}`
          : prn
            ? `${mid(`Risponde <b>${N(prn)}</b>`)}${R.bz?.L.length > 1 ? Buzzer.fila(R, 5, true) : ''}${btn('sapSv', 'Mostra la risposta', 'pri')}`
            : `<div class="row">${L.map(a => `<button class="chip nudo t" style="--h:${col(a)}" data-a="sapSp" data-v="${a}">${N(a)}</button>`).join('')}</div>${row(btn('sapSn', 'Nessuno la sa, un’altra', 'sm'), btn('sapX', 'Vincete insieme', 'sm'))}`
      }`;
    }
    const x = FINALI[R.fin];
    if (R.s === 'finD')
      return `${mid('Domanda finale', 'mu')}${card(x.t, '', 'l')}${time()}${mid('Il capitano scrive la risposta sul telefono. Chi non ce l’ha la scrive su un foglietto.', 'mu')}<div class="row">${R.sq
        .filter(capoTel)
        .map(i => latoTag(i, R.ris[i] ? ico('check') : ''))
        .join('')}</div>${row(btn('sapFR', 'Avete finito tutti?', 'sm'))}`;
    if (R.s === 'finR')
      return `${mid(x.t, 'mu')}${card(x.c)}<div class="lista daleggere">${R.sq.map(i => `<div><span class="g">${N(i)}<small>${R.ris[i] ? `«${esc(R.ris[i])}»` : capoTel(i) ? 'Nessuna risposta' : 'Leggete il foglietto'}, ha puntato ${sapPt(R.pu[i] || 0)}</small></span>${btn('sapO', R.ok.includes(i) ? 'Giusta' : 'Sbagliata', (R.ok.includes(i) ? 'ok' : '') + ' sm', i)}</div>`).join('')}</div>${mid('Toccate per segnare chi l’ha presa', 'mu')}${btn('sapT', 'Conta i punti', 'pri')}`;
    const L = [...R.sq].sort((a, b) => R.pt[b] - R.pt[a]);
    return `${vincitori(R.top)}<div class="gradu" style="--r:${Math.ceil(L.length / 2)}">${L.map((i, n) => `<div class="${R.top.includes(i) ? 'primo' : ''}" style="--k:${n}"><b class="posto">${n + 1}</b>${av(i)}<span class="g">${N(i)}</span><b>${sapPt(R.pt[i])}</b></div>`).join('')}</div>${again('Altra partita')}`;
  },
  tel: (R, id) => {
    if (R.s === 'set') return null;
    const a = latoDi(R, id),
      mio = a && capo(a) === id,
      sceglie = R.sq[R.t],
      d = R.d,
      q = d && TESTI.sapientoni[d.i];
    if (id === R.pres && R.s === 'dom')
      return {
        v: 'parola',
        k: `sg${R.id}.${d.n}.${d.prn || ''}.${d.no.length}`,
        t: d.prn ? `${name(d.prn)} risponde` : `Presenti tu. ${q.t}`,
        w: q.c,
        s: d.prn ? 'È la risposta giusta?' : 'Questa è la risposta: non dirla.',
        b: d.prn
          ? [
              ['sapG', 1, 'Giusta', 'ok'],
              ['sapG', 0, 'Sbagliata', 'pri'],
            ]
          : [['sapN', '', 'Non la sa nessuno', '']],
      };
    if (R.s === 'tab') {
      const tocca = mio && a === sceglie && S.sapM !== 'uno';
      return {
        v: 'tabellone',
        k: `st${R.id}.${R.mosse}`,
        t: tocca ? (T(a) ? 'Scegli tu per la squadra' : 'Tocca a te, scegli') : `Sceglie ${name(sceglie)}`,
        val: R.val,
        s:
          [
            a && `${T(a) ? 'La tua squadra' : 'In partita'}: ${sapPt(R.pt[a])} punti`,
            R.tab[0].k == null && 'la categoria è una sorpresa',
          ]
            .filter(Boolean)
            .join(', ') || undefined,
        c: R.tab.map(c => [CATEGORIE[c.k] || '', c.f]),
        no: tocca ? undefined : 1,
      };
    }
    if (R.s === 'doppio' && mio && a === sceglie)
      return {
        v: 'numero',
        k: `sd${R.id}.${d.n}`,
        t: 'Doppio rischio! Quanto puntate?',
        s: `Da 1 a ${sapPt(sapPunta(R, a))}`,
        my: null,
      };
    if (R.s === 'dom' && a && R.pres && R.bz) return Buzzer.tel(R, id, { w: q.t });
    if (R.s === 'dom' && a && R.pres && d.prn)
      return {
        v: 'attesa',
        t: d.prn === a ? 'Rispondete a voce!' : `Risponde ${name(d.prn)}`,
        s: d.prn === a ? `Avete ${aParole(tempoDi('sapientoni') * 2)}.` : 'Il doppio rischio è solo suo.',
      };
    // a turni: la domanda la vedono tutti anche sul telefono, i pulsanti li ha solo chi risponde
    if (['dom', 'risp', 'ris'].includes(R.s) && !R.pres) {
      const tocca = mio && a === sceglie && S.sapM === 'turni',
        noi = T(a) && a === sceglie,
        x = {
          v: 'domanda',
          k: `st${R.id}.${d.n}.${R.s}`,
          cat: `${CATEGORIE[q.k]}, ${sapPt(d.val)}`,
          t: q.t,
          lib: tocca ? undefined : 1,
        };
      if (R.s === 'dom')
        return tocca
          ? { ...x, s: `Rispondi a voce: hai ${aParole(tempoDi('sapientoni'))}.`, b: [['sapM', '', 'Mostra la risposta', 'pri']] }
          : {
              ...x,
              s:
                a === sceglie
                  ? noi
                    ? 'Tocca alla tua squadra: rispondete a voce.'
                    : 'Rispondi a voce.'
                  : `Risponde ${name(sceglie)}.`,
            };
      x.w = q.c;
      if (R.s === 'risp')
        return S.sapM === 'turni' && mio && a === sapGiudice(R)
          ? {
              ...x,
              lib: undefined,
              s: `${d.scade ? 'Tempo! ' : ''}${a === sceglie ? 'L’avevi detta giusta?' : `${name(sceglie)} l’ha detta giusta?`}`,
              b: [
                ['sapS', 1, 'Sì', 'ok'],
                ['sapS', 0, 'No', 'pri'],
              ],
            }
          : { ...x, lib: 1, s: a === sceglie ? `Decide ${name(sapGiudice(R))}.` : `L’aveva detta giusta ${name(sceglie)}?` };
      x.s = d.vince
        ? `${name(d.vince)} guadagna ${sapPt(d.val)}.`
        : R.mal !== 'niente'
          ? `${name(sceglie)} perde ${sapPt(d.val)}.`
          : `${name(sceglie)} non perde niente.`;
      return tocca ? { ...x, b: [['sapA', '', 'Avanti', 'pri']], lib: 1 } : x;
    }
    if (R.s === 'spa') {
      const { L, i, prn } = R.spa,
        x = TESTI.sapientoni[i];
      if (prn || !L.includes(a))
        return {
          v: 'attesa',
          t: prn ? (prn === a ? 'Rispondi a voce!' : `Risponde ${name(prn)}`) : 'Spareggio',
          s: prn ? 'Guarda la TV.' : `${names(L)} sono pari: vale il primo che si prenota.`,
        };
      return Buzzer.tel(R, id, { t: 'Spareggio', w: x.t });
    }
    if (R.s === 'finP' && mio)
      return {
        v: 'numero',
        k: 'sf' + R.id,
        t: 'Domanda finale: quanto puntate?',
        s: `Da 0 a ${sapPt(sapFinaleMax(R, a))}. Lo sapete solo voi.`,
        my: R.pu[a] ?? null,
      };
    if (R.s === 'finD' && mio)
      return {
        v: 'testo',
        k: 'sr' + R.id,
        max: 60,
        t: FINALI[R.fin].t,
        s: 'Scrivi la risposta della squadra.',
        my: R.ris[a] || null,
      };
    // chi non scrive aiuta il suo capitano
    const lui = a && T(a) && name(capo(a));
    if (R.s === 'doppio')
      return attendi(
        'Doppio rischio!',
        a === sceglie && lui ? `${lui} sceglie quanto puntare: decidete insieme.` : `Risponde solo ${name(sceglie)}.`,
      );
    if (lui && R.s === 'finP') return attendi('Domanda finale', `${lui} punta per la squadra: decidete insieme, sottovoce.`);
    if (lui && R.s === 'finD') return attendi(FINALI[R.fin].t, `${lui} scrive la risposta: suggerite sottovoce.`);
    return null;
  },
  mio: (R, id) => (R.s === 'fine' ? finita(R.top, latoDi(R, id)) : null),
  voto: (R, id, k, v) => {
    const a = latoDi(R, id);
    if (!a || capo(a) !== id) return;
    if (R.s === 'tab' && k === `st${R.id}.${R.mosse}` && a === R.sq[R.t]) ACT.sapQ(String(v));
    else if (R.s === 'doppio' && k === `sd${R.id}.${R.d.n}` && a === R.sq[R.t]) sapDoppio(R, v);
    else if (R.s === 'finP' && k === 'sf' + R.id && Number.isFinite(+v)) R.pu[a] = puntata(R, a, v);
    else if (R.s === 'finD' && k === 'sr' + R.id) R.ris[a] = String(v).trim().slice(0, 60);
  },
  // il presentatore resta senza telefono: ne prende il posto un altro, se no si gioca senza
  senza: R => {
    if (!R.pres || tel(R.pres)) return;
    R.pres = sapPresenta({ sel: R.sq || R.sel });
    if (!R.pres && R.d) Object.assign(R.d, { prn: null, no: [] });
    if (!R.pres && R.s === 'dom') R.bz = null;
    basta(R);
  },
  uscito: (R, via) => {
    if (R.pres && via(R.pres)) R.pres = sapPresenta({ sel: R.sq || R.sel });
    sfidaUscito(R, via);
  },
  end: R => {
    buzz();
    if (R.s === 'finD') R.s = 'finR';
    // il tempo di chi è di turno: si guarda la risposta, ma se l'aveva detta vale
    if (R.s === 'dom' && !R.pres) {
      R.s = 'risp';
      R.d.scade = 1;
    }
  },
};
const sapDoppio = (R, v) => {
  const a = R.sq[R.t];
  if (!(+v >= 1)) return say('Scrivete un numero');
  R.d.val = Math.round(Math.min(sapPunta(R, a), +v));
  sapParte(R);
};
// quante domande toccano a testa, prima di partire
const sapGiri = R => {
  const caselle = (S.quizT ? 5 : R.cat.length) * (R.corto ? 3 : 5),
    n = Math.max(1, Math.floor(caselle / R.sel.length));
  if (caselle < R.sel.length) return `${caselle} domande: chi resta fuori gioca la finale.`;
  return `${n === 1 ? 'Una domanda' : `${n} domande`} a testa, poi la finale.`;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sapC: v => {
    const R = S.R;
    if (!R.cat.includes(+v) && R.cat.length > 5) return say('Al massimo 6 categorie');
    toggle(R.cat, +v);
  },
  sapTutte: v => {
    S.quizT = +v;
  },
  sapK: () => (S.R.cat = sapCaso()),
  sapL: v => {
    S.R.corto = +v;
  },
  sapP: () => {
    const R = S.R,
      L = [...conTel(here()).map(p => p.id), null];
    R.pres = L[(L.indexOf(R.pres) + 1) % L.length];
  },
  sapV: () => {
    const R = S.R;
    if (sfidaPochi(R)) return;
    if (R.modo === 'pers' && R.sel.includes(R.pres)) R.pres = sapPresenta(R);
    R.val = R.corto ? [100, 300, 500] : VALORI;
    R.tab = (S.quizT ? Array(5).fill(null) : R.cat).map(k => ({ k, f: [] }));
    R.dop = `${rnd(R.tab.length)}.${1 + rnd(R.val.length - 1)}`;
    Object.assign(R, { sq: mix(R.sel), pt: {}, t: 0, mosse: 0, s: 'tab', mal: S.sapE });
    R.sq.forEach(i => (R.pt[i] = 0));
  },
  sapQ: v => {
    const R = S.R,
      [j, i] = v.split('.').map(Number),
      c = R.tab[j];
    if (!c || !(i in R.val) || c.f.includes(i)) return;
    const x = sapPesca(R, c.k ?? sapMista(R), i);
    if (x == null) return say('Qui non ci sono altre domande: scegliete un’altra casella');
    c.f.push(i);
    R.d = { i: x, c: [j, i], val: R.val[i], no: [], prn: null, n: ++R.mosse, t: R.t };
    if (v !== R.dop) {
      sapParte(R);
      return beep(520);
    }
    R.d.solo = 1;
    R.d.val = R.mal !== 'niente' ? 0 : R.d.val * 2;
    if (R.mal !== 'niente') R.s = 'doppio';
    else sapParte(R);
    jingle();
  },
  // dalla TV, per chi non ha il telefono: vale come gli altri tocchi
  sapPr: v => {
    const R = S.R;
    if (R.s === 'dom' && R.pres) Buzzer.tocca(R, v);
  },
  sapG: v => S.R.d?.prn && sapEsito(S.R, S.R.d.prn, !!+v),
  sapN: () => {
    const R = S.R;
    if (R.s === 'dom') R.s = 'ris';
    basta(R);
  },
  sapM: () => {
    basta(S.R);
    S.R.s = 'risp';
  },
  sapS: v => {
    const R = S.R;
    if (R.s === 'risp') sapEsito(R, R.sq[R.t], !!+v);
  },
  // chi si prenota e la prende sceglie la prossima; se no si va a turno, uno dopo l’altro
  sapA: () => {
    const R = S.R;
    if (R.s !== 'ris') return;
    ripBasta();
    if (!R.pres) R.t = (R.d.t + 1) % R.sq.length;
    sapChiude(R);
  },
  sapMo: v => {
    S.sapM = v;
    delete S.tempi.sapientoni; // i tempi tra cui scegliere cambiano
  },
  sapEr: v => {
    S.sapE = v;
  },
  sapD: () => {
    S.R.s = 'finD';
    clock(45);
  },
  sapFR: () => {
    basta(S.R);
    S.R.s = 'finR';
  },
  sapO: v => toggle(S.R.ok, v),
  sapT: () => {
    const R = S.R;
    R.sq.forEach(i => (R.pt[i] += (R.ok.includes(i) ? 1 : -1) * (R.pu[i] || 0)));
    sapSpareggio(R);
  },
  sapX: () => {
    ripBasta();
    sapFine(S.R);
  },
  sapSp: v => {
    if (S.R.s === 'spa') Buzzer.tocca(S.R, v);
  },
  sapSv: () => {
    if (S.R.s === 'spa' && S.R.spa.prn) S.R.spa.vista = 1;
  },
  sapSn: () => S.R.s === 'spa' && sapSpareggio(S.R),
  sapSg: v => {
    const R = S.R;
    if (R.s !== 'spa') return;
    ripensabile(R);
    if (!+v) return sapSpareggio(R);
    R.spa.w = R.spa.prn;
    sapFine(R);
  },
});
