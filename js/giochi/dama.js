// Gioco: Dama italiana. Due persone o due squadre; la partita è in js/giochi/tavoliere.js, le regole in dama-regole.js.
TVL.dama = {
  E: Dama,
  pezzo: ['b', 'n'],
  nomi: ['con il Bianco', 'con il Nero'],
  punti: 3,
};
G.dama = tvlGioco({
  n: 'Dama',
  sub: 'Quella italiana, uno contro uno',
  cerca: 'dama italiana pedine damiera scacchiera checkers da tavolo',
  ic: 'pedine',
  c: '#a8442f',
  tv: 'Mangiate tutte le pedine dell’altro, o bloccatelo.',
  how: [
    'Giocano due persone o due squadre. Le pedine vanno avanti in diagonale di una casella; in fondo diventano dame, che vanno anche indietro.',
    'Se si può mangiare è obbligatorio, e si continua finché si può. La pedina non mangia la dama.',
    'Potendo scegliere, si mangia dove si prendono più pezzi; a parità, con la dama e poi dove ci sono più dame.',
    'Vince chi mangia tutto o blocca l’altro. 3 punti a chi vince, 1 a testa se è patta.',
  ],
  opz: () => [tvlOpzOre('dama', [3, 5, 10]), tvlOpzAiuti(), tvlOpzChi()],
});
