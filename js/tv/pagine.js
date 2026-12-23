// Schermate fuori dai giochi: ingresso, elenco dei giochi, gioco vostro, fine serata, testata e pannello Persone.
const TILES = [
  'vero',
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
  'libero',
  'santa',
].filter(k => !(k in TESTI) || TESTI[k].length);
const TINFO = {
  libero: { n: 'Un gioco vostro', sub: 'Carte, saltacavallo: segna chi vince', ic: 'spade', c: ['#8a8a94', '#45454e'] },
  santa: { n: 'Secret Santa', sub: 'Chi scarta, e che voto prende', ic: 'gift', c: ['#ff453a', '#0f6b34'] },
};
const addForm = () =>
  `<form class="add" id="add"><input type="text" id="nome" placeholder="Aggiungi un nome" maxlength="16" autocomplete="off" aria-label="Nome della persona"><button class="btn pri" aria-label="Aggiungi">${ico('plus')}</button></form>`;
const edView = p =>
  `<div class="head"><h2>${esc(p.name)}</h2><button class="tondo" data-a="avE" data-v="${p.id}" aria-label="Torna alle persone">${ico('x')}</button></div><div class="edav" style="margin-top:1rem"><span class="av foto max">${Avatar.svg(p.av)}</span>${row(btn('avR', ico('shuffle') + 'A caso'), btn('avN', 'Solo l’iniziale'), btn('avE', 'Fatto', 'pri', p.id))}<div class="voci">${Avatar.PARTI.map((x, i) => `<button data-a="avT" data-v="${i}" aria-pressed="${avTab === i}">${x[0]}</button>`).join('')}</div><div class="pezzi">${Array.from({ length: Avatar.PARTI[avTab][1] }, (_, i) => `<button data-a="avS" data-v="${i}" aria-pressed="${p.av[avTab] === i}" aria-label="${Avatar.PARTI[avTab][0]} ${i + 1}">${Avatar.svg(p.av.map((x, j) => (j === avTab ? i : x)))}</button>`).join('')}</div></div>`;
const TIT = {
  entra: 'Giochi di Natale',
  home: 'Giochi di Natale',
  teams: 'Squadre',
  score: 'Classifica',
  santa: 'Secret Santa',
  libero: 'Un gioco vostro',
  fine: 'Fine della serata',
};
const topView = () => {
  const g = S.view === 'game' && G[S.R.g],
    n = here().length,
    t = conTel(here()).length;
  return `<h1>${g ? g.n : TIT[S.view]}${g ? `<small>${g.tv}</small>` : S.view === 'home' ? `<small>${n} ${n === 1 ? 'persona' : 'persone'}${t ? `, ${t} con il telefono` : ''}</small>` : ''}</h1>${g ? btn('regole', ico('book-open') + 'Regole') : S.view === 'home' ? btn('caso', ico('dices') + 'Gioco a caso') : ''}${S.view === 'entra' ? '' : btn('side', ico(g ? 'users' : 'user-plus') + (g ? 'Persone' : 'Aggiungi persone'))}${g ? btn('go', ico('x') + 'Esci', '', 'home') : `<button class="tondo" data-a="sound" data-v="" aria-label="${S.sound ? 'Spegni i suoni' : 'Accendi i suoni'}">${ico(S.sound ? 'volume-2' : 'volume-x')}</button><button class="tondo" data-a="tema" data-v="" aria-label="${S.tema === 'dark' ? 'Aspetto chiaro' : 'Aspetto scuro'}">${ico(S.tema === 'dark' ? 'sun' : 'moon')}</button>`}<button class="tondo" data-a="full" data-v="" aria-label="Schermo intero">${ico('maximize')}</button>`;
};
const sideView = () =>
  P(avEd)?.av
    ? edView(P(avEd))
    : `<div class="head"><h2>Persone</h2><button class="tondo" data-a="side" data-v="" aria-label="${S.view === 'game' ? 'Torna al gioco' : 'Chiudi'}">${ico('x')}</button></div>
  ${S.net ? `<div class="entra" style="gap:1.1rem;margin-top:1rem;grid-template-columns:9.5rem minmax(0,1fr)"><div>${qr()}</div><div><b>Entra con il telefono</b><p class="mu">Inquadra il codice e scrivi il nome. Si può fare anche a metà gioco.</p><p>${codice()}</p></div></div>` : ''}<p class="mu">${telStato()}</p>${addForm()}
  ${S.people.length ? `<div class="lista">${S.people.map(p => `<div class="pers ${p.off ? 'off' : ''}"><button class="avb" data-a="avE" data-v="${p.id}" aria-label="Cambia l’avatar di ${esc(p.name)}">${av(p.id)}</button><input type="text" id="nm${p.id}" data-nome="${p.id}" value="${esc(p.name)}" maxlength="16" aria-label="Cambia il nome di ${esc(p.name)}">${p.tel ? `<button class="btn sm" data-a="stacca" data-v="${p.id}" aria-label="Scollega il telefono di ${esc(p.name)}">${ico('smartphone')}${sure === 's' + p.id ? 'Scollego?' : ''}</button>` : ''}${btn('beve', p.beve ? 'Beve' : 'Non beve', (p.beve ? 'ok' : '') + ' sm', p.id)}${btn('off', p.off ? 'Rientra' : 'Pausa', 'sm', p.id)}<button class="btn sm" data-a="del" data-v="${p.id}" aria-label="Elimina ${esc(p.name)}">${sure === p.id ? 'Elimino?' : ico('x')}</button></div>`).join('')}</div><p class="mu" style="margin-top:.6rem">Chi va via mettilo in pausa: non viene più estratto e i suoi punti restano.</p>` : ''}
  <h3>Shottino a sorpresa</h3><p class="mu" style="margin-bottom:.7rem">Arriva a caso tra una manche e l’altra, solo a chi ha scelto «Beve», qui o sul telefono.</p>${seg(
    'freq',
    Object.entries(FREQ).map(([k, f]) => [k, f[0]]),
    S.freq,
  )}
  <div class="row l" style="margin-top:.8rem"><span>Massimo a testa</span><button class="tondo" data-a="cap" data-v="-1" aria-label="Uno in meno">${ico('minus')}</button><b style="font-size:1.3rem">${S.cap}</b><button class="tondo" data-a="cap" data-v="1" aria-label="Uno in più">${ico('plus')}</button>${btn('shot', 'Fallo uscire adesso', 'sm')}</div>
  ${S.net ? `<h3>Telefoni</h3>${btn('codiceN', sure === 'cod' ? 'Tocca ancora: scollega tutti' : 'Nuovo codice', 'sm')}` : ''}`;

