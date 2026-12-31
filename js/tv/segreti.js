// Parole e ruoli segreti. Di spalle alla TV non ci si sta: il segreto appare solo sul telefono di chi lo deve vedere.
// Se non ha il telefono guarda quello di un compagno; se in squadra non ce n'è, ne prende uno in prestito.
// Vale anche per i ruoli e le scelte segrete (parola: 'ruolo'): con persone vere non si parte senza un telefono da passarsi.
// Le parole da far indovinare (parola: 1) e le carte in mano (parola: 'carte') sulla TV non ci vanno mai: senza nemmeno un telefono si aspetta che se ne colleghi uno.
const vicini = () => conTel(S.view === 'game' ? here() : presenti()).filter(p => !Tel.perso(p)); // telefoni accesi adesso
// devono: chi deve vedere la parola, no: chi la deve indovinare.
// Risponde null (nessun telefono) oppure { su: telefoni che la mostrano, t: che cosa dire sulla TV, presta: telefono prestato }
const porta = (devono, no = []) => {
  const R = S.R,
    con = devono.filter(tel),
    senza = devono.filter(i => !tel(i));
  if (con.length)
    return {
      su: con,
      t: senza.length
        ? `La parola è sul telefono di <b>${NN(con)}</b>: la guarda anche ${NN(senza)}`
        : `La parola appare solo ${con.length > 1 ? 'sui telefoni' : 'sul telefono'} di <b>${NN(con)}</b>`,
    };
  // a turno iniziato il telefono prestato resta quello, anche se per un attimo si scollega
  const sq = P(devono[0])?.team,
    voto = p => (p.id === R.pre ? -9 : 0) + (no.includes(p.id) ? 2 : 0) + (sq && p.team === sq ? 0 : 1),
    x = conTel(here())
      .filter(p => !Tel.perso(p) || (p.id === R.pre && R.s > 0))
      .sort((a, b) => voto(a) - voto(b))[0];
  R.pre = x?.id;
  return x
    ? {
        su: [x.id],
        presta: x.id,
        t: `${devono.length > 1 ? 'Prendete' : 'Prendi'} il telefono di <b>${N(x.id)}</b>: la parola appare lì`,
      }
    : null;
};
// da soli davanti alla TV non c'è niente da nascondere: si prova anche senza telefono
const daSoli = () => veri().filter(p => !p.off).length < 2;
// senza un telefono il gioco non parte, e se se ne va l'ultimo si ferma
const mancaTel = R => {
  const o = G[R.g];
  if (!o.parola || anyTel() || (o.parola !== 1 && daSoli())) return false;
  if (o.parola === 'ruolo') return R.s === 'prima'; // a partita iniziata ci pensa la schermata del gioco, solo dove serve
  return R.s === 'prima' || R.s < 3;
};
const perche = R =>
  ({
    impostore: 'Ognuno vede la sua parola da solo',
    lupus: 'Ognuno vede la sua carta da solo',
    disegna: 'La parola la vede solo chi disegna',
    chi: 'Il personaggio lo sa solo chi lo sceglie',
    fronte: 'I personaggi non vanno sulla TV',
    ovvia: 'La lista delle risposte la vede solo chi presenta',
    tabu: 'La carta la vede solo chi parla',
    raffica: 'Domande e risposte le vede solo chi legge',
    rovescio: 'Domande e risposte le vede solo chi legge',
    sintonia: 'Il bersaglio lo vede solo chi dà l’indizio',
  })[R.g] ||
  (G[R.g].dadi
    ? 'I dadi sotto il bicchiere non vanno sulla TV'
    : G[R.g].parola === 'carte'
      ? 'Le carte in mano non vanno sulla TV'
      : 'La parola la vede solo chi fa indovinare');
const qrUno = () =>
  S.net
    ? `<div class="qrpoco">${qr()}<p><b>Inquadrate il codice</b><br><span class="mu">Ne basta uno, ve lo passate. ${codice()}</span></p></div>`
    : '';
const serveTel = R =>
  `<div class="aspettatel">${figura(R.g)}<div>${big('Serve un telefono', 'l')}${mid(perche(R))}${qrUno()}</div></div>`;
