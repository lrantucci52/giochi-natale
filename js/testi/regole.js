// Il regolamento di ogni gioco, da leggere prima della partita e durante. REGOLE nasce in un file che si carica prima di questo.
// scopo che cosa si fa per vincere, chi quante persone, parti [titolo, [frasi]], scelte le varianti che si decidono prima:
// t il nome della scelta e il primo pezzo di ogni o sono le stesse parole dei pulsanti, s una spiegazione unica quando sono solo numeri;
// nostre dove siamo diversi dal regolamento ufficiale, fonte da dove viene. I giochi di carte stanno in regole-carte.js.

/* scelte uguali in tutti i giochi: valgono dove il gioco le ha */
REGOLE.comuni = {
  scelte: [
    { t: 'Difficoltà', o: [['Facile', 'per scaldarsi'], ['Media', 'serve pensarci un po’'], ['Difficile', 'per chi non ha paura di sbagliare']] },
    { t: 'Punti', o: [['In gara', 'i punti contano per la classifica della serata'], ['Per svago', 'la classifica non cambia']] },
    { t: 'Chi risponde', o: [['Tutti', 'ognuno risponde per sé'], ['Solo i capitani', 'risponde solo il telefono del capitano, per tutta la squadra. Nei quiz e nei numeri i compagni gli propongono la risposta dal loro']] },
    { t: 'Tono delle frasi', o: [['Soft', 'le può leggere anche la nonna'], ['Hard', 'sconce e scomode'], ['Tutte e due', 'un po’ e un po’']] },
    { t: 'Le frasi', o: [['Pronte', 'le propone la TV e si possono cambiare'], ['Inventate da voi', 'le inventate al momento. Se non vi viene niente, la TV suggerisce']] },
  ],
};

