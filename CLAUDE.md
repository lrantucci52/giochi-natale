# Giochi di Natale: istruzioni per chi ci lavora

Struttura, prove e pubblicazione: `README.md`.

- Rispondere **in italiano**, semplice e breve: l'utente non programma (usa Windows e iPhone).
- Il repository è **pubblico**: niente dati personali, niente chiavi.
- Grafica stile Apple, minimal, coerente. Controllare chiaro e scuro, TV 1920×1080 e portatile 1366×768, telefoni 390 e 320 px.
- Testi in italiano con apostrofo tipografico (’). Una frase poco chiara si riscrive o prende un esempio nel punto «i» (massimo 2).
- Ogni gioco deve funzionare con i telefoni, senza, e misto, da 3 a 30 persone. Parole e ruoli segreti mai sulla TV o su altri telefoni.
- Persone e squadre si possono cambiare in ogni momento senza perdere punti.
- Nessun minimo di persone per entrare e provare i giochi (`js/tv/prova.js`): in prova non si segnano punti.
- Lo shottino esce solo a chi ha scelto «Beve», in tutti i giochi e nel Secret Santa, di rado e solo tra un turno e l’altro: non è un’impostazione del singolo gioco.
- I giochi non devono essere banali: difficoltà di partenza media, si cambia anche a partita in corso.
- I telefoni e l’orologio cambiano la partita anche senza un tocco sulla TV: dopo `stop()` nessun tempo deve scadere.
- Tolto di proposito il gioco del labiale con le cuffie: non riproporlo.
- Mai far cambiare la pagina sotto le dita di chi tocca o scrive (`rimandato` sul telefono, `premendo` e `metti` sulla TV).
- **Prima di pubblicare**: `struttura`, `imprevisti`, `novita`, `gioca` (30 telefoni, senza telefoni, misto) senza errori.
- Dopo ogni modifica a `js/` o `css/`: `node tests/costruisci.js`. L’apertura deve restare immediata: pochi file, niente librerie pesanti.
