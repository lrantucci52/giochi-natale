// Gioco: Jeopardy, quiz a tabellone. Le domande: js/testi/sapientoni.js. Chi gioca: js/tv/sfidanti.js.
// S.sapM come si gioca. 'turni': chi è di turno sceglie la casella, risponde a voce e segna, dal suo telefono; chi viene dopo può rubare.
// 'preno': un presentatore vede la risposta e giudica, gli altri si prenotano. 'uno': come a turni, ma tutto dalla TV o da chi comanda.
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
const sapChiude = R => {
  R.d = null;
  R.s = R.tab.some(c => c.f.length < R.val.length) ? 'tab' : 'finP';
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
  S.used.sapientoni.push(x);
  return x;
};
// tutte insieme: ogni casella prende una categoria diversa, finché ce ne sono
const sapMista = R => {
  const ok = categorieOk(CATEGORIE, TESTI.sapientoni).map(x => x[0]);
  R.mazzo = (R.mazzo || []).filter(k => ok.includes(k));
  if (!R.mazzo.length) R.mazzo = mix(ok);
  return R.mazzo.pop();
};
const sapEsito = (R, i, giusto) => {
  const d = R.d;
  R.pt[i] += giusto ? d.val : -d.val;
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
  if (d.solo || R.sq.every(x => d.no.includes(x))) R.s = 'ris';
};
const sapFine = R => {
  const v = R.sq.map(i => R.pt[i]),
    lv = [...new Set(v)].sort((a, b) => b - a);
  R.top = R.sq.filter(i => R.pt[i] === lv[0]);
  const due = lv.length > 1 && R.top.length === 1 ? R.sq.filter(i => R.pt[i] === lv[1]) : [];
  award([...R.top.map(i => [i, 3]), ...due.map(i => [i, 1])]);
  R.s = 'fine';
  vittoria();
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
  cerca: 'sapientoni quiz domande categorie squadre',
  ic: 'lightbulb',
  c: '#4a4fe0',
  tv: 'Scegliete una casella. Chi sbaglia perde i punti.',
  tempi: { s: 'Per rispondere, a chi si prenota', L: [10, 20, 30], base: 10 },
  how: [
    'Scegliete le categorie, oppure tutte insieme: sul tabellone ci sono domande che valgono da 100 a 500.',
    'A turno si sceglie una casella dal proprio telefono, si risponde a voce, si guarda la risposta e si segna se era giusta. Poi tocca al prossimo.',
    'Anche chi viene dopo dice la sua: se il primo sbaglia, può rubare. Giusto: si prendono i punti. Sbagliato: si perdono.',
    'Se preferite, vale il primo che si prenota: ha {tempo} per rispondere, e un presentatore vede la risposta e decide. Lo scegliete prima di partire.',
    'Una casella nasconde il Doppio rischio: risponde solo chi l’ha scelta, e decide quanto puntare.',
    'Alla fine c’è una domanda per tutti, con una puntata segreta. 3 punti in classifica alla prima squadra, 1 alla seconda.',
  ],
  init: R => {
    sfidaInit(R, 8);
    Object.assign(R, { cat: sapCaso(), corto: 0, pres: sapPresenta(R) });
  },
  prep: 1,
  telefoni: 1,
  opz: () =>
    anyTel()
      ? [
          [
            'Come si risponde',
            {
              turni: 'Chi è di turno sceglie, risponde e segna dal suo telefono',
              preno: 'Vale il primo che si prenota, un presentatore decide',
              uno: 'Sceglie e segna tutto chi comanda, o il computer',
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
        ]
      : [],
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
        )}${S.sapM === 'preno' && conTel(here()).length ? `<div class="row"><span>Presentatore</span>${R.pres ? tag(R.pres) : '<b>Nessuno</b>'}${btn('sapP', 'Cambia', 'sm')}</div>` : ''}</div>`;
      return `<div class="due pari"><div class="pila">${sfidaView(R)}${come}</div>${R.altre ? '' : `<div class="blocco"><h3>${S.quizT ? 'Tutte le categorie insieme' : 'Si gioca con queste'}</h3>${S.quizT ? '<p class="mu">In ogni casella ce n’è una diversa: la scoprite quando l’aprite.</p>' : `<ul class="scelte1 ferme">${R.cat.map(i => `<li>${CATEGORIE[i]}</li>`).join('')}</ul>`}<div class="row">${S.quizT ? '' : btn('sapK', ico('shuffle') + 'Altre a caso', 'sm')}${apriScelte('Scegli voi')}</div></div></div>`}${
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
      return `${sapPunti(R)}${mid(`Sceglie <b>${N(R.sq[R.t])}</b>${R.tab[0].k == null ? '. La categoria è una sorpresa' : ''}`)}${sapTabellone(R)}`;
    const d = R.d,
      q = d && TESTI.sapientoni[d.i],
      sopra = d && mid(`${CATEGORIE[q.k]}, ${d.solo ? 'doppio rischio da' : 'da'} ${sapPt(d.val || 0)}`, 'mu');
    if (R.s === 'doppio') {
      const a = R.sq[R.t];
      return `${mid(CATEGORIE[q.k], 'mu')}${big('Doppio rischio!')}${mid(`Risponde solo <b>${N(a)}</b>. Quanto puntate? Da 1 a ${sapPt(sapPunta(R, a))}`)}${capoTel(a) ? mid(`${N(capo(a))} può scriverlo dal telefono`, 'mu') : ''}<form class="add" id="sapF"><input type="number" id="sapI" min="1" max="${sapPunta(R, a)}" step="1" inputmode="numeric" autocomplete="off" aria-label="Quanto puntate"><button class="btn pri">Punta</button></form>`;
    }
    if (R.s === 'dom') {
      const card1 = card(q.t, '', d.prn || q.t.length > 60 ? 'l' : ''),
        liberi = R.sq.filter(i => !d.no.includes(i));
      if (R.pres)
        return `${sopra}${card1}${
          d.prn
            ? `<div class="row"><span class="chip nudo t pieno grosso" style="--h:${col(d.prn)}">${N(d.prn)}</span></div>${R.end || R.rest != null ? time('breve') : mid('Tempo scaduto!')}${mid(`${N(R.pres)} ha la risposta e decide`, 'mu')}${row(btn('sapG', 'Giusta', 'ok', 1), btn('sapG', 'Sbagliata', '', 0))}`
            : `${mid(d.no.length ? `${NN(d.no)} ha sbagliato. Chi si prenota?` : 'Prenotatevi dal telefono: vale il primo tocco')}<div class="row">${R.sq.map(i => `<button class="chip nudo t" style="--h:${col(i)}" data-a="sapPr" data-v="${i}" ${liberi.includes(i) ? '' : 'disabled'}>${N(i)}<b>${sapPt(R.pt[i])}</b></button>`).join('')}</div>${btn('sapN', 'Non la sa nessuno', 'sm')}`
        }`;
      const a = R.sq[R.t];
      return `${sopra}${card1}${mid(d.solo ? `Risponde <b>${N(a)}</b>` : `Risponde <b>${N(a)}</b>. Poi dice la sua anche <b>${N(dopo(R, a))}</b>, per rubare`)}${btn('sapM', 'Mostra la risposta', 'pri')}${sapPunti(R)}`;
    }
    if (R.s === 'risp') {
      const a = R.sq[R.t],
        b = d.ruba ? dopo(R, a) : a;
      return `${mid(q.t, 'mu')}${card(q.c)}${mid(d.ruba ? `E <b>${N(b)}</b> l’aveva detta giusta?` : `<b>${N(a)}</b> l’ha detta giusta?`)}${row(btn('sapS', 'Sì', 'ok', 1), btn('sapS', 'No', '', 0))}`;
    }
    if (R.s === 'ris')
      return `${mid(q.t, 'mu')}${card(q.c)}${mid(d.vince ? `<b>${N(d.vince)}</b> guadagna ${sapPt(d.val)}` : 'Nessuno l’ha presa')}${sapPunti(R)}${btn('sapA', 'Avanti', 'pri')}`;
    if (R.s === 'finP') {
      const carta = R.sq.filter(i => !capoTel(i)),
        ok = R.sq.every(i => R.pu[i] != null);
      return `${big('Domanda finale')}${mid('Ogni squadra punta in segreto una parte dei suoi punti. Chi è a zero o sotto può puntare fino a 300.')}${carta.length ? `<div class="nums">${carta.map(i => `<label for="pu${i}">${N(i)}, fino a ${sapPt(sapFinaleMax(R, i))}<input type="number" id="pu${i}" data-punta="${i}" min="0" max="${sapFinaleMax(R, i)}" value="${R.pu[i] ?? ''}" inputmode="numeric"></label>`).join('')}</div>` : ''}${sapPunti(R, i => R.pu[i] != null)}${row(btn('sapD', ok ? 'Mostra la domanda' : 'Mostra la domanda lo stesso', ok ? 'pri' : ''), altro(btn('sapX', 'Finiamo qui', 'sm')))}`;
    }
    const x = FINALI[R.fin];
    if (R.s === 'finD')
      return `${mid('Domanda finale', 'mu')}${card(x.t, '', 'l')}${time()}${mid('Il capitano scrive la risposta sul telefono. Chi non ce l’ha la scrive su un foglietto.', 'mu')}<div class="row">${R.sq
        .filter(capoTel)
        .map(i => latoTag(i, R.ris[i] ? ico('check') : ''))
        .join('')}</div>${row(btn('sapFR', 'Avete finito tutti?', 'sm'))}`;
    if (R.s === 'finR')
      return `${mid(x.t, 'mu')}${card(x.c)}<div class="lista" style="max-width:56rem">${R.sq.map(i => `<div><span class="g">${N(i)}<small>${R.ris[i] ? `«${esc(R.ris[i])}»` : capoTel(i) ? 'Nessuna risposta' : 'Leggete il foglietto'}, ha puntato ${sapPt(R.pu[i] || 0)}</small></span>${btn('sapO', R.ok.includes(i) ? 'Giusta' : 'Sbagliata', (R.ok.includes(i) ? 'ok' : '') + ' sm', i)}</div>`).join('')}</div>${mid('Toccate per segnare chi l’ha presa', 'mu')}${btn('sapT', 'Conta i punti', 'pri')}`;
    const L = [...R.sq].sort((a, b) => R.pt[b] - R.pt[a]);
    return `${mid(R.top.length > 1 ? 'Pareggio tra' : 'Vince', 'mu')}${big(NN(R.top))}<div class="lista" style="max-width:44rem">${L.map((i, n) => `<div><b>${n + 1}</b><span class="g">${N(i)}</span><b>${sapPt(R.pt[i])}</b></div>`).join('')}</div>${again('Altra partita')}`;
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
    if (R.s === 'tab' && mio && a === sceglie && S.sapM !== 'uno')
      return {
        v: 'tabellone',
        k: `st${R.id}.${R.mosse}`,
        t: 'Scegliete una casella',
        val: R.val,
        s: R.tab[0].k == null ? 'La categoria è una sorpresa.' : undefined,
        c: R.tab.map(c => [CATEGORIE[c.k] || '', c.f]),
      };
    if (R.s === 'doppio' && mio && a === sceglie)
      return {
        v: 'numero',
        k: `sd${R.id}.${d.n}`,
        t: 'Doppio rischio! Quanto puntate?',
        s: `Da 1 a ${sapPt(sapPunta(R, a))}`,
        my: null,
      };
    if (R.s === 'dom' && a && R.pres && !d.no.includes(a))
      return d.prn
        ? {
            v: 'attesa',
            t: d.prn === a ? 'Rispondete a voce!' : `Risponde ${name(d.prn)}`,
            s: d.prn === a ? `Avete ${aParole(tempoDi('sapientoni'))}.` : 'Se sbaglia, potete prenotarvi.',
          }
        : {
            v: 'parola',
            k: `sp${R.id}.${d.n}.${d.no.length}`,
            t: q.t,
            w: '',
            b: [['sapPr', a, 'Prenota', 'pri grande']],
            lib: 1,
          };
    // a turni: la domanda la vedono tutti anche sul telefono, i pulsanti li ha solo chi risponde
    if ((R.s === 'dom' || R.s === 'risp' || R.s === 'ris') && !R.pres) {
      const di = d.ruba ? dopo(R, sceglie) : sceglie,
        k = `st${R.id}.${d.n}.${R.s}${d.ruba || ''}`;
      if (R.s === 'dom')
        return mio && a === sceglie && S.sapM === 'turni'
          ? {
              v: 'parola',
              k,
              t: q.t,
              w: 'Rispondi a voce',
              s: 'Poi guarda la risposta.',
              b: [['sapM', '', 'Mostra la risposta', 'pri']],
            }
          : { v: 'attesa', t: q.t, s: a === sceglie ? 'Rispondete a voce.' : `Risponde ${name(sceglie)}.` };
      if (R.s === 'risp' && mio && a === di && S.sapM === 'turni')
        return {
          v: 'parola',
          k,
          t: d.ruba ? 'Puoi rubare i punti. La risposta era' : 'La risposta era',
          w: q.c,
          s: 'L’avevi detta giusta?',
          b: [
            ['sapS', 1, 'Sì', 'ok'],
            ['sapS', 0, 'No', 'pri'],
          ],
        };
      if (R.s === 'ris' && mio && a === di && S.sapM === 'turni')
        return {
          v: 'parola',
          k,
          t: 'La risposta era',
          w: q.c,
          s: d.vince ? `${name(d.vince)} guadagna ${sapPt(d.val)}.` : 'Nessuno l’ha presa.',
          b: [['sapA', '', 'Avanti', 'pri']],
          lib: 1,
        };
      return { v: 'attesa', t: q.c, s: R.s === 'ris' ? 'Guarda la TV.' : `L’aveva detta giusta ${name(di)}?` };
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
    return { v: 'attesa', t: 'Jeopardy', s: R.s === 'tab' ? `Sceglie ${name(sceglie)}. Guarda la TV.` : 'Guarda la TV.' };
  },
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
    basta(R);
  },
  uscito: (R, via) => {
    if (R.pres && via(R.pres)) R.pres = sapPresenta({ sel: R.sq || R.sel });
    sfidaUscito(R, via);
  },
  end: R => {
    buzz();
    if (R.s === 'finD') R.s = 'finR';
  },
};
const sapDoppio = (R, v) => {
  const a = R.sq[R.t];
  if (!(+v >= 1)) return say('Scrivete un numero');
  R.d.val = Math.round(Math.min(sapPunta(R, a), +v));
  R.s = 'dom';
  if (R.pres) {
    R.d.prn = a;
    clock(tempoDi('sapientoni') * 2);
  }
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
    if (R.modo === 'pers' && R.sel.includes(R.pres)) R.pres = sapPresenta(R);
    R.val = R.corto ? [100, 300, 500] : VALORI;
    R.tab = (S.quizT ? Array(5).fill(null) : R.cat).map(k => ({ k, f: [] }));
    R.dop = `${rnd(R.tab.length)}.${1 + rnd(R.val.length - 1)}`;
    Object.assign(R, { sq: mix(R.sel), pt: {}, t: 0, mosse: 0, s: 'tab' });
    R.sq.forEach(i => (R.pt[i] = 0));
  },
  sapQ: v => {
    const R = S.R,
      [j, i] = v.split('.').map(Number),
      c = R.tab[j];
    if (!c || !(i in R.val) || c.f.includes(i)) return;
    c.f.push(i);
    R.d = { i: sapPesca(R, c.k ?? sapMista(R), i), val: R.val[i], no: [], prn: null, n: ++R.mosse, t: R.t };
    if (v === R.dop) {
      R.d.solo = 1;
      R.d.val = 0;
      R.s = 'doppio';
      jingle();
    } else {
      R.s = 'dom';
      beep(520);
    }
  },
  sapPr: v => {
    const R = S.R;
    if (R.s !== 'dom' || R.d.prn || R.d.no.includes(v) || !R.sq.includes(v)) return;
    R.d.prn = v;
    clock(tempoDi('sapientoni'));
    beep(880, 0.25);
  },
  sapG: v => S.R.d?.prn && sapEsito(S.R, S.R.d.prn, !!+v),
  sapN: () => {
    const R = S.R;
    if (R.s === 'dom') R.s = 'ris';
    basta(R);
  },
  sapM: () => (S.R.s = 'risp'),
  sapS: v => {
    const R = S.R,
      a = R.sq[R.t],
      d = R.d;
    if (d.ruba) {
      if (+v) return sapEsito(R, dopo(R, a), true); // chi prova a rubare e sbaglia non perde niente
      R.s = 'ris';
      return;
    }
    if (+v) return sapEsito(R, a, true);
    sapEsito(R, a, false);
    if (!d.solo) {
      d.ruba = 1;
      R.s = 'risp';
    }
  },
  // chi si prenota e la prende sceglie la prossima; se no si va a turno, uno dopo l’altro
  sapA: () => {
    const R = S.R;
    if (R.s !== 'ris') return;
    if (!R.pres) R.t = (R.d.t + 1) % R.sq.length;
    sapChiude(R);
  },
  sapMo: v => {
    S.sapM = v;
  },
  sapD: () => {
    S.R.s = 'finD';
    clock(tempoDi('sapientoni') * 4);
  },
  sapFR: () => {
    basta(S.R);
    S.R.s = 'finR';
  },
  sapO: v => toggle(S.R.ok, v),
  sapT: () => {
    const R = S.R;
    R.sq.forEach(i => (R.pt[i] += (R.ok.includes(i) ? 1 : -1) * (R.pu[i] || 0)));
    sapFine(R);
  },
  sapX: () => sapFine(S.R),
});
