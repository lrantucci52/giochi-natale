// Quello che scrivono e dicono i giocatori finti di «Dai un’occhiata» (js/tv/finti.js). Dove le parole di un gioco sono troppe per dare
// a tutte una risposta sensata, nell’occhiata escono solo quelle scritte qui (Finti.solo). Tutto adatto anche alla serata soft.
// Per completare le frasi e per rispondere quando non c’è un esempio già pronto
const FINTI_FRASI =
  `mia suocera in vestaglia|un kebab alle tre di notte|lo zio ubriaco al matrimonio|il gatto del vicino|la carta di credito di mio padre|un vocale di sette minuti|una scatoletta di tonno scaduta|il karaoke dopo il quarto spritz|la chat del calcetto|un parcheggio in salita|il prete del mio paese|un cinghiale in giardino|le ciabatte con i calzini|una grigliata finita male|il wi-fi dell’albergo|la zia che chiede quando mi sposo|un tatuaggio fatto a Ibiza|il bagno dell’autogrill|una multa di sessanta euro|il mio capo in costume|due birre e un’idea stupida|la dieta cominciata di lunedì|un monopattino abbandonato|la foto della patente|il buffet del battesimo|un concerto di cover|il commercialista in ferie|la cronologia del computer|tre amari offerti dalla casa|un piccione molto sicuro di sé`.split(
    '|',
  );
// le battute dei meme
const FINTI_BATTUTE =
  `Io il lunedì|Io al terzo spritz|Il mio capo|Mia madre su WhatsApp|Il conto a fine cena|Io che dico «una e basta»|Il mio conto in banca|La sveglia delle sette|Io che esco con dieci euro|Chi paga con le monetine|Il vicino con il trapano|Io dopo due scale|Il gruppo del calcetto|La prova costume|Io che cucino|Chi arriva puntuale|Le ferie finite|Io in palestra a gennaio|Il mio ex|Quello che «sto arrivando»|Il messaggio delle quattro di notte|Io quando offrono gli altri`.split(
    '|',
  );
