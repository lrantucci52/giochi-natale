// Gioco: Quanto mi conosci?. Come è fatto un gioco: vedi js/tv/partita.js. Le domande: js/testi/conosci.js.
// Due modi, scelti prima: S.con 'scegli' (quattro risposte pronte) o 'scrivi' (ognuno scrive la sua, chi è estratto premia le più vicine).
// Se le domande le inventate voi si scrive sempre. R.f è il modo di questo turno: 4 oppure 's'.
// La domanda la decide solo chi è estratto, dal suo telefono: la usa, la cambia (R.cambi, S.conC) o ne scrive una sua. Il computer può sempre.
const CON_MAX = 3; // quante risposte può premiare chi è estratto
const conScrive = () => S.con === 'scrivi' || !!S.vostre.conosci;
const conDomanda = R => (R.i == null ? R.dom || '' : tx(R).t.replaceAll('{nome}', name(R.ps[0])));
const conNuova = R => {
  const a = R.ps[0],
    L = conTel(others(a)).filter(p => !Tel.perso(p));
  Object.assign(R, { s: 0, f: conScrive() ? 's' : 4, vt: null, giu: null, gr: null, dom: '', sel: [], q: R.giro });
  R.i = S.vostre.conosci ? null : deal('conosci');
  R.autore = S.vostre.conosci && L.length ? fair('conosciA', L) : null;
};
// le risposte uguali diventano una sola, con più autori
const conRaggruppa = (R, v) => {
  const g = {};
  for (const [i, t] of Object.entries(v)) if (P(i)) (g[Parole.chiave(t) || t] ||= { t, ids: [] }).ids.push(i);
  R.gr = mix(Object.values(g));
};
const conRisposte = (R, nomi) =>
  `<div class="risp ${R.gr.length > 12 ? 'fitta' : ''}">${R.gr
    .map((x, k) =>
      nomi
        ? `<p class="${R.sel.includes(k) ? 'giusta' : ''}">${esc(x.t)}<small>${NN(x.ids)}</small></p>`
        : `<button data-a="conosciT" data-v="${k}" aria-pressed="${R.sel.includes(k)}">${esc(x.t)}</button>`,
    )
    .join('')}</div>`;
