# Caciara

Giochi da fare in compagnia davanti alla TV, fino a 30 persone. Il computer collegato alla TV apre il sito,
gli amici inquadrano il QR code e usano il telefono per il nome, l'avatar, i voti e i ruoli segreti.
Chi non ha il telefono gioca lo stesso: si fa tutto dalla TV. Per guardare e provare i giochi non serve nessuno.

Sito: https://lrantucci52.github.io/giochi-natale/ (GitHub Pages, ramo `main`)

## Struttura

I sorgenti sono divisi in tanti file piccoli (`js/`, `css/`, elencati in `js/elenco.json`). Per aprirsi in un attimo le pagine
non caricano quelli, ma i file già uniti e compressi in `pronti/`: **dopo ogni modifica `node tests/costruisci.js`**.
Lo stesso comando mette nelle pagine la versione giusta, così nessuno resta con i file vecchi.

```
index.html             la TV
t.html                 il telefono (si apre dal QR code: t.html#CODICE)
occhiata.html          «Dai un’occhiata»: la TV e un telefono accanto, in due riquadri (?occhio); gli altri cinque giocatori li muove il computer
pronti/                quello che si scarica davvero: fatto da tests/costruisci.js, non si tocca a mano
js/elenco.json         i file della TV, del telefono, di occhiata.html e dei giocatori finti, in ordine
css/                   stile, caricato in ordine numerico
  01 … 05              comuni a TV e telefono: colori, pulsanti, avatar e punto «i», scritte sui meme, regolamento, carte dei ruoli
  11 … 18              solo TV: struttura, pagine, giochi, pannelli, schermi piccoli, pagina prima del gioco, ruota, dadi e tabellone
  19 23 24 25          solo TV: Lupus, tavolo delle carte, cavalli, Uno, fiches, Mimi e Parole a caso; il 15 è caricato per ultimo, perché adatta tutto agli schermi stretti
  37                   il pulsante del buzzer, TV e telefono
  38                   Binario morto (TV) e, nel file del telefono, anche le proposte dei compagni al capitano
  28 29                solo TV: La più ovvia; reazioni ed errori grandi
  30                   Roulette russa, TV e telefono
  35 36                solo TV: l’inizio di un gioco, il podio e la festa; la prima pagina
  40                   solo occhiata.html
  06                   il Cartone: insegne, personaggi in piedi, nastro col nome, pista, contorno di schede e pulsanti
  37                   solo TV: chi gioca, in piedi in fondo allo schermo
  21 22                solo telefono; 22 le carte in mano
reazioni/              le faccine da mandare in TV, disegnate da tests/disegni.js
carte/                 le carte da gioco (napoletane e piacentine: Wikimedia Commons, pubblico dominio; licenze in lib/; i dorsi li disegna `tests/disegni.js`)
tavoliere/             le tavole, i gettoni e i pezzi con la faccia di Forza 4, dama e scacchi e la tavola del Tris, disegnati da tests/disegni-tavoliere.js; -tel è la tavola del telefono, vista più da sopra
lupus/                 il paese di Lupus di notte, all’alba e coi falò, disegnato da tests/disegni-lupus.js
parole/                le parole che si possono provare in Indovina la parola, un file per lunghezza; fonti e licenza in LICENZA.txt
cavalli/ slot/ ruotone/   cavalli, pista e tribuna; simboli della slot; bonus del Ruotone: disegnati da tests/disegni.js
video/                 un filmato nero che gira in un angolo per non far addormentare la TV
figure/                la figura di ogni gioco e la coppa, disegnate da tests/disegni.js coi personaggi del sito (js/comune/personaggi.js)
js/comune/             quello che serve sia alla TV sia al telefono
  visite               conta le visite da una paginetta separata (cartella visite/), mai dalle pagine dei giochi
  occhio               «Dai un’occhiata»: memoria della scheda al posto di quella vera, messaggi da un riquadro all’altro senza rete
  posta rete diretto   collegamento MQTT, messaggi cifrati, filo diretto per il disegno
  personaggi avatar   i 32 personaggi interi o solo la faccia, coi colori e i cappelli; pezzi-viso ritratto: i disegnini di Indovina chi?
  tela scritte frasi parole    foglio da disegno, scritte dentro i meme, frasi con i buchi, confronto e lunghezza delle parole
  oca-caselle          colori, icone e nomi delle caselle dell’oca: il tabellone della TV e il percorso sul telefono senza TV
  flotta botto icone versione   navi, scoppio, icone, «è uscita una versione nuova»
  regolamento          mostra il regolamento di un gioco, prima e durante, sulla TV e sul telefono
  mazzo mazzo-uno mazzo-francese fiches carte-ruolo   carte, fiches, carte dei ruoli di Lupus
  schedina             segni, quote e maglie: gli stessi conti sulla TV e sul telefono
  roulette             le 157 puntate del tavolo, quelle della ruota, e il disegno di tutti e due
  ruotone              spicchi, bonus e vincite del Ruotone, e il disegno della ruota
  sicbo                i 52 posti del tavolo, quando vincono e quanto pagano
  slot                 simboli, rulli e vincite: gli stessi conti sulla TV e sul telefono
  bersaglio            le Freccette: misure ufficiali, quanto vale ogni punto, dove arriva un lancio, e il disegno di bersaglio e freccette
  quadrante            il quadrante di Sintonia, lo stesso sulla TV e sul telefono
  bugiardo             carte, dadi, bussolotti e naso dei due Bugiardo
  revolver             la rivoltella della Roulette russa: lo stesso disegno sulla TV e sul telefono
guida/                 le immagini di «Come funziona» e «Guarda un turno»: partite vere fotografate da tests/guida.js
js/testi/              le frasi: un file per gioco, una frase per riga; regole e regole-carte sono i regolamenti; guida le frasi sotto le immagini
js/tv/                 la TV
  stato.js             stato della serata e salvataggio; elenchi G (giochi), ACT (azioni), VIEW (schermate)
  suoni tempo pezzi    suoni, conto alla rovescia, pezzi di pagina
  persone punti squadre estrazioni voto shottino santa
  prova                partite di prova con persone d'esempio, quando si è in meno del minimo
  panno tavolo         i giochi di carte: il tavolo dove le carte volano da sole al loro posto; chi si siede, il computer al posto di chi manca, il tifo
  occhio               la TV di «Dai un’occhiata»: quando il tempo aspetta chi prova, quali tasti premono da soli i finti
  finti finti-voci     i giocatori finti, caricati solo lì: che cosa rispondono dal telefono e che cosa dicono a voce (testi in js/testi/finti.js).
                       Un gioco nuovo si prova da sé se usa i voti normali; se ha una schermata sua, la mossa va in `Finti.GIOCO`
  sfidanti premi festa chi gioca squadra contro squadra, l'unico strumento dei premi, coriandoli
  proposte             i compagni propongono, il capitano legge e decide: in Binario morto le carte con una nota, con «Solo i capitani» le risposte di Trivia, Lingua, Fake news e Numero (js/tv/capitani.js)
  buzzer               chi preme per primo: ordine secondo l'ora del tocco, non della rete; coda, chi non ha il telefono. Lo usano Buzzer, Trivia, Quanto mi conosci?, Jeopardy, La più ovvia, Emoji e lo Stop dell'Intesa
  capitani             «Solo i capitani»: una risposta per squadra, e chi risponde se il capitano si scollega
  comando              admin e co-admin: comandano la TV dal loro telefono e vedono gli stessi pulsanti
  turno                i pulsanti di chi è di turno stanno sul suo telefono; dal computer si può sempre («Fai da qui»)
  assenze pausa        chi si scollega va in pausa da solo; pausa di tutta la partita
  casa tavola          la serata senza TV: la partita su un telefono, le copie, quello che la TV farebbe vedere a tutti
  correggi             correggere la partita dallo schermo principale: si apre tenendo premuto il nome del gioco
  squadre-gioco        prima di un gioco a squadre le squadre si vedono, si cambiano o si creano
  scelta-frase barre sipario   la frase scelta dal telefono, le barre dei voti, dalla scheda alla pagina del gioco e l’inizio della partita
  scena dadi           il 3D scritto da noi (WebGL2, senza librerie), a colori pieni e col contorno come i disegni, e i dadi
  scaletta             i giochi scelti per la serata: stanno insieme, «A caso» pesca solo lì; da fare, può ricapitare, non ricapita più
  elenco-giochi prima  la pagina «Giochi» (TILES e TIPI) e la pagina con le scelte prima di ogni gioco
  pari                 la parità in un voto: ci si mette d’accordo, oppure decide la moneta (uguale in tutti i giochi)
  segreti rivela gara  parole segrete solo sul telefono giusto, voti svelati piano, punti dentro le partite lunghe
  podio                il podio si scopre dal terzo al primo: solo a vedersi, i punti sono già dati
  platea               chi gioca sta in piedi in fondo alla TV e reagisce a quello che succede
  reazioni             le faccine di chi aspetta salgono ai lati della TV (telefono/reazioni i pulsanti, comune/faccine i nomi, reazioni/ le immagini)
  missione ruota foto  sfida segreta, ruota, foto dei meme
  parole-caso          Parole a caso: una o più parole per i giochi a voce, sulla TV o su un telefono solo
  guida                «Come funziona» e «Guarda un turno»: la TV e il telefono fianco a fianco, poche immagini, si salta con un tocco
  impostazioni         tutto quello che si cambia durante la serata, copia dei dati, «Ricomincia da zero»
  partita.js           come è fatto un gioco, avvio di una partita, chi esce a metà
  pagine telefoni comandi disegno avvio
js/giochi/             un file per gioco: regole, schermate TV e telefono, azioni (oca-tavolo: il tabellone in 3D dell'oca)
js/telefono/           il telefono (mano: le carte in mano; aiuto-carte: valori e regole in breve): base, collegamento, pezzi, carta (la carta segreta che si gira), schermate, tavoli (cartelle, navi, quiz, bomba), disegno, avvio
lib/ font/ icone/      qrcode-generator, caratteri Chango (insegne) e Grandstander (testi), l’icona fatta da tests/disegni.js (con le licenze, anche delle figure di Lupus da game-icons.net)
stili/                 tre prove di stile sullo stesso gioco (La bomba): cartone, film, manifesto. Stanno da sole, il sito non le usa: si aprono tv.html e tel.html, con ?t=7.6 ci si ferma a un istante
tests/                 le prove
```

