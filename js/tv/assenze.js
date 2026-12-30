// Chi si scollega: prima lo si aspetta se tocca a lui, poi va in pausa da solo, e quando il telefono torna rientra dov'era.
/* CHI SI SCOLLEGA. Se il gioco aspetta proprio quella persona (deve votare, guardare un segreto, scegliere) il tempo si ferma
   e la TV lo dice. Riparte da solo quando il telefono torna, o quando si decide di andare avanti sulla TV. */
const attesi = () => {
  // in un voto agli sgoccioli il tempo corre lo stesso: chi è scollegato non blocca tutti
  if (!['game', 'santa'].includes(S.view) || shotOn || S.R?.b?.corre) return [];
  return here().filter(p => {
    if (p.senza || !Tel.perso(p) || !S.phones[p.tel]) return false;
    const s = Tel.schermo(p.tel);
    return !['attesa', 'cartelle', 'nome', 'squadra'].includes(s.v) && !s.lib && (s.m || s.my == null);
  });
};
// chi c'è dietro: con «Solo i capitani» al posto delle persone ci sono le squadre
const vero = p => S.people.find(x => x.tel === p.tel) || p;
const assentiView = () => {
  const L = attesi().map(vero);
  if (!L.length) return '';
  const uno = L.length === 1,
    chi = L.length > 4 ? `${L.length} persone` : NN(L.map(p => p.id));
  return `<div class="assenti" role="status">${ico('smartphone')}<p>${Tel.su ? `Aspettiamo <b>${chi}</b>: ${uno ? 'il telefono è scollegato. Può rientrare' : 'i telefoni sono scollegati. Possono rientrare'} dal codice, anche con un altro telefono.` : 'La TV non è collegata a internet: i telefoni sono fermi. Appena torna si riprende da qui.'}</p>${btn('daTv', 'Vai avanti sulla TV', 'sm')}${Tel.su ? btn('pausaA', uno ? 'Metti in pausa' : 'Mettili in pausa', 'sm') : ''}</div>`;
};
// c'è una fascia in cima, qualunque sia: le pagine alte come lo schermo si stringono
const conFascia = () => !!(occhiata() || nuoviView() || assentiView() || FuoriRete.si());
// un telefono nuovo dice di essere uno che sta giocando con un segreto: si chiede, uno alla volta
const nuoviView = () => {
  const [x] = Tel.aspettano();
  return x
    ? `<div class="assenti" role="status">${ico('smartphone')}<p>Un altro telefono vuole il posto di <b>${N(x[1].id)}</b>. Va bene?</p>${btn('telSi', `Sì, è ${N(x[1].id)}`, 'pri sm', x[0])}${btn('telNo', 'No', 'sm', x[0])}</div>`
    : '';
};
/* PAUSA DA SOLA. Chi ha il telefono spento da un minuto non viene più estratto né aspettato; i punti e la squadra restano.
   Non succede a chi è dentro la partita in corso (ha il turno, un ruolo, una pedina): per lui decide l'admin dall'avviso qui sopra. */
const PAUSA_DA = 60000;
const dentro = (R, id) =>
  Object.entries(R).some(([k, v]) => k !== 'b' && k !== 'sel' && v && JSON.stringify(v)?.includes(`"${id}"`)) ||
  attesi().some(p => p.id === id);
const allontana = ora => {
  if (!Tel.su || shotOn) return;
  const R = S.view === 'game' && S.R?.s !== 'prima' && S.R;
  for (const p of S.people) {
    const ultimo = Math.max(Tel.live[p.tel]?.last || 0, Tel.da);
    if (!p.tel || p.off || p.f || p.senza || !S.phones[p.tel] || ora - ultimo < PAUSA_DA) continue;
    if (presenti().length <= (S.R ? minimo(S.R.g) : 2) || (R && dentro(R, p.id))) continue;
    ACT.off(p.id);
    p.auto = 1;
    if (R) {
      fixup();
      finito();
    }
    say(`${p.name} è scollegato: in pausa finché non torna`);
    aggiorna();
  }
};
// il telefono si è rifatto sentire
const ritorna = p => {
  if (!p.auto || !p.off) return;
  ACT.off(p.id);
  say(`${p.name} è di nuovo in gioco`);
  if (S.R) {
    fixup();
    finito();
  }
  aggiorna();
};
let battito = Date.now(),
  mancano = '';
setInterval(() => {
  const ora = Date.now();
  if (ora - battito > 5000) {
    Registro.segna(`TV: la pagina è rimasta ferma ${Registro.durata(ora - battito)}`);
    Tel.da = ora; // il computer si era addormentato: i telefoni hanno il tempo di farsi risentire
    Tel.sveglia();
  }
  battito = ora;
  // tutti i telefoni zitti insieme: forse è il collegamento del computer a essere morto senza dirlo
  const ultimo = Math.max(0, ...Object.values(Tel.live).map(l => l.last));
  if (ultimo && ora - Math.max(ultimo, Tel.provato) > 9000) Tel.sveglia();
  if (fermo) return;
  if (S.view === 'game' && S.R?.end && mancaTel(S.R)) {
    G[S.R.g].senza?.(S.R); // l'ultimo telefono se n'è andato: la parola non deve finire sulla TV
    aggiorna();
  }
  allontana(ora);
  // il segreto non c'è più (partita finita, o si è usciti): il telefono entra da solo
  for (const [t, p] of Tel.aspettano())
    if (!custodito(p.id) && Tel.libero(p)) {
      Tel.prende(t, p);
      aggiorna();
    }
  const L = attesi(),
    R = S.view === 'game' && S.R,
    // ai tavoli di carte si aspetta anche un telefono da passare a chi tocca
    mano = !!R && R.s === 'gioco' && manoFerma(R),
    giu = !!R && FuoriRete.ferma(),
    m = [
      L.map(p => p.id),
      S.people.filter(Tel.perso).length,
      Tel.aspettano().map(x => x[0]),
      mano,
      giu,
      Comando.assente(),
      FuoriRete.si(),
      !Tel.su && ora - Tel.da > 15000,
    ].join('|');
  if (R && (L.length || mano || giu) && R.end) {
    stop();
    R.att = mano ? 2 : 1;
  } else if (R?.att && !L.length && !mano && !giu) {
    // il telefono è appena arrivato: il tempo di passarlo
    if (R.att > 1 && R.rest != null) R.rest = Math.max(R.rest, 15000);
    R.att = 0;
    if (!side && !shotOn && !R.man2) play();
    aggiorna();
  }
  if (m !== mancano) {
    mancano = m;
    aggiorna();
  }
}, 1000);

/* azioni dei pulsanti */
Object.assign(ACT, {
  telSi: t => {
    const q = P(S.phones[t]?.vuole);
    if (q && !S.phones[t].pid) Tel.prende(t, q);
  },
  telNo: t => {
    const ph = S.phones[t];
    if (ph) Object.assign(ph, { vuole: null, err: 'Hanno detto di no: scrivi il tuo nome.' });
  },
  daTv: () => {
    for (const p of FuoriRete.ferma() ? conTel(presenti()) : attesi()) vero(p).senza = true;
    if (S.R) G[S.R.g].senza?.(S.R);
  },
  pausaA: () => {
    for (const p of attesi()) ACT.off(vero(p).id);
    fixup();
    finito();
  },
});
