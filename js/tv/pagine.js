// Schermate fuori dai giochi: ingresso, gioco vostro, fine serata, testata e pannello Persone.
// barra in fondo: a partita avviata resta vuota, le scelte si fanno prima
const sottoView = () => {
  const R = S.R,
    prima = R.s === 'prima';
  if (R.g === 'lupus' && !prima && !['chi', 'set', 'fine'].includes(R.s)) return '';
  return `${S.prova && !occhiata() ? provaView(R.g) : ''}${S.casuale && (prima || app.querySelector('[data-a=next]')) && !app.querySelector('[data-a=caso]') ? btn('caso', ico('dices') + 'Altro gioco a caso') : ''}`;
};
let nuovoN = { t: '', b: false }; // nome che si sta scrivendo
const addForm = () =>
  `<form class="add" id="add"><input type="text" id="nome" placeholder="${S.net ? 'Nome di chi non ha il telefono' : 'Aggiungi un nome'}" maxlength="16" autocomplete="off" value="${esc(nuovoN.t)}" aria-label="Nome della persona"><label class="spunta"><input type="checkbox" id="beveN" ${nuovoN.b ? 'checked' : ''}>Mini sorpresa alcolica</label><button class="btn" aria-label="Aggiungi">${ico('plus')}</button></form>`;
// i cappelli, provati sull'immagine scelta
const cappelliView = av =>
  `<div class="cappelli" role="group" aria-label="Cappello"><button data-a="avH" data-v="" aria-pressed="${av[2] == null}" aria-label="Senza cappello">${ico('ban')}</button>${Avatar.CAPPELLI.map((x, h) => `<button data-a="avH" data-v="${h}" aria-pressed="${av[2] === h}" aria-label="Cappello: ${x[0]}">${Avatar.cappello(h)}</button>`).join('')}</div>`;
const edView = p =>
  `<div class="head"><h2>${esc(p.name)}</h2><button class="tondo" data-a="avE" data-v="${p.id}" aria-label="Torna alle persone">${ico('x')}</button></div><div class="edav" style="margin-top:1rem"><span class="av foto max">${Avatar.svg(p.av)}</span>
  <div class="tinte" role="group" aria-label="Colore">${Avatar.SFONDI.map((c, i) => `<button style="--h:${c}" data-a="avC" data-v="${i}" aria-pressed="${p.av[1] === i}" aria-label="${Avatar.COLORI[i]}"></button>`).join('')}</div>
  ${cappelliView(p.av)}
  <div class="voci">${Avatar.GRUPPI.map((x, i) => `<button data-a="avT" data-v="${i}" aria-pressed="${avTab === i}">${x[0]}</button>`).join('')}</div>
  <div class="pezzi">${Avatar.GRUPPI[avTab][1]
    .map((nome, k) => {
      const i = avTab * Avatar.QUANTI + k;
      return `<button data-a="avS" data-v="${i}" aria-pressed="${p.av[0] === i}" aria-label="${nome}">${Avatar.svg([i, p.av[1]])}</button>`;
    })
    .join('')}</div>${btn('avE', 'Fatto', 'pri', p.id)}</div>`;