/* a squadre */
REGOLE.raffica = {
  scopo: 'Dare più risposte giuste degli altri, in otto domande e un tempo solo.',
  chi: 'Da 2 persone. Ognuno per sé, oppure a squadre da almeno 2.',
  parti: [
    ['Prima di iniziare', [
      'Fino a 8 persone si gioca ognuno per sé, da 9 in su a squadre. Potete cambiare.',
      'Serve almeno un telefono: domande e risposte le vede solo chi legge.',
    ]],
    ['La categoria', [
      'A ogni turno la TV mostra otto categorie. Chi è di turno ne sceglie una.',
      'Una categoria giocata non torna finché ce ne sono altre, e lascia il posto a una nuova.',
      'Ogni categoria ha otto domande, dalla più facile alla più difficile.',
    ]],
    ['Le domande', [
      'Legge un altro, estratto a caso. A squadre legge un avversario.',
      'C’è {tempo} per tutte e otto le domande, compreso il tempo di leggerle.',
      'Vale la prima risposta che si dice. A squadre possono parlare tutti: vale la prima che si sente.',
      'Chi legge tocca «Giusta» o «Sbagliata» e passa subito alla prossima. Basta che si capisca: il cognome da solo va bene, un errore di pronuncia anche.',
      'Con «passo» la domanda torna in fondo: si rifà se avanza tempo.',
      'Chi legge può rileggere, ma non aiutare. Il pubblico non suggerisce.',
      'Se chi legge sbaglia tasto tocca «Annulla l’ultima».',
    ]],
    ['Punti', [
      'Ogni risposta giusta è 1 punto. Quelle sbagliate e quelle rimaste non contano.',
      'A fine turno domande e risposte appaiono sulla TV. Se non siete d’accordo su una, toccatela e si corregge.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultimo turno. A pari punti sta davanti chi ha usato meno tempo.',
      'In classifica: 3 punti al primo, 2 al secondo, 1 al terzo. A squadre, 3 punti a ognuno della squadra che vince.',
    ]],
  ],
  scelte: [
    { t: 'Come si gioca', o: [['Ognuno per sé', 'risponde una persona alla volta'], ['A squadre', 'risponde tutta la squadra, legge un avversario']] },
    { t: 'Turni a testa', s: 'Quante categorie gioca ogni persona o squadra. Con «Consigliati» sono 3 se siete in due, 2 fino a cinque, 1 da sei in su. A squadre si contano le squadre.' },
    { t: 'Tempo', s: 'Quanto c’è per tutte e otto le domande.' },
    { t: 'Chi sceglie la categoria', o: [['Chi risponde', 'sceglie quella che sa meglio'], ['Chi legge', 'può scegliere la peggiore per voi']] },
    { t: 'Risposta sbagliata', o: [['Niente', 'non toglie punti'], ['1 in meno', 'ogni errore toglie 1 punto']] },
  ],
  nostre: ['È un gioco nostro: le regole le abbiamo scritte noi.'],
};
REGOLE.rovescio = {
  scopo: 'Dare la risposta sbagliata a più domande di fila degli altri.',
  chi: 'Da 2 persone, una alla volta.',
  parti: [
    ['Prima di iniziare', [
      'Si sceglie quanti rispondono: la TV li estrae a caso. Ognuno gioca una volta, con domande nuove.',
      'Serve almeno un telefono: domande e risposte le vede solo chi legge.',
    ]],
    ['Le domande', [
      'Legge un altro, estratto a caso. Dice la domanda e le due risposte: una è giusta, l’altra no.',
      'Chi risponde deve dire quella sbagliata.',
      'Chi legge tocca la risposta che sente. Verde va avanti, rossa si riparte.',
      'Vale la prima che si dice. Chi legge non aspetta: appena sente la risposta passa alla prossima.',
      'Se chi legge sbaglia tasto tocca «Annulla l’ultima».',
    ]],
    ['Se dici quella giusta', [
      'Riparti dalla prima domanda, e il tempo continua a scorrere.',
      'Le domande sono le stesse, nello stesso ordine.',
    ]],
    ['Fine del turno', [
      'Il turno finisce quando sbagliate tutte le domande di fila, o quando scade il tempo: 21 domande in 150 secondi.',
    ]],
    ['Chi vince', [
      'Chi ha la fila più lunga. Se è uguale, sta davanti chi ci è arrivato in meno tempo.',
      'In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Quanti rispondono', s: 'Quante persone fanno il loro turno. Gli altri leggono e guardano.' },
    { t: 'Domande di fila', o: [['21', 'in 150 secondi, come in TV'], ['15', 'in 110 secondi'], ['10', 'in 70 secondi']] },
  ],
  nostre: ['È come il gioco finale di «Avanti un altro!». In TV gioca una persona sola e finito il tempo il premio scende: qui si gioca tutti, e conta la fila più lunga.'],
  fonte: ['Avanti un altro!, Wikipedia', 'https://en.wikipedia.org/wiki/Avanti_un_altro!'],
};
REGOLE.tabu = {
  scopo: 'Far indovinare alla propria squadra più parole degli altri, senza mai dire quelle vietate.',
  chi: 'Da 4 persone, in 2 o più squadre da almeno 2.',
  parti: [
    ['Prima di iniziare', [
      'Si fanno le squadre.',
      'Serve almeno un telefono: la carta non appare mai sulla TV.',
    ]],
    ['Il turno', [
      'Le squadre giocano una alla volta, e ogni volta parla una persona diversa.',
      'Chi parla vede sul telefono una parola e cinque parole vietate. La sua squadra ha {tempo} per indovinarne il più possibile.',
      'Si può tentare quante volte si vuole: sbagliare non costa niente.',
      'Le altre squadre vedono la stessa carta. Se a chi parla scappa qualcosa di vietato premono «Taboo!», e si passa alla carta dopo.',
      'Una parola troppo difficile si può saltare con «Passo».',
    ]],
    ['Che cosa non si può fare', [
      'Dire la parola da indovinare o una delle cinque vietate, neanche a pezzi o tradotte.',
      'Dire un parente: se la carta è «sposa», non vale nemmeno «sposarsi».',
      'Dire «fa rima con» o «comincia per», usare sigle o iniziali.',
      'Fare gesti, indicare oggetti o fare rumori con la bocca. Cantare invece si può.',
    ]],
    ['Punti', [
      'Parola indovinata: 1 punto a voi. Taboo: 1 punto a ognuna delle altre squadre. Il passo non costa niente, se non avete scelto diverso.',
      'Quando il tempo finisce si chiede dell’ultima carta, perché può essere stata indovinata allo scadere. Indovinata: 1 punto a voi. Non indovinata: niente, e non conta come passo. Se è scappata una parola vietata è Taboo.',
      'A fine turno le carte appaiono sulla TV. Se non siete d’accordo su una, toccatela e si corregge.',
    ]],
    ['Chi vince', [
      'La squadra con più punti dopo l’ultimo turno. Se in testa sono pari, un turno di spareggio a testa: fate parlare il più bravo. Ancora pari: vincono insieme.',
      'In classifica: 3 punti a ognuno della squadra che vince.',
    ]],
  ],
  scelte: [
    { t: 'Turni per squadra', s: 'Quante volte gioca ogni squadra. Con «Tutti» ognuno parla almeno una volta, come nella scatola, ma mai più di 6 turni a squadra.' },
    { t: 'Taboo e passo', o: [['Punto agli altri', 'ogni Taboo dà 1 punto a ogni altra squadra, il passo è gratis'], ['Anche il passo', 'ogni Taboo e ogni passo danno 1 punto a ogni altra squadra, come nella scatola'], ['1 in meno', 'il Taboo toglie 1 punto a voi, il passo è gratis']] },
    { t: 'Passo', o: [['Nessuno', 'le parole non si saltano'], ['3', 'al massimo 3 per turno'], ['5', 'al massimo 5 per turno'], ['Senza limite', 'si salta quanto si vuole']] },
    { t: 'Tempo', s: 'Quanto dura un turno.' },
  ],
  nostre: [
    'Nella scatola i passo sono senza limite, ma ognuno regala un punto agli altri. Qui di solito sono gratis, e al massimo 3 per turno: si può cambiare.',
  ],
  fonte: ['Taboo, regolamento del gioco in scatola', 'https://officialgamerules.org/game-rules/taboo/'],
};
REGOLE.ovvia = {
  scopo: 'Dire le risposte che darebbero tutti: più una risposta è comune, più punti vale.',
  chi: 'Da 5 persone: uno presenta, gli altri in 2 o più squadre da almeno 2.',
  parti: [
    ['Prima di iniziare', [
      'Si fanno le squadre e si sceglie chi presenta. Legge le domande, giudica le risposte e non gioca.',
      'Chi presenta deve avere il telefono: la lista delle risposte appare solo lì.',
      'La TV mostra l’ordine in cui si risponde.',
    ]],
    ['La sfida', [
      'Uno per squadra, a turno. Chi presenta legge la domanda, e chi preme per primo il pulsante risponde. Vale premere anche prima che finisca di leggere.',
      'Se dice la prima risposta della lista vince subito. Se no risponde anche l’altro: vince chi è più in alto.',
      'Se sbagliano tutti e due provano quelli dopo, e vince il primo che ne trova una.',
      'Chi vince sceglie se far giocare la sua squadra o passare agli altri.',
    ]],
    ['Il turno', [
      'Risponde uno alla volta, ad alta voce, in {tempo}. I compagni non suggeriscono.',
      'Se la risposta c’è si scopre, e i suoi punti vanno in palio. Se non c’è, o il tempo è finito, è un errore.',
      'Chi le trova tutte prende i punti in palio.',
      'Al terzo errore l’altra squadra si mette d’accordo, con il doppio del tempo, e dice una risposta sola. Se c’è, ruba tutto. Se no i punti restano a chi giocava.',
      'La risposta che ruba non aggiunge punti.',
    ]],
    ['Quando una risposta vale', [
      'Decide chi presenta, non il sito. Vale se vuol dire la stessa cosa, anche con altre parole: sul telefono ci sono dei suggerimenti.',
      'Conta la prima cosa detta. Un errore di chi presenta si toglie con «Annulla l’ultima».',
    ]],
    ['Punti', [
      'Le prime due domande valgono i punti scritti, la terza il doppio, dalla quarta in poi il triplo.',
      'Vince la prima squadra che arriva al traguardo. In classifica: 3 punti a ognuno.',
    ]],
    ['La finale', [
      'Se vuole, chi ha vinto gioca la finale: due persone, le stesse cinque domande, 200 punti in due.',
      'Il primo ha 30 secondi. Il secondo intanto è fuori dalla stanza, poi ha 35 secondi e non può ripetere una risposta già data: se succede ne dice un’altra.',
      'Con «Passo» la domanda torna alla fine, se resta tempo.',
      'Se ci riescono, altri 2 punti in classifica a ognuno della squadra.',
    ]],
    ['Da dove vengono le classifiche', [
      'Sotto la domanda c’è scritto. Se viene da uno studio, alla fine il nome diventa il link per leggerlo. Le altre le abbiamo scritte noi.',
    ]],
  ],
  scelte: [
    { t: 'Si vince a', s: 'Il traguardo in punti.', o: [['200', 'tre o quattro domande'], ['300', 'quattro o cinque'], ['500', 'cinque o sei']] },
    { t: 'Domande', o: [['Tutte', 'una da uno studio e una nostra, a turno'], ['Solo studi', 'tutte da studi veri, con il link']] },
    { t: 'Tempo', s: 'Quanto si può pensare prima di rispondere. Il tempo non decide da solo: decide chi presenta.' },
  ],
  nostre: [
    'In TV le squadre sono due, da cinque persone. Qui possono essere di più: si ruba a turno.',
    'In TV la finale dà 20 secondi al primo e 25 al secondo. Qui 30 e 35, perché chi presenta deve anche segnare.',
    'Se le percentuali di uno studio insieme passano 100, le abbiamo ridotte in proporzione.',
  ],
  fonte: ['Regole del programma a cui ci ispiriamo', 'https://en.wikipedia.org/wiki/Family_Feud'],
};
REGOLE.sintonia = {
  scopo: 'Portare la lancetta sul bersaglio nascosto, capendo che cosa aveva in testa chi ha dato l’indizio.',
  chi: 'A squadre da 4 persone, in 2 o più squadre da almeno 2. Tutti insieme da 2 persone.',
  parti: [
    ['Prima di iniziare', [
      'Si fanno le squadre. Quale comincia lo decide il caso: parte da 0 punti, le altre da 1.',
      'Il bersaglio lo vede solo chi dà l’indizio, sul suo telefono: nessuno deve stare di spalle alla TV.',
      'Senza telefoni, o se lo scegliete prima di iniziare, il bersaglio appare sulla TV per 8 secondi mentre gli altri si girano. Poi si copre e tutti tornano a guardare.',
      'Quegli 8 secondi si possono cambiare o togliere. Senza tempo il bersaglio lo copre chi dà l’indizio, quando è pronto.',
    ]],
    ['L’indizio', [
      'A ogni turno, in ogni squadra, l’indizio lo dà una persona diversa. La propone il gioco, ma prima di cominciare un compagno può toccare «Lo do io l’indizio» sul telefono, oppure si cambia dalla TV.',
      'Appaiono due coppie di estremi, per esempio «Sopravvalutato» e «Sottovalutato». Ne sceglie una e la coppia va sulla TV. Se non gli piacciono, una volta può averne altre due.',
      'Solo dopo vede il bersaglio: uno spicchio largo in un punto qualunque tra i due estremi.',
      'Dà un indizio che stia proprio lì in mezzo. Può scriverlo, e resta sulla TV, oppure dirlo a voce.',
      'Dopo l’indizio non dice e non fa capire più niente: né parole, né gesti, né facce.',
    ]],
    ['Come deve essere l’indizio', [
      'Un’idea sola. «La pizza» va bene, «la pizza, ma fredda e di ieri» no.',
      'Deve parlare di quello che dice la coppia: niente doppi sensi per aggirarla.',
      'Niente parole della coppia, né loro parenti o sinonimi.',
      'Niente numeri, percentuali o ore. Vanno bene solo se fanno parte di un nome, come «Blink-182».',
      'Deve esistere: non si inventa sul momento. Film, libri e personaggi vanno bene.',
      'Meglio se è corto, al massimo cinque parole, e senza «quasi», «molto» o «un po’».',
      'Se l’indizio non vale, o scappa qualcosa di troppo, sulla TV si apre «⋯» e si tocca «L’indizio non vale»: stessa persona, coppia e bersaglio nuovi.',
    ]],
    ['La lancetta', [
      'La squadra ne parla ad alta voce, per {tempo}. Vietato indicare il punto con numeri o percentuali: si dice «più in qua», «ancora un po’».',
      'Tutti i compagni la possono spostare dal telefono, uno alla volta, e sulla TV si muove in diretta. Senza telefoni si trascina sulla TV.',
      'Quando siete d’accordo toccate «Fermiamola qui». Avete 3 secondi per ripensarci: basta spostarla di nuovo.',
      'Se avete scelto un tempo e finisce, la lancetta resta dov’è.',
    ]],
    ['Sinistra o destra', [
      'Ogni altra squadra dice se il centro del bersaglio è più a sinistra o più a destra della lancetta.',
      'Vale una risposta per squadra, e si può cambiare finché non si scopre.',
      'Con due squadre la risposta si vede sulla TV. Da tre in su si vede solo chi ha già scelto, così nessuno copia.',
    ]],
    ['Punti', [
      'Chi ha dato l’indizio scopre il bersaglio. La squadra prende i punti dello spicchio dov’è la lancetta: 4 al centro, 3 accanto, 2 ai bordi, 0 fuori.',
      'Se la punta della lancetta tocca due spicchi vale il più alto. Lo spicchio preso resta acceso, e i punti sono scritti sul perno.',
      'Le altre squadre prendono 1 punto a testa se il lato era giusto. Se la lancetta è nel centro non prendono niente.',
      '**Rimonta:** se fate 4 punti e siete ancora dietro alla prima, giocate subito un altro turno. L’indizio lo dà un’altra persona.',
    ]],
    ['Chi vince', [
      'La partita finisce appena una squadra arriva a 10 punti, o a quelli che avete scelto. Vince chi ne ha di più.',
      'Se in testa siete pari, spareggio: un turno a testa solo tra le squadre pari, e si contano anche i punti di sinistra o destra. Se siete ancora pari si ripete.',
      'In classifica: 3 punti a ognuno della squadra che vince.',
    ]],
    ['Tutti insieme', [
      'Una squadra sola contro il bersaglio: uno dà l’indizio, tutti gli altri spostano la lancetta. In due o tre si gioca sempre così.',
      'Si giocano 7 coppie, o quante ne avete scelte. Il centro, segnato con la stella, vale 3 punti invece di 4 ma aggiunge una coppia da giocare.',
      'Non c’è sinistra o destra. Alla fine la TV dice quanto siete in sintonia, e la classifica della serata non cambia.',
    ]],
  ],
  scelte: [
    { t: 'Come si gioca', o: [['A squadre', 'due o più squadre, una contro l’altra'], ['Tutti insieme', 'una squadra sola che fa più punti possibile']] },
    { t: 'Si vince a', s: 'Quanti punti servono per finire la partita: 10 è la regola ufficiale, 5 per una partita veloce, 15 per una lunga.' },
    { t: 'Quante coppie', s: 'Solo giocando tutti insieme: quante coppie si giocano. 7 è la regola ufficiale.' },
    { t: 'Sinistra o destra', o: [['Sì', 'le altre squadre scelgono da che parte è il centro, per 1 punto'], ['No', 'le altre squadre guardano e basta']] },
    { t: 'Dove si vede il bersaglio', o: [['Sul telefono', 'solo su quello di chi dà l’indizio, e nessuno si gira'], ['Sulla TV', 'per qualche secondo, mentre gli altri si girano, poi si copre']] },
    { t: 'Quanto resta scoperto', s: 'Solo quando il bersaglio si vede sulla TV: 5, 8 o 15 secondi, oppure senza tempo, e lo copre chi dà l’indizio quando è pronto.' },
    { t: 'Rimonta', o: [['Sì', 'chi fa centro e resta dietro gioca subito un altro turno'], ['No', 'un turno a testa, sempre']] },
    { t: 'Bersaglio', o: [['Largo', 'più facile da prendere'], ['Normale', 'la misura di sempre'], ['Stretto', 'per chi si conosce bene']] },
    { t: 'Tempo', s: 'Quanto può parlarne la squadra prima di fermare la lancetta. Di partenza non c’è limite, come nel gioco ufficiale.' },
  ],
  nostre: [
    'Il gioco ufficiale è per due squadre. Con tre o più ogni squadra dice sinistra o destra per conto suo, e la rimonta vale per chi è dietro alla prima.',
    'Prima di fermarsi la lancetta aspetta 3 secondi.',
    'Nella scatola il bersaglio sta dietro uno sportello: qui sta sul telefono, o appare sulla TV per pochi secondi.',
    'Coppie, nome e disegno sono nostri.',
  ],
  fonte: ['Regolamento ufficiale di Wavelength', 'https://www.buffalolib.org/sites/default/files/gaming-unplugged/inst/Wavelength%20Instructions.pdf'],
};
REGOLE.mimi = {
  scopo: 'Far indovinare le parole alla propria squadra usando solo il corpo.',
  chi: 'Da 4 persone, in 2 o più squadre da almeno 2.',
  parti: [
    ['Prima di iniziare', [
      'Si fanno le squadre. Quale comincia lo decide il caso.',
      'Si sceglie se giocare con il timer o con il cronometro, e quanto tempo dare a ogni turno: adesso {tempo}.',
      'Serve almeno un telefono: la parola non appare mai sulla TV.',
    ]],
    ['Il turno', [
      'Le squadre giocano una alla volta, e ogni volta mima una persona diversa.',
      'Chi mima vede la parola sul telefono. La vedono anche le altre squadre, che controllano.',
      'I compagni dicono tutto quello che viene in mente: sbagliare non costa niente. Le altre squadre non suggeriscono.',
      'Bisogna dire la parola giusta. Se la frase è lunga basta il senso con le parole principali, ma i titoli di film e serie vanno detti interi.',
      '«Indovinata» la può toccare chi mima, una squadra che controlla, o chi è al computer.',
      'Una parola troppo difficile si può saltare con «Passo». Il tempo non si ferma.',
    ]],
    ['Con il timer', [
      'Appena una parola è indovinata ne arriva un’altra, finché non finisce il tempo.',
      'Ogni parola indovinata è 1 punto.',
      'Quando il tempo finisce si chiede dell’ultima parola: se l’avete detta allo scadere vale 1 punto, se no niente.',
      'A fine turno le parole appaiono sulla TV. Se non siete d’accordo su una, toccatela e si corregge.',
    ]],
    ['Con il cronometro', [
      'In ogni turno si indovina una parola sola. Il cronometro parte dopo il 3, 2, 1 e si ferma quando la dite.',
      'Si segna il tempo che ci avete messo. Se arrivate al tempo massimo senza indovinare, si segna quello.',
      'Se la parola non era valida, a fine turno si tocca «Non era valida» e si segna il tempo massimo.',
      'I tempi di tutti i turni si sommano.',
    ]],
    ['Che cosa non si può fare', [
      'Parlare, o muovere le labbra per far leggere la parola.',
      'Fare versi e rumori, se non li avete permessi nelle scelte.',
      'Indicare o usare oggetti e persone della stanza.',
      'Disegnare lettere nell’aria o fare lo spelling con le dita.',
      'Se succede, chi controlla tocca «Non vale»: la parola è annullata, non dà punti e ne arriva un’altra. Il tempo non si ferma.',
    ]],
    ['I gesti che si possono usare', [
      'Quante parole sono: si alzano le dita. Poi si alzano di nuovo per dire quale si sta mimando.',
      'Quante sillabe: le dita appoggiate sull’avambraccio.',
      'Film: si gira la manovella di una cinepresa. Serie: si disegna un rettangolo con gli indici.',
      'Assomiglia a, o fa rima con: si tocca l’orecchio.',
      'Parola corta: indice e pollice vicini. Ci siete quasi: la mano fa segno di venire avanti.',
      'Giusto: un dito sul naso e l’altro verso chi l’ha detto.',
    ]],
    ['Chi vince', [
      'Con il timer la squadra con più punti. Con il cronometro quella che in tutto ci ha messo meno.',
      'Se in testa sono pari, un turno di spareggio a testa: chi mima lo potete cambiare. Ancora pari: vincono insieme.',
      'In classifica: 3 punti a ognuno della squadra che vince.',
    ]],
  ],
  scelte: [
    { t: 'Timer o cronometro', o: [['Timer', 'più parole possibili prima che finisca il tempo'], ['Cronometro', 'una parola a turno, e vince chi ci mette meno']] },
    { t: 'Turni per squadra', s: 'Quante volte gioca ogni squadra. Con «Tutti» ognuno mima una volta, fino a 6 turni a squadra. Se le squadre non sono pari, in quella più piccola qualcuno mima di nuovo.' },
    { t: 'Passo', o: [['Nessuno', 'le parole non si saltano'], ['3', 'al massimo 3 per turno'], ['5', 'al massimo 5 per turno'], ['Senza limite', 'si salta quanto si vuole']] },
    { t: 'Rumori', o: [['Vietati', 'bocca chiusa, si usa solo il corpo'], ['Permessi', 'si possono fare versi e rumori, ma mai parole']] },
    { t: 'Categorie', s: 'Che cosa si mima. Con «Un po’ di tutto» si mescolano tutte.' },
    { t: 'Tempo', s: 'Con il timer, quanto dura un turno. Con il cronometro, quanto avete al massimo per una parola.' },
  ],
  nostre: [
    'Nel gioco classico le parole le scrivono gli avversari sui bigliettini. Qui le sceglie il sito.',
    'Di solito si può passare una volta sola per turno. Qui 3: si può cambiare.',
  ],
  fonte: ['Mimi (Charades), regole del gioco classico', 'https://cs.umd.edu/~nau/misc/charades.html'],
};
REGOLE.intesa = {
  scopo: 'In due si costruisce una frase, una parola a testa, per far indovinare la parola al terzo.',
  chi: 'Terzetti: servono almeno 3 persone. Con le squadre, almeno 3 per squadra.',
  parti: [
    ['Prima di iniziare', [
      'Due suggeriscono e uno indovina. Chi suggerisce vede la parola sul telefono: ne basta uno in due.',
    ]],
    ['Il turno', [
      'Chi suggerisce dice **una parola a testa**, alternandosi, e insieme costruisce una frase. Per esempio, per «neve»: «Cade», «bianca», «dal», «cielo».',
      'Chi indovina ha sul telefono solo un pulsante grande, «Stop»: lo preme quando la sa. Il tempo si ferma e ha 3 secondi per rispondere, contati sulla TV: vale la prima cosa che dice, e se non dice niente vale come sbagliata.',
      'Chi suggerisce segna se è giusta o sbagliata. Poi arriva una parola nuova e il tempo riparte da dove era.',
      'Stop toccato per sbaglio? Si riprende con la stessa parola, e il tempo riparte.',
      'Con «Passo» si cambia parola. Ce l’ha sul telefono chi suggerisce, e si può toccare anche sulla TV.',
    ]],
    ['Che cosa non si può fare', [
      'Dire la parola, un suo pezzo o una sua variante, neanche in un’altra lingua: vale come risposta sbagliata.',
      'Dire due parole di fila, o aiutarsi con i gesti. Con l’apostrofo vale come una parola sola: «cos’è».',
    ]],
    ['Punti', [
      'Giusta: 1 punto in più. Sbagliata: 1 punto in meno, ma mai sotto zero. Passo: niente.',
      'Quando il tempo finisce si chiede dell’ultima parola: se è stata detta allo scadere è giusta, se non l’ha indovinata non si toglie niente.',
      'A fine turno sulla TV ci sono tutte le parole uscite: se una è segnata male, toccatela e si corregge.',
    ]],
    ['Chi vince', [
      'Il terzetto con più punti quando chiudete la partita. In classifica: 3 punti a testa.',
    ]],
  ],
  scelte: [
    { t: 'Tempo di ogni turno', o: [['45 s', 'turno veloce'], ['60 s', 'più o meno come in TV'], ['90 s', 'turno lungo'], ['Senza tempo', 'il turno finisce quando lo fermate voi']] },
    { t: 'Passo', o: [['Nessuno', 'le parole non si saltano'], ['3', 'al massimo 3 per turno, come in TV'], ['5', 'al massimo 5 per turno'], ['Senza limite', 'si salta quanto si vuole']] },
    { t: 'Raddoppio', o: [['No', 'ogni parola vale 1 punto'], ['Sì', 'due volte per turno chi indovina può raddoppiare la parola dopo, senza vederla: giusta 2 punti in più, sbagliata 2 in meno, come in TV. Se la passate, il raddoppio è perso']] },
  ],
  nostre: ['In TV il tempo dipende da come è andato il gioco prima. Qui lo scegliete voi.'],
  fonte: ['Reazione a catena, le regole raccontate da Un due tre', 'https://unduetre.altervista.org/reazione-a-catena-le-novita-delledizione-2024-condotta-da-pino-insegno/'],
};
REGOLE.chi = {
  scopo: 'Scoprire il personaggio segreto degli altri prima che loro scoprano il vostro.',
  chi: 'Da 2 a 4, squadre o persone. Per ogni squadra sceglie e risponde il capitano.',
  parti: [
    ['Prima di iniziare', [
      'La TV mostra 50 personaggi. Ogni capitano ne sceglie uno in segreto, dal telefono. Ne basta uno in tutto: ve lo passate.',
      'Poi sulla scacchiera ne restano meno, uguali per tutti: dentro ci sono anche quelli scelti.',
      'Ognuno deve scoprire il personaggio della squadra che gioca dopo. L’ultima scopre quello della prima.',
    ]],
    ['Il turno', [
      'Si fa **una** domanda da sì o no: «È una donna?», «È ancora in vita?».',
      'Gli altri rispondono la verità. Poi si abbassano i personaggi esclusi e tocca alla squadra dopo.',
      'Se alla domanda non si può rispondere sì o no, se ne fa un’altra.',
      'Invece della domanda si può tentare il nome. Attenti: chi sbaglia ha perso, se non avete scelto diverso. Se resta in gioco una squadra sola, vince lei.',
    ]],
    ['Chi vince', [
      'Chi indovina il nome per primo. La partita finisce lì: gli altri non hanno un altro turno.',
      'In classifica: 3 punti a chi vince.',
    ]],
  ],
  scelte: [
    { t: 'Personaggi', o: [['Tutti', 'persone reali e inventate'], ['Persone reali', 'solo gente vera'], ['Inventati', 'film, serie, fumetti e cartoni'], ['Solo italiani', 'solo personaggi italiani']] },
    { t: 'Sulla scacchiera', s: 'Quanti personaggi restano in gioco. Più sono, più dura.' },
    { t: 'Se sbagli il nome', o: [['Hai perso', 'siete fuori, come nella scatola. Se gli altri continuano, rispondete ancora sul vostro personaggio'], ['Salti un turno', 'e poi si continua']] },
  ],
  nostre: [
    'Nella scatola il personaggio si pesca e si gioca in due. Qui lo scegliete voi e si gioca fino in quattro.',
  ],
  fonte: ['Indovina chi? (Guess Who?), regolamento del gioco in scatola', 'https://officialgamerules.org/game-rules/guess-who/'],
};
REGOLE.navale = {
  scopo: 'Affondare tutta la flotta degli altri prima che affondino la vostra.',
  chi: 'Da 2 a 4, squadre o persone. Per ogni squadra gioca il telefono del capitano.',
  parti: [
    ['Prima di iniziare', [
      'Ognuno ha cinque navi: portaerei da 5 caselle, corazzata da 4, incrociatore da 3, sottomarino da 3 e cacciatorpediniere da 2.',
      'Il capitano le mette sul mare dal telefono, in segreto: in orizzontale o in verticale, mai storte e mai una sopra l’altra. A partita iniziata non si spostano più.',
      'Ognuno spara alla squadra che gioca dopo. L’ultima spara alla prima.',
    ]],
    ['Il turno', [
      'Si sceglie una casella, per esempio C4, entro {tempo}. Se il tempo finisce, il colpo parte a caso.',
      '**Colpito:** c’è una nave, e si tira ancora. Si continua finché non si sbaglia.',
      '**Acqua:** non c’è niente. Il turno passa.',
      '**Affondata:** la nave è stata colpita in tutte le sue caselle, e si vede intera. Anche qui si tira ancora. Chi perde la nave fa una mini penitenza.',
    ]],
    ['Chi vince', [
      'Vince subito chi affonda per primo tutte e cinque le navi.',
      'In classifica: 3 punti a chi vince.',
    ]],
  ],
  scelte: [
    { t: 'Quanto lunga?', o: [['Veloce, 8 × 8', 'mare piccolo, si colpisce più spesso'], ['Classica, 10 × 10', 'il mare di sempre']] },
    { t: 'I tiri', o: [['Finché colpisce', 'chi colpisce tira ancora, finché non fa acqua'], ['Uno', 'uno a testa, colpito o no, come nella scatola'], ['A salve', 'ogni turno tanti tiri quante navi avete ancora a galla: è una variante ufficiale']] },
    { t: 'Le navi', o: [['Possono toccarsi', 'si possono mettere anche attaccate, come nella scatola'], ['Non si toccano', 'come su carta: tra due navi c’è almeno una casella di mare. Di spigolo possono stare vicine']] },
    { t: 'Tempo', s: 'Quanto c’è per scegliere dove sparare.' },
  ],
  nostre: [
    'Nella scatola si tira una volta a testa. Qui di partenza chi colpisce continua: si può cambiare prima di iniziare.',
    'Nella scatola si gioca in due. Qui fino in quattro, e ognuno spara a quello dopo. Di solito il mare è 8 × 8, per fare prima; nella scatola è 10 × 10.',
  ],
  fonte: ['Battaglia navale', 'https://it.wikipedia.org/wiki/Battaglia_navale_(gioco)'],
};
REGOLE.tris = {
  scopo: 'Mettere tre dei propri segni in fila prima dell’altro.',
  chi: 'In 2, persone o squadre. Per la squadra gioca il telefono del capitano.',
  parti: [
    ['Il turno', [
      'Il campo ha 9 caselle. A turno si mette un segno in una casella libera, entro {tempo}. Se il tempo finisce, la casella esce a caso.',
      'Vince il tris chi ne mette tre in fila: in orizzontale, in verticale o in diagonale.',
      'Se le caselle finiscono senza un tris è pareggio: non conta e si rigioca.',
      'A ogni tris comincia l’altro.',
    ]],
    ['Chi vince', [
      'Chi vince per primo abbastanza tris: dipende da quanto avete scelto di giocare. In classifica: 2 punti.',
    ]],
  ],
  scelte: [
    { t: 'Quanto si gioca', o: [['Al meglio di 3', 'servono 2 tris'], ['Di 5', 'ne servono 3'], ['Di 7', 'ne servono 4'], ['Senza fine', 'si chiude quando volete, e vince chi è avanti']] },
    { t: 'Come si gioca', o: [['Classico', 'il tris di sempre'], ['Solo tre segni', 'ognuno ne tiene tre: quando mette il quarto sparisce il suo più vecchio, che si vede sbiadito. Così non si pareggia mai']] },
    { t: 'Tempo', s: 'Quanto c’è per fare la mossa.' },
  ],
};

/* quiz */
REGOLE.sapientoni = {
  scopo: 'Rispondere alle domande del tabellone e arrivare alla fine con più punti degli altri.',
  chi: 'Da 2 a 8 squadre, o fino a 30 persone ognuna per sé.',
  parti: [
    ['Il tabellone', [
      'Ogni colonna è una categoria. Le caselle valgono da 100 a 500: più valgono, più la domanda è difficile.',
      'L’ordine di gioco esce a caso.',
    ]],
    ['A turno', [
      'Chi è di turno sceglie una casella dal telefono e risponde a voce entro {tempo}. Risponde solo lui, o la sua squadra: gli altri zitti.',
      'Poi appare la risposta, e chi gioca dopo dice dal telefono se era giusta.',
      'Tocca al prossimo, che sceglie tra le caselle rimaste.',
      'Quando non ne restano abbastanza per un giro intero si va alla finale. Quelle che avanzano non si giocano.',
    ]],
    ['Se vale chi si prenota', [
      'Un presentatore, che non gioca, vede la risposta e decide.',
      'Letta la domanda, risponde chi preme per primo il pulsante sul telefono: conta quando si tocca, non la velocità della rete. Se sbaglia tocca al secondo, e lui non può riprovare.',
      'Chi risponde giusto sceglie la casella dopo.',
    ]],
    ['Doppio rischio', [
      'Una casella lo nasconde, e risponde solo chi l’ha aperta.',
      'Prima della domanda decide quanto puntare: da 1 a tutti i suoi punti, o fino a 500 se ne ha meno. Giusta li prende, sbagliata li perde.',
    ]],
    ['La finale', [
      'Una domanda uguale per tutti. Prima ognuno punta in segreto una parte dei suoi punti; chi è a zero o sotto può puntare fino a 300.',
      'Poi ci sono 45 secondi per scrivere la risposta. Giusta: la puntata si aggiunge. Sbagliata: si toglie.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo la finale. In classifica: 3 punti al primo e 1 al secondo. Se in testa sono pari c’è lo spareggio: una domanda secca, e vale il primo che si prenota. Se sbaglia se ne fa un’altra.',
    ]],
  ],
  scelte: [
    { t: 'Come si risponde', o: [['A turno', 'chi sceglie la casella risponde, poi tocca a un altro'], ['Chi si prenota', 'vale il primo che tocca, come in TV. Serve un presentatore'], ['Solo chi comanda', 'si gioca a turno, ma sceglie e segna tutto chi comanda']] },
    { t: 'Chi dà l’ok', o: [['Gli avversari', 'a turno: quando appare la risposta decide chi gioca dopo'], ['Chi risponde', 'a turno: lo dice chi ha risposto, e ci si fida']] },
    { t: 'Se sbagli', o: [['Perdi i punti', 'una domanda da 300 sbagliata toglie 300, come in TV'], ['Non perdi niente', 'si tenta senza paura. Il Doppio rischio vale il doppio e basta, e si rischia solo nella finale']] },
    { t: 'Quali categorie?', o: [['Da 3 a 6, scelte da voi', 'una per colonna'], ['Tutte insieme', 'ogni casella è di una categoria diversa, a sorpresa']] },
    { t: 'Come si gioca', o: [['5 domande per categoria', 'da 100 a 500'], ['Veloce, 3 domande', 'da 100, 300 e 500'], ['25 domande', 'da 100 a 500'], ['Veloce, 15 domande', 'da 100, 300 e 500']] },
    { t: 'Tempo', s: 'Quanto c’è per rispondere. Se vale chi si prenota, parte quando uno si prenota.' },
  ],
  nostre: [
    'In TV si risponde con una domanda («Chi è…?») e vale sempre chi si prenota. Qui si risponde normalmente e di solito si va a turno, così giocano tutti.',
  ],
  fonte: ['Jeopardy!', 'https://en.wikipedia.org/wiki/Jeopardy!'],
};
REGOLE.buzzer = {
  scopo: 'Premere il pulsante prima degli altri, e sapere la risposta.',
  chi: 'Da 2 persone. Ognuno per sé, oppure con un capitano che preme per la squadra.',
  parti: [
    ['Come si gioca', [
      'Uno di voi fa una domanda a voce, su quello che volete: canzoni, film, cose che sapete solo voi. Chi la sa preme il pulsante grande sul telefono.',
      'La TV mostra chi è stato il primo e di quanto sono arrivati dopo gli altri.',
      'Il primo risponde a voce. Se è giusta si passa alla domanda dopo, se è sbagliata tocca al secondo, poi al terzo.',
      'Si può premere anche mentre un altro risponde: ci si mette in coda. Chi sbaglia aspetta la domanda dopo.',
    ]],
    ['Chi è davvero il primo', [
      'Conta il momento in cui il dito tocca, non quando il segnale arriva alla TV: chi ha la rete più lenta non ci perde.',
      'Per questo, dopo il primo tocco, la TV sente anche gli altri telefoni prima di dire il nome. Ci mette meno di un secondo.',
      'Chi non ha il telefono alza la mano: si tocca il suo nome sulla TV.',
    ]],
    ['Chi dice se è giusta', [
      'Chi ha fatto la domanda, dal suo telefono, se l’avete scelto prima. Se no chi comanda, o dalla TV.',
    ]],
    ['Punti', [
      '1 punto a chi risponde giusto. Chi sbaglia non perde niente.',
      'In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Chi fa le domande', o: [['Chi vuole', 'il pulsante ce l’hanno tutti'], ['A turno', 'una a testa: chi la fa non preme e dice se è giusta'], ['Sempre lo stesso', 'fa lui tutte le domande e non preme']] },
    { t: 'Si vince a', o: [['5', 'una partita breve'], ['10', 'una partita lunga'], ['Senza limite', 'finite voi quando volete']] },
  ],
};

REGOLE.binari = {
  scopo: 'Finire sotto il treno meno volte degli altri.',
  chi: 'Da 3 persone, meglio da 5 in su. A ogni turno uno guida il treno e gli altri si dividono in due squadre.',
  parti: [
    ['Le squadre', [
      'A ogni turno cambia chi guida il treno e si rifanno le squadre, una per binario. Se siete dispari una ha una persona in più.',
      'Ogni squadra ha un capitano: è lui che gioca le carte. Se il suo telefono si spegne le gioca un compagno.',
    ]],
    ['Chi c’è sui binari', [
      'Su ogni binario c’è già un innocente, messo dal caso.',
      'Ogni squadra mette un altro innocente **sul suo** binario, scelto tra tre carte: serve a farsi risparmiare.',
      'Poi mette un colpevole **sul binario degli altri**: serve a far passare il treno di là.',
      'Alla fine gioca una modifica su uno qualunque dei sei, suo o degli altri: può salvarlo o rovinarlo.',
      'Le due squadre scelgono insieme e le carte si scoprono insieme. Quelle non giocate si scartano.',
    ]],
    ['Le proposte al capitano', [
      'Dal telefono i compagni propongono una carta al capitano e, se vogliono, ci scrivono una nota. La vede solo lui.',
      'Il capitano tocca una proposta, la legge in grande e la gioca, oppure gioca una carta sua.',
      'Se finisce il tempo si gioca la carta più proposta. Se non ce ne sono, una del capitano a caso.',
    ]],
    ['Si parla', [
      'Avete {tempo} per convincere chi guida. Si può dire tutto: promesse, bugie e colpi bassi.',
      'Chi guida può tirare la leva in ogni momento. Se il tempo finisce deve decidere.',
      'Il treno passa sul binario scelto: ognuno di quella squadra si segna un investimento. Chi guida non rischia niente.',
    ]],
    ['Chi vince', [
      'Vince chi è finito sotto meno volte. A pari investimenti si sta allo stesso posto.',
      'Chi arriva a partita iniziata parte da quanti investimenti hanno gli altri in media.',
      'In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
    ['Senza telefono', [
      'Se una squadra non ha telefoni se ne fa prestare uno: sulla TV c’è scritto di chi.',
      'Se non ce n’è nemmeno uno le carte le mette il caso, e si gioca lo stesso: la parte bella è parlare.',
    ]],
  ],
  scelte: [
    { t: 'Il capitano', o: [['A sorte', 'uno nuovo a ogni turno'], ['Lo scegliete voi', 'toccate il nome sulla TV, o «Faccio io il capitano» sul telefono']] },
    { t: 'Quanti turni', o: [['Consigliati', 'in 3 o 4 ognuno guida due volte, fino a 7 una volta, da 8 in su sei turni'], ['Guidano tutti', 'nessuno resta senza guidare: in tanti è lunga'], ['Senza limite', 'finite voi quando volete']] },
    { t: 'Le carte dei compagni', o: [['Una mano a testa', 'ognuno ha carte sue da proporre, da una a tre'], ['Tre per squadra', 'come nella scatola: tutti vedono le tre del capitano']] },
    { t: 'Chi mette le carte', o: [['Le squadre', 'dal telefono'], ['Il caso', 'si parla e basta: è più veloce']] },
    { t: 'Tempo', s: 'Quanto si può parlare prima che chi guida debba decidere.' },
    { t: 'Tempo per la carta', o: [['40 s', 'per chi ha fretta'], ['60 s', 'il tempo giusto'], ['90 s', 'per leggere con calma']] },
    { t: 'Come si parla', o: [['Tutti insieme', 'uno sull’altro, come viene'], ['Una alla volta', 'metà del tempo a una squadra e metà all’altra']] },
    { t: 'Chi beve', o: [['Nessuno', 'si gioca e basta'], ['Chi finisce sotto', 'un sorso, se ha scelto di bere']] },
  ],
  nostre: [
    'Nella scatola tutta la squadra vede le stesse tre carte. Qui ognuno ne ha di sue da proporre, così anche in tanti hanno tutti qualcosa da fare.',
    'Nella scatola in tanti guidano tutti. Qui da 8 persone ci si ferma a sei turni, se non scegliete diversamente.',
  ],
  fonte: ['Trial by Trolley', 'https://cdn.shopify.com/s/files/1/0024/8617/3749/files/SKB-CAH-TBT-rules-01-KS.pdf'],
};

REGOLE.trivia = {
  scopo: 'Rispondere giusto, e possibilmente per primi.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Appare una domanda con quattro risposte. Ognuno tocca la sua sul telefono: una volta sola, non si cambia.',
      'Le domande partono facili e diventano più difficili.',
    ]],
    ['Con il buzzer', [
      'La domanda la vedono tutti, ma risponde solo chi preme per primo: ha 8 secondi per toccare la risposta sul telefono.',
      'Se sbaglia, quella risposta si spegne e tocca a chi ha premuto per secondo. Se non c’è nessuno si può ancora premere.',
      'Si può premere anche mentre un altro risponde: ci si mette in coda. Chi ha sbagliato aspetta la domanda dopo.',
      'Chi non ha il telefono alza la mano: si tocca il suo nome sulla TV, e dice la lettera.',
    ]],
    ['Punti', [
      'Una domanda facile vale 1 punto, una media 2, una difficile 3.',
      'La prima risposta giusta arrivata da un telefono vale 1 in più. Chi sbaglia non perde niente.',
      'Con il buzzer non c’è il punto in più, e chi sbaglia perde i punti della domanda, se non cambiate la regola.',
      'L’ultima domanda vale il doppio.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultima domanda. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Chi risponde alla domanda', o: [['Tutti insieme', 'ognuno dal suo telefono'], ['Buzzer', 'chi preme per primo, e se sbaglia tocca al secondo']] },
    { t: 'Chi sbaglia', o: [['Perde i punti', 'solo con il buzzer: quelli della domanda'], ['Non perde niente', 'si può tentare']] },
    { t: 'Quante domande', s: 'Quanto dura la partita.' },
    { t: 'Tempo per rispondere', s: 'Quanti secondi per ogni domanda.' },
    { t: 'Categorie', s: 'Tutte insieme, oppure solo quelle che toccate.' },
    { t: 'L’ultima domanda', o: [['Vale doppio', 'facile 2 punti, media 4, difficile 6'], ['Come le altre', 'vale quanto dice la sua difficoltà']] },
  ],
};
REGOLE.fake = {
  scopo: 'Capire se un titolo di giornale racconta un fatto vero o inventato.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Appare un titolo. Ognuno sceglie «Vera» o «Fake» sul telefono: una volta sola, non si cambia.',
      'Chi non ha il telefono risponde con il pollice: su se è vera, giù se è fake.',
      'Quando hanno risposto tutti, o finisce il tempo, si scopre che cos’è successo davvero.',
    ]],
    ['Trova la falsa', [
      'Con questa scelta le notizie sono tre per volta: due sono vere, una sola è falsa. Ognuno tocca quella falsa.',
      'Non c’è tempo: si scopre la risposta quando hanno risposto tutti.',
      'Chi non ha il telefono dice la lettera a voce, tutti insieme.',
    ]],
    ['Le notizie', [
      'Le vere sono uscite sui giornali. Chi vuole leggere l’articolo ha il link sul telefono, oppure apre «⋯» sulla TV e inquadra il QR code.',
      'Le false sono inventate da noi. Alcune sono bufale famose, a cui hanno creduto in tanti: lì il link porta alla smentita.',
      'Con una notizia per volta, quante sono vere e quante false cambia a ogni partita.',
      'Una notizia già uscita torna solo quando sono finite tutte le altre, anche in un’altra serata.',
    ]],
    ['Punti', [
      'Ogni risposta giusta vale 1 punto. Dalla terza giusta di fila ne vale 2, finché non si sbaglia.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultima notizia. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Come giocate', o: [['Vera o fake', 'una notizia per volta: dite se è vera'], ['Trova la falsa', 'tre notizie, una sola è falsa: trovatela, senza tempo']] },
    { t: 'Quanti giri', s: 'Quanto dura la partita. Ogni giro ha una notizia nuova, oppure tre.' },
    { t: 'Tempo per rispondere', s: 'Quanti secondi per ogni titolo. Con «Trova la falsa» non c’è tempo.' },
  ],
};
REGOLE.lingua = {
  scopo: 'Riconoscere in che lingua è una frase, e poi che cosa vuol dire.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Appare una frase con cinque lingue tra cui scegliere. Ognuno tocca la sua sul telefono: una volta sola, non si cambia.',
      'Scoperta la lingua, provate a voce a indovinare che cosa vuol dire. Poi si tocca «Traduci».',
      'In molte frasi c’è il nome di uno di voi.',
    ]],
    ['Punti', [
      'Una lingua facile vale 1 punto, una media 2, una difficile 3. Chi indovina il significato ne prende 1 in più.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultima frase. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Quante frasi', s: 'Quanto dura la partita. Ogni volta è una lingua diversa.' },
    { t: 'Tempo per rispondere', s: 'Quanti secondi per ogni frase.' },
  ],
};
REGOLE.emoji = {
  scopo: 'Capire per primi quale film o serie si nasconde dietro le emoji.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Sulla TV appaiono le emoji. Chi lo sa tocca «La so!» e dice il titolo ad alta voce: vale chi tocca per primo, anche se la sua rete è più lenta.',
      'Poi controlla sul telefono se era giusto. Se ha sbagliato, per quel titolo è fuori e tocca a chi ha toccato per secondo, o a chi ci arriva dopo.',
      'Se nessuno ci arriva si può chiedere un aiuto.',
      'Senza telefoni si urla il titolo, e si segna chi l’ha detto per primo.',
    ]],
    ['Punti', ['1 punto a chi indovina.']],
  ],
  scelte: [
    { t: 'Che cosa si indovina', o: [['Solo film', 'niente serie'], ['Solo serie TV', 'niente film'], ['Tutti e due', 'film e serie mescolati']] },
  ],
};
REGOLE.numero = {
  scopo: 'Avvicinarsi più degli altri al numero giusto.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'La risposta alla domanda è sempre un numero. L’unità è scritta sotto la domanda e accanto al campo: metri, anni, milioni di euro.',
      'Ognuno scrive il suo sul telefono, in segreto.',
      'Poi appaiono tutti insieme, dal più vicino al più lontano.',
    ]],
    ['Punti', [
      '1 punto a chi va più vicino, sopra o sotto è uguale se non avete scelto «Senza superare». Se in due sono alla stessa distanza, 1 a testa.',
    ]],
  ],
  scelte: [
    { t: 'Chi vince', o: [['Il più vicino', 'sopra o sotto non importa'], ['Senza superare', 'il più vicino tra chi non supera la risposta. Se la superano tutti, nessun punto']] },
  ],
  nostre: ['In Wits & Wagers si scommette anche sulle risposte degli altri, e vince sempre chi va più vicino senza superare.'],
  fonte: ['Wits & Wagers, regolamento del gioco in scatola', 'https://officialgamerules.org/game-rules/wits-and-wagers/'],
};
REGOLE.stress = {
  scopo: 'Rispondere a cinque domande facili mentre qualcuno fa di tutto per distrarvi.',
  chi: 'Da 2 persone; in 3 è meglio, perché uno fa le domande.',
  parti: [
    ['Il turno', [
      'Uno risponde, uno disturba e uno legge le domande dal telefono e segna le risposte.',
      'Cinque domande in {tempo}. Vale la prima cosa che dite.',
      'Chi disturba può parlare, cantare e fare altre domande. Non può toccare né urlare nelle orecchie.',
      'Alla fine si ricontrollano le risposte insieme, prima di dare i punti.',
    ]],
    ['Punti', [
      '4 o 5 giuste: 2 punti a chi risponde. 3 giuste: 1 punto. 2 o meno: 2 punti a chi disturba.',
      'Se disturbano tutti, con 2 o meno prendono 1 punto a testa.',
    ]],
  ],
  scelte: [
    { t: 'Chi disturba', o: [['Uno', 'estratto a caso'], ['Tutti', 'tutti quelli che non rispondono e non leggono le domande. Da quattro persone in su']] },
    { t: 'Tempo', s: 'Quanto c’è per tutte e cinque le domande.' },
  ],
};
REGOLE.cinque = {
  scopo: 'Dire tre cose giuste in cinque secondi.',
  chi: 'Da 2 persone, una alla volta. Con le squadre si gareggia insieme.',
  parti: [
    ['Il turno', [
      'Uno legge la frase ad alta voce, per esempio «Tre cose che si trovano in frigo». Il tempo è fermo.',
      'Finito di leggere preme «OK, via!»: solo allora partono i {tempo}.',
      'Chi risponde deve dire tre cose diverse e finire l’ultima prima del suono.',
    ]],
    ['Chi dà l’ok', [
      'Di solito gli altri votano se le tre risposte valgono. In parità ci si mette d’accordo o si lancia la moneta. Oppure decide uno solo: si sceglie prima di iniziare.',
      'Chi risponde non giudica mai se stesso. A squadre giudicano gli avversari.',
      'Se ha deciso uno solo e ha detto di no, chi ha risposto può chiedere il voto di tutti, una volta. Vale quello.',
      'Se siete in dubbio su una risposta, si può controllare su internet.',
    ]],
    ['A squadre', [
      'Risponde una squadra alla volta, sempre con una persona diversa. I compagni non suggeriscono.',
      'Legge la frase un avversario. I punti della gara sono della squadra.',
    ]],
    ['Punti', [
      'Se valgono: 1 punto. Se no: mini penitenza, e la stessa frase passa a un altro, che non può ripetere le risposte già dette. Se sbagliano in tre si cambia frase.',
    ]],
    ['Chi vince', ['Chi arriva per primo al traguardo, da solo o con la squadra.']],
  ],
  scelte: [
    { t: 'Categorie', s: 'Da dove si pescano le frasi. Con «Un po’ di tutto» si mescolano tutte.' },
    { t: 'Chi dà l’ok', o: [['Tutti', 'gli altri votano e vale la maggioranza, come nella scatola. A squadre votano gli avversari'], ['Chi legge', 'decide chi ha letto la frase, uno diverso ogni volta'], ['Chi comanda', 'decidono admin e co-admin dal telefono: vale il primo che tocca']] },
    { t: 'Tempo', s: 'Quanto c’è per dire tre cose. Cinque secondi è quello della scatola.' },
    { t: 'Traguardo', s: 'Quanti punti servono per vincere la gara.' },
    { t: 'Se sbagli', o: [['Ci prova un altro', 'la stessa frase passa a un altro, al massimo due volte'], ['Solo penitenza', 'la frase finisce lì']] },
  ],
  nostre: ['Nella scatola non ci sono penitenze, e se nessuno risponde il punto va a chi aveva provato per primo. Qui non lo prende nessuno.'],
  fonte: ['5 Second Rule, regolamento del gioco in scatola', 'https://officialgamerules.org/game-rules/5-second-rule/'],
};

