// Il Sic Bo: i 52 posti del tavolo, quando vincono e quanto pagano, uguali alla TV e al telefono.
// Le vincite sono quelle dei tavoli veri di Singapore (regolamento approvato dalla Gambling Regulatory Authority): «6:1» vuol dire
// sei punti vinti per ogni punto puntato, e la puntata torna indietro. tests/sicbo.js rifà i conti su tutti i 216 lanci.
const SicBo = {
  PAGA_SOMMA: { 4: 62, 5: 31, 6: 18, 7: 12, 8: 8, 9: 7, 10: 6, 11: 6, 12: 7, 13: 8, 14: 12, 15: 18, 16: 31, 17: 62 },
  // un numero solo: quanto paga se esce su uno, due o tre dadi
  PAGA_NUMERO: [0, 1, 2, 12],
  // un posto: g il gruppo, n il suo nome, su per dire dove si punta, d i dadi da disegnare, p quanto paga, v(dadi) quanto rende: 0 se perde
  POSTI: [],
  // i posti gruppo per gruppo: [da, quanti]
  GRUPPI: { meta: [0, 4], numero: [4, 6], somma: [10, 14], doppio: [24, 6], coppia: [30, 15], tutti: [45, 1], tris: [46, 6] },
  // le quattro pagine del telefono
  PAGINE: [
    ['Base', ['meta', 'numero']],
    ['Somma', ['somma']],
    ['Coppie', ['doppio', 'coppia']],
    ['Tris', ['tutti', 'tris']],
  ],
  di: g => Array.from({ length: SicBo.GRUPPI[g][1] }, (_, i) => SicBo.GRUPPI[g][0] + i),
  PARTENZA: 200,
  MINIMO: 50, // chi resta a zero riparte da qui
  somma: v => Object.values(v).reduce((a, x) => a + x, 0),
  tot: d => d[0] + d[1] + d[2],
  tris: d => d[0] === d[1] && d[1] === d[2],
  quanti: (d, n) => d.filter(x => x === n).length,
  // «Tris di 4», «12, Grande e Pari»
  dice: d =>
    SicBo.tris(d)
      ? `Tris di ${d[0]}`
      : `${SicBo.tot(d)}, ${SicBo.tot(d) > 10 ? 'Grande' : 'Piccolo'} e ${SicBo.tot(d) % 2 ? 'Dispari' : 'Pari'}`,
  dadi: d => `<span class="sbdadi">${d.map(x => Bugia.dado(x)).join('')}</span>`,
};
{
  const { tot, tris, quanti, POSTI, PAGA_SOMMA } = SicBo,
    meta = (n, su, s, ok) => POSTI.push({ g: 'meta', n, su, s, d: [], p: '1:1', v: d => +(!tris(d) && ok(tot(d))) });
  meta('Piccolo', 'su Piccolo', 'da 4 a 10', t => t < 11);
  meta('Grande', 'su Grande', 'da 11 a 17', t => t > 10);
  meta('Pari', 'su Pari', 'somma pari', t => t % 2 === 0);
  meta('Dispari', 'su Dispari', 'somma dispari', t => t % 2 === 1);
  for (let k = 1; k < 7; k++)
    POSTI.push({ g: 'numero', n: `Il ${k}`, su: `sul ${k}`, d: [k], p: '1:1', v: d => SicBo.PAGA_NUMERO[quanti(d, k)] });
  for (let k = 4; k < 18; k++)
    POSTI.push({ g: 'somma', n: `Somma ${k}`, su: `sulla somma ${k}`, t: k, d: [], p: `${PAGA_SOMMA[k]}:1`, v: d => (tot(d) === k ? PAGA_SOMMA[k] : 0) }); // prettier-ignore
  for (let k = 1; k < 7; k++)
    POSTI.push({
      g: 'doppio',
      n: `Doppio ${k}`,
      su: `sul doppio ${k}`,
      d: [k, k],
      p: '11:1',
      v: d => (quanti(d, k) > 1 ? 11 : 0),
    });
  for (let a = 1; a < 6; a++)
    for (let b = a + 1; b < 7; b++)
      POSTI.push({ g: 'coppia', n: `${a} e ${b}`, su: `su ${a} e ${b}`, d: [a, b], p: '6:1', v: d => (d.includes(a) && d.includes(b) ? 6 : 0) }); // prettier-ignore
  POSTI.push({ g: 'tutti', n: 'Un tris qualsiasi', su: 'su un tris qualsiasi', d: [], p: '31:1', v: d => (tris(d) ? 31 : 0) });
  for (let k = 1; k < 7; k++)
    POSTI.push({ g: 'tris', n: `Tris di ${k}`, su: `sul tris di ${k}`, d: [k, k, k], p: '180:1', v: d => (quanti(d, k) === 3 ? 180 : 0) }); // prettier-ignore
}
