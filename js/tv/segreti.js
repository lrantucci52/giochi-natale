// Parole e ruoli segreti. Di spalle alla TV non ci si sta: il segreto appare solo sul telefono di chi lo deve vedere.
// Se non ha il telefono guarda quello di un compagno; se in squadra non ce n'è, ne prende uno in prestito.
// S.segreti 'gira' (scelto prima di iniziare) o nessun telefono collegato: chi non ce l'ha guarda la TV e gli altri si girano.
const vicini = () => conTel(here()).filter(p => !Tel.perso(p)); // telefoni accesi adesso
// devono: chi deve vedere la parola, no: chi la deve indovinare.
// Risponde null (si usa la TV) oppure { su: telefoni che la mostrano, t: che cosa dire sulla TV, presta: telefono prestato }
const porta = (devono, no = []) => {
  if (S.segreti === 'gira' && !devono.some(tel)) return null; // chi ha il telefono guarda sempre lì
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
// La parola segreta non va mai sulla TV per caso: senza nemmeno un telefono si aspetta che se ne colleghi uno, a meno che si sia
// scelto prima «Sulla TV». Taboo (soloTel) non ha scelta: la carta la vedrebbe anche chi indovina.
const mancaTel = R => {
  const o = G[R.g];
  // con le carte in mano, da soli davanti alla TV non c'è niente da nascondere
  if (o.parola === 'carte' && veri().filter(p => !p.off).length < 2) return false;
  return !!o.parola && !anyTel() && (o.soloTel || S.segreti !== 'gira') && (R.s === 'prima' || R.s < 3);
};
const senzaTelT = o => (o.parola === 'carte' ? 'Non abbiamo telefoni: carte sulla TV, gli altri si girano' : 'Non abbiamo telefoni: leggiamo sulla TV');
const serveTel = R =>
  `${ico('smartphone')}${big('Serve un telefono', 'l')}${mid(G[R.g].parola === 'carte' ? 'Le carte in mano non vanno sulla TV' : G[R.g].soloTel ? 'La carta la vede solo chi parla' : 'La parola la vede solo chi fa indovinare')}${S.net ? `<div class="qrpoco">${qr()}<p><b>Inquadrate il codice</b><br><span class="mu">Ne basta uno, ve lo passate. ${codice()}</span></p></div>` : ''}${G[R.g].soloTel ? '' : btn('segreti', senzaTelT(G[R.g]), 'sm', 'gira')}`;
const portaView = (p, senza) => avviso(p ? p.t : senza, p ? 'smartphone' : 'eye');
// nessun telefono rimasto a metà turno: prima di mostrare la parola sulla TV si dà il tempo di girarsi
const portaSenza = (R, p) => {
  if (mancaTel(R)) {
    // si torna a «pronti», con il tempo che restava
    if (R.s === 2) R.resto = Math.ceil((R.rest ?? Math.max(0, R.end - Date.now())) / 1000);
    basta(R);
    R.s = 0;
    return;
  }
  if (R.s !== 2 || p) return;
  R.resto = Math.ceil((R.rest || 0) / 1000);
  R.s = 1;
  clock(5);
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
const attendi = (t, s) => ({ v: 'attesa', t, s });
// il telefono prestato, finché non comincia il turno
const portaPassa = (p, id, devono) =>
  p?.presta === id && !devono.includes(id)
    ? { v: 'attesa', t: `Passa il telefono a ${names(devono)}`, s: 'Quello che deve leggere appare qui.' }
    : null;

/* segreti da leggere uno alla volta (parola dell'Impostore, ruolo di Lupus): chi ha il telefono guarda lì.
   Chi non ce l'ha usa quello di un altro, che se lo fa passare; senza telefoni si va uno per uno davanti alla TV. */
const visto = (R, id) => {
  R.vis[id] = true;
};
const daVedere = R => R.ps.filter(i => P(i) && !tel(i) && !R.vis[i] && !P(i).f);
const ospite = R => {
  if (S.segreti === 'gira') return null;
  const L = vicini().map(p => p.id);
  return R.ps.find(i => L.includes(i)) || L[0] || null;
};
// la schermata del telefono: prima il proprio segreto, poi quelli di chi non ha il telefono, uno alla volta
const segretoTel = (R, id, base, titolo) => {
  const mio = R.ps.includes(id),
    altri = ospite(R) === id && (!mio || R.vis[id]) ? daVedere(R) : [],
    x = altri[0] || (mio ? id : null);
  if (!x) return null;
  return {
    v: 'segreto',
    k: `${base}${R.id}.${x}`,
    t: x === id ? titolo : `Passa il telefono a ${name(x)}`,
    ...(x === id ? {} : { s: `Tieni premuto solo se sei ${name(x)}, poi premi «Ho visto» e ridallo.` }),
    my: R.vis[x] || null,
    ...G[R.g].segreto(R, x),
  };
};
const segretoVoto = (R, id, k, base) => {
  const s = segretoTel(R, id, base, '');
  if (!s || s.k !== k) return false;
  visto(R, k.slice(k.lastIndexOf('.') + 1));
  return true;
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
    lista = `<div class="vota">${L.filter(i => o || tel(i))
      .map(i => `<div class="${pronto(i) ? 'si' : ''}">${av(i)}${N(i)}</div>`)
      .join('')}</div>`,
    vai = btn(fine, tutti ? via : 'Comincia lo stesso', tutti ? 'pri' : '');
  if (!tv.length) {
    const senza = o ? daVedere(R) : [];
    return `${big(tutti ? 'Tutti pronti' : 'Guardate il telefono', 'l')}${lista}${senza.length ? mid(`Chi non ha il telefono usa quello di <b>${N(o)}</b>: adesso tocca a <b>${N(senza[0])}</b>`) : ''}${vai}`;
  }
  return `${L.some(i => tel(i)) ? lista : ''}${avviso('Tutti girati! Guarda la TV solo')}${big(N(tv[0]))}<div class="card" id="role">${mid('Nascosto', 'mu')}</div><button class="btn pri hold" id="hold" data-chi="${tv[0]}">Tieni premuto per vedere</button>${R.seen ? btn('visto', tv[1] ? `Fatto, chiama ${N(tv[1])}` : 'Fatto, giratevi tutti', '', tv[0]) : ''}`;
};

Object.assign(ACT, {
  visto: v => {
    visto(S.R, v);
    S.R.seen = 0;
  },
});