G.conosci = {
  n: 'Quanto mi conosci?',
  pc: 1,
  min: 2,
  sub: 'Che cosa risponde?',
  ic: 'heart-handshake',
  c: '#f0468a',
  tv: 'Una domanda su uno di voi: chi lo conosce meglio?',
  vostre: 'Le domande',
  how: [
    'Viene estratta una persona e arriva una domanda su di lei.',
    'Si sceglie tra 4 risposte: lei risponde in segreto, gli altri provano a dire la stessa cosa. 1 punto a chi indovina, 1 a lei se la indovina almeno metà del gruppo.',
    'Oppure si scrive: ognuno manda una frase dal telefono. Appaiono sulla TV senza nomi e lei premia da 1 a 3 frasi, quelle che ci vanno più vicino. 1 punto a chi le ha scritte.',
    'Le domande possono essere pronte o inventate da voi: in quel caso si risponde sempre scrivendo.',
    'Se la domanda non le piace, la persona estratta la cambia dal suo telefono o ne scrive una sua. Quante può cambiarne lo decidete prima.',
    'Dopo 3 domande tocca a un’altra persona.',
  ],
  telefoni: 1,
  filtro: x => !x.o === conScrive(),
  opz: () => [
    ...(S.vostre.conosci
      ? []
      : [
          [
            'Come si risponde',
            S.con === 'scrivi'
              ? 'Ognuno scrive una frase, vincono le più vicine'
              : 'Quattro risposte pronte, si indovina quella giusta',
            seg(
              'conM',
              [
                ['scegli', 'Si sceglie'],
                ['scrivi', 'Si scrive'],
              ],
              S.con,
            ),
          ],
        ]),
    ...(S.vostre.conosci
      ? []
      : [
          [
            'Cambi di domanda',
            S.conC
              ? `Chi è estratto ne può cambiare ${S.conC === 1 ? 'una' : S.conC} su tre. Dal computer si cambia sempre`
              : 'Chi è estratto si tiene quelle che escono. Dal computer si cambia sempre',
            seg(
              'conC',
              [
                [0, 'Nessuno'],
                [1, 1],
                [2, 2],
                [3, 3],
              ],
              S.conC,
            ),
          ],
        ]),
    quantiOpz('conosci', 'Persone da indovinare', 'Tre domande su ognuna'),
  ],
  suo: R => (R.s === 0 ? [[R.ps[0], 'voti hint']] : []),
  svela: R => volto(R.ps[0]) + suspense('Ha risposto'),
  init: R => {
    R.ps = draw('conosci', 1);
    R.giro = 1;
    R.cambi = S.conC;
    conNuova(R);
  },
  view: R => {
    const a = R.ps[0],
      x = R.i == null ? null : tx(R),
      q = esc(conDomanda(R)),
      giro = mid(`Domanda ${R.giro} di 3${quanti('conosci') > 1 ? `, persona ${S.giro} di ${quanti('conosci')}` : ''}`, 'mu'),
      op = () =>
        `<div class="opts">${x.o
          .map(
            (t, i) =>
              `<div class="opt ${R.s === 4 && R.giu === i ? 'giusta' : ''}"><b>${esc(t.replaceAll('{nome}', name(a)))}</b>${R.s === 4 && R.vt ? NN(Object.keys(R.vt).filter(j => j !== a && R.vt[j] === i)) || '&nbsp;' : ''}</div>`,
          )
          .join('')}</div>`;
    if (R.s === 0)
      return `${cast(['Parliamo di'])}${
        q
          ? card(q, x ? info(R) : '', 'l')
          : mid(
              R.autore
                ? `<b>${N(R.autore)}</b> scrive la domanda dal telefono, oppure ditela ad alta voce`
                : 'Fate una domanda ad alta voce, poi si risponde',
            )
      }${row(btn('voti', 'Si risponde', 'pri'), frasePronta(R))}${R.autore || !tel(a) ? '' : mid(`Decide <b>${N(a)}</b> dal suo telefono. Da qui si può sempre cambiare`, 'mu')}${giro}`;
    if (R.s === 2) {
      const testa = q
        ? `<div class="card frase testanome">${av(a)}${big(q, 'l')}</div>`
        : big(`La vostra domanda su ${N(a)}`, 'l');
      if (R.b) return `${testa}${votoView(R)}`;
      return `${testa}${R.f === 4 ? op() : ''}${mid(
        R.f === 4
          ? `${N(a)} pensa la risposta, gli altri dicono la loro. Poi ${N(a)} svela: chi ha indovinato?`
          : `Rispondete uno alla volta, ad alta voce. Poi <b>${N(a)}</b> dice chi ci è andato più vicino.`,
      )}${pick(others(a))}${btn('conosciM', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}`;
    }
    if (R.s === 3)
      return `${q ? (R.gr.length > 12 ? mid(q, 'mu') : `<div class="card frase testanome">${av(a)}${big(q, 'l')}</div>`) : ''}${
        R.gr.length
          ? `${mid(`<b>${N(a)}</b>, quali ci vanno più vicino? Sceglile ${tel(a) ? 'sul telefono' : 'qui'}, al massimo ${CON_MAX}`)}${conRisposte(R)}`
          : mid('Nessuno ha risposto')
      }${btn('conosciM', R.sel.length ? 'Conferma' : 'Nessuna', 'pri')}`;
    const dopo =
      R.giro < 3
        ? row(btn('conosciN', 'Avanti', 'pri'), altro(btn('next', 'Cambia persona', 'sm')))
        : giroFine('conosci', 'Prossima persona');
    return `${q ? mid(q, 'mu') : ''}${
      R.f === 4 && R.vt
        ? (R.giu == null ? mid(`${N(a)} non ha risposto`) : '') + op()
        : R.gr
          ? `${mid(R.sel.length ? `${N(a)} ha premiato` : `${N(a)} non ha premiato nessuno`)}${conRisposte(R, 1)}`
          : big(R.sel.length ? NN(R.sel) : 'Nessuno', 'l')
    }${dopo}`;
  },
  // senza TV: ogni risposta con chi l'ha data
  tavola: R =>
    R.s === 4 && R.f === 4 && R.vt
      ? [
          ['m', conDomanda(R)],
          ...(R.giu == null ? [['p', `${name(R.ps[0])} non ha risposto`]] : []),
          [
            'voti',
            tx(R).o.map((t, i) => {
              const L = Object.keys(R.vt).filter(j => j !== R.ps[0] && R.vt[j] === i);
              return [t.replaceAll('{nome}', name(R.ps[0])), String(L.length || ''), volti(L), R.giu === i ? 1 : 0];
            }),
          ],
        ]
      : null,
  apri: R => {
    const a = R.ps[0],
      x = R.i == null ? null : tx(R);
    apriVoto(
      R,
      R.f === 's'
        ? {
            type: 'testo',
            t: conDomanda(R) || `La domanda su ${name(a)}`,
            s: `Rispondi al posto di ${name(a)}, in una frase breve. Il tuo nome si vede solo dopo.`,
            who: others(a),
            es: x?.es,
          }
        : {
            t: conDomanda(R),
            s: `${name(a)} dice la verità, gli altri indovinano.`,
            sLoro: { [a]: 'Rispondi la verità: gli altri provano a indovinarla.' },
            who: here(),
            ultimo: a,
            o: x.o.map((t, i) => [i, t.replaceAll('{nome}', name(a))]),
          },
    );
  },
  chiuso: (R, b) => {
    const a = R.ps[0];
    if (R.f === 's') {
      conRaggruppa(R, b.v);
      R.sel = [];
      R.s = 3;
      return;
    }
    R.vt = b.v;
    R.giu = b.v[a];
    R.sel = R.giu == null ? [] : Object.keys(b.v).filter(i => i !== a && b.v[i] === R.giu);
    svela(R, 'conosciM');
  },
  tel: (R, id) => {
    const a = R.ps[0];
    if (R.s === 0 && R.autore === id && R.i == null)
      return {
        v: 'testo',
        k: `cd${R.id}.${R.giro}`,
        t: `Scrivi una domanda su ${name(a)}`,
        s: 'Appare sulla TV e rispondono tutti.',
        ph: `Che cosa fa ${name(a)} quando…`,
        my: R.dom || null,
        lib: 1,
      };
    if (id !== a) return null;
    if (R.s === 0) {
      const q = conDomanda(R),
        pronta = R.i != null;
      // la domanda la scrive un altro (Inventate da voi)
      if (R.autore)
        return {
          v: 'parola',
          k: `cd${R.id}.${R.giro}.${q}`,
          t: 'Si parla di te',
          w: q || `${name(R.autore)} scrive la domanda`,
          b: [['voti', '', 'Si risponde', 'pri']],
          lib: 1,
        };
      return {
        v: 'frase',
        // la proposta non è nella chiave: se la cambiano dalla TV, quello che sta scrivendo resta. La dicono i tasti, così un tocco vecchio non vale
        k: `cq${R.id}.${R.giro}`,
        t: 'Si parla di te',
        s: q ? 'Usa questa domanda, oppure scrivine una tua.' : 'Scrivi una domanda su di te, oppure dilla a voce.',
        ini: 'Una domanda su di te…',
        sp: q || undefined,
        es: pronta ? tx(R).es : undefined,
        b: [
          ['voti', R.i ?? '', q ? 'Usa questa' : 'Detta a voce', 'pri'],
          ...(pronta && R.cambi > 0 ? [['conCa', R.i, R.cambi === 1 ? 'Cambiala' : `Cambiala (${R.cambi})`, '']] : []),
        ],
        lib: 1,
      };
    }
    if (R.s === 2 && R.f === 's')
      return { v: 'attesa', t: 'Parlano di te', s: 'Gli altri scrivono come risponderesti. Poi scegli le frasi più vicine.' };
    if (R.s !== 3 || !R.gr.length) return null;
    return {
      v: 'guida',
      k: `cp${R.id}.${R.giro}`,
      t: 'Quali ci vanno più vicino?',
      fai: `${conDomanda(R)}\nDa 1 a ${CON_MAX} frasi.`.trim(),
      na: 'conosciT',
      o: R.gr.map((x, k) => [k, x.t]),
      sel: R.sel,
      b: [['conosciM', '', R.sel.length ? 'Conferma' : 'Nessuna', 'pri']],
      lib: 1,
    };
  },
  mio: (R, id) => {
    const a = R.ps[0];
    if (R.s !== 4) return null;
    if (R.gr) {
      const mia = R.gr.findIndex(x => x.ids.includes(id));
      if (id === a || mia < 0) return null;
      return [R.sel.includes(mia) ? `${name(a)} ha scelto la tua!` : 'Stavolta no', ''];
    }
    if (!R.vt || R.giu == null) return null;
    if (id === a)
      return [R.sel.length ? `Ti ${R.sel.length > 1 ? 'conoscono' : 'conosce'} ${names(R.sel)}` : 'Non ti conosce nessuno!', ''];
    return id in R.vt
      ? [
          R.sel.includes(id) ? 'Indovinato!' : 'Stavolta no',
          `${name(a)} ha risposto: ${tx(R).o[R.giu].replaceAll('{nome}', name(a))}.`,
        ]
      : null;
  },
  voto: (R, id, k, v) => {
    if (R.s === 0 && R.autore === id && k === `cd${R.id}.${R.giro}` && String(v).trim()) {
      R.dom = String(v).slice(0, 90);
      R.i = null;
    }
    // la sua: non ci sono risposte pronte, quindi si scrive. Vale anche se intanto dalla TV hanno cambiato quella proposta
    if (R.s === 0 && id === R.ps[0] && !R.autore && k === `cq${R.id}.${R.giro}` && String(v).trim()) {
      Object.assign(R, { dom: String(v).trim().slice(0, 90), i: null, f: 's' });
      ACT.voti();
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  conM: v => {
    S.con = v;
  },
  conC: v => {
    S.conC = +v;
  },
  // dal telefono, finché ne restano. Dal computer c'è «Un'altra» (hint), senza limite
  conCa: () => {
    const R = S.R;
    if (R.s !== 0 || R.i == null || !(R.cambi > 0)) return;
    R.cambi--;
    R.i = deal('conosci');
  },
  conosciT: v => {
    const R = S.R;
    if (R.s !== 3) return;
    if (!R.sel.includes(+v) && R.sel.length >= CON_MAX) R.sel.shift();
    toggle(R.sel, +v);
  },
  conosciM: () => {
    const R = S.R,
      a = R.ps[0];
    if (R.s === 4) return;
    ripensabile(R);
    if (R.gr) give([...new Set(R.sel.flatMap(k => R.gr[k].ids))], 1);
    else if (R.f === 's') give(R.sel, 1);
    else {
      const n = R.vt ? Object.keys(R.vt).filter(i => i !== a).length : others(a).length;
      award([...R.sel.map(i => [i, 1]), ...(R.sel.length && R.sel.length >= n / 2 ? [[a, 1]] : [])]);
    }
    R.s = 4;
  },
  conosciN: () => {
    S.R.giro++;
    conNuova(S.R);
  },
});