/* segreti e bluff */
REGOLE.impostore = {
  scopo: 'Tutti hanno la stessa parola tranne uno: bisogna scoprirlo, e lui deve riuscire a nasconderlo.',
  chi: 'Da 4 persone.',
  parti: [
    ['Prima di iniziare', [
      'Ognuno guarda in segreto il suo telefono. Quasi tutti leggono la stessa parola; l’impostore scopre di essere lui. Chi non ha il telefono usa quello di un altro: ne basta uno.',
      'L’impostore legge anche la categoria o l’aiuto, se li avete accesi. Se gli impostori sono più di uno leggono la stessa cosa, e non si conoscono tra loro.',
    ]],
    ['Il giro di parole', [
      'La TV mostra in che ordine si parla e a chi tocca. Ognuno dice **una sola parola** collegata a quella segreta.',
      'Non si ripete una parola già detta. Troppo precisa aiuta l’impostore, troppo vaga vi rende sospetti.',
      'Nel primo giro ognuno dice due parole, una sola se siete più di 8. Si può scegliere diverso. Nei giri dopo, sempre una.',
      'Chi vuole scrive la sua parola dal telefono, così resta sulla TV. Se è sbagliata la correggono solo admin e co-admin, o il computer.',
      'Due nomi si possono scambiare di posto: dal computer o dai Comandi dell’admin, con i tre puntini.',
    ]],
    ['Il voto', [
      'Si discute per {tempo}, poi si vota in segreto. Non si può votare se stessi.',
      'Il più votato è fuori, e si scopre subito se era un impostore. Chi è fuori non parla e non vota più.',
      'Se siete pari si va al ballottaggio: votano tutti, ma solo tra chi era in testa.',
      'Se siete pari anche lì vi mettete d’accordo a voce e toccate il nome. Se non ci riuscite decide la moneta, o un sorteggio se i nomi sono più di due.',
    ]],
    ['L’ultima possibilità', [
      'L’impostore scoperto ha un tentativo per dire la parola degli altri. La dice ad alta voce, poi la legge sul telefono e risponde lui se era giusta. Se la indovina la partita finisce e vincono gli impostori.',
      'Se sbaglia è fuori, e ha perso anche se poi vince un altro impostore.',
    ]],
    ['Come finisce', [
      'Avete vinto quando tutti gli impostori sono fuori e nessuno ha indovinato la parola.',
      'Vincono gli impostori quando restano tanti quanti gli altri: uno contro uno, o due contro due.',
      'Se non è finita scegliete insieme: un’altra parola a testa, oppure votate subito.',
    ]],
    ['Punti', [
      'Se vincete voi: 1 punto a tutti quelli che non erano impostori, anche se sono fuori, e 1 in più a chi ha votato almeno un impostore.',
      'Se vincono gli impostori: 3 punti a chi non è stato scoperto e a chi ha indovinato la parola.',
    ]],
  ],
  scelte: [
    { t: 'Categorie', s: 'Da dove si pescano le parole. Con «Un po’ di tutto» si mescolano tutte. Le categorie scelte le vede anche l’impostore.' },
    { t: 'Come si gioca', o: [['Impostore', 'sa di esserlo, non ha la parola e deve bluffare'], ['Infiltrato', 'ha una parola simile alla vostra, come pandoro invece di panettone, e non sa di essere lui']] },
    { t: 'Quanti impostori', s: 'Quanti hanno la parte difficile. Con «A sorpresa» lo decide il caso, e lo scoprite alla fine.' },
    { t: 'Quanti infiltrati', s: 'Quanti hanno la parola diversa. Con «A sorpresa» lo decide il caso, e lo scoprite alla fine.' },
    { t: 'L’impostore sa la categoria', s: 'Se è acceso legge di che cosa si parla, per esempio «Cose che si mangiano». Se è spento parte senza sapere niente.' },
    { t: 'L’impostore ha un aiuto', s: 'Se è acceso riceve una parola che c’entra: per «gelato», «estate». Se è spento deve capire tutto dagli altri.' },
    { t: 'Le parole', o: [['A voce', 'si dicono a turno, e chi vuole la scrive anche'], ['Scritte a turno', 'ognuno la scrive quando tocca a lui e appare sulla TV. Chi non può la dice a voce'], ['Scritte insieme', 'le scrivete tutti nello stesso momento e appaiono insieme. Serve almeno un telefono']] },
    { t: 'Chi parla prima', o: [['A caso', 'l’ordine lo sceglie il caso'], ['Scegliete il posto', 'ognuno prende dal telefono il posto che vuole, scambiandosi con chi c’era. Vale anche per le partite dopo']] },
    { t: 'Parole nel primo giro', s: 'Quante parole dice ognuno prima del primo voto: 1, 2 o 3. In pochi conviene farne di più. Nei giri dopo, sempre una.' },
    { t: 'Come si vota', o: [['Uno alla volta', 'un nome a testa: esce il più votato, poi decidete se dire un’altra parola o rivotare'], ['Tutti insieme', 'ognuno vota tanti nomi quanti sono gli impostori rimasti, ed escono insieme i più votati']] },
    { t: 'Se sbagliate', o: [['Si va avanti', 'chi non c’entrava è fuori e la partita continua'], ['Avete perso', 'basta mandare fuori una persona che non c’entrava e vincono gli impostori']] },
    { t: 'Chi è scoperto indovina la parola', s: 'Se è acceso l’impostore scoperto ha un tentativo, e se la dice giusta vince. Se è spento è fuori e basta.' },
    { t: 'Tempo', s: 'Quanto si discute prima del voto.' },
  ],
  nostre: ['In Undercover gli infiltrati vincono quando resta un solo altro giocatore. Qui basta che siano tanti quanti gli altri. Il ballottaggio, la moneta e i punti sono nostri.'],
  fonte: ['Undercover, come si gioca', 'https://yanstarstudio.com/undercover-how-to-play'],
};
REGOLE.lupus = {
  scopo: 'Il villaggio deve trovare i lupi. I lupi devono restare in piedi fino alla fine senza farsi scoprire.',
  chi: 'Da 5 giocatori. Se racconta uno di voi, lui è in più e non gioca.',
  parti: [
    ['Prima di iniziare', [
      'Ognuno riceve una carta segreta sul telefono: lupo, contadino o un ruolo speciale. Si tocca per girarla: sotto c’è scritto che cosa fa, con un esempio.',
      'La carta non si mostra a nessuno, mai. A voce invece si può dire quello che si vuole, bugie comprese.',
      'I lupi sono 1 fino a 6 giocatori, 2 da 7 a 15, 3 da 16 a 23, 4 da 24. I ruoli consigliati ci sono già, e si possono cambiare: tra parentesi, più sotto, c’è da quanti giocatori conviene usarli.',
    ]],
    ['La notte', [
      'Tutti chiudono gli occhi e stanno zitti. Il narratore chiama i ruoli uno alla volta: chi si sveglia legge sulla TV che cosa deve fare, lo fa a gesti e richiude gli occhi. Se racconta il sito, ognuno sceglie dal telefono.',
      'I **lupi** scelgono insieme chi mandare fuori. Non possono scegliere un altro lupo. Se non sono d’accordo vale il nome più scelto, e in parità decide la sorte.',
      'Il **veggente** indica una persona e scopre se è un lupo.',
      'I ruoli usciti si chiamano lo stesso, così nessuno capisce chi erano.',
    ]],
    ['Il giorno', [
      'Al mattino si scopre chi non si è svegliato. Poi si discute per {tempo}.',
      'Il voto lo fa partire il narratore, oppure chi sta al computer. Se racconta il sito può farlo anche l’admin dal telefono. Da quel momento non si discute più.',
      'Si vota chi sembra un lupo. I due più votati vanno al ballottaggio e hanno 20 secondi a testa per difendersi. Se tutti i voti sono per una persona sola, va subito al rogo.',
      'Poi votano gli altri, non i due in ballottaggio: chi prende più voti va al rogo.',
      'Se sono pari per un posto al ballottaggio, o alla fine, il villaggio si mette d’accordo a voce. Se non ci riesce si tira a sorte.',
      'Se al ballottaggio può votare una persona sola, decide lei.',
    ]],
    ['Chi esce', [
      'Non parla più, non fa segni e non dice chi era. Il suo ruolo resta segreto fino alla fine.',
      'L’unico che si scopre è il cacciatore, perché deve dire chi porta con sé.',
      'Può ancora votare i sospettati, ma non il ballottaggio. E vince lo stesso, se vince la sua squadra.',
    ]],
    ['I ruoli del villaggio', [
      '**Contadino:** non ha poteri. Ascolta, ragiona e vota.',
      '**Guardia del corpo:** dalla seconda notte protegge una persona dai lupi. Mai la stessa per due notti di fila.',
      '**Medium** (da 9): dalla seconda notte scopre se l’ultima persona andata al rogo era un lupo.',
      '**Massoni** (da 13): sono due, e la prima notte si riconoscono. Possono fidarsi l’uno dell’altro.',
      '**Gufo** (da 12): ogni notte sceglie una persona, che il giorno dopo va al ballottaggio per forza. Il nome si dice a voto chiuso.',
      '**Strega** (da 8): ha due pozioni, da usare una volta sola. Una salva chi hanno scelto i lupi, l’altra manda fuori chi vuole lei.',
      '**Cacciatore** (da 8): se esce, porta fuori con sé un’altra persona.',
      '**Mitomane** (da 16): la seconda notte sceglie una persona. Se è un lupo diventa lupo, se è il veggente diventa veggente, se no resta contadino.',
    ]],
    ['Gli altri ruoli', [
      '**Indemoniato** (da 10): tifa per i lupi e vince con loro, ma non sa chi sono e loro non lo conoscono. Il veggente vede che non è un lupo.',
      '**Criceto mannaro** (da 15): gioca da solo. I lupi non lo possono mandare fuori, ma se il veggente lo controlla al mattino è fuori.',
    ]],
    ['Chi vince', [
      '**Il villaggio**, quando tutti i lupi sono fuori: 1 punto a testa.',
      '**I lupi**, quando sono almeno tanti quanti gli altri: 2 punti a testa, indemoniato compreso.',
      '**Il criceto mannaro**, da solo, se è ancora in gioco quando la partita finisce: 3 punti.',
      'Chi ha fatto il narratore prende sempre 1 punto.',
    ]],
  ],
  scelte: [
    { t: 'Chi racconta la storia?', o: [['Uno di voi', 'fa il narratore e non gioca. Usa il suo telefono, che gli dice tutto, oppure il PC: lì ci sono solo le frasi da leggere, e al mattino tocca chi non si sveglia'], ['Il sito', 'giocate tutti, e ognuno sceglie dal telefono']] },
    { t: 'Dopo il voto', o: [['Ballottaggio a due', 'i due più votati si difendono, poi si sceglie tra loro'], ['Esce il più votato', 'niente difese, esce subito. Si fa il ballottaggio solo in parità, o se il gufo ha scelto un altro nome']] },
    { t: 'Ogni giorno', o: [['Esce qualcuno', 'per forza. In parità ci si mette d’accordo o si lancia la moneta'], ['Anche nessuno', 'si può votare «Nessuno», che vince anche se è pari con il primo. Al ballottaggio la parità salva tutti. Se c’è un nome solo, anche quello del gufo, si vota: rogo o grazia']] },
    { t: 'Il voto', o: [['A turno', 'uno alla volta, e si vede chi vota chi'], ['Tutti insieme', 'nello stesso momento, e poi si vede chi ha votato chi'], ['Segreto', 'si vede solo quanti voti ha preso ognuno. Se non avete tutti il telefono si scrive su un biglietto']] },
    { t: 'Quando uno esce', o: [['Non si dice', 'il suo ruolo resta segreto'], ['Se era un lupo', 'si scopre solo questo'], ['Il ruolo', 'si gira la sua carta']] },
    { t: 'Chi è uscito', o: [['Vota i sospettati', 'non parla, ma aiuta a scegliere chi va al ballottaggio'], ['Guarda', 'non parla e non vota'], ['Sa tutto', 'non vota, e sul telefono vede i ruoli di tutti']] },
    { t: 'La prima notte', o: [['Tranquilla', 'i lupi si riconoscono e basta: nessuno esce prima di avere giocato'], ['Si comincia subito', 'i lupi colpiscono già']] },
    { t: 'La guardia del corpo', o: [['Solo gli altri', 'non può proteggere se stessa'], ['Anche se stessa', 'può, ma mai due notti di fila']] },
    { t: 'Voce', s: 'Se racconta il sito, il computer può leggere la storia ad alta voce.' },
    { t: 'Tempo', s: 'Quanto si discute ogni giorno: 3 minuti, come nella scatola, oppure 2, 5, senza limite o quanto decidete voi.' },
  ],
  nostre: [
    'Nella scatola i lupi colpiscono già la prima notte. Qui di solito no, ma si può scegliere.',
    'Nella scatola la parità la vince chi è seduto più vicino all’ultimo uscito. Qui ci si mette d’accordo, oppure decide la sorte.',
    'Nella scatola al ballottaggio si vota di nascosto. Qui si vede chi vota chi, ma si può scegliere «Segreto».',
    'Nella scatola da 20 giocatori il gufo diventa letale. Qui resta uguale.',
    'Strega, cacciatore e la regola della guardia che cambia persona non sono nella scatola base: sono varianti molto usate.',
  ],
  fonte: ['Lupus in Tabula, regolamento del gioco in scatola', 'https://ultraboardgames.com/lupus-in-tabula/game-rules.php'],
};
REGOLE.vero = {
  scopo: 'Raccontare una cosa su di sé e far sbagliare gli altri.',
  chi: 'Da 2 persone, meglio da 4. Si racconta uno alla volta.',
  parti: [
    ['Il turno', [
      'Uno dice una frase su di sé, vera o inventata, e segna in segreto sul telefono quale delle due è.',
      'Gli altri gli fanno domande per {tempo}. Lui può rispondere quello che vuole, anche bugie.',
      'Poi tutti votano vero o falso, e lui svela la verità.',
    ]],
    ['Punti', [
      '1 punto a chi indovina. Se sbaglia più della metà, 2 punti a chi ha raccontato.',
    ]],
    ['Due verità e una bugia', [
      'Se lo scegliete prima, chi racconta dice tre frasi: due vere e una inventata. Sul telefono segna in segreto qual è la bugia.',
      'Dopo le domande gli altri votano la prima, la seconda o la terza. I punti sono gli stessi.',
    ]],
  ],
  scelte: [
    { t: 'Quante frasi', o: [['Una', 'vera o inventata, e gli altri votano quale delle due'], ['Due verità e una bugia', 'tre frasi, e gli altri cercano la bugia. Come nel gioco classico']] },
    { t: 'Che cosa raccontare', o: [['Pronte', 'la TV propone uno spunto, e si può cambiare'], ['Inventate da voi', 'decidete tutto voi']] },
    { t: 'Quanti raccontano', s: 'Quante persone, una alla volta.' },
    { t: 'Tempo', s: 'Quanto si possono fare domande a chi racconta.' },
  ],
  nostre: ['Nel gioco classico si dicono due verità e una bugia. Qui di solito si racconta una cosa sola, vera o inventata: si può cambiare.'],
  fonte: ['Due verità e una bugia (Two truths and a lie)', 'https://officialgamerules.org/game-rules/two-truths-and-a-lie/'],
};
REGOLE.completa = {
  scopo: 'Completare una frase, e poi capire chi ha scritto che cosa.',
  chi: 'Almeno 3 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Appare una frase da completare. Ognuno scrive la sua dal telefono, in segreto.',
      'La TV mostra le risposte mescolate, senza nomi.',
      'Se ne legge una alla volta e si vota chi l’ha scritta. Chi l’ha scritta non lo dice.',
      'Alla fine si vota la più divertente, mai la propria.',
    ]],
    ['Punti', [
      '1 punto per ogni autore indovinato.',
      '1 punto all’autore se lo scopre meno di metà del gruppo.',
      '2 punti alla risposta più divertente. Se sono pari, 2 a ognuna.',
    ]],
  ],
  scelte: [
    { t: 'Frasi da leggere', s: 'Di quante risposte si cerca l’autore. Le altre restano segrete.' },
  ],
};

