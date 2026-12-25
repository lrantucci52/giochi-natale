// Lupus sul telefono: la carta segreta di ognuno (js/telefono/carta.js) e che cosa fare in ogni momento.
// Con la carta coperta tutti i telefoni sono uguali: guardando quello del vicino non si scopre niente. Anche la strega decide dentro la carta.
const lupOzioso = (R, k, id) => {
  // stanotte questo ruolo non ha niente da fare: la spiegazione, oppure niente se invece agisce
  const L = R.L,
    n = L.notte;
  if (k === 'mitomane' && L.mito?.id === id) return 'Sei rimasto un contadino: di notte non fai più niente.';
  const si =
    { lupo: morde(R), veggente: true, gufo: true, guardia: protegge(R), mitomane: n === 2, medium: false, strega: false }[k] ||
    false;
  if (si) return '';
  if (k === 'medium' && n > 1) return L.rogo ? 'Non devi scegliere nessuno.' : 'Al rogo non è ancora andato nessuno.';
  if (k === 'massoni' && n === 1) return 'Stanotte scopri chi è l’altro massone: lo leggi qui.';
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
      ...(S.lup.fuori !== 'sa'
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
      r.push([
        'Adesso',
        'Prima scelgono i lupi, poi tocca a te: rigira la carta quando la TV dice che è quasi mattina. Intanto tocca un nome come fanno tutti: non ha effetto.',
      ]);
    else if (no)
      r.push(['Adesso', `${no} Tocca un nome come fanno tutti: non ha effetto, serve solo a non far capire chi ha un potere.`]);
    else if (!mia) {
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
    } else
      r.push([
        'Fatto',
        {
          lupo: `Hai scelto ${name(mia)}.`,
          veggente: `${name(mia)} ${L.vis0[mia] ? 'è un lupo' : 'non è un lupo'}.`,
          guardia: `Stanotte proteggi ${mia === id ? 'te' : name(mia)}.`,
          gufo: `Domani ${name(mia)} va al ballottaggio, se è ancora in gioco.`,
          mitomane: `Hai scelto ${name(mia)}. Domattina scopri che cosa sei diventato.`,
        }[k],
      ]);
    if (k === 'guardia' && lupTel() && protegge(R) && lupVietato(R))
      r.push([
        'Stanotte non vale',
        `${lupVietato(R) === id ? 'Proteggere te' : name(lupVietato(R))}. Lo hai già scelto la notte scorsa, e due notti di fila lo stesso nome non si può.`,
      ]);
    if (k === 'lupo' && lupTel() && morde(R)) {
      const c = tuoi.filter(i => vivo(R, i) && L.sc[i]).map(i => `${name(i)} ha scelto ${name(L.sc[i])}.`);
      if (c.length) r.push(['Gli altri lupi', c.join('\n')]);
    }
  }
  if (R.s === 'strega' && k === 'strega')
    r.push([
      'Tocca a te',
      `${L.vitt ? `I lupi hanno scelto ${name(L.vitt)}.` : 'Stanotte i lupi non colpiscono nessuno.'} ${L.heal || L.pois ? 'Decidi qui, poi premi Fatto.' : 'Hai finito le pozioni.'}`,
    ]);
  if (k === 'lupo') r.push(['I lupi sono', tuoi.length ? `${names([id, ...tuoi])}` : 'Solo tu.']);
  if (k === 'massoni' && tuoi.length) r.push(['L’altro massone è', names(tuoi)]);
  const visti = k === 'veggente' ? (L.visioni[id] || []).filter(v => R.s !== 'notte' || v !== mia) : [];
  if (visti.length)
    r.push([
      R.s === 'notte' ? 'Prima avevi scoperto' : 'Finora hai scoperto',
      visti.map(v => `${name(v)}: ${L.vis0[v] ? 'è un lupo' : 'non è un lupo'}`).join('\n'),
    ]);
  if (k === 'medium' && L.notte > 1 && L.rogo && R.s !== 'rogo')
    r.push(['I morti dicono', `${name(L.rogo)} ${L.eraLupo ? 'era un lupo' : 'non era un lupo'}.`]);
  if (k === 'strega' && !L.usatoPc)
    r.push([
      'Pozioni rimaste',
      [L.heal && 'quella che salva', L.pois && 'quella che elimina'].filter(Boolean).join(' e ') || 'nessuna',
    ]);
  return r;
};
const lupMitPc = (R, id) => !lupTel() && lupPc() && R.s === 'notte' && R.L.notte === 2 && R.L.r[id] === 'mitomane' && vivo(R, id);
// la carta girata: fig la figura, p che cosa sapere adesso, es la spiegazione con l'esempio (sta sotto), atti le scelte che si fanno sulla carta
const lupCarta = (R, id) => {
  const L = R.L,
    k = L.mito?.id === id && L.mito.e === 'contadino' ? 'contadino' : L.r[id],
    x = RUOLI[k],
    inizio = R.s === 'ruoli',
    strega = R.s === 'strega' && k === 'strega' && vivo(R, id),
    // la guardia che può scegliere se stessa lo fa qui: nella pagina il suo nome non c'è, come per tutti
    me = k === 'guardia' && S.lup.io && lupTel() && R.s === 'notte' && protegge(R) && vivo(R, id) && L.prot !== id,
    // con il narratore al PC il mitomane sceglie qui, e nessun altro lo vede
    mit = lupMitPc(R, id),
    atti =
      strega && !L.st.ok
        ? stregaO(R)
        : me
          ? [['io', 'Proteggi te']]
          : mit
            ? L.vivi.filter(i => i !== id).map(i => [i, name(i)])
            : [];
  return {
    carta: 1,
    fig: k,
    l: `Squadra: ${x.sq}`,
    w: x.n,
    // con la voce «carta coperta» nella pagina: k cambia quando cambia il momento, e la carta si ricopre
    ck: `${R.id}.${L.notte}.${R.s}`,
    p:
      strega && atti.length
        ? lupAdesso(R, id).filter(y => y[0] === 'Tocca a te')
        : inizio
          ? lupAdesso(R, id).filter(y => ['I lupi sono', 'L’altro massone è'].includes(y[0]) && lupTel())
          : lupAdesso(R, id),
    // chi è fuori non deve fare più niente
    es: vivo(R, id) && [
      ['Che cosa fai', x.b],
      ['Per esempio', x.e],
      ['Vinci', `${x.v[0].toUpperCase()}${x.v.slice(1)}.`],
      ['Come sai le cose', lupTel() ? x.tel : x.narr],
    ],
    ...(atti.length
      ? { atti, my: strega ? L.st.v : mit ? [L.sc[id]].filter(Boolean) : L.sc[id] === id ? ['io'] : [], ok: 'Fatto' }
      : {}),
  };
};