const TIT = {
  entra: NOME,
  home: NOME,
  teams: 'Squadre',
  score: 'Classifica',
  santa: 'Secret Santa',
  libero: 'Un gioco vostro',
  premi: 'Premi',
  ruota: 'La ruota',
  dadi: 'I dadi',
  parole: 'Parole a caso',
  fine: 'Fine della serata',
};
// la primissima pagina, quando non c’è ancora nessuno: il titolo è grande al centro
const primaVolta = () => S.view === 'entra' && !S.people.length && !S.aggiungi;
const topView = () => {
  const g = S.view === 'game' && G[S.R.g],
    n = presenti().length,
    t = conTel(presenti()).length;
  return `${g && S.R.s !== 'prima' ? figura(S.R.g) : ''}<h1 ${primaVolta() ? 'class="muto"' : ''} ${g ? `style="--n:${largaParola(g.n)}"` : ''}>${g ? g.n : TIT[S.view]}${g ? (S.R.s === 'prima' ? '' : `<small>${g.tv}</small>`) : S.view === 'home' ? `<small>${n ? `${n} ${n === 1 ? 'persona' : 'persone'}` : 'Giochi di gruppo davanti alla TV'}${t ? `, ${t} con il telefono` : ''}${S.sera === 's' ? ', serata soft' : ''}</small>` : ''}</h1>${g ? (S.R.s === 'prima' ? '' : btn('regole', ico('book-open') + 'Regole')) : S.view === 'home' ? casoBtn() : ''}${g && siFerma(S.R) ? pausaBtn() : ''}${S.view === 'entra' || !veri().length ? '' : btn('side', ico(g || n > 1 ? 'users' : 'user-plus') + (g || n > 1 ? 'Persone' : 'Aggiungi persone'), !g && n < 2 && !occhiata() ? 'pri' : '')}${g ? btn('go', ico('x') + 'Esci', '', 'home') : ''}${interoTondo()}<button class="tondo" data-a="impo" data-v="" aria-label="Impostazioni">${ico('settings')}</button>`;
};
// una persona nel pannello: a vista nome e stato, i pulsanti si aprono con «⋯» uno alla volta. Chi è in pausa rientra con un tocco
let persA = '';
const persView = p => {
  const su = persA === p.id,
    stato = [p.beve && 'Beve', p.tel && (Tel.perso(p) ? 'telefono scollegato' : 'con il telefono')].filter(Boolean).join(', ');
  return `<div class="pers ${p.off ? 'off' : ''}"><button class="avb" data-a="avE" data-v="${p.id}" aria-label="Cambia l’avatar di ${esc(p.name)}">${av(p.id)}</button><span class="g"><input type="text" id="nm${p.id}" data-nome="${p.id}" value="${esc(p.name)}" maxlength="16" aria-label="Cambia il nome di ${esc(p.name)}">${stato ? `<small>${stato[0].toUpperCase() + stato.slice(1)}</small>` : ''}</span>${p.off ? btn('off', 'Rientra', 'sm', p.id) : ''}<button class="tondo" data-a="persA" data-v="${p.id}" aria-expanded="${su}" aria-label="${su ? 'Chiudi' : `Altro su ${esc(p.name)}`}">${ico(su ? 'x' : 'ellipsis')}</button>${
    su
      ? `<div class="sottoz row l">${btn('beve', p.beve ? 'Non beve più' : 'Beve', 'sm', p.id)}${p.off ? '' : btn('off', 'Metti in pausa', 'sm', p.id)}${p.tel ? btn('stacca', sure === 's' + p.id ? 'Tocca ancora' : 'Scollega il telefono', 'sm', p.id) : ''}${btn('del', sure === p.id ? 'Tocca ancora' : 'Elimina', 'sm rosso', p.id)}</div>`
      : ''
  }</div>`;
};
const sideView = () =>
  P(avEd)?.av
    ? edView(P(avEd))
    : side === 'impo'
      ? impoView()
      : side === 'corr'
        ? corrView()
        : `<div class="head"><h2>Persone</h2><button class="tondo" data-a="side" data-v="" aria-label="${S.view === 'game' ? 'Torna al gioco' : 'Chiudi'}">${ico('x')}</button></div>
  ${S.net && !OCCHIO ? `<div class="entra" style="gap:1.1rem;margin-top:1rem;grid-template-columns:9.5rem minmax(0,1fr)"><div>${qr()}</div><div><b>Entra con il telefono</b><p class="mu">Inquadra il codice e scrivi il nome, anche a metà gioco. Chi si è scollegato tocca il suo nome e ritrova tutto.</p><p>${codice()}</p></div></div>` : ''}${OCCHIO ? '' : `<p class="mu">${telStato()}</p>`}${addForm()}${Comando.riga()}
  ${
    veri().length
      ? `<div class="lista">${veri()
          .map(persView)
          .join(
            '',
          )}</div><p class="mu" style="margin-top:.6rem">Chi va via mettilo in pausa: non viene più estratto e i suoi punti restano.</p>`
      : ''
  }`;

