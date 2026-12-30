// Partita di prova: nessun minimo di persone per guardare e provare i giochi. Se si è in pochi il tavolo si riempie con
// persone d'esempio (f: 1). Vivono solo dentro la partita: non prendono punti e spariscono appena si esce.
// Chi si aggiunge a metà prende il posto di una di loro, così la partita non si perde.
const ESEMPIO = ['Anna', 'Bruno', 'Carla', 'Dario', 'Elisa', 'Fabio', 'Gaia', 'Ugo', 'Irene', 'Leo'];
const veri = () => S.people.filter(p => !p.f);
const minimo = g => Math.max(G[g].min || 3, G[g].teams ? 4 : 0);
const provaInizia = n => {
  S.prova ||= { prima: JSON.stringify([S.tab, S.gara, S.dita]), sq: !S.teams.length };
  const liberi = ESEMPIO.filter(x => !S.people.some(p => p.name.toLowerCase() === x.toLowerCase()));
  while (presenti().length < n && liberi.length)
    S.people.push({
      id: 'p' + S.n++,
      name: liberi.shift(),
      f: 1,
      beve: false,
      pts: 0,
      shots: 0,
      off: false,
      team: S.teams.length ? smallest() : null,
      tel: null,
      av: avLibero(),
    });
};
const provaFine = () => {
  if (!S.prova) return;
  const { prima, sq } = S.prova;
  [S.tab, S.gara, S.dita] = JSON.parse(prima);
  S.people = veri();
  if (sq) {
    S.teams = [];
    S.people.forEach(p => (p.team = null));
  }
  if (S.santa?.prova) S.santa = null;
  S.prova = null;
};
// le persone d'esempio che contano ancora nella partita aperta
const provaServe = p => soloCapi() || JSON.stringify([S.R, S.santa]).includes(`"${p.id}"`);
// è arrivato qualcuno: se ora si è abbastanza la partita diventa vera, appena si può senza rovinarla
const provaVera = () => {
  if (S.view !== 'game' || !S.R || veri().filter(p => !p.off).length < minimo(S.R.g)) return;
  const finte = S.people.filter(p => p.f);
  if (S.R.s === 'prima') {
    provaFine();
    apri(S.R.g);
  } else if (finte.some(provaServe)) {
    if (S.R.s !== 0 && S.R.s !== 'set') return; // si finisce così: dalla prossima i punti contano
    provaFine();
    start(S.R.g);
  } else {
    S.people = veri();
    S.prova = null;
  }
  say('Ora siete abbastanza: da qui i punti contano');
};
// il posto da dare a chi si aggiunge: prima chi sta giocando adesso
const provaPosto = n => {
  const L = S.people.filter(p => p.f),
    p =
      L.find(x => x.name.toLowerCase() === n.toLowerCase()) || L.find(x => S.R?.ps?.includes(x.id)) || L.find(provaServe) || L[0];
  if (!p) return null;
  if (S.R?.s === 0) delete S.R.vis?.[p.id]; // il segreto lo guarda da sé
  if (S.R?.b) delete S.R.b.v[p.id];
  return p;
};
// nei voti le persone d'esempio rispondono da sole, una dopo l'altra: così si prova anche con un telefono solo
const provaVota = (R, b) => {
  if (!S.prova) return;
  b.who
    .filter(i => P(i)?.f)
    .forEach((i, k) =>
      setTimeout(
        () => {
          if (S.R?.b !== b || !P(i)?.f || i in b.v) return;
          const o = b.type === 'scegli' && opzioni(b, i),
            es = TESTI[R.g]?.[R.i]?.es || []; // non tutti i giochi hanno delle frasi
          const scrive = es[k] || `Risposta d’esempio ${k + 1}`;
          if (G[R.g].finta) votato(i, G[R.g].finta(R, i));
          else if (b.type === 'meme')
            votato(i, Scritte.riempi(fotoDi(R.foto).b, [scrive, es[k + 1] || 'e poi questo', 'e questo', 'e anche questo']));
          else if (b.tanti) votato(i, mix(o.map(x => x[0])).slice(0, b.tanti));
          else votato(i, o ? o[rnd(o.length)][0] : b.type === 'numero' ? 1 + rnd(100) : scrive);
          aggiorna();
        },
        900 + k * 700,
      ),
    );
};
// «Dai un’occhiata»: finché non ci sono due persone si guarda e basta. In ogni pagina la stessa fascia lo dice e porta
// ad aggiungere i giocatori: da lì si comincia davvero, senza azzerare niente.
// Chi è da solo in un gioco che si può fare da soli non sta guardando: gioca
const occhiata = () => veri().length < (S.view === 'game' && G[S.R?.g]?.min === 1 ? 1 : 2) && S.view !== 'entra';
const occhioView = () =>
  occhiata()
    ? `${ico('eye')}<p><b>State solo guardando</b><span>${veri().length ? 'Manca almeno un’altra persona: per ora niente punti' : 'Provate quello che volete, i punti non contano'}</span></p>${btn('inizia', ico('user-plus') + 'Giocate davvero')}`
    : '';
const provaView = g =>
  `<span class="prova">${ico('eye')}<b>Prova</b><span class="mu">Punti non segnati${g ? `, si gioca da ${minimo(g)} persone` : ''}</span></span>${btn('side', ico('user-plus') + 'Aggiungi persone', 'sm')}`;

/* azioni dei pulsanti */
Object.assign(ACT, {
  // dall’occhiata alla serata vera: la pagina dove si aggiungono i giocatori
  inizia: () => {
    side = false;
    S.aggiungi = true;
    ACT.go('entra');
  },
});