// si vota a turno e non tocca a lui
const lupAttende = (R, id) => {
  const l = R.lv;
  if (!R.b?.turno) return null;
  const ora = R.b.who[0],
    fatto = id in l.v,
    prossimo = l.ord.slice(l.i + 1).find(i => votaUno(R, i)) === id;
  return {
    t: `Vota ${name(ora)}`,
    s: fatto
      ? `Hai votato ${nomeV(l.v[id])}. Guarda la TV.`
      : prossimo
        ? 'Poi tocca a te: pensa a un nome.'
        : 'La discussione è chiusa. Tra poco tocca a te.',
  };
};
// se racconta il sito, di giorno fa partire il voto (e le difese) l'admin, anche se è fuori dal gioco. Se c'è un narratore ci pensa lui
const lupAdmin = (R, id) => {
  if (!lupTel() || !R.L || Comando.admin() !== id || !Comando.puo(id)) return null;
  return R.s === 'giorno' ? [['lupV1', '', 'Si vota', 'pri']] : R.s === 'dif' ? guida(R).b : null;
};
// la schermata di ognuno, momento per momento
const lupSchermo = (R, id) => {
  const L = R.L,
    ruoli = L ? L.orig : ['lupo', 'veggente', 'contadino', ...FACOLT.filter(k => S.lup.on[k])],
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
    // se il suo è l'unico telefono, prima lo passa a chi deve guardare la carta: la guida arriva dopo
    const presta = R.s === 'ruoli' && segretoTel(R, id, 'lr', '');
    if (presta) return presta;
    return {
      v: 'guida',
      k: `g${R.id}.${R.s}.${L.notte}.${L.passo || ''}.${L.fatti.length}${L.pc ? 'pc' : ''}.${R.lv?.i || 0}.${R.b?.k || ''}.${R.d || 0}${R.end || R.rest != null ? 'p' : ''}`,
      ...guida(R),
    };
  }
  if (!R.ps.includes(id)) return attesa('Giochi dalla prossima partita', 'Guarda la TV.');
  if (R.s === 'ruoli') return segretoTel(R, id, 'lr', 'La tua carta');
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
      `${{ notte: 'Stanotte ti hanno eliminato.', rogo: 'Il villaggio ti ha mandato al rogo.', cacciatore: 'Il cacciatore ti ha portato con sé.' }[come] || ''} Non parlare più e non dire il tuo ruolo.${{ vota: ' Voti ancora i sospettati.', sa: ' Gira la carta: adesso puoi sapere tutto.' }[S.lup.fuori] || ''}`.trim(),
    );
  }
  if (R.s === 'notte') {
    if (!lupTel())
      return {
        ...attesa(`Notte ${L.notte}`, 'Chiudi gli occhi. Aprili solo quando il narratore chiama il tuo ruolo.'),
        k: `n${R.id}.${L.notte}`,
        my: lupMitPc(R, id) ? [L.sc[id]].filter(Boolean) : undefined,
      };
    const my = L.sc[id] ?? null;
    return {
      v: 'scegli',
      k: `n${R.id}.${L.notte}`,
      t: `Notte ${L.notte}`,
      s: my
        ? 'Scelta fatta. Gira la carta: c’è scritto che cosa succede.'
        : 'Gira la carta: ti dice che cosa fare. Poi ricoprila e tocca un nome.',
      nomi: 1,
      my,
      // nomi che questa persona non può scegliere: toccandoli si gira la carta, che dice perché. Da fuori non si vede
      no:
        L.r[id] === 'lupo' && morde(R)
          ? diRuolo(R, 'lupo').filter(i => i !== id)
          : L.r[id] === 'guardia' && protegge(R) && lupVietato(R)
            ? [lupVietato(R)]
            : undefined,
      fermo: my && L.r[id] === 'veggente' ? 1 : undefined, // ha già avuto la risposta: non può chiederne un'altra
      o: gente(L.vivi.filter(i => i !== id).map(P)),
    };
  }
  if (R.s === 'strega')
    return {
      v: 'attesa',
      k: `st${R.id}.${L.notte}`,
      t: 'Quasi mattina',
      s: 'Resta in silenzio e gira la carta: se devi fare qualcosa, è scritto lì.',
      my: L.r[id] === 'strega' ? L.st.v : undefined,
    };
  const sospetti = R.sos || [],
    sos = sospetti.includes(id);
  return {
    v: 'attesa',
    ...({
      segna: { t: 'È mattina', s: 'Il narratore dice chi non si sveglia.' },
      gufo: { t: 'Si vota', s: 'Il voto è chiuso. Adesso si dice chi ha scelto il gufo.' },
      alba: { t: 'Sei ancora in gioco', s: 'Se stanotte è cambiato qualcosa per te, lo leggi sulla carta.' },
      giorno: { t: 'Si discute', s: 'Ascolta, accusa, difenditi. Il voto parte per tutti insieme.' },
      dif: sos
        ? {
            t: sospetti[R.d] === id && R.end ? 'Tocca a te: difenditi!' : 'Sei al ballottaggio',
            s: 'Hai pochi secondi per convincere gli altri.',
          }
        : { t: 'Parlano i sospettati', s: `Ascolta ${names(sospetti)}: poi voti tu.` },
      v1: lupAttende(R, id) || { t: 'Si vota', s: R.cv ? 'Al tre indica chi sospetti.' : 'Guarda la TV.' },
      v2: (!R.lv?.ord.includes(id) && { t: 'Gli altri stanno votando', s: 'Sei al ballottaggio: tu non voti.' }) ||
        lupAttende(R, id) || { t: 'Si vota', s: R.cv ? 'Al tre indica chi mandare al rogo.' : 'Guarda la TV.' },
      esito: { t: 'Voto chiuso', s: 'I voti sono sulla TV.' },
      pari: R.pari && pariTel(R),
      unico: { t: sos ? 'Rogo o grazia?' : 'Si vota', s: sos ? 'Decidono gli altri.' : 'Guarda la TV.' },
      rogo: {
        t: 'Sei ancora in gioco',
        s: L.ultimo ? `Al rogo è andata una persona: ${name(L.ultimo)}.` : 'Oggi al rogo non va nessuno.',
      },
    }[R.s] || { t: 'Lupus in fabula', s: 'Guarda la TV.' }),
  };
};