/* tra amici */
REGOLE.mai = {
  scopo: 'Scoprire chi di voi ha fatto che cosa.',
  chi: 'Da 2 persone, meglio da 4. Giocano tutti insieme.',
  parti: [
    ['Il turno', [
      'Uno alla volta si sceglie una frase che comincia con «Non ho mai…»: una pronta, una scritta dal telefono o una detta a voce.',
      'Ognuno risponde dal telefono: «Io sì» se l’ha fatto, «Mai» se non l’ha fatto. Si dice la verità.',
      'La TV mostra chi ha risposto sì. Uno di loro, a sorpresa, racconta com’è andata, se gli va.',
      'Chi ha scritto o detto la frase, per quella volta non risponde.',
    ]],
    ['Punti', ['1 punto a chi l’ha fatto. Se ha scelto di bere, anche un sorso.']],
  ],
  scelte: [
    { t: 'Quante frasi', s: 'Quanto dura il giro.' },
    { t: 'Chi l’ha fatto', o: [['Un punto e un sorso', 'prende un punto, e se ha scelto di bere beve anche un sorso'], ['Un punto', 'prende un punto e basta']] },
  ],
  nostre: ['Nel gioco classico chi l’ha fatto abbassa un dito o beve. Qui prende anche un punto, e beve solo chi ha scelto di bere.'],
  fonte: ['Non ho mai (Never have I ever)', 'https://en.wikipedia.org/wiki/Never_have_I_ever'],
};
REGOLE.bevi = {
  scopo: 'Rispondere la verità alle domande scomode. Chi non se la sente beve.',
  chi: 'Da 2 persone, meglio da 4. Uno chiede e uno risponde, gli altri ascoltano.',
  parti: [
    ['Il turno', [
      'Uno fa una domanda a un altro: la scrive dal telefono, la dice a voce, oppure se la fa suggerire.',
      'Se è scritta o suggerita, la domanda appare sulla TV. Chi la riceve sceglie: risponde la verità ad alta voce, oppure beve.',
      'Se risponde, si dice se la risposta vale. Una scusa, un «non mi ricordo» o una bugia evidente non valgono, e si beve.',
      'Se per chi ha chiesto non vale, chi ha risposto può chiedere il voto, una volta. Votano tutti tranne loro due, e conta quel voto. In due non si può.',
    ]],
    ['Bere', [
      'Beve solo chi ha scelto di bere quando è entrato. Gli altri fanno una mini penitenza.',
      'Sono sorsi, mai il bicchiere intero. Con i superalcolici sorsi piccoli.',
    ]],
    ['Punti', ['1 punto a chi risponde e la risposta vale.']],
    ['Le vostre domande', [
      'Chi ne scrive una dal telefono, a fine turno la può tenere: uscirà di nuovo tra quelle suggerite con «Un po’ di tutto».',
      'La categoria «Le vostre» appare quando ne avete almeno cinque. Quelle tenute in una serata normale non escono in una serata soft.',
      'Restano sul computer. Si guardano e si tolgono nella pagina prima del gioco.',
    ]],
    ['Che cosa resta qui', ['Quello che si racconta non esce dalla stanza.']],
  ],
  scelte: [
    { t: 'Categorie', s: 'Da dove si pescano le domande suggerite. Con «Un po’ di tutto» si mescolano tutte.' },
    { t: 'Chi non risponde', o: [['Un sorso', 'sempre uno'], ['Due sorsi', 'sempre due'], ['Sempre di più', 'uno la prima volta che uno non risponde, due la seconda, poi sempre tre']] },
    { t: 'A chi si chiede', o: [['A sorteggio', 'chi chiede e chi risponde escono a caso'], ['Sceglie chi chiede', 'esce chi fa la domanda, che sceglie a chi farla. Da quattro in su, mai due volte di fila alla stessa persona']] },
    { t: 'Quanto ci pensa', o: [['Quanto vuole', 'decide con calma se rispondere o bere'], ['10 s', 'se il tempo finisce, beve'], ['20 s', 'un po’ più di calma, poi beve']] },
    { t: 'Chi dà l’ok', o: [['Chi ha chiesto', 'dice se la risposta vale'], ['Tutti', 'votano tutti tranne chi ha risposto. In parità ci si mette d’accordo, o moneta']] },
    { t: 'Quante domande', s: 'Quanto dura il giro.' },
  ],
  nostre: [
    'Nel gioco in scatola una persona pesca la carta e ne sceglie due, che si fanno le domande a vicenda: il punto va alla risposta migliore. Qui risponde uno solo, e il punto è suo se la risposta vale.',
    'Chi non beve ha una mini penitenza al posto del sorso.',
  ],
  fonte: ['Truth or Drink, regole del gioco in scatola', 'https://gamerules.com/rules/truth-or-drink/'],
};
REGOLE.probabile = {
  scopo: 'Decidere chi di voi è il più adatto alla frase, oppure indovinare chi ha scelto un amico.',
  chi: 'Almeno 3 persone. Giocano tutti insieme.',
  parti: [
    ['La frase', [
      'La sceglie uno alla volta: una pronta, una scritta dal telefono o una detta a voce.',
    ]],
    ['Se si vota tutti insieme', [
      'Ognuno vota in segreto la persona più adatta. Si può votare anche se stessi.',
      'La TV svela la classifica dal basso. Chi è primo ha {tempo} per difendersi.',
      '1 punto a chi ha votato la persona più votata. Se la più votata si era votata da sola, ne prende 2.',
    ]],
    ['Se si va uno alla volta', [
      'Chi ha scelto la frase dice in segreto chi è il più adatto. Può scegliere anche se stesso.',
      'Gli altri provano a indovinare la sua scelta. Poi la TV la svela.',
      '1 punto a chi indovina. Chi ha scelto non ne prende. Al turno dopo tocca a un altro.',
      'Senza telefoni si indica tutti insieme al tre, poi chi è di turno dice chi aveva in mente.',
      'Chi sceglie e non ha il telefono risponde per ultimo.',
    ]],
  ],
  scelte: [
    { t: 'Come si vota', o: [['Tutti insieme', 'ognuno dice la sua, conta la persona più votata'], ['Uno alla volta', 'uno sceglie in segreto, gli altri indovinano chi. Di partenza vale per la classifica']] },
    { t: 'Il voto', o: [['Segreto', 'nessuno saprà chi ha votato chi'], ['Alla fine si vede', 'dopo la classifica appare chi ha votato la persona al primo posto. In parità resta segreto']] },
    { t: 'Chi beve', o: [['Nessuno', 'si gioca solo per i punti'], ['Chi è primo', 'un sorso a chi prende più voti, se ha scelto di bere'], ['Chi viene scelto', 'se si va uno alla volta: un sorso alla persona scelta, se beve']] },
    { t: 'Tempo', s: 'Quanto ha per difendersi chi è primo. Solo se si vota tutti insieme.' },
  ],
};
REGOLE.conosci = {
  scopo: 'Indovinare che cosa risponderebbe un amico.',
  chi: 'Da 2 persone, meglio da 4. Si parla di uno alla volta.',
  parti: [
    ['Il turno', [
      'Esce una persona, il protagonista, e tre domande su di lei, una dopo l’altra.',
      'La domanda appare prima sul telefono del protagonista: la tiene, la cambia o ne scrive una sua. Lo decide solo lui. Se la scrive lui, a quella si risponde scrivendo, o a voce con il buzzer.',
      'Quante ne può cambiare, in tutto e tre insieme, si sceglie prima di iniziare. Dal computer si può cambiare sempre.',
    ]],
    ['Se si sceglie', [
      'Ci sono quattro risposte. Il protagonista tocca la sua in segreto, gli altri provano a toccare la stessa. Se è senza telefono risponde per ultimo.',
      '1 punto a chi indovina, e 1 al protagonista se indovina almeno metà del gruppo.',
    ]],
    ['Se si scrive', [
      'Ognuno scrive che cosa risponderebbe il protagonista. Le frasi appaiono senza nomi.',
      'Il protagonista premia le più vicine alla verità, da 1 a 3: 1 punto a chi le ha scritte.',
    ]],
    ['Con il buzzer', [
      'Il protagonista tocca la sua risposta in segreto, poi gli altri premono: chi è primo ha 8 secondi per scegliere tra le quattro.',
      'Se sbaglia, quella risposta si spegne e tocca al secondo. 1 punto a chi la prende.',
      'Se la domanda è vostra, o il protagonista non ha il telefono, si risponde a voce e decide lui se è giusto.',
    ]],
  ],
  scelte: [
    { t: 'Come si risponde', o: [['Si sceglie', 'quattro risposte pronte, si indovina quella giusta'], ['Si scrive', 'ognuno scrive una frase, vincono le più vicine'], ['Buzzer', 'risponde chi preme per primo, e se sbaglia tocca al secondo']] },
    { t: 'Le domande', o: [['Pronte', 'le propone il sito'], ['Inventate da voi', 'le scrive uno di voi dal telefono, o le dite a voce. Si risponde scrivendo, o con il buzzer']] },
    { t: 'Cambi di domanda', s: 'Quante domande può cambiare il protagonista, sulle sue tre.' },
    { t: 'Persone da indovinare', s: 'Quanti fanno il protagonista. Tre domande su ognuno.' },
  ],
};
REGOLE.lati = {
  scopo: 'Scegliere tra due cose e difendere la propria scelta.',
  chi: 'Almeno 3 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Appaiono due opzioni. Ognuno sceglie dal telefono, e non si può dire «nessuna delle due».',
      'Senza telefoni, al tre si va a sinistra o a destra della TV.',
      'Poi uno per lato ha 10 secondi per convincere gli altri.',
    ]],
    ['Punti', [
      '1 punto a chi sta con la maggioranza. In parità, niente.',
      'Chi resta completamente da solo prende 3 punti.',
    ]],
  ],
  scelte: [
    { t: 'Chi beve', o: [['Nessuno', 'si gioca solo per i punti'], ['La minoranza', 'un sorso a chi è in minoranza, se ha scelto di bere. In parità nessuno']] },
  ],
};
REGOLE.soldi = {
  scopo: 'Dire se lo faresti davvero, per quella cifra, e stare con la maggioranza.',
  chi: 'Almeno 3 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Appare una proposta con una cifra. Ognuno vota in segreto: «Sì, lo farei» o «No, mai».',
      'Poi si vede chi ha detto che cosa, e uno della minoranza spiega perché.',
      'È solo un’ipotesi: nessuno deve farlo davvero, e nessuno paga.',
    ]],
    ['Punti', ['1 punto a chi sta con la maggioranza. Niente se è parità o se votate tutti uguale.']],
  ],
  scelte: [
    { t: 'A che cifra cambi idea?', s: 'Se è acceso, dopo il voto chi ha detto no sceglie quanto ci vorrebbe. Non dà punti.' },
    { t: 'Chi beve', o: [['Nessuno', 'si gioca solo per i punti'], ['La minoranza', 'un sorso a chi è in minoranza, se ha scelto di bere. In parità nessuno']] },
  ],
};

