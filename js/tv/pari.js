/* LA PARITÀ, uguale in tutti i giochi con un voto. Prima ci si mette d'accordo a voce e si toccano i nomi; se non ci si riesce
   c'è il tasto della moneta (un sorteggio se i nomi sono più di due), con la stessa probabilità per tutti.
     pariApri(R, { fra: [id], posti: quanti ne servono, poi: 'azione', chi: 'Chi va fuori?', esito: { uno: 'Fuori', piu: 'Fuori' } })
   In view: R.s === 'pari' ? pariView(R). In tel: R.s === 'pari' ? pariTel(R). Alla fine si chiama ACT[poi]([id scelti]).
   fra possono essere persone, squadre o risposte: per le risposte nomi: { si: 'Vale', no: 'Non vale' }.
   esito va prima dei nomi: «Fuori Anna»; uno se è un nome solo, piu se sono di più. Si può lasciare vuoto.
   R.pari tiene anche sel, i nomi toccati, e presi, quelli usciti: la pagina ricaricata riprende da lì.
   I tasti sono sulla TV e tra i Comandi dell'admin. Quando finisce il tempo della moneta ci pensa js/tv/tempo.js.
   Se uno dei pari se ne va: pariUscito(R, via) nella funzione uscito del gioco (o si rivota, come nell'Impostore).
     perPosti([id], voti, posti) dice chi è dentro di sicuro e chi è alla pari per i posti che restano. */
const perPosti = (L, c, posti) => {
  const presi = [];
  let resta = L.filter(i => c[i]);
  while (presi.length < posti && resta.length) {
    const cima = Math.max(...resta.map(i => c[i])),
      g = resta.filter(i => c[i] === cima);
    if (g.length > posti - presi.length) return { presi, pari: g, posti: posti - presi.length };
    presi.push(...g);
    resta = resta.filter(i => !g.includes(i));
  }
  // non hanno votato abbastanza nomi: per i posti che restano sono alla pari tutti gli altri
  const altri = L.filter(i => !presi.includes(i)),
    n = Math.min(posti - presi.length, altri.length);
  if (n && n === altri.length) return { presi: [...presi, ...altri], pari: [], posti: 0 };
  return { presi, pari: n ? altri : [], posti: n };
};
const pariApri = (R, x) => {
  basta(R);
  R.b = R.man = null;
  R.pari = { posti: 1, chi: '', ...x, esito: x.esito || { uno: '', piu: '' }, fra: [...x.fra], sel: [], presi: null };
  R.s = 'pari';
};
// chi se n'è andato non è più tra i pari; se restano solo i nomi che servono si va avanti con quelli
const pariUscito = (R, via) => {
  const p = R.pari;
  if (R.s !== 'pari' || !p || !p.fra.some(i => !p.nomi?.[i] && via(i))) return;
  basta(R);
  p.fra = p.fra.filter(i => p.nomi?.[i] || !via(i));
  p.sel = p.sel.filter(i => p.fra.includes(i));
  p.presi = null; // la moneta si rilancia: quella di prima contava anche lui
  if (p.fra.length > p.posti) return;
  p.presi = [...p.fra];
  pariFine(R);
};
const pariFine = R => {
  const { presi, poi } = R.pari;
  basta(R);
  R.pari = null;
  ACT[poi](presi);
};
/* la moneta gira e si ferma sul nome estratto; tra più di due le facce passano e ne resta accesa una.
   Se la pagina si ridisegna a metà, riprende dal punto giusto */
const SORTE = 5; // secondi, scritta finale compresa
const monetaDa = R => `--da:${(-Math.max(0, SORTE - ((R.rest ?? R.end - Date.now()) || 0) / 1000)).toFixed(1)}s`;
const facciaP = (i, nomi) => `${nomi?.[i] ? '' : av(i)}<b>${nomi?.[i] ? esc(nomi[i]) : N(i)}</b>`;
const monetaGira = (R, fra, presi, nomi) =>
  fra.length === 2 && presi.length === 1
    ? `<div class="testacroce" style="${monetaDa(R)}"><div class="moneta ${presi[0] === fra[0] ? 'testa' : 'croce'}"><span>${facciaP(fra[0], nomi)}</span><span>${facciaP(fra[1], nomi)}</span></div></div>`
    : `<div class="estrai ${fra.length > 8 ? 'tanti' : ''}" style="${monetaDa(R)};--n:${fra.length}">${fra.map((i, k) => `<div class="${presi.includes(i) ? 'preso' : ''}" style="--k:${k}">${facciaP(i, nomi)}</div>`).join('')}</div>`;
const monetaOdds = fra => mid(fra.length === 2 ? 'Metà probabilità a testa' : 'Stessa probabilità per tutti', 'mu');
const pariNomi = (p, L) => lista(L.map(i => p.nomi?.[i] || name(i))),
  pariEsito = (p, L) => `${p.esito[L.length > 1 ? 'piu' : 'uno']} ${esc(pariNomi(p, L))}`.trim();
const pariView = R => {
  const p = R.pari,
    pochi = p.fra.length < 6;
  if (p.presi)
    return `${big(p.fra.length === 2 ? 'Decide la moneta' : 'Decide la sorte', 'l')}${monetaGira(R, p.fra, p.presi, p.nomi)}<p class="big l dopoSorte" style="${monetaDa(R)}">${pariEsito(p, p.presi)}</p>${monetaOdds(p.fra)}`;
  return `${big(p.nomi ? 'Siete pari' : pochi ? `Pari: ${esc(pariNomi(p, p.fra))}` : `Siete pari in ${p.fra.length}`, 'l')}${mid(`Mettetevi d’accordo a voce. ${p.chi}${p.posti > 1 ? ` Toccate ${p.posti} nomi.` : ''}`)}${`<div class="row ${p.fra.length > 14 ? 'many' : ''}">${p.fra.map(i => (p.nomi?.[i] ? `<button class="chip nudo" data-a="pariS" data-v="${esc(i)}" aria-pressed="${p.sel.includes(i)}">${esc(p.nomi[i])}</button>` : chip(i, 'pariS', p.sel.includes(i)))).join('')}</div>`}${row(
    p.sel.length === p.posti ? btn('pariOk', pariEsito(p, p.sel), 'pri') : '',
    btn('pariM', p.fra.length === 2 ? 'Lancia la moneta' : 'Tira a sorte'),
  )}`;
};
const pariTel = R =>
  R.pari.presi
    ? attendi(R.pari.fra.length === 2 ? 'Decide la moneta' : 'Decide la sorte', 'Guarda la TV.')
    : attendi(
        R.pari.nomi ? 'Siete pari' : `Pari: ${pariNomi(R.pari, R.pari.fra)}`,
        'Mettetevi d’accordo a voce. Se non ci riuscite, si tira a sorte.',
      );

/* azioni dei pulsanti */
Object.assign(ACT, {
  pariS: v => {
    const p = S.R.pari;
    if (S.R.s !== 'pari' || p.presi || !p.fra.includes(v)) return;
    toggle(p.sel, v);
    p.sel = p.sel.slice(-p.posti); // il nome in più prende il posto del primo toccato
  },
  pariOk: () => {
    const R = S.R,
      p = R.pari;
    if (R.s !== 'pari' || p.presi || p.sel.length !== p.posti) return;
    p.presi = p.sel;
    pariFine(R);
  },
  pariM: () => {
    const R = S.R,
      p = R.pari;
    if (R.s !== 'pari' || p.presi) return;
    p.presi = mix(p.fra).slice(0, p.posti);
    clock(SORTE);
  },
});
