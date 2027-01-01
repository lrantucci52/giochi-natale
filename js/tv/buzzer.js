/* IL BUZZER: chi preme per primo, davvero. Lo usano il gioco «Buzzer» e tutti i giochi dove ci si prenota.
   Non vince chi ha la rete più veloce. Ogni telefono sa di quanto il suo orologio è diverso da quello della TV (js/telefono/buzzer.js) e
   manda l'ora in cui il dito ha toccato. Quando arriva il primo tocco la TV chiede agli altri telefoni «hai premuto?» e aspetta che
   rispondano, al massimo ATTESA millesimi: poi mette in ordine per ora e dice chi è stato. Da lì l'ordine di chi è già stato chiamato
   non cambia più; gli altri restano in coda, e se il primo sbaglia tocca al secondo.
   R.bz = { k chiave del giro, da quando è aperto, e epoca, st, i chi risponde adesso (posto in L), L: [{ id, p persona, o ora, x 1 ha sbagliato }] }
   st: 'su' si può premere, 'racc' un attimo per sentire tutti, 'chi' qualcuno risponde, 'fine'.
   Il gioco dice G[g].buz = { vale: R => adesso si preme, chi: R => chi può premere, lato: (R, id) => per chi preme quella persona, primo: (R, x) => tocca a x,
   tv: R => l'azione dei nomi da toccare sulla TV, se non sono quelli di Buzzer.nomi }. */