**Aggiungere o cambiare frasi:** `js/testi/<gioco>.js`. `l` = tono (`s` soft, `h` hard),
`f` = difficoltà (1 facile, 2 media, 3 difficile), `es` = 1 o 2 esempi del punto «i».

**Aggiungere un gioco:** un file in `js/giochi/`, uno in `js/testi/`, il nome in un solo tipo di `js/tv/elenco-giochi.js`, i due file in `js/elenco.json`,
il regolamento in `js/testi/regole.js` (`REGOLE.<gioco>`), la figura in `tests/disegni.js`, due o tre momenti in `tests/guida.js` con le frasi in `js/testi/guida.js`. Se ha dei segreti, anche la sua regola in `tests/segreti-regole.js`.
Se ha dei punti dentro la partita (`R.pt`) si correggono già da «Correggi la partita»; per il resto (pedine, caselle) servono `corr` e `corrFa`.
Il formato di un gioco è spiegato in cima a `js/tv/partita.js`.

**Uguale in tutti i giochi:** un pulsante d’oro per andare avanti e al massimo un'alternativa accanto; quello che serve di rado sta dietro i tre
puntini (`altro()`), la pausa è un tasto tondo. Il tempo si sceglie nella pagina prima (`tempi`), le frasi si possono inventare (`vostre`),
i passo si scelgono (`passiOpz`), i giochi a risposte singole possono far rispondere solo i capitani (`squadre: n`, il minimo di squadre).

