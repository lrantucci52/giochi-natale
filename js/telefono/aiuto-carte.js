// Telefono: «Quanto valgono le carte». Un foglio che si apre sopra la mano e non si chiude quando il gioco va avanti.
// AIUTI[gioco]: una funzione, perché le righe cambiano con le regole scelte per la partita: a sono quelle che il foglio deve sapere (s.ar).
// b il pulsante, t il titolo, r i pezzi: ['carte', [[carta, nome, valore]]], ['righe', [[carta, nome, che cosa fa]]], ['elenco', titolo, [[a, b]]] o ['testo', frase].
const AIUTI = {
  briscola: a => ({
    b: 'Valori',
    t: 'Quanto valgono le carte',
    m: 'n',
    r: [
      ['testo', 'Dalla più forte alla più debole. Vale per ogni seme.'],
      [
        'carte',
        [
          [0, 'Asso', '11 punti'],
          [2, 'Tre', '10 punti'],
          [9, 'Re', '4 punti'],
          [8, 'Cavallo', '3 punti'],
          [7, 'Fante', '2 punti'],
        ],
      ],
      ['testo', 'Poi 7, 6, 5, 4 e 2: non danno punti, e il 2 è il più debole.'],
      [
        'elenco',
        'Chi prende',
        [
          ['C’è una briscola', 'Vince la briscola più alta'],
          ['Nessuna briscola', 'Vince la più alta del seme uscito per primo'],
          ['Per vincere', a.n === 3 ? 'Fai più punti degli altri due' : '61 punti su 120'],
        ],
      ],
      [
        'elenco',
        'Parole da tavolo',
        [
          ['Carico', 'Un asso o un tre: tanti punti'],
          ['Liscio', 'Una carta che non vale niente'],
          ['Strozzare', 'Prendere con una carta più alta dello stesso seme'],
        ],
      ],
      a.n > 3 && [
        'elenco',
        'I segni con il compagno, per le briscole',
        [
          ['Asso', 'Labbra strette sopra i denti'],
          ['Tre', 'Bocca storta da un lato'],
          ['Re', 'Occhi al cielo'],
          ['Cavallo', 'Punta della lingua'],
          ['Fante', 'Alzata di spalle'],
        ],
      ],
    ],
  }),
};
const TRE_CARTE = [
  [2, 'Tre', '⅓'],
  [1, 'Due', '⅓'],
  [0, 'Asso', '1 punto'],
  [9, 'Re', '⅓'],
  [8, 'Cavallo', '⅓'],
];
AIUTI.tressette = a => ({
  b: 'Valori',
  t: 'Quanto valgono le carte',
  m: 'n',
  r: [
    ['testo', 'Dalla più forte alla più debole. Vale per ogni seme.'],
    ['carte', TRE_CARTE],
    ['testo', 'Poi il fante, che vale ⅓, e 7, 6, 5 e 4, che non danno punti.'],
    [
      'elenco',
      'I punti',
      [
        ['Tre terzi', 'Fanno un punto; a fine mano quello che avanza si butta'],
        ['Ultima presa', 'Un punto in più'],
        ['In tutto', '11 punti ogni mano'],
      ],
    ],
    a.acc === 2 && ['testo', 'In questa partita le accuse non valgono: contano solo le carte prese.'],
    a.acc !== 2 && [
      'elenco',
      a.acc === 1 ? 'Le accuse, al primo giro: le dice il gioco' : 'Le accuse, al primo giro',
      [
        ['Tre 3, tre 2 o tre assi', '3 punti, e si dice quale seme manca'],
        ['Tutti e quattro', '4 punti'],
        ['Napoletana', 'Asso, due e tre dello stesso seme: 3 punti'],
      ],
    ],
    a.seg && [
      'elenco',
      'I segnali di chi comincia, a coppie',
      [
        ['Busso', 'Gioca la tua più alta e, se prendi, torna a questo seme'],
        ['Striscio', 'Di questo seme ne ho altre, basse'],
        ['Volo', 'Di questo seme non ne ho più'],
      ],
    ],
  ],
});
AIUTI.tressettep = a => ({
  b: 'Valori',
  t: 'A perdere: meno punti è meglio',
  m: 'n',
  r: [
    ['testo', 'Dalla più forte alla più debole. Vale per ogni seme.'],
    ['carte', TRE_CARTE],
    ['testo', 'Poi il fante, che vale ⅓, e 7, 6, 5 e 4, che non danno punti.'],
    [
      'elenco',
      'I punti',
      [
        ['Tre terzi', 'Fanno un punto; quello che avanza si butta'],
        ['Ultima presa', 'Chi la fa si prende tutto quello che manca a 11'],
        ['Cappotto', 'Chi li prende tutti e 11 ne segna zero, e gli altri 11 a testa'],
      ],
    ],
  ],
});
AIUTI.scopa = a => ({
  b: 'Valori',
  t: 'Che cosa si prende',
  m: 'n',
  r: [
    [
      'testo',
      'Una carta prende una carta uguale, o più carte che sommate fanno il suo valore. Se c’è quella uguale si prende quella.',
    ],
    a.as && [
      'testo',
      `Asso piglia tutto: l’asso prende tutta la tavola${a.as === 1 ? ', ma non è mai scopa' : ' ed è scopa'}. Se c’è già un asso prende solo quello.`,
    ],
    [
      'carte',
      [
        [9, 'Re', 'vale 10'],
        [8, 'Cavallo', 'vale 9'],
        [7, 'Fante', 'vale 8'],
        [6, 'Sette', 'vale 7'],
        [0, 'Asso', 'vale 1'],
      ],
    ],
    ['testo', 'Le altre carte valgono il loro numero.'],
    [
      'elenco',
      'I punti a fine mano',
      [
        ['Carte', '1 punto a chi ne ha di più'],
        ['Denari', '1 punto a chi ne ha di più'],
        ['Settebello', '1 punto a chi ha il 7 di denari'],
        ['Primiera', '1 punto a chi ha il totale più alto'],
        ['Scope', '1 punto per ognuna'],
        a.rb && ['Re bello', '1 punto a chi ha il re di denari'],
        a.nap && ['Napola', 'Asso, 2 e 3 di denari: 3 punti, e 1 in più per ogni denaro in fila'],
        ['A pari', 'Il punto non lo prende nessuno'],
      ],
    ],
    ['testo', 'La primiera è la tua carta migliore di ogni seme, sommate. Se ti manca un seme non la prendi.'],
    [
      'elenco',
      'Quanto vale una carta per la primiera',
      [
        ['7', '21'],
        ['6', '18'],
        ['Asso', '16'],
        ['5, 4, 3, 2', '15, 14, 13, 12'],
        ['Figure', '10'],
      ],
    ],
  ],
});
AIUTI.burraco = a => ({
  b: 'Punti',
  t: 'I giochi e quanto valgono',
  m: 'f',
  r: [
    [
      'mani',
      [
        [[4, 5, 6], 'Scala', 'In fila, dello stesso seme. L’asso sta sotto il 2 o sopra il re'],
        [[7, 20, 46], 'Numeri uguali', 'Tre o più, di qualunque seme'],
        [[21, 52, 23], 'Con una matta', 'Un jolly o un 2 al posto di una carta che manca. Una sola per gioco'],
        [[1, 2, 3], 'Il 2 al suo posto', 'Sotto il 3 del suo seme è una carta normale, non una matta'],
      ],
    ],
    [
      'elenco',
      'I premi',
      [
        ['Burraco pulito', '200: sette carte o più, senza matta'],
        a.ga && ['Semipulito', '150: c’è una matta, ma sette carte sono in fila o uguali senza di lei'],
        ['Burraco sporco', '100: sette carte o più, con una matta'],
        a.ga && ['Super', '250: otto carte uguali, senza matta'],
        a.ga && ['Reale', '300: la scala completa, senza matta'],
        ['Chiusura', '100'],
        ['Senza pozzetto', '−100'],
      ],
    ],
    [
      'elenco',
      'Quanto vale ogni carta',
      [
        ['Jolly', '30'],
        ['2', '20'],
        ['Asso', '15'],
        ['Dal re all’8', '10'],
        ['Dal 7 al 3', '5'],
      ],
    ],
    ['testo', 'Quelle calate si sommano, quelle rimaste in mano si tolgono.'],
    [
      'elenco',
      'Parole da tavolo',
      [
        ['Matte', 'I jolly e i 2, che si chiamano pinelle'],
        ['Tallone', 'Il mazzo da cui si pesca'],
        ['Monte', 'Le carte scartate: si prendono tutte insieme'],
        ['Pozzetto', 'Le carte che si prendono quando si finiscono le prime'],
      ],
    ],
  ],
});
AIUTI.uno = a => ({
  b: 'Le carte',
  t: 'Che cosa fanno le carte',
  m: 'u',
  r: [
    ['testo', 'Si gioca una carta dello stesso colore, dello stesso numero o dello stesso simbolo.'],
    [
      'righe',
      [
        [69, 'Salta turno', 'Chi viene dopo non gioca'],
        [96, 'Cambia giro', 'Si gira al contrario'],
        [23, 'Più due', a.r22 || a.r42 ? 'Chi viene dopo pesca 2 e salta, se non risponde' : 'Chi viene dopo pesca 2 e salta'],
        [100, 'Cambia colore', 'Decidi tu il colore'],
        [
          104,
          'Più quattro',
          a.r44 || a.r24 ? 'Colore, e chi viene dopo pesca 4 se non risponde' : 'Colore, e chi viene dopo pesca 4',
        ],
        a.sz && [13, 'Il 7', 'Scambi le carte con chi vuoi'],
        a.sz && [0, 'Lo 0', 'Tutti passano le carte al prossimo'],
      ],
    ],
    (a.r22 || a.r44 || a.r42 || a.r24) && [
      'elenco',
      'Rispondere, e far pescare tutto al prossimo',
      [
        (a.r22 || a.r42) && ['A un +2', a.r22 ? (a.r42 ? 'Con un +2 o un +4' : 'Con un altro +2') : 'Con un +4'],
        (a.r44 || a.r24) && [
          'A un +4',
          a.r44 ? (a.r24 ? 'Con un +4, o un +2 del colore chiesto' : 'Con un altro +4') : 'Con un +2 del colore chiesto',
        ],
      ],
    ],
    [
      'elenco',
      'Il +4',
      [
        [
          'Quando si può',
          a.sf === 2
            ? 'Sempre, e nessuno può contestare'
            : a.sf
              ? 'Solo se non hai carte del colore sul tavolo'
              : 'Se non hai carte del colore sul tavolo. O bluffando',
        ],
        !a.sf && ['È un bluff?', '«Non ci credo!»: se avevi ragione pesca 4 chi l’ha giocato, se no ne peschi 6 tu'],
      ],
    ],
    [
      'elenco',
      'Uno!',
      [
        ['Quando si dice', 'Mentre giochi la penultima carta'],
        ['Se te lo scordi', `Peschi ${a.du || 2} carte, se qualcuno se ne accorge in tempo`],
      ],
    ],
    (a.id || a.ob || a.fi) && [
      'elenco',
      'In questa partita',
      [
        a.id && ['Carta identica', 'Stesso colore e stesso numero: la giochi anche se non tocca a te'],
        a.ob && ['Se puoi giocare', 'Devi farlo, non puoi pescare'],
        a.fi && ['Se non puoi', 'Peschi finché non trovi una carta che va bene'],
      ],
    ],
    a.m && [
      'elenco',
      'Quanto valgono le carte rimaste in mano',
      [
        ['Numeri', 'Il loro valore'],
        ['Simboli', '20 punti'],
        ['Jolly e +4', '50 punti'],
      ],
    ],
  ],
});
AIUTI.bugia = a => ({
  b: 'Aiuto',
  t: 'Le carte e chi rischia',
  m: 'b',
  r: [
    [
      'testo',
      'La carta della mano la dice la TV: re, donne o assi. I jolly valgono sempre. Le tue carte buone hanno il bordo giallo.',
    ],
    [
      'elenco',
      'Se qualcuno dice «Bugiardo!»',
      [
        a.va < 2 && ['Era una bugia', `${a.te ? 'Rischia' : 'Perde una vita'} chi ha messo le carte. Ne basta una sbagliata`],
        a.va > 1 && ['Era una bugia', 'Chi l’ha scoperta spara a chi vuole'],
        ['Era la verità', `${a.te ? 'Rischia' : 'Perde una vita'} chi ha dubitato`],
        a.te && ['Il tamburo', 'Sei colpi, uno solo è buono, e non si rimischia mai'],
      ],
    ],
    [
      'righe',
      [
        [18, 'Jolly', 'Vale come la carta della mano'],
        a.va === 1 && [20, 'Diavolo', 'Si mette da solo. Se lo scoprono rischiano gli altri che hanno carte, e chi ha dubitato'],
        a.va > 1 && [21, 'Boss', 'Se lo scoprono, chi l’ha messo spara a chi vuole'],
        a.va > 1 && [22, 'Caos', 'Se lo scoprono, tutti sparano a qualcuno'],
      ],
    ],
  ],
});
AIUTI.bugiad = a => ({
  b: 'Aiuto',
  t: 'Che cosa si può dire',
  m: 'b',
  r: [
    [
      'testo',
      'Conti tutti i dadi sul tavolo, i tuoi e quelli che non vedi. «4 cinque» vuol dire: ci sono almeno quattro dadi con il cinque.',
    ],
    [
      'elenco',
      'Dopo «4 cinque»',
      [
        ['Più dadi', 'Di qualunque numero: 5 due, 5 cinque, 6 uno'],
        ['Gli stessi dadi', 'Solo con un numero più alto: 4 sei'],
        ['Non va bene', '4 tre, 4 cinque, 3 sei'],
      ],
    ],
    [
      'elenco',
      'Se non ci credi',
      [
        ['Bugiardo!', 'Se ce ne sono almeno quanti ne ha detti perdi tu, se no perde chi ha parlato'],
        a.va && ['Esatto!', 'Se sono proprio quelli perdono tutti gli altri, se no perdi tu'],
      ],
    ],
    [
      'elenco',
      'Quanti aspettarsene',
      [
        a.va
          ? ['Gli uno valgono sempre', 'Quindi un dado su tre: con 24 dadi, circa 8']
          : ['Per ogni numero', 'Un dado su sei: con 24 dadi, circa 4'],
      ],
    ],
  ],
});
AIUTI.blackjack = a => ({
  b: 'Aiuto',
  t: 'Quanto valgono e che cosa fare',
  m: 'f',
  r: [
    [
      'righe',
      [
        [0, 'Asso', '1 oppure 11, come ti conviene'],
        [25, 'Fante, donna e re', '10'],
        [32, 'Dal 2 al 10', 'Quanto c’è scritto'],
      ],
    ],
    [
      'elenco',
      'I pulsanti',
      [
        ['Carta', 'Ne prendi un’altra'],
        ['Stai', 'Ti fermi così'],
        ['Raddoppia', `Punti il doppio e prendi una carta sola${a.ra ? '. Solo se le prime due fanno 9, 10 o 11' : ''}`],
        ['Dividi', 'Due carte uguali diventano due mani, con due puntate'],
        a.resa && ['Mi arrendo', 'Lasci la mano e riprendi metà puntata. Solo con le prime due carte'],
      ],
    ],
    [
      'elenco',
      'Che cosa conviene',
      [
        ['11 o meno', 'Prendi: non puoi sballare'],
        ['Da 12 a 16', 'Stai se il banco mostra da 2 a 6, se no prendi'],
        ['17 o più', 'Stai'],
        ['10 e 11', 'Raddoppia, se il banco mostra meno di te'],
        ['Due assi o due 8', 'Dividi'],
        ['Due 10', 'Non dividere: hai già 20'],
        ['Assicurazione', 'Quasi mai: alla lunga si perde'],
      ],
    ],
    [
      'elenco',
      'Quanto si vince',
      [
        ['Vinci', 'Quanto hai puntato'],
        ['Blackjack', a.pg ? '120 su 100' : 'Una volta e mezzo: 150 su 100'],
        ['Pari', 'La puntata torna a te'],
      ],
    ],
  ],
});
AIUTI.poker = a => ({
  b: 'Punti',
  t: 'Dal punto più alto al più basso',
  m: 'f',
  r: [
    ['testo', 'Contano le cinque carte migliori tra le tue due e le cinque sul tavolo.'],
    [
      'mani',
      [
        [[13, 25, 24, 23, 22], 'Scala reale', 'Dal 10 all’asso, tutte dello stesso seme'],
        [[8, 7, 6, 5, 4], 'Scala colore', 'Cinque in fila dello stesso seme'],
        [[7, 20, 33, 46, 12], 'Poker', 'Quattro uguali'],
        [[12, 25, 38, 8, 21], 'Full', 'Un tris e una coppia'],
        [[0, 10, 7, 5, 2], 'Colore', 'Cinque dello stesso seme'],
        [[8, 20, 32, 44, 4], 'Scala', 'Cinque in fila. L’asso sta in cima o prima del 2'],
        [[11, 24, 37, 6, 14], 'Tris', 'Tre uguali'],
        [[10, 23, 8, 21, 39], 'Due coppie', ''],
        [[0, 13, 34, 45, 3], 'Coppia', 'Due uguali'],
        [[12, 23, 33, 42, 1], 'Carta alta', 'Niente di tutto questo'],
      ],
    ],
    [
      'testo',
      'A parità di punto vince chi ha le carte più alte. I semi valgono tutti uguale: se le cinque carte sono pari il piatto si divide.',
    ],
    [
      'elenco',
      'Le mosse',
      [
        ['Check', 'Resti senza mettere niente, se nessuno ha puntato'],
        ['Vedi', 'Metti quanto gli altri (call)'],
        ['Rilancia', 'Metti di più, e gli altri devono adeguarsi (raise)'],
        ['Lascia', 'Butti le carte e perdi quello che hai già messo (fold)'],
        ['All in', 'Metti tutto. Da ognuno puoi vincere al massimo quanto hai messo tu'],
      ],
    ],
    [
      'elenco',
      'Sul tavolo',
      [
        [
          'Bui',
          a.due
            ? 'Le puntate obbligate: in due il mazziere mette il piccolo, l’altro il grande'
            : 'Le puntate obbligate dei due dopo il mazziere',
        ],
        ['D', 'Il mazziere: a ogni mano passa a chi viene dopo'],
        ['Piatto a parte', 'Quello che si giocano gli altri quando uno è all in con meno fiches'],
      ],
    ],
  ],
});
const Aiuto = {
  apri(k, regole = {}) {
    const a = AIUTI[k](regole),
      si = L => L.filter(Boolean), // le righe che in questa partita non valgono restano fuori
      // le carte italiane si vedono con il mazzo scelto per questa partita
      m = a.m === 'n' ? schermo?.m || 'n' : a.m,
      d = el('dialog', { class: 'aiutoc', 'aria-label': a.t });
    d.append(
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, a.t),
        el('button', { class: 'btn sm2', on: { click: () => d.close() } }, 'Chiudi'),
      ),
      ...si(a.r).map(([tipo, x, y]) =>
        tipo === 'testo'
          ? el('p', { class: 's' }, x)
          : tipo === 'carte'
            ? el(
                'div',
                { class: 'valori' },
                ...x.map(([c, n, v]) => el('div', {}, cartina(c, m), el('b', {}, n), el('small', {}, v))),
              )
            : tipo === 'mani'
              ? el(
                  'div',
                  { class: 'manip' },
                  ...x.map(([L, n, v]) =>
                    el('div', {}, el('div', {}, ...L.map(c => cartina(c, m))), el('p', {}, el('b', {}, n), el('small', {}, v))),
                  ),
                )
              : tipo === 'righe'
                ? el(
                    'div',
                    { class: 'righec' },
                    ...si(x).map(([c, n, v]) => el('div', {}, cartina(c, m), el('p', {}, el('b', {}, n), el('small', {}, v)))),
                  )
                : el(
                    'section',
                    {},
                    el('h2', {}, x),
                    el('dl', {}, ...si(y).flatMap(([p, q]) => [el('dt', {}, p), el('dd', {}, q)])),
                  ),
      ),
    );
    d.addEventListener('click', e => e.target === d && d.close());
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  },
};
