// La pagina «Giochi»: poche schede per volta, divise per tipo. «Consigliati» propone sette giochi adatti a quanti siete, il primo in grande.
// Se si è fatta una scaletta (js/tv/scaletta.js) al posto dei consigliati ci sono i giochi scelti.
// «Tutti» è l’indice: tutti i nomi in una schermata, in colonne per tipo.
// Ogni gioco sta in un tipo solo; la frase dice che cosa si fa, senza bisogno di aprire le regole.
const TIPI = {
  ridere: ['Da ridere', ['oca', 'meme', 'carte', 'disegna', 'mai', 'probabile', 'completa', 'lati']],
  quiz: ['Quiz', ['nomi', 'raffica', 'lettere', 'trivia', 'fake', 'lingua', 'emoji', 'numero']],
  bluff: ['Bluff', ['impostore', 'lupus', 'bugia', 'bugiad', 'vero', 'conosci', 'bevi', 'fronte']],
  squadre: ['A squadre', ['ovvia', 'sapientoni', 'tabu', 'sintonia', 'mimi', 'intesa', 'chi', 'binari']],
  sfide: ['Sfide', ['bomba', 'cinque', 'stress', 'sfide', 'buzzer', 'frecce', 'russa', 'rovescio', 'soldi']],
  tavolo: ['Da tavolo', ['forza4', 'dama', 'scacchi', 'tris', 'navale']],
  scommesse: ['Scommesse', ['schedina', 'ruotone', 'slot', 'cavalli', 'roulette', 'sicbo']],
  carte: ['Carte', ['briscola', 'uno', 'blackjack', 'scopa', 'tressette', 'scopone', 'poker', 'burraco']],
  natale: ['Altro', ['santa', 'tombola', 'ruota', 'dadi', 'parole', 'libero', 'premi']],
};
const FRASI_G = {
  oca: 'Tirate i dadi, muovete la vostra oca e fate quello che dice la casella',
  meme: 'Scrivete la battuta su un meme famoso, poi votate la migliore',
  carte: 'Riempite la frase con la carta peggiore che avete in mano',
  disegna: 'Uno disegna sul telefono, gli altri indovinano dalla TV',
  mai: 'Ognuno risponde dal telefono, poi si vede chi l’ha fatto',
  probabile: 'Votate chi di voi lo farebbe davvero',
  completa: 'Finite la frase, poi indovinate chi ha scritto cosa',
  lati: 'Due scelte assurde: da che parte state?',
  nomi: 'Esce una lettera: una parola per categoria, prima degli altri',
  binari: 'Mettete i peggiori sul binario degli altri e convincete chi guida il treno',
  lettere: 'Una parola nascosta: i colori dicono quali lettere ci sono',
  trivia: 'Domande a raffica: quattro risposte, pochi secondi',
  raffica: 'Scegliete una categoria: otto domande in un minuto, uno legge',
  rovescio: 'Domande facili: vince chi le sbaglia tutte, di fila',
  sapientoni: 'Quiz a squadre: scegliete la categoria e quanto rischiare',
  fake: 'Un titolo di giornale: è successo davvero o no?',
  lingua: 'Che lingua è? Cinque risposte, poi la traduzione',
  emoji: 'Trovate il titolo dalle faccine, vince chi lo dice prima',
  numero: 'La risposta è un numero: vince chi ci va più vicino',
  impostore: 'Tutti sanno la parola tranne uno: scoprite chi è',
  lupus: 'Di notte i lupi sbranano, di giorno si vota chi eliminare',
  bugia: 'Carte coperte: di’ la verità o menti, e chi ha torto rischia',
  bugiad: 'Quanti dadi ci sono sotto tutti i bicchieri? Di’ di più, o non crederci',
  vero: 'Uno racconta un fatto suo: è vero o l’ha inventato?',
  conosci: 'Una domanda su uno di voi: chi lo conosce meglio?',
  bevi: 'Una domanda scomoda: dici la verità davanti a tutti o bevi',
  soldi: 'Una proposta e una cifra: ci state? La minoranza perde',
  ovvia: 'Trovate le risposte che darebbero tutti: uno presenta e decide',
  tabu: 'Falla indovinare senza dire le cinque parole vietate',
  sintonia: 'Un indizio solo: la squadra sposta la lancetta fino al bersaglio nascosto',
  mimi: 'Uno mima e la sua squadra indovina, con il timer o il cronometro',
  intesa: 'In due danno una parola a testa, il terzo indovina',
  chi: 'Domande da sì o no per scoprire il personaggio degli altri',
  frecce: 'Lanciate dal telefono, la freccetta si pianta sulla TV',
  fronte: 'Il telefono in fronte: tutti vedono chi sei tranne te. Fai domande e scoprilo',
  tris: 'Tre in fila, uno contro uno, al meglio di quante volete',
  forza4: 'Lasciate cadere i gettoni: vince chi ne mette quattro in fila',
  dama: 'La dama italiana: mangiare è obbligatorio, in fondo si diventa dama',
  scacchi: 'Con le regole vere. Se non sapete giocare, si vede dove va ogni pezzo',
  briscola: 'Le tue carte sul telefono, il tavolo sulla TV: in 2, 3, 4 o 6',
  uno: 'Stesso colore o stesso numero: resta senza carte prima degli altri',
  blackjack: 'Vicino a 21 senza sballare: tutti contro il banco, con le fiches',
  poker: 'Texas Hold’em con le fiches: due carte sul telefono, cinque sulla TV',
  burraco: 'Scale e gruppi da sette carte, matte e pozzetti: in 2, 3 o 4',
  scopa: 'Prendi dalla tavola con la carta giusta: in 2, 3, 4 o 6',
  scopone: 'La scopa a coppie con tutte le carte in mano dall’inizio',
  tressette: 'Si risponde al seme e si contano i terzi: a coppie, in 2, o a perdere',
  navale: 'Trovate e affondate le navi dell’altra squadra',
  cavalli: 'Puntate su un cavallo e fate il tifo: chi perde beve un sorso',
  schedina: 'Pronosticate le partite dal telefono, poi guardatele sulla TV',
  ruotone: 'Una ruota gigante: puntate su numeri e bonus',
  roulette: 'La roulette del casinò, con tutte le puntate. Oppure alcolica',
  sicbo: 'Tre dadi: puntate su somma, coppie, tris, o solo grande e piccolo',
  slot: 'Puntate su un simbolo e tirate la leva: a turno, o un giro per tutti',
  russa: 'Un tamburo e pochi proiettili: si preme a turno, vince chi resta',
  buzzer: 'Il pulsantone sul telefono: chi preme per primo risponde, e si vede l’ordine',
  bomba: 'Di’ una cosa giusta e passala prima che scoppi',
  cinque: 'Tre risposte in cinque secondi',
  stress: 'Cinque domande facili mentre uno ti disturba',
  sfide: 'Uno contro uno, un minuto, oggetti di casa',
  tombola: 'Cartelle sul telefono o di carta',
  santa: 'Chi scarta, in che ordine, e che voto prende il regalo',
  libero: 'Un gioco che non c’è qui: segnate voi chi vince',
  ruota: 'Estrae una persona, un sì o no, o quello che scrivete voi',
  dadi: 'Da uno a sei dadi, quando non li avete a portata di mano',
  parole: 'Una parola a caso per i vostri giochi, anche segreta sul telefono',
  premi: 'Quanti soldi ci sono e come si dividono',
};
// quanto dura circa, in minuti: una partita, oppure un giro per tutti
const DURATE = {
  oca: 25,
  meme: 15,
  carte: 20,
  disegna: 20,
  mai: 10,
  probabile: 10,
  completa: 15,
  lati: 10,
  nomi: 20,
  lettere: 5,
  trivia: 10,
  raffica: 15,
  rovescio: 15,
  sapientoni: 25,
  fake: 10,
  lingua: 10,
  emoji: 10,
  numero: 10,
  impostore: 10,
  lupus: 30,
  bugia: 10,
  bugiad: 10,
  vero: 15,
  conosci: 15,
  bevi: 10,
  soldi: 10,
  ovvia: 20,
  tabu: 15,
  sintonia: 25,
  mimi: 15,
  intesa: 15,
  chi: 15,
  frecce: 10,
  fronte: 15,
  tris: 5,
  forza4: 5,
  dama: 10,
  scacchi: 20,
  briscola: 10,
  uno: 10,
  blackjack: 10,
  scopa: 15,
  scopone: 20,
  tressette: 20,
  poker: 25,
  burraco: 20,
  navale: 20,
  cavalli: 5,
  schedina: 10,
  slot: 8,
  ruotone: 9,
  roulette: 9,
  russa: 8,
  sicbo: 6,
  buzzer: 10,
  binari: 30,
  bomba: 10,
  cinque: 10,
  stress: 10,
  sfide: 10,
  tombola: 30,
};
// quelli che non sono giochi della TV: aprono la loro pagina
const TINFO = {
  libero: {
    n: 'Un gioco vostro',
    sub: 'Segnate chi vince',
    cerca: 'carte scopa saltacavallo mercante in fiera altro punti',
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
  dadi: { n: 'I dadi', sub: 'Lanciali qui', cerca: 'dado lancio lanciare numero caso', ic: 'dice-5', c: '#0a7fd6' },
  parole: {
    n: 'Parole a caso',
    sub: 'Per i vostri giochi',
    cerca: 'generatore di parole parola casuale sorteggio mimi impiccato indovinare estrarre',
    ic: 'whole-word',
    c: '#7a55c7',
  },
  premi: { n: 'Premi in soldi', sub: 'Quanto a testa', cerca: 'montepremi euro quota vincita', ic: 'trophy', c: '#b8860b' },
};
const TILES = Object.values(TIPI)
  .flatMap(x => x[1])
  .filter(k => !(k in TESTI) || TESTI[k].length);
// dai più immediati: con questi si parte bene anche senza sapere le regole. I primi sette sono di tipi diversi
const FAVORITI =
  'oca meme binari frecce ovvia cavalli impostore ruotone schedina nomi mai slot lettere tabu roulette fronte sintonia russa bevi mimi sicbo disegna carte trivia buzzer fake probabile bomba raffica rovescio vero cinque lingua soldi lupus intesa conosci emoji completa lati numero sapientoni chi stress forza4 dama scacchi tris sfide'.split(
    ' ',
  );
const semplice = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'");
const infoG = k => TINFO[k] || G[k];
// la copertina di un gioco, disegnata da tests/disegni.js. Si scarica solo quando sta per vedersi
const figura = k =>
  `<img class="disegno" src="figure/${k}.svg" alt="" width="560" height="420" loading="lazy" decoding="async" draggable="false">`;
// sette giochi per quanti siete: prima quelli non ancora fatti stasera. L’oca sta sempre in primo piano
const perVoi = () => {
  const n = veri().filter(p => !p.off).length,
    L = FAVORITI.filter(k => TILES.includes(k) && (n < 2 || n >= minimo(k)));
  const [primo] = FAVORITI,
    altri = L.filter(k => k !== primo);
  return [primo, ...altri.filter(k => !S.fatti.includes(k)), ...altri.filter(k => S.fatti.includes(k))].slice(0, 7);
};
const scheda = (k, piccola, vetrina) => {
  const t = infoG(k),
    n = veri().filter(p => !p.off).length,
    note = [
      DURATE[k] && `${DURATE[k]} min`,
      G[k] && n > 1 && n < minimo(k) && `Da ${minimo(k)} persone`,
      G[k] && n >= minimo(k) && !S.prova && !inGara(k) && 'Per svago',
      S.fatti.includes(k) && 'Già fatto',
    ].filter(Boolean);
  return `<button class="tile ${vetrina ? 'vetrina' : ''}" style="--g:${t.c};--cop:${Tinte.copertina(t.c)};--cop1:${Tinte.raggio(t.c)}" data-a="${G[k] ? 'play' : 'go'}" data-v="${k}">${figura(k)}${note.length && !piccola ? `<span class="note">${note.join(' · ')}</span>` : ''}<span class="testo"><b ${t.n.length > (vetrina ? 22 : 15) ? 'class="lungo"' : ''}>${t.n}</b><small>${(piccola && t.sub) || FRASI_G[k]}</small></span></button>`;
};
// i giochi di un tipo che non sono già tra gli scelti
const altriDi = t => (TIPI[t]?.[1] || []).filter(k => TILES.includes(k) && !scelti().includes(k));
const elencoView = () => {
  const q = semplice(S.cerca).trim().split(/\s+/).filter(Boolean),
    grandi = (L, vetrina) =>
      `<div class="tiles grandi n${L.length} ${vetrina ? 'conv' : ''}">${L.map((k, i) => scheda(k, 0, vetrina && !i)).join('')}</div>`;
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
  if (S.cat === 'tutti')
    return `<div class="indice ${scelgo ? 'spunte' : ''}">${Object.values(TIPI)
      .map(
        ([t, L]) =>
          `<section><h2>${t}</h2>${L.filter(k => TILES.includes(k) && (!scelgo || siSceglie(k)))
            .map(
              k =>
                `<button style="--g:${infoG(k).c}" ${scelgo ? `data-a="spuntaG" aria-pressed="${scelti().includes(k)}"` : `data-a="${G[k] ? 'play' : 'go'}"`} data-v="${k}"><span class="icona">${ico(infoG(k).ic)}</span><b>${infoG(k).n.replace(/ che…$/, '…')}</b>${scelti().includes(k) || scelgo ? `<i class="segno">${scelti().includes(k) ? ico('check') : ''}</i>` : ''}</button>`,
            )
            .join('')}</section>`,
      )
      .join('')}</div>`;
  if (altriDi(S.cat).length) return grandi(altriDi(S.cat));
  return scelti().length
    ? sceltiView()
    : grandi(
        perVoi().filter(k => TILES.includes(k)),
        1,
      );
};
const giochiView = () =>
  scelgo
    ? `<div class="fascia"><span>Spuntate i giochi di stasera: li trovate tutti insieme, gli altri restano divisi per tipo.</span>${btn('sceltoG', 'Fatto', 'pri sm')}</div><div id="elenco">${elencoView()}</div>`
    : `<div class="filtri"><div class="scorri">${seg(
        'cat',
        [
          ['', scelti().length ? 'Scelti' : 'Consigliati'],
          ...Object.entries(TIPI)
            .filter(([k]) => altriDi(k).length)
            .map(([k, x]) => [k, x[0]]),
          ['tutti', 'Tutti'],
        ],
        altriDi(S.cat).length || S.cat === 'tutti' ? S.cat : '',
      )}</div><label class="cerca">${ico('search')}<input type="text" id="cerca" value="${esc(S.cerca)}" placeholder="Cerca" maxlength="30" autocomplete="off" aria-label="Cerca un gioco"></label></div><div id="elenco">${elencoView()}</div>`;

/* azioni dei pulsanti */
Object.assign(ACT, {
  cat: v => {
    scelgo = false;
    S.cat = v;
    S.cerca = '';
  },
});