## Grafica

Ogni gioco è una scatola del suo colore (`c` del gioco). Fuori dai giochi la stanza è color vino, dentro prende il colore del gioco: sfondo, riquadri
e scritte tenui li calcola `js/comune/tinte.js`, uguali su TV e telefoni, in chiaro e in scuro (`node tests/tinte.js` controlla che si leggano tutti).
Titoli, nomi, domande e numeri grandi usano `var(--titoli)`; il testo da leggere `var(--font)`. Quello che si tocca per andare avanti è oro (`.pri`),
con lo spessore sotto come le caselle dell’oca. Niente sfumature, vetri sfocati o aloni: pesano sulle TV vecchie.

## Come si parlano TV e telefoni

Il nostro punto di collegamento è `server/worker.js` (Cloudflare Workers): ogni serata ha una stanza, che passa i messaggi
e non li legge né li salva. Dorme quando nessuno parla, quindi resta nel piano gratuito. Se non risponde ci sono sempre i server pubblici.
Prova in locale: `npx wrangler dev --port 8426`, poi le solite prove con `SERVER=ws://127.0.0.1:8426/mqtt/`.
Lo stesso progetto serve anche il sito; quello che non va pubblicato è in `.assetsignore`.
L’indirizzo corto, https://giocate.pages.dev, è un secondo progetto (Cloudflare Pages) che pubblica solo la cartella `corto/`:
un rimando a quello vero, così persone e punti restano sempre nello stesso posto.

