// Gioco: Taboo. Come è fatto un gioco: vedi js/tv/partita.js. Le carte: js/testi/tabu.js, { t: parola, v: cinque vietate }.
// Uno parla, la sua squadra indovina, le altre controllano. La carta sta sul telefono di chi parla e su quelli delle altre squadre,
// mai sulla TV, nemmeno senza telefoni: in quel caso se ne collega uno (parola, js/tv/segreti.js).
// R.s: 0 chi parla, 1 conto alla rovescia, 2 si gioca, 3 le carte del turno (prima R.ult: com'è andata l'ultima), 9 fine.
// R.usc: { i: carta, e: 'si' | 'no' | 'passo' | 'tempo' }, u: 1 per l'ultima.
const tabuSquadre = () => S.teams.filter(t => team(t.id).length > 1);
const tabuPorta = R =>
  porta(
    [R.ps[0]],
    team(R.team)
      .map(p => p.id)
      .filter(i => i !== R.ps[0]),
  );
const tabuConta = (R, e) => R.usc.filter(x => x.e === e).length;
const tabuPassi = R => {
  const n = passiDi('tabu');
  return n === PASSI_LIBERI ? n : Math.max(0, n - tabuConta(R, 'passo'));
};
// come si conta: ogni Taboo dà un punto agli altri (R.loro) e con la regola della scatola anche ogni passo (R.paga), o ne toglie uno
const tabuPunti = R => tabuConta(R, 'si') - (R.loro ? 0 : tabuConta(R, 'no'));
const tabuAltri = R => (R.loro ? tabuConta(R, 'no') + (R.paga ? tabuConta(R, 'passo') : 0) : 0);
// allo spareggio i punti sono solo delle squadre che lo giocano
const tabuDel = (R, t) =>
  (R.pt[t.id] || 0) + (R.s !== 3 || !tabuGiro(R).some(x => x.id === t.id) ? 0 : t.id === R.team ? tabuPunti(R) : tabuAltri(R));
// chi gioca adesso: tutte le squadre, oppure solo quelle pari allo spareggio (R.spa: { L: squadre, q: turno da cui parte })
const tabuGiro = R => {
  const L = tabuSquadre(),
    pari = L.filter(t => R.spa?.L.includes(t.id));
  return pari.length > 1 ? pari : L;
};
const tabuTurno = R => {
  const L = tabuGiro(R);
  Object.assign(R, { team: L[(R.q - (R.spa?.q || 0)) % L.length].id, s: 0, usc: [], ult: 0, spin: 1, pre: null });
  R.ps = [fair('tabu', team(R.team))];
  R.i = deal('tabu');
};
// 0 = tutti parlano una volta, ma mai più di 6 turni a squadra
const tabuTurniSq = () => S.tabu || Math.min(6, Math.max(2, ...tabuSquadre().map(t => team(t.id).length)));
const tabuTurni = R => (R.spa ? R.spa.q + R.spa.L.length : R.tot);
const tabuK = R => `tb${R.id}.${R.q}.${R.usc.length}`;
const tabuTavola = R =>
  row(
    ...tabuSquadre().map(
      t => `<span class="chip nudo t" style="--h:${t.col}">${esc(t.name)}&ensp;<b>${tabuDel(R, t)}</b></span>`,
    ),
  );
