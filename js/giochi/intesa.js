// Gioco: L’intesa vincente. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/intesa.js.
G.intesa = {
  n: 'L’intesa vincente',
  sub: 'Una parola a testa',
  ic: 'link',
  c: '#0f9fb8',
  tv: 'Una parola a testa per farla indovinare al terzo.',
  how: [
    'In due vedono la parola e costruiscono una domanda, una parola a testa, alternandosi. Il terzo indovina.',
    'La parola appare solo sul telefono di chi suggerisce. Basta un telefono in due.',
    'Chi indovina ha solo un pulsante grande, lo Stop: quando la sa lo preme, il tempo si ferma e ha 3 secondi per rispondere. Se non risponde vale come sbagliata.',
    'A tempo fermo chi suggerisce segna giusta o sbagliata. Poi arriva la parola nuova e il tempo riparte da dov’era. Quando il tempo finisce si chiede dell’ultima parola.',
    'Vietato dire la parola, un suo pezzo o una sua variante: vale come sbagliata.',
    'Giusta +1, sbagliata −1, mai sotto zero. Il passo ce l’ha chi suggerisce: quanti sono lo scegliete prima. A fine partita 3 punti in classifica al terzetto migliore.',
  ],
  init: R => {
    const ok = S.teams.filter(t => team(t.id).length >= 3);
    if (ok.length > 1) R.team = fair('intesaT', ok);
    R.ps = draw('intesa', 3, R.team ? team(R.team) : here());
    R.n = 0;
    R.usc = [];
    R.skip = passiDi('intesa');
    R.rad = S.intRad ? 2 : 0;
  },
  parola: 1,
  porta: R => intesaPorta(R),
  sqPuo: 1,
  opz: () => [
    [
      'Tempo di ogni turno',
      S.sec ? 'Si ferma quando si risponde' : 'Il turno finisce quando lo fermate voi',
      seg(
        'sec',
        [
          [45, '45 s'],
          [60, '60 s'],
          [90, '90 s'],
          [0, 'Senza tempo'],
        ],
        S.sec,
      ),
    ],
    passiOpz('intesa'),
    [
      'Raddoppio',
      'Due volte per turno la parola dopo può valere doppio: +2 o −2',
      seg(
        'intRad',
        [
          [0, 'No'],
          [1, 'Sì'],
        ],
        S.intRad,
      ),
    ],
  ],
  view: R => {
    const f = intesaPorta(R);
    return R.s === 0
      ? `${cast(['Suggerisce', 'Suggerisce', 'Indovina'])}${portaView(f, '')}${btn('turno', 'Via al turno', 'pri')}${tabella('intesa')}`
      : R.ult
        ? `${ultimaView(tx(R).t, btn('hit', 'Giusta', 'ok', 1), btn('hit', 'Non indovinata', '', 0), btn('hit', 'Sbagliata', '', -1))}${R.x2 ? avviso('Questa parola vale doppio', 'star') : ''}`
        : R.s === 1
          ? `${portaView(f, '')}${count()}`
          : R.s === 2
            ? `${R.len ? time() : ''}${intesaChi(R)}${
                R.hold
                  ? `${mid(`<b>${N(R.ps[2])}</b>, rispondi!`)}<div class="clock tre" id="tre" role="timer">${intesaTre(R)}</div>${row(btn('hit', 'Giusta', 'ok', 1), btn('hit', 'Sbagliata', '', -1), R.skip ? btn('passo', passoTesto(R.skip)) : '')}${btn('riparti', ico('play') + 'Riprendi con questa parola', 'sm')}`
                  : `${btn('fermaI', 'Stop', 'pri stop')}${R.skip || intesaRad(R) ? row(R.skip ? btn('passo', passoTesto(R.skip), 'sm') : '', intesaRad(R) ? btn('raddoppia', intesaRad(R), 'sm') : '') : ''}${tel(R.ps[2]) ? '' : '<p class="rule">Per rispondere si preme Stop, anche con la barra spaziatrice</p>'}`
              }${R.prima ? mid(`La parola di prima era <b>${esc(R.prima)}</b>`, 'mu') : ''}${R.x2 ? avviso('Questa parola vale doppio', 'star') : ''}${big(punti(R.n), 'l')}${R.len ? '' : btn('fineT', 'Fine del turno', 'due2')}`
            : `${mid('Fine del turno', 'mu')}${big(punti(R.n))}${mid(`per ${NN(R.ps)}`)}${carteUscite(R.usc, TESTI.intesa, INT_ESITI, 'intC', 8)}${tabella('intesa')}${again('Prossimo terzetto')}`;
  },
  tel: (R, id) => {
    if (R.s > 2 && !R.ult) return null;
    const f = intesaPorta(R),
      [a, b, c] = R.ps;
    const radd = intesaRad(R) ? [['raddoppia', '', intesaRad(R), '']] : [];
    const passo = R.skip ? [['passo', '', passoTesto(R.skip, 1), '']] : [],
      ferma = [['fermaI', '', 'Stop', 'pri grande']];
    // a tempo finito l'ultima parola la segna chi suggeriva
    if (R.ult)
      return f?.su.includes(id)
        ? segreta(R, id, 'Tempo! L’ultima era', tx(R).t, R.x2 ? 'Indovinata in tempo? Vale doppio' : 'Indovinata in tempo?', [
            ['hit', 1, 'Giusta', 'ok'],
            ['hit', 0, 'Non indovinata', ''],
            ['hit', -1, 'Sbagliata', ''],
          ])
        : ultimaAttesa();
    // chi suggerisce: la parola e Passo. Lo Stop ce l'ha solo se chi indovina non ha un telefono suo
    if (f?.su.includes(id))
      return R.s < 2
        ? portaPassa(f, id, [a, b]) ||
            pronto(R, 'turno', '', 'Suggerisci tu', 'La parola appare qui. Una parola a testa, alternandovi.')
        : segreta(
            R,
            id,
            R.hold ? `${name(c)} risponde. Era` : 'Fai indovinare',
            tx(R).t,
            R.hold ? 'L’ha detta giusta?' : R.x2 ? 'Vale doppio' : punti(R.n),
            R.hold
              ? [['hit', 1, 'Giusta', 'ok'], ['hit', -1, 'Sbagliata', ''], ...passo]
              : [...(tel(c) && !f.su.includes(c) ? [] : ferma), ...passo, ...(tel(c) ? [] : radd)],
            tx(R).es,
          );
    if (id !== c)
      return R.ps.includes(id) ? null : attendi('Turno di ' + names(R.ps), R.s < 2 ? 'Tra poco si comincia.' : 'Non suggerite!');
    if (R.s < 2) return { v: 'attesa', t: 'Indovini tu', s: 'Quando la sai premi Stop: hai 3 secondi per rispondere.' };
    if (!R.hold)
      return {
        v: 'buzzer',
        // la stessa schermata anche quando cambia la parola: uno Stop premuto in quell’istante vale lo stesso
        k: `${R.g}${R.id}.c`,
        t: 'Indovini tu',
        s: R.x2 ? 'La sai? Premi. Questa vale doppio' : 'La sai? Premi: il tempo si ferma e rispondi',
        b: [['fermaI', '', 'Stop', 'buz'], ...radd],
        lib: 1,
      };
    return {
      ...segreta(
        R,
        id,
        R.len ? 'Il tempo è fermo, hai 3 secondi' : 'Hai 3 secondi',
        'Rispondi!',
        R.x2 ? 'Vale doppio' : '',
        [['riparti', '', 'Non la so ancora, riprendi', '']],
      ),
      k: `${R.g}${R.id}.h${R.i}`,
      lib: 1,
    };
  },
  fa: R => (R.s === 2 || R.ult) && (R.hold || R.ult ? 'dice se è giusta' : 'preme Stop per rispondere'),
  inTanti: R => (R.s === 2 || R.ult) && (R.hold || R.ult ? 'Dite se è giusta' : `<b>${N(R.ps[2])}</b> risponde con Stop`),
  suo: R => (R.s === 2 ? [[intesaPorta(R)?.su[0], '', 'fineT']] : []),
  senza: R => portaSenza(R),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      R.i = deal('intesa');
      portaTempo(R, S.sec);
      beep(880);
    } else {
      buzz();
      ACT.fineT();
      R.ult = 1; // può essere stata indovinata allo scadere
    }
  },
};