// su un telefono o un tablet usato come schermo principale: si vede solo lì (css/15-schermi.css), finché non lo si chiude
const consiglio = () =>
  S.consiglio
    ? ''
    : `<div class="fascia consiglio"><span>Questo è lo schermo della TV. <span class="dritto">Si può usare anche da qui: meglio girato di lato.</span><span class="girato">Va bene anche da qui.</span></span><span class="row">${btn('sullaTv', 'Mettilo sulla TV', 'pri sm')}${btn('consiglio', 'Resto qui', 'sm')}</span></div>`;
// aperto dal telefono, prima di tutto si sceglie: solo coi telefoni si va su t.html, con la TV si spiega come metterlo là (js/tv/sulla-tv.js)
const PICCOLO = matchMedia('(max-width: 1000px) and (orientation: portrait), (max-height: 500px)');
PICCOLO.addEventListener?.('change', () => S.view === 'entra' && aggiorna());
const inCorso = () => {
  try {
    // questo telefono è in una serata senza TV, da poche ore (js/telefono/casa.js)
    if (Date.now() - (localStorage.getItem('giochi-natale-solo') || '').split(' ')[1] < 216e5) return true;
    // o la tiene lui, e non è quella di una settimana fa
    return (
      !!localStorage.getItem('giochi-natale-ospite') &&
      Date.now() - (localStorage.getItem('giochi-natale-casa-ora') || Date.now()) < 864e5
    );
  } catch {
    return false;
  }
};
// la prova con un telefono finto accanto e i giocatori mossi dal computer (js/comune/occhio.js): una pagina a parte, la serata resta com’è
const occhiataLink = (t, c = 'sm') => `<a class="btn ${c}" href="occhiata.html${Tel.prova}">${t}</a>`;
const sceltaTv = () => {
  const c = inCorso();
  return `<p class="come">Come giocate stasera?</p>
    <a class="opt oro modo" href="${soloUrl(!c)}">${ico('smartphone')}<span><b>${c ? 'Torna alla serata coi telefoni' : 'Solo con i telefoni'}</b>${c ? 'Riprendi il tuo posto, da dove eravate.' : 'Niente TV. Qui appare un codice, gli altri lo inquadrano.'}</span></a>
    <button class="opt modo" data-a="sullaTv" data-v="">${ico('tv')}<span><b>Con la TV</b>I giochi sulla TV, ognuno risponde dal suo telefono.</span></button>
    <div class="row"><a class="btn sm" href="t.html${Tel.prova}">Ho un codice</a>${occhiataLink('Dai un’occhiata')}${guidaTasto('come', 'Come funziona')}</div>`;
};
// il codice è già nella prima pagina: chi ha il telefono in mano entra senza toccare la TV. Il primo che entra porta tutti a «Chi gioca stasera?»
const giocaQui = () =>
  S.net
    ? `<div class="opt oro">${qr()}<div><b>Inquadrate qui</b><p>Con la fotocamera del telefono, uno per uno. Non serve installare niente.</p><p class="cod">Codice ${codice()}</p>${telStato() && `<p class="cod">${telStato()}</p>`}${btn('aggiungi', 'Senza telefono', 'sm')}</div></div>`
    : `<button class="opt oro" data-a="aggiungi" data-v="">${figura('gruppo')}<b>Aggiungi giocatori</b>Per giocare davvero, con punti e classifica. Bastano due persone.</button>`;