const portaView = (p, senza) => avviso(p ? p.t : senza, p ? 'smartphone' : 'eye');
// nessun telefono rimasto a metà turno: si torna a «pronti», con il tempo che restava
const portaSenza = R => {
  if (!mancaTel(R)) return;
  if (R.s === 2) R.resto = Math.ceil((R.rest ?? Math.max(0, R.end - Date.now())) / 1000);
  basta(R);
  R.s = 0;
};
const portaTempo = (R, sec) => {
  clock(R.resto || sec);
  R.resto = 0;
};
// chi sta per giocare parte quando è pronto, dal suo telefono
const pronto = (R, a, v, t, s, tasto = 'Pronto, via!', ...altri) =>
  R.s === 0
    ? {
        v: 'parola',
        k: `pr${R.id}.${R.g}.${R.q ?? ''}.${R.i ?? ''}`,
        t: 'Tocca a te',
        w: t,
        s,
        b: [[a, v, tasto, 'pri'], ...altri],
        lib: 1,
      }
    : { v: 'attesa', t, s };
// chi non fa niente in questo momento, ma deve sapere che cosa succede
const attendi = (t, s, chi) => ({ v: 'attesa', t, s, chi: chi && volti(chi) }); // chi: di chi mostrare la faccia al posto della figura
const volti = L => L.filter(P).map(i => [name(i), i, P(i).av]);
// il telefono prestato, finché non comincia il turno
const portaPassa = (p, id, devono) =>
  p?.presta === id && !devono.includes(id)
    ? { v: 'attesa', t: `Passa il telefono a ${names(devono)}`, s: 'Quello che deve leggere appare qui.' }
    : null;

// questo telefono adesso è in mano a un altro, che ci guarda le sue carte o la sua parola: niente Comandi né missione del proprietario
const inPrestito = id => {
  const R = S.view === 'game' && S.R,
    s = S.santa;
  if (!R && s?.ph === 'read') return !!s.passa && s.passa !== id && !s.vis[s.passa] && ospite(santaR(s)) === id;
  if (!R || R.s === 'prima' || R.s === 'fine') return false;
  if (typeof R.passa === 'string') return ospite(R) === id && R.passa !== id && !R.vis?.[R.passa];
  if (R.passa) return R.s === 'gioco' && R.passa.su === id && !!R.passa.ok; // js/tv/tavolo.js
  if (R.g === 'binari') return binPrestato(R, id);
  if (R.g === 'chi') return R.s === 'segreti' && R.pren?.su === id && !!R.pren.st;
  if (R.g === 'disegna') return R.pre === id && !!R.pronto && !tel(R.ps[0]) && R.s !== 'ris';
  return G[R.g].parola === 1 && R.pre === id && (R.s === 1 || R.s === 2) && G[R.g].porta(R)?.presta === id;
};
// la schermata che dice di passare o ridare il telefono: da qui in poi può averlo in mano un altro, e la sfida segreta non si apre
const siPassa = s => /^(Passa|Ridai) il telefono a/.test(s.t || '');
/* segreti da leggere uno alla volta (parola dell'Impostore, ruolo di Lupus): chi ha il telefono guarda lì.
   Chi non ce l'ha usa quello di un altro, che se lo fa passare: prima arriva solo «Passa il telefono», il segreto parte quando la
   persona giusta tocca «Sono io» (R.passa). Senza telefoni si aspetta; solo chi prova il gioco da solo lo vede sulla TV. */