// la parola la vedono i due che suggeriscono; il telefono di chi indovina si usa solo se è l'unico
// le parole del turno, in ordine: { i: parola, e: 'si' | 'no' | 'passo' | 'tempo', x2: valeva doppio, u: l'ultima }. I punti si contano da qui, mai sotto zero
const INT_ESITI = { si: ['Giusta', 'check'], no: ['Sbagliata', 'x'], passo: ['Passo', 'chevron-right'], ...ESITO_TEMPO };
const intesaPunti = R =>
  R.usc.reduce((n, x) => (['passo', 'tempo'].includes(x.e) ? n : Math.max(0, n + (x.e === 'si' ? 1 : -1) * (x.x2 ? 2 : 1))), 0);
// a fine turno il totale sta già nella tabella: si corregge anche lì
const intesaTotale = R => {
  R.n = intesaPunti(R);
  const t = R.s === 3 && S.tab.intesa?.at(-1);
  if (t) t.n = R.n;
};
const intesaSegna = (R, e) => {
  (R.usc ||= []).push({ i: R.i, e, x2: R.x2 ? 1 : 0, u: R.ult ? 1 : 0 });
  intesaTotale(R);
};
const intesaPorta = R => porta(R.ps.slice(0, 2), [R.ps[2]]);
const intesaChi = R =>
  `<div class="chi-fa">${R.ps.map((i, k) => `<div>${av(i)}<span><b>${N(i)}</b><small>${k < 2 ? 'suggerisce' : 'indovina'}</small></span></div>`).join('')}</div>`;