La riserva: TV e telefoni si scambiano gli stessi messaggi su server MQTT pubblici e gratuiti, usati tutti insieme:
ne basta uno acceso. I messaggi sono cifrati con il codice del QR; in più ogni telefono ha una chiave sua, quindi ruoli e voti
non li può leggere nessun altro telefono. La TV comanda: tiene lo stato, manda a ogni telefono solo quello che deve vedere,
e ripete finché il telefono non conferma. Se i server non rispondono si gioca comunque dalla TV.

Persone, punti e partite restano nel browser che fa da TV: ricaricare la pagina non fa perdere niente. Se si cambia schermo, ogni
telefono ha una copia di persone, punti e squadre (mai segreti): inquadra il codice nuovo e la riporta (`js/tv/riporta.js`).
Se la TV resta senza rete lo dice e riparte da sola (`js/tv/fuori-rete.js`).

**Senza TV** (si sceglie nella prima pagina, `js/tv/pagine.js` e `js/tv/sulla-tv.js`; porta a `t.html?solo`). La partita sta nel telefono di chi comincia, in un riquadro
invisibile che è la stessa pagina della TV (`js/tv/casa.js`, dove è spiegato tutto). Altri due telefoni ne hanno una copia chiusa a chiave,
e la chiave ce l'hanno altri ancora: se il primo si spegne la partita passa a uno di loro in una decina di secondi, da dov'era
(`js/telefono/vice.js`). Servono almeno tre telefoni; in due si aspetta che si riaccenda. Quello che di solito si vede sulla TV arriva
sui telefoni leggendo la pagina (`js/tv/tavola.js`); chi ha bisogno di altro scrive `tavola(R, id)` nel suo gioco. Lo stile è in `css/35-senza-tv.css`.

## Prove

Servono Node e, la prima volta, `npm install` e `npx playwright install chromium` nella cartella `tests`.

