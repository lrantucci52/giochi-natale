# Caciara: istruzioni per chi ci lavora

Struttura, prove e pubblicazione: `README.md`.

- Rispondere **in italiano**, semplice e breve: l'utente non programma (usa Windows e iPhone).
- Il repository è **pubblico**: niente dati personali, niente chiavi.
- Grafica «Cartone» (scelta da chi usa il sito il 31/12/2026): contorno blu notte, colori pieni, personaggi che reagiscono al gioco, insegne in Chango; il pubblico è adulto (richiesta di chi usa il sito): facce da chi ha fatto tardi, soggetti da bar e da casinò, mai teneri né da cartone per bambini; niente veli sfumati né oggetti 3D. I disegni li fanno `tests/disegni.js` e `tests/disegni-tavoliere.js`. Nessun tema natalizio, tranne nel Secret Santa: è un sito per stare in compagnia tutto l’anno. Controllare chiaro e scuro, TV 1920×1080 e portatile 1366×768, telefoni 390 e 320 px.
- Testi in italiano con apostrofo tipografico (’). Una frase poco chiara si riscrive o prende un esempio nel punto «i» (massimo 2).
- Ogni gioco deve funzionare con i telefoni, senza, e misto, da 3 a 30 persone. Parole, carte e ruoli segreti mai sulla TV o su altri telefoni, neanche come riserva: se serve, un telefono si presta. Unica eccezione, chiesta da chi usa il sito: in Sintonia, senza telefoni o se lo si sceglie prima, il bersaglio appare sulla TV pochi secondi con gli altri girati.
- Durante un turno i pulsanti li ha solo chi gioca, sul suo telefono. Dal computer si può sempre fare tutto («Fai da qui»).
- Regolamenti importanti quasi come il gioco: ogni gioco ha la sua voce `REGOLE`, presa da quello ufficiale. Le varianti si scelgono prima di giocare, di partenza quella ufficiale.
- Esempi e testi asciutti: niente scenette.
- Persone e squadre si possono cambiare in ogni momento senza perdere punti.
- Nessun minimo di persone per entrare e provare i giochi (`js/tv/prova.js`): in prova non si segnano punti.
- Lo shottino esce solo a chi ha scelto «Beve», in tutti i giochi e nel Secret Santa, di rado e solo tra un turno e l’altro: non è un’impostazione del singolo gioco.
- I giochi non devono essere banali: difficoltà di partenza media.
- I telefoni e l’orologio cambiano la partita anche senza un tocco sulla TV: dopo `stop()` nessun tempo deve scadere.
- Tolti di proposito il gioco del labiale con le cuffie, «Tre manche», Canticchiala e Prova a non ridere: non riproporli.
- Mai far cambiare la pagina sotto le dita di chi tocca o scrive (`rimandato` sul telefono, `premendo` e `metti` sulla TV).
- **Semplice prima di tutto**: mai elenchi lunghi da scorrere (giochi, personaggi, avatar: pochi per volta, divisi per tipo). Un gioco sta in un tipo solo.
- «Serata soft» è un interruttore nella prima pagina, per quando ci sono genitori e parenti: niente sesso né parolacce pesanti (`l: "h"`), in nessun gioco.
- **Pochi tasti per schermata**, ovunque: due scelte in vista, il resto dietro «Altre scelte» (`altreS`) o «⋯». Un tasto in più si aggiunge solo se serve a tutti.
- Chi non usa una funzione (scaletta, capitani, conduttore) non deve accorgersene.
- Difficoltà, punti e scelte di un gioco si decidono nella pagina prima (`js/tv/prima.js`), non durante.
- Contenuti: qualità prima del numero, da 25enni; quiz con una sola risposta, verificata. Meme solo veri e famosi, collegati da imgflip.com e mai copiati nel repository.
- **Prima di pubblicare**: `struttura`, `imprevisti`, `novita`, `gioca` (30 telefoni, senza telefoni, misto) senza errori; poi ramo `prova`, e su `main` solo con l’Action verde.
- Dopo ogni modifica a `js/` o `css/`: `node tests/costruisci.js`. L’apertura deve restare immediata: pochi file, niente librerie pesanti.
