// I regolamenti dei giochi di carte: li legge chi gioca, prima e durante la partita. REGOLE è dichiarato in js/testi/regole.js.
// I nomi delle scelte sono le stesse parole dei pulsanti in opz(): così il regolamento segna da solo quelle di questa volta.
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
    ['Punti', ['Asso 11, tre 10, re 4, cavallo 3, fante 2. Le altre carte non valgono niente.', 'I punti dei compagni si sommano.']],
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
    {
      t: 'Le carte in mano',
      o: [
        ['Sui telefoni', 'Ognuno vede solo le sue, sul suo telefono.'],
        ['Sulla TV', 'Solo se non c’è nessun telefono: si tiene premuto e gli altri si girano.'],
      ],
    },
    {
      t: 'Chi è senza telefono',
      o: [
        ['Su un telefono', 'Guarda le sue carte e gioca dal telefono di un altro, che glielo passa.'],
        ['Sulla TV', 'Tiene premuto sulla TV per vedere le sue carte, e gli altri si girano.'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per giocare una carta. Se scade, la sceglie il computer.' },
  ],
  nostre: ['Se il tempo finisce la carta la sceglie il computer, che gioca anche al posto di chi è in pausa.'],
  fonte: ['Briscola, pagat.com', 'https://www.pagat.com/it/aceten/briscola.html'],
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
        '+2: chi viene dopo pesca 2 carte e salta il turno.',
        'Cambia colore: si gioca su tutto e si sceglie il colore, anche quello che c’era già.',
        '+4: si sceglie il colore, chi viene dopo pesca 4 carte e salta il turno. Si può giocare solo senza carte del colore sul tavolo. Non conta se hai lo stesso numero, lo stesso simbolo o un altro jolly.',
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
      s: 'Nel regolamento non si risponde: si pesca. Se lo permettete, le carte si sommano e le pesca tutte chi non può rispondere.',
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
        ['Solo senza colore', 'Il gioco non lascia bluffare: si può giocare solo senza carte del colore.'],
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
        ['Deve giocare', 'Se ha una carta buona non può pescare.'],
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
        ['Anche fuori', 'Chi ha la stessa carta, stesso colore e stesso numero o simbolo, la gioca subito, e si continua da lì.'],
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
    {
      t: 'Le carte in mano',
      o: [
        ['Sui telefoni', 'Ognuno vede solo le sue, sul suo telefono.'],
        ['Sulla TV', 'Solo se non c’è nessun telefono: si tiene premuto e gli altri si girano.'],
      ],
    },
    {
      t: 'Chi è senza telefono',
      o: [
        ['Su un telefono', 'Guarda le sue carte e gioca dal telefono di un altro, che glielo passa.'],
        ['Sulla TV', 'Tiene premuto sulla TV per vedere le sue carte, e gli altri si girano.'],
      ],
    },
    { t: 'Tempo', s: 'Quanto c’è per giocare una carta. Se scade si pesca e si va avanti.' },
  ],
  nostre: ['«Uno!» si dice toccando il pulsante sul telefono, e nello stesso modo si scopre chi se l’è dimenticato.'],
  fonte: ['Foglio delle regole di UNO, Mattel', 'https://service.mattel.com/instruction_sheets/42885-0920_Uno_30th_Instr.pdf'],
};