/* disegni, frasi e parole */
REGOLE.disegna = {
  scopo: 'Far capire una parola solo con un disegno.',
  chi: 'Almeno 3 persone. Disegna uno alla volta.',
  parti: [
    ['Il turno', [
      'Chi disegna vede tre parole sul telefono e ne sceglie una. Può farsene dare altre tre, una volta sola. Se non ha il telefono, ne prende uno in prestito.',
      'Disegna con il dito, e tutti lo vedono sulla TV. Gli altri dicono quello che vedono, senza limiti.',
      'Quando qualcuno ci arriva, chi disegna tocca «Hanno indovinato» e sceglie chi l’ha detta per primo.',
      'Per le scenette basta il senso, non le parole esatte.',
      'Le lineette dicono quante lettere ha la parola. A metà tempo appare la prima lettera.',
    ]],
    ['Che cosa non si può fare', [
      'Chi disegna non può parlare, fare gesti o versi, scrivere lettere o numeri.',
    ]],
    ['Punti', [
      '2 punti a chi indovina e 1 a chi ha disegnato. Se non indovina nessuno, niente.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultimo round. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Quanti round', s: 'A ogni round il tempo cala di 15 secondi, fino a 30.' },
    { t: 'Tempo del primo round', s: 'Da quanto si parte.' },
    { t: 'Quanti disegnano in ogni round', s: 'Tutti, oppure solo alcuni se siete in tanti.' },
  ],
  nostre: [
    'In Pictionary si gioca a squadre con un tabellone, e contare le lettere è vietato. Qui giocate tutti contro tutti e le lineette aiutano, perché il tempo cala.',
  ],
  fonte: ['Pictionary, regolamento del gioco in scatola', 'https://officialgamerules.org/game-rules/pictionary/'],
};
REGOLE.carte = {
  scopo: 'Riempire i buchi della frase con le carte che fanno più ridere.',
  chi: 'Almeno 3 persone, tutte insieme. Le carte stanno sul telefono: se ce l’hanno in pochi si gioca a voce, con sei carte sulla TV.',
  parti: [
    ['Prima di iniziare', [
      'Ognuno riceve le sue carte sul telefono. Nessuno le deve vedere.',
    ]],
    ['Il turno', [
      'Sulla TV appare una frase con uno, due o tre buchi. Ognuno la completa con le sue carte, nell’ordine che vuole.',
      'Con una carta libera scrivete quello che vi pare. Se i buchi sono tre, prima di scegliere ricevete una carta in più.',
      'Le frasi appaiono una alla volta, senza nomi, e qualcuno le legge ad alta voce. In tanti se ne leggono al massimo 8: chi resta fuori ha la precedenza dopo.',
      'Ognuno vota la più bella, mai la propria. Poi si scopre chi le ha scritte.',
      'Le carte usate si ripescano. Una volta a partita si può cambiare tutta la mano.',
    ]],
    ['Punti', [
      '1 punto per ogni voto ricevuto, e 1 in più alla frase più votata. Con il giudice, 1 punto solo alla frase che sceglie lui.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultima frase. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Come si gioca', s: 'Si sceglie solo se qualcuno non ha il telefono.', o: [['A voce, tutti', 'la TV mostra la frase e sei carte, e ognuno la completa ad alta voce'], ['Con il telefono', 'le carte le ha solo chi ha il telefono, gli altri votano']] },
    { t: 'Quante frasi', s: 'Quanto dura la partita.' },
    { t: 'Chi sceglie la più bella', o: [['Votano tutti', 'mai la propria'], ['Un giudice', 'uno diverso a ogni frase, come nella scatola: quella volta non gioca, legge e decide']] },
    { t: 'Carte in mano', s: 'Più ne avete, più c’è da scegliere.' },
    { t: 'Carte libere a testa', s: 'Quante volte in tutta la partita potete scrivere voi.' },
    { t: 'Tempo per scegliere', s: 'Quanto c’è per completare ogni frase.' },
  ],
  nostre: [
    'Nel gioco in scatola le carte in mano sono 10 e a ogni giro sceglie un giudice. Qui di solito votano tutti, così nessuno resta fermo.',
  ],
  fonte: ['Cards Against Humanity, regolamento', 'https://officialgamerules.org/game-rules/cards-against-humanity/'],
};
REGOLE.meme = {
  scopo: 'Scrivere la battuta che fa più ridere sotto la stessa foto.',
  chi: 'Almeno 3 persone. Giocano tutti insieme, serve il telefono.',
  parti: [
    ['Il turno', [
      'Sulla TV appare una foto senza scritte. Ognuno scrive la sua battuta dal telefono, sopra la foto o dentro.',
      'Se la foto non fa ridere si cambia dalla TV, o se lo chiede metà di voi.',
      'I meme appaiono uno alla volta, senza dire di chi sono. Si vota il più divertente, mai il proprio.',
      'In tanti non si leggono tutti: chi resta fuori ha la precedenza dopo.',
    ]],
    ['Punti', [
      'Con almeno 6 battute: 3 punti alla più votata, 2 alla seconda, 1 alla terza. Con meno, 3 punti solo alla prima. Con il giudice, 3 punti a chi sceglie lui.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultima foto. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Chi sceglie la foto', o: [['A caso', 'la pesca il sito'], ['Uno di voi', 'ogni volta una persona diversa, tra 6 foto. Se c’è il giudice la sceglie lui']] },
    { t: 'Chi sceglie la più divertente', o: [['Votano tutti', 'mai la propria'], ['Un giudice', 'uno diverso a ogni foto, come nella scatola: quella volta non scrive, legge e decide']] },
    { t: 'Quante foto', s: 'Quanto dura la partita.' },
    { t: 'Quante battute si leggono', s: 'Quante ne appaiono sulla TV per ogni foto.' },
    { t: 'Tempo per scrivere', s: 'Quanto c’è per ogni foto.' },
    { t: 'Foto vostre', s: 'Le foto che aggiungete si mescolano ai meme. Con almeno 6 si può giocare solo con le vostre.' },
  ],
  nostre: [
    'Nel gioco in scatola si usano battute già scritte e sceglie un giudice, che dà un punto solo. Qui le scrivete voi, e di solito votano tutti.',
  ],
  fonte: ['What Do You Meme?, regolamento del gioco in scatola', 'https://officialgamerules.org/game-rules/what-do-you-meme/'],
};
REGOLE.nomi = {
  scopo: 'Trovare, per ogni categoria, una parola che comincia con la lettera uscita. Meglio se non l’ha scritta nessun altro.',
  chi: 'Almeno 3 persone. Giocano tutti insieme.',
  parti: [
    ['Prima di iniziare', [
      'Si scelgono da 3 a 10 categorie: nomi, cose, città e tante altre. Se ne possono inventare.',
    ]],
    ['Il turno', [
      'Esce una lettera e ognuno scrive una parola per categoria.',
      'Gli articoli non contano: «Il cane» va bene per la C. Per i personaggi famosi vale anche il cognome.',
      'Si può consegnare anche con qualche casella vuota: vale zero solo quella.',
    ]],
    ['Il controllo', [
      'Si guarda una categoria alla volta. Chi non è d’accordo con una parola tocca «Non valida» dal suo telefono.',
      'Se lo fa più della metà, la parola non vale.',
    ]],
    ['Punti', [
      '**10** se la parola è valida e l’avete scritta solo voi. **5** se l’ha scritta anche un altro.',
      '**0** se la casella è vuota, la parola comincia con un’altra lettera o è stata bocciata.',
    ]],
    ['Chi vince', [
      'Chi ha più punti dopo l’ultima lettera. In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
    ]],
  ],
  scelte: [
    { t: 'Il tempo', o: [
      ['Dopo il primo', 'parte quando uno ha scritto tutto: gli altri hanno solo quello che resta. Parte comunque quando ha consegnato almeno metà di voi'],
      ['Dopo 2', 'parte quando hanno scritto tutto in due, o quando ha consegnato almeno metà di voi. Servono almeno tre telefoni'],
      ['Dopo 3', 'parte quando hanno scritto tutto in tre, o quando ha consegnato almeno metà di voi. Servono almeno quattro telefoni'],
      ['Tempo massimo', 'uguale per tutti dalla lettera, e si può usare tutto anche se qualcuno ha già finito'],
    ] },
    { t: 'Quanto tempo', s: 'Quanto resta da quando il tempo parte.' },
    { t: 'Quante lettere', s: 'Quanto dura la partita.' },
    { t: 'Quali lettere', o: [['Italiane', 'niente H, J, K, W, X e Y'], ['Facili', 'niente nemmeno Q, U e Z'], ['Tutte', 'può uscire tutto l’alfabeto']] },
    { t: 'Se scrivi solo tu', o: [['10 punti', 'come ogni parola che ha una persona sola'], ['20 punti', 'se in una categoria sei l’unico ad avere una parola valida, vale doppio']] },
    { t: 'Tempo per votare', s: 'Quanto c’è per controllare ogni categoria. Se avete votato tutti si va avanti prima.' },
  ],
  nostre: ['Ogni famiglia ha le sue regole. Queste sono le più comuni; le altre si scelgono prima.'],
  fonte: ['Nomi, cose, città: le regole', 'https://www.nostrofiglio.it/giochi/nomi-cose-citta'],
};
REGOLE.russa = {
  scopo: 'Premere il grilletto quando tocca a te e restare in gioco più a lungo degli altri.',
  chi: 'Da 2 persone, meglio da 4.',
  parti: [
    ['Prima di iniziare', [
      'Si sceglie il tamburo, da 6, 8 o 10 colpi, e quanti proiettili metterci. Ce n’è sempre almeno uno vuoto.',
      'Chi comincia gira il tamburo: da quel momento nessuno sa dove sono i proiettili, neanche la TV.',
    ]],
    ['Il turno', [
      'La rivoltella passa di mano in mano, sempre nello stesso ordine: quello che si vede in basso sulla TV.',
      'Chi è di turno preme il grilletto dal suo telefono. Chi non ha il telefono lo fa dalla TV.',
      'Se è a vuoto si salva, il tamburo avanza di un colpo e tocca al prossimo.',
      'Il rischio è scritto: «1 su 5» vuol dire un proiettile nei cinque colpi che restano. Se resta solo quello buono, è «1 su 1».',
      'C’è {tempo} per decidere. Poi il grilletto scatta da solo.',
    ]],
    ['Il passo', [
      'Invece di premere si può passare: tocca al prossimo, con lo stesso rischio.',
      'Se ne ha uno a testa per tutta la partita. Non torna quando si ricarica.',
    ]],
    ['Quando parte il colpo', [
      'Chi lo prende perde una vita. Con una vita sola è fuori.',
      'Se nel tamburo ci sono altri proiettili si continua con quello, senza girarlo. Se sono finiti si ricarica e si rigira.',
      'Tocca sempre a chi viene dopo.',
    ]],
    ['Chi vince', [
      'Fino all’ultimo: vince chi resta in gioco. 3 punti al primo, 2 al secondo, 1 al terzo; chi esce per primo non ne prende mai.',
      'A colpi: vince chi ne ha presi meno, anche in più di uno. In classifica ogni colpo preso toglie 1 punto.',
    ]],
  ],
  scelte: [
    { t: 'Il tamburo', o: [['6', 'come una rivoltella vera'], ['8', 'i turni a vuoto sono di più'], ['10', 'la tensione sale piano']] },
    { t: 'I proiettili', s: 'Quanti se ne mettono ogni volta che si ricarica.', o: [['1', 'la versione classica'], ['2', 'il doppio del rischio'], ['3', 'con 6 colpi è metà e metà'], ['4', 'si esce in fretta'], ['5', 'con 6 colpi uno solo è a vuoto']] },
    { t: 'Si gioca', s: 'In più di 14 è già scelto A colpi, così nessuno resta fuori a lungo.', o: [['Fino all’ultimo', 'chi finisce le vite esce, vince chi resta'], ['A colpi', 'non esce nessuno, vince chi ne prende meno']] },
    { t: 'Vite', s: 'Quanti colpi puoi prendere prima di uscire. Di partenza una, due se siete in meno di 5.', o: [['Una', 'al primo colpo sei fuori'], ['Due', 'al secondo'], ['Tre', 'al terzo']] },
    { t: 'Quanti colpi', s: 'Solo quando si gioca A colpi: quanti devono partirne prima della fine.', o: [['5', 'una partita corta'], ['8', 'il giusto'], ['12', 'una partita lunga']] },
    { t: 'Quando si gira', o: [['Una volta', 'solo quando si ricarica: ogni colpo a vuoto fa salire il rischio'], ['A ogni turno', 'prima di ogni turno si ricarica e si rigira: il rischio è sempre lo stesso']] },
    { t: 'I passo', s: 'Quante volte a testa si può saltare il turno, in tutta la partita.', o: [['Nessuno', 'si preme sempre'], ['Uno', 'da tenere per il momento peggiore'], ['Due', 'più scelte, partita un po’ più lunga']] },
    { t: 'Tempo', s: 'Per decidere. Poi il grilletto scatta da solo.', o: [['10 s', 'niente ripensamenti'], ['20 s', 'il giusto'], ['40 s', 'con calma']] },
    { t: 'Chi prende il colpo', o: [['Niente', 'si perde solo la vita, o il punto'], ['Mini penitenza', 'fa anche una mini penitenza']] },
    { t: 'Chi beve', o: [['Nessuno', 'non beve nessuno'], ['Chi prende il colpo', 'un sorso, solo se ha scelto di bere']] },
  ],
  nostre: ['Il passo, le vite e il gioco A colpi li abbiamo aggiunti noi. La versione più nota è un proiettile in un tamburo da sei, girato una volta.'],
  fonte: ['Le probabilità con uno o più proiettili, girando una volta o ogni volta', 'https://en.wikipedia.org/wiki/Russian_roulette'],
};
REGOLE.bomba = {
  scopo: 'Dire una cosa giusta e liberarsi della bomba prima che scoppi.',
  chi: 'Da 2 persone, meglio da 4.',
  parti: [
    ['Come si gioca', [
      'Chi comincia accende la miccia. In quel momento appare il tema: una categoria, oppure delle lettere.',
      'Chi ha la bomba dice ad alta voce una cosa giusta e la passa. Chi la riceve ne dice subito un’altra, sullo stesso tema.',
      'Sui telefoni si tocca «Detta! Passa» solo dopo averla detta. La TV mostra sempre a chi tocca, chi è in gioco e chi è fuori.',
      'Chi è senza telefono gioca lo stesso: passa la bomba con il tasto sulla TV.',
      'Il ticchettio accelera, ma quando scoppia non lo sa nessuno.',
    ]],
    ['Quali parole valgono', [
      'Quelle che si usano davvero, anche nomi propri, marche e parole straniere entrate nell’italiano.',
      'Con le lettere devono essere tutte vicine e nello stesso ordine: con «STR» vale strada, non storia.',
      'Una parola si dice una volta sola per bomba. Dalla bomba dopo si può ripetere.',
    ]],
    ['Se una parola non va bene', [
      'Si contesta subito, prima che chi ha la bomba dica la sua. La miccia intanto brucia.',
      'La bomba torna a chi ha detto quella parola, che ne dice un’altra e la rimanda alla stessa persona.',
      'Vale anche appena dopo il botto: se l’ultima parola non andava bene, è scoppiata in mano a chi l’ha detta. Dalla TV si può tornare indietro.',
      'Senza telefoni la bomba si ridà a mano. Se non siete d’accordo si vota per alzata di mano.',
    ]],
    ['Al botto', [
      'Chi ha la bomba in mano perde una vita. Con una vita sola è fuori.',
      'Comincia la bomba dopo chi l’ha fatta scoppiare. Se è fuori, comincia un altro.',
    ]],
    ['Chi vince', [
      'Fino all’ultimo: vince chi resta in gioco. 3 punti al primo, 2 al secondo, 1 al terzo; chi esce per primo non ne prende mai.',
      'A botti: vince chi l’ha fatta scoppiare meno volte, anche in più di uno. In classifica ogni botto toglie 1 punto.',
    ]],
  ],
  scelte: [
    { t: 'La bomba', o: [['Sui telefoni', 'salta da uno all’altro e la TV mostra a chi tocca. Servono almeno 3 telefoni'], ['Solo sulla TV', 'la TV dà il tema e il tempo, voi vi passate un mandarino']] },
    { t: 'Si gioca', s: 'In più di 14 è già scelto A botti, così nessuno resta fuori a lungo.', o: [['Fino all’ultimo', 'chi finisce le vite esce, vince chi resta'], ['A botti', 'non esce nessuno, come nella scatola']] },
    { t: 'Vite', s: 'Quante volte può scoppiarti in mano prima di uscire. Di partenza una, due se siete in meno di 5.', o: [['Una', 'al primo botto sei fuori'], ['Due', 'al secondo'], ['Tre', 'al terzo']] },
    { t: 'Quanti botti', s: 'Quanto dura la partita. Nella scatola sono 13.', o: [['5', 'una partita corta'], ['8', 'il giusto'], ['13', 'come nella scatola']] },
    { t: 'Che cosa si dice', o: [['Categorie', 'cose che c’entrano con il tema'], ['Lettere', 'parole che cominciano, finiscono o hanno dentro certe lettere'], ['Tutte e due', 'ogni volta una delle due, a caso']] },
    { t: 'La miccia', o: [['Corta', 'da 10 a 30 secondi'], ['Media', 'da 10 a 60 secondi'], ['Lunga', 'da 20 a 90 secondi'], ['Si accorcia', 'lunga all’inizio, sempre più corta verso la fine']] },
    { t: 'Chi contesta', s: 'Solo sui telefoni. Dal computer si può sempre.', o: [['Tutti', 'serve circa un telefono su tre, da 2 a 4: anche chi è fuori'], ['Chi riceve', 'chi ha appena avuto la bomba la rimanda indietro, una volta sola'], ['Chi comanda', 'admin e co-admin, dal telefono o dal computer']] },
    { t: 'A chi passa', s: 'Solo sui telefoni.', o: [['A caso', 'più spesso a chi l’ha avuta meno'], ['In giro', 'sempre nell’ordine che si vede sulla TV']] },
    { t: 'Il tema', s: 'Solo sui telefoni.', o: [['Uno per bomba', 'lo stesso fino al botto'], ['Cambia sempre', 'ce ne sono quattro, a ogni passaggio ne esce uno']] },
    { t: 'Al botto', o: [['Niente', 'si perde solo la vita, o il punto'], ['Mini penitenza', 'chi la fa scoppiare fa anche una mini penitenza']] },
    { t: 'Chi beve', o: [['Nessuno', 'non beve nessuno'], ['Chi la fa scoppiare', 'un sorso, solo se ha scelto di bere']] },
    { t: 'Volume', s: 'Il ticchettio si deve sentire bene.' },
  ],
  nostre: [
    'Nella scatola la bomba gira sempre verso sinistra e non esce nessuno. Qui di partenza va a caso, e chi la fa scoppiare esce.',
    'Nella scatola una parola dubbia si vota. Qui bastano abbastanza contestazioni dai telefoni.',
  ],
  fonte: ['Regolamento del gioco in scatola a cui ci ispiriamo', 'https://ultraboardgames.com/pass-the-bomb/game-rules.php'],
};

/* uno contro uno */
REGOLE.sfide = {
  scopo: 'Vincere una prova veloce, uno contro uno.',
  chi: 'In 2 alla volta. Con le squadre, uno per squadra.',
  parti: [
    ['Il turno', [
      'Escono due sfidanti e una prova, uguale per tutti e due. Se manca un oggetto si cambia prova.',
      'Si parte insieme e si hanno {tempo}. Se finite prima, si tocca «Finita».',
      'Gli altri votano chi ha vinto, oppure «Parità». Vince chi ha più voti. Se i due sfidanti sono pari ci si mette d’accordo, o si lancia la moneta.',
    ]],
    ['Punti', ['2 punti a chi vince. Se vince «Parità», 1 a testa.']],
  ],
  scelte: [
    { t: 'Tempo', s: 'Quanto dura la sfida.' },
  ],
};

/* da tavolo e di fortuna */
REGOLE.tombola = {
  scopo: 'Segnare per primi i numeri giusti sulla propria cartella.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Prima di iniziare', [
      'Ognuno ha una o più cartelle, sul telefono o di carta. Ogni cartella ha 15 numeri, 5 per riga.',
    ]],
    ['Come si gioca', [
      'La TV estrae un numero alla volta, da 1 a 90. Sul telefono si segna da solo, sulla carta lo segnate voi.',
      'Si vince in ordine: **ambo** 2 numeri, **terno** 3, **quaterna** 4, **cinquina** 5, sempre sulla stessa riga. Poi la **tombola**: tutta la cartella.',
      'Uscito un premio, si gioca per quello dopo.',
      'Dalla quaterna in poi il telefono dice a chi manca un numero solo. La TV dice quanti sono, non chi.',
      'Il telefono si accorge da solo di chi vince. Con la carta bisogna dirlo subito, prima del numero dopo.',
      'Se vincono in più persone con lo stesso numero, i soldi si dividono e i punti li prendono tutti interi.',
    ]],
    ['Punti', [
      'In classifica: 1 punto per ambo, terno, quaterna e cinquina, 3 per la tombola. 1 anche per il tombolino, se lo giocate.',
    ]],
  ],
  scelte: [
    { t: 'Cartelle su ogni telefono', o: [['Una', 'una a testa'], ['Due', 'due a testa'], ['Tre', 'tre a testa'], ['Solo di carta', 'la TV fa solo da tabellone']] },
    { t: 'Premi', o: [['Senza soldi', 'si gioca per i punti'], ['Con i soldi', 'dite quanto c’è in palio e il sito lo divide tra i premi']] },
    { t: 'Chi vince un premio', o: [['Può vincere anche il prossimo', 'pure con la stessa riga'], ['Non con la stessa riga', 'per il premio dopo gli serve un’altra riga, o un’altra cartella']] },
    { t: 'Tombolino', s: 'Se è acceso si continua dopo la tombola, e c’è un premio anche per chi la fa per secondo.' },
    { t: 'Estrazione', o: [['A mano', 'si preme per ogni numero'], ['Ogni 6 s', 'va da sola, veloce'], ['Ogni 10 s', 'va da sola, con calma']] },
  ],
  fonte: ['Come si gioca a tombola', 'https://filmora.wondershare.it/christmas/come-si-gioca-tombola.html'],
};
REGOLE.oca = {
  scopo: 'Arrivare per primi all’ultima casella.',
  chi: 'Da 2 persone, da soli o a squadre.',
  parti: [
    ['Il turno', [
      'Si tirano due dadi e si va avanti di altrettante caselle. Negli ultimi 6 passi si tira un dado solo.',
      'Poi si fa quello che dice la casella: si beve, si fa bere, ci si sfida, si confessa.',
      'A squadre l’oca è una sola, e ogni volta tira una persona diversa.',
    ]],
    ['Le caselle speciali', [
      '**Oca:** si rifanno gli stessi passi, al massimo tre volte di fila.',
      '**Taxi:** si salta avanti. **Dov’è la macchina?:** si torna un po’ indietro.',
      '**After:** si salta un turno.',
      '**Fila per il bagno:** si resta lì finché non arriva un altro, al massimo due turni.',
      '**Posto di blocco:** si riparte con un numero pari. Al secondo tiro si riparte comunque.',
      '**Messaggio all’ex:** si torna alla partenza.',
      'Se una casella vi sposta, quella dove arrivate non conta. Dopo l’oca invece sì.',
      'Una regola nuova vale per tutti finché non ne esce un’altra.',
    ]],
    ['Bere', [
      'Si beve a sorsi: al massimo 3 per casella, mai alla goccia.',
      'Chi non beve usa una bibita, o fa quello che c’è scritto in «Se non bevi». Chi guida non beve.',
    ]],
    ['Chi vince', [
      'Chi arriva all’ultima casella con il numero esatto. Chi lo supera torna indietro dei passi in più, se non avete scelto che basta arrivarci.',
      'Chi vince distribuisce 10 sorsi, al massimo 3 a persona. In classifica: 3 punti, anche a tutta la sua squadra.',
    ]],
  ],
  scelte: [
    { t: 'Che cosa avete da bere?', s: 'Birra, vino, cocktail o superalcolici: il tabellone parla anche di quello. Se avete solo superalcolici, i sorsi sono piccoli.' },
    { t: 'Le oche', o: [['Una a testa', 'ognuno ha la sua, fino a 10 persone'], ['A squadre', 'una per squadra, tira ogni volta una persona diversa']] },
    { t: 'Chi comincia', o: [['A caso', 'l’ordine lo decide il sito'], ['Il più alto', 'tirate tutti: comincia chi fa di più. Chi è pari ritira'], ['Il più basso', 'tirate tutti: comincia chi fa di meno. Chi è pari ritira']] },
    { t: 'Il tabellone', o: [['Corto, 30', 'partita veloce'], ['Normale, 50', 'la strada è più lunga']] },
    { t: 'L’arrivo', o: [['Numero esatto', 'chi supera l’ultima casella torna indietro, come nell’oca classica'], ['Basta arrivarci', 'vince anche chi la supera: si finisce prima']] },
    { t: 'Se raggiungi un’altra oca', o: [['Niente', 'state insieme sulla stessa casella'], ['Vi scambiate', 'lei va dove eri tu prima di tirare, come nell’oca classica']] },
  ],
  nostre: [
    'L’oca classica ha 63 caselle. Ponte, locanda, pozzo, labirinto, prigione e morte ci sono ancora: qui sono taxi, after, bagno, macchina, posto di blocco ed ex.',
  ],
  fonte: ['Gioco dell’oca, regole classiche', 'https://www.tradgames.org.uk/games/game-of-goose.htm'],
};
REGOLE.cavalli = {
  scopo: 'Puntare sul cavallo giusto e fare il tifo.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['Come si gioca', [
      'Accanto a ogni cavallo c’è quante volte su 100 vince. Ognuno punta su uno, dal telefono.',
      'Poi si corre. Il favorito vince più spesso, ma può anche arrivare ultimo.',
      'Le percentuali sono vere: chi vince esce a caso, con quelle probabilità.',
    ]],
    ['Punti', [
      'Chi ha il cavallo vincente prende da 1 a 5 punti: meno era probabile, più vale. Quanti sono è scritto accanto a ogni cavallo.',
      'Non si puntano soldi.',
    ]],
    ['Bere', [
      'Chi beve lo decidete prima. Chi non beve fa il verso del cavallo.',
    ]],
  ],
  scelte: [
    { t: 'Quanti cavalli', s: 'Più sono, più è difficile indovinare.' },
    { t: 'Chi beve un sorso', o: [['Chi perde', 'tutti, tranne chi ha il cavallo vincente'], ['Chi ha l’ultimo', 'solo chi ha puntato su quello che arriva ultimo'], ['Decide chi vince', 'fa bere chi vuole, fino a 3 sorsi'], ['Nessuno', 'si gioca solo per i punti']] },
  ],
  nostre: ['Con le carte i cavalli sono i quattro assi: si gira una carta alla volta e avanza quello dello stesso seme. Qui corrono da soli, ognuno con la sua percentuale.'],
  fonte: ['Corsa dei cavalli con le carte (Horserace)', 'https://en.wikipedia.org/wiki/Horserace_(drinking_game)'],
};
REGOLE.schedina = {
  scopo: 'Azzeccare tutte le partite che si mettono nella schedina.',
  chi: 'Da 2 persone. Giocano tutti insieme.',
  parti: [
    ['La schedina', [
      'A ogni giornata escono le partite, con dieci giocate e la quota di ognuna.',
      '1: vince la squadra scritta per prima. X: pareggio. 2: vince l’altra. 1X, 12 e X2 vanno bene con tutti e due i segni.',
      'Gol: segnano tutte e due. No gol: almeno una non segna. Over 2,5: tre gol o più in tutto. Under 2,5: al massimo due.',
      'Ognuno mette nella schedina le partite che vuole, da una a tutte. Una sola giocata per partita.',
      'Si può cambiare finché non si comincia. Le schedine degli altri si vedono solo dopo.',
    ]],
    ['Le quote', [
      'Quota 2 vuol dire che succede una volta su due, quota 4 una volta su quattro.',
      'Con più partite le quote si moltiplicano: 2,10 e 3,40 fanno 7,14.',
      'Il risultato si estrae alla chiusura delle schedine, con le stesse probabilità scritte nelle quote.',
    ]],
    ['Le partite', [
      'Si giocano tutte insieme. La TV va dove sta succedendo qualcosa, e dice i gol degli altri campi.',
      'Un gol annullato dal VAR non conta. Vale il risultato al triplice fischio, recupero compreso.',
    ]],
    ['Punti', [
      'La schedina vince solo se sono giuste tutte le partite che ci sono dentro: 10 punti per la quota. Basta un errore e non vale niente.',
      'I punti delle giornate si sommano. Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
      'Non si puntano soldi.',
    ]],
    ['Bere', [
      'Chi beve lo decidete prima. Chi non beve fa un coro da stadio.',
    ]],
  ],
  scelte: [
    { t: 'Quante giornate', s: 'I punti si sommano da una giornata all’altra.' },
    { t: 'Quante partite', s: 'Da quante si può scegliere a ogni giornata. Più sono, più gol si vedono; la schedina resta di quante ne vuoi.' },
    { t: 'Chi beve un sorso', o: [['Chi perde', 'a ogni giornata, chi ha sbagliato la schedina'], ['Decide chi vince', 'chi l’azzecca fa bere chi vuole'], ['Nessuno', 'si gioca solo per i punti']] },
  ],
  nostre: [
    'Nelle scommesse vere le quote sono più basse di quelle giuste: la differenza se la tiene il banco, e alla lunga ci perde chi gioca. Qui il banco non c’è.',
  ],
  fonte: ['Quote e probabilità nelle scommesse', 'https://en.wikipedia.org/wiki/Mathematics_of_bookmaking'],
};
REGOLE.roulette = {
  scopo: 'Nella classica, avere più punti degli altri all’ultimo giro. Nell’alcolica, bere meno degli altri.',
  chi: 'Da 2 persone. La ruota è una sola, e gira per tutti.',
  parti: [
    ['La ruota', [
      'È quella francese: i numeri da 1 a 36, metà rossi e metà neri, e un solo zero, verde.',
      'La pallina la lancia uno di voi, a turno. Quanto forte non conta: i 37 numeri hanno tutti la stessa probabilità.',
    ]],
    ['Si punta', [
      'Si parte tutti con 200 punti. A ogni giro ognuno mette le sue fiches dove vuole, anche su più posti. Chi non punta salta il giro.',
      'Le puntate si vedono sul tavolo, e si possono cambiare finché non si gira.',
      'Chi vince riprende la puntata e in più la vincita. Le altre puntate sono perse.',
    ]],
    ['Puntate sui numeri', [
      'Un numero solo, zero compreso: paga 35 a 1.',
      'Coppia, sulla riga tra due numeri vicini: paga 17 a 1. Anche lo zero con l’1, il 2 o il 3.',
      'Terzina, sul bordo di una fila di tre numeri: paga 11 a 1. Anche 0-1-2 e 0-2-3.',
      'Carré, sull’incrocio tra quattro numeri: paga 8 a 1. Anche 0-1-2-3.',
      'Sestina, sul bordo tra due file di tre: sei numeri, paga 5 a 1.',
    ]],
    ['Puntate più sicure', [
      'Dozzina: da 1 a 12, da 13 a 24 o da 25 a 36. Paga 2 a 1.',
      'Colonna: una delle tre file lunghe del tavolo, dodici numeri. Paga 2 a 1.',
      'Rosso o nero, pari o dispari, da 1 a 18 o da 19 a 36: pagano 1 a 1. Lo zero non è di nessuno di questi.',
    ]],
    ['Puntate della ruota', [
      'Sono più fiches in un colpo solo, su numeri vicini sulla ruota. Sul telefono stanno sotto «Ruota».',
      'Un numero e i suoi vicini: cinque numeri di fila sulla ruota, una fiche a testa.',
      'Vicini dello zero: 9 fiches, due su 0-2-3, due sul carré 25-29, una su 4-7, 12-15, 18-21, 19-22 e 32-35.',
      'Serie 5/8: 6 fiches, su 5-8, 10-11, 13-16, 23-24, 27-30 e 33-36.',
      'Orfanelli: 5 fiches, sull’1 e su 6-9, 14-17, 17-20 e 31-34.',
      'Gioco zero: 4 fiches, sul 26 e su 0-3, 12-15 e 32-35.',
    ]],
    ['Se esce lo zero', [
      'Vince chi ha puntato sullo zero, o su un gruppo che lo comprende. Dozzine e colonne perdono.',
      'Per rosso, nero, pari, dispari, 1-18 e 19-36 si sceglie prima di giocare che cosa succede.',
      'In prigione: se al giro dopo escono, si riprende la puntata senza vincita. Con un altro zero restano dentro. A fine partita ne torna metà.',
    ]],
    ['Punti', [
      'Chi resta senza fiches riparte da 50. Chi le ha tutte in prigione aspetta.',
      'Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
      'Non si puntano soldi.',
    ]],
    ['L’alcolica', [
      'Niente puntate e niente punti. I 36 numeri sono divisi tra voi, metà rossi e metà neri. In certi casi un numero è di due persone.',
      'Esce un numero rosso: beve chi ce l’ha. Esce un numero nero: chi ce l’ha sceglie chi beve, mai se stesso. Se non sceglie in tempo lo fa il caso.',
      'Da 1 a 12 è un sorso, da 13 a 24 sono due, da 25 a 36 tre. Con lo zero un sorso a tutti.',
      'Chi non beve fa tanti squat quanti erano i sorsi. Si beve a sorsi, mai alla goccia, e chi guida non beve.',
      'Alla fine perde chi ne ha presi di più.',
    ]],
    ['Bere nella classica', [
      'Chi beve lo decidete prima. Chi non beve gira su sé stesso.',
    ]],
  ],
  scelte: [
    { t: 'Come si gioca', o: [['Classica', 'come al casinò, con le fiches e i punti'], ['Alcolica', 'senza puntate: beve chi ha il numero che esce']] },
    { t: 'Quanti giri', s: 'Un giro dura circa quarantacinque secondi, venticinque nell’alcolica.' },
    { t: 'Se esce lo zero', o: [['Torna metà', 'su rosso, nero, pari, dispari, 1-18 e 19-36 si riprende metà della puntata'], ['In prigione', 'le stesse puntate restano lì fino al giro dopo'], ['Tutto perso', 'si perde tutto, tranne quello che era sullo zero']] },
    { t: 'Chi beve un sorso', o: [['Chi resta senza', 'chi finisce le fiches'], ['Allo zero', 'tutti, quando esce lo zero'], ['Nessuno', 'si gioca solo per i punti']] },
  ],
  nostre: [
    'Le vincite sono quelle vere del casinò: pagano come se i numeri fossero 36, ma sono 37. Per questo alla lunga vince il banco, e qui il banco non è nessuno.',
    'L’alcolica viene dalla roulette con i bicchierini numerati: beve chi ha il numero che esce. I sorsi per dozzina e il nero che fa bere un altro li abbiamo scelti noi.',
  ],
  fonte: ['Roulette', 'https://en.wikipedia.org/wiki/Roulette'],
};
REGOLE.ruotone = {
  scopo: 'Avere più punti degli altri all’ultimo giro.',
  chi: 'Da 2 persone. La ruota è una sola, e gira per tutti.',
  parti: [
    ['Si punta', [
      'Si parte tutti con 200 punti.',
      'A ogni giro ognuno mette le sue fiches dove vuole, anche su più posti: quattro numeri e quattro bonus. Chi non punta può comunque giocare i bonus.',
      'Si può cambiare finché non si gira. Le puntate degli altri si vedono solo dopo.',
    ]],
    ['Si gira', [
      'La ruota la gira uno di voi, a turno. Quanto forte non conta: gli spicchi sono 48 e hanno tutti la stessa probabilità.',
      'Se esce un numero, chi ci ha puntato prende la puntata moltiplicata per quel numero. Le altre puntate sono perse.',
      'Se esce un bonus si va a giocarlo. Metà degli spicchi sono bonus: in media ne esce uno ogni due giri.',
    ]],
    ['I bonus', [
      'Un bonus si gioca sempre, anche se non ci aveva puntato nessuno, e lo giocano tutti.',
      'La casa mette 10 punti a testa. Chi ci aveva puntato li aggiunge ai suoi: con 50 sui pacchi, ai Pacchi ne gioca 60.',
      'I punti giocati si moltiplicano per quello che esce nel bonus. Le puntate sugli altri posti sono perse.',
    ]],
    ['Pacchi', [
      'Quindici pacchi chiusi. Ognuno sceglie il suo, anche lo stesso di un altro, e moltiplica i suoi punti per quello che c’è dentro: da 1 a 25.',
      'Chi non sceglie prende un pacco a caso.',
    ]],
    ['Pallina', [
      'Uno di voi la lascia cadere tra i chiodi. La casella dove si ferma moltiplica i punti di tutti.',
      'Due caselle su dodici dicono «Doppio»: tutte le altre raddoppiano e la pallina si rilancia.',
    ]],
    ['Renne', [
      'Quattro renne corrono: Cometa, Fulmine, Freccia e Cupido. Ognuno sceglie la sua, anche la stessa di un altro.',
      'La prima moltiplica per 20, la seconda per 8, la terza per 3, la quarta per 1. Hanno tutte la stessa probabilità di vincere.',
      'Chi non sceglie prende una renna a caso.',
    ]],
    ['Slitta', [
      'Si sale tutti sulla slitta, che parte da ×12. A ogni tappa ognuno sceglie se scendere con quel premio o restare.',
      'Chi resta: metà delle volte sale a ×18, ×30, ×54, ×102 e ×198, metà delle volte cade e prende ×6. A ×198 scendono tutti.',
      'Chi non sceglie scende.',
    ]],
    ['Punti', [
      'Chi resta a zero riparte da 50.',
      'Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
      'Non si puntano soldi.',
    ]],
    ['Bere', [
      'Chi beve lo decidete prima. Chi non beve gira su sé stesso.',
    ]],
  ],
  scelte: [
    { t: 'Quanti giri', s: 'Un giro dura circa un minuto.' },
    { t: 'Chi gioca i bonus', o: [['Tutti', 'con 10 punti a testa della casa, più quelli puntati lì'], ['Chi ci ha puntato', 'gli altri guardano; se non ci ha puntato nessuno, entrano tutti con 10 punti']] },
    { t: 'Chi beve un sorso', o: [['Chi resta a zero', 'chi finisce i punti'], ['Al bonus', 'quando esce un bonus, chi non ci aveva puntato'], ['Nessuno', 'si gioca solo per i punti']] },
  ],
  nostre: [
    'La ruota, i bonus e i premi sono nostri. Nelle ruote dei casinò si perde alla lunga; qui ogni posto rende in media quello che si è puntato, e i 10 punti della casa sono in più, uguali per tutti.',
    'Gli spicchi: 12 per il 4, 6 per l’8, 4 per il 12, 2 per il 24, 8 per i pacchi, 6 per la pallina, 6 per le renne, 4 per la slitta.',
    'Quando si prova il gioco senza punti, un giro sì e uno no esce un bonus ancora da vedere. In una partita vera decide solo il caso.',
  ],
  fonte: ['Ruote della fortuna nei casinò: spicchi, vincite e vantaggio del banco', 'https://en.wikipedia.org/wiki/Big_Six_wheel'],
};
REGOLE.sicbo = {
  scopo: 'Avere più punti degli altri all’ultimo lancio.',
  chi: 'Da 2 persone. I tre dadi si lanciano una volta sola, per tutti.',
  parti: [
    ['Si punta', [
      'Si parte tutti con 200 punti.',
      'Prima di ogni lancio ognuno mette le sue fiches dove vuole, anche su più posti. Ogni puntata vale per conto suo. Chi non punta salta il lancio.',
      'Si può cambiare finché non si lancia. Le puntate degli altri si vedono solo dopo.',
      '«6:1» vuol dire che per ogni punto messo se ne vincono 6, e la puntata torna. Chi sbaglia perde la puntata.',
    ]],
    ['Si lancia', [
      'I dadi li lancia uno di voi, a turno. Come si scuote il bicchiere non conta: ogni faccia ha la stessa probabilità.',
    ]],
    ['Piccolo, Grande, Pari, Dispari', [
      'Piccolo: la somma dei tre dadi va da 4 a 10. Grande: da 11 a 17. Pari e Dispari: com’è la somma. Pagano 1:1.',
      'Se esce un tris perdono tutti e quattro.',
    ]],
    ['Un numero', [
      'Vince se il numero esce almeno su un dado. Paga 1:1 se esce una volta, 2:1 se esce due volte, 12:1 se esce tre volte.',
    ]],
    ['La somma', [
      'Si indovina la somma esatta. 4 e 17 pagano 62:1, 5 e 16 pagano 31:1, 6 e 15 pagano 18:1, 7 e 14 pagano 12:1, 8 e 13 pagano 8:1, 9 e 12 pagano 7:1, 10 e 11 pagano 6:1.',
      'La somma vale anche con un tris.',
    ]],
    ['Coppie e doppi', [
      'Coppia: due numeri diversi, devono uscire tutti e due. Paga 6:1.',
      'Doppio: lo stesso numero su almeno due dadi, quindi vince anche con il tris. Paga 11:1.',
    ]],
    ['Tris', [
      'Un tris preciso, per esempio tre 4: paga 180:1.',
      'Un tris qualsiasi: basta che i tre dadi siano uguali. Paga 31:1.',
    ]],
    ['Punti', [
      'Chi resta a zero riparte da 50.',
      'Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
      'Non si puntano soldi.',
    ]],
    ['Bere', [
      'Chi beve lo decidete prima. Chi non beve gira su sé stesso.',
    ]],
  ],
  scelte: [
    { t: 'Quanti lanci', s: 'Un lancio dura circa mezzo minuto.' },
    { t: 'Chi beve un sorso', o: [['Chi resta a zero', 'chi finisce i punti'], ['Chi perde di più', 'a ogni lancio, chi ha perso più punti di tutti'], ['Nessuno', 'si gioca solo per i punti']] },
  ],
  nostre: [
    'I posti e le vincite sono quelli del casinò di Singapore. In altri casinò alcune cifre cambiano: il doppio paga spesso 10:1 e il tris qualsiasi 30:1.',
    'Mancano solo le combinazioni di tre o quattro numeri scelti, che non ci sono in tutti i casinò.',
  ],
  fonte: ['Regolamento del Sic Bo di Marina Bay Sands, Singapore', 'https://gra.gov.sg/docs/default-source/game-rules/mbs/dice-games/mbs-sic-bo-game-rules---ver.-6.pdf'],
};
REGOLE.slot = {
  scopo: 'Avere più punti degli altri all’ultimo giro.',
  chi: 'Da 2 persone. La macchina è una sola, sulla TV.',
  parti: [
    ['Si punta', [
      'Si parte tutti con 100 punti.',
      'A ogni giro ognuno sceglie un simbolo e quanto puntarci: 10, 20, 50 oppure tutto. Chi non punta salta il giro.',
      'Si può cambiare finché non si gira. Le puntate degli altri si vedono solo dopo.',
    ]],
    ['Si gira', [
      'Con «Ognuno il suo giro» si gira a turno e ognuno ha il suo risultato. Comincia chi ha meno punti, chi è in testa gira per ultimo.',
      'Con «Uno per tutti» la macchina gira una volta sola, e il risultato vale per tutti. La leva la tira uno di voi, a turno.',
      'Chi tira la leva non cambia il risultato: ogni rullo ha 20 caselle e si può fermare su ognuna.',
      'Conta solo la riga in mezzo. Se il tuo simbolo esce una volta riprendi la puntata; due o tre volte la moltiplichi per il numero scritto accanto.',
    ]],
    ['Incassare o rischiare', [
      'Quando si sono fermati due rulli, chi ha già il suo simbolo sceglie. Incassare vuol dire prendere subito i punti offerti, comunque vada il terzo rullo.',
      'L’offerta è quello che la puntata vale in media in quel momento. Chi non sceglie rischia.',
    ]],
    ['Punti', [
      'Chi scende sotto 20 punti riparte da 20.',
      'Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
      'Non si puntano soldi.',
    ]],
    ['Bere', [
      'Chi beve lo decidete prima. Chi non beve fa il rumore della slot.',
    ]],
  ],
  scelte: [
    { t: 'La macchina gira', o: [['Ognuno il suo giro', 'a turno, ognuno con il suo risultato'], ['Uno per tutti', 'una volta sola, lo stesso risultato per tutti']] },
    { t: 'Quanti giri', s: 'Un giro dura circa mezzo minuto se è uno per tutti, 11 secondi a persona se ognuno ha il suo.' },
    { t: 'Chi beve un sorso', o: [['Chi resta a secco', 'chi scende sotto 20 punti'], ['Al tris', 'quando escono tre simboli uguali, chi aveva puntato su un altro. Se ognuno ha il suo giro: quando uno fa tris con il suo simbolo, tutti gli altri'], ['Nessuno', 'si gioca solo per i punti']] },
  ],
  nostre: [
    'Nelle slot vere la macchina restituisce meno di quello che si punta, e alla lunga ci perde chi gioca. Qui ogni simbolo rende in media quello che si è puntato.',
    'Le ciliegie escono 6 volte su 20, il limone 5, l’uva 4, il quadrifoglio 3, il diamante 2.',
  ],
  fonte: ['Come funzionano i rulli e le vincite di una slot', 'https://en.wikipedia.org/wiki/Slot_machine'],
};

