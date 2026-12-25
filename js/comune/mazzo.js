// I mazzi di carte, per la TV e per i telefoni. Una carta è un numero:
// napoletane (n) e piacentine (p) 0…39 (seme × 10 + valore − 1, semi: denari, coppe, spade, bastoni). Le figure stanno in carte/.
const Mazzo = {
  altri: {}, // i mazzi con un file loro: { nome, faccia, dietro, forma }
  SEMI: ['denari', 'coppe', 'spade', 'bastoni'],
  NUM: ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Fante', 'Cavallo', 'Re'],
  // larghezza diviso altezza
  FORMA: { n: 364 / 602, p: 364 / 660, u: 0.65, f: 364 / 510, b: 364 / 510 },
  // quanto si deve vedere di una carta coperta da un'altra, in larghezza e in altezza: le carte italiane non hanno il numero nell'angolo
  VEDE: { n: [0.62, 0.5], p: [0.62, 0.5], u: [0.4, 0.27], f: [0.36, 0.3], b: [0.36, 0.3] },
  // le carte che stanno vicine in mano: stesso seme o stesso colore
  gruppo: (c, m = 'n') =>
    m === 'u' ? Math.floor(c / 25) : m === 'f' ? Math.floor((c % 54) / 13) : m === 'b' ? Bugia.tipo(c) : Mazzo.seme(c),
  seme: c => Math.floor(c / 10),
  num: c => (c % 10) + 1,
  nome: (c, m = 'n') => Mazzo.altri[m]?.nome(c) || `${Mazzo.NUM[c % 10]} di ${Mazzo.SEMI[Mazzo.seme(c)]}`,
  // con l'articolo, dentro una frase: «l’asso di coppe», «il tre di spade»
  il: (c, m = 'n') =>
    Mazzo.altri[m]?.il?.(c) || (n => (/^[AEIOU]/.test(n) ? 'l’' : 'il ') + n[0].toLowerCase() + n.slice(1))(Mazzo.nome(c, m)),
  file: (c, m = 'n') => `carte/${m}${String(c).padStart(2, '0')}.webp`,
  // il davanti di una carta: solo numeri nostri, mai testo di altri
  faccia: (c, m = 'n') =>
    Mazzo.altri[m]?.faccia(c) || `<img src="${Mazzo.file(c, m)}" alt="${Mazzo.nome(c, m)}" draggable="false">`,
  dietro: (m = 'n') => Mazzo.altri[m]?.dietro || `<img src="carte/${m}-dietro.webp" alt="" draggable="false">`,
  // il segno di un seme, disegnato: denari, coppe, spade, bastoni
  semino: k =>
    `<svg class="semino" viewBox="0 0 48 48" role="img" aria-label="${Mazzo.SEMI[k]}">${
      [
        '<circle cx="24" cy="24" r="20" fill="#e8a91c"/><circle cx="24" cy="24" r="14.5" fill="none" stroke="#a35f0c" stroke-width="2.5"/><path d="M24 13.5 26.6 21.4 34.5 24 26.6 26.6 24 34.5 21.4 26.6 13.5 24 21.4 21.4Z" fill="#c33a24"/>',
        '<path d="M9 7h30c0 14-5 21-12 23v6h6c3 0 4 2 4 5H11c0-3 1-5 4-5h6v-6C14 28 9 21 9 7Z" fill="#d23a2a"/><path d="M9 7h30l-.5 5h-29Z" fill="#e8a91c"/><path d="M11 41h26v-1.500c0-2-1.5-3.5-4-3.500H15c-2.5 0-4 1.5-4 3.500Z" fill="#e8a91c"/>',
        '<path d="M24 2 29 9V30H19V9Z" fill="#4d8fd1"/><path d="M24 2 29 9V30H24Z" fill="#2f6cab"/><rect x="11" y="29" width="26" height="5.5" rx="2.7" fill="#e8a91c"/><rect x="21" y="34" width="6" height="9" fill="#c33a24"/><circle cx="24" cy="44" r="3.5" fill="#e8a91c"/>',
        '<path d="M19 44C18 30 14 22 15 12c.6-6 5-9 9-9s8.4 3 9 9c1 10-3 18-4 32Z" fill="#3f8f3a"/><path d="M24 3c4 0 8.4 3 9 9 1 10-3 18-4 32h-5Z" fill="#2c6f2c"/><circle cx="20" cy="13" r="2.4" fill="#e8a91c"/><circle cx="28" cy="19" r="2.4" fill="#e8a91c"/><circle cx="21" cy="27" r="2.2" fill="#e8a91c"/>',
      ][k]
    }</svg>`,
  // si scaricano mentre si leggono le regole: quando servono sono già lì
  prendi(m = 'n', n = 40) {
    if (Mazzo['gia' + m] || Mazzo.altri[m]) return;
    Mazzo['gia' + m] = [`carte/${m}-dietro.webp`, ...Array.from({ length: n }, (_, c) => Mazzo.file(c, m))].map(f => {
      const i = new Image();
      i.src = f;
      return i;
    });
  },
};
