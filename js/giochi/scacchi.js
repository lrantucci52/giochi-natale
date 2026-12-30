// Gioco: Scacchi. Due persone o due squadre; la partita è in js/giochi/tavoliere.js, le regole in scacchi-regole.js.
TVL.scacchi = {
  E: Scacchi,
  pezzo: ['K', 'k'],
  nomi: ['con il Bianco', 'con il Nero'],
  punti: 3,
};
G.scacchi = tvlGioco({
  n: 'Scacchi',
  sub: 'Scacco matto, uno contro uno',
  cerca: 'scacco matto re regina donna torre alfiere cavallo pedone chess scacchiera da tavolo',
  ic: 'cavallo-scacchi',
  c: '#6f5a46',
  tv: 'Date scacco matto al re dell’altro.',
  how: [
    'Giocano due persone o due squadre, con le regole ufficiali: arrocco, presa al varco e promozione compresi.',
    'Chi non sa bene come si muovono tocca un pezzo: si vede dove può andare.',
    'Vince chi dà scacco matto, o se l’altro finisce il tempo o si arrende.',
    'È patta se chi deve muovere non può ma non è sotto scacco, o se nessuno può più vincere. 3 punti a chi vince, 1 a testa se è patta.',
  ],
  opz: () => [tvlOpzOre('scacchi', [5, 10, 20]), tvlOpzAiuti(), tvlOpzChi()],
});