Object.assign(VIEW, {
  entra:
    () => `<div class="stage"><div class="entra">${S.net ? qr() : ''}<div>${big('Chi gioca stasera?')}${S.net ? `<p class="mid mu" style="margin:.8rem 0 0">Inquadrate il codice con il telefono e scrivete il nome. Non serve installare niente.</p><p class="mu" style="margin-top:.5rem">Codice ${codice()}</p>` : ''}<p class="mu" style="margin-top:.4rem">${telStato()}</p>${addForm()}</div></div>
    <div class="row many" style="max-width:80rem">${here()
      .map(p => tag(p.id, p.tel ? ico('smartphone') : ''))
      .join(
        '',
      )}</div>${here().length > 2 ? btn('go', `Siamo in ${here().length}, andiamo ai giochi`, 'pri', 'home') : S.people.length ? mid('Ne bastano tre per cominciare', 'mu') : ''}</div>`,
  home: () =>
    `<div id="gifts">${TILES.map(k => {
      const t = TINFO[k] || G[k];
      return `<button class="tile" style="--a:${t.c[0]};--b:${t.c[1]}" data-a="${TINFO[k] ? 'go' : 'play'}" data-v="${k}">${ico(t.ic)}<span style="margin:0"><b>${t.n}</b><span>${t.sub}</span></span></button>`;
    }).join('')}</div>`,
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
              'Tombola',
              'Mercante in fiera',
            ]),
          ]
            .slice(0, 7)
            .map(x => btn('libN', esc(x), 'sm', x)),
        )}${mid('Chi ha vinto?')}${pick(here(), 'libS', L.sel)}${row('<span class="mu">Vale</span>', `<button class="tondo" data-a="libP" data-v="-1" aria-label="Un punto in meno">${ico('minus')}</button>`, `<b class="mid">${punti(L.n)}</b>`, `<button class="tondo" data-a="libP" data-v="1" aria-label="Un punto in più">${ico('plus')}</button>`)}${L.sel.length ? btn('libera', 'Segna la vittoria', 'pri') : ''}</div>`;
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
    ${F ? `${mid(F.tie ? 'Parità in fondo: ha deciso la sorte. Penitenza per' : 'In fondo alla classifica, penitenza per', 'mu')}<p class="big draw">${N(F.id)}</p>${F.ch != null ? card(TESTI.finale[F.ch].t, '', 'l') + btn('rifiuta', 'Non mi va, cambia') : `<div class="opts">${F.p.map(i => `<button class="opt" data-a="pena" data-v="${i}">${TESTI.finale[i].t}</button>`).join('')}</div>${row('<span class="mid mu">Scegline una, oppure</span>', btn('altre', 'Pescane altre tre'))}`}` : ''}${btn('go', 'Torna alla classifica', 'sm', 'score')}</div>`;
  },
  santa: () => santaView(),
  game: () => `<div class="stage">${G[S.R.g].view(S.R)}</div>`,
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  go: v => {
    S.view = v;
    S.R = null;
  },
  side: () => {
    side = !side;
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
  libP: v => (S.libero.n = Math.min(10, Math.max(1, S.libero.n + +v))),
  libera: () => {
    const L = S.libero;
    give(
      L.sel.filter(i => P(i)),
      L.n,
    );
    if (S.log.length) Object.assign(S.log.at(-1), { lib: 1, t: L.t.trim() || 'Gioco vostro' });
    L.sel = [];
    maybeShot();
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
    S.fin =
      L.length && !all ? { id: z[rnd(z.length)].id, tie: z.length > 1, p: mix(TESTI.finale.map((_, i) => i)).slice(0, 3) } : null;
    S.view = 'fine';
    S.spinF = z.length > 1 && z.map(p => p.name);
    jingle();
  },
  pena: v => {
    S.fin.ch = +v;
    good();
  },
  altre: () => {
    const F = S.fin;
    F.p = mix(TESTI.finale.map((_, i) => i).filter(i => !F.p.includes(i))).slice(0, 3);
  },
  sound: () => {
    S.sound = !S.sound;
  },
  tema: () => {
    S.tema = S.tema === 'dark' ? 'light' : 'dark';
  },
  full: () => {
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.().catch(() => say('Qui lo schermo intero non è disponibile. Prova con F11'));
  },
});
