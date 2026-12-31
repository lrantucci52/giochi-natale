// Gioco: Quanto mi conosci?. Come è fatto un gioco: vedi js/tv/partita.js. Le domande: js/testi/conosci.js.
// Due modi, scelti prima: S.con 'scegli' (quattro risposte pronte) o 'scrivi' (ognuno scrive la sua, chi è estratto premia le più vicine).
// Se le domande le inventate voi si scrive sempre. R.f è il modo di questo turno: 4 oppure 's'.
// La domanda la decide solo chi è estratto, dal suo telefono: la usa, la cambia (R.cambi, S.conC) o ne scrive una sua. Il computer può sempre.
const CON_RISPONDI = 8; // col buzzer: secondi per scegliere la risposta
const CON_MAX = 3; // quante risposte può premiare chi è estratto
// Col buzzer ('buzzer', R.f 'b'): con le risposte pronte chi è estratto risponde prima in segreto, poi si preme e il primo sceglie la sua.
// Se la domanda è vostra, o chi è estratto non ha il telefono, si risponde a voce e decide lui. R.s 5: si preme.
const conBuzzer = () => S.con === 'buzzer' && anyTel();
const conScrive = () => S.con === 'scrivi' || (!!S.vostre.conosci && !conBuzzer());
const conDomanda = R => (R.i == null ? R.dom || '' : tx(R).t.replaceAll('{nome}', name(R.ps[0])));
const conNuova = R => {
  const a = R.ps[0],
    L = conTel(others(a)).filter(p => !Tel.perso(p));
  Object.assign(R, {
    s: 0,
    f: conScrive() ? 's' : conBuzzer() ? 'b' : 4,
    bz: null,
    sba: [],
    vt: null,
    giu: null,
    gr: null,
    dom: '',
    sel: [],
    q: R.giro,
  });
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
const conOpz = (R, i) => tx(R).o[i].replaceAll('{nome}', name(R.ps[0]));
const conGara = R => {
  R.s = 5;
  R.sel = [];
  Buzzer.apri(R);
};
const conFine = (R, id) => {
  Buzzer.chiudi(R);
  basta(R);
  R.sel = id ? [id] : [];
  R.s = 4;
  id ? good() : buzz();
  if (id) give([id], 1);
};
// chi ha premuto ha sbagliato, o non ha risposto: k la risposta che ha dato, se ce n'erano di pronte
const conSbaglia = (R, k) => {
  if (k != null) R.sba.push(k);
  buzz();
  basta(R);
  Buzzer.sbaglia(R);
  if (Buzzer.finiti(R) || (R.giu != null && R.sba.length > 2)) conFine(R, null);
};
// sceglie una delle quattro
const conDice = (R, id, k) => {
  const x = Buzzer.ora(R);
  if (R.s !== 5 || R.giu == null || x?.id !== id || !(k in tx(R).o) || R.sba.includes(k)) return;
  if (k === R.giu) conFine(R, id);
  else conSbaglia(R, k);
};
const conBuzView = (R, testa) => {
  const a = R.ps[0],
    x = Buzzer.ora(R),
    pronte = R.i != null,
    auto = R.giu != null,
    qui = auto && x && Buzzer.aVoce(x.id);
  return `${testa}${
    pronte
      ? `<div class="opts">${tx(R)
          .o.map((_, i) => {
            const no = R.sba.includes(i),
              t = qui && !no ? 'button' : 'div';
            return `<${t} ${t === 'button' ? `data-a="conB" data-v="${i}"` : ''} class="opt ${no ? 'esclusa' : ''}"><b>${esc(conOpz(R, i))}</b></${t}>`;
          })
          .join('')}</div>`
      : ''
  }${
    x
      ? R.end || R.rest != null
        ? time('breve')
        : ''
      : mid(R.bz.L.length ? 'Qualcun altro lo sa? Premete!' : `Che cosa direbbe <b>${N(a)}</b>? Chi lo sa preme!`)
  }${Buzzer.striscia(R, auto ? (qui ? 'Dillo a voce!' : 'Scegli dal telefono!') : `Dillo a voce! ${N(a)} dice se è giusto`)}${x ? '' : Buzzer.nomi(R)}${
    x && !auto
      ? row(btn('conG', 'Giusto', 'ok', 1), btn('conG', 'Sbagliato', '', 0))
      : x
        ? ''
        : row(btn('conZ', auto ? 'Mostra la risposta' : 'Non lo sa nessuno', 'sm'))
  }`;
};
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
    'Oppure con il buzzer: lei risponde in segreto, poi vale chi preme per primo. Se sbaglia tocca al secondo. 1 punto a chi la prende.',
    'Se la domanda non le piace, la persona estratta la cambia dal suo telefono o ne scrive una sua. Quante può cambiarne lo decidete prima.',
    'Dopo 3 domande tocca a un’altra persona.',
  ],
  telefoni: 1,
  filtro: x => !x.o === conScrive(),
  buz: {
    vale: R => R.s === 5,
    chi: R => others(R.ps[0]).map(p => p.id),
    primo: R => {
      if (R.giu == null) return;
      clock(CON_RISPONDI);
      const x = Buzzer.ora(R);
      if (P(x.id)?.f)
        setTimeout(() => {
          const L = [0, 1, 2, 3].filter(k => !R.sba.includes(k));
          if (S.R !== R || Buzzer.ora(R) !== x) return;
          conDice(R, x.id, L[rnd(L.length)]);
          aggiorna();
        }, 1800);
    },
  },
  opz: () => [
    ...(S.vostre.conosci && !anyTel()
      ? []
      : [
          [
            'Come si risponde',
            conBuzzer()
              ? 'Risponde chi preme per primo. Se sbaglia tocca al secondo'
              : conScrive()
                ? 'Ognuno scrive una frase, vincono le più vicine'
                : 'Quattro risposte pronte, si indovina quella giusta',
            seg(
              'conM',
              [
                ...(S.vostre.conosci ? [] : [['scegli', 'Si sceglie']]),
                ['scrivi', 'Si scrive'],
                ...(anyTel() ? [['buzzer', 'Buzzer']] : []),
              ],
              conBuzzer() ? 'buzzer' : conScrive() ? 'scrivi' : 'scegli',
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
    if (R.s === 5)
      return conBuzView(
        R,
        q ? `<div class="card frase testanome">${av(a)}${big(q, 'l')}</div>` : big(`La vostra domanda su ${N(a)}`, 'l'),
      );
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
    if (R.f === 'b')
      return `${q ? mid(q, 'mu') : ''}${R.giu != null ? `<div class="opts">${x.o.map((_, i) => `<div class="opt ${R.giu === i ? 'giusta' : ''}"><b>${esc(conOpz(R, i))}</b></div>`).join('')}</div>` : ''}${R.sel.length ? `${volto(R.sel[0])}${mid('L’ha presa!')}` : mid('Non l’ha presa nessuno')}${dopo}`;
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
    R.f === 'b' && (R.s === 5 || R.s === 4)
      ? [
          ['m', conDomanda(R) || `La vostra domanda su ${name(R.ps[0])}`],
          ...(R.s === 5 ? Buzzer.tavola(R) : []),
          ...(R.i != null
            ? [
                [
                  'tab',
                  tx(R).o.map((_, i) => [
                    '',
                    conOpz(R, i),
                    '',
                    R.sba.includes(i) ? 'persa' : R.s === 4 && R.giu === i ? 'su' : '',
                  ]),
                ],
              ]
            : []),
          ...(R.s === 4 ? [['p', R.sel.length ? `L’ha presa ${name(R.sel[0])}` : 'Non l’ha presa nessuno']] : []),
        ]
      : R.s === 4 && R.f === 4 && R.vt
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
    if (R.f === 'b' && (!x || !tel(a))) return conGara(R);
    if (R.f === 'b')
      return apriVoto(R, {
        t: conDomanda(R),
        s: 'Rispondi la verità, in segreto. Poi gli altri premono per indovinare.',
        who: [P(a)],
        o: x.o.map((_, i) => [i, conOpz(R, i)]),
      });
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
    if (R.f === 'b') {
      R.giu = b.v[a] ?? null; // non ha risposto: si fa a voce
      return conGara(R);
    }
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
    if (R.f === 'b' && R.s === 5) {
      const x = Buzzer.ora(R);
      if (id === a)
        return R.giu == null && x
          ? {
              v: 'parola',
              k: `${R.bz.k}.${x.id}`,
              t: 'Risponde',
              w: name(x.id),
              s: 'È quello che avresti detto tu?',
              b: [
                ['conG', 1, 'Giusto', 'ok'],
                ['conG', 0, 'Sbagliato', ''],
              ],
              lib: 1,
            }
          : attendi('Si parla di te', R.giu == null ? 'Pensa la tua risposta, senza dirla.' : 'Vediamo chi ti conosce.');
      if (x?.id === id && R.giu != null)
        return {
          v: 'quiz',
          k: `cz${R.id}.${R.giro}.${R.sba.length}`,
          t: conDomanda(R),
          o: tx(R).o.map((_, i) => conOpz(R, i)),
          my: null,
          no: R.sba,
          sp: `Tocca a te: ${CON_RISPONDI} secondi per scegliere.`,
        };
      return Buzzer.tel(R, id, { w: conDomanda(R) || `La domanda su ${name(a)}` });
    }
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
    if (R.f === 'b')
      return id === a
        ? [R.sel.length ? `Ti conosce ${name(R.sel[0])}` : 'Non ti conosce nessuno!', '']
        : R.sel[0] === id
          ? ['L’hai presa tu!', '']
          : Buzzer.gia(R, id)
            ? ['Stavolta no', R.giu == null ? '' : `${name(a)} ha risposto: ${conOpz(R, R.giu)}.`]
            : null;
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
  end: R => R.s === 5 && Buzzer.ora(R) && conSbaglia(R),
  uscito: (R, via) => {
    if (via(R.ps[0])) {
      say('È cambiato chi gioca: nuova estrazione');
      return start('conosci');
    }
    const x = R.s === 5 && Buzzer.ora(R);
    if (x && via(x.id)) conSbaglia(R);
    if (here().length < 2) {
      S.view = 'home';
      S.R = null;
    }
  },
  voto: (R, id, k, v) => {
    if (R.s === 5 && k === `cz${R.id}.${R.giro}.${R.sba.length}`) return conDice(R, id, v);
    if (R.s === 0 && R.autore === id && k === `cd${R.id}.${R.giro}` && String(v).trim()) {
      R.dom = String(v).slice(0, 90);
      R.i = null;
    }
    // la sua: non ci sono risposte pronte, quindi si scrive. Vale anche se intanto dalla TV hanno cambiato quella proposta
    if (R.s === 0 && id === R.ps[0] && !R.autore && k === `cq${R.id}.${R.giro}` && String(v).trim()) {
      Object.assign(R, { dom: String(v).trim().slice(0, 90), i: null, f: conBuzzer() ? 'b' : 's' });
      ACT.voti();
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  conB: k => {
    const x = Buzzer.ora(S.R);
    if (x) conDice(S.R, x.id, +k);
  },
  conG: v => {
    const R = S.R,
      x = R.s === 5 && R.giu == null && Buzzer.ora(R);
    if (!x) return;
    ripensabile(R);
    if (+v) conFine(R, x.id);
    else conSbaglia(R);
  },
  conZ: () => S.R.s === 5 && !Buzzer.ora(S.R) && conFine(S.R, null),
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
    ripBasta();
    S.R.giro++;
    conNuova(S.R);
  },
});
