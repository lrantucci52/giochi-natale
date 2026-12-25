// Un sorso dopo il voto, nei giochi che lo offrono tra le scelte: S.sorso[gioco]. Beve solo chi ha scelto di bere, gli altri niente.
const sorsoOpz = (g, chi, spiega) =>
  inFondo([
    'Chi beve',
    S.sorso[g] ? spiega : 'Si gioca solo per i punti',
    seg(
      'sorsoG',
      [
        [`${g}|0`, 'Nessuno'],
        [`${g}|1`, chi],
      ],
      `${g}|${S.sorso[g] ? 1 : 0}`,
    ),
  ]);
const sorsoBeve = (R, L) => (S.sorso[R.g] ? L.filter(i => P(i)?.beve || P(i)?.f) : []);
const sorsoView = (R, L) => {
  const b = sorsoBeve(R, L);
  return b.length
    ? mid(
        `${ico('beer')} ${b.length > 6 ? `<b>In ${b.length}</b> bevono` : `<b>${NN(b)}</b> ${b.length > 1 ? 'bevono' : 'beve'}`} un sorso`,
        'dopo',
      )
    : '';
};
const sorsoTel = (R, L, id) => (sorsoBeve(R, L).includes(id) ? 'Bevi un sorso.' : '');

/* azioni dei pulsanti */
Object.assign(ACT, {
  sorsoG: v => {
    const [g, x] = v.split('|');
    S.sorso[g] = +x;
  },
});
