// Gioco: Forza 4. Due persone o due squadre; la partita è in js/giochi/tavoliere.js, le regole in forza4-regole.js.
TVL.forza4 = {
  E: Forza4,
  pezzo: ['0', '1'],
  nomi: ['con il rosso', 'con il giallo'],
  punti: 2,
};
G.forza4 = tvlGioco({
  n: 'Forza 4',
  sub: 'Quattro gettoni in fila, uno contro uno',
  cerca: 'forza quattro connect four gettoni in fila colonna da tavolo',
  ic: 'grip',
  c: '#2f6fd0',
  tv: 'Mettete quattro gettoni in fila prima dell’altro.',
  tempi: { s: 'Per fare la mossa', L: [10, 20, 30], base: 20 },
  how: [
    'Giocano due persone o due squadre. A turno si lascia cadere un gettone in una delle sette colonne: si tocca dal telefono, o sulla TV.',
    'Vince chi ne mette quattro in fila: in orizzontale, in verticale o in diagonale. Se il tempo finisce, la mossa esce a caso.',
    'Se il tavoliere si riempie è pari e si rigioca. A ogni partita comincia l’altro.',
    '2 punti in classifica a chi vince.',
  ],
  opz: () => [
    [
      'Quanto si gioca',
      S.tvl.m > 1 ? `Vince chi arriva a ${(S.tvl.m + 1) / 2}` : 'Vince chi fa forza 4',
      seg(
        'tvlS',
        [
          ['m|1', 'Una partita'],
          ['m|3', 'Al meglio di 3'],
          ['m|5', 'Di 5'],
        ],
        'm|' + S.tvl.m,
      ),
    ],
    tvlOpzChi(),
  ],
});
