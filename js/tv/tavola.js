/* QUELLO CHE DI SOLITO SI VEDE SULLA TV. Nella serata senza TV ogni telefono riceve, oltre alla sua schermata, le cose di tutti: a che
   punto si è, chi ha indovinato, la classifica. Un gioco dice le sue con tavola(R) → elenco di righe, dall'alto in basso:
     ['su', testo]              piccolo, in cima alla pagina
     ['p', testo]               una frase
     ['chi', titolo, facce]     un gruppo di persone: volti([...])
     ['lati', [[testo, facce], …]]  due o più gruppi uno accanto all'altro, con il numero
     ['cl', righe, titolo]      una classifica: Tavola.graduatoria(R) o Tavola.serata()
   Qui passa solo quello che la TV farebbe vedere a tutti: MAI parole, ruoli, carte o risposte che gli altri non devono sapere.
   Le disegna js/telefono/tavola.js. */
const Tavola = {
  riga: (pos, i, n) => [pos, name(i), i, P(i)?.av, n],
  graduatoria: (R, quanti = 30) =>
    ordinati(R)
      .slice(0, quanti)
      .map(i => Tavola.riga(posto(R, i), i, R.pt[i])),
  serata() {
    const L = presenti().sort((a, b) => b.pts - a.pts);
    return L.some(p => p.pts) ? L.map(p => Tavola.riga(1 + L.filter(x => x.pts > p.pts).length, p.id, p.pts)) : [];
  },
  // le cose comuni a tutti i giochi con i punti dentro la partita (js/tv/gara.js)
  gara: R => (R.pt && (R.s === 'gradu' || R.s === 'fine') && ordinati(R).length ? [['cl', Tavola.graduatoria(R)]] : []),
  // aggiunge a una schermata s quello che la TV mostrerebbe in quel momento
  veste(s) {
    const R = S.view === 'game' && S.R;
    if (!R) {
      s.inv = S.people.filter(p => p.tel).length; // da qui si fanno entrare gli altri: quanti sono già dentro
      const L = ['home', 'fine', 'classifica'].includes(S.view) && Tavola.serata();
      if (L?.length) s.tb = [['cl', L, 'Classifica']];
      return;
    }
    if (R.s === 'prima' || shotOn || inPausa()) return;
    const L = [...(G[R.g].tavola?.(R) || []), ...Tavola.gara(R)];
    if (L.length) s.tb = L;
  },
};
