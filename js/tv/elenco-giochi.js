// La pagina «Giochi»: poche schede per volta, divise per tipo. «Per voi» propone otto giochi adatti a quanti siete.
// Ogni gioco sta in un tipo solo; la frase dice che cosa si fa, senza bisogno di aprire le regole.
const TIPI = {
  ridere: ['Da ridere', ['meme', 'carte', 'disegna', 'mai', 'probabile', 'completa', 'lati']],
  quiz: ['Quiz', ['trivia', 'sapientoni', 'lingua', 'emoji', 'numero']],
  bluff: ['Bluff e segreti', ['impostore', 'lupus', 'vero', 'conosci', 'soldi']],
  squadre: ['A squadre', ['intesa', 'manche', 'canta', 'chi', 'navale']],
  sfide: ['Sfide veloci', ['bomba', 'cinque', 'stress', 'sfide', 'ridere']],
  natale: ['Natale e altro', ['santa', 'tombola', 'ruota', 'libero', 'premi']],
};
const FRASI_G = {
  meme: 'Scrivete la battuta su un meme famoso, poi votate la migliore',
  carte: 'Riempite la frase con la carta peggiore che avete in mano',
  disegna: 'Uno disegna sul telefono, gli altri indovinano dalla TV',
  mai: 'Ognuno risponde dal telefono, poi si vede chi l’ha fatto',
  probabile: 'Votate chi di voi lo farebbe davvero',
  completa: 'Finite la frase, poi indovinate chi ha scritto cosa',
  lati: 'Due scelte assurde: da che parte state?',
  trivia: 'Domande a raffica, ognuno risponde per sé',
  sapientoni: 'Quiz a squadre: scegliete la categoria e quanto rischiare',
  lingua: 'Che lingua è? Cinque risposte, poi la traduzione',
  emoji: 'Trovate il titolo dalle faccine, vince chi lo urla prima',
  numero: 'La risposta è un numero: vince chi ci va più vicino',
  impostore: 'Tutti sanno la parola tranne uno: scoprite chi è',
  lupus: 'Di notte i lupi sbranano, di giorno si vota chi eliminare',
  vero: 'Uno racconta un fatto suo: è vero o l’ha inventato?',
  conosci: 'Uno risponde in segreto, gli altri indovinano che cosa ha detto',
  soldi: 'Una proposta e una cifra: ci state? La minoranza perde',
  intesa: 'In due danno una parola a testa, il terzo indovina',
  manche: 'Le stesse parole tre volte: spieghi, ne dici una, mimi',
  canta: 'Canticchia a bocca chiusa, gli altri trovano la canzone',
  chi: 'Domande da sì o no per scoprire il personaggio degli altri',
  navale: 'Trovate e affondate le navi dell’altra squadra',
  bomba: 'Di’ una cosa giusta e passala prima che scoppi',
  cinque: 'Tre risposte in cinque secondi',
  stress: 'Cinque domande facili mentre uno ti disturba',
  sfide: 'Uno contro uno, un minuto, oggetti di casa',
  ridere: 'Uno ha l’acqua in bocca, l’altro lo deve far ridere',
  tombola: 'Cartelle sul telefono o di carta',
  santa: 'Chi scarta, in che ordine, e che voto prende il regalo',
  libero: 'Briscola, Uno, quello che volete: qui segnate chi vince',
  ruota: 'Estrae una persona, un sì o no, o quello che scrivete voi',
  premi: 'Quanti soldi ci sono e come si dividono',
};
// quelli che non sono giochi della TV: aprono la loro pagina
const TINFO = {
  libero: {
    n: 'Un gioco vostro',
    sub: 'Segnate chi vince',
    cerca: 'carte briscola scopa uno saltacavallo mercante in fiera altro punti',
    ic: 'spade',
    c: '#6b6b75',
  },
  santa: { n: 'Secret Santa', sub: 'Si scarta e si vota', cerca: 'regali natale pacchi voto', ic: 'gift', c: '#1f8a4c' },
  ruota: {
    n: 'La ruota',
    sub: 'Persone o scelte a caso',
    cerca: 'sorteggio estrazione caso gira probabilita decidere',
    ic: 'chart-pie',
    c: '#0f8f8c',
  },
  premi: { n: 'Premi in soldi', sub: 'Quanto a testa', cerca: 'montepremi euro quota vincita', ic: 'trophy', c: '#b8860b' },
};
const TILES = Object.values(TIPI)
  .flatMap(x => x[1])
  .filter(k => !(k in TESTI) || TESTI[k].length);