let nuovaV = false; // c'è una versione nuova del sito: js/tv/avvio.js
Object.assign(VIEW, {
  // la prima volta si sceglie: giocare davvero, da due persone in su, oppure solo guardare e provare
  entra: () => {
    const n = presenti().length;
    if (primaVolta())
      return `${Folla.banda()}${tvVecchia()}<div class="stage"><div class="benvenuto">${insegna(NOME)}${
        PICCOLO.matches && !S.consiglio && !SOLO
          ? sceltaTv()
          : `${giocaQui()}<div class="lista soft">${seraRiga()}</div><div class="row">${occhiataLink('Dai un’occhiata', '')}${guidaTasto('come', 'Come funziona')}${PICCOLO.matches ? btn('riscegli', 'Indietro', 'sm') : btn('senzaTv', 'Senza TV', 'sm')}</div>`
      }</div></div>`;
    return `<div class="stage"><div class="entra ${n > 14 ? 'folla' : ''}">${S.net ? qr() : ''}<div>${big('Chi gioca stasera?')}${S.net ? `<p class="mid mu" style="margin:.8rem 0 0">Inquadrate il codice con il telefono e scrivete il nome. Non serve installare niente.</p><p class="mu" style="margin-top:.5rem">Codice ${codice()}</p>` : ''}<p class="mu" style="margin-top:.4rem">${telStato()}</p>${addForm()}</div></div>
    ${Folla.gente(presenti(), p => (p.tel ? ico('smartphone') : ''))}${
      n > 1
        ? `<div class="row">${btn('go', `Siamo in ${n}, andiamo ai giochi`, 'pri', 'home')}<div class="lista serata"><div><span class="g">Sfida segreta<small>Una sorpresa sul telefono di uno a caso</small></span>${sw('misO', S.mis.on, 'Sfida segreta')}</div></div></div>`
        : `${mid(n ? 'Ne manca almeno uno: si gioca da due in su' : 'Si gioca da due persone in su', 'mu')}${occhiataLink('Dai solo un’occhiata ai giochi')}`
    }</div>`;
  },
  home: () =>
    `${tvVecchia() || consiglio()}${nuovaV ? `<div class="fascia"><span>C’è una versione nuova dei giochi. Punti e persone restano.</span>${btn('ricarica', ico('rotate-cw') + 'Aggiorna', 'pri sm')}</div>` : ''}${giochiView()}`,
  libero: () => {
    const L = S.libero;
    return !presenti().length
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
        )}${mid('Chi ha vinto?')}${pick(presenti(), 'libS', L.sel)}${row('<span class="mu">Vale</span>', `<button class="tondo" data-a="libP" data-v="-1" aria-label="Un punto in meno">${ico('minus')}</button>`, `<b class="mid">${L.n ? punti(L.n) : 'Niente, è per svago'}</b>`, `<button class="tondo" data-a="libP" data-v="1" aria-label="Un punto in più">${ico('plus')}</button>`)}${L.sel.length ? btn('libera', 'Segna la vittoria', 'pri') : ''}${btn('go', ico('trophy') + 'Ci sono premi in soldi? Dividili qui', 'sm', 'premi')}</div>`;
  },
  fine: () => {
    const F = S.fin,
      L = [...S.people].sort((a, b) => b.pts - a.pts),
      lv = [...new Set(L.map(p => p.pts))].slice(0, 3),
      v = Object.values(S.santa?.v || {}).filter(x => x.g),
      mx = Math.max(...v.map(x => x.v)),
      c = i =>
        Podio.gradino(
          i,
          L.filter(p => p.pts === lv[i]).map(p => p.id),
          punti(lv[i]),
        );
    const titolo = lv.length < 2 ? 'Pareggio generale!' : `Vince ${NN(L.filter(p => p.pts === lv[0]).map(p => p.id))}!`;
    // chi paga pegno sta accanto al podio, così si vede tutto insieme; delle squadre qui basta la prima, il resto è nella classifica
    const sq = S.teams
        .map(x => [x, puntiS(x.id)])
        .filter(([x]) => team(x.id).length)
        .sort((x, y) => y[1] - x[1]),
      prime = sq.filter(x => x[1] === sq[0][1]).map(x => esc(x[0].name)),
      sotto = [
        prime.length &&
          prime.length < sq.length &&
          `${prime.length > 1 ? 'Prime squadre' : 'Prima squadra'}: <b>${prime.join(', ')}</b>`,
        v.length && `Miglior regalo: <b>${NN([...new Set(v.filter(x => x.v === mx).map(x => x.g))])}</b>, ${mx} su 100`,
      ].filter(Boolean);
    const pena =
      F &&
      `<div class="accanto"><div class="pagapegno">${inPiedi(F.id, 'triste')}<div>${mid(F.tie ? 'Parità in fondo, ha deciso la sorte: penitenza per' : 'Penitenza per chi è ultimo')}<p class="big draw">${N(F.id)}</p></div></div>${
        F.ch != null
          ? card(TESTI.finale[F.ch].t, '', 'l') + btn('rifiuta', 'Non mi va, cambia')
          : `<div class="opts penite">${F.p.map(i => `<button class="opt" data-a="pena" data-v="${i}">${TESTI.finale[i].t}</button>`).join('')}</div>${btn('altre', 'Pescane altre tre')}`
      }</div>`;
    return `<div class="stage serafine ${Podio.classe()}">${titolo.length < 23 ? insegna(titolo) : big(titolo)}<div class="podiosq ${pena ? 'conpena' : ''}"><div class="sulpodio"><div class="podio">${c(1)}${c(0)}${c(2)}</div>${sotto.map(x => mid(x)).join('')}</div>${pena || ''}</div></div>`;
  },
  santa: () => santaView(),
  game: () =>
    `<div class="stage">${S.R.sqv ? squadreGioco(S.R) : mancaTel(S.R) && S.R.s !== 'prima' ? serveTel(S.R) : S.R.s === 'prima' ? primaView(S.R) : G[S.R.g][S.R.s === 'svela' ? 'svela' : 'view'](S.R)}</div>`,
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  consiglio: () => {
    S.consiglio = 1;
    $('#regole').close();
  },
  riscegli: () => {
    S.consiglio = 0;
  },
  ricarica: () => {
    location.reload();
    return 2;
  },
  aggiungi: () => (S.aggiungi = true),
  go: v => {
    ritocco = scelgo = false;
    S.view = v;
    S.R = null;
    S.visto = true;
  },
  persA: v => {
    persA = persA === v ? '' : v;
  },
  side: v => {
    persA = '';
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
    const p = P(avEd);
    if (!p) return;
    p.av ||= avLibero();
    avTab = Avatar.gruppo(p.av[0]);
  },
  avT: v => (avTab = +v),
  avS: v => {
    const p = P(avEd);
    if (p) p.av = [+v, ...p.av.slice(1)];
  },
  avC: v => {
    const p = P(avEd);
    if (p) p.av = [p.av[0], +v, ...p.av.slice(2)];
  },
  avH: v => {
    const p = P(avEd);
    if (p) p.av = [...p.av.slice(0, 2), ...(v === '' ? [] : [+v])];
  },
  fine: () => {
    const L = presenti(),
      m = Math.min(...L.map(p => p.pts)),
      z = L.filter(p => p.pts === m),
      all = z.length === L.length;
    S.fin = L.length && !all ? { id: z[rnd(z.length)].id, tie: z.length > 1, p: mix(numeri(TESTI.finale)).slice(0, 3) } : null;
    S.view = 'fine';
    Podio.parte(
      new Set(S.people.map(p => p.pts)).size,
      () => S.view === 'fine',
      () => {
        S.spinF = z.length > 1 && z.map(p => p.name);
        vittoria();
      },
    );
  },
  pena: v => {
    S.fin.ch = +v;
    good();
  },
  altre: () => {
    const F = S.fin;
    F.p = mix(numeri(TESTI.finale).filter(i => !F.p.includes(i))).slice(0, 3);
  },
});