Object.assign(G.lupus, {
  ruolo: (R, id) => {
    if (!R.L || ['ruoli', 'fine'].includes(R.s)) return null;
    if (!lupTel() && id === S.lup.narr)
      return {
        carta: 1,
        ck: `${R.id}.narr`,
        b: 'I ruoli di tutti',
        l: 'Solo per te',
        w: 'I ruoli di tutti',
        p: Object.keys(RUOLI)
          .map(k => [
            RUOLI[k].n,
            R.ps
              .filter(i => P(i) && R.L.r[i] === k)
              .map(i => name(i) + (vivo(R, i) ? '' : ' (fuori)'))
              .join('\n'),
          ])
          .filter(x => x[1]),
      };
    return R.ps.includes(id) ? { ...lupCarta(R, id), su: R.s === 'notte' || R.s === 'strega' } : null;
  },
  // di notte anche i telefoni sono scuri, tutti uguali
  tel: (R, id) => {
    // racconta il sito: la parità la chiude l'admin, dal telefono o dal computer
    if (R.s === 'pari' && lupTel() && Comando.admin() === id && Comando.puo(id))
      return { v: 'guida', k: `pa${R.id}.${R.L.notte}`, ...guida(R), leggi: '' };
    const s = lupSchermo(R, id);
    if (['ruoli', 'notte', 'strega'].includes(R.s)) return { ...s, notte: 1 };
    const b = s.v === 'attesa' && lupAdmin(R, id);
    return b ? { ...s, b, k: `ad${R.id}.${R.L.notte}.${R.s}.${R.d || 0}${lupTempo(R) ? 'p' : ''}` } : s;
  },
  voto: (R, id, k, v) => {
    const L = R.L;
    if (R.s === 'ruoli' && segretoVoto(R, id, k, 'lr')) return;
    if (!R.ps.includes(id) || !L) return;
    if (lupMitPc(R, id)) {
      const x = Array.isArray(v) && k === `n${R.id}.${L.notte}` && v.find(i => i !== L.sc[id] && i !== id && vivo(R, i));
      if (x) L.sc[id] = x;
      return;
    }
    if (R.s === 'notte' && lupTel() && Array.isArray(v)) {
      if (!lupCarta(R, id).atti?.length || k !== `n${R.id}.${L.notte}`) return;
      v = v.includes('io') ? id : null;
      if (!v) delete L.sc[id];
    }
    if (L.cac === id && k === 'cac' + R.id && vivo(R, v)) return ACT.cac(v);
    if (!vivo(R, id)) return;
    if (
      R.s === 'notte' &&
      lupTel() &&
      k === `n${R.id}.${L.notte}` &&
      vivo(R, v) &&
      (v !== id || (S.lup.io && L.r[id] === 'guardia' && L.prot !== id)) &&
      !(L.r[id] === 'guardia' && v === L.prot) &&
      !(L.r[id] === 'lupo' && morde(R) && eLupo(R, v)) &&
      !(L.r[id] === 'veggente' && L.sc[id])
    ) {
      L.sc[id] = v;
      if (L.r[id] === 'veggente') vede(R, id, v);
      if (L.vivi.every(i => i in L.sc)) {
        // un momento per leggere la risposta, poi la notte finisce da sola. È il tempo della partita: in pausa si ferma anche lui
        if (R.rest != null) R.rest = Math.min(R.rest, 6000);
        else if (left() > 6) clock(6);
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