const visto = (R, id) => {
  R.vis[id] = true;
};
const daVedere = R => R.ps.filter(i => P(i) && !tel(i) && !R.vis[i] && !P(i).f);
const ospite = R => {
  const L = vicini().map(p => p.id);
  return R.ps.find(i => L.includes(i)) || L[0] || null;
};
// la schermata del telefono: prima il proprio segreto, poi quelli di chi non ha il telefono, uno alla volta
const segretoTel = (R, id, base, titolo) => {
  const mio = R.ps.includes(id),
    altri = ospite(R) === id && (!mio || R.vis[id]) ? daVedere(R) : [],
    x = altri[0] || (mio ? id : null);
  if (!x) return null;
  if (x !== id && R.passa !== x)
    return {
      v: 'parola',
      k: `${base}${R.id}.${x}.p`,
      t: 'Passa il telefono a',
      w: name(x),
      b: [['sonoIo', x, `Sono ${name(x)}`, 'pri']],
    };
  return {
    v: 'segreto',
    k: `${base}${R.id}.${x}`,
    t: x === id ? titolo : `${name(x)}, questo è solo per te`,
    ...(x === id ? {} : { s: 'Tieni premuto per leggere, poi premi «Ho visto» e ridai il telefono.' }),
    my: R.vis[x] || null,
    ...(R.segreto || G[R.g].segreto)(R, x),
  };
};
const segretoVoto = (R, id, k, base) => {
  const s = segretoTel(R, id, base, '');
  if (s?.v !== 'segreto' || s.k !== k) return false;
  visto(R, k.slice(k.lastIndexOf('.') + 1));
  return true;
};
// ha già qualcosa che gli altri non devono sapere: una carta, un ruolo, la mano, la flotta. Un telefono nuovo che dice
// di essere questa persona aspetta un sì sulla TV, se no chiunque potrebbe leggere il segreto di un altro.
// Vale anche per la parola da far indovinare, di chi disegna, mima, parla o legge le domande, finché dura il suo turno
const custodito = id => {
  const R = S.view === 'game' && S.R;
  if (!R || ['prima', 'set', 'fine'].includes(R.s)) return false;
  if (R.g === 'disegna') return R.s !== 'ris' && R.ps[0] === id;
  if (R.g === 'ovvia') return R.pres === id; // la lista delle risposte
  if (R.g === 'binari') return binAdesso(R) && binDi(R, id) >= 0; // le carte in mano
  if (R.g === 'sintonia') return R.s > 0 && R.s < 6 && R.ps[0] === id; // sa dov’è il bersaglio
  if (G[R.g].parola === 1) return R.s < 3 && R.ps.slice(0, R.g === 'intesa' ? 2 : 1).includes(id);
  if (!(G[R.g].segreto || G[R.g].parola === 'carte' || ['chi', 'navale'].includes(R.g))) return false;
  const sq = P(id)?.team;
  return dentro(R, id) || (R.g === 'lupus' && S.lup.narr === id) || (!!T(sq) && capo(sq) === id && dentro(R, sq));
};
// la schermata della TV
const guarda = (R, fine, via = 'Si comincia') => {
  // in prova, tra le persone d'esempio si fa vedere solo la prima, e solo se non c'è nessuno di vero
  const finte = R.ps.filter(i => P(i)?.f),
    salta = i => P(i).f && (finte.length < R.ps.length || i !== finte[0]),
    pronto = i => R.vis[i] || salta(i),
    L = R.ps.filter(i => P(i)),
    tutti = L.every(pronto),
    o = ospite(R),
    tv = o ? [] : L.filter(i => !tel(i) && !pronto(i)),
    fermi = tv.length && !daSoli(), // persone vere e nessun telefono acceso: si aspetta, e si riprende dal primo che non ha visto
    lista = `<div class="vota">${L.filter(i => o || tel(i))
      .map(i => `<div class="${pronto(i) ? 'si' : ''}">${av(i)}${N(i)}</div>`)
      .join('')}</div>`,
    vai = btn(fine, tutti ? via : 'Comincia lo stesso', tutti ? 'pri' : '');
  if (fermi)
    return `${serveTel(R)}${mid(tv.length > 4 ? `Mancano ancora ${tv.length} persone` : `${tv.length > 1 ? 'Mancano' : 'Manca'} ancora ${NN(tv)}`, 'mu')}`;
  if (!tv.length) {
    const senza = o ? daVedere(R) : [];
    return `${big(tutti ? 'Tutti pronti' : 'Guardate il telefono', 'l')}${lista}${senza.length ? mid(`Chi non ha il telefono usa quello di <b>${N(o)}</b>: adesso tocca a <b>${N(senza[0])}</b>`) : ''}${vai}`;
  }
  return `${L.some(i => tel(i)) ? lista : ''}${avviso('Da soli si prova anche qui. In gruppo appare sul telefono')}${big(N(tv[0]))}<div class="card" id="role">${mid('Nascosto', 'mu')}</div><button class="btn pri hold" id="hold" data-chi="${tv[0]}">Tieni premuto per vedere</button>${R.seen ? btn('visto', tv[1] ? `Fatto, chiama ${N(tv[1])}` : 'Fatto', '', tv[0]) : ''}`;
};

Object.assign(ACT, {
  sonoIo: v => {
    (S.view === 'game' && S.R ? S.R : S.santa).passa = v;
  },
  visto: v => {
    visto(S.R, v);
    S.R.seen = 0;
  },
});
