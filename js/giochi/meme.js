// Gioco: Che meme!. Una foto, ognuno scrive la battuta dal telefono, si vota. Le foto: js/tv/foto.js e js/testi/meme.js.
// R.foto la foto di adesso, R.scelte quelle tra cui sceglie R.chi, R.gio le battute { id: testo }, R.let quelle che si leggono,
// R.ct i voti di ognuna, R.pod i punti della foto { id: 3 | 2 | 1 }, R.storia tutto, per rivedere i meme alla fine,
// R.salta chi dal telefono ha chiesto un'altra foto { id: 1 }.
// quella dopo si scarica già adesso
const memPesca = R => {
  const k = R.prossima ?? fotoPesca(1)[0];
  R.prossima = fotoPesca(1)[0];
  fotoPrima([R.prossima]);
  return k;
};
const memAvanti = R => {
  R.q++;
  if (R.q >= S.mem.f) return premia(R);
  Object.assign(R, { gio: {}, ct: null, pod: {}, let: [], n: 0, cambiate: 0 });
  const v = conTel(here()).filter(p => !Tel.perso(p));
  // con il giudice (S.mem.g) a ogni foto uno non scrive: legge le battute e sceglie lui
  R.giu = S.mem.g && v.length && here().length > 2 ? fair('memeG', v) : null;
  if (S.mem.s === 'caso') return memScrivi(R, memPesca(R));
  R.chi = R.giu || fair('memeC', v.length ? v : here());
  memScelte(R);
  R.s = 'sceglie';
};
const memScelte = R => {
  R.scelte = fotoPesca(6);
  R.cambi = (R.cambi || 0) + 1;
};
const memScrivi = (R, k, nuova) => {
  R.foto = k;
  R.s = 'scrive';
  R.salta = {};
  apriVoto(R, { type: 'meme', t: nuova ? 'Foto nuova!' : 'Scrivi la battuta', who: here().filter(p => p.id !== R.giu), foto: 1 });
  clock(S.mem.t);
};
/* LA FOTO NON FA RIDERE. Si cambia in ogni momento mentre si scrive: dalla TV, che chiede conferma se si perdono battute già
   mandate, o dai telefoni quando lo chiede almeno metà di loro (minimo due), così nessuno cancella da solo il lavoro degli altri. */
const memChi = R => conTel(here()).filter(p => R.b.who.includes(p.id) && !Tel.perso(p)),
  memServono = R => {
    const n = memChi(R).length;
    return n < 2 ? 0 : Math.max(2, Math.ceil(n / 2));
  },
  memChiedono = R => memChi(R).filter(p => R.salta?.[p.id]).length,
  memScritte = R => Object.keys(R.b.v).filter(i => P(i) && !P(i).f).length,
  memSalta = R => {
    memScrivi(R, memPesca(R), 1);
    say('Foto cambiata: si ricomincia a scrivere');
  };
const memLeggi = R => {
  basta(R);
  const L = Object.keys(R.gio).filter(P);
  if (!L.length) return memFine(R);
  R.let = turnoLettura(R, L, S.mem.l || L.length);
  const v = conTel(here()).filter(p => !Tel.perso(p));
  R.voce = R.giu || (v.length ? fair('memeV', v) : null);
  R.n = 0;
  R.s = 'leggi';
};
const memTanti = R => R.let.length >= 6; // in tanti podio con 3, 2 e 1 punto; in pochi conta solo la prima
const memFine = R => {
  const c = R.ct || {},
    lv = [...new Set(Object.values(c))].sort((a, b) => b - a).slice(0, memTanti(R) && !R.giu ? 3 : 1);
  here().forEach(p => segnaP(R, p.id, 0));
  R.pod = {};
  for (const i in c) if (lv.includes(c[i])) R.pod[i] = 3 - lv.indexOf(c[i]);
  for (const i in R.pod) segnaP(R, i, R.pod[i]);
  R.fila = Object.keys(R.gio)
    .filter(P)
    .sort((a, b) => (c[b] || 0) - (c[a] || 0) || R.let.includes(b) - R.let.includes(a));
  R.storia.push({ foto: R.foto, L: R.fila.map(i => [i, R.gio[i], c[i] || 0]) });
  R.s = 'ris';
  if (lv.length) festa();
};
// la foto con la battuta sopra o con le scritte dentro, come un meme vero
const memVedi = (k, battuta = '', c = '') => {
  const { t, b } = typeof battuta === 'string' ? { t: battuta, b: [] } : battuta,
    x = fotoDi(k),
    r = x.w / x.h,
    // mentre uno scrive sulla TV si vede dove finiscono le sue scritte
    caselle = b === 'vuote' ? Scritte.vuote(x.b).map((q, i) => [...q.slice(0, 6), String(i + 1), 1]) : b;
  return `<figure class="meme ${c}">${t ? `<figcaption class="${t.length > 55 ? 'lunga' : ''}">${esc(t)}</figcaption>` : ''}<div class="istantanea" style="--r:${fotoR(x)}">${fotoHtml(k)}${caselle
    .map(q => {
      const { f, righe } = Scritte.adatta(q[6], q, r);
      return `<span class="scritta ${q[4]} ${q[7] ? 'vuota' : ''}" style="${Scritte.stile(q, f)}">${esc(righe.join('\n'))}</span>`;
    })
    .join('')}</div></figure>`;
};
const memVoti = n => `${n} ${n === 1 ? 'voto' : 'voti'}`;
const memLista = (L, nomi = 1) =>
  `<div class="dette ${L.length > 5 ? 'due2' : ''}">${L.map(([i, t, v, p], k) => `<div>${nomi ? av(i) : `<b>${k + 1}</b>`}<p><b>${esc(Scritte.riga(t))}</b>${nomi ? `<small>${N(i)}</small>` : ''}</p>${v ? `<span class="mu">${memVoti(v)}</span>` : ''}${p ? `<b class="piu">+${p}</b>` : ''}</div>`).join('')}</div>`;
