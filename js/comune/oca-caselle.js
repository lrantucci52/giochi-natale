// Le caselle dell’oca: colore, icona e nome di ogni tipo. Il tabellone della TV e il percorso sui telefoni, quando si gioca senza TV.
const OCA_TIPI = {
  // colore della casella, icona, come si chiama il tipo
  beve: ['#ffa92e', 'beer', 'Si beve'],
  scegli: ['#4db8ff', 'megaphone', 'Decidi tu'],
  sfida: ['#ff6a58', 'swords', 'Sfida'],
  confessa: ['#c79bff', 'message-circle', 'Confessa'],
  regola: ['#fffaf0', 'gavel', 'Nuova regola'],
  muovi: ['#3fd077', 'footprints', 'Ci si muove'],
  fissa: ['#ff8db4', 'flag', 'Casella speciale'],
};
const OCA_FISSE = {
  oca: 'bird',
  taxi: 'car',
  after: 'cloud-moon',
  fila: 'timer',
  auto: 'milestone',
  posto: 'ban',
  ex: 'smartphone',
  arrivo: 'house',
};
const ocaColore = x => (x.p === 'oca' || x.p === 'arrivo' ? '#ffd84d' : OCA_TIPI[x.k][0]),
  ocaIcona = x => (x.p ? OCA_FISSE[x.p] : OCA_TIPI[x.k][1]);
// il percorso mandato ai telefoni: una lettera per casella, nell'ordine di OCA_SEGNI
const OCA_SEGNI = [...Object.keys(OCA_TIPI), ...Object.keys(OCA_FISSE)],
  ocaSegno = x => OCA_SEGNI.indexOf(x.p || x.k).toString(36),
  ocaDaSegno = c => {
    const n = OCA_SEGNI[parseInt(c, 36)];
    return n in OCA_TIPI ? { k: n } : { k: 'fissa', p: n };
  };