// i 3 secondi per rispondere si contano davvero, ma non decidono niente: com'è andata lo dice chi suggerisce
const intesaTre = R => {
  const n = Math.ceil((R.tre - Date.now()) / 1000);
  return n > 0 ? Math.min(3, n) : 'Tempo!';
};
const intesaConta = (R, h) => {
  if (S.R !== R || R.hold !== h || R.s !== 2) return;
  const t = intesaTre(R),
    c = $('#tre');
  if (c) c.textContent = t;
  beep(t > 0 ? 620 : 320, t > 0 ? 0.12 : 0.5);
  if (t > 0) setTimeout(intesaConta, 1000, R, h);
};
// il raddoppio si chiede prima di vedere la parola: vale per la prossima
const intesaRad = R => (R.dop ? 'La prossima vale doppio' : R.rad ? `Raddoppia la prossima (${R.rad})` : '');
const intesaNuova = R => {
  R.prima = tx(R).t;
  R.x2 = R.dop;
  R.dop = 0;
  R.i = deal('intesa');
  R.da = Date.now();
  if (R.hold) ACT.riparti();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  // chi indovina vuole rispondere: il tempo si ferma finché non si segna com'è andata
  fermaI: () => {
    const R = S.R;
    if (R.g !== 'intesa' || R.s !== 2 || R.hold) return;
    R.hold = Date.now();
    R.tre = R.hold + 3000;
    stop();
    // il tempo si ferma quando ha premuto, non quando la TV lo viene a sapere
    if (R.rest != null) R.rest = Math.min(R.len * 1000, R.rest + R.hold - Buzzer.quando());
    intesaConta(R, R.hold);
  },
  hit: v => {
    const R = S.R;
    if (!R.hold && !R.ult) return;
    intesaSegna(R, +v > 0 ? 'si' : +v ? 'no' : 'tempo');
    +v > 0 ? good() : +v ? beep(180, 0.3, 'sawtooth') : beep(420, 0.08);
    if (R.ult) R.ult = 0;
    else intesaNuova(R);
  },
  passo: () => {
    const R = S.R;
    if (R.g !== 'intesa' || R.s !== 2 || !R.skip) return; // anche a tempo che corre: cambia la parola e basta
    if (Date.now() - R.da < 900) return; // l’hanno premuto in due per la stessa parola
    if (R.skip < PASSI_LIBERI) R.skip--;
    intesaSegna(R, 'passo');
    intesaNuova(R);
  },
  raddoppia: () => {
    const R = S.R;
    if (R.g !== 'intesa' || R.s !== 2 || R.hold || !intesaRad(R)) return;
    R.dop = R.dop ? 0 : 1;
    R.rad += R.dop ? -1 : 1;
  },
  // correggere una parola a fine turno: cambiano anche i punti del terzetto
  intC: k => {
    const R = S.R,
      x = R.g === 'intesa' && R.s === 3 && R.usc?.[+k];
    if (!x) return 2;
    x.e = altroEsito(INT_ESITI, x);
    intesaTotale(R);
  },
  intRad: v => {
    S.intRad = +v;
  },
  riparti: () => {
    S.R.hold = 0;
    if (!side) play();
  },
  fineT: () => {
    const R = S.R;
    R.s = 3;
    R.hold = 0;
    basta(R);
    (S.tab.intesa ||= []).push({ ids: R.ps, n: R.n });
  },
});
