// Lupus sul telefono: la carta segreta di ognuno (si legge solo tenendo premuto) e che cosa fare in ogni momento.
// Quello che si vede senza premere è uguale per tutti: guardando il telefono del vicino non si scopre niente.
const lupOzioso = (R, k, id) => {
  // stanotte questo ruolo non ha niente da fare: la spiegazione, oppure niente se invece agisce
  const L = R.L,
    n = L.notte;
  if (k === 'mitomane' && L.mito?.id === id) return 'Sei rimasto un contadino: di notte non fai più niente.';
  const si =
    { lupo: morde(R), veggente: true, gufo: true, guardia: n > 1, mitomane: n === 2, medium: false, strega: false }[k] || false;
  if (si) return '';
  if (k === 'medium' && n > 1) return L.rogo ? 'Non devi scegliere nessuno.' : 'Al rogo non è ancora andato nessuno.';
  if (k === 'massoni' && n === 1) return 'Stanotte scopri chi è l’altro massone: lo leggi qui sotto.';
  return RUOLI[k].niente;
};
// che cosa deve fare adesso e che cosa ha scoperto, riga per riga
const lupAdesso = (R, id) => {
  const L = R.L,
    k = L.r[id],
    tuoi = R.ps.filter(i => i !== id && L.r[i] === k),
    mia = L.sc[id],
    fuori = !vivo(R, id),
    r = [];
  if (fuori)
    return [
      ['Sei fuori', 'Non parlare più e non dire il tuo ruolo.'],
      ...(S.lup.fantasmi
        ? []
        : [
            [
              'Adesso puoi sapere tutto',
              R.ps
                .filter(i => P(i))
                .map(i => `${name(i)}: ${RUOLI[L.r[i]].n.toLowerCase()}`)
                .join('\n'),
            ],
          ]),
    ];
  if (L.mito?.id === id)
    r.push([
      'Che cosa sei diventato',
      {
        lupo: `Adesso sei un lupo. Da ora vinci con i lupi.`,
        veggente: 'Adesso sei un veggente. Dalla prossima notte puoi scoprire chi è un lupo.',
        contadino: 'Resti un contadino. Vinci con il villaggio.',
      }[L.mito.e],
    ]);
  else if (k === 'lupo' && L.mito?.e === 'lupo') r.push(['Novità', `C’è un lupo in più: ${name(L.mito.id)}.`]);
  if (R.s === 'notte') {
    const no = lupOzioso(R, k, id);
    if (!lupTel())
      r.push([
        'Adesso',
        no && k !== 'massoni' && k !== 'lupo' && k !== 'strega' && k !== 'medium'
          ? `${no} Tieni gli occhi chiusi.`
          : `Chiudi gli occhi. Aprili solo quando il narratore chiama ${{ lupo: 'i lupi', massoni: 'i massoni', strega: 'la strega', guardia: 'la guardia' }[k] || 'il ' + RUOLI[k].n.toLowerCase()}.`,
      ]);
    else if (k === 'strega' && morde(R) && (L.heal || L.pois))
      r.push(['Adesso', 'Prima scelgono i lupi, poi tocca a te. Intanto tocca un nome come fanno tutti: non ha effetto.']);
    else if (no)
      r.push(['Adesso', `${no} Tocca un nome come fanno tutti: non ha effetto, serve solo a non far capire chi ha un potere.`]);
    else if (!mia)
      r.push([
        'Adesso tocca il nome di',
        {
          lupo: 'chi volete eliminare stanotte.',
          veggente: 'chi vuoi controllare: ti dico subito se è un lupo.',
          guardia: 'chi vuoi proteggere stanotte.',
          gufo: 'chi domani deve finire al ballottaggio.',
          mitomane: 'chi vuoi copiare. Lo scopri domattina.',
        }[k],
      ]);
    else
      r.push([
        'Fatto',
        {
          lupo: `Hai scelto ${name(mia)}.`,
          veggente: `${name(mia)} ${L.vis0[mia] ? 'è un lupo' : 'non è un lupo'}.`,
          guardia: `Stanotte proteggi ${name(mia)}.`,
          gufo: `Domani ${name(mia)} va al ballottaggio, se è ancora in gioco.`,
          mitomane: `Hai scelto ${name(mia)}. Domattina scopri che cosa sei diventato.`,
        }[k],
      ]);
    if (k === 'lupo' && lupTel() && morde(R)) {
      const c = tuoi.filter(i => vivo(R, i) && L.sc[i]).map(i => `${name(i)} ha scelto ${name(L.sc[i])}.`);
      if (c.length) r.push(['Gli altri lupi', c.join('\n')]);
    }
  }
  if (R.s === 'strega' && k === 'strega')
    r.push([
      'Tocca a te',
      `${L.vitt ? `I lupi hanno scelto ${name(L.vitt)}.` : 'Stanotte i lupi non colpiscono nessuno.'} ${L.heal || L.pois ? 'Decidi con i pulsanti, poi premi Fatto.' : 'Hai finito le pozioni.'}`,
    ]);
  if (k === 'lupo') r.push(['I lupi sono', tuoi.length ? `${names([id, ...tuoi])}` : 'Solo tu.']);
  if (k === 'massoni' && tuoi.length) r.push(['L’altro massone è', names(tuoi)]);
  if (k === 'veggente' && L.visioni[id]?.length)
    r.push([
      'Finora hai scoperto',
      L.visioni[id].map(v => `${name(v)}: ${L.vis0[v] ? 'è un lupo' : 'non è un lupo'}`).join('\n'),
    ]);
  if (k === 'medium' && L.notte > 1 && L.rogo && R.s !== 'rogo')
    r.push(['I morti dicono', `${name(L.rogo)} ${L.eraLupo ? 'era un lupo' : 'non era un lupo'}.`]);
  if (k === 'strega')
    r.push([
      'Pozioni rimaste',
      [L.heal && 'quella che salva', L.pois && 'quella che elimina'].filter(Boolean).join(' e ') || 'nessuna',
    ]);
  return r;
};
// l squadra, w ruolo, p paragrafi [titolo, testo]. All'inizio c'è la spiegazione completa, poi quello che serve in quel momento
const lupCarta = (R, id) => {
  const L = R.L,
    k = L.mito?.id === id && L.mito.e === 'contadino' ? 'contadino' : L.r[id],
    x = RUOLI[k],
    sq = L.mito?.id === id ? RUOLI[k].sq : x.sq;
  return {
    l: `Squadra: ${sq}`,
    w: x.n,
    p:
      R.s === 'ruoli'
        ? [
            ['Chi sei', x.chi],
            ['Che cosa fai', x.fa],
            ['Come lo vieni a sapere', lupTel() ? x.tel : x.narr],
            ['Come vinci', x.vinci],
            ['Per esempio', x.es[0]],
            ...lupAdesso(R, id).filter(y => ['I lupi sono', 'L’altro massone è'].includes(y[0]) && lupTel()),
          ]
        : [...lupAdesso(R, id), ...(vivo(R, id) ? [['Il tuo ruolo', x.t]] : [])],
  };
};

