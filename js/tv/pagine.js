// Schermate fuori dai giochi: ingresso, elenco dei giochi, gioco vostro, fine serata, testata e pannello Persone.
const TILES = [
  'trivia',
  'disegna',
  'carte',
  'meme',
  'lingua',
  'vero',
  'mai',
  'probabile',
  'conosci',
  'completa',
  'lati',
  'soldi',
  'cinque',
  'impostore',
  'lupus',
  'intesa',
  'manche',
  'canta',
  'ridere',
  'stress',
  'sfide',
  'bomba',
  'emoji',
  'numero',
  'sapientoni',
  'chi',
  'navale',
  'tombola',
  'santa',
  'libero',
].filter(k => !(k in TESTI) || TESTI[k].length);
const TINFO = {
  libero: {
    n: 'Un gioco vostro',
    sub: 'Segnate chi vince',
    cerca: 'carte briscola scopa uno saltacavallo mercante in fiera altro punti',
    ic: 'spade',
    c: '#6b6b75',
  },
  santa: {
    n: 'Secret Santa',
    sub: 'Si scarta e si vota',
    cerca: 'regali natale pacchi voto',
    ic: 'gift',
    c: '#1f8a4c',
  },
};
/* elenco dei giochi: categorie, ricerca, in gara e per svago */
const CATEGORIE_G = {
  '': 'Tutti',
  insieme: 'Tutti insieme',
  squadre: 'A squadre',
  sfide: 'Sfide veloci',
  natale: 'Classici',
};
const GRUPPI = {
  insieme: [
    'trivia',
    'disegna',
    'carte',
    'meme',
    'lingua',
    'vero',
    'mai',
    'probabile',
    'conosci',
    'completa',
    'lati',
    'soldi',
    'impostore',
    'lupus',
    'numero',
  ],
  squadre: ['sapientoni', 'chi', 'navale', 'manche', 'intesa', 'canta'],
  sfide: ['trivia', 'lingua', 'cinque', 'stress', 'sfide', 'ridere', 'bomba', 'emoji', 'numero'],
  natale: ['tombola', 'santa', 'libero'],
};
const semplice = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'");
const elencoView = () => {
  const q = semplice(S.cerca).trim().split(/\s+/).filter(Boolean),
    L = TILES.filter(k => {
      const t = TINFO[k] || G[k];
      return q.length
        ? q.every(x => semplice(`${t.n} ${t.sub} ${t.cerca || ''} ${t.tv || ''}`).includes(x))
        : !S.cat || GRUPPI[S.cat].includes(k);
    }),
    tile = k => {
      const t = TINFO[k] || G[k];
      return `<button class="tile" style="--g:${t.c}" data-a="${TINFO[k] ? 'go' : 'play'}" data-v="${k}"><span class="icona">${ico(t.ic)}</span><b>${t.n}</b><small>${t.sub}</small></button>`;
    },
    svago = k => (k === 'santa' ? true : k === 'libero' ? false : !inGara(k)),
    gruppo = (t, s, L) =>
      L.length
        ? `<section style="--r:${Math.ceil(L.length / 6)}"><h2>${t}<small>${s}</small></h2><div class="tiles">${L.map(tile).join('')}</div></section>`
        : '';
  return (
    gruppo(
      'In gara',
      'Danno punti per la classifica della serata',
      L.filter(k => !svago(k)),
    ) + gruppo('Per svago', 'Solo per divertirsi, senza classifica', L.filter(svago)) ||
    `<div class="stage"><p class="mid mu">Nessun gioco trovato</p>${btn('cat', 'Mostra tutti i giochi')}</div>`
  );
};
// barra in fondo: a partita avviata resta vuota, le scelte si fanno prima
const sottoView = () => {
  const R = S.R,
    prima = R.s === 'prima';
  if (R.g === 'lupus' && !prima && !['chi', 'set', 'fine'].includes(R.s)) return '';
  return `${S.prova ? provaView(R.g) : ''}${prima || app.querySelector('[data-a=next]') ? (app.querySelector('[data-a=caso]') ? '' : btn('caso', ico('dices') + 'Altro gioco a caso')) : ''}`;
};
let nuovoN = { t: '', b: false }; // nome che si sta scrivendo
const addForm = () =>
  `<form class="add" id="add"><input type="text" id="nome" placeholder="Aggiungi un nome" maxlength="16" autocomplete="off" value="${esc(nuovoN.t)}" aria-label="Nome della persona"><label class="spunta"><input type="checkbox" id="beveN" ${nuovoN.b ? 'checked' : ''}>Mini sorpresa alcolica</label><button class="btn pri" aria-label="Aggiungi">${ico('plus')}</button></form>`;