```
node tests/costruisci.js                     dopo ogni modifica: rifà i file in pronti/
node tests/struttura.js                      pochi secondi: file pronti aggiornati, errori di scrittura, testi
node tests/tinte.js                          un attimo: le scritte si leggono sul colore di ogni gioco
node tests/server.js                         tenerlo acceso per le prove qui sotto
node tests/imprevisti.js                     telefoni che cadono, nomi doppi, ricariche, squadre, regali…
TEL=30 GIRI=1 node tests/gioca.js            gioca tutti i giochi fino in fondo (TEL telefoni, VOCE persone senza, G=gioco,gioco; PIATTO=1 senza 3D;
                                             VP=820x1180 un tablet o un telefono al posto della TV; TP=320x568 telefoni piccoli; LUCE=1 tema chiaro, SCURO=1 TV e telefoni scuri, LEGGE=1 scritte che non si leggono;
                                             COMANDI=1 tutto dal telefono di chi comanda; ACCORDO=1 TV e telefoni d'accordo dopo ogni ricarica;
                                             SCOMPIGLIO=1 gente che entra, esce, ricarica e tocca due volte; MEMORIA=1 quanto pesa la serata;
                                             SPAZI=1 finge un browser prima del 2020, senza gli spazi di «gap»: ogni cosa deve restare al suo posto.
                                             AVANTI=1 cerca dove il tasto per andare avanti è nascosto o meno visibile di altro, in TV e sul telefono di chi comanda.
                                             FRECCE=1 controlla che con le frecce del telecomando si arrivi a ogni tasto della TV)
node tests/ospite.js                         il giro di chi non ha mai visto il sito, con le foto (G=gioco,gioco: tutto intero dura più di 7 minuti)
node tests/segreti.js                        niente parole, ruoli, carte o indizi sulla TV e sui telefoni sbagliati (G=gioco, SOLO=tutti,uno,meta,nessuno,cade,indizi)
node tests/altezza.js                        voto e risultati di Che meme! e Carte senza vergogna con i testi più lunghi stanno tutti nella TV, da 3 a 30 persone
G=meme node tests/guida.js                   rifà le foto della guida di un gioco (in tests/out/guida); poi `G=meme node tests/guida.js salva`. I cavalli da soli
node tests/mostrato.js                       quello che si vede è quello che si riceve: risposte a voce, pari, posto e premio, aiuti delle carte, «Avanti» sul telefono
node tests/telecomando.js                    la TV con le sole frecce, OK e «Indietro», e con un puntatore impreciso
node tests/novita.js                         chi si scollega e rientra, gara e svago, difficoltà, shottino, premi, bomba, prova senza persone
G=uno,mimi SECONDI=40 node tests/occhiata.js «Dai un’occhiata» coi giocatori finti (BOT=0 chi prova non tocca il telefono; VELOCE=8 LENTO=2 fino in fondo
                                             alla partita; VP=390x844; VECCHIA=1; «FERMO» vuol dire che non c’è più niente da toccare)
node tests/ruota.js                          la ruota
node tests/intero.js                         schermo intero: quando parte, quando si esce, come si torna
node tests/sulla-tv.js                       la prima pagina dal telefono e dalla TV: con la TV, senza, «Mettilo sulla TV»
node tests/libretto.js                       il regolamento sul telefono: si apre, si torna al gioco, la frase a metà resta
node tests/scaletta.js                       i giochi scelti, «A caso» e fatto o può ricapitare
node tests/squadre.js                        «Solo i capitani»: chi risponde, chi lo sostituisce, i punti
node tests/comando.js · nomi.js              chi comanda dal telefono; Nomi, cose e città
node tests/prima.js · tono.js · serata.js · versione.js    pagina prima del gioco, Soft e Normale, dati salvati, versione nuova
node tests/briscola.js                       giochi di carte: regole, mani sui telefoni, segreti, tifo
node tests/uno.js                            Uno: ogni regola del foglio ufficiale, 540 partite, telefoni, misure
node tests/bugia.js                          Bugiardo con le carte: ogni regola e variante, partite intere anche a squadre, telefoni, misure
node tests/bugiad.js                         Bugiardo con i dadi: ogni regola e variante, partite intere anche a squadre, telefoni, misure
node tests/casi-rari.js                      premi doppi, pausa, segreti senza telefoni, telefono nuovo, «Serata soft» a metà
node tests/ripensa.js                        «Ho sbagliato a toccare»: la scelta torna e i punti si sistemano, gioco per gioco
node tests/blackjack.js                      Blackjack: ogni regola e variante, 600 partite, le fiches tornano sempre, telefoni, misure
node tests/burraco.js                        Burraco: giochi validi, pozzetti, chiusura, conto, 600 partite con un arbitro a parte, telefoni, misure
node tests/mazzi.js                          Giochi di carte uno dopo l'altro sullo stesso telefono: ogni carta è del mazzo giusto
node tests/posti.js                          Poker e blackjack a tavolo pieno: nessuno copre il vicino
node tests/senza-telefono.js                 Carte in mano e nessun telefono da passare: la partita aspetta, e riprende dal turno di prima
node tests/prestito.js                       Telefono dell’admin in mano a un altro: niente Comandi. Pagina dall’alto, testo a metà, codice sbagliato
node tests/spalle.js [cartella]               nessuno deve girarsi: Secret Santa con un telefono o senza, risposte coperte, chi risponde per ultimo
node tests/ripresa.js                        «Serata di prima» e copia su file: telefoni ai loro posti, il tempo va avanti
node tests/profili.js                        Due persone sullo stesso telefono: voti, carte, segreti divisi, il telefono scarico che torna
node tests/scopa.js                          Scopa e scopone: ogni regola e variante, 900 partite con un arbitro a parte, telefoni, misure
node tests/arbitro-poker.js 40 · arbitro-scopa.js 200 · arbitro-burraco.js 200    un arbitro a parte rifà ogni conto e lo confronta con il sito
node tests/impostore.js                      L’impostore: 1500 partite contro il regolamento, poi telefoni veri (SOLO=arbitro o SOLO=telefoni)
node tests/pari.js                           la parità: accordo, moneta, sorteggio, chi se ne va, pagina ricaricata
node tests/arbitro-voti.js 100                i giochi a voto e a punti: 20 giochi, voti a caso, conti rifatti dal regolamento; estrazioni, sorsi e tempo per decidere
node tests/tressette.js                      Tressette: ogni regola e variante, 800 partite in 2, 3, 4 e 5, telefoni, misure
node tests/schedina.js                        Schedina: quote e risultati contro conti rifatti a parte, giornate intere, telefono, punti, misure
node tests/reazioni.js                       reazioni dai telefoni e podio: chi può mandarle, quante, niente vincitore in anticipo sul telefono, misure
node tests/binari.js                          Binario morto: carte, regole rifatte a parte da 3 a 30 persone, proposte e note, telefono in prestito, chi se ne va, misure, proposte nei quiz (node tests/binari.js carte,regole solo quelle)
node tests/buzzer.js                          il buzzer: ordine giusto con reti lente e orologi sbagliati, coda, pausa, dito tenuto giù, senza TV, e ogni gioco che lo usa (node tests/buzzer.js ordine,solo per una parte)
node tests/ovvia.js                           La più ovvia: sfida, errori, furto, punti doppi e tripli, finale, chi presenta, soft (FOTO_OVV=1 salva le foto)
node tests/russa.js                           Roulette russa: 3000 partite rifatte a parte, il rischio vero contro quello scritto, telefoni, misure (SOLO=conti,telefoni)
node tests/bomba.js                           La bomba: 1500 partite rifatte a parte, contestazioni, vite, telefoni, solo TV, misure (SOLO=conti,telefoni)
node tests/roulette.js                       Roulette: ogni puntata su ogni numero contro conti rifatti a parte, zero e prigione, alcolica, telefono, misure
node tests/sicbo.js                           Sic Bo: tutti i 216 lanci per 52 posti contro conti rifatti a parte, telefono, voce, misure (SOLO=gioco,misure)
node tests/slot.js                            Slot: tutti gli 8000 risultati possibili contro conti rifatti a parte, incassi, telefono, voce, misure
node tests/cavalli.js · tris.js · taboo.js   cavalli, Tris, Taboo e squadre prima di giocare
node tests/sintonia.js                       Sintonia: punti, rimonta, spareggio, lancetta in diretta dal telefono, chi vede il bersaglio, misure (SOLO=regole,coperto,telefoni,misure)
node tests/lettere.js                        Indovina la parola: lettere doppie, tastiera, telecomando, telefoni, chi se ne va, misure (SOLO=regole,gioco,misure)
node tests/tavoliere-regole.js              Forza 4, dama e scacchi, solo le regole: scacchi contro i conteggi noti (perft), dama contro un secondo programma
node tests/tavoliere.js                      Forza 4, dama e scacchi: partita, telefoni, squadre, tempo, patta, telecomando, misure (SOLO=gioco,squadre,misure)
node tests/frecce.js                         Freccette: valore di ogni punto del bersaglio, regole rifatte a parte, lancio dal telefono, senza telefoni, chi se ne va, misure (SOLO=bersaglio,regole,telefono,senza,misure)
node tests/fronte.js                         Chi sono io?: nome mai visibile a chi lo ha, sensore, cambio, prestito del telefono, misure (SOLO=regole,telefoni,misure)
node tests/mimi.js                           Mimi e Parole a caso: timer e cronometro, spareggio, chi vede la parola, misure (SOLO=gioco,misure)
node tests/quiz-tempo.js                     Otto al volo e Tutto sbagliato: domande, passo, correzioni, parità, chi legge se ne va, 800 partite rifatte a parte
node tests/regolamenti.js .                  i regolamenti dicono le stesse scelte del sito, con le stesse parole
node tests/varianti.js                       ogni variante cambia davvero la partita
node tests/regole.js                         arbitro scritto dai regolamenti, non dal codice: migliaia di partite a caso
node tests/correggi.js                       correggere la partita dallo schermo principale
node tests/giudici.js · bevi.js              chi dà l'ok; Rispondi o bevi
node tests/aggiunte.js                       Taboo, L’oca ubriaca, Quanto mi conosci scritto, chi salta un gioco, Intesa senza tempo
node tests/probabile.js                      Chi è più probabile, «Uno alla volta»: punti, segreti, chi non ha il telefono, misure
node tests/turni.js · frase.js · pausa.js    ogni telefono ha solo i pulsanti suoi; frase scelta dal telefono; pause
node tests/poker.js                          Poker: punti, giri di puntate, all in e piatti a parte, 650 partite con le fiches che tornano, telefoni, misure
node tests/lupus.js · missione.js · chi.js · disegna.js · carte.js · meme.js · categorie.js    i giochi più complicati, uno per uno
node tests/carico.js 30                      30 telefoni che votano insieme: tempi e traffico
node tests/velocita.js                       tempi di apertura e di disegno su computer e telefoni lenti, animazioni, memoria
node tests/doppio-tocco.js                    due tocchi veloci: su iPhone la pagina non si ingrandisce, nessun tocco perso o doppio
node tests/collegamento.js                    rete cambiata senza avviso, TV ricaricata, comandi persi
node tests/riporta.js · fuori-rete.js        la serata su un altro schermo; la TV senza rete
node tests/senza-tv.js                       la serata senza TV: partita intera, telefono spento, ricaricato, nascosto, senza rete, segreti delle copie
                                             (PARTI=partita,correggi,nome,ricarica,chiuso,dorme,rete,segreti,nascosto,due,profili); senza-tv-safari.js con il motore di Safari
node tests/tempesta.js 30 14                 serata lunga: 30 telefoni, 14 minuti (memoria, voti persi)
node tests/foto.js 1366 768 light 12         foto di tutte le schermate in tests/out
node tests/telefono.js                       foto delle schermate del telefono in tests/out/telefono
node tests/safari.js                         motore di Safari (serve WebKitWebDriver)
node tests/dal_vivo.js <indirizzo del sito>  sito vero e server veri
node tests/visite.js                         il contatore delle visite: che cosa parte, e che senza funzioni uguale
```

Rete cattiva (messaggi persi, ritardi, server che cadono): si accende un secondo server e si gioca da lì.

```
PORTA=8223 CAOS=0.15,400,20 node tests/server.js      15% persi, fino a 400 ms di ritardo, una caduta ogni 20 secondi
PORTA=8223 node tests/tempesta.js 15 3
```

## Pubblicare

Si carica prima sul ramo `prova`: l'Action «Prova dal vivo» collega una TV e 12 telefoni ai server veri.
Solo se è verde lo stesso commit va su `main`, che è il sito.
