// Le frasi di Carte senza vergogna: «parti» è la frase tagliata ai buchi, «carte» quello che ci va dentro.
// Dà [[testo, è una carta], …]; una carta prende la maiuscola se sta all'inizio di una frase.
const montaFrase = (parti, carte) =>
  parti.flatMap((p, i) => {
    if (!i) return [[p, 0]];
    const prima = parti.slice(0, i).join('x').trimEnd(),
      inizio = !prima || /[.?!…]$/.test(prima) || /[.?!…:]\s*[«“]$/.test(parti.slice(0, i).join('x')),
      c = carte[i - 1];
    return [
      [c == null ? null : inizio ? c[0].toUpperCase() + c.slice(1) : c, 1],
      [p, 0],
    ];
  });
// «tocca a Alessandro», «Luca e Elena»: davanti a un nome che comincia con la stessa vocale ci vuole la d
const conD = t =>
  t.replace(/ ([ae]) ((?:<[^>]*>)*)([AE])(?=[a-zà-ù])/g, (x, p, tag, v) => (v.toLowerCase() === p ? ` ${p}d ${tag}${v}` : x));