// parole collegate: per L’impostore, L’intesa vincente e Taboo, dove le vietate si saltano da sole
const FINTI_ASSO = {
  Idraulico: 'Perdita,Sifone,Fattura,Emergenza,Tuta,Scarico,Lavandino,Attrezzi',
  Arbitro: 'Fuorigioco,VAR,Insulti,Moneta,Espulsione,Campo,Decisione,Pantaloncini',
  Peperoncino: '’Nduja,Aglio,Lacrime,Spaghetti,Messico,Sudore,Tabasco,Digestione',
  Zanzara: 'Autan,Ronzio,Insetto,Schiaffo,Palude,Grattarsi,Zampirone,Tigre',
  Pavone: 'Uccello,Zoo,Elegante,Occhi,Ventaglio,Corteggiare,Giardino,Verso',
  Aeroporto: 'Ritardo,Passaporto,Controlli,Pista,Coda,Scalo,Vacanza,Fiumicino',
  Palestra: 'Tapis roulant,Specchi,Proteine,Sudore,Spogliatoio,Istruttore,Panca,Scusa',
  Cimitero: 'Lapide,Silenzio,Cipressi,Lumini,Fantasma,Novembre,Custode,Riposo',
  Laurea: 'Festa,Parenti,Discussione,Coriandoli,Fuori corso,Papiro,Alloro,Bacio accademico',
  Karaoke: 'Schermo,Vergogna,Giapponesi,Max Pezzali,Duetto,Palco,Base,Vicini',
  Discoteca: 'Luci,Tavolo,Tacchi,Riccione,Sabato,Pista,Drink,Guardaroba',
  Dentista: 'Anestesia,Paura,Parcella,Molare,Otturazione,Studio,Mascherina,Filo',
  Singhiozzo: 'Rumore,Ubriaco,Zucchero,Fastidio,Acqua,Improvviso,Sette volte,Pancia',
  Influencer: 'Codice sconto,Dubai,Storie,Filtro,Ring light,Milano,Sponsor,Balletto',
  Selfie: 'Braccio,Bastone,Sorriso,Tramonto,Filtro,Gruppo,Bagno,Smorfia',
  Password: 'Asterischi,Compleanno,Computer,Hacker,Numeri,Cambiarla,Gatto,Post-it',
  Buttafuori: 'Muscoli,Auricolare,Lista,Documento,Nero,Rissa,Pelato,Notte',
  Birra: 'Pub,Rutto,Germania,Partita,Pizza,Media,Spina,Pancia',
  Caffè: 'Napoli,Amaro,Pausa,Nero,Ginseng,Colazione,Macchiato,Fondi',
  Gelato: 'Pistacchio,Passeggiata,Leccare,Cialda,Sciogliersi,Panna,Vaschetta,Domenica',
  Spiaggia: 'Racchettoni,Lettino,Cocco,Crema,Castello,Bagnino,Ferragosto,Costume',
  Ascensore: 'Vicini,Imbarazzo,Bloccato,Specchio,Condominio,Claustrofobia,Meteo,Portata',
  Ombrello: 'Vento,Nuvole,Rotto,Londra,Ingresso,Autunno,Sfortuna,Pieghevole',
  Sveglia: 'Rimandare,Odio,Lunedì,Comodino,Ritardo,Presto,Cinque minuti,Incubo',
  Tiramisù: 'Treviso,Cucchiaio,Strati,Uova,Nonna,Frigo,Pavesini,Teglia',
  Pompiere: 'Calendario,Idrante,Casco,Gatto sull’albero,Eroe,Palo,Camion,Fumo',
  Ikea: 'Istruzioni,Blu,Litigio,Domenica,Matitina,Percorso,Candele,Viti avanzate',
  Sushi: 'Wasabi,Soia,All you can eat,Rotolini,Alga,Salmone,Zenzero,Nastro',
};
// L’impostore non sa la parola: resta sul vago
const FINTI_VAGHE = 'Sera,Gente,Soldi,Estate,Rumore,Amici,Sabato,Famiglia,Casa,Ricordi,Attesa,Abitudine'.split(',');
// i gesti di chi mima
const FINTI_GESTI = {
  'Lavarsi i denti': 'strofina un dito davanti ai denti e sputa',
  'Farsi la doccia': 'si insapona le ascelle e guarda in alto',
  'Guidare la macchina': 'gira un volante e suona il clacson',
  Pescare: 'lancia una lenza e aspetta seduto',
  'Lavare i piatti': 'strofina un piatto e lo mette a scolare',
  Stirare: 'fa avanti e indietro su un tavolo, poi si brucia',
  'Suonare la chitarra': 'pizzica le corde a occhi chiusi',
  'Sollevare pesi': 'alza un bilanciere e trema tutto',
  'Bere uno shottino': 'butta giù un bicchierino e fa una smorfia',
  Scimmia: 'si gratta le ascelle e salta sul posto',
  Pinguino: 'cammina a piedi uniti con le braccia attaccate ai fianchi',
  Canguro: 'salta con le mani davanti al petto',
  Elefante: 'usa un braccio come proboscide',
  Pizzaiolo: 'fa girare la pasta sopra la testa',
  Parrucchiere: 'taglia i capelli a qualcuno che non c’è',
  DJ: 'gira due dischi con una mano sulla cuffia',
  Mago: 'tira fuori qualcosa da un cappello',
  Pugile: 'dà due ganci all’aria e saltella',
  Fotografo: 'chiude un occhio e scatta',
  Ombrello: 'apre qualcosa sopra la testa e ci si ripara',
};
// tre risposte in cinque secondi
const FINTI_CINQUE = {
  'Tre frasi tipiche di tua nonna': 'Sei dimagrito|Mangia ancora|Mettiti la maglia',
  'Tre domande che i parenti fanno a tavola': 'Quando ti sposi?|E il lavoro?|Ne vuoi ancora?',
  'Tre bugie che si scrivono nel curriculum': 'Inglese fluente|Ottimo con Excel|Amo lavorare in gruppo',
  'Tre cose che si rubano negli hotel': 'Asciugamani|Bagnoschiuma|Ciabattine',
  'Tre frasi che senti sempre in palestra': 'Ultima serie|Hai finito qui?|Domani gambe',
  'Tre cose che si fanno dopo tre birre': 'Si canta|Si scrive all’ex|Si ordina la quarta',
  'Tre canzoni di Vasco Rossi': 'Albachiara|Vita spericolata|Sally',
  'Tre isole italiane, senza contare Sicilia e Sardegna': 'Elba|Capri|Ischia',
  'Tre Stati che confinano con l’Italia': 'Francia|Svizzera|Austria',
  'Tre formati di pasta corta': 'Penne|Fusilli|Rigatoni',
  'Tre vini italiani': 'Barolo|Chianti|Prosecco',
  'Tre città italiane che finiscono con la O': 'Milano|Torino|Palermo',
  'Tre cose che si mangiano alle quattro di notte': 'Kebab|Cornetto|Pasta fredda',
  'Tre cose che si trovano sotto il divano': 'Telecomando|Un calzino|Monetine',
  'Tre bugie di chi scrive «sto arrivando»': 'Due minuti|Sto parcheggiando|C’è traffico',
  'Tre frasi che dice un dentista': 'Apra bene|Non sentirà niente|Usa il filo?',
};
// La bomba: una parola a testa, finché non scoppia
const FINTI_BOMBA = {
  'Capitali europee':
    'Parigi,Madrid,Lisbona,Berlino,Vienna,Atene,Londra,Dublino,Oslo,Praga,Varsavia,Budapest,Roma,Bruxelles,Helsinki,Stoccolma,Sofia,Bucarest',
  'Capoluoghi di regione':
    'Milano,Torino,Genova,Bologna,Firenze,Roma,Napoli,Bari,Palermo,Cagliari,Venezia,Trieste,Trento,Aosta,Ancona,Perugia,L’Aquila,Potenza',
  'Stati africani':
    'Egitto,Marocco,Kenya,Nigeria,Senegal,Tunisia,Algeria,Ghana,Etiopia,Angola,Libia,Somalia,Mali,Namibia,Camerun,Uganda,Madagascar,Ruanda',
  'Marche di auto':
    'Fiat,Ferrari,Audi,BMW,Toyota,Ford,Opel,Renault,Peugeot,Lancia,Alfa Romeo,Volvo,Tesla,Skoda,Seat,Honda,Mazda,Porsche',
  'Tipi di pasta corta':
    'Penne,Fusilli,Farfalle,Rigatoni,Conchiglie,Orecchiette,Paccheri,Tortiglioni,Sedani,Trofie,Mezze maniche,Pipe,Ruote,Cavatelli,Ditalini,Eliche',
  'Formaggi italiani':
    'Gorgonzola,Pecorino,Parmigiano,Mozzarella,Asiago,Fontina,Taleggio,Stracchino,Provolone,Caciocavallo,Burrata,Ricotta,Scamorza,Mascarpone,Grana,Robiola',
  Salumi:
    'Salame,Mortadella,Speck,Bresaola,Coppa,Pancetta,Prosciutto crudo,Prosciutto cotto,Guanciale,’Nduja,Culatello,Finocchiona,Lardo,Soppressata,Porchetta,Salsiccia',
  Cocktail:
    'Mojito,Negroni,Spritz,Gin tonic,Margarita,Daiquiri,Cuba libre,Moscow mule,Bloody Mary,Piña colada,Cosmopolitan,Americano,Long Island,Martini,Manhattan,Caipirinha',
  'Giochi da tavolo':
    'Monopoly,Risiko,Cluedo,Scarabeo,Dama,Scacchi,Trivial Pursuit,Pictionary,Taboo,Jenga,Catan,Dixit,Forza 4,Battaglia navale,Indovina chi,Tombola',
  Malattie:
    'Influenza,Morbillo,Varicella,Polmonite,Bronchite,Otite,Gastrite,Diabete,Malaria,Tetano,Rosolia,Orecchioni,Scarlattina,Peste,Colera,Asma',
  'Animali che depongono le uova':
    'Gallina,Struzzo,Tartaruga,Coccodrillo,Ornitorinco,Serpente,Pinguino,Rana,Aquila,Papera,Pavone,Geco,Ragno,Salmone,Formica,Piccione',
};
// Sintonia: cinque indizi, dall’estremo di sinistra a quello di destra
const FINTI_SINTONIA = {
  'Sopravvalutato|Sottovalutato': 'Capodanno in piazza|Il sushi|La lasagna|La domenica sera|Il pane e olio',
  'Da pigri|Da iperattivi': 'Il telecomando|Ordinare la pizza|Una passeggiata|Il padel|Il triathlon',
  'Cibo triste|Cibo che mette allegria': 'Il riso in bianco|L’insalata scondita|Il toast|Le lasagne|Il tiramisù',
  'Odore terribile|Odore buonissimo': 'Il bagno del treno|Il cavolo|La benzina|Il bucato|Il pane appena sfornato',
  'Superpotere scarso|Superpotere fortissimo':
    'Parlare con i piccioni|Non sudare|Vedere al buio|Essere invisibile|Fermare il tempo',
  'Paura da niente|Paura vera': 'I palloncini|I ragni|L’ascensore|Le altezze|Uno squalo',
  'Piatto da mensa|Piatto da ristorante stellato': 'Il purè|Le penne al pomodoro|La carbonara|Il risotto|L’aragosta',
  'Leggero come una piuma|Serve un camion': 'Un coriandolo|Un libro|Una valigia|Un frigorifero|Un pianoforte',
  'Da ricchi|Da squattrinati': 'Lo yacht|Il golf|Il cinema|Il treno regionale|Il pane duro',
  'Meglio crudo|Meglio cotto': 'L’anguria|Il salmone|Il pomodoro|Lo spinacio|La patata',
  'Silenzioso|Sveglia i vicini': 'Un gatto che dorme|Una biblioteca|Il frigorifero|Il phon|Il trapano',
  'Si trova ovunque|Introvabile': 'Una pizzeria|Un bar|Un parcheggio|Un taxi a Capodanno|L’unicorno',
  'Tranquillo|Da attacco di panico': 'Il divano|Il parco|La riunione|L’esame|L’aereo che balla',
  'Si beve d’estate|Si beve d’inverno': 'La granita|Il mojito|Il vino rosso|Il tè|La cioccolata calda',
};
// Disegna e indovina: [colore, spessore, x, y, x, y…], come in js/comune/tela.js
const FINTI_DISEGNI = {
  Sole: [[3, 2, 420, 420, 500, 380, 580, 420, 620, 500, 580, 580, 500, 620, 420, 580, 380, 500, 420, 420], [2, 1, 500, 320, 500, 200], [2, 1, 500, 680, 500, 800], [2, 1, 320, 500, 200, 500], [2, 1, 680, 500, 800, 500], [2, 1, 370, 370, 290, 290], [2, 1, 630, 370, 710, 290], [2, 1, 370, 630, 290, 710], [2, 1, 630, 630, 710, 710]],
  Ombrello: [[5, 1, 200, 480, 240, 330, 370, 230, 500, 200, 630, 230, 760, 330, 800, 480], [5, 1, 200, 480, 300, 430, 400, 480, 500, 430, 600, 480, 700, 430, 800, 480], [8, 1, 500, 200, 500, 760, 480, 820, 420, 820, 400, 760]],
  Gelato: [[8, 1, 360, 480, 500, 840, 640, 480, 360, 480], [7, 2, 370, 440, 380, 330, 500, 270, 620, 330, 630, 440, 500, 460, 370, 440], [1, 2, 490, 230, 510, 230], [8, 0, 420, 520, 540, 720], [8, 0, 580, 520, 460, 720]],
  Palloncino: [[1, 1, 500, 180, 380, 240, 350, 380, 420, 520, 500, 580, 580, 520, 650, 380, 620, 240, 500, 180], [1, 1, 500, 580, 470, 620, 530, 620, 500, 580], [0, 0, 500, 620, 540, 700, 470, 780, 520, 880]],
  Croce: [[8, 2, 500, 200, 500, 820], [8, 2, 330, 380, 670, 380]],
  Martello: [[8, 2, 500, 380, 500, 840], [0, 2, 350, 300, 650, 300], [0, 2, 350, 350, 650, 350]],
  Candela: [[1, 1, 430, 420, 430, 800, 570, 800, 570, 420, 430, 420], [0, 0, 500, 420, 500, 360], [2, 1, 500, 350, 460, 290, 500, 200, 540, 290, 500, 350]],
  Luna: [[3, 1, 580, 180, 420, 240, 340, 400, 340, 580, 440, 740, 600, 800, 500, 680, 460, 500, 500, 320, 580, 180]],
  Scala: [[8, 1, 400, 160, 400, 860], [8, 1, 600, 160, 600, 860], [8, 1, 400, 280, 600, 280], [8, 1, 400, 420, 600, 420], [8, 1, 400, 560, 600, 560], [8, 1, 400, 700, 600, 700]],
  Bandiera: [[8, 1, 300, 160, 300, 880], [4, 2, 330, 200, 330, 430], [9, 2, 430, 200, 430, 430], [1, 2, 540, 200, 540, 430], [0, 0, 310, 180, 580, 180, 580, 450, 310, 450]],
  Albero: [[8, 2, 500, 560, 500, 860], [4, 2, 500, 540, 360, 500, 320, 380, 400, 260, 500, 210, 610, 260, 680, 380, 640, 500, 500, 540], [4, 2, 420, 400, 580, 400], [4, 2, 450, 320, 550, 320], [4, 2, 440, 470, 570, 470]],
  Cuore: [[1, 1, 500, 780, 300, 560, 250, 400, 310, 280, 420, 270, 500, 360, 580, 270, 690, 280, 750, 400, 700, 560, 500, 780]],
  Fulmine: [[3, 1, 560, 160, 380, 500, 500, 500, 420, 840, 660, 420, 530, 420, 560, 160]],
  Semaforo: [[0, 1, 400, 180, 400, 700, 600, 700, 600, 180, 400, 180], [1, 2, 490, 270, 510, 270], [3, 2, 490, 440, 510, 440], [4, 2, 490, 610, 510, 610], [0, 1, 500, 700, 500, 880]],
};
// quello che si dice mentre si gioca
const FINTI_DETTE = {
  accusa: ['Secondo me è {n}', '{n} è troppo in silenzio', 'Occhio a {n}, ride e basta', 'Io voto {n}', '{n}, dove guardavi?'],
  treno: ['Vai di là, fidati', 'I nostri non hanno fatto niente!', 'Ma hai visto chi c’è sull’altro binario?', 'Pensa a chi salveresti tu'],
  bevi: ['Sì, e lo rifarei', 'Una volta sola, giuro', 'No, ma ci ho pensato', 'Sì. Non chiedetemi con chi', 'Mai, parola mia'],
};
