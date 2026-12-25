// I regolamenti dei giochi di carte: li legge chi gioca, prima e durante la partita. REGOLE è dichiarato in js/testi/regole.js.
// I nomi delle scelte sono le stesse parole dei pulsanti in opz(): così il regolamento segna da solo quelle di questa volta.
const MAZZO_REGOLE = { t: 'Il mazzo', s: 'Carte napoletane o piacentine. Cambia solo il disegno.' };
REGOLE.briscola = {
  scopo: 'Prendere le carte che valgono di più: con 61 punti su 120 si vince la mano.',
  chi: 'In 2, in 3, in 4 a coppie o in 6 in due squadre da tre.',
  parti: [
    [
      'Il mazzo',
      [
        'Quaranta carte in quattro semi: denari, coppe, spade e bastoni.',
        'Dalla più forte alla più debole: asso, tre, re, cavallo, fante, 7, 6, 5, 4, 2.',
        'In 3 si toglie un due, in 6 si tolgono tutti e quattro.',
      ],
    ],
    [
      'Prima di iniziare',
      [
        'Tre carte a testa. Poi se ne scopre una, che resta sotto il mazzo: il suo seme è la briscola.',
        'Si gioca in senso antiorario. Comincia chi sta dopo il mazziere, e a ogni mano il mazziere cambia.',
        'In 4 i compagni siedono uno di fronte all’altro, in 6 alternati agli avversari.',
      ],
    ],
    [
      'Il turno',
      [
        'Ognuno gioca una carta. Non c’è obbligo di rispondere al seme: si gioca quello che si vuole. Per decidere ci sono {tempo}.',
        'Prende la briscola più alta. Se non ce ne sono, prende la carta più alta del seme giocato per primo.',
        'Chi ha preso pesca per primo, poi gli altri a turno, e gioca per primo il giro dopo.',
        'La carta scoperta si pesca per ultima. Finito il mazzo si giocano le carte rimaste in mano.',
      ],
    ],
    [
      'Parole e segni',
      [
        'A coppie e a squadre non si parla delle carte che si hanno, ma i segni con il viso sono ammessi.',
        'Asso: labbra strette sui denti. Tre: bocca storta. Re: occhi al cielo. Cavallo: punta della lingua. Fante: alzata di spalle.',
      ],
    ],
    [
      'Punti',
      ['Asso 11, tre 10, re 4, cavallo 3, fante 2. Le altre carte non valgono niente.', 'I punti dei compagni si sommano.'],
    ],
    ['Chi vince', ['Con 61 punti si vince la mano. A 60 pari non vince nessuno e si rigioca.', 'In 3 vince chi ha più punti.']],
  ],
  scelte: [
    { t: 'Al tavolo', s: 'Quanti giocano. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Quanto si gioca',
      o: [
        ['Una mano', 'Si gioca il mazzo una volta sola.'],
        ['2 vinte', 'Vince la partita chi arriva per primo a 2 mani.'],
        ['3 vinte', 'Vince la partita chi arriva per primo a 3 mani.'],
      ],
    },
    {
      t: 'I punti',
      o: [
        ['Alla fine', 'Si contano a mazzo finito, come al tavolo.'],
        ['Sempre in vista', 'La TV mostra i punti presi fino a quel momento.'],
      ],
    },
    {
      t: 'Se la briscola è un asso o un tre',
      o: [
        ['Resta', 'Vale la prima carta scoperta, qualunque sia.'],
        ['Si cambia', 'Si rimette nel mazzo e se ne gira un’altra: chi la pesca per ultimo non riceve un regalo.'],
      ],
    },
    {
      t: 'A mazzo finito',
      o: [
        ['Carte scoperte tra compagni', 'I compagni si vedono le ultime tre carte, un’usanza molto comune.'],
        ['No', 'Ognuno vede solo le sue.'],
      ],
    },
    MAZZO_REGOLE,
    { t: 'Tempo', s: 'Quanto c’è per giocare una carta. Se scade, la sceglie il computer.' },
  ],
  nostre: [
    'Con l’occhio in alto sul telefono si coprono le proprie carte, e tenendo premuto si sbirciano.',
    'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
  ],
  fonte: ['Briscola, pagat.com', 'https://www.pagat.com/it/aceten/briscola.html'],
};
{
  const mazzo = [
      'Quaranta carte in quattro semi: denari, coppe, spade e bastoni.',
      'Per prendere, l’asso vale 1, le carte dal 2 al 7 il loro numero, il fante 8, il cavallo 9, il re 10.',
    ],
    turno = [
      'Si gioca una carta sola. Se in tavola ce n’è una uguale si prende quella, mai una somma. Se ce ne sono due uguali se ne sceglie una.',
      'Se non c’è, si prendono due o più carte che sommate fanno il valore di quella giocata. Se ci sono più modi, si sceglie.',
      'Se non prende niente, la carta resta in tavola. Una carta che può prendere deve prendere, ma si è liberi di giocarne un’altra.',
      'Per giocare una carta ci sono {tempo}. Una carta giocata non si ritira.',
    ],
    scopa = [
      'Chi prende tutte le carte in tavola fa scopa e segna 1 punto. La carta resta scoperta, di traverso, nel suo mazzetto.',
      'Con l’ultima carta di tutta la mano, quella del mazziere, si prende ma non si fa scopa.',
      'A fine mano le carte rimaste in tavola vanno a chi ha preso per ultimo. Non è una scopa.',
    ],
    punti = [
      'Carte: 1 punto a chi ne ha di più. Denari: 1 punto a chi ne ha di più. Settebello: 1 punto a chi ha il 7 di denari.',
      'Primiera: 1 punto a chi ha il totale più alto sommando la sua carta migliore di ogni seme. Il 7 vale 21, il 6 18, l’asso 16, il 5 15, il 4 14, il 3 13, il 2 12, le figure 10.',
      'A chi manca un seme la primiera non spetta, anche se il suo totale è più alto.',
      'A pari, quel punto non lo prende nessuno. Le scope valgono 1 punto l’una.',
    ],
    vince = [
      'Vince chi arriva al traguardo a fine mano. Se ci arrivano in due vince chi ha di più, e se sono pari si gioca un’altra mano.',
    ],
    scelte = [
      {
        t: 'Asso piglia tutto',
        o: [
          ['No', 'L’asso prende solo un altro asso.'],
          [
            'Sì, senza scopa',
            'L’asso prende tutta la tavola, ma non è mai scopa. Se c’è già un asso prende solo quello; se la tavola è vuota resta lì.',
          ],
          [
            'Sì, ed è scopa',
            'L’asso prende tutta la tavola e segna la scopa. Se c’è già un asso prende solo quello; se la tavola è vuota resta lì.',
          ],
        ],
      },
      {
        t: 'Napola',
        o: [
          ['Non vale', 'Asso, 2 e 3 di denari non danno punti in più.'],
          [
            'Vale',
            'Asso, 2 e 3 di denari presi dallo stesso lato valgono 3 punti, più 1 per ogni denaro in fila dopo il 3. Con tutti e dieci si vince subito la partita.',
          ],
        ],
      },
      {
        t: 'Re bello',
        o: [
          ['Non vale', 'Il re di denari è una carta come le altre.'],
          ['Vale 1 punto', 'Chi ha il re di denari segna 1 punto, come per il settebello.'],
        ],
      },
    ],
    mazzi = MAZZO_REGOLE,
    quanto = {
      t: 'Quanto si gioca',
      o: [
        ['Una mano', 'Si gioca una mano sola e vince chi ha più punti. A pari se ne gioca un’altra.'],
        ['A 11', 'È il traguardo dei regolamenti.'],
        ['A 16', 'Una partita più lunga.'],
        ['A 21', 'La più lunga, usata anche con la napola.'],
      ],
    },
    tempo = { t: 'Tempo', s: 'Quanto c’è per giocare una carta. Se scade, la sceglie il computer.' },
    nostre = [
      'Il conto lo fa la TV, una voce alla volta. Fino ad allora nessuno sa quante carte ha preso un lato, come al tavolo.',
      'Con l’occhio in alto sul telefono si coprono le proprie carte, e tenendo premuto si sbirciano.',
      'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
    ];
  REGOLE.scopa = {
    scopo: 'Prendere dalla tavola le carte che danno punti, e svuotarla quando si può.',
    chi: 'In 2 o in 3 ognuno per sé, in 4 a coppie, in 6 in due squadre da tre.',
    parti: [
      ['Il mazzo', mazzo],
      [
        'Prima di iniziare',
        [
          'Tre carte a testa e quattro scoperte in tavola. Finite le tre carte se ne danno altre tre, senza metterne di nuove in tavola.',
          'Con tre o quattro re in tavola all’inizio si ridanno le carte.',
          'Si gioca in senso antiorario. Comincia chi sta dopo il mazziere, e a ogni mano il mazziere cambia.',
          'In 4 i compagni siedono uno di fronte all’altro, in 6 alternati agli avversari.',
        ],
      ],
      ['Il turno', turno],
      ['La scopa', scopa],
      ['Punti', punti],
      ['Chi vince', vince],
    ],
    scelte: [
      { t: 'Al tavolo', s: 'Quanti giocano. Gli altri fanno il tifo dal telefono e poi entrano.' },
      quanto,
      ...scelte,
      mazzi,
      tempo,
    ],
    nostre,
    fonte: ['Scopa, pagat.com', 'https://pagat.com/fishing/scopa.html'],
  };
  REGOLE.scopone = {
    scopo: 'A coppie, prendere dalla tavola le carte che danno punti, e svuotarla quando si può.',
    chi: 'In 4, a due coppie.',
    parti: [
      ['Il mazzo', mazzo],
      [
        'Prima di iniziare',
        [
          'Le carte si danno tutte subito: nove a testa e quattro scoperte in tavola. Nello scientifico sono dieci a testa e la tavola è vuota.',
          'Con tre o quattro re in tavola all’inizio si ridanno le carte.',
          'I compagni siedono uno di fronte all’altro. Si gioca in senso antiorario: comincia chi sta dopo il mazziere, che cambia a ogni mano.',
        ],
      ],
      ['Il turno', turno],
      ['La scopa', scopa],
      ['Parole e segni', ['Si gioca in silenzio: niente parole sulle carte e niente segni al compagno.']],
      ['Punti', punti],
      ['Chi vince', vince],
    ],
    scelte: [
      quanto,
      {
        t: 'Le carte',
        o: [
          ['9 a testa', 'Quattro carte sono scoperte in tavola fin dall’inizio.'],
          ['10, scientifico', 'La tavola comincia vuota: chi gioca per primo può solo lasciare una carta.'],
        ],
      },
      ...scelte,
      {
        t: 'L’ultima carta',
        o: [
          ['Mai scopa', 'Come nel regolamento: prende, ma non segna la scopa.'],
          ['Può essere scopa', 'Se prende tutta la tavola segna 1 punto. Alcuni lo giocano così nello scientifico.'],
        ],
      },
      mazzi,
      tempo,
    ],
    nostre: [
      ...nostre,
      'Nei tornei la mano va a monte anche se le carte in tavola fanno in tutto 10 o meno: qui si gioca lo stesso.',
    ],
    fonte: ['Scopone, Federazione Italiana Gioco Scopone', 'https://www.ilfalo.it/Torneo/Regolamento-Tornei-Figs.pdf'],
  };
}
REGOLE.tressette = {
  scopo: 'A vincere si prendono più punti degli altri. A perdere vale il contrario: se ne prendono il meno possibile.',
  chi: 'In 2, in 3 o in 5 ognuno per sé, in 4 a due coppie oppure ognuno per sé a perdere.',
  parti: [
    [
      'Il mazzo',
      [
        'Quaranta carte in quattro semi: denari, coppe, spade e bastoni. Nessun seme comanda sugli altri.',
        'Dalla più forte alla più debole: 3, 2, asso, re, cavallo, fante, 7, 6, 5, 4.',
      ],
    ],
    [
      'Prima di iniziare',
      [
        'Si danno le carte cinque alla volta, in senso antiorario: dieci a testa in 2 e in 4, otto in 5. In 4 i compagni siedono di fronte.',
        'In 3 sono tredici a testa. Il mazziere ne riceve quattordici e ne mette via una coperta, che va a chi fa l’ultima presa.',
        'In 2 le venti carte che restano fanno il mazzo da cui si pesca.',
        'Comincia chi sta dopo il mazziere. A ogni mano il mazziere cambia.',
      ],
    ],
    [
      'Il turno',
      [
        'Chi comincia il giro gioca la carta che vuole. Gli altri devono rispondere con una carta dello stesso seme.',
        'Chi non ha quel seme gioca una carta qualsiasi, ma non può prendere. Il telefono fa scegliere solo le carte permesse.',
        'Prende la carta più alta del seme giocato per primo. Chi ha preso comincia il giro dopo.',
        'In 2, dopo ogni presa, ognuno pesca una carta e la mostra: prima chi ha preso, poi l’altro. L’obbligo di rispondere vale sempre.',
        'Per giocare una carta ci sono {tempo}.',
      ],
    ],
    [
      'Le accuse',
      [
        'Tre assi, tre 2 o tre 3 valgono 3 punti, e si dice quale seme manca. Tutti e quattro valgono 4 punti.',
        'La napoletana vale 3 punti: asso, 2 e 3 dello stesso seme. La stessa carta può servire per due accuse.',
        'Si dichiarano al primo giro, quando tocca a te e prima di giocare la carta. Dopo non valgono più.',
        'In 2 si può accusare anche più avanti, ma solo quello che si forma con la carta appena pescata.',
        'A perdere le accuse non ci sono.',
      ],
    ],
    [
      'I segnali',
      [
        'Solo a coppie, e solo per chi comincia il giro. Per il resto non si parla delle carte.',
        'Busso: chiede al compagno di giocare la sua carta più alta di quel seme e, se prende, di tornare a quel seme.',
        'Striscio: di quel seme ho altre carte, dal re in giù. Volo: di quel seme non ne ho più.',
      ],
    ],
    [
      'Punti',
      [
        'L’asso vale 1 punto. Il 3, il 2, il re, il cavallo e il fante valgono un terzo di punto. Le altre carte niente.',
        'L’ultima presa vale 1 punto. Alla fine i terzi che avanzano si buttano: tra due parti sono sempre 11 punti, più le accuse.',
        'Cappotto: una parte fa tutte le prese. Stramazzo: agli altri resta meno di un punto. Se fa tutto una persona sola si dice cappottone o stramazzone.',
      ],
    ],
    [
      'I punti a perdere',
      [
        'Ognuno segna i punti delle sue carte, senza i terzi che avanzano. Chi fa l’ultima presa segna tutto quello che manca a 11.',
        'Se uno solo li prende tutti e 11, lui segna zero e gli altri 11 a testa.',
      ],
    ],
    [
      'Chi vince',
      [
        'A vincere, chi arriva al traguardo. Se a fine mano ci arrivano in due vince chi ha di più, e se sono pari si gioca un’altra mano.',
        'A perdere, appena uno arriva al traguardo si finisce, e vince chi ha meno punti. A pari punti vincono insieme.',
      ],
    ],
  ],
  scelte: [
    { t: 'Al tavolo', s: 'Quanti giocano. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Quanto si gioca',
      o: [
        ['A 21', 'Il traguardo più usato, due o tre mani in 4.'],
        ['A 11', 'Una partita breve.'],
        ['A 31', 'Una partita lunga. A perdere è il traguardo più usato.'],
        ['A 41', 'La più lunga.'],
      ],
    },
    {
      t: 'Come si vince',
      o: [
        ['A vincere', 'Il tressette classico: chi prende più punti.'],
        [
          'A perdere',
          'Si chiama anche traversone o ciapanò, e si gioca ognuno per sé. In 3 si parte da qui, in 5 è l’unico modo.',
        ],
      ],
    },
    {
      t: 'Le accuse',
      o: [
        ['Si dichiarano', 'Le dice chi le ha, con il pulsante «Accusa». Chi se ne dimentica perde i punti.'],
        ['Automatiche', 'Il gioco le dichiara da solo quando tocca a te.'],
        ['No', 'Contano solo le carte prese.'],
      ],
    },
    {
      t: 'I segnali',
      o: [
        ['Sì', 'Si danno insieme alla carta, e si può dire solo il vero.'],
        ['Muti', 'Nessun segnale.'],
      ],
    },
    {
      t: 'Il cappotto',
      o: [
        ['Vince tutto', 'Con cappotto o stramazzo si vince subito la partita: nel regolamento valgono due e tre partite.'],
        ['Toglie le accuse', 'Chi lo subisce perde i punti delle accuse di quella mano.'],
        ['Normale', 'Si contano i punti come sempre.'],
      ],
    },
    {
      t: 'Chiamarsi fuori',
      o: [
        [
          'Si può',
          'Chi comincia il giro può dire di avere già i punti che servono. Se è vero vince subito, se ha sbagliato il conto perde.',
        ],
        ['No', 'Si gioca ogni mano fino in fondo.'],
      ],
    },
    {
      t: 'Chi non ha neanche un punto in mano',
      o: [
        ['Si ridanno', 'Se le dieci carte di uno valgono meno di un punto la mano va a monte.'],
        ['Si gioca', 'Si tengono le carte che arrivano.'],
      ],
    },
    {
      t: 'Chi comincia',
      o: [
        ['Dopo il mazziere', 'Chi sta alla destra di chi dà le carte.'],
        ['Il 4 di denari', 'La prima mano la comincia chi ha questa carta. Poi si gira come sempre.'],
      ],
    },
    {
      t: 'La carta pescata',
      o: [
        ['Si mostra', 'In 2 la vedono tutti, sulla TV, finché chi l’ha pescata non gioca.'],
        ['Resta coperta', 'La vede solo chi la pesca.'],
      ],
    },
    MAZZO_REGOLE,
    { t: 'Tempo', s: 'Quanto c’è per giocare una carta. Se scade, la sceglie il computer.' },
  ],
  nostre: [
    'Con l’occhio in alto sul telefono si coprono le proprie carte, e tenendo premuto si sbirciano.',
    'In 3 a vincere si gioca come in 4, ma ognuno per sé. Il terziglio, con le chiamate, non c’è.',
    'A perdere il regolamento fa uscire chi arriva al traguardo e continuare gli altri: qui si finisce al primo.',
    'Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.',
  ],
  fonte: ['Tressette, pagat.com', 'https://www.pagat.com/tressette/tressette.html'],
};
REGOLE.uno = {
  scopo: 'Restare senza carte prima degli altri.',
  chi: 'Da 2 a 10 persone, ognuno per sé.',
  parti: [
    [
      'Il mazzo',
      [
        '108 carte in quattro colori: rosso, giallo, verde e blu.',
        'Per ogni colore uno zero, due carte per ogni numero da 1 a 9, due «Salta turno», due «Cambia giro» e due +2.',
        'In più otto jolly neri: quattro «Cambia colore» e quattro +4.',
      ],
    ],
    [
      'Prima di iniziare',
      [
        'Sette carte a testa. Si scopre la prima carta del mazzo, si gira in senso orario e comincia chi sta dopo il mazziere.',
        'Se la prima carta è un simbolo vale subito. Salta turno: il primo salta. Cambia giro: comincia il mazziere e si gira al contrario. +2: il primo pesca 2 carte e salta.',
        'Cambia colore: il primo sceglie il colore e comincia. +4: si rimette nel mazzo e se ne gira un’altra.',
      ],
    ],
    [
      'Il turno',
      [
        'Si gioca una carta dello stesso colore, dello stesso numero o dello stesso simbolo di quella sul tavolo, oppure un jolly.',
        'Chi non può giocare pesca una carta. Può pescare anche chi avrebbe una carta buona, ma poi non può giocare quelle che aveva già.',
        'Se la carta pescata va bene si può giocare subito, altrimenti il turno passa.',
        'Finito il mazzo si rimischiano gli scarti, tranne l’ultima carta.',
        'Per decidere ci sono {tempo}. Se finiscono si pesca, e tocca a chi viene dopo.',
      ],
    ],
    [
      'Le carte speciali',
      [
        'Salta turno: chi viene dopo non gioca.',
        'Cambia giro: si gira al contrario. In due vale come «Salta turno».',
        '+2: chi viene dopo pesca 2 carte e salta il turno, oppure risponde con un altro +2.',
        'Cambia colore: si gioca su tutto e si sceglie il colore, anche quello che c’era già.',
        '+4: si sceglie il colore, chi viene dopo pesca 4 carte e salta il turno, oppure risponde con un altro +4.',
        'Il +4 si può giocare solo senza carte del colore sul tavolo. Non conta se hai lo stesso numero, lo stesso simbolo o un altro jolly.',
        'Quando si risponde le carte si sommano: le pesca tutte il primo che non risponde.',
      ],
    ],
    [
      'Il bluff con il +4',
      [
        'Chi riceve un +4 e pensa che sia un bluff può contestarlo, e guarda le carte di chi l’ha giocato.',
        'Se era un bluff, le 4 carte le pesca chi l’ha giocato, e chi ha contestato gioca il suo turno.',
        'Se era in regola, chi ha contestato ne pesca 6 e salta il turno.',
        'In tutti e due i casi vale il colore scelto.',
      ],
    ],
    [
      'Dire «Uno»',
      [
        'Va detto quando si gioca la penultima carta.',
        'Chi se lo dimentica pesca 2 carte, ma solo se qualcuno se ne accorge prima che il prossimo cominci il suo turno.',
      ],
    ],
    [
      'Punti',
      [
        'Chi vince la mano prende il valore delle carte rimaste agli altri.',
        'I numeri valgono quanto c’è scritto. +2, «Salta turno» e «Cambia giro» valgono 20, i jolly 50.',
      ],
    ],
    [
      'Chi vince',
      [
        'Vince la mano chi finisce le carte. Se l’ultima è un +2 o un +4, chi viene dopo pesca lo stesso.',
        'Nel regolamento la partita la vince chi arriva per primo a 500 punti.',
      ],
    ],
  ],
  scelte: [
    { t: 'Al tavolo', s: 'Quanti giocano. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Quanto si gioca',
      o: [
        ['Una mano', 'Vince chi finisce le carte per primo.'],
        ['A 200', 'Più mani: vince chi arriva a 200 punti.'],
        ['A 500', 'Più mani: vince chi arriva a 500 punti, come nel regolamento.'],
      ],
    },
    {
      t: 'Rispondere a +2 e +4',
      s: 'Le carte si sommano e le pesca tutte chi non risponde. Nel regolamento non si risponde: per giocare così spegnetele tutte. Se il +4 si contesta si pescano tutte le carte sommate, 2 in più se era in regola.',
      o: [
        ['+2 su +2', 'A un +2 si risponde con un altro +2.'],
        ['+4 su +4', 'A un +4 si risponde con un altro +4.'],
        ['+4 su +2', 'A un +2 si risponde anche con un +4.'],
        ['+2 su +4', 'A un +4 si risponde anche con un +2, ma del colore appena scelto.'],
      ],
    },
    {
      t: 'Il +4',
      o: [
        ['Si contesta', 'Si può bluffare, e chi lo riceve può contestare. È la regola ufficiale.'],
        [
          'Solo senza colore',
          'Il gioco non lascia bluffare: si può giocare solo senza carte del colore. In risposta a un +2 o a un +4, se lo permettete, si può sempre.',
        ],
        ['Sempre', 'Si gioca quando si vuole e nessuno può contestare.'],
      ],
    },
    {
      t: 'Chi non può giocare',
      o: [
        ['Una carta', 'Ne pesca una sola, come nel regolamento.'],
        ['Finché va bene', 'Pesca finché non trova una carta che si può giocare.'],
      ],
    },
    {
      t: 'Chi può giocare',
      o: [
        ['Può pescare', 'Se preferisce tiene le sue carte e ne pesca una, come nel regolamento.'],
        ['Deve giocare', 'Se ha una carta buona non può pescare. Se scade il tempo la carta la sceglie il computer.'],
      ],
    },
    {
      t: 'Chi dimentica «Uno!»',
      o: [
        ['2 carte', 'Come nel regolamento di oggi.'],
        ['4 carte', 'Come nelle scatole più vecchie.'],
      ],
    },
    {
      t: 'Il 7 e lo 0',
      o: [
        ['Normali', 'Sono numeri come gli altri.'],
        ['Scambiano', 'Con il 7 scambi le carte con chi vuoi. Con lo 0 tutti le passano al prossimo, nel verso del gioco.'],
      ],
    },
    {
      t: 'Carta identica',
      o: [
        ['Solo al turno', 'Si gioca solo quando tocca a te.'],
        [
          'Anche fuori',
          'Chi ha la stessa carta, stesso colore e stesso numero o simbolo, la gioca subito, e si continua da lì. I jolly no.',
        ],
      ],
    },
    {
      t: 'Se la prima carta è un simbolo',
      o: [
        ['Vale', 'Ha subito effetto, come nel regolamento.'],
        ['Si cambia', 'Se ne gira un’altra, finché esce un numero.'],
      ],
    },
    {
      t: 'I punti',
      o: [
        ['A chi vince', 'Chi vince la mano prende il valore delle carte rimaste agli altri.'],
        ['Ognuno i suoi', 'Ognuno segna le carte che gli restano. Quando uno arriva al totale, vince chi ne ha meno.'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per giocare una carta. Se scade si pesca e si va avanti.' },
  ],
  nostre: [
    'Con l’occhio in alto sul telefono si coprono le proprie carte, e tenendo premuto si sbirciano.',
    '«Uno!» si dice toccando il pulsante sul telefono, e nello stesso modo si scopre chi se l’è dimenticato.',
  ],
  fonte: ['Foglio delle regole di UNO, Mattel', 'https://service.mattel.com/instruction_sheets/42885-0920_Uno_30th_Instr.pdf'],
};
REGOLE.bugia = {
  scopo: 'Finire le carte senza farsi scoprire, e restare l’ultimo in piedi.',
  chi: 'Da 2 a 10 persone, ognuno per sé o a squadre.',
  parti: [
    [
      'Il mazzo',
      [
        'Venti carte: 6 re, 6 donne, 6 assi e 2 jolly. I semi non contano.',
        'Da 5 a 8 persone si usano due mazzi, in 9 o 10 tre.',
      ],
    ],
    [
      'Prima di iniziare',
      [
        'Cinque carte a testa. A ogni mano si estrae la carta della mano: re, donne o assi. I jolly valgono come quella carta.',
        'Ognuno ha il suo tamburo da sei colpi, con un colpo buono solo. Nessuno sa dov’è, e il tamburo non si rimischia per tutta la partita.',
      ],
    ],
    [
      'Il turno',
      [
        'Si mettono da una a tre carte coperte, e per tutti sono della carta della mano. Si può mentire.',
        'Chi viene dopo sceglie: ci crede e mette le sue, oppure tocca «Bugiardo!». Il primo della mano può solo mettere carte.',
        'Per decidere ci sono {tempo}. Se finiscono, gioca il computer.',
      ],
    ],
    [
      'Bugiardo!',
      [
        'Si girano solo le ultime carte messe. Se anche una sola non è quella giusta era una bugia, e rischia chi le ha messe.',
        'Se erano tutte giuste rischia chi ha dubitato.',
        'Chi rischia preme il grilletto del suo tamburo. A vuoto si salva, ma il prossimo colpo è più pericoloso. Se parte, è fuori.',
        'Poi si danno carte nuove e si estrae un’altra carta. Comincia chi è stato scoperto, se è ancora in gioco. Altrimenti comincia chi viene dopo di lui.',
      ],
    ],
    [
      'Chi finisce le carte',
      [
        'Salta i turni fino alla mano dopo. Ma delle ultime carte messe si può ancora dubitare.',
        'Se resta con le carte uno solo, o una sola squadra, chi tocca deve dubitare.',
      ],
    ],
    [
      'A squadre',
      [
        'Le squadre si alternano: gioca uno di una squadra, poi uno di quella dopo. Si dubita solo degli avversari.',
        'Ognuno ha le sue carte e il suo tamburo. Se siete più di dieci, si siede lo stesso numero di persone per squadra.',
      ],
    ],
    [
      'Chi vince',
      [
        'L’ultimo in piedi, o l’ultima squadra con qualcuno ancora in gioco: 3 punti a testa. Se escono tutti insieme non vince nessuno.',
      ],
    ],
  ],
  scelte: [
    {
      t: 'Che cosa si rischia',
      o: [
        ['Il tamburo', 'Sei colpi e uno solo è buono: chi lo trova è fuori.'],
        ['2 vite', 'Chi ha torto perde una vita. Alla seconda è fuori.'],
        ['3 vite', 'Come sopra, con una vita in più.'],
      ],
    },
    {
      t: 'Come si gioca',
      s: 'Si può scegliere da quattro persone in su.',
      o: [
        ['Ognuno per sé', 'Tutti contro tutti.'],
        ['A squadre', 'Due squadre o più, che si alternano.'],
      ],
    },
    { t: 'Al tavolo', s: 'Quanti giocano, fino a dieci. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Le carte speciali',
      s: 'Quando si resta in due si gioca senza.',
      o: [
        ['Nessuna', 'Solo re, donne, assi e jolly.'],
        [
          'Il Diavolo',
          'Una carta buona diventa il Diavolo, e si mette da sola. Se qualcuno la scopre rischiano lui e tutti gli avversari che hanno ancora carte. Chi l’ha messa è salvo.',
        ],
        [
          'Caos',
          'Tre carte a testa, una per turno, senza assi. Chi scopre una bugia spara a un avversario. Con il Boss spara chi l’ha messo, con il Caos sparano tutti. Si mira a chi ha ancora carte. Chi colpisce ricomincia con sei colpi.',
        ],
      ],
    },
    {
      t: 'Chi può dubitare',
      o: [
        ['Chi viene dopo', 'Solo chi deve giocare subito dopo.'],
        ['Chiunque', 'Tutti gli avversari ancora in gioco: vale il primo che tocca «Bugiardo!».'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per giocare o dubitare. Se scade, gioca il computer.' },
    {
      t: 'Chi beve',
      o: [
        ['Nessuno', 'Si gioca e basta.'],
        ['Chi rischia', 'Un sorso a chi rischia, solo se ha scelto di bere.'],
      ],
    },
  ],
  fonte: [
    'Bugiardo con il tamburo, le regole (in inglese)',
    'https://www.debigare.com/how-to-play-liars-deck-from-liars-bar-full-rules-and-variants/',
  ],
};
REGOLE.bugiad = {
  scopo: 'Dire quanti dadi ci sono senza farsi scoprire, e restare l’ultimo in piedi.',
  chi: 'Da 2 a 10 persone, ognuno per sé o a squadre.',
  parti: [
    [
      'Prima di iniziare',
      [
        'Ognuno ha 2 vite e cinque dadi, che si tirano a ogni mano. I tuoi li vedi solo tu, sul telefono.',
        'La prima mano comincia una persona a caso.',
      ],
    ],
    [
      'Il turno',
      [
        'Si dice quanti dadi con lo stesso numero ci sono in tutto, contando quelli di tutti. «4 cinque» vuol dire almeno quattro dadi con il cinque.',
        'Chi viene dopo deve dire di più: più dadi, di qualunque numero, oppure gli stessi dadi con un numero più alto.',
        'Al posto di parlare può toccare «Bugiardo!». Il primo della mano può solo parlare.',
        'Più dei dadi in gioco non si può dire. Per decidere ci sono {tempo}. Se finiscono, gioca il computer.',
      ],
    ],
    [
      'Bugiardo!',
      [
        'Si alzano i bicchieri e si contano i dadi con quel numero.',
        'Se ce ne sono almeno quanti ne ha detti, perde una vita chi ha dubitato. Se sono di meno, la perde chi ha parlato.',
        'Poi si tirano di nuovo tutti i dadi. Comincia chi ha perso la vita, o chi viene dopo di lui se è fuori.',
      ],
    ],
    [
      'A squadre',
      [
        'Le squadre si alternano: parla uno di una squadra, poi uno di quella dopo. Si dubita solo degli avversari.',
        'Ognuno ha i suoi dadi e le sue vite. Se siete più di dieci, si siede lo stesso numero di persone per squadra.',
      ],
    ],
    [
      'Chi vince',
      [
        'Chi perde tutte le vite è fuori. Vince l’ultimo in piedi, o l’ultima squadra con qualcuno ancora in gioco: 3 punti a testa.',
      ],
    ],
  ],
  scelte: [
    {
      t: 'Che cosa si perde',
      o: [
        ['2 vite', 'Alla seconda persa si è fuori. I dadi restano sempre cinque.'],
        ['3 vite', 'Come sopra, con una vita in più.'],
        ['Un dado', 'Niente vite: chi perde gioca con un dado in meno, e senza dadi è fuori.'],
      ],
    },
    {
      t: 'Come si gioca',
      s: 'Si può scegliere da quattro persone in su.',
      o: [
        ['Ognuno per sé', 'Tutti contro tutti.'],
        ['A squadre', 'Due squadre o più, che si alternano.'],
      ],
    },
    { t: 'Al tavolo', s: 'Quanti giocano, fino a dieci. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Le regole',
      o: [
        ['Base', 'Ogni dado vale solo per il suo numero.'],
        [
          'Tradizionali',
          'Gli uno valgono come qualsiasi numero. Se si dicono gli uno, contano solo loro. Si può anche dire «Esatto!»: se i dadi sono proprio quelli perdono tutti gli avversari, altrimenti perde chi l’ha detto.',
        ],
      ],
    },
    {
      t: 'Chi può dubitare',
      o: [
        ['Chi viene dopo', 'Solo chi deve parlare subito dopo.'],
        ['Chiunque', 'Tutti gli avversari ancora in gioco: vale il primo che tocca il pulsante.'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per parlare o dubitare. Se scade, gioca il computer.' },
    {
      t: 'Chi beve',
      o: [
        ['Nessuno', 'Si gioca e basta.'],
        ['Chi perde', 'Un sorso a chi perde una vita, solo se ha scelto di bere.'],
      ],
    },
  ],
  fonte: ['Dadi del bugiardo, Wikipedia (in inglese)', 'https://en.wikipedia.org/wiki/Liar%27s_dice'],
};
REGOLE.blackjack = {
  scopo: 'Avvicinarsi a 21 più del banco, senza superarlo, e finire con più fiches degli altri.',
  chi: 'Da 1 a 10 persone. Ognuno gioca contro il banco, che lo fa la TV.',
  parti: [
    [
      'Il mazzo e i valori',
      [
        'Sei mazzi di carte francesi mischiati insieme, senza jolly. Si rimischia quando ne resta un quarto.',
        'Dal 2 al 10 le carte valgono quanto c’è scritto. Fante, donna e re valgono 10.',
        'L’asso vale 1 oppure 11, come conviene.',
      ],
    ],
    [
      'Prima di iniziare',
      [
        'Tutti ricevono le stesse fiches, finte. La puntata più piccola è 10.',
        'A ogni mano si punta prima di vedere le carte. Poi ne arrivano due a testa, scoperte.',
        'Anche il banco ne prende due: una scoperta e una coperta.',
      ],
    ],
    [
      'Il turno',
      [
        'Si gioca uno alla volta, e per decidere ci sono {tempo}.',
        'Carta: ne prendi un’altra. Stai: ti fermi così. Con 11 o meno una carta va presa per forza, perché non si può sballare.',
        'Chi supera 21 sballa e perde subito la puntata, anche se poi sballa pure il banco.',
        'Raddoppia: con le prime due carte metti un’altra puntata uguale, prendi una carta sola e ti fermi.',
        'Dividi: con due carte dello stesso valore fai due mani, ognuna con la sua puntata. Se ne esce un’altra uguale puoi dividere ancora, fino a quattro mani.',
        'Due assi divisi ricevono una carta sola per uno. Un 21 fatto dopo una divisione non è un blackjack.',
      ],
    ],
    [
      'Il banco',
      [
        'Gioca per ultimo e non sceglie: con 16 o meno pesca, con 17 o più si ferma.',
        'Se la sua carta scoperta è un asso o un 10 guarda subito quella coperta. Se ha blackjack la mano finisce lì, e nessuno perde raddoppi o divisioni.',
      ],
    ],
    [
      'L’assicurazione',
      [
        'Se il banco mostra un asso si può puntare in più, metà della puntata, che abbia blackjack.',
        'Se ce l’ha l’assicurazione paga 2 a 1, se no è persa. Poi la mano continua.',
        'Se il blackjack paga 3 a 2, chi ne ha già uno può scegliere una vincita sicura pari alla puntata, invece di rischiare un pareggio.',
      ],
    ],
    [
      'Quanto si vince',
      [
        'Chi batte il banco vince quanto ha puntato. A pari punti la puntata torna indietro.',
        'Asso e una carta da 10 nelle prime due carte sono un blackjack: paga 3 a 2, cioè 150 su 100, e batte ogni altro 21.',
        'Se anche il banco ha blackjack è pari.',
      ],
    ],
    [
      'Chi vince',
      [
        'Dopo l’ultima mano vince chi ha più fiches. Quelle ricevute in prestito si tolgono. Se non resta niente a nessuno, vince il banco.',
      ],
    ],
  ],
  scelte: [
    { t: 'Al tavolo', s: 'Quanti giocano. Gli altri fanno il tifo dal telefono e poi entrano.' },
    { t: 'Quante mani', s: 'Finite le mani si contano le fiches.' },
    { t: 'Fiches a testa', s: 'Con quante si comincia. La puntata più piccola è sempre 10.' },
    {
      t: 'Chi le finisce',
      o: [
        ['Riparte', 'Riceve altre fiches una volta sola: metà di quelle iniziali, da restituire alla fine.'],
        ['È fuori', 'Guarda le mani che restano.'],
      ],
    },
    {
      t: 'Il banco con asso e 6',
      o: [
        ['Si ferma', 'Asso e 6 fanno 17, e a 17 il banco si ferma. È la regola dei casinò italiani.'],
        ['Pesca', 'Il banco prende un’altra carta: per chi gioca è un po’ più difficile.'],
      ],
    },
    {
      t: 'La seconda carta del banco',
      o: [
        ['Coperta', 'Sta sul tavolo dall’inizio, e con un asso o un 10 il banco la guarda subito.'],
        [
          'Alla fine',
          'Il banco la prende dopo di voi, come in molti casinò europei. Se fa blackjack si perdono anche raddoppi e divisioni.',
        ],
      ],
    },
    {
      t: 'Raddoppiare',
      o: [
        ['Sempre', 'Con qualunque coppia di carte, anche dopo una divisione.'],
        ['Con 9, 10 e 11', 'Solo se le prime due carte fanno 9, 10 o 11.'],
      ],
    },
    {
      t: 'Dividere',
      o: [
        ['Fino a 4 mani', 'Si può dividere fino a tre volte.'],
        ['Una volta', 'Si divide una volta sola per mano.'],
      ],
    },
    {
      t: 'Arrendersi',
      o: [
        ['No', 'La mano si gioca fino in fondo.'],
        ['Sì', 'Con le prime due carte si può lasciare la mano: metà puntata torna indietro.'],
      ],
    },
    {
      t: 'Il blackjack paga',
      o: [
        ['3 a 2', 'Con 100 puntati se ne vincono 150: è la regola classica.'],
        ['6 a 5', 'Con 100 puntati se ne vincono 120. Si trova in alcuni casinò e conviene solo al banco.'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per puntare e per ogni mossa. Se scade decide il computer.' },
  ],
  nostre: [
    'Le puntate sono multiple di 10 e non c’è un massimo: si può puntare tutto.',
    'Se il tempo finisce si punta come la mano prima; durante il turno, con 11 o meno si prende una carta e con di più ci si ferma.',
    'Se hanno sballato tutti il banco scopre la sua carta e non pesca.',
  ],
  fonte: [
    'Manuale tecnico del blackjack, Casinò di Venezia',
    'https://comune.venezia.it/sites/comune.venezia.it/files/documenti/Personale/BLACK%20JACK%20MANUALE%20TECNICO.pdf',
  ],
};
REGOLE.poker = {
  scopo: 'Vincere le fiches degli altri: con il punto più alto, o convincendoli a lasciare.',
  chi: 'Da 2 a 10 persone, ognuna per sé. È il Texas Hold’em, il poker dei tornei.',
  parti: [
    [
      'Prima di iniziare',
      [
        'Un mazzo di 52 carte francesi, senza jolly. Tutti partono con le stesse fiches, finte.',
        'La D sul tavolo indica il mazziere, estratto a sorte. A ogni mano passa a chi siede dopo, in senso orario.',
        'I due dopo il mazziere mettono i bui prima di vedere le carte: il piccolo buio e il grande buio, che è il doppio.',
        'Poi arrivano due carte a testa, solo sul telefono.',
      ],
    ],
    [
      'Le quattro puntate',
      [
        'Si punta quattro volte: con le due carte in mano, dopo le prime tre carte comuni (flop), dopo la quarta (turn) e dopo la quinta (river). Prima di ogni uscita una carta si scarta coperta.',
        'Al primo giro comincia chi siede dopo il grande buio, e il grande buio parla per ultimo: può rilanciare anche se tutti hanno solo visto. Negli altri giri comincia il primo dopo il mazziere.',
        'In due il mazziere mette il piccolo buio: parla per primo al primo giro e per ultimo negli altri.',
      ],
    ],
    [
      'Il turno',
      [
        'Per ogni mossa ci sono {tempo}.',
        'Check: se nessuno ha puntato resti senza mettere niente.',
        'Vedi: metti quanto basta per pareggiare la puntata più alta.',
        'Punta o rilancia: il rilancio deve essere almeno grande come l’ultimo. Se uno ha puntato 50 e un altro è salito a 120, il prossimo va almeno a 190.',
        'Lascia: butti le carte e perdi quello che hai già messo. Nessuno le vede.',
        'Il giro finisce quando tutti hanno parlato e messo la stessa cifra.',
      ],
    ],
    [
      'All in',
      [
        'Chi non ha abbastanza fiches può mettere tutte quelle che ha e restare in gioco fino alla fine.',
        'Da ognuno può vincere al massimo quanto ha messo lui. Il resto forma un piatto a parte, che si giocano gli altri.',
        'Un all in più piccolo di un rilancio intero non fa ripartire le puntate: chi ha già parlato può solo vedere o lasciare. Se però più all in insieme fanno un rilancio intero, può rilanciare di nuovo.',
        'La parte di puntata che nessuno ha visto torna indietro.',
        'Quando non si può più puntare, chi è rimasto scopre le carte e le comuni escono una dopo l’altra. In TV si legge quante probabilità ha ognuno.',
      ],
    ],
    [
      'I punti',
      [
        'Contano le cinque carte migliori tra le tue due e le cinque comuni. Puoi usarne due, una o nessuna delle tue.',
        'Dal più alto: scala reale (dal 10 all’asso dello stesso seme), scala colore, poker, full, colore, scala, tris, due coppie, coppia, carta alta.',
        'L’asso è la carta più alta, ma può stare anche prima del 2: asso, 2, 3, 4, 5 è la scala più bassa. Regina, re, asso, 2, 3 non è una scala.',
        'A parità di punto decidono le carte più alte, fino alla quinta. I semi valgono tutti uguale: se le cinque carte sono pari il piatto si divide.',
      ],
    ],
    [
      'Chi vince la mano',
      [
        'Se restano in due o più, scopre per primo chi ha puntato per ultimo nell’ultimo giro. Se nessuno ha puntato, il primo dopo il mazziere.',
        'Se tutti lasciano, chi resta prende il piatto senza mostrare le carte. Se vuole le mostra dal telefono.',
        'Se il piatto non si divide in parti uguali, le fiches che avanzano vanno una alla volta ai primi dopo il mazziere.',
      ],
    ],
    [
      'Chi vince',
      [
        'Con un numero di mani, chi ha più fiches alla fine, tolte quelle avute rientrando. Se no, chi resta da solo con tutte le fiches.',
      ],
    ],
  ],
  scelte: [
    { t: 'Al tavolo', s: 'Quanti giocano. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Quanto si gioca',
      o: [
        ['10 mani', 'Poi si contano le fiches.'],
        ['20 mani', 'Una partita più lunga.'],
        ['Fino all’ultimo', 'Come nei tornei: chi finisce le fiches esce, e vince chi le prende tutte.'],
      ],
    },
    { t: 'Fiches a testa', s: 'Con quante si comincia. Con meno fiches si arriva prima all’all in.' },
    {
      t: 'I bui',
      o: [
        ['Ogni 4 mani', 'Salgono in fretta: 10 e 20, poi 20 e 40, 30 e 60, 50 e 100, e così via.'],
        ['Ogni 8 mani', 'Salgono allo stesso modo, ma più piano.'],
        ['Fissi', 'Restano 10 e 20.'],
      ],
    },
    {
      t: 'Quanto si può puntare',
      o: [
        ['Senza limite', 'In ogni momento si possono mettere tutte le fiches (no limit).'],
        ['Il piatto', 'Al massimo quanto c’è nel piatto, contando quello che serve per vedere (pot limit).'],
        [
          'Limite fisso',
          'Si punta e si rilancia di un grande buio nei primi due giri e del doppio negli ultimi due. Al massimo una puntata e tre rilanci per giro, tranne quando si gioca in due.',
        ],
      ],
    },
    {
      t: 'Chi finisce le fiches',
      o: [
        [
          'Rientra',
          'Una volta sola, con le fiches dell’inizio. Alla fine si tolgono dal conto. Se si gioca fino all’ultimo si rientra solo nelle prime 8 mani, e non si toglie niente.',
        ],
        ['È fuori', 'Guarda come va a finire.'],
      ],
    },
    {
      t: 'L’ante',
      o: [
        ['No', 'Prima delle carte mettono fiches solo i due bui.'],
        ['Sì', 'Tutti mettono anche un quarto del grande buio. Non conta per vedere.'],
      ],
    },
    {
      t: 'Chi perde alla fine',
      o: [
        ['Può coprirle', 'Chi vede di avere perso non mostra le carte. Se qualcuno è all in si scoprono tutti.'],
        ['Le mostra', 'Chi arriva alla fine scopre sempre le carte.'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per ogni mossa. Se scade fai check, o lasci se c’è da mettere.' },
  ],
  nostre: [
    'La fiche più piccola è 5 e le puntate sono multiple di 5.',
    'Se puoi fare check il pulsante «Lascia» non c’è: buttare le carte non servirebbe a niente.',
    'Quando esce qualcuno il mazziere può restare un giro su un posto vuoto, come nei tornei: così nessuno salta o paga due volte il grande buio.',
    'Le fiches non si cambiano con tagli più grandi: la TV fa i conti da sola.',
  ],
  fonte: ['Regole dei direttori di torneo (TDA)', 'https://www.pokertda.com/view-poker-tda-rules/'],
};
REGOLE.burraco = {
  scopo: 'Fare più punti dell’altro lato, calando giochi da sette carte o più e finendo le proprie.',
  chi: 'In 2 uno contro uno, in 3 ognuno per sé fino al primo pozzetto, in 4 a coppie con il compagno di fronte.',
  parti: [
    [
      'Prima di iniziare',
      [
        'Due mazzi di carte francesi con i quattro jolly: 108 carte. Undici a testa, sul telefono.',
        'Si preparano due pozzetti coperti da undici carte. In 3 sono uno da diciotto e uno da undici.',
        'Il resto è il tallone, da cui si pesca. La prima carta scoperta comincia il monte degli scarti.',
        'Il mazziere è a sorte, poi passa a chi siede dopo. Comincia chi viene dopo il mazziere, in senso orario.',
      ],
    ],
    [
      'Il turno',
      [
        'Si pesca una carta dal tallone, oppure si prende tutto il monte.',
        'Poi si può calare, quanto si vuole: giochi nuovi, o carte da aggiungere ai giochi del proprio lato.',
        'Alla fine si scarta una carta sola. Si può scartare anche una matta.',
        'Se il monte era di una carta sola non si può riscartare quella, a meno di averne un’altra uguale.',
        'Il tempo è {tempo} con più di dieci carte in mano, contando quella pescata, tre quarti da quattro a dieci, metà con meno di quattro.',
      ],
    ],
    [
      'I giochi',
      [
        'Servono almeno tre carte: in fila dello stesso seme, oppure tutte dello stesso numero, di qualunque seme.',
        'Nella scala l’asso sta sotto il 2 o sopra il re, non tutti e due insieme.',
        'Lo stesso lato non può avere due giochi dello stesso numero. Due scale dello stesso seme sì, ma non si uniscono.',
        'Sui giochi degli altri non si mette niente.',
      ],
    ],
    [
      'Le matte',
      [
        'Sono matte i jolly e i 2, che si chiamano pinelle. Prendono il posto di una carta che manca, una sola per gioco.',
        'Il 2 al suo posto, sotto il 3 del suo seme, è una carta normale: non sporca il burraco, e nel gioco può starci anche una matta.',
        'Nella scala la matta che non serve sta in fondo, e si sposta se arriva una carta che lascia un buco. Se arriva la carta che sostituisce, torna in fondo.',
        'Una matta calata resta in quel gioco. Un gioco di sole matte non si può fare.',
      ],
    ],
    [
      'Il burraco',
      [
        'È un gioco di sette carte o più. Pulito se non ha matte, 200 punti. Sporco se ne ha una, 100 punti.',
        'Quanto vale si guarda alla fine: aggiungendo carte può cambiare.',
        'In TV si riconosce dalle carte di traverso: le ultime due se è pulito, l’ultima se è sporco.',
      ],
    ],
    [
      'Il pozzetto',
      [
        'Lo prende il primo di ogni lato che finisce le carte in mano. Ogni lato ne ha uno solo.',
        'Se le finisci senza scartare lo prendi e continui subito il turno. Se le finisci scartando lo usi dal turno dopo.',
        'Chi ha un compagno e lo prende scartando lo guarda quando ha scartato il compagno.',
        'In 3 il primo che finisce le carte prende quello da diciotto e gioca da solo. Gli altri due si uniscono e possono prendere quello da undici. I loro giochi si tengono tutti, anche se due sono dello stesso numero.',
      ],
    ],
    [
      'Chiudere',
      [
        'Servono tre cose: il pozzetto preso, almeno un burraco, e un’ultima carta da scartare che non sia una matta.',
        'Se il burraco manca, prima di scartare bisogna avere almeno due carte.',
        'Non si può chiudere prima che abbiano giocato tutti almeno una volta.',
        'La smazzata finisce anche quando nel tallone restano due carte: chi ha pescato la terzultima completa il turno. Se non chiude, il premio di chiusura non lo prende nessuno.',
      ],
    ],
    [
      'I punti',
      [
        'Burraco pulito 200, sporco 100, chiusura 100.',
        'Ogni carta calata vale: 30 punti il jolly, 20 il due, 15 l’asso, 10 dal re all’otto, 5 dal sette al tre.',
        'Le carte rimaste in mano si tolgono, con lo stesso valore, anche quelle di un pozzetto non ancora guardato. Chi non ha preso il pozzetto perde 100 punti.',
        'In 3 i due che hanno giocato insieme si dividono il punteggio a metà.',
      ],
    ],
    [
      'Chi vince',
      [
        'Chi ha più punti alla fine. A parità si gioca un’altra smazzata.',
        'In 3, se sono pari i due che hanno giocato insieme l’ultima smazzata, vincono tutti e due.',
      ],
    ],
  ],
  scelte: [
    { t: 'Al tavolo', s: 'In 2, in 3 o in 4. Gli altri fanno il tifo dal telefono e poi entrano.' },
    {
      t: 'Quanto si gioca',
      o: [
        ['Una smazzata', 'Si contano i punti e basta: dieci o quindici minuti.'],
        ['Due', 'Due smazzate, e i punti si sommano.'],
        ['A 1005', 'Più smazzate: vince chi ci arriva, contando a fine smazzata.'],
        ['A 2005', 'La partita classica, lunga.'],
      ],
    },
    {
      t: 'I burrachi',
      o: [
        ['Pulito e sporco', '200 e 100 punti.'],
        [
          'Come in gara',
          'Anche semipulito 150, con una matta e almeno sette carte in fila o uguali senza contarla. Super 250, otto carte uguali senza matta. Reale 300, tredici carte in scala senza matta.',
        ],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per un turno. Se scade il computer pesca e scarta, senza calare niente.' },
  ],
  nostre: [
    'Le carte calate si possono riprendere fino allo scarto, se nel frattempo non hai preso il pozzetto.',
    'Se per quattro turni di fila ci si scambia solo la carta del monte la smazzata finisce, senza premio di chiusura.',
    'In 5 e in 6 servirebbero tre mazzi: qui si gioca al massimo in 4.',
    'In 3 la metà si arrotonda ai 5 punti.',
  ],
  fonte: ['Codice di gara Fitab/FIBur', 'https://cru.unitn.it/sites/cru.unitn.it/files/6517/fitab_codice_gara_burraco_2017_.pdf'],
};