/* fuori dai giochi: stesse voci, chiavi che non sono in G */
REGOLE.santa = {
  scopo: 'Scambiarsi i regali e scoprire qual è il migliore.',
  chi: 'Da 3 persone. Ognuno porta un pacco chiuso, senza dire di chi è.',
  parti: [
    ['Come si gioca', [
      'Il sito estrae una persona alla volta, che scarta il suo pacco davanti a tutti.',
      'Poi il regalo prende un voto da 1 a 100, e si scopre chi l’aveva portato, se non lo sapevate già.',
      'Nessuno scarta mai il pacco che ha portato lui.',
      'Con gli abbinamenti segreti il nome si legge sul telefono: ne basta uno, ve lo passate. Se non ce n’è nessuno, appare in TV per 4 secondi mentre gli altri chiudono gli occhi.',
    ]],
    ['Chi vince', [
      'Chi ha portato il regalo con il voto più alto. Alla fine esce la classifica dei regali.',
    ]],
    ['Variante con furto', [
      'Si può fare a voce, con «Chi scarta adesso». Invece di prendere un pacco nuovo si può rubare un regalo già aperto. Chi lo perde sceglie subito un altro pacco.',
      'Nello stesso turno un regalo si ruba una volta sola, e dopo tre furti il turno finisce. Alla fine chi ha scartato per primo può fare un ultimo scambio.',
      'In questo caso i voti si danno alla fine.',
    ]],
  ],
  scelte: [
    { t: 'Come fate il Secret Santa?', o: [
      ['Chi scarta adesso', 'esce una persona alla volta e sceglie un pacco sotto l’albero'],
      ['Chi scarta e quale pacco', 'esce anche di chi è il pacco da scartare'],
      ['Abbinamenti segreti', 'prima ognuno scopre in segreto a chi fare il regalo. Quando i pacchi sono pronti, si scarta'],
    ] },
    { t: 'Chi vota i regali?', o: [['Solo chi lo riceve', 'decide lui'], ['Tutti, si fa la media', 'il voto di chi l’ha portato non conta']] },
  ],
  fonte: ['Scambio di regali con furto (White Elephant)', 'https://whiteelephantrules.com/'],
};
REGOLE.missione = {
  scopo: 'Portare a termine una sfida senza farsi scoprire.',
  chi: 'Da 3 persone, con almeno 2 telefoni. Va avanti sotto agli altri giochi.',
  parti: [
    ['Come funziona', [
      'Ogni tanto a uno a caso arriva una sorpresa sul telefono. Quale, lo sa solo lui.',
      'Di solito è una parola strana da infilare nei discorsi entro 10 minuti, senza farsi notare. Si può cambiare una volta.',
      'A chi ha scelto di bere può capitare uno shottino.',
      'Si può sempre rifiutare. Chi non la vuole la spegne dal suo telefono.',
      'Non arriva mai durante Lupus e L’impostore.',
    ]],
    ['Punti', [
      'Se qualcuno vi becca, 1 punto a lui.',
      'Se la dite e nessuno se ne accorge, il gruppo ha un tentativo per capire chi è stato. Se sbaglia, 1 punto a voi.',
    ]],
  ],
  scelte: [],
};
REGOLE.shottino = {
  scopo: 'Uno shottino a sorpresa, ogni tanto, tra un turno e l’altro.',
  chi: 'Solo chi ha scelto «Beve» quando è entrato.',
  parti: [
    ['Come funziona', [
      'Può toccare a uno, a pochi, a una squadra o a tutti quelli che bevono. A volte vi salvate.',
      'Ognuno ha un massimo per la serata: arrivati lì, non esce più.',
      'Si può sempre dire di no. Chi guida non beve.',
    ]],
  ],
  scelte: [],
};
REGOLE.lettere = {
  scopo: 'Trovare la parola nascosta prima di finire i tentativi.',
  chi: 'Da soli o in quanti siete, con i telefoni o solo con la TV.',
  parti: [
    ['Un tentativo', [
      'Si scrive una parola con le lettere giuste di numero e si preme «Invio».',
      'Verde: la lettera è al posto giusto.',
      'Gialla: la lettera c’è, ma in un altro posto.',
      'Grigia: la lettera non c’è. Anche i tasti prendono lo stesso colore.',
      'Se scrivete due volte una lettera che c’è una volta sola, se ne colora una sola. L’altra resta grigia.',
    ]],
    ['Le parole', [
      'La parola da trovare è italiana e conosciuta: un nome al singolare, un aggettivo, niente nomi propri. Non ha accenti e non usa J, K, W, X e Y.',
      'Per provare vale qualsiasi parola italiana, anche al plurale o un verbo coniugato. Gli accenti si lasciano via: «città» si scrive CITTA.',
      'Se il sito non conosce una parola che esiste, inviatela di nuovo: la accetta.',
      'Una parola rifiutata non consuma il tentativo.',
    ]],
    ['Tutti insieme', [
      'Una parola sola per tutti, senza turni. Chi ha un’idea la scrive sul suo telefono e la invia.',
      'Vale la prima che arriva, e i tentativi sono di tutti. Chi stava scrivendo non perde niente: vede i colori nuovi e decide se inviare la sua.',
      'Chi non ha il telefono scrive sulla TV.',
    ]],
    ['A turno', [
      'A ogni tentativo tocca a uno. Scrive dal suo telefono, e gli altri possono suggerire.',
      'Per chi non ha il telefono si scrive sulla TV, o dal telefono di chi comanda.',
      'Con i tre puntini fate scrivere un altro, o chiudete e scoprite la parola.',
    ]],
    ['Ognuno per sé', [
      'Tutti cercano la stessa parola, ognuno sul suo telefono. La TV fa vedere solo i colori, non le lettere.',
      'Quando ha finito più di metà di voi, agli altri restano 2 minuti.',
      'Chi non ha il telefono gioca in coppia con chi ce l’ha.',
    ]],
    ['Punti', [
      'È per divertirsi: la classifica della serata non cambia.',
    ]],
  ],
  scelte: [
    { t: 'Quante lettere', s: 'Più la parola è lunga, più indizi dà ogni tentativo.', o: [['4', 'corta, ma ce ne sono tante simili'], ['5', 'la misura di sempre'], ['6', 'un po’ più lunga'], ['7', 'lunga'], ['8', 'per chi ama le parole']] },
    { t: 'Come si gioca', o: [['A turno', 'una parola sola sulla TV, un tentativo a testa'], ['Tutti insieme', 'una parola sola sulla TV: scrive chi vuole, senza turni'], ['Ognuno per sé', 'la stessa parola, ognuno sul suo telefono']] },
    { t: 'Tentativi', o: [['5', 'uno in meno del solito'], ['6', 'quelli di sempre'], ['8', 'con più calma']] },
    { t: 'Indizi', o: [['Liberi', 'si può provare qualsiasi parola'], ['Obbligatori', 'le lettere verdi restano al loro posto e le gialle vanno usate, in ogni tentativo dopo']] },
  ],
  nostre: ['La lunghezza a scelta, il gioco insieme, a turno o senza turni, e gli ultimi 2 minuti in «Ognuno per sé».'],
  fonte: ['Wordle, le regole', 'https://en.wikipedia.org/wiki/Wordle'],
};

