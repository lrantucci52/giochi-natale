// Nomi, cose e città: come si leggono le parole. Uguale su TV e telefono, così dicono la stessa cosa.
const Parole = {
  LUNGA: 32,
  pulisci: x =>
    String(x ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, Parole.LUNGA)
      .trim(),
  // minuscole, senza accenti né segni: «È» vale E, «L’Aquila» diventa «l aquila»
  semplice: x =>
    x
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim(),
  // la parola senza l'articolo davanti: «il cane» e «Cane» sono la stessa
  chiave: x => {
    const s = Parole.semplice(x);
    return s.replace(/^(il|lo|la|i|gli|le|l|un|uno|una) (?=.)/, '');
  },
  // va bene con o senza articolo; dove vale il cognome basta che cominci così una delle parole
  inizia(x, lettera, cognome) {
    const l = lettera.toLowerCase(),
      s = Parole.semplice(x);
    return s[0] === l || Parole.chiave(x)[0] === l || (!!cognome && s.split(' ').some(p => p[0] === l));
  },
};
// quante lettere ha la parola più lunga: il foglio di stile ci regola la grandezza, così un nome non va mai a capo a metà
const largaParola = t =>
  Math.max(
    6,
    ...t
      .replace(/<[^>]+>|&[^;]+;/g, '')
      .split(/\s+/)
      .map(x => x.length),
  );
// il carattere delle insegne ha solo le lettere dell'Europa occidentale: una frase con altri segni cambia carattere tutta, non lettera per lettera
const forestiera = t => (/[\u0100-\u1fff\u2e80-\uffff]/.test(t) ? ' forestiera' : '');
