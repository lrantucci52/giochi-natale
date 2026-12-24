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
    'Chi indovina ha solo Stop e Passo: quando la sa ferma il tempo e ha 3 secondi per rispondere.',
    'A tempo fermo chi suggerisce segna giusta o sbagliata. Poi arriva la parola nuova e il tempo riparte da dov’era.',
    'Vietato dire la parola, un suo pezzo o una sua variante: vale come sbagliata.',
    'Giusta +1, sbagliata −1, mai sotto zero. I passo li possono usare tutti e tre, ma il conto è uno solo: quanti sono lo scegliete prima. A fine partita 3 punti in classifica al terzetto migliore.',
  ],
  init: R => {
    const ok = S.teams.filter(t => team(t.id).length >= 3);
    if (ok.length > 1) R.team = fair('intesaT', ok);
    R.ps = draw('intesa', 3, R.team ? team(R.team) : here());
    R.n = 0;
    R.skip = passiDi('intesa');
  },
  parola: 1,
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
  ],
  view: R => {
    const f = intesaPorta(R);
    return R.s === 0
      ? `${cast(['Suggerisce', 'Suggerisce', 'Indovina'])}${portaView(f, `${N(R.ps[2])} si gira di spalle alla TV`)}${btn('turno', 'Via al turno', 'pri')}${tabella('intesa')}`
      : R.s === 1
        ? `${portaView(f, `<b>${N(R.ps[2])}</b>, girati!`)}${count()}`
        : R.s === 2
          ? `${R.len ? time() : ''}${f ? intesaChi(R) : card(esc(tx(R).t))}${
              R.hold
                ? `${mid(`${R.len ? 'Tempo fermo. ' : ''}<b>${N(R.ps[2])}</b>, rispondi!`)}${row(btn('hit', 'Giusta', 'ok', 1), btn('hit', 'Sbagliata', '', -1), R.skip ? btn('passo', passoTesto(R.skip)) : '')}${btn('riparti', ico('play') + 'Riprendi con questa parola', 'sm')}`
                : `${btn('fermaI', 'Stop', 'pri stop')}${R.skip ? btn('passo', passoTesto(R.skip), 'sm') : ''}<p class="rule">${f || tel(R.ps[2]) ? 'Per rispondere si preme Stop sul telefono' : 'Per rispondere si preme Stop, anche con la barra spaziatrice'}</p>`
            }${f && R.prima ? mid(`La parola di prima era <b>${esc(R.prima)}</b>`, 'mu') : ''}${big(punti(R.n), 'l')}${R.len ? '' : btn('fineT', 'Fine del turno', 'due2')}`
          : `${mid('Fine del turno', 'mu')}${big(punti(R.n))}${mid(`per ${NN(R.ps)}`)}${tabella('intesa')}${again('Prossimo terzetto')}`;
  },
  tel: (R, id) => {
    if (R.s > 2) return null;
    const f = intesaPorta(R),
      [a, b, c] = R.ps;
    const passo = R.skip ? [['passo', '', passoTesto(R.skip, 1), '']] : [],
      ferma = [['fermaI', '', 'Stop', 'pri grande']];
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
            R.hold ? 'L’ha detta giusta?' : punti(R.n),
            R.hold
              ? [['hit', 1, 'Giusta', 'ok'], ['hit', -1, 'Sbagliata', ''], ...passo]
              : [...(tel(c) && !f.su.includes(c) ? [] : ferma), ...passo],
            tx(R).es,
          );
    if (id !== c)
      return R.ps.includes(id) ? null : attendi('Turno di ' + names(R.ps), R.s < 2 ? 'Tra poco si comincia.' : 'Non suggerite!');
    if (R.s < 2) return { v: 'attesa', t: 'Indovini tu', s: 'Quando la sai premi Stop: hai 3 secondi per rispondere.' };
    return {
      ...segreta(
        R,
        id,
        R.hold ? (R.len ? 'Il tempo è fermo, hai 3 secondi' : 'Hai 3 secondi') : 'Indovini tu',
        R.hold ? 'Rispondi!' : 'La sai?',
        '',
        R.hold ? [...passo, ['riparti', '', 'Non la so ancora, riprendi', '']] : [...ferma, ...passo],
      ),
      // la stessa schermata anche quando cambia la parola: uno Stop premuto in quell’istante vale lo stesso
      k: `${R.g}${R.id}.${R.hold ? 'h' + R.i : 'c'}`,
      lib: 1,
    };
  },
  suo: R => (R.s === 2 ? [[intesaPorta(R)?.su[0], '', 'fineT']] : []),
  senza: R => portaSenza(R, intesaPorta(R)),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      R.i = deal('intesa');
      portaTempo(R, S.sec);
      beep(880);
    } else {
      buzz();
      ACT.fineT();
    }
  },
};

// la parola la vedono i due che suggeriscono; il telefono di chi indovina si usa solo se è l'unico
const intesaPorta = R => porta(R.ps.slice(0, 2), [R.ps[2]]);
const intesaChi = R =>
  `<div class="chi-fa">${R.ps.map((i, k) => `<div>${av(i)}<span><b>${N(i)}</b><small>${k < 2 ? 'suggerisce' : 'indovina'}</small></span></div>`).join('')}</div>`;
const intesaNuova = R => {
  R.prima = tx(R).t;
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
    R.hold = 1;
    stop();
    beep(520, 0.25);
  },
  hit: v => {
    const R = S.R;
    if (!R.hold) return;
    R.n = Math.max(0, R.n + +v);
    +v > 0 ? good() : beep(180, 0.3, 'sawtooth');
    intesaNuova(R);
  },
  passo: () => {
    const R = S.R;
    if (R.g !== 'intesa' || R.s !== 2 || !R.skip) return; // anche a tempo che corre: cambia la parola e basta
    if (Date.now() - R.da < 900) return; // l’hanno premuto in due per la stessa parola
    if (R.skip < PASSI_LIBERI) R.skip--;
    intesaNuova(R);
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