/* da tavolo: forza 4, dama e scacchi */
REGOLE.forza4 = {
  scopo: 'Mettere quattro dei propri gettoni in fila prima dell’altro.',
  chi: 'In 2, persone o squadre. A squadre si fa una mossa a testa, oppure muove sempre il capitano.',
  parti: [
    ['Il turno', [
      'Il tavoliere ha 7 colonne e 6 righe. I colori e chi comincia escono a caso.',
      'A turno si sceglie una colonna e il gettone cade fino in fondo, o sopra a quelli che ci sono già. Una colonna piena non si può scegliere.',
      'Ogni mossa va fatta entro {tempo}. Se il tempo finisce, la colonna esce a caso.',
    ]],
    ['Chi vince', [
      'Vince chi mette per primo quattro gettoni in fila: in orizzontale, in verticale o in diagonale.',
      'Se il tavoliere si riempie senza quattro in fila è pari: non conta e si rigioca.',
      'A ogni partita comincia l’altro. In classifica: 2 punti a chi vince l’ultima.',
    ]],
  ],
  scelte: [
    { t: 'Quanto si gioca', o: [['Una partita', 'chi fa forza 4 ha vinto'], ['Al meglio di 3', 'bisogna vincerne 2'], ['Di 5', 'bisogna vincerne 3']] },
    { t: 'In squadra muove', o: [['Uno alla volta', 'una mossa a testa, in ordine. Gli altri possono consigliare'], ['Il capitano', 'muove sempre lui, gli altri consigliano']] },
    { t: 'Tempo', s: 'Quanto c’è per fare la mossa.' },
  ],
  nostre: ['Nella scatola non c’è un tempo per muovere.'],
  fonte: ['Forza 4, le regole', 'https://docs.kde.org/stable_kf6/it/kfourinline/kfourinline/kfourinline.pdf'],
};
REGOLE.dama = {
  scopo: 'Mangiare tutti i pezzi dell’altro, o lasciarlo senza mosse.',
  chi: 'In 2, persone o squadre. A squadre si fa una mossa a testa, oppure muove sempre il capitano.',
  parti: [
    ['Come si comincia', [
      'Si gioca alla dama italiana: 12 pedine a testa sulle caselle scure, con una casella scura in basso a destra.',
      'I colori escono a caso. Comincia il Bianco.',
    ]],
    ['Come si muove', [
      '**La pedina** va avanti di una casella in diagonale. Quando arriva sull’ultima riga diventa dama, e il turno finisce lì.',
      '**La dama** va di una casella in diagonale, avanti e anche indietro.',
    ]],
    ['Come si mangia', [
      'Si salta un pezzo dell’altro se è nella casella accanto e quella dopo è vuota. La pedina mangia solo in avanti, la dama anche indietro.',
      'La pedina non può mangiare la dama.',
      'Se dopo il salto si può mangiare ancora, si continua con lo stesso pezzo.',
      'Chi può mangiare deve farlo. I pezzi che possono farlo hanno il bordo giallo.',
    ]],
    ['Se si può mangiare in più modi', [
      'Si sceglie dove si mangiano più pezzi.',
      'A parità, si mangia con la dama e non con la pedina.',
      'Tra due dame, dove si mangiano più dame. Se è pari anche questo, dove si mangia prima una dama.',
      'Se è ancora pari si sceglie. Non serve ricordarselo: si possono fare solo le mosse giuste.',
    ]],
    ['Come finisce', [
      'Vince chi mangia tutti i pezzi, o se tocca all’altro e non può muovere.',
      'Si vince anche se l’altro si arrende o finisce il suo tempo.',
      'È patta se si è d’accordo, dopo 40 mosse a testa senza prese e senza muovere pedine, o se la stessa posizione torna tre volte.',
      'In classifica: 3 punti a chi vince, 1 a testa se è patta.',
    ]],
  ],
  scelte: [
    { t: 'Tempo a testa', o: [['3 min', 'si gioca in fretta'], ['5 min', 'il tempo giusto per una serata'], ['10 min', 'con più calma'], ['Senza limite', 'ognuno pensa quanto vuole']] },
    { t: 'Mosse possibili', o: [['Si vedono', 'toccato un pezzo si vede dove può andare'], ['Nascoste', 'per chi la sa già']] },
    { t: 'In squadra muove', o: [['Uno alla volta', 'una mossa a testa, in ordine. Gli altri possono consigliare'], ['Il capitano', 'muove sempre lui, gli altri consigliano']] },
  ],
  nostre: [
    'In gara la patta per 40 mosse va chiesta all’arbitro: qui scatta da sola. La patta se la posizione torna tre volte è nostra.',
    'Soffiare un pezzo non si può: la federazione l’ha tolto, perché mangiare è obbligatorio.',
  ],
  fonte: ['Federazione Italiana Dama, corso base di dama italiana', 'https://www.federdama.it/cms/attachments/871_05_All%203.1_Corso_Base_Dama_Italiana%20x%20FID_2014_Vers%201_0.pdf'],
};
REGOLE.scacchi = {
  scopo: 'Dare scacco matto: attaccare il re dell’altro in modo che non possa salvarsi.',
  chi: 'In 2, persone o squadre. A squadre si fa una mossa a testa, oppure muove sempre il capitano.',
  parti: [
    ['Come si comincia', [
      'I colori escono a caso. Comincia il Bianco.',
      'Si muove un pezzo alla volta. Se si arriva su un pezzo dell’altro lo si mangia. Solo il cavallo salta sopra agli altri pezzi.',
    ]],
    ['Come si muovono i pezzi', [
      '**La torre** va dritta, quanto vuole. **L’alfiere** va in diagonale, quanto vuole. **La donna** fa tutte e due le cose.',
      '**Il cavallo** va a L: due caselle dritte e una di lato.',
      '**Il re** va di una casella in ogni direzione.',
      '**Il pedone** va avanti di una casella, o di due alla sua prima mossa. Mangia solo in diagonale, in avanti.',
    ]],
    ['Le mosse speciali', [
      '**Arrocco:** il re va di due caselle verso una torre, e la torre gli passa accanto. Si può se non si sono mai mossi e tra loro è vuoto.',
      'Non si arrocca se il re è sotto scacco, o se passa o arriva su una casella attaccata.',
      '**Presa al varco:** se un pedone fa due passi e si ferma accanto a un pedone dell’altro, questo lo può mangiare come se ne avesse fatto uno. Solo alla mossa subito dopo.',
      '**Promozione:** il pedone che arriva in fondo diventa donna, torre, alfiere o cavallo, a scelta.',
    ]],
    ['Scacco e scacco matto', [
      'Un re attaccato è sotto scacco, e la casella diventa rossa. Bisogna salvarlo subito: spostandolo, mettendo un pezzo in mezzo o mangiando chi attacca.',
      'Se non si può salvare è scacco matto, e la partita è finita.',
      'Una mossa che lascia il proprio re sotto scacco non si può fare.',
    ]],
    ['Come finisce', [
      'Vince chi dà scacco matto, o se l’altro si arrende o finisce il suo tempo.',
      '**Stallo:** se chi deve muovere non può, ma non è sotto scacco, è patta.',
      'È patta anche se si è d’accordo, se la stessa posizione torna tre volte, o dopo 50 mosse a testa senza prese e senza muovere pedoni.',
      'È patta se con i pezzi rimasti nessuno può dare matto. Se finisce il tempo ma l’altro non potrebbe mai dare matto, è patta.',
      'In classifica: 3 punti a chi vince, 1 a testa se è patta.',
    ]],
  ],
  scelte: [
    { t: 'Tempo a testa', o: [['5 min', 'una partita lampo'], ['10 min', 'il tempo giusto per una serata'], ['20 min', 'con più calma'], ['Senza limite', 'ognuno pensa quanto vuole']] },
    { t: 'Mosse possibili', o: [['Si vedono', 'toccato un pezzo si vede dove può andare'], ['Nascoste', 'per chi sa già giocare']] },
    { t: 'In squadra muove', o: [['Uno alla volta', 'una mossa a testa, in ordine. Gli altri possono consigliare'], ['Il capitano', 'muove sempre lui, gli altri consigliano']] },
  ],
  nostre: ['In torneo la patta per posizione tornata tre volte, o per 50 mosse, va chiesta. Qui scatta da sola.'],
  fonte: ['Regolamento degli scacchi FIDE 2023, Federazione Scacchistica Italiana', 'https://www.federscacchi.com/fsi/phocadownload/Regolamenti/Regolamento_del_gioco_degli_scacchi/d20230109154337_laws2023-ita-finale.pdf'],
};
REGOLE.frecce = {
  scopo: 'Tirare tre freccette a turno e chiudere prima degli altri, o fare più punti.',
  chi: 'Da soli o in quanti siete, ognuno per sé o a squadre.',
  parti: [
    ['Il lancio', [
      'Tre freccette a turno. La freccetta va da sola a destra e a sinistra: un tocco la ferma su quella riga.',
      'Poi la barra della potenza si riempie e si svuota: un altro tocco lancia. Più è piena, più la freccetta arriva in alto.',
      'I colori della barra sono quelli del bersaglio su quella riga: fermandola sul rosso in alto si prende quel rosso.',
      'Chi aspetta troppo vede andare tutto più veloce. Chi non ha il telefono tira dalla TV, con un pulsante solo.',
      'Vale il punto dove si vede la punta. Fuori dai numeri è zero, e la freccetta non si ritira.',
    ]],
    ['Il bersaglio', [
      'Ogni spicchio vale il suo numero. L’anello stretto fuori vale doppio, quello in mezzo triplo.',
      'Il centro rosso vale 50 e conta come un doppio. Il verde intorno vale 25.',
      'Il massimo con tre freccette è 180: tre volte il triplo 20.',
    ]],
    ['Veloce', [
      'Si sommano tutti i punti. Finiti i turni vince chi ne ha di più.',
      'Se sono pari in testa, tirano un altro turno solo loro, finché uno è avanti.',
    ]],
    ['301 e 501', [
      'Si parte da 301 o da 501 e si toglie quello che si fa. Vince chi arriva per primo a zero esatto.',
      'L’ultima freccetta deve finire in un doppio o nel centro rosso.',
      'Sballi se vai sotto zero, se resta 1 o se arrivi a zero senza un doppio. Il turno finisce e torni ai punti che avevi prima di tirarlo.',
      'Quando si può chiudere con le freccette rimaste, sulla TV e sul telefono c’è scritto come.',
    ]],
    ['Cricket', [
      'Contano solo i numeri dal 15 al 20 e il centro. Uno spicchio dà un segno, il doppio due, il triplo tre. Il centro verde ne dà uno, il rosso due.',
      'Con tre segni il numero è chiuso, ed è tuo. I segni in più valgono punti, quanto il numero, finché c’è un altro che non l’ha chiuso.',
      'Vince chi ha chiuso tutto e ha almeno i punti di chi ne ha di più. Se è dietro continua a tirare.',
    ]],
    ['A squadre', [
      'I punti sono della squadra. A ogni turno tira uno diverso, a giro.',
    ]],
    ['Chi comincia', [
      'L’ordine è a caso. Se si gioca al meglio di 3 o di 5, ogni partita la comincia il prossimo.',
    ]],
    ['Punti', [
      '3 punti in classifica a chi vince, a testa se è una squadra. Da soli non se ne danno.',
      'Dai tre puntini si può chiudere prima: vince chi è avanti in quel momento.',
    ]],
  ],
  scelte: [
    { t: 'Partita', o: [['Veloce', 'pochi turni a testa, vince chi fa più punti'], ['301', 'da 301 a zero'], ['501', 'da 501 a zero, la partita dei campionati'], ['Cricket', 'si chiudono i numeri dal 20 al 15 e il centro']] },
    { t: 'Chi gioca', o: [['Ognuno per sé', 'uno contro tutti'], ['A squadre', 'da quattro persone in su, tira uno alla volta']] },
    { t: 'Lancio', s: 'Uguale per tutti.', o: [['Facile', 'freccetta e potenza vanno piano'], ['Normale', 'velocità media'], ['Difficile', 'vanno veloci, e la barra non ha i colori']] },
    { t: 'Turni a testa', s: 'Solo in Veloce.', o: [['3', 'nove freccette'], ['5', 'quindici freccette'], ['8', 'ventiquattro freccette']] },
    { t: 'Vince chi', s: 'Tranne in Veloce.', o: [['Una partita', 'chi vince la prima'], ['Al meglio di 3', 'chi arriva a due partite'], ['Di 5', 'chi arriva a tre']] },
    { t: 'Per chiudere', s: 'In 301 e 501.', o: [['Con un doppio', 'la regola ufficiale'], ['Libera', 'basta arrivare a zero esatto, e può restare 1']] },
    { t: 'Per cominciare', s: 'In 301 e 501.', o: [['Subito', 'la regola ufficiale: i punti contano dalla prima freccetta'], ['Con un doppio', 'i punti contano solo dopo il primo doppio, che vale anche lui']] },
    { t: 'Chi beve', o: [['Nessuno', 'si gioca solo per i punti'], ['Chi arriva ultimo', 'un sorso a chi arriva ultimo, se ha scelto di bere. A squadre beve tutta la squadra']] },
  ],
  nostre: ['La partita Veloce, la difficoltà del lancio e l’ordine a caso: nelle gare si tira al centro, e comincia chi ci va più vicino.'],
  fonte: ['World Darts Federation, regolamento di gioco', 'https://site.dartswdf.com/wp-content/uploads/2020/05/2018-02-28_WDF_Playing_and_Tournament_Rules_rev20.pdf'],
};
REGOLE.fronte = {
  scopo: 'Scoprire quale personaggio si ha in fronte, facendo domande agli altri.',
  chi: 'Da 2 persone. Il meglio è in 4 o 5: se siete di più fate più cerchi, ognuno con le sue domande.',
  parti: [
    ['Il telefono in fronte', [
      'Il sito dà un personaggio a ognuno. Lo vedono tutti tranne chi ce l’ha.',
      'Tocca «Mettilo in fronte», gira il telefono di traverso e appoggialo alla fronte con lo schermo verso gli altri. Dopo 3, 2, 1 appare il nome.',
      'Per abbassarlo tocca prima lo schermo: il nome si copre. Su molti telefoni si copre anche da solo, appena lo inclini o lo giri verso di te.',
      'Non serve tenerlo su tutto il tempo: gli altri leggono il tuo personaggio anche dal loro telefono, toccando il tuo nome.',
      'La prima volta un iPhone può chiedere il permesso di usare il movimento: serve solo a capire se è girato.',
    ]],
    ['Le domande', [
      'La TV dice chi comincia, poi si va in giro. Domande e risposte sono a voce.',
      'Si fanno domande da sì o no: «Sono un uomo?», «Sono italiano?», «Sono un cantante?».',
      'Se la risposta è sì fai un’altra domanda. Se è no tocca a chi viene dopo.',
      'Se gli altri non lo sanno, o la risposta è «dipende», lo dicono e fai un’altra domanda.',
      'Provare un nome vale come una domanda: se è sbagliato tocca al prossimo.',
    ]],
    ['Se non lo conosce', [
      'Quando gli altri si accorgono che non conosce il suo personaggio, lo cambiano: dal telefono toccano il suo nome e poi «Non lo conosce, cambia».',
      'Con «Scrivilo tu» si sceglie un nome qualsiasi, anche quello di un amico.',
      'Si può fare anche dalla TV, toccando il nome della persona. Il personaggio di prima non viene mostrato.',
    ]],
    ['Chi non ha il telefono', [
      'Gioca come tutti: il suo personaggio lo leggono gli altri sul loro telefono.',
      'Se lo vuole in fronte se lo fa prestare: si tocca il suo nome e poi «In fronte a…».',
      'Serve almeno un telefono collegato.',
    ]],
    ['Chi vince', [
      'Chi indovina lo segna dal suo telefono, oppure lo segnano gli altri o la TV. Solo allora il personaggio appare sulla TV.',
      'In classifica: 3 punti al primo, 2 al secondo, 1 al terzo.',
      'Chi ha già indovinato continua a rispondere. La partita finisce quando hanno indovinato tutti, o quando toccate «Basta così».',
      'Se sulla TV avete toccato la persona sbagliata, toccatela di nuovo: riceve un personaggio nuovo.',
    ]],
  ],
  scelte: [
    { t: 'Chi può uscire', o: [['Di tutto', 'persone vere e personaggi inventati'], ['Persone vere', 'cantanti, attori, sportivi, politici'], ['Inventati', 'film, serie, cartoni, videogiochi']] },
    { t: 'Quanto sono famosi', o: [['Famosissimi', 'quelli che conoscono tutti'], ['Tutti', 'anche quelli che qualcuno non conosce']] },
  ],
  nostre: [
    'Di solito si gioca con un bigliettino attaccato alla fronte: qui c’è il telefono.',
    'Il cambio del personaggio e i punti ai primi tre.',
  ],
};