const edView = p =>
  `<div class="head"><h2>${esc(p.name)}</h2><button class="tondo" data-a="avE" data-v="${p.id}" aria-label="Torna alle persone">${ico('x')}</button></div><div class="edav" style="margin-top:1rem"><span class="av foto max">${Avatar.svg(p.av)}</span>${row(btn('avR', ico('shuffle') + 'A caso'), btn('avN', 'Solo l’iniziale'), btn('avE', 'Fatto', 'pri', p.id))}<div class="voci">${Avatar.PARTI.map((x, i) => `<button data-a="avT" data-v="${i}" aria-pressed="${avTab === i}">${x[0]}</button>`).join('')}</div><div class="pezzi">${Array.from({ length: Avatar.PARTI[avTab][1] }, (_, i) => `<button data-a="avS" data-v="${i}" aria-pressed="${p.av[avTab] === i}" aria-label="${Avatar.PARTI[avTab][0]} ${i + 1}">${Avatar.svg(p.av.map((x, j) => (j === avTab ? i : x)))}</button>`).join('')}</div></div>`;
const TIT = {
  entra: 'Giochi di Natale',
  home: 'Giochi di Natale',
  teams: 'Squadre',
  score: 'Classifica',
  santa: 'Secret Santa',
  libero: 'Un gioco vostro',
  premi: 'Premi',
  fine: 'Fine della serata',
};
const topView = () => {
  const g = S.view === 'game' && G[S.R.g],
    n = here().length,
    t = conTel(here()).length;
  return `${g ? `<span class="icona">${ico(g.ic)}</span>` : ''}<h1>${g ? g.n : TIT[S.view]}${g ? `<small>${g.tv}</small>` : S.view === 'home' ? `<small>${n ? `${n} ${n === 1 ? 'persona' : 'persone'}` : 'Solo per guardare e provare, senza punti'}${t ? `, ${t} con il telefono` : ''}${S.sera === 's' ? ', serata soft' : ''}</small>` : ''}</h1>${g ? (S.R.s === 'prima' ? '' : btn('regole', ico('book-open') + 'Regole')) : S.view === 'home' ? btn('go', ico('trophy') + 'Premi', '', 'premi') + btn('caso', ico('dices') + 'Gioco a caso') : ''}${S.view === 'entra' ? '' : btn('side', ico(g ? 'users' : 'user-plus') + (g ? 'Persone' : 'Aggiungi persone'), !g && n < 2 ? 'pri' : '')}${g ? btn('go', ico('x') + 'Esci', '', 'home') : ''}<button class="tondo" data-a="impo" data-v="" aria-label="Impostazioni">${ico('settings')}</button><button class="tondo" data-a="volume" data-v="" aria-label="Volume dei suoni">${ico(S.sound ? 'volume-2' : 'volume-x')}</button><button class="tondo" data-a="full" data-v="" aria-label="Schermo intero">${ico('maximize')}</button>`;
};
const sideView = () =>
  P(avEd)?.av
    ? edView(P(avEd))
    : side === 'impo'
      ? impoView()
      : `<div class="head"><h2>Persone</h2><button class="tondo" data-a="side" data-v="" aria-label="${S.view === 'game' ? 'Torna al gioco' : 'Chiudi'}">${ico('x')}</button></div>
  ${S.net ? `<div class="entra" style="gap:1.1rem;margin-top:1rem;grid-template-columns:9.5rem minmax(0,1fr)"><div>${qr()}</div><div><b>Entra con il telefono</b><p class="mu">Inquadra il codice e scrivi il nome, anche a metà gioco. Chi si è scollegato tocca il suo nome e ritrova tutto.</p><p>${codice()}</p></div></div>` : ''}<p class="mu">${telStato()}</p>${addForm()}
  ${
    veri().length
      ? `<div class="lista">${veri()
          .map(
            p =>
              `<div class="pers ${p.off ? 'off' : ''}"><button class="avb" data-a="avE" data-v="${p.id}" aria-label="Cambia l’avatar di ${esc(p.name)}">${av(p.id)}</button><input type="text" id="nm${p.id}" data-nome="${p.id}" value="${esc(p.name)}" maxlength="16" aria-label="Cambia il nome di ${esc(p.name)}">${p.tel ? `<button class="btn sm" data-a="stacca" data-v="${p.id}" aria-label="Scollega il telefono di ${esc(p.name)}">${ico('smartphone')}${sure === 's' + p.id ? 'Scollego?' : Tel.perso(p) ? 'Scollegato' : ''}</button>` : ''}${btn('beve', p.beve ? 'Beve' : 'Non beve', (p.beve ? 'ok' : '') + ' sm', p.id)}${btn('off', p.off ? 'Rientra' : 'Pausa', 'sm', p.id)}<button class="btn sm" data-a="del" data-v="${p.id}" aria-label="Elimina ${esc(p.name)}">${sure === p.id ? 'Elimino?' : ico('x')}</button></div>`,
          )
          .join(
            '',
          )}</div><p class="mu" style="margin-top:.6rem">Chi va via mettilo in pausa: non viene più estratto e i suoi punti restano.</p>`
      : ''
  }`;