G.meme = {
  n: 'Che meme!',
  sub: 'Una foto, la battuta la mettete voi',
  cerca: 'what do you meme foto didascalia battuta immagini',
  ic: 'image',
  c: '#0a84c9',
  tv: 'Scrivete la battuta per il meme sulla TV.',
  telefoni: 1,
  squadre: 3,
  how: [
    'Sulla TV appare un meme famoso senza scritte, o una foto vostra. Ognuno scrive la sua battuta dal telefono: sopra la foto, oppure dentro, anche in più punti.',
    'La TV le mostra una alla volta sotto forma di meme, senza dire di chi sono.',
    'Si vota la più divertente, mai la propria. Con almeno 6 battute: 3 punti alla prima, 2 alla seconda, 1 alla terza. In pochi conta solo la prima. Oppure decide un giudice, uno diverso ogni volta.',
    'La foto non fa ridere? Mentre si scrive si cambia dalla TV, oppure dai telefoni se lo chiede metà di voi.',
    'Poi si scopre chi le ha scritte. Alla fine si rivedono tutti i meme.',
    'In classifica: 3 punti al primo della partita, 2 al secondo, 1 al terzo.',
  ],
  crediti:
    'I meme famosi arrivano da <a href="https://imgflip.com" target="_blank" rel="noopener">Imgflip</a> e serve internet per vederli. Le foto vostre le conserva solo questo computer: mentre giocate, i telefoni ne ricevono una copia piccola.',
  opz: () => {
    const n = Object.keys(Foto.mie).length;
    return [
      [
        'Chi sceglie la foto',
        S.mem.s === 'caso' ? 'Esce a caso' : 'Ogni volta una persona diversa, tra 6',
        seg(
          'memS',
          [
            ['caso', 'A caso'],
            ['uno', 'Uno di voi'],
          ],
          S.mem.s,
        ),
      ],
      [
        'Chi sceglie la più divertente',
        S.mem.g ? 'Un giudice, uno diverso a ogni foto: quella volta non scrive' : 'Votate tutti, mai la vostra',
        seg(
          'memGi',
          [
            [0, 'Votano tutti'],
            [1, 'Un giudice'],
          ],
          S.mem.g,
        ),
      ],
      [
        'Quante foto',
        'Una a giro, giocano tutti',
        seg(
          'memF',
          [3, 5, 8, 12].map(x => [x, x]),
          S.mem.f,
        ),
      ],
      [
        'Quante battute si leggono',
        'In tanti, chi resta fuori ha la precedenza dopo',
        seg(
          'memL',
          [
            [6, 6],
            [8, 8],
            [12, 12],
            [0, 'Tutte'],
          ],
          S.mem.l,
        ),
      ],
      [
        'Tempo per scrivere',
        '',
        seg(
          'memT',
          [45, 60, 90].map(x => [x, x + ' s']),
          S.mem.t,
        ),
      ],
      [
        'Foto vostre',
        n
          ? `${n === 1 ? 'Una foto' : `${n} foto`}, escono più spesso`
          : `Se ne avete di buone, si mischiano ai ${TESTI.meme.length} meme`,
        `<div class="row l">${n ? btn('fotoX', sure === 'foto' ? 'Tocca ancora' : 'Togli', 'sm') : ''}${btn('fotoA', ico('plus') + 'Aggiungi', 'sm')}</div>`,
        n >= 6
          ? seg(
              'memO',
              [
                ['', 'Meme e foto vostre'],
                [1, 'Solo le vostre'],
              ],
              S.mem.solo ? 1 : '',
            )
          : '',
      ],
    ];
  },
  init: R => {
    Object.assign(R, { q: -1, pt: {}, dette: {}, storia: [] });
    if (anyTel()) memAvanti(R);
    else {
      R.foto = fotoPesca(1)[0];
      R.s = 'voce';
    }
  },
  view: R => {
    if (R.s === 'fine')
      return garaFine(R, 'Altra partita', R.storia.length ? btn('memR', ico('image') + 'Rivedi tutti i meme', 'sm', 0) : '');
    if (R.s === 'riep') {
      const x = R.storia[R.pag],
        [w, ...altri] = x.L;
      return `${mid(`Meme ${R.pag + 1} di ${R.storia.length}`, 'mu')}<div class="memedue">${memVedi(x.foto, w?.[1])}${w ? `<div>${memLista([w, ...altri].slice(0, 6))}</div>` : ''}</div>${row(R.pag ? btn('memR', 'Indietro', '', R.pag - 1) : '', R.pag < R.storia.length - 1 ? btn('memR', 'Avanti', 'pri', R.pag + 1) : btn('memZ', 'Torna alla classifica', 'pri'))}`;
    }
    if (R.s === 'voce')
      return `${memVedi(R.foto, '', 'sola conchi')}${mid('Senza telefoni: a turno ognuno dice la sua battuta. Chi vince?')}${pick(here(), 'uno', [])}${btn('memN', ico('shuffle') + 'Un’altra foto', 'sm')}`;
    if (R.s === 3) return `${memVedi(R.foto, '', 'sola')}${again()}`;
    const testa = mid(`Meme ${R.q + 1} di ${S.mem.f}${R.giu ? `. Giudica <b>${N(R.giu)}</b>` : ''}`, 'mu');
    if (R.s === 'sceglie')
      return `${testa}${mid(`<b>${N(R.chi)}</b> sceglie la foto${tel(R.chi) ? ' dal telefono' : ''}`)}<div class="provini">${R.scelte.map(k => `<button data-a="memK" data-v="${k}" aria-label="${esc(fotoDi(k).t)}">${fotoHtml(k)}</button>`).join('')}</div>${row(R.cambiate ? '' : btn('memG', 'Altre sei', 'sm'), btn('memK', 'Una a caso', 'sm', R.scelte[0]))}`;
    if (R.s === 'scrive') {
      const perse = memScritte(R),
        chiedono = memChiedono(R);
      return `${testa}<div class="memedue">${memVedi(R.foto, R.man ? { b: 'vuote' } : '')}<div>${time('breve')}${votoView(R)}${row(btn('memN', sure === R.b.k ? `Tocca ancora: si ${perse === 1 ? 'perde una battuta' : `perdono ${perse} battute`}` : ico('shuffle') + 'Un’altra foto', 'sm'))}${chiedono ? mid(`Un’altra foto: la ${chiedono === 1 ? 'chiede uno' : `chiedono in ${chiedono}`}, ne servono ${memServono(R)}`, 'mu') : ''}</div></div>`;
    }
    if (R.s === 'leggi')
      return `${mid(`${R.n + 1} di ${R.let.length}${R.voce ? `, legge <b>${N(R.voce)}</b>` : ''}`, 'mu')}${memVedi(R.foto, R.gio[R.let[R.n]], 'sola cade')}${btn('memP', R.n < R.let.length - 1 ? 'La prossima' : R.let.length > 1 ? (R.giu ? 'Decide il giudice' : 'Si vota') : 'Avanti', 'pri')}`;
    const lista =
      R.s === 'voto' &&
      memLista(
        R.let.map(i => [i, R.gio[i]]),
        0,
      );
    if (R.s === 'voto')
      return `${mid(R.giu ? `Qual è la più divertente? Decide <b>${N(R.giu)}</b>` : 'Qual è la più divertente? Votate, mai la vostra', 'mu')}${
        R.man
          ? votoView(R)
          : R.let.length > 8
            ? lista + votoView(R)
            : `<div class="memedue mentre"><div>${memVedi(R.foto)}${votoView(R)}</div><div>${lista}</div></div>`
      }`;
    const w = R.fila[0];
    return `<div class="memedue">${memVedi(R.foto, R.ct && w ? R.gio[w] : '')}<div>${
      R.fila.length ? memLista(R.fila.slice(0, 6).map(i => [i, R.gio[i], R.ct?.[i] || 0, R.pod[i]])) : mid('Nessuna battuta')
    }${R.fila.length > 6 ? mid(R.fila.length === 7 ? 'E un’altra' : `E altre ${R.fila.length - 6}`, 'mu') : ''}</div></div>${btn('memA', R.q + 1 < S.mem.f ? 'Avanti' : 'Chi ha vinto?', 'pri')}`;
  },
  svela: R => suspense(R.giu ? 'Il giudice ha scelto quello di' : 'Il meme più votato è di'),
  fa: R => R.s === 'sceglie' && 'sceglie la foto',
  // senza TV: la foto con la battuta di cui si parla
  tavola: (R, id) => {
    const detta = L =>
      L.map(([i, t, v, p]) => [
        Tavola.faccia(i),
        Scritte.riga(t),
        0,
        [v ? memVoti(v) : '', p ? `+${p}` : ''].filter(Boolean).join(', '),
      ]);
    if (R.s === 'riep') {
      const x = R.storia[R.pag];
      return [
        ['su', `Meme ${R.pag + 1} di ${R.storia.length}`],
        ['meme', fotoDi(x.foto, 1), x.L[0]?.[1] || ''],
        ...(x.L.length ? [['righe', detta(x.L)]] : []),
      ];
    }
    if (R.s === 'scrive') return id === R.giu ? [['meme', fotoDi(R.foto, 1), '']] : [];
    if (R.s === 'leggi')
      return [
        ['su', `${R.n + 1} di ${R.let.length}`],
        ['meme', fotoDi(R.foto, 1), R.gio[R.let[R.n]]],
        ...(R.voce ? [['m', `Legge \u0002${name(R.voce)}\u0003`]] : []),
      ];
    if (R.s === 'voto')
      return [
        ...(R.giu && id !== R.giu ? [['m', `Decide \u0002${name(R.giu)}\u0003`]] : []),
        ['meme', fotoDi(R.foto, 1), ''],
        ...(R.giu && id !== R.giu ? [['voci', R.let.map(i => Scritte.riga(R.gio[i]))]] : []),
      ];
    if (R.s !== 'ris') return null;
    const w = R.fila[0];
    return [
      ['meme', fotoDi(R.foto, 1), R.ct && w ? R.gio[w] : ''],
      R.fila.length ? ['righe', detta(R.fila.map(i => [i, R.gio[i], R.ct?.[i] || 0, R.pod[i]]))] : ['p', 'Nessuna battuta'],
    ];
  },
  suo: R => (R.s === 'sceglie' ? [[R.chi, 'memK memG']] : []),
  tel: (R, id) => {
    if (R.s === 'fine' || R.s === 'riep' || R.s === 'ris')
      return {
        v: 'attesa',
        t: miaPosizione(R, id),
        s: R.s === 'ris' ? (R.pod[id] ? `Hai preso ${punti(R.pod[id])}!` : 'Guarda la TV.') : 'Partita finita.',
      };
    if (R.s === 'sceglie')
      return R.chi === id
        ? { v: 'provini', k: `mf${R.id}.${R.q}.${R.cambi}`, o: R.scelte.map(k => [k, fotoDi(k, 1)]), altre: !R.cambiate }
        : { v: 'attesa', t: 'Prepara la battuta', s: `${name(R.chi)} sceglie la foto.` };
    if (R.s === 'scrive' && id === R.giu)
      return {
        v: 'attesa',
        t: 'Stavolta giudichi tu',
        s: 'Gli altri scrivono la battuta. Poi le leggi e scegli la più divertente.',
      };
    if (R.s === 'leggi' && R.voce === id)
      return {
        v: 'parola',
        k: `ml${R.id}.${R.q}.${R.n}`,
        t: 'Leggi ad alta voce, senza ridere',
        w: Scritte.riga(R.gio[R.let[R.n]]),
        b: [['memP', '', R.n < R.let.length - 1 ? 'La prossima' : 'Fatto', 'pri']],
        my: 1,
      };
    return null;
  },
  salta: (R, id) => (R.s === 'scrive' && memServono(R) ? !!R.salta?.[id] : undefined),
  voto: (R, id, k, v) => {
    if (R.s === 'scrive' && k === 'salta' + R.b.k && R.b.who.includes(id)) {
      R.salta ||= {};
      if (v) R.salta[id] = 1;
      else delete R.salta[id];
      if (memServono(R) && memChiedono(R) >= memServono(R)) memSalta(R);
      return;
    }
    if (R.s !== 'sceglie' || R.chi !== id || k !== `mf${R.id}.${R.q}.${R.cambi}`) return;
    if (v === 'altre') ACT.memG();
    else if (R.scelte.includes(v)) memScrivi(R, v);
  },
  chiuso: (R, b) => {
    if (R.s === 'scrive') {
      R.gio = b.v;
      return memLeggi(R);
    }
    R.ct = {};
    Object.values(b.v).forEach(k => (R.ct[R.let[k]] = (R.ct[R.let[k]] || 0) + 1));
    svela(R, 'memV');
  },
  uscito: (R, via) => {
    if (via(R.voce)) R.voce = null;
    if (R.giu && via(R.giu)) {
      R.giu = null;
      if (R.s === 'voto' && R.b) R.b.who = here().map(p => p.id);
    }
    if (via(R.chi) && R.s === 'sceglie') memScrivi(R, R.scelte[0]);
  },
  end: R => {
    if (R.s === 'scrive') {
      buzz();
      chiudiVoto();
    }
  },
  pulisci: R => {
    const ok = k => typeof k === 'string' || adatta(TESTI.meme[k]);
    if (!ok(R.prossima ?? '')) R.prossima = null;
    if (R.s === 'sceglie' && !R.scelte.every(ok)) memScelte(R);
  },
  // una foto che non si carica si cambia da sola, finché nessuno ha scritto
  rotta: (R, k) => {
    if (!R) return;
    if (R.s === 'sceglie' && R.scelte.includes(k)) {
      const altra = fotoPesca(1)[0];
      R.scelte = R.scelte.filter(x => x !== k);
      if (!R.scelte.includes(altra)) R.scelte.push(altra);
      R.cambi++;
    } else if (R.s === 'voce' && R.foto === k) R.foto = fotoPesca(1)[0];
    else if (R.s === 'scrive' && R.foto === k && !Object.keys(R.b.v).length) memScrivi(R, fotoPesca(1)[0]);
    else return;
    aggiorna();
  },
};

