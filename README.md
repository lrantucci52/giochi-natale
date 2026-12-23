# Giochi di Natale

Giochi di gruppo da fare davanti alla TV, fino a 30 persone. Il computer collegato alla TV apre il sito,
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
pronti/                quello che si scarica davvero: fatto da tests/costruisci.js, non si tocca a mano
js/elenco.json         i file della TV e del telefono, in ordine
css/                   stile, caricato in ordine numerico
  01 02 03             comuni a TV e telefono: colori, pulsanti, avatar e punto «i»
  11 … 15              solo TV: struttura, pagine, giochi, pannelli, schermi piccoli
  21                   solo telefono
js/comune/             icone, avatar, posta (collegamento MQTT), rete (messaggi cifrati tra TV e telefoni), flotta (navi), botto (scoppio)
js/testi/              le frasi: un file per gioco, una frase per riga
js/tv/                 la TV
  stato.js             stato della serata e salvataggio; elenchi G (giochi), ACT (azioni), VIEW (schermate)
  suoni tempo pezzi    suoni, conto alla rovescia, pezzi di pagina
  persone punti squadre estrazioni voto shottino santa
  prova                partite di prova con persone d'esempio, quando si è in meno del minimo
  sfidanti premi festa chi gioca squadra contro squadra, l'unico strumento dei premi, coriandoli
  partita.js           come è fatto un gioco, avvio di una partita, chi esce a metà
  pagine telefoni comandi disegno avvio
js/giochi/             un file per gioco: regole, schermate TV e telefono, azioni
js/telefono/           il telefono: base, collegamento, pezzi, schermate, tavoli (cartelle, navi, quiz, bomba), disegno, avvio
lib/ font/ icone/      qrcode-generator, carattere Inter, icona (con le licenze)
tests/                 le prove
```

**Aggiungere o cambiare frasi:** `js/testi/<gioco>.js`. `l` = tono (`s` soft, `h` hard),
`f` = difficoltà (1 facile, 2 media, 3 difficile), `es` = 1 o 2 esempi del punto «i».

**Aggiungere un gioco:** un file in `js/giochi/`, uno in `js/testi/`, il nome in `TILES` (`js/tv/pagine.js`), i due file in `js/elenco.json`.
Il formato di un gioco è spiegato in cima a `js/tv/partita.js`.

## Come si parlano TV e telefoni

Non c'è un server nostro. TV e telefoni si scambiano messaggi su server MQTT pubblici e gratuiti, usati tutti insieme:
ne basta uno acceso. I messaggi sono cifrati con il codice del QR; in più ogni telefono ha una chiave sua, quindi ruoli e voti
non li può leggere nessun altro telefono. La TV comanda: tiene lo stato, manda a ogni telefono solo quello che deve vedere,
e ripete finché il telefono non conferma. Se i server non rispondono si gioca comunque dalla TV.

Persone, punti e partite restano nel browser del computer: ricaricare la pagina non fa perdere niente.

## Prove

Servono Node e, la prima volta, `npm install` e `npx playwright install chromium` nella cartella `tests`.

```
node tests/costruisci.js                     dopo ogni modifica: rifà i file in pronti/
node tests/struttura.js                      pochi secondi: file pronti aggiornati, errori di scrittura, testi
node tests/server.js                         tenerlo acceso per le prove qui sotto
node tests/imprevisti.js                     telefoni che cadono, nomi doppi, ricariche, squadre, regali…
TEL=30 GIRI=1 node tests/gioca.js            gioca tutti i giochi fino in fondo (TEL telefoni, VOCE persone senza, G=gioco,gioco)
node tests/novita.js                         chi si scollega e rientra, gara e svago, difficoltà, shottino, premi, bomba, prova senza persone
node tests/ruota.js                          la ruota e Prova a non ridere
node tests/carico.js 30                      30 telefoni che votano insieme: tempi e traffico
node tests/foto.js 1366 768 light 12         foto di tutte le schermate in tests/out
node tests/telefono.js                       foto delle schermate del telefono in tests/out/telefono
node tests/safari.js                         motore di Safari (serve WebKitWebDriver)
node tests/dal_vivo.js <indirizzo del sito>  sito vero e server veri
```
