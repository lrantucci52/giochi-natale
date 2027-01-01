// Gioco: Buzzer. Il tasto grande sul telefono e, in TV, l'ordine di chi ha premuto con i tempi. Le domande le fate voi, a voce.
// Come si decide chi è primo: js/tv/buzzer.js. R.s: 'gioca' si preme e si risponde, 'ok' qualcuno l'ha presa, 'fine'.
// R.pres chi fa le domande e non preme (nessuno se premono tutti), R.q quante domande, R.pt i punti.
const buzMeta = () => S.buz.p || Infinity;
// chi dice se è giusta dal telefono: chi fa la domanda, se no chi comanda
const buzGiudice = R => {
  const a = Comando.admin(),
    c = R.pres || (!R.capi && here().some(p => p.id === a) && a);
  return c && attivo(P(c)) ? c : null;
};
// lo studio: in fondo alla TV ognuno sta al suo leggio (js/tv/platea.js), coi punti scritti davanti
const buzStudio = () => innerWidth >= 1000 && presenti().length < 15;
const buzNuova = R => {
  R.q++;
  R.vince = null;
  if (R.pres && S.buz.m === 'turno' && R.q > 1) R.pres = fair('buzzer', here());
  R.s = 'gioca';
  Buzzer.apri(R);
};
G.buzzer = {
  n: 'Buzzer',
  min: 2,
  sub: 'Chi preme per primo',
  cerca: 'pulsante pulsantone prenotazione prenotarsi campanello quiz domande veloce primo',
  ic: 'zap',
  c: '#d4322c',
  tv: 'Fate una domanda a voce: chi la sa preme.',
  telefoni: 1,
  pc: 1,
  squadre: 2,
  how: [
    'Ognuno ha un pulsante grande sul telefono. Uno di voi fa una domanda a voce, su quello che volete: chi la sa preme.',
    'Sulla TV appare l’ordine: chi ha premuto per primo e quanto dopo sono arrivati gli altri. Conta quando si tocca, non la velocità della rete.',
    'Il primo risponde a voce. Se è giusta prende 1 punto, se sbaglia tocca al secondo, poi al terzo.',
    'Chi non ha ancora premuto può farlo anche mentre un altro risponde: si mette in coda. Chi sbaglia aspetta la domanda dopo.',
    'Chi non ha il telefono alza la mano: si tocca il suo nome sulla TV.',
    'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
  ],
  buz: {
    vale: R => R.s === 'gioca',
    chi: R =>
      here()
        .map(p => p.id)
        .filter(i => i !== R.pres),
  },
  opz: () => [
    ...(capiVa('buzzer')
      ? []
      : [
          [
            'Chi fa le domande',
            {
              tutti: 'Chi vuole: il pulsante ce l’hanno tutti',
              turno: 'Una a testa. Chi la fa non preme e dice se è giusta',
              fisso: 'Sempre la stessa persona. Non preme e dice se è giusta',
            }[S.buz.m],
            seg(
              'buzM',
              [
                ['tutti', 'Chi vuole'],
                ['turno', 'A turno'],
                ['fisso', 'Sempre lo stesso'],
              ],
              S.buz.m,
            ),
          ],
        ]),
    [
      'Si vince a',
      S.buz.p ? `Il primo che arriva a ${punti(S.buz.p)}` : 'Finite voi quando volete',
      seg(
        'buzP',
        [
          [5, 5],
          [10, 10],
          [0, 'Senza limite'],
        ],
        S.buz.p,
      ),
    ],
  ],
  init: R => {
    const a = Comando.admin();
    Object.assign(R, { q: 0, pt: {}, pres: null });
    if (!R.capi && S.buz.m !== 'tutti') R.pres = S.buz.m === 'fisso' && here().some(p => p.id === a) ? a : fair('buzzer', here());
    here().forEach(p => p.id !== R.pres && segnaP(R, p.id, 0));
    buzNuova(R);
  },
  // chi ha premuto ha la luce accesa col suo numero, chi ha sbagliato ce l'ha spenta
  platea: (R, id) => {
    if (R.s === 'fine') return null;
    if (id === R.pres) return { posa: 'indica', c: 'ora' };
    const k = R.bz.L.findIndex(x => x.id === id),
      x = R.bz.L[k],
      tocca = Buzzer.ora(R)?.id === id,
      vinto = R.s === 'ok' && R.vince === id;
    return {
      posa: vinto ? 'esulta' : x?.x ? 'triste' : tocca ? 'indica' : 'fermo',
      bocca: vinto ? 'ride' : x?.x ? 'boh' : undefined,
      c: vinto ? 'preso ora' : tocca ? 'ora' : '',
      // chi non ha il telefono alza la mano, e si tocca la sua figura
      ...(R.s === 'gioca' && Buzzer.aperto(R) && Buzzer.senza(R).includes(id) ? { a: 'bzT' } : {}),
      davanti: `<span class="leggio ${x && R.bz.st !== 'racc' ? (x.x ? 'no' : 'su') : ''}"><i>${x && R.bz.st !== 'racc' ? k + 1 : ''}</i><b>${R.pt[id] || 0}</b></span>`,
    };
  },
  view: R => {
    if (R.s === 'fine') return garaFine(R);
    if (R.cambio) return `${big('Chi fa le domande?', 'l')}${pick(here(), 'buzCc', [R.pres])}${btn('buzC', 'Lascia così', 'sm')}`;
    const x = Buzzer.ora(R),
      z = R.bz,
      chi = R.pres
        ? `<div class="bzchi"><span class="mu">Domanda ${R.q}, la fa</span>${tag(R.pres)}</div>`
        : mid(`Domanda ${R.q}`, 'mu'),
      piu = altro(
        R.pres && R.s === 'gioca' ? btn('buzC', 'Cambia chi fa le domande', 'sm') : '',
        ripBtn(),
        btn('buzX', 'Finiamo qui', 'sm'),
      );
    if (R.s === 'ok')
      return `${big(`Punto a ${N(R.vince)}`, 'l')}${Buzzer.fila(R, 3, true)}${buzStudio() ? '' : graduatoria(R, 12, { [R.vince]: 1 })}${row(btn('buzN', 'Prossima domanda', 'pri'), piu)}`;
    if (x) {
      const poi = Buzzer.coda(R)[0];
      return `${chi}<div class="bzprimo">${volto(x.id)}${mid(z.i ? 'Adesso tocca a te!' : 'Hai premuto per primo: rispondi!')}</div>${Buzzer.fila(R, buzStudio() ? 4 : 8, buzStudio())}${row(btn('buzG', 'Giusta', 'ok', 1), btn('buzG', poi ? `Sbagliata, tocca a ${N(poi.id)}` : 'Sbagliata', '', 0), piu)}`;
    }
    return `${chi}${big(z.L.length ? 'Chi la sa? Premete!' : 'Chi la sa preme!')}<div class="bzscena ${z.st === 'racc' ? 'giu' : ''} ${Buzzer.senza(R).length > 7 || z.L.length ? 'bassa' : ''}" aria-hidden="true">${figura('buzzer')}</div>${
      z.L.length
        ? Buzzer.fila(R)
        : R.q === 1
          ? mid(R.pres ? `${N(R.pres)}, fai una domanda a voce` : 'Fate una domanda a voce', 'mu bzdire')
          : ''
    }${Buzzer.nomi(R)}${row(btn('buzS', 'Nessuno la sa, un’altra', 'sm'), piu)}`;
  },
  tel: (R, id) => {
    if (R.s === 'fine') return { v: 'attesa', t: id === R.pres ? 'Partita finita.' : miaPosizione(R, id), s: 'Guarda la TV.' };
    const g = buzGiudice(R) === id,
      admin = Comando.admin() === id && !R.pres,
      x = Buzzer.ora(R);
    if (R.s === 'ok')
      return {
        v: 'attesa',
        t: R.vince === id ? 'Punto tuo!' : `Punto a ${name(R.vince)}`,
        s: id === R.pres ? 'Quando sei pronto, un’altra domanda.' : miaPosizione(R, id),
        ...(g && !admin && Comando.admin() !== id
          ? { k: `${R.bz.k}ok`, lib: 1, b: [['buzN', '', 'Prossima domanda', 'pri']] }
          : {}),
      };
    const giudizi = [
      ['buzG', 1, 'Giusta', 'ok'],
      ['buzG', 0, Buzzer.coda(R).length ? 'Sbagliata, il prossimo' : 'Sbagliata', ''],
    ];
    if (id === R.pres)
      return {
        v: 'parola',
        k: `${R.bz.k}.${x ? x.id : ''}`,
        t: x ? 'Risponde' : 'Fai tu la domanda, a voce',
        w: x ? name(x.id) : 'Chi la sa preme',
        s: x ? 'L’ha detta giusta?' : Buzzer.gia(R, id) ? '' : 'Tu non hai il pulsante: decidi se la risposta è giusta.',
        b: x ? giudizi : [['buzS', '', 'Nessuno la sa, un’altra', '']],
        lib: 1,
      };
    return Buzzer.tel(R, id, {
      t: `Domanda ${R.q}`,
      ...(g && x ? { b: giudizi } : {}),
    });
  },
  // senza TV: l'ordine con i tempi. I punti li aggiunge js/tv/tavola.js
  tavola: R => (R.s === 'fine' || R.cambio ? null : Buzzer.tavola(R)),
  fa: R => R.s === 'gioca' && Buzzer.ora(R) && 'dice se è giusta',
  uscito: (R, via) => {
    if (R.s === 'fine') return;
    if (R.pres && via(R.pres)) R.pres = here().length > 2 ? fair('buzzer', here()) : null;
    if (R.s === 'gioca') Buzzer.uscito(R, via);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  buzM: v => {
    S.buz.m = v;
  },
  buzP: v => {
    S.buz.p = +v;
  },
  buzG: v => {
    const R = S.R,
      x = R.g === 'buzzer' && R.s === 'gioca' && Buzzer.ora(R);
    if (!x) return;
    ripensabile(R);
    if (!+v) {
      buzz();
      Buzzer.sbaglia(R);
      // hanno provato tutti: si passa a un'altra domanda
      if (Buzzer.finiti(R)) {
        ripBasta();
        say('Non l’ha presa nessuno');
        buzNuova(R);
      }
      return;
    }
    Buzzer.chiudi(R);
    R.vince = x.id;
    segnaP(R, x.id, 1);
    R.s = 'ok';
    good();
  },
  buzN: () => {
    const R = S.R;
    if (R.g !== 'buzzer' || R.s !== 'ok') return;
    ripBasta();
    if (R.pt[R.vince] >= buzMeta()) return premia(R);
    buzNuova(R);
  },
  buzS: () => {
    const R = S.R;
    if (R.g !== 'buzzer' || R.s !== 'gioca' || Buzzer.ora(R)) return;
    ripBasta();
    buzNuova(R);
  },
  buzX: () => {
    ripBasta();
    Buzzer.chiudi(S.R);
    premia(S.R);
  },
  buzC: () => {
    S.R.cambio = !S.R.cambio;
  },
  // cambia chi fa la domanda: chi aveva già premuto non conta più, si riparte
  buzCc: v => {
    const R = S.R;
    if (R.g !== 'buzzer' || !here().some(p => p.id === v)) return;
    R.cambio = 0;
    if (R.pres === v) return;
    R.pres = v;
    R.s = 'gioca';
    ripBasta();
    Buzzer.apri(R);
  },
});