/* azioni dei pulsanti */
const memImposta = k => v => {
  S.mem[k] = k === 's' ? v : +v;
};
Object.assign(ACT, {
  memS: memImposta('s'),
  memF: memImposta('f'),
  memL: memImposta('l'),
  memT: memImposta('t'),
  memGi: memImposta('g'),
  memO: memImposta('solo'),
  memK: v => {
    const R = S.R,
      k = v in Foto.mie ? v : +v;
    if (R.s === 'sceglie' && R.scelte.includes(k)) memScrivi(R, k);
  },
  memG: () => {
    const R = S.R;
    if (R.cambiate) return;
    memScelte(R);
    R.cambiate = 1; // una volta a foto
  },
  memN: () => {
    const R = S.R;
    if (R.s === 'voce') R.foto = fotoPesca(1)[0];
    if (R.s !== 'scrive') return;
    if (memScritte(R) && sure !== R.b.k) {
      sure = R.b.k;
      return 1;
    }
    memSalta(R);
  },
  memP: () => {
    const R = S.R;
    if (R.n < R.let.length - 1) {
      R.n++;
      return;
    }
    if (R.let.length < 2) return memFine(R);
    R.s = 'voto';
    apriVoto(R, {
      t: 'Qual è la più divertente?',
      li: 1,
      barre: 3,
      who: R.giu ? [R.giu] : here(),
      o: R.let.map((i, k) => [k, Scritte.riga(R.gio[i])]),
      mio: Object.fromEntries(R.let.map((i, k) => [i, k])),
    });
  },
  memV: () => memFine(S.R),
  memA: () => memAvanti(S.R),
  memR: v => {
    S.R.s = 'riep';
    S.R.pag = +v;
  },
  memZ: () => (S.R.s = 'fine'),
});
