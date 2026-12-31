// Pezzi di pagina usati da tutte le schermate.
const btn = (a, t, c = '', v = '') => `<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const row = (...b) => `<div class="row">${b.join('')}</div>`,
  mid = (t, c = '') => `<p class="mid ${c}">${t}</p>`,
  // --n: le lettere della parola più lunga, per chi nel foglio di stile ha poco posto (js/comune/parole.js)
  big = (t, c = '') => `<p class="big ${c}" style="--n:${largaParola(String(t))}">${t}</p>`;
const card = (t, x = '', c = '') => `<div class="card frase">${big(t, c)}${x}</div>`;
const av = id =>
  P(id)?.av
    ? `<span class="av foto" aria-hidden="true"${SOLO ? ` data-i="${id}"` : ''}>${Avatar.svg(P(id).av)}</span>`
    : `<span class="av" style="--h:${col(id)}" aria-hidden="true"${SOLO ? ` data-i="${id}"` : ''}>${esc([...name(id)][0]?.toUpperCase() || '?')}</span>`;
const chip = (id, a, on, t = '') =>
  `<button class="chip" data-a="${a}" data-v="${id}" aria-pressed="${!!on}">${av(id)}${N(id)}${t}</button>`;
const tag = (id, t = '') => `<span class="chip">${av(id)}${N(id)}${t}</span>`;
// chi è al centro della scena, in grande: la faccia si riconosce da lontano prima del nome
const volto = id => `<div class="mano">${av(id)}<p class="big">${N(id)}</p></div>`;
const pick = (L, a = 'sel', sel = S.R?.sel || []) =>
  `<div class="row ${L.length > 14 ? 'many' : ''}" style="max-width:76rem">${L.map(p => chip(p.id, a, sel.includes(p.id))).join('')}</div>`;
const seg = (a, L, on) =>
  `<div class="seg">${L.map(([v, t]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${String(on) === String(v)}">${t}</button>`).join('')}</div>`;
// punto info accanto alla frase: 1 o 2 esempi, chiusi finché non si tocca la «i»
const info = R => {
  const e = tx(R).es,
    on = R.info === R.i;
  return e
    ? `<button class="inf" data-a="info" data-v="" aria-expanded="${on}" aria-label="${on ? 'Nascondi gli esempi' : 'Mostra un esempio'}">i</button>${on ? `<div class="es"><b>Per esempio</b>${e.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}`
    : '';
};
const time = (c = '') =>
    `<div class="tempo ${c}"><div class="clock" id="clock" role="timer">${left()}</div><div class="pista"><i id="barra" style="transform:scaleX(${Math.min(1, left() / (S.R.len || 1))})"></i></div></div>`,
  count = () => `<div class="clock conta" id="clock">${left()}</div>`;
// GLI STESSI PULSANTI IN TUTTI I GIOCHI: uno rosso per andare avanti, accanto al massimo un'alternativa (di solito «Un'altra»),
// il tempo si ferma dalla testata (js/tv/pausa.js) e le cose che servono di rado stanno dietro i tre puntini.
const unaltra = (t = 'Un’altra') => btn('hint', ico('shuffle') + t);
// nei giochi dove la frase si può inventare: se non viene, la suggerisce la TV
const frasePronta = R => (R.i == null || R.own ? btn('hint', 'Suggerisci') : unaltra());
const momento = R => [R.id, R.s, R.i, R.q, R.n, R.turno].join();
const altro = (...b) => {
  const L = b.filter(Boolean),
    on = S.R.piu === momento(S.R);
  return L.length
    ? `${on ? L.join('') : ''}<button class="tondo" data-a="altroA" data-v="" aria-expanded="${on}" aria-label="${on ? 'Chiudi' : 'Altro'}" title="Altro">${ico(on ? 'x' : 'ellipsis')}</button>`
    : '';
};
// un titolo che deve stare su una riga sola, se no sposta il gioco sotto: --n quante lettere sono, la grandezza la decide .unariga
const unaRiga = t => `<p class="big l unariga" role="status" style="--n:${Tavola.puro(t).length}">${t}</p>`;
const avviso = (t, i = 'eye') => `<p class="avviso">${ico(i)}<span>${t}</span></p>`;
// chi gioca adesso, con il suo compito. «Cambia» apre l'elenco: si sceglie una persona oppure si estrae di nuovo
const cast = roles => {
  const R = S.R,
    c = R.cam;
  return c == null
    ? `<div class="cast ${roles.length > 2 ? 'many' : ''}">${roles.map((r, i) => `<div><span class="chifa">${inPiedi(R.ps[i], i ? 'fianchi' : 'indica', i)}</span><p class="mu mid">${r}</p><p class="big draw" style="--n:${largaParola(N(R.ps[i]))}">${N(R.ps[i])}</p><button class="btn sm" data-a="cambia" data-v="${i}" aria-label="Cambia ${N(R.ps[i])}">Cambia</button></div>`).join('')}</div>`
    : `<div class="cambia"><p class="mid"><b>${roles[c]}</b>: chi mettete al posto di ${N(R.ps[c])}?</p>${pick(cambiabili(R, c), 'scambia', [])}${row(btn('swap', ico('dices') + 'A caso', 'sm', c), btn('cambia', 'Lascia così', 'sm'))}</div>`;
};
// le parole uscite nel turno (Taboo, L’intesa vincente): { i, e: esito }. Si toccano per correggere: esiti { chiave: [testo, icona] }
const carteUscite = (L, testi, esiti, azione, tante = 15) =>
  L?.length
    ? `<div class="tabufine ${L.length > tante ? 'fitta' : ''}">${L.map((x, k) => `<button class="${x.e}" data-a="${azione}" data-v="${k}" aria-label="${esc(testi[x.i].t)}: ${esiti[x.e][0]}. Tocca per cambiare">${ico(esiti[x.e][1])}<b>${esc(testi[x.i].t)}</b><small>${esiti[x.e][0]}${x.x2 ? ', doppio' : ''}</small></button>`).join('')}</div>${mid('Non siete d’accordo? Toccate la parola per correggerla', 'mu')}`
    : '';
// l'ultima parola, quella in mano quando finisce il tempo (x.u): può essere stata indovinata allo scadere, quindi si chiede sempre.
// Finché non si risponde R.ult è 1; poi sta con le altre, e al posto di «Passo» ha «Non indovinata», che non dà e non toglie niente
const ESITO_TEMPO = { tempo: ['Non indovinata', 'timer'] };
const altroEsito = (esiti, x) => {
  const L = Object.keys(esiti).filter(e => e !== (x.u ? 'passo' : 'tempo'));
  return L[(L.indexOf(x.e) + 1) % L.length];
};
const ultimaView = (parola, ...tasti) =>
  `${mid('Tempo! L’ultima era', 'mu')}${big(esc(parola))}${mid('L’avete indovinata in tempo?')}${row(...tasti)}`;
const ultimaAttesa = () => attendi('Tempo!', 'Si decide se l’ultima parola è buona.');
// a fine turno; se si sta andando avanti a caso, il pulsante principale pesca un altro gioco
const again = (t = 'Avanti') =>
  row(
    S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso', 'pri') : '',
    btn('next', t, S.casuale ? '' : 'pri'),
    S.casuale ? '' : btn('go', 'Tutti i giochi', '', 'home'),
    ripTasto(),
  );
// giochi dove tocca a uno alla volta: in tanti non si fanno passare tutti, si sceglie quanti all'inizio.
// Chi esce si estrae, con la precedenza a chi non è ancora uscito.
const quanti = g => {
  const n = here().length;
  return Math.min(n, S.quanti[g] || (n < 6 ? n : n < 13 ? 4 : 5));
};
const quantiOpz = (g, titolo, testo) => [
  titolo,
  `${testo}. Siete in ${here().length}`,
  `<button class="tondo" data-a="quanti" data-v="${g}|-1" ${quanti(g) < 2 ? 'disabled' : ''} aria-label="Uno in meno">${ico('minus')}</button><b class="quanti">${quanti(g)}</b><button class="tondo" data-a="quanti" data-v="${g}|1" ${quanti(g) >= here().length ? 'disabled' : ''} aria-label="Uno in più">${ico('plus')}</button>`,
];
// quante parole si possono saltare in un turno (Taboo, L’intesa vincente)
const PASSI_LIBERI = 99,
  passiDi = g => S.passi[g] ?? 3,
  passoTesto = (n, corto) =>
    n === PASSI_LIBERI ? 'Passo' : corto ? `Passo (${n})` : `Passo, ne ${n > 1 ? 'restano' : 'resta'} ${n}`,
  passiOpz = g => [
    'Passo',
    { 0: 'Le parole non si saltano', [PASSI_LIBERI]: 'Si saltano tutte le parole che volete' }[passiDi(g)] ||
      'Quante parole si possono saltare in un turno',
    seg(
      'passiS',
      [
        [0, 'Nessuno'],
        [3, '3'],
        [5, '5'],
        [PASSI_LIBERI, 'Senza limite'],
      ],
      passiDi(g),
    ),
  ];
const giroView = g => (quanti(g) > 1 ? mid(`${S.giro} di ${quanti(g)}`, 'mu') : '');
const giroFine = (g, t) =>
  S.giro < quanti(g)
    ? again(`${t}, ${S.giro + 1} di ${quanti(g)}`)
    : `${mid('Giro finito!', 'mu')}${row(S.casuale ? btn('caso', ico('dices') + 'Altro gioco a caso', 'pri') : btn('go', 'Tutti i giochi', 'pri', 'home'), btn('next', 'Un altro giro'), ripTasto())}`;
const vuoto = (t, b = veri().length > 1 ? btn('side', 'Aggiungi persone', 'pri') : '') =>
  `<div class="stage"><h2>${t}</h2>${b}</div>`;
/* azioni */
const toggle = (a, v) => {
  const i = a.indexOf(v);
  i < 0 ? a.push(v) : a.splice(i, 1);
};