// dai più immediati: con questi si parte bene anche senza sapere le regole
const FAVORITI =
  'meme mai impostore disegna carte trivia probabile bomba vero cinque lingua soldi lupus intesa conosci emoji completa lati manche numero sapientoni canta chi stress sfide'.split(
    ' ',
  );
const semplice = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'");
const infoG = k => TINFO[k] || G[k];
// otto giochi per quanti siete: prima quelli non ancora fatti stasera
const perVoi = () => {
  const n = veri().filter(p => !p.off).length,
    L = FAVORITI.filter(k => TILES.includes(k) && (n < 2 || n >= minimo(k)));
  return [...L.filter(k => !S.fatti.includes(k)), ...L.filter(k => S.fatti.includes(k))].slice(0, 8);
};
const scheda = (k, piccola) => {
  const t = infoG(k),
    n = veri().filter(p => !p.off).length,
    note = [
      G[k] && n > 1 && n < minimo(k) && `Da ${minimo(k)} persone`,
      G[k] && !S.prova && !inGara(k) && 'Per svago',
      S.fatti.includes(k) && 'Già fatto',
    ].filter(Boolean);
  return `<button class="tile" style="--g:${t.c}" data-a="${G[k] ? 'play' : 'go'}" data-v="${k}"><span class="icona">${ico(t.ic)}</span><b>${t.n}</b><small>${(piccola && t.sub) || FRASI_G[k]}</small>${note.length && !piccola ? `<span class="note">${note.join(', ')}</span>` : ''}</button>`;
};
const elencoView = () => {
  const q = semplice(S.cerca).trim().split(/\s+/).filter(Boolean),
    grandi = L => `<div class="tiles grandi n${L.length}">${L.map(k => scheda(k)).join('')}</div>`;
  if (q.length) {
    const L = TILES.filter(k => {
      const t = infoG(k);
      return q.every(x => semplice(`${t.n} ${FRASI_G[k]} ${t.sub} ${t.cerca || ''} ${t.tv || ''}`).includes(x));
    });
    return L.length
      ? L.length > 8
        ? `<div class="tiles">${L.map(k => scheda(k, 1)).join('')}</div>`
        : grandi(L)
      : `<div class="stage"><p class="mid mu">Nessun gioco trovato</p>${btn('cat', 'Torna ai giochi')}</div>`;
  }
  if (S.cat === 'tutti') {
    const gara = TILES.filter(k => G[k] && inGara(k)),
      gruppo = (t, s, L) =>
        L.length
          ? `<section><h2>${t}<small>${s}</small></h2><div class="tiles">${L.map(k => scheda(k, 1)).join('')}</div></section>`
          : '';
    return (
      gruppo('In gara', 'Danno punti per la classifica della serata', gara) +
      gruppo(
        'Per svago',
        'Solo per divertirsi, senza classifica',
        TILES.filter(k => !gara.includes(k)),
      )
    );
  }
  return grandi((TIPI[S.cat]?.[1] || perVoi()).filter(k => TILES.includes(k)));
};
const giochiView = () =>
  `<div class="filtri"><div class="scorri">${seg('cat', [['', 'Per voi'], ...Object.entries(TIPI).map(([k, x]) => [k, x[0]]), ['tutti', 'Tutti']], TIPI[S.cat] || S.cat === 'tutti' ? S.cat : '')}</div><label class="cerca">${ico('search')}<input type="text" id="cerca" value="${esc(S.cerca)}" placeholder="Cerca" maxlength="30" autocomplete="off" aria-label="Cerca un gioco"></label></div><div id="elenco">${elencoView()}</div>`;

/* azioni dei pulsanti */
Object.assign(ACT, {
  cat: v => {
    S.cat = v;
    S.cerca = '';
  },
});
