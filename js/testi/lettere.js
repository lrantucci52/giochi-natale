// Indovina la parola: le parole da trovare, per numero di lettere. Solo parole che conoscono tutti, nella forma del vocabolario,
// senza accenti, nomi propri né parolacce, e solo con le 21 lettere italiane. L’ordine non conta: le mescola il gioco.
// Le parole che si possono provare sono molte di più: stanno in parole/<lettere>.txt, tutte di fila, e si scaricano solo quando servono.
const VOCABOLI = {
  4: `
    agio alba alto anno arco area aria arma arte asta atto auto bara base bici boia boss buco buio cane caos capo casa
    cava cena cera chef chip cibo cima clan club coda coma core coro cosa covo cubo cura dama diga dito diva dono dose
    dote duca elfo elmo erba eroe euro fama fame fase fata fede fila film fine foca foto fuga fumo gala gara gelo gene
    giro gita gola golf gufo idea lago lama lana lato lava lega lira lode logo luce luna lupo mago mail mais mano mare
    mela menu mese meta mina mini mito moda modo molo mora moto mulo muro musa muto nano naso nave neve nido nodo noia
    nome nord nota nube nuca nudo odio olio onda orco orlo orso orto osso pace paga palo pane pelo pena pepe pila pino
    pipa polo prof prua puma quiz rame ramo rana rapa raro rene rete riga riso rito riva roba sala sale scia sega seme
    seno sera seta sete sito slot snob soap soda soia sole spia stop surf tana tara team telo tema tesi test tifo tipa
    tiro tono topo toro tour tram tubo tuta uomo uovo urlo urna urto vaso vela velo vena vero vino viso vita voce volo
    voto zero zona`,
  5: `
    abito aceto acido acqua aereo aglio aiuto album alibi alito amaro amico amore anima animo arena ascia asilo asino
    atrio audio babbo bacio bagno balia balla ballo banca banda barba barca baule becco bimbo birra bocca bolla bomba
    bonus bordo borsa bosco botte brodo buffo bugia bullo buono burro caldo calma calmo calvo campo canna canto capra
    carne carro carta casco cassa causa cella cervo cesto ciclo cieco cielo cifra circo clima clone cobra cocco colla
    collo color colpa colpo conto copia corda corno corpo corsa corso corte corvo costa crema crepa crisi croce culto
    cuoco cuore curva danno danza degno dente dieta disco ditta dolce donna drago epoca esame etica falco falso fango
    farsa fatto fermo ferro festa fiero fiore firma fiume flash flora folla fondo fonte forma forno forte forza fossa
    frase freno frigo fungo fuoco furbo furia furto gallo gamba garza gatto gemma genio gente gesto gioco gioia golfo
    gomma gonna grado grano grido guaio guida gusto hotel invio isola ladro largo laser latte legge legno lento leone
    letto libro liceo linea lista lotta lotto luogo lusso lutto madre mafia magia magro mamma manzo mappa marca marea
    marzo massa mazzo mensa menta mente mento messe metro mezzo miele molla mondo monte morso morte mosca mossa motto
    mucca muffa multa museo mutuo nervo nonna nonno norma notte nozze nuoto nuovo odore ombra onore opera osare ovvio
    pacco padre paese palco palla palmo panda panna parco parte passo pasta pasto patto paura pausa pazzo pelle penna
    pesce peste petto pezzo piaga piano piede pieno pigro pista piuma pizza poeta pollo polso pompa ponte porco porta
    porto posto pozzo prato preda prete primo prova pugno punta punto puzza quota radar radio ragno razza razzo reale
    reato regno ricco rissa ritmo robot rospo rosso rotta ruolo ruota russo sacco sacro salsa salto santo sasso sauna
    scala scena scopa scopo scudo scusa secco sedia segno senso serie serio servo setta sfera sfida sfiga sfogo socio
    sogno sonda sordo sorso sorte sosta spada sparo spesa spina sport sposo stile stima stufa succo suite suolo suono
    suora sushi talpa tango tappa tappo targa tasca tasso tazza tempo tenda terra terzo testa testo tetto tigre toast
    tomba tonno tonto torre torta tosse trama treno trono tuono turba turno tutor umano umido umile umore unico utero
    utile vacca valle vasca vento verde verme verso vetro video villa viola virus vizio volpe volta vuoto zaino zampa
    zoppo zucca zuppa`,
  6: `
    accusa adulto affare agenda agente agosto albero alieno altare amante anatra anello angelo angolo antico aprile aquila
    arrivo atleta attesa attimo attore audace autore avviso bacino balena banale banana barone bestia bianco bibita bionda
    blocco branco bridge brutto bucato budget cabina caccia caduta calcio cambio camera camino camion camper campus canale
    carino casino catena cavolo cenere centro chiave chiesa chiodo cimice cinema cinese cinque civile classe codice colore
    comico comodo comune coppia corona corsia cranio crollo cucina cugino cupola debito debole demone denaro destra diario
    difesa dimora divano divino divisa doccia dolore domani dovere dramma dritto dubbio duello durata elenco enorme errore
    estate eterno evento faccia facile famoso farina fatica favola favore febbre fegato felice ferita feroce fiamma fianco
    figlio figura finale fisico flotta flusso foglia foglio follia freddo fresco fretta fronte frutta frutto fucile futuro
    gabbia galera garage gelato geloso genere giacca giallo giorno giugno giunta giuria giusto gloria goccia gomito grande
    grasso grazia grembo grigio grotta gruppo guanto guasto guerra guscio horror idiota ignoto impero incubo inizio intero
    intimo invito ironia lancia lancio latino laurea lavoro leader legale legame limite limone lingua liscio locale logica
    lucido luglio magico maglia maiale malato mancia manica marito matita medico membro merito metodo miglio minimo minore
    minuto misero misura mobile modulo moglie monaco moneta mostro motivo motore musica nastro natale natura nausea nebbia
    nemico nipote noioso nucleo numero nuvola occhio oceano offesa onesto orario orbita ordine organo orrore oscuro ospite
    ostile ottimo pagina palude pancia panico panino parata parere parete parola patata patria pazzia pecora pianta pianto
    piatto piazza pietra pilota piombo pirata poesia popolo poster potere povero pranzo premio prezzo pronto pulito puzzle
    quadro quarto rabbia raggio rapido rapina rasoio record regalo regina regola riparo risata ritiro rivale roccia romano
    rovina rumore sabato sabbia saggio salita salone salute saluto sangue sapone sapore scarpa scelta scheda schema sconto
    scorta scossa scuola secolo sedile senato serata severo sfondo sforzo sicuro sigaro simile sirena sobrio solido spalla
    spazio specie spesso spinta sporco spreco spugna squalo stadio stalla stampa stanza statua stella stoffa storia strada
    strano strega stress studio sudore svolta taglia taglio tavolo teatro tempio tennis teoria tesoro timido tipico titolo
    torace torcia torneo totale trauma tregua triplo trofeo tromba trucco truffa tunnel ultimo unione uscita valore vapore
    vedova veglia veleno veloce vicino vicolo visita vivace voglia volume zombie`,
  7: `
    accento accesso acciaio accordo affetto affitto agenzia albergo allarme altezza analisi animale anziano appello
    argento armadio arresto artista ascolto aspetto assalto assegno assenza assurdo attacco attento attrice aumento
    autista autobus autunno azienda azzardo bambino bambola barista bastone battito battuta benzina bisogno bottone
    braccio calibro camicia cammino candela cannone cantina canzone carbone carcere cavallo cemento cerchio cestino
    cintura circolo cliente clinica cognato cognome collana collega collina colonia colonna comando compito confine
    confuso coperta copione cortile costoso costume credito crimine critica cronaca crudele cultura curioso cuscino
    custode delitto deserto destino diavolo dipinto diploma diritto disagio disegno diverso dollaro domanda dominio
    dottore dozzina effetto egoista emotivo energia entrata esempio esperto esterno farmaco fascino fiducia filmato
    foresta formula fortuna fragile freccia fulmine furgone gallina gelosia geniale gennaio gentile gigante giovane
    giudice giungla globale governo guardia impatto impegno impresa impulso indiano indizio infarto inferno inganno
    inglese insegna interno inverno ipotesi istante istinto lampada leggero lettera lettura lezione licenza liquido
    livello macchia maestro manager maniera manuale marchio marrone maschio massimo materia mattina mattino memoria
    mentale mercato metallo milione miniera miseria missile mistero modello momento mortale mucchio nascita nazione
    negozio nervoso normale notizia obbligo offerta oggetto omaggio opzione oriente origine ottobre padrone palazzo
    pallone parente parlare partita partito partner passato pastore patente peccato perdita perdono periodo persona
    pessimo piacere pianeta piccolo pillola pioggia piscina pistola polizia polvere portata potente potenza pratica
    privato profilo profumo pugnale pulizia ragazza ragazzo ragione rancore recente regione regista reparto respiro
    ricerca ricetta ricordo rifiuto rifugio rischio riserva risorsa ritardo ritorno rituale rivista rivolta romanzo
    rottura salotto sbaglio scambio scarica scatola schermo scherzo schiavo schiena scienza scimmia scontro secondo
    segnale segreto seguito settimo settore sezione sguardo signora signore simbolo sincero sindaco singolo sistema
    sociale soldato sorella sorriso spirito squadra squillo stomaco storico stupido talento tappeto tattica tecnica
    tedesco terapia termine terreno terrore tessuto tortura traccia ubriaco uccello udienza ufficio vacanza valigia
    vampiro vecchio veicolo vendita verbale vernice vescovo vestito viaggio vigilia visione vittima volante volgare`,
  8: `
    alleanza alloggio ambiente amicizia annuncio anticipo apertura appetito applauso appoggio archivio articolo assoluto
    avvocato bandiera barbecue barriera baseball batteria bellezza biscotto bistecca brindisi bugiardo cadavere campagna
    campione cancello cantante capitale capitano capitolo cappello cappotto cardiaco carriera carrozza cartella cartello
    cassetta cassetto castello cauzione caviglia cecchino centrale certezza cervello chirurgo chitarra chiusura cimitero
    circuito classico coltello comitato commedia commento compagno completo complice computer concerto concetto concorso
    condanna conferma conforto coniglio consegna consenso contatto contento contessa coraggio corrente corretto cortesia
    cravatta creatura crescita cucciolo custodia delicato dentista denuncia deposito diagnosi diamante dicembre disastro
    discorso distanza disturbo divorzio dolcezza doloroso domenica economia edificio edizione efficace elefante elegante
    elemento emozione epidemia episodio esercito espresso estraneo evidente fabbrica famiglia fantasia fantasma fastidio
    fattoria favoloso febbraio fenomeno festival finestra francese fratello frattura funerale funzione galassia galleria
    gangster garanzia generale generoso genitore gestione ghiaccio giardino giornale giornata giudizio guadagno immagine
    impianto impronta incarico incendio incontro indagine infanzia infinito ingresso insalata insolito internet istituto
    italiano leggenda lotteria macchina maglione malattia malvagio marinaio martello maschera medaglia medicina menzogna
    mestiere migliore militare minaccia ministro miracolo missione mondiale montagna musicale negativo notevole novembre
    occhiata omicidio opinione orecchio orgoglio orologio ospedale ossigeno ostacolo ostaggio palestra panchina paradiso
    partenza passione patetico paziente pazienza pensiero pensione percorso perdente perfetto pericolo permesso piccante
    plastica politica poltrona popolare portiere positivo possesso presenza prestito prezioso prigione principe problema
    processo prodotto profondo progetto promessa proposta prossimo pubblico pulsante raccolta racconto rapporto reazione
    recupero registro ricevuta richiamo ridicolo riscatto rispetto risposta ritratto riunione rossetto roulotte saggezza
    salvezza scandalo sceriffo sciopero scoperta semplice senatore sentenza sentiero sequenza sergente serpente servizio
    sfortuna silenzio sindrome sinistra soccorso soffitto soggetto sollievo sorpresa sospetto sostanza sostegno spagnolo
    spaziale specchio speciale speranza spiaggia stagione standard stazione studente stupendo successo supporto sviluppo
    tacchino telefono tempesta tempismo tensione traffico tragedia tramonto trappola tremendo umorismo uniforme universo
    vendetta verdetto vergogna versione violenza vittoria zucchero`,
};
for (const n in VOCABOLI) VOCABOLI[n] = VOCABOLI[n].trim().split(/\s+/);