const Buzzer = {
  ATTESA: 900,
  MUTO: 7000, // un telefono che tace da più di così non si aspetta
  aspetta: null, // { k, chi: i telefoni che non hanno ancora risposto, t }
  apri(R) {
    R.bzn = (R.bzn || 0) + 1;
    const z = (R.bz = { k: `bz${R.id}.${R.bzn}`, da: Date.now(), e: S.epoca, st: 'su', i: -1, L: [] });
    Buzzer.aspetta = null;
    // in prova premono anche le persone d'esempio
    if (S.prova)
      for (const id of Buzzer.puo(R))
        if (P(id)?.f && Math.random() < 0.6)
          setTimeout(() => S.R === R && R.bz === z && !inPausa() && Buzzer.tocca(R, id), 2500 + Math.random() * 6000);
  },
  puo: R => G[R.g].buz.chi?.(R) || here().map(p => p.id),
  lato: (R, id) => (G[R.g].buz.lato ? G[R.g].buz.lato(R, id) : id),
  // vale: R => il gioco è nel momento in cui si preme
  aperto: R => !!R?.bz && ['su', 'racc', 'chi'].includes(R.bz.st) && (G[R.g].buz?.vale(R) ?? false),
  // chi risponde adesso
  ora: R => (Buzzer.aperto(R) && R.bz.st === 'chi' && R.bz.L[R.bz.i]) || null,
  // chi viene dopo, in ordine
  coda: R => R.bz.L.slice(R.bz.i + 1),
  gia: (R, id) => R.bz.L.find(x => x.id === id),
  // per chi preme questo telefono, o niente se adesso non può
  chi(R, tid) {
    const p = P(S.phones[tid]?.pid);
    if (!p || p.off) return null;
    const g = latoId(p),
      id = g && Buzzer.lato(R, g);
    return id && Buzzer.puo(R).includes(id) ? [id, p.id] : null;
  },
  // dai telefoni: un tocco { k, o: ora della TV }, oppure «non ho premuto» { k, n: 1 }
  arriva(tid, m) {
    const R = S.view === 'game' && S.R;
    if (!R || m.k !== R.bz?.k || !Buzzer.aperto(R)) return;
    if (!m.n) {
      if (inPausa()) return;
      const x = Buzzer.chi(R, tid);
      if (x) Buzzer.metti(R, x[0], x[1], m.o);
    }
    Buzzer.sentito(R, tid);
  },
  // dalla TV, per chi non ha il telefono
  tocca(R, id) {
    if (Buzzer.aperto(R) && Buzzer.puo(R).includes(id)) Buzzer.metti(R, id, id);
  },
  metti(R, id, p, quando) {
    const z = R.bz,
      adesso = Date.now();
    // la partita è passata a un altro telefono: il suo orologio non è quello di prima
    if (z.e !== S.epoca) Object.assign(z, { e: S.epoca, da: 0 });
    const o = Number.isFinite(quando) ? Math.min(adesso, Math.max(z.da, quando)) : adesso,
      k = z.L.findIndex(x => x.id === id),
      fissi = z.i + 1;
    if (k >= 0) {
      // due compagni di squadra: vale il più veloce, finché non sono stati chiamati
      if (k < fissi || o >= z.L[k].o) return;
      Object.assign(z.L[k], { o, p });
    } else z.L.push({ id, p, o });
    z.L = [...z.L.slice(0, fissi), ...z.L.slice(fissi).sort((a, b) => a.o - b.o)];
    if (z.st === 'su') Buzzer.raccogli(R);
    save();
    aggiorna();
  },
  raccogli(R) {
    const z = R.bz,
      chi = new Set();
    z.st = 'racc';
    z.fine = Date.now() + Buzzer.ATTESA;
    for (const t in Tel.live)
      if (Date.now() - Tel.live[t].last < Buzzer.MUTO && Buzzer.chi(R, t)) {
        chi.add(t);
        Tel.nota(t, { bu: z.k });
      }
    clearTimeout(Buzzer.aspetta?.t);
    Buzzer.aspetta = { k: z.k, chi };
    Buzzer.scade(R, z, Buzzer.ATTESA);
    if (!chi.size) Buzzer.chiama(R, z);
  },
  // se questa pagina è rimasta bloccata (TV lenta) il tempo scade prima di leggere le risposte già arrivate: si aspetta ancora un attimo
  scade(R, z, ms, volte = 0) {
    const fine = Date.now() + ms;
    Buzzer.aspetta.t = setTimeout(() => {
      if (S.R !== R || Buzzer.aspetta?.k !== z.k) return;
      if (Date.now() - fine > 150 && volte < 4) Buzzer.scade(R, z, 250, volte + 1);
      else Buzzer.chiama(R, z);
    }, ms);
  },
  sentito(R, tid) {
    const a = Buzzer.aspetta;
    if (a?.k !== R.bz.k || R.bz.st !== 'racc') return;
    a.chi.delete(tid);
    if (!a.chi.size) Buzzer.chiama(R, R.bz);
  },
  // tocca al prossimo della coda. Chi intanto è andato via si salta
  chiama(R, z = R.bz) {
    if (R.bz !== z || z.st !== 'racc' || !Buzzer.aperto(R)) return;
    clearTimeout(Buzzer.aspetta?.t);
    Buzzer.avanti(R);
    aggiorna();
  },
  avanti(R) {
    const z = R.bz,
      puo = Buzzer.puo(R);
    while (z.L[z.i + 1] && !puo.includes(z.L[z.i + 1].id)) z.L[++z.i].x = 1;
    if (!z.L[z.i + 1]) {
      z.st = 'su';
      return false;
    }
    z.i++;
    z.st = 'chi';
    Buzzer.suono();
    G[R.g].buz.primo?.(R, z.L[z.i]);
    return true;
  },
  // quello che rispondeva ha sbagliato: vero se c'è già un altro in coda. Se no il buzzer resta aperto per chi non ha ancora provato
  sbaglia(R) {
    const x = Buzzer.ora(R);
    if (!x) return false;
    x.x = 1;
    return Buzzer.avanti(R);
  },
  // hanno provato tutti
  finiti: R => Buzzer.puo(R).every(i => Buzzer.gia(R, i)?.x),
  chiudi(R) {
    if (R.bz) R.bz.st = 'fine';
  },
  // qualcuno è andato via: se rispondeva lui si passa al prossimo
  uscito(R, via) {
    const x = Buzzer.ora(R);
    if (x && (via(x.id) || !Buzzer.puo(R).includes(x.id))) Buzzer.sbaglia(R);
  },
  suono: () => {
    beep(196, 0.32, 'square', 0.2);
    beep(294, 0.42, 'sawtooth', 0.16, 0.02);
  },
  // quanto dopo il primo
  dopo(R, x) {
    const s = Math.max(0, x.o - R.bz.L[0].o) / 1000;
    return `+${s.toFixed(s < 10 ? 2 : 0).replace('.', ',')} s`;
  },
  // l'ordine, sulla TV. n: quanti se ne vedono; stretta: su una riga, dove c'è già una domanda da leggere
  fila(R, n = 8, stretta = false) {
    const z = R.bz;
    if (!z?.L.length || z.st === 'racc') return '';
    const L = z.L.slice(0, n),
      resto = z.L.length - L.length;
    return `<ol class="bzfila ${stretta ? 'stretta' : L.length > 4 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map(
      (x, k) =>
        `<li class="${k === z.i && z.st !== 'su' ? 'ora' : ''} ${x.x ? 'no' : ''}" style="--k:${k}"><b>${k + 1}</b>${av(x.id)}<span>${N(x.id)}</span><i>${x.x ? ico('x') : ''}${k ? Buzzer.dopo(R, x) : 'primo'}</i></li>`,
    ).join(
      '',
    )}${stretta && resto ? `<li><span>e altri ${resto}</span></li>` : ''}</ol>${resto && !stretta ? mid(resto === 1 ? 'E un altro' : `E altri ${resto}`, 'mu') : ''}`;
  },
  // dove c'è una domanda da leggere: chi risponde e l'ordine, in poco spazio
  striscia: (R, testo) => {
    const x = Buzzer.ora(R);
    return `${x ? `<div class="bzora">${av(x.id)}<b>${N(x.id)}</b><span>${testo}</span></div>` : ''}${R.bz.L.length > 1 || !x ? Buzzer.fila(R, 5, true) : ''}`;
  },
  // lo stesso ordine per i telefoni, senza TV
  tavola: R =>
    R.bz?.L.length && R.bz.st !== 'racc'
      ? [
          [
            'righe',
            R.bz.L.slice(0, 8).map((x, k) => [
              Tavola.faccia(x.id),
              x.x ? 'ha sbagliato' : k ? Buzzer.dopo(R, x) : 'primo',
              R.bz.st === 'chi' && k === R.bz.i ? 2 : 0,
            ]),
          ],
        ]
      : [],
  // per chi gioca senza telefono: si tocca il nome sulla TV
  // anche chi divide il telefono con un altro: intanto che se lo passano, alza la mano
  divide: id => !!S.phones[P(id)?.tel]?.con,
  aVoce: id => !P(id)?.f && (!attivo(P(id)) || Buzzer.divide(id)),
  senza: R => Buzzer.puo(R).filter(i => !P(i)?.f && (!tel(i) || Buzzer.divide(i)) && !Buzzer.gia(R, i)),
  nomi(R) {
    const L = Buzzer.senza(R);
    return L.length && Buzzer.aperto(R)
      ? `${mid('Chi non ha il telefono alza la mano: toccate il nome', 'mu')}<div class="row bznomi ${L.length > 14 ? 'many' : ''}">${L.map(i => chip(i, 'bzT', false)).join('')}</div>`
      : '';
  },
  // la schermata del telefono. x: quello che ci mette il gioco (t titolo, w domanda, b altri tasti)
  tel(R, id, x = {}) {
    const z = R.bz,
      io = Buzzer.lato(R, id),
      e = Buzzer.gia(R, io),
      ora = Buzzer.ora(R),
      lui = ora && name(ora.id),
      davanti = e ? z.L.slice(z.i + (z.st === 'chi' ? 0 : 1), z.L.indexOf(e)).length : 0;
    return {
      v: 'buzzer',
      k: z.k,
      lib: 1,
      my: e ? 1 : null,
      st:
        !Buzzer.puo(R).includes(io) || z.st === 'fine'
          ? 'no'
          : !e
            ? 'su'
            : e.x
              ? 'no'
              : z.st === 'racc'
                ? 'preso'
                : e === ora
                  ? 'io'
                  : 'fila',
      ...(e && z.st !== 'racc' ? { n: z.L.indexOf(e) + 1, q: e === z.L[0] ? '' : Buzzer.dopo(R, e) } : {}),
      s: !e
        ? lui
          ? `Risponde ${lui}. Se la sai premi: sei il prossimo se sbaglia.`
          : ''
        : e.x
          ? lui
            ? `Risponde ${lui}.`
            : 'Adesso provano gli altri.'
          : e === ora
            ? 'Rispondi a voce!'
            : lui
              ? davanti > 1
                ? `Risponde ${lui}. Prima di te ce ne sono ${davanti}.`
                : `Risponde ${lui}. Se sbaglia tocca a te.`
              : '',
      ...x,
    };
  },
  // quando è stato premuto davvero il tasto di un comando (lo Stop dell'Intesa): lo dice il telefono, con un limite
  premuto: 0,
  quando: (max = 1500) => Math.min(Date.now(), Math.max(Date.now() - max, Buzzer.premuto || Date.now())),
};
// se la pagina si ricarica proprio mentre si aspettano i telefoni, l'attesa finisce lo stesso
setInterval(() => {
  const z = S.view === 'game' && S.R?.bz;
  if (z && z.st === 'racc' && Math.abs(z.fine - Date.now()) > Buzzer.ATTESA + 300) Buzzer.chiama(S.R);
}, 700);

/* azioni dei pulsanti */
Object.assign(ACT, {
  bzT: id => Buzzer.tocca(S.R, id),
});
