// La guida con le immagini: «Come funziona» (come) e «Guarda un turno» di ogni gioco. Una frase per immagine, massimo tre.
// Le immagini sono guida/<gioco><numero>.webp (la TV) e guida/<gioco><numero>t.webp (il telefono): si rifanno con tests/guida.js.
// Una frase che comincia con «TV:» non ha il telefono. foto: di quale immagine si tratta, se è di un altro gioco.
const GUIDA = {
  come: [
    'Ognuno inquadra il codice con il telefono e scrive il suo nome. Non si installa niente.',
    'Si sceglie un gioco da qui, oppure dal telefono di chi è entrato per primo.',
    { foto: 'tabu1', t: 'La TV è per tutti, il telefono è solo tuo: parole, ruoli e carte segrete li vedi lì.' },
  ],
  oca: [
    'Quando tocca a te tiri i dadi dal telefono, e la tua oca avanza.',
    'La casella dice che cosa succede: un sorso, una sfida, una confessione. Poi tocca al prossimo.',
  ],
  meme: [
    'La stessa foto per tutti. Scrivi la tua battuta sul telefono.',
    'La TV mostra i meme senza dire di chi sono. Vota il più divertente: non il tuo.',
  ],
  carte: [
    'La frase ha un buco. Tocca una delle tue carte per riempirlo.',
    'Le frasi si leggono ad alta voce, senza nomi. Poi vota la più bella.',
  ],
  disegna: [
    'Uno disegna con il dito, e il disegno appare sulla TV. La parola la vede solo lui.',
    'TV: Gli altri la urlano. 2 punti a chi la dice per primo, 1 a chi ha disegnato.',
  ],
  mai: [
    'Chi è di turno sceglie la frase, oppure ne scrive una sua.',
    'Rispondi dal telefono, la verità.',
    'TV: Ora si vede chi l’ha fatto. Uno, a sorpresa, racconta com’è andata.',
  ],
  probabile: [
    'Vota in segreto la persona più adatta. Vale anche votare te.',
    'TV: Il più votato ha pochi secondi per difendersi.',
  ],
  completa: [
    'Finisci la frase come vuoi. Nessuno sa che l’hai scritta tu.',
    'Le risposte appaiono senza nome: indovina chi le ha scritte.',
  ],
  lati: [
    'Due possibilità, nessuna via di mezzo. Scegli dal telefono.',
    'TV: 1 punto a chi sta con la maggioranza. Se sei l’unico della tua idea, 3 punti a te.',
  ],
  nomi: [
    'Una lettera, una parola per categoria. Se non le trovi tutte consegni lo stesso.',
    'Si guardano le parole di tutti. Una non ti convince? Tocca «Non valida».',
  ],
  binari: [
    'Il capitano tocca una carta e la gioca. I compagni gliene propongono una, con una nota.',
    'Poi si parla. Chi guida sceglie il binario e tira la leva: chi è lì finisce sotto.',
  ],
  buzzer: [
    'Uno fa una domanda a voce. Chi la sa preme il pulsante grande sul telefono.',
    'La TV dice chi è stato il primo, e di quanto. Se sbaglia tocca al secondo.',
  ],
  trivia: [
    'Leggi la domanda sulla TV e tocca la risposta. Non si può cambiare.',
    'Quella giusta resta accesa. 1 punto in più al più veloce.',
  ],
  sapientoni: [
    'Chi è di turno sceglie una casella: più vale, più è difficile.',
    'Risponde a voce. Poi appare la risposta, e un altro dice se era giusta.',
  ],
  fake: [
    'È successo davvero? Tocca «Vera» o «Fake» sul telefono.',
    'Poi si scopre che cos’è successo. Se vuoi, apri l’articolo.',
  ],
  lingua: [
    'Che lingua è? Tocca la risposta sul telefono.',
    'TV: Poi provate a indovinare che cosa vuol dire. Chi ci riesce prende 1 punto in più.',
  ],
  emoji: [
    'Riconosci il titolo? Tocca «La so!» prima degli altri e dillo ad alta voce.',
    'TV: Il primo che lo dice giusto prende il punto.',
  ],
  numero: ['Scrivi il tuo numero sul telefono. Gli altri non lo vedono.', 'TV: Vince chi si è avvicinato di più.'],
  impostore: [
    'Tieni premuto per leggere la parola. Chi non ce l’ha è l’impostore.',
    'La TV mostra l’ordine. Quando tocca a te di’ una sola parola collegata.',
    'Poi si discute e si vota chi stava fingendo. Chi è più votato è fuori.',
  ],
  lupus: [
    'Tocca la carta per scoprire chi sei. Non farla vedere a nessuno.',
    'Di notte si sceglie in silenzio dal telefono. La TV non dice chi sta facendo che cosa.',
    'Di giorno si discute e si vota chi mandare al rogo.',
  ],
  vero: [
    'Racconta una cosa su di te. Sul telefono segni in segreto se è vera.',
    'Gli altri fanno domande e poi votano: vera o falsa?',
  ],
  conosci: [
    'Una domanda su uno di voi: lui risponde la verità, gli altri provano a indovinarla.',
    'TV: In verde la sua risposta. 1 punto a chi ha scelto la stessa.',
  ],
  bevi: [
    'Fai una domanda scomoda a chi è uscito: la scrivi tu o te la fai suggerire.',
    'Chi la riceve sceglie: risponde davanti a tutti, oppure beve o fa una penitenza.',
  ],
  soldi: [
    'Per quella cifra lo faresti? Rispondi in segreto.',
    'TV: 1 punto a chi sta con la maggioranza. Qualcuno dell’altra parte spiega perché.',
  ],
  ovvia: [
    'Uno per squadra: chi si prenota per primo risponde. La risposta più in alto vince la sfida.',
    'Chi presenta ha la lista sul telefono: ascolta, e tocca la risposta che c’è.',
    'TV: Al terzo errore gli altri hanno una risposta sola per rubare tutto.',
    ],
  raffica: [
    'Quando tocca a te scegli una categoria: otto domande, un tempo solo.',
    'Un altro legge ad alta voce. Vede anche la risposta e segna giusta o sbagliata.',
    'TV: Finito il tempo si vedono tutte le risposte. 1 punto per ogni giusta.',
  ],
  rovescio: [
    'Domande facilissime: chi è di turno deve dire la risposta sbagliata.',
    'Un altro legge e tocca quella che sente. Verde va avanti, rossa si riparte.',
    'TV: Conta la fila più lunga prima che finisca il tempo.',
  ],
  tabu: [
    'Fai indovinare la parola alla tua squadra senza dire le cinque vietate.',
    'Gli avversari vedono la stessa carta: se te ne scappa una toccano «Taboo!».',
  ],
  sintonia: [
    'Solo tu vedi il bersaglio tra i due estremi. Dai un indizio che stia proprio lì.',
    'La tua squadra sposta la lancetta con il dito: sulla TV si muove in diretta.',
    'TV: Si scopre il bersaglio: 4 punti al centro, poi 3 e 2. Gli altri 1 punto se il lato era giusto.',
  ],
  fronte: [
    'Tocca «Mettilo in fronte» e gira il telefono: il nome esce solo dopo. Sotto leggi chi sono gli altri.',
    'TV: Chi ha indovinato si scopre qui. Per segnarlo si tocca il suo nome, o lo fanno gli altri dal telefono.',
  ],
  lettere: [
    'Scrivi una parola: verde è al posto giusto, gialla c’è ma va spostata, grigia non c’è.',
    'TV: Un tentativo a testa, e gli altri aiutano. Trovata la parola, se volete ne parte un’altra.',
  ],
  frecce: [
    'Un tocco ferma la freccetta, un altro la lancia: più la barra è piena, più arriva in alto.',
    'TV: La freccetta si pianta sulla TV. Tre a turno, poi tocca al prossimo.',
  ],
  mimi: [
    'Uno mima, senza parlare. La parola sta sul suo telefono e su quello di chi controlla.',
    'TV: Finito il tempo si chiede anche dell’ultima parola. Poi tocca all’altra squadra.',
  ],
  intesa: [
    'In due vedono la parola e fanno una domanda insieme, una parola a testa.',
    'Il terzo tocca «Stop» appena la sa, e ha 3 secondi per dirla.',
  ],
  chi: [
    'Una squadra fa una domanda da sì o no, l’altra risponde dal telefono.',
    'Poi chi ha chiesto abbassa i personaggi che non possono essere.',
  ],
  navale: [
    'Il capitano mette le navi dove vuole, dal telefono. Gli altri non le vedono.',
    'Si tocca una casella e si spara: chi colpisce continua. Vince chi affonda tutta la flotta.',
  ],
  schedina: ['Metti le partite che vuoi: le quote si moltiplicano, ma devi azzeccarle tutte.', 'TV: Poi si gioca, e si vede chi vincerebbe in quel momento.'],
  sicbo: ['Tocca dove vuoi puntare: i posti sono divisi in quattro pagine.', 'TV: I dadi si fermano e si accendono i posti che vincono.'],
  ruotone: ['Tocca dove vuoi puntare, anche su più posti: ogni tocco mette una fiche.', 'Se esce un bonus lo giocano tutti, anche dal telefono. Chi ci aveva puntato gioca con più punti.'],
  roulette: ['Tocca un numero, un colore o la riga tra due numeri: ogni tocco mette una fiche.', 'TV: A turno uno lancia la pallina con il dito. Meno numeri copri, più vinci.'],
  slot: ['Tocca un simbolo e quanto ci punti: più è raro, più rende.', 'Dopo due rulli, chi ha già il suo simbolo incassa subito o rischia sul terzo.'],
  cavalli: ['Punta su un cavallo. Quello che vince meno spesso vale più punti.', 'TV: Poi si corre, e si fa il tifo.'],
  bomba: [
    'La TV mostra a chi tocca. Hai la bomba: di’ una cosa giusta, poi tocca «Detta! Passa».',
    'TV: Quando scoppia, chi ce l’ha in mano è fuori. Se l’ultima parola non valeva, si corregge.',
  ],
  russa: [
    'Quando tocca a te la rivoltella è sul tuo telefono: premi il grilletto, o usa il tuo unico passo.',
    'TV: Chi trova il proiettile è fuori. Poi si ricarica, si rigira e tocca al prossimo.',
  ],
  cinque: [
    'Uno legge la frase ad alta voce. Il tempo parte solo quando tocca «OK, via!».',
    'L’altro deve dire tre cose prima che il tempo finisca.',
  ],
  stress: [
    'Il giudice legge le domande e segna le risposte, mentre qualcuno disturba chi risponde.',
    'TV: Con almeno 3 giuste i punti sono di chi risponde. Con 2 o meno, di chi disturba.',
  ],
  tris: ['Tocca una casella, quando è il tuo turno.', 'TV: Vince chi mette tre segni in fila.'],
  forza4: [
    'Tocca una colonna, e il gettone cade. Puoi anche scorrere con il dito e lasciarlo dove vuoi.',
    'TV: Vince chi ne mette quattro in fila, anche in diagonale.',
  ],
  dama: [
    'Tocca una pedina e poi dove va. Se ha il bordo giallo può mangiare, e deve farlo.',
    'TV: In fondo la pedina diventa dama, e va anche indietro. Vince chi mangia tutto.',
  ],
  scacchi: [
    'Tocca un pezzo: i punti verdi dicono dove può andare. Oppure trascinalo.',
    'TV: Un re attaccato diventa rosso. Se non può salvarsi è scacco matto.',
  ],
  sfide: ['In due fanno la stessa prova, davanti a tutti.', 'Gli altri votano chi ha vinto: 2 punti.'],
  briscola: [
    'Le tue carte sono sul telefono, il tavolo è sulla TV. Tocca una carta e giocala.',
    'TV: Alla fine si contano i punti delle carte prese.',
  ],
  uno: [
    'Quelle che puoi giocare sono accese: stesso colore, stesso numero o stesso simbolo.',
    'Ti restano due carte? Tocca «Uno!» prima di giocare la penultima.',
  ],
  bugia: [
    'La TV dice a che carta si gioca. Metti da una a tre carte coperte: possono essere quelle, o una bugia.',
    'Non credi a chi ha giocato prima di te? Tocca «Bugiardo!». Chi ha torto preme il grilletto.',
  ],
  bugiad: [
    'Vedi solo i tuoi dadi. Di’ quanti ce ne sono con lo stesso numero sotto tutti i bicchieri, sempre più di chi ha parlato prima.',
    'TV: Qualcuno non ci crede: si alzano i bicchieri e si contano. Chi ha torto perde una vita.',
  ],
  blackjack: [
    'Punta con le fiches. Sono finte, e tutti partono con le stesse.',
    'Avvicinati a 21 senza superarlo: «Carta» ne chiede un’altra, «Stai» ti ferma.',
  ],
  scopa: [
    'Scegli una carta: il telefono ti fa vedere che cosa prende.',
    'TV: A fine mano si contano carte, denari, settebello, primiera e scope.',
  ],
  scopone: [
    'Nove carte a testa, subito. Scegli una carta e guarda che cosa prende.',
    'TV: A fine mano si contano carte, denari, settebello, primiera e scope.',
  ],
  tressette: [
    'Si risponde con lo stesso seme, se ce l’hai: le carte che non puoi giocare sono spente.',
    'TV: Contano le carte prese. Vince chi arriva per primo al traguardo.',
  ],
  poker: [
    'Due carte solo tue sul telefono, cinque per tutti sulla TV. Quando tocca a te decidi se lasciare o puntare.',
    'TV: Vince il piatto chi ha il punto più alto, o chi resta da solo.',
  ],
  burraco: [
    'Peschi, cali i tuoi giochi e scarti, tutto dal telefono. Sulla TV ci sono i giochi di tutti.',
    'TV: Alla fine i conti li fa il sito.',
  ],
  tombola: [
    'La TV estrae i numeri. Sulla tua cartella si segnano da soli.',
    'TV: Quando qualcuno fa ambo, terno o tombola, la TV se ne accorge.',
  ],
};