const TABU_ESITI = { si: ['Indovinata', 'check'], no: ['Taboo', 'x'], passo: ['Passo', 'chevron-right'], ...ESITO_TEMPO };
G.tabu = {
  n: 'Taboo',
  sub: 'Cinque parole vietate',
  cerca: 'tabù tabu parole vietate gioco in scatola',
  ic: 'message-circle-off',
  c: '#d1356b',
  tv: 'Fai indovinare la parola senza dire le cinque vietate.',
  teams: 1,
  parola: 1,
  porta: R => tabuPorta(R),
  tempi: { s: 'Quanto dura un turno', L: [45, 60, 90], base: 60 },
  how: [
    'Una persona parla e la sua squadra indovina più parole possibili in {tempo}.',
    'La carta ha la parola e 5 parole vietate. La vede chi parla, e la vedono le altre squadre che controllano: se scappa una vietata premono «Taboo!».',
    'Indovinata: 1 punto a voi. Taboo: 1 punto agli altri. Il passo non costa niente. Prima di iniziare si può cambiare.',
    'Vietati anche i pezzi delle parole, i loro parenti (sposa, sposarsi), le traduzioni, i gesti, i rumori, le rime e le iniziali.',
    'Quando il tempo finisce si chiede dell’ultima carta: indovinata, non indovinata o Taboo. Poi le carte appaiono sulla TV: toccatene una per correggerla.',
    'Se alla fine siete pari, un turno di spareggio a testa. 3 punti in classifica alla squadra vincente e a ognuno dei suoi.',
  ],
  opz: () => [
    [
      'Turni per squadra',
      S.tabu ? 'Ogni volta parla una persona diversa' : 'Ognuno parla una volta, fino a 6 turni a squadra',
      seg(
        'tabuG',
        [0, 2, 3, 4, 6].map(n => [n, n || 'Tutti']),
        S.tabu,
      ),
    ],
    [
      'Taboo e passo',
      {
        loro: 'Ogni Taboo dà 1 punto alle altre squadre, il passo è gratis',
        scatola: 'Come nella scatola: Taboo e passo danno 1 punto alle altre squadre',
        meno: 'Il Taboo toglie 1 punto a voi, il passo è gratis',
      }[S.tabP],
      seg(
        'tabuP',
        [
          ['loro', 'Punto agli altri'],
          ['scatola', 'Anche il passo'],
          ['meno', '1 in meno'],
        ],
        S.tabP,
      ),
    ],
    passiOpz('tabu'),
  ],
  init: R => {
    R.pt = Object.fromEntries(tabuSquadre().map(t => [t.id, 0]));
    R.q = 0;
    R.loro = S.tabP !== 'meno';
    R.paga = S.tabP === 'scatola';
    R.tot = tabuTurniSq() * tabuSquadre().length;
    tabuTurno(R);
  },
  fa: R => (R.s === 2 || R.ult) && 'segna i punti',
  inTanti: R => (R.ult ? 'Rispondete' : R.s === 2 && 'Le altre squadre controllano'),
  view: R => {
    const f = R.s < 3 && tabuPorta(R),
      a = N(R.ps[0]),
      altri = tabuAltri(R),
      agli = altri ? mid(`${punti(altri)} agli altri`, 'mu') : '',
      turno = R.spa ? avviso('Spareggio: un turno a testa', 'swords') : mid(`Turno ${R.q + 1} di ${tabuTurni(R)}`, 'mu');
    if (R.s === 0)
      return `${R.spa ? turno : ''}${cast(['Parla'])}${R.spa ? mid('Fate parlare chi è più bravo: con «Cambia» lo scegliete voi', 'mu') : ''}${mid(`Indovina la squadra <b>${N(R.team)}</b>, le altre controllano`)}${portaView(f, '')}${here().some(p => p.team !== R.team && tel(p.id)) ? '' : mid(`Chi controlla si mette dietro a ${a} e guarda la carta da lì`, 'mu')}${btn('tabuVia', `Via, ${aParole(tempoDi('tabu'))}`, 'pri')}${tabuTavola(R)}${R.spa ? '' : turno}`;
    if (R.s === 1) return `${portaView(f, '')}${count()}`;
    if (R.s === 2) {
      const p = R.usc.at(-1),
        passi = tabuPassi(R);
      return `<div class="difronte">${volto(R.ps[0])}</div>${time()}${mid(`Indovina la squadra <b>${N(R.team)}</b>`)}${big(punti(tabuPunti(R)))}${agli}${row(btn('tabuE', 'Indovinata', 'ok', 'si'), btn('tabuE', 'Taboo!', '', 'no'), passi ? btn('tabuE', passoTesto(passi), '', 'passo') : '')}${p ? mid(`Prima era <b>${esc(TESTI.tabu[p.i].t)}</b>`, 'mu') : ''}`;
    }
    if (R.ult)
      return `${ultimaView(tx(R).t, btn('tabuE', 'Indovinata', 'ok', 'si'), btn('tabuE', 'Non indovinata', '', 'tempo'), btn('tabuE', 'Taboo!', '', 'no'))}${tabuTavola(R)}`;
    if (R.s === 3)
      return `${mid(`Tempo! Squadra ${N(R.team)}`, 'mu')}${big(punti(tabuPunti(R)))}${agli}${
        carteUscite(R.usc, TESTI.tabu, TABU_ESITI, 'tabuC', 11) || mid('Nessuna carta', 'mu')
      }${btn('tabuN', R.q + 1 < tabuTurni(R) ? 'Avanti' : 'Chi ha vinto?', 'pri')}${tabuTavola(R)}${turno}`;
    return `${mid(R.w.length > 1 ? 'Pareggio tra' : 'Vince la squadra', 'mu')}${big(NN(R.w))}${tabuTavola(R)}${again('Altra partita')}`;
  },
  tel: (R, id) => {
    if (R.s > 2 && !R.ult) return null;
    const f = tabuPorta(R),
      mia = P(id)?.team === R.team;
    if (!f) return null;
    const parla = f.su.includes(id);
    if (!parla && (mia || !T(P(id)?.team)))
      return !mia
        ? null
        : R.ult
          ? ultimaAttesa()
          : R.s === 2
            ? attendi('Indovina!', `Ascolta ${name(R.ps[0])}.`, [R.ps[0]])
            : attendi('Indovini tu', `Parla ${name(R.ps[0])}: dici tutto quello che ti viene in mente.`);
    if (R.s < 2)
      return parla
        ? portaPassa(f, id, [R.ps[0]]) ||
            pronto(R, 'tabuVia', '', 'Parli tu', 'La carta appare qui. Non puoi dire le cinque parole sotto.')
        : {
            v: 'attesa',
            t: 'Controlli tu',
            s: `Vedrai la carta di ${name(R.ps[0])}. Se dice una parola vietata premi «Taboo!».`,
          };
    const x = tx(R),
      passi = tabuPassi(R);
    return {
      v: 'parola',
      k: tabuK(R),
      t: R.ult
        ? parla
          ? 'Tempo! L’hanno indovinata?'
          : 'Tempo! Ha detto una vietata?'
        : parla
          ? 'Fai indovinare'
          : `Controlla ${name(R.ps[0])}`,
      w: x.t,
      no: x.v,
      b: parla
        ? [
            ['tabuE', 'si', 'Indovinata', 'ok'],
            ...(R.ult ? [['tabuE', 'tempo', 'Non indovinata', '']] : passi ? [['tabuE', 'passo', passoTesto(passi, 1), '']] : []),
          ]
        : [['tabuE', 'no', 'Taboo!', 'pri grande']],
      ...(parla ? {} : { lib: 1 }),
    };
  },
  mio: (R, id) => (R.s === 9 ? finita(R.w, T(id) ? id : P(id).team) : null),
  senza: R => portaSenza(R),
  end: R => {
    if (R.s === 1) {
      R.s = 2;
      portaTempo(R, tempoDi('tabu'));
      beep(880);
    } else {
      R.s = 3;
      R.ult = 1;
      buzz();
    }
  },
  pulisci: R => {
    if (!adatta(tx(R))) R.i = deal('tabu');
  },
  uscito: (R, via) => {
    if (R.s === 9) return;
    if (tabuSquadre().length < 2) return start('tabu');
    if (R.s < 3 && (via(R.ps[0]) || P(R.ps[0]).team !== R.team)) {
      basta(R);
      tabuTurno(R);
    }
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  tabuG: v => {
    S.tabu = +v;
  },
  tabuP: v => {
    S.tabP = v;
  },
  tabuVia: () => {
    if (S.R.s !== 0 || mancaTel(S.R)) return;
    S.R.s = 1;
    clock(3);
  },
  tabuE: e => {
    const R = S.R;
    if (R.g !== 'tabu' || !(R.ult ? ['si', 'no', 'tempo'] : R.s === 2 ? ['si', 'no', 'passo'] : []).includes(e)) return;
    if (e === 'passo' && !tabuPassi(R)) return;
    R.usc.push({ i: R.i, e, u: R.ult });
    if (R.ult) R.ult = 0;
    else R.i = deal('tabu');
    e === 'si' ? good() : e === 'no' ? buzz() : beep(420, 0.08);
  },
  // correggere una carta a fine turno: indovinata, taboo, passo
  tabuC: k => {
    const x = S.R.usc[+k];
    x.e = altroEsito(TABU_ESITI, x);
  },
  tabuN: () => {
    const R = S.R;
    for (const t of tabuSquadre()) R.pt[t.id] = tabuDel(R, t);
    R.q++;
    if (R.q < tabuTurni(R)) return void tabuTurno(R);
    const L = tabuGiro(R),
      m = Math.max(...L.map(t => R.pt[t.id] || 0));
    R.w = L.filter(t => (R.pt[t.id] || 0) === m).map(t => t.id);
    if (R.w.length > 1 && !R.spa) {
      R.spa = { L: R.w, q: R.q };
      return void tabuTurno(R);
    }
    give(R.w, 3);
    R.s = 9;
    vittoria();
  },
});