Object.assign(G.lupus, {
  ruolo: (R, id) => {
    if (!R.L || ['ruoli', 'fine'].includes(R.s)) return null;
    if (!lupTel() && id === S.lup.narr)
      return {
        b: 'tutti i ruoli',
        l: 'Solo per te',
        w: '',
        p: R.ps.filter(i => P(i)).map(i => [RUOLI[R.L.r[i]].n + (vivo(R, i) ? '' : ', fuori'), name(i)]),
      };
    return R.ps.includes(id) ? { ...lupCarta(R, id), su: R.s === 'notte' || R.s === 'strega' } : null;
  },
  tel: (R, id) => {
    const L = R.L,
      ruoli = L ? L.orig : ['lupo', 'veggente', 'guardia', 'contadino', ...FACOLT.filter(k => S.lup.on[k])],
      attesa = (t, s) => ({ v: 'attesa', t, s, ruoli }),
      narra = !lupTel() && id === S.lup.narr;
    if (R.s === 'chi' || R.s === 'set')
      return attesa(
        narra && R.s === 'set' ? 'Sei il narratore' : 'Lupus in fabula',
        narra && R.s === 'set'
          ? 'Scegliete i ruoli sulla TV e premete «Avvia partita». Poi ti guido io, passo per passo.'
          : 'Tra poco ricevi il tuo ruolo qui. Intanto guarda che cosa fanno.',
      );
    if (narra) {
      if (L.pc && R.s === 'notte')
        return {
          ...attesa('Sei il narratore', 'Stai usando il computer.'),
          v: 'guida',
          k: `g${R.id}pc`,
          fai: 'Stai usando il computer.',
          b: [['lupPc', '', 'Continua da qui', 'pri']],
        };
      return {
        v: 'guida',
        k: `g${R.id}.${R.s}.${L.notte}.${L.passo || ''}.${L.fatti.length}.${R.ri || 0}.${R.d || 0}${R.end || R.rest != null ? 'p' : ''}`,
        ...guida(R),
      };
    }
    if (!R.ps.includes(id)) return attesa('Giochi dalla prossima partita', 'Guarda la TV.');
    if (R.s === 'ruoli') return { v: 'segreto', k: 'lr' + R.id, t: 'Il tuo ruolo', my: R.vis[id] || null, ...lupCarta(R, id) };
    if (R.s === 'fine') return attesa(R.vinc.includes(id) ? 'Hai vinto!' : 'Hai perso', 'Sulla TV ci sono i ruoli di tutti.');
    if (L.cac === id)
      return lupTel()
        ? {
            v: 'scegli',
            k: 'cac' + R.id,
            t: 'Chi porti con te?',
            s: 'Eri il cacciatore: scegli una persona, esce anche lei.',
            nomi: 1,
            o: gente(L.vivi.map(P)),
          }
        : attesa('Chi porti con te?', 'Eri il cacciatore: di’ un nome ad alta voce.');
    if (!vivo(R, id)) {
      const come = L.storia.find(x => x[0] === id)?.[1];
      return attesa(
        'Sei fuori',
        `${{ notte: 'Stanotte ti hanno eliminato.', rogo: 'Il villaggio ti ha mandato al rogo.', cacciatore: 'Il cacciatore ti ha portato con sé.' }[come] || ''} Non parlare più e non dire il tuo ruolo.${S.lup.fantasmi ? ' Voti ancora i sospettati.' : ' Tieni premuto qui sotto: adesso puoi sapere tutto.'}`.trim(),
      );
    }
    if (R.s === 'notte') {
      if (!lupTel()) return attesa(`Notte ${L.notte}`, 'Chiudi gli occhi. Aprili solo quando il narratore chiama il tuo ruolo.');
      const my = L.sc[id] ?? null;
      return my && L.r[id] === 'veggente'
        ? { v: 'attesa', t: `Notte ${L.notte}`, s: 'Scelta fatta. Tieni premuto per leggere che cosa succede.' }
        : {
            v: 'scegli',
            k: `n${R.id}.${L.notte}`,
            t: `Notte ${L.notte}`,
            s: my
              ? 'Scelta fatta. Tieni premuto per leggere che cosa succede.'
              : 'Prima tieni premuto: ti dice che cosa fare stanotte. Poi tocca un nome.',
            nomi: 1,
            my,
            o: gente(L.vivi.filter(i => i !== id && !(L.r[id] === 'lupo' && eLupo(R, i))).map(P)),
          };
    }
    if (R.s === 'strega')
      return L.r[id] === 'strega' && !L.st.ok && stregaO(R).length
        ? {
            v: 'scegli',
            m: 1,
            k: `st${R.id}.${L.notte}`,
            t: 'Quasi mattina',
            s: 'Tieni premuto per sapere chi è stato colpito. Ogni pozione si usa una volta sola in tutta la partita.',
            due: 1,
            my: L.st.v,
            o: stregaO(R),
            ok: 'Fatto',
          }
        : { v: 'attesa', t: 'Quasi mattina', s: 'Non devi fare niente. Resta in silenzio.' };
    const sospetti = R.sos || [],
      sos = sospetti.includes(id);
    return {
      v: 'attesa',
      ...({
        alba: { t: 'Sei ancora in gioco', s: 'Tieni premuto: se stanotte è cambiato qualcosa per te, lo leggi lì.' },
        giorno: { t: 'Si discute', s: 'Ascolta, accusa, difenditi. Tra poco si vota.' },
        dif: sos
          ? {
              t: sospetti[R.d] === id && R.end ? 'Tocca a te: difenditi!' : 'Sei al ballottaggio',
              s: 'Hai pochi secondi per convincere gli altri.',
            }
          : { t: 'Parlano i sospettati', s: `Ascolta ${names(sospetti)}: poi voti tu.` },
        v2: sos
          ? { t: 'Gli altri stanno votando', s: 'Sei al ballottaggio: tu non voti.' }
          : { t: 'Si vota', s: R.cv ? 'Al tre indica chi mandare al rogo.' : 'Guarda la TV.' },
        unico: { t: sos ? 'Rogo o grazia?' : 'Si vota', s: sos ? 'Decidono gli altri.' : 'Guarda la TV.' },
        sorte: { t: 'Decide la sorte', s: 'Guarda la TV.' },
        rogo: {
          t: 'Sei ancora in gioco',
          s: L.ultimo ? `Al rogo è andata una persona: ${name(L.ultimo)}.` : 'Oggi al rogo non va nessuno.',
        },
      }[R.s] || { t: 'Si vota', s: R.cv ? 'Al tre indica chi sospetti.' : 'Guarda la TV.' }),
    };
  },
  voto: (R, id, k, v) => {
    const L = R.L;
    if (!R.ps.includes(id) || !L) return;
    if (k === 'lr' + R.id && R.s === 'ruoli') return visto(R, id);
    if (L.cac === id && k === 'cac' + R.id && vivo(R, v)) return ACT.cac(v);
    if (!vivo(R, id)) return;
    if (
      R.s === 'notte' &&
      lupTel() &&
      k === `n${R.id}.${L.notte}` &&
      vivo(R, v) &&
      v !== id &&
      !(L.r[id] === 'veggente' && L.sc[id]) &&
      !(L.r[id] === 'lupo' && eLupo(R, v))
    ) {
      L.sc[id] = v;
      if (L.r[id] === 'veggente') vede(R, id, v);
      if (L.vivi.every(i => i in L.sc)) {
        const n = L.notte;
        // un momento per leggere la risposta, poi la notte finisce da sola
        setTimeout(() => {
          if (S.R === R && R.s === 'notte' && L.notte === n) {
            ACT.nFine();
            render({});
          }
        }, 4000);
      }
    }
    if (R.s === 'strega' && L.r[id] === 'strega' && k === `st${R.id}.${L.notte}` && Array.isArray(v)) {
      const o = stregaO(R).map(x => x[0]),
        x = v.filter(y => o.includes(y)),
        el = x.filter(y => y[0] === 'x');
      L.st.v = [...x.filter(y => y === 'salva'), ...el.slice(-1)];
    }
  },
  letto: (R, id, k) => {
    if (R.s === 'strega' && R.L.r[id] === 'strega' && k === `st${R.id}.${R.L.notte}`) R.L.st.ok = true;
  },
});