// su un telefono o un tablet usato come schermo principale: si vede solo lì (css/15-schermi.css), finché non lo si chiude
const consiglio = () =>
  S.consiglio
    ? ''
    : `<div class="fascia consiglio"><span><span class="dritto">Giratelo di lato: si vede tutto più grande e si scorre meno.</span><span class="girato">Va bene anche così. Se avete un computer o un tablet, da lì si vede meglio, soprattutto con la TV.</span></span>${btn('consiglio', 'Va bene', 'sm')}</div>`;
let nuovaV = false; // c'è una versione nuova del sito: js/tv/avvio.js
Object.assign(VIEW, {
  // la prima volta si sceglie: giocare davvero, da due persone in su, oppure solo guardare e provare
  entra: () => {
    const n = here().length;
    if (!S.people.length && !S.aggiungi)
      return `${consiglio()}<div class="stage">${big('Giochi di Natale')}<div class="opts scelte"><button class="opt" data-a="aggiungi" data-v=""><span class="icona" style="--g:#e3262e">${ico('users')}</span><b>Aggiungi giocatori</b>Per giocare davvero, con punti e classifica. Bastano due persone.</button><button class="opt" data-a="go" data-v="home"><span class="icona" style="--g:#5e5ce6">${ico('eye')}</span><b>Dai un’occhiata</b>Apri e prova tutti i giochi, senza punti. I giocatori si aggiungono quando vuoi.</button></div></div>`;
    return `<div class="stage"><div class="entra">${S.net ? qr() : ''}<div>${big('Chi gioca stasera?')}${S.net ? `<p class="mid mu" style="margin:.8rem 0 0">Inquadrate il codice con il telefono e scrivete il nome. Non serve installare niente.</p><p class="mu" style="margin-top:.5rem">Codice ${codice()}</p>` : ''}<p class="mu" style="margin-top:.4rem">${telStato()}</p>${addForm()}${audioView()}</div></div>
    <div class="row many" style="max-width:80rem">${here()
      .map(p => tag(p.id, p.tel ? ico('smartphone') : ''))
      .join(
        '',
      )}</div><div class="lista serata">${seraRiga()}${n > 1 ? `<div><span class="g">Missione segreta<small>${MIS_INFO}</small></span>${sw('misO', S.mis.on, 'Missione segreta')}</div>` : ''}</div>${
      n > 1
        ? btn('go', `Siamo in ${n}, andiamo ai giochi`, 'pri', 'home')
        : `${mid(n ? 'Ne manca almeno uno: si gioca da due in su' : 'Si gioca da due persone in su', 'mu')}${btn('go', 'Dai solo un’occhiata ai giochi', 'sm', 'home')}`
    }</div>`;
  },
  home: () =>
    `${consiglio()}${nuovaV ? `<div class="fascia"><span>C’è una versione nuova dei giochi. Punti e persone restano.</span>${btn('ricarica', ico('rotate-cw') + 'Aggiorna', 'pri sm')}</div>` : ''}<div class="filtri">${seg('cat', Object.entries(CATEGORIE_G), S.cat)}<label class="cerca">${ico('search')}<input type="text" id="cerca" value="${esc(S.cerca)}" placeholder="Cerca un gioco" maxlength="30" autocomplete="off" aria-label="Cerca un gioco"></label></div><div id="elenco">${elencoView()}</div>`,
  libero: () => {
    const L = S.libero;
    return !here().length
      ? vuoto('Prima servono le persone')
      : `<div class="stage"><h2>A cosa avete giocato?</h2><input type="text" id="lib" style="max-width:26rem;text-align:center" maxlength="30" value="${esc(L.t)}" placeholder="Nome del gioco" autocomplete="off" aria-label="Nome del gioco">${row(
          ...[
            ...new Set([
              ...S.log
                .filter(l => l.lib)
                .map(l => l.t)
                .reverse(),
              'Briscola',
              'Scopa',
              'Uno',
              'Saltacavallo',
              'Mercante in fiera',
            ]),
          ]
            .slice(0, 7)
            .map(x => btn('libN', esc(x), 'sm', x)),
        )}${mid('Chi ha vinto?')}${pick(here(), 'libS', L.sel)}${row('<span class="mu">Vale</span>', `<button class="tondo" data-a="libP" data-v="-1" aria-label="Un punto in meno">${ico('minus')}</button>`, `<b class="mid">${L.n ? punti(L.n) : 'Niente, è per svago'}</b>`, `<button class="tondo" data-a="libP" data-v="1" aria-label="Un punto in più">${ico('plus')}</button>`)}${L.sel.length ? btn('libera', 'Segna la vittoria', 'pri') : ''}${btn('go', ico('trophy') + 'Ci sono premi in soldi? Dividili qui', 'sm', 'premi')}</div>`;
  },
  fine: () => {
    const F = S.fin,
      L = [...S.people].sort((a, b) => b.pts - a.pts),
      lv = [...new Set(L.map(p => p.pts))].slice(0, 3),
      v = Object.values(S.santa?.v || {}).filter(x => x.g),
      mx = Math.max(...v.map(x => x.v)),
      c = i => {
        const g = L.filter(p => p.pts === lv[i]);
        return lv.length > i
          ? `<div class="p${i + 1}"><b>${g.length > 4 ? g.length + ' persone' : NN(g.map(p => p.id))}</b>${punti(lv[i])}</div>`
          : '';
      };
    return `<div class="stage"><h2>${lv.length < 2 ? 'Pareggio generale!' : `Vince ${NN(L.filter(p => p.pts === lv[0]).map(p => p.id))}`}</h2><div class="podio">${c(1)}${c(0)}${c(2)}</div>${v.length ? mid(`Miglior regalo: <b>${NN([...new Set(v.filter(x => x.v === mx).map(x => x.g))])}</b>, ${mx} su 100`) : ''}
    ${S.teams.length ? `<div class="podioS">${barsS()}</div>` : ''}
    ${F ? `${mid(F.tie ? 'Parità in fondo: ha deciso la sorte. Penitenza per' : 'In fondo alla classifica, penitenza per', 'mu')}<p class="big draw">${N(F.id)}</p>${F.ch != null ? card(TESTI.finale[F.ch].t, '', 'l') + btn('rifiuta', 'Non mi va, cambia') : `<div class="opts">${F.p.map(i => `<button class="opt" data-a="pena" data-v="${i}">${TESTI.finale[i].t}</button>`).join('')}</div>${row('<span class="mid mu">Scegline una, oppure</span>', btn('altre', 'Pescane altre tre'))}`}` : ''}${btn('go', 'Torna alla classifica', 'sm', 'score')}</div>`;
  },
  santa: () => santaView(),
  game: () =>
    `<div class="stage">${S.R.s === 'prima' ? primaView(S.R) : G[S.R.g][S.R.s === 'svela' ? 'svela' : 'view'](S.R)}</div>`,
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  consiglio: () => {
    S.consiglio = 1;
  },
  ricarica: () => {
    location.reload();
    return 2;
  },
  aggiungi: () => (S.aggiungi = true),
  cat: v => {
    S.cat = v;
    S.cerca = '';
  },
  go: v => {
    S.view = v;
    S.R = null;
    S.visto = true;
  },
  side: v => {
    side = side ? false : v || true;
    avEd = '';
    if (side) stop();
    else {
      if (S.R && !S.R.man2) play();
      fixup();
      finito();
    }
  },
  rifiuta: () => {
    S.fin.ch = null;
    ACT.altre();
  },
  /* fuori dai giochi */
  libN: v => (S.libero.t = v),
  libS: v => toggle(S.libero.sel, v),
  libP: v => (S.libero.n = Math.min(10, Math.max(0, S.libero.n + +v))),
  libera: () => {
    const L = S.libero,
      w = L.sel.filter(i => P(i));
    if (L.n)
      award(
        w.map(i => [i, L.n]),
        L.t.trim() || 'Gioco vostro',
      );
    else if (w.length) {
      say(`Vince ${names(w)}`);
      jingle();
    }
    if (L.n && w.length) Object.assign(S.log.at(-1), { lib: 1, t: L.t.trim() || 'Gioco vostro' });
    L.sel = [];
  },
  avE: v => {
    avEd = avEd === v ? '' : v;
    const p = P(v);
    if (avEd && !p.av) p.av = Avatar.caso();
  },
  avT: v => (avTab = +v),
  avS: v => {
    const p = P(avEd);
    if (p) p.av = p.av.map((x, i) => (i === avTab ? +v : x));
  },
  avR: () => {
    const p = P(avEd);
    if (p) p.av = Avatar.caso();
  },
  avN: () => {
    const p = P(avEd);
    if (p) p.av = null;
    avEd = '';
  },
  fine: () => {
    const L = here(),
      m = Math.min(...L.map(p => p.pts)),
      z = L.filter(p => p.pts === m),
      all = z.length === L.length;
    S.fin = L.length && !all ? { id: z[rnd(z.length)].id, tie: z.length > 1, p: mix(numeri(TESTI.finale)).slice(0, 3) } : null;
    S.view = 'fine';
    festa();
    S.spinF = z.length > 1 && z.map(p => p.name);
    jingle();
  },
  pena: v => {
    S.fin.ch = +v;
    good();
  },
  altre: () => {
    const F = S.fin;
    F.p = mix(numeri(TESTI.finale).filter(i => !F.p.includes(i))).slice(0, 3);
  },
  full: () => {
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.().catch(() => say('Qui lo schermo intero non è disponibile. Prova con F11'));
  },
});
