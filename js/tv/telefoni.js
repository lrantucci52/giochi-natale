// Dialogo con i telefoni: che cosa vede ognuno e che cosa manda.
const indirizzo = () => new URL('t.html', location.href.split(/[?#]/)[0]).href + (Tel.prova || '') + '#' + S.net.codice;
let qrFatto = ['', ''];
const qr = () => {
  const u = indirizzo();
  if (qrFatto[0] === u) return qrFatto[1]; // si calcola una volta sola
  const q = qrcode(0, 'M');
  q.addData(u);
  q.make();
  qrFatto = [
    u,
    `<div class="qr" role="img" aria-label="QR code per collegare il telefono">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>`,
  ];
  return qrFatto[1];
};
const codice = () =>
  `<b class="codice" style="letter-spacing:.08em;font-variant-numeric:tabular-nums">${S.net.codice.slice(0, 4)} ${S.net.codice.slice(4)}</b>`;
const telStato = () =>
  !Rete.pronta || !S.net
    ? 'I telefoni non sono disponibili qui: si gioca lo stesso, tutto sulla TV.'
    : Tel.su
      ? ''
      : Date.now() - Tel.da < 15000
        ? 'Mi collego alla rete dei telefoni…'
        : 'Non riesco a collegarmi: guardate se questo schermo è su internet. Continuo a provare da solo.';
const TURNI = ['sintonia', 'leggi', 'catego', 'mira', 'tris', 'tavoliere', 'tabellone', 'mano', 'bj', 'poker']; // schermate che ha solo chi è di turno
// un errore con un telefono non deve fermare gli altri: si segna e si va avanti
const prova = f => {
  try {
    return f();
  } catch (e) {
    setTimeout(() => {
      throw e;
    });
  }
};
const Tel = {
  su: 0,
  da: Date.now(), // da quando il collegamento è nello stato di adesso
  pazienza: 25000, // un telefono che non si fa sentire per questo tempo è scollegato (dà un segno ogni 5 secondi)
  live: {},
  r: null,
  prova: '',
  async avvia() {
    if (!Rete.pronta) return;
    Tel.r?.chiudi();
    Tel.live = {};
    Tel.su = 0;
    Tel.da = Date.now();
    S.net ||= { codice: SOLO ? location.hash.slice(1) : OCCHIO ? top.Inizio.codice : Rete.caso(8), ...(await Rete.nuoveChiavi()) };
    save();
    Tel.r = await Rete.collega(S.net.codice, ['tv'], Tel.arriva, (n, perche) => {
      const v = !!n !== !!Tel.su;
      Tel.su = n;
      if (!v) return;
      if (!n) Registro.segna(`TV: nessun server risponde (${perche})`);
      else if (Tel.giaSu) Registro.segna(`TV: di nuovo collegata dopo ${Registro.durata(Date.now() - Tel.da)}`);
      Tel.giaSu = true;
      Tel.da = Date.now();
      if (n) Tel.saluta();
      aggiorna();
    });
  },
  vivo: (tid, pub) => (Tel.live[tid] ||= { seq: 0, da: 0, js: '', ack: 0, last: 0, key: Rete.coppia(S.net.priv, pub) }),
  // la TV si è appena collegata (o ricaricata): a chi gioca manda subito la sua schermata, senza aspettare che si faccia sentire
  saluta() {
    for (const [t, ph] of Object.entries(S.phones))
      if (!ph.finto && (P(ph.pid) || SOLO)) {
        Tel.vivo(t, ph.pub);
        Tel.invia(t);
      }
  },
  provato: 0,
  sveglia() {
    Tel.provato = Date.now();
    Tel.r?.sveglia();
  },
  // vero se il telefono di questa persona non risponde (schermo spento, chiuso, senza rete)
  muto: (p, ms) => !p.finto && Date.now() - Math.max(Tel.su ? Tel.live[p.tel]?.last || 0 : 0, Tel.da) > ms,
  // il suo posto è libero: non ha il telefono, o quello che ha tace già da due segni di vita
  libero: p => !p.tel || Tel.muto(p, 11000),
  perso: p => !!p.tel && Tel.muto(p, Tel.pazienza),
  async arriva(o) {
    const ora = Date.now(); // quando è arrivato, prima di aprirlo: serve all'orologio del buzzer
    if (typeof o.id !== 'string' || !/^[A-Z0-9]{12}$/.test(o.id) || typeof o.pub !== 'string') return;
    let ph = S.phones[o.id];
    if (!ph) {
      const L = Object.keys(S.phones);
      // chi ha aperto la pagina e se n'è andato senza entrare non occupa il posto di un altro
      if (L.length > 80)
        for (const t of L)
          if (!S.phones[t].pid && Date.now() - (Tel.live[t]?.last || 0) > 60000) {
            delete S.phones[t];
            delete Tel.live[t];
          }
      if (Object.keys(S.phones).length > 80) return;
      ph = S.phones[o.id] = { pub: o.pub, pid: null, q: 0 };
    }
    if (ph.pub !== o.pub) return;
    if (OCCHIO && !ph.pid) occhioEntra(o.id, ph);
    const l = Tel.vivo(o.id, ph.pub);
    l.last = Date.now();
    const torna = P(ph.pid);
    if (torna) ritorna(torna);
    if (torna?.senza) {
      torna.senza = false; // il telefono è tornato: si ricomincia a usarlo
      aggiorna();
    }
    l.ack = +o.a || 0;
    // il telefono è più avanti di noi: la TV si è riaperta con l'orologio indietro. Senza ripartire da lì scarterebbe tutto
    if (l.ack > l.seq) l.js = '';
    if (o.b) {
      let m;
      try {
        m = await Rete.apri(await l.key, Rete.un64(o.b));
      } catch {
        return;
      }
      if (!m || typeof m !== 'object') return;
      // il disegno e la lancetta di Sintonia sono un fiume di messaggi: non passano dal salvataggio e non ridisegnano la pagina
      if (m.t === 'vi') return SOLO && Casa.arriva(o.id, m);
      if (m.t === 'dis') return Quadro.arriva(o.id, m);
      if (m.t === 'disda') return SOLO && Viva.manca(o.id, m);
      if (m.t === 're') return Reazioni.arriva(o.id, m);
      if (m.t === 'mir') return Pedana.arriva(o.id, m);
      if (m.t === 'let') return letViva(o.id, m);
      if (m.t === 'lan') return Lancetta.arriva(o.id, m);
      if (m.t === 'oro') {
        if (!ph.con !== !m.c) {
          ph.con = m.c ? 1 : 0;
          aggiorna();
        }
        return Number.isFinite(m.a) && Tel.nota(o.id, { oro: [m.a, ora, Date.now()] });
      }
      if (m.t === 'buz') return Buzzer.arriva(o.id, m);
      if (m.t === 'rtc') return (S.R?.g === 'sintonia' ? Lancetta : Quadro).offerta(o.id, m);
      if (m.q > ph.q && S.phones[o.id] === ph) {
        ph.q = m.q;
        const prima = SOLO && Viva.stato();
        Tel.fai(o.id, ph, m);
        if (SOLO) Viva.avvisa(prima === Viva.stato() ? [o.id] : undefined);
        save(); // subito: la conferma al telefono parte adesso
        aggiorna();
      }
      // conferma del comando: di solito viaggia con la schermata nuova, se no parte da sola
      l.conf = true;
      setTimeout(() => l.conf && Tel.invia(o.id), 150);
    }
    Tel.invia(o.id, l.ack < l.seq ? 600 : 3500);
  },
  // questo telefono adesso è di q
  prende(tid, q) {
    const v = S.phones[q.tel],
      ph = S.phones[tid];
    if (v) {
      v.pid = null;
      v.era = q.id; // se è il suo e torna acceso, può richiedere il posto; con dei segreti in gioco serve comunque un sì
      v.err = `${q.name} ora gioca da un altro telefono.`;
    }
    say(v ? `${q.name} è di nuovo in gioco, da un altro telefono` : `${q.name} ora gioca con il telefono`);
    q.tel = tid;
    q.senza = q.off = false;
    ph.pid = q.id;
    ph.vuole = ph.era = null;
  },
  // i telefoni che aspettano un sì: [telefono, persona]. Chi se ne va non aspetta più
  aspettano: () =>
    Object.entries(S.phones)
      .filter(([t, ph]) => ph.vuole && !ph.pid && P(ph.vuole) && Date.now() - (Tel.live[t]?.last || 0) < 40000)
      .map(([t, ph]) => [t, P(ph.vuole)]),
  fai(tid, ph, m) {
    const p = P(ph.pid);
    ph.err = '';
    if (m.t === 'nome') {
      ph.vuole = null;
      const [n, e] = nomeOk(m.v, ph.pid);
      if (e) {
        const q = !p && S.people.find(x => !x.f && x.name.toLowerCase() === String(m.v).trim().toLowerCase());
        ph.err = q ? `${q.name} sta già giocando. Se sei tu, tocca il tuo nome qui sotto; se no aggiungi un’iniziale.` : e;
        return;
      }
      if (p) {
        if (p.name !== n) p.name = n;
      } else {
        const id = entra(n, false);
        P(id).tel = tid;
        P(id).beve = !!m.b;
        ph.pid = id;
        ph.era = null;
        say(`${n} è dei vostri`);
      }
      return;
    }
    if (m.t === 'sono') {
      const q = P(m.v);
      if (p) return;
      if (!q)
        ph.vuole = null; // ci ha ripensato
      // si prende il posto di una persona (punti, squadra, ruolo) anche da un altro telefono. Se il suo è acceso, o c'è un segreto
      // in gioco, serve un sì: dal suo telefono, dalla TV o da chi comanda
      else if ((Tel.libero(q) || ph.era === q.id) && !custodito(q.id)) Tel.prende(tid, q);
      else {
        ph.vuole = q.id;
        beep(620, 0.12);
      }
      return;
    }
    // la serata di prima, giocata su un altro schermo (js/tv/riporta.js)
    if (m.t === 'riporta') {
      if (!p) Riporta.prendi(tid, ph, m.v);
      return;
    }
    if (m.t === 'perche') {
      const [s, x] = String(m.v).split('|');
      if (p && +s) Registro.segna(`${p.name}: ${Registro.durata(s * 1000)} senza collegamento (${String(x).slice(0, 60)})`);
      return;
    }
    if (!p) return;
    const id = p.id,
      R = S.view === 'game' && S.R?.s !== 'prima' && S.R,
      gioca = R ? latoId(p) : id; // con «Solo i capitani» è la squadra, e false per chi non deve rispondere
    if (m.t === 'av') {
      if (Avatar.ok(m.v)) p.av = m.v;
      else if (m.v === 'caso') p.av = avLibero(); // uno che non ha ancora nessuno
      return;
    }
    if (m.t === 'squadra') {
      const x = m.v === 'caso' ? smallest() : m.v;
      if (T(x) && x !== p.team) {
        p.team = x;
        if (R) fixup();
      }
      return;
    }
    if (m.t === 'capo') {
      const t = T(p.team);
      if (t && t.cap === id && P(m.v)?.team === t.id && !P(m.v).off) t.cap = m.v;
      return;
    }
    if (m.t === 'nomeS') {
      const t = T(p.team),
        n = String(m.v).replace(/\s+/g, ' ').trim().slice(0, 20);
      if (t && t.cap === id && n) t.name = n;
      return;
    }
    // un altro telefono vuole il suo posto: risponde lui
    if (m.t === 'posto') {
      const [t] = Tel.aspettano().find(([, q]) => q.id === id) || [];
      if (t) ACT[m.v ? 'telSi' : 'telNo'](t);
      return;
    }
    // non gioca più da questo telefono (js/telefono/profili.js): il posto resta, e lo riprende dal suo
    if (m.t === 'lascia') {
      p.tel = ph.pid = null;
      return;
    }
    if (m.t === 'beve') {
      p.beve = !!m.v;
      return;
    }
    if (m.t === 'nomis') {
      p.nomis = m.v ? 1 : 0;
      if (p.nomis && S.mis.cur?.id === id) misFine();
      return;
    }
    if (m.t === 'pausa') {
      if (p.off !== !!m.v) {
        ACT.off(id);
        fixup();
        finito();
      }
      return;
    }
    if (m.t === 'riprendi') {
      if (inPausa() && puoRiprendere(id) && !inPrestito(id)) ACT.pausa();
      return;
    }
    if (inPausa() && ['visto', 'voto', 'act'].includes(m.t)) return;
    if (m.t === 'fro') {
      if (R?.g === 'fronte' && !inPausa()) froDa(id, m);
      return;
    }
    if (m.t === 'visto' && R) {
      if (gioca) G[R.g].letto?.(R, gioca, m.k);
      return;
    }
    if (['cmd', 'guida'].includes(m.t) && inPrestito(id)) return; // lo ha in mano un altro
    if (m.t === 'cmd') return Comando.fa(id, m);
    if (m.t === 'guida') {
      // i co-admin li sceglie l'admin; ognuno può smettere
      if (m.v === id) ACT.smette(id);
      else if (Comando.admin() === id && P(m.v)?.tel) ACT.coadmin(m.v);
      return;
    }
    if (m.t === 'mis') {
      misVoto(id, m.k, m.v);
      return;
    }
    if (m.t === 'voto') {
      if (R && !gioca) return void (R.capi && propone(R, p, m.k, m.v));
      if (R?.b?.k === m.k) votato(gioca, m.v);
      else if (R && G[R.g].voto) G[R.g].voto(R, gioca, m.k, m.v);
      if (S.view === 'santa' || S.santa?.ph === 'read') santaVoto(id, m.k, m.v);
      return;
    }
    if (m.t === 'act' && (R || S.santa?.ph === 'read')) {
      const s = Tel.schermo(tid);
      // si accettano solo i comandi che quel telefono sta mostrando in questo momento
      if (s.k === m.k && tastiDi(s).some(b => b[0] === m.a && b[1] === m.v)) {
        // «Fermiamola qui» dice anche dove l'ha lasciata chi lo tocca: l'ultimo movimento può essersi perso
        if (m.a === 'sinConf' && m.lan) Lancetta.arriva(tid, { ...m.lan, k: m.k });
        Buzzer.premuto = Number.isFinite(m.o) ? m.o : 0;
        ACT[m.a](m.v);
        Buzzer.premuto = 0;
        passaggio(m.a);
      }
      // una cifra scelta sul telefono: s.n è [azione, minimo, massimo, passo], e l'azione sa di chi è
      else if (
        s.n &&
        s.k === m.k &&
        s.n[0] === m.a &&
        Number.isInteger(m.v) &&
        m.v >= s.n[1] &&
        m.v <= s.n[2] &&
        m.v % s.n[3] === 0
      )
        ACT[m.a](`${gioca}|${m.v}`);
      // più carte scelte dalla mano: s.ca sono le azioni permesse, il gioco controlla le carte. Prima della | c'è dove si mettono
      else if (s.k === m.k && s.ca?.includes(m.a) && /^(\d+\|)?\d+(,\d+)*$/.test(m.v)) ACT[m.a](m.v);
    }
  },
  schermo(tid) {
    const ph = S.phones[tid],
      p = P(ph.pid);
    if (!p && P(ph.vuole))
      return {
        v: 'attesa',
        t: `Sei ${name(ph.vuole)}?`,
        s: Tel.libero(P(ph.vuole))
          ? 'La partita ha dei segreti: fai toccare «Sì» sulla TV, o a chi comanda dal telefono.'
          : 'Il suo telefono è ancora collegato: fai toccare «Sì» lì, o sulla TV. Se è spento, entri da solo tra pochi secondi.',
        ann: 1,
      };
    if (!p)
      return {
        v: 'nome',
        err: ph.err,
        alt: ph.era ? 1 : undefined,
        nuova: Riporta.vuota() ? 1 : undefined, // si può riportare qui una serata cominciata su un altro schermo
        da: S.riportata, // o è già stata riportata: chi c'era ritrova il suo posto
        // chi si può riprendere: 1 se aveva un telefono che ora tace, 2 se il suo telefono è collegato
        libere: S.people
          .filter(x => !x.f)
          .map(x => [x.id, x.name, x.av, x.tel ? (Tel.libero(x) || ph.era === x.id ? 1 : 2) : 0])
          .sort((a, b) => (b[3] % 2) - (a[3] % 2))
          .slice(0, 40),
      };
    const me = {
        n: p.name,
        id: p.id,
        pts: p.pts,
        pos:
          S.log.length && !S.prova && !p.off ? [presenti().filter(x => x.pts > p.pts).length + 1, presenti().length] : undefined,
        beve: p.beve,
        mis: S.mis.on ? (p.nomis ? 0 : 1) : undefined,
        off: p.off,
        av: p.av,
        sq: p.team,
        squadre: S.teams.length
          ? S.teams.map(t => [t.id, t.name, t.col, risponde(t)?.id, team(t.id).map(x => [x.id, x.name])])
          : undefined,
        rg: S.view === 'game' && S.R && !p.off ? regTel(S.R) : undefined,
      },
      R = S.view === 'game' && S.R,
      id = (R && latoId(p)) || p.id;
    let s = null;
    if (ph.err) return { me, v: 'nome', err: ph.err };
    if (p.off)
      return {
        me,
        v: 'attesa',
        t: p.solo ? 'Questo gioco lo salti' : 'Sei in pausa',
        s: p.solo
          ? 'Rientri da solo al prossimo gioco. I tuoi punti restano.'
          : 'Non vieni estratto e nessuno ti aspetta. I tuoi punti restano.',
        rientra: p.solo ? 'Ci ripenso, gioco' : 'Rientro in gioco',
      };
    if (R?.sqv && S.teams.length && !p.f) return { me, v: 'squadra', k: 'sq' };
    if (R?.s === 'prima') {
      // con le carte in mano si dice subito come le vedrà chi non ha il telefono
      const loro = R.g === 'bugiad' ? 'i dadi li' : 'le carte le',
        senza = G[R.g].parola === 'carte' ? here().filter(x => !attivo(x)).length : 0;
      return {
        me,
        g: [G[R.g].ic, G[R.g].c, R.g],
        v: 'attesa',
        t: G[R.g].n,
        s: `${G[R.g].tv}\n${
          senza > 1
            ? `In ${senza} non hanno il telefono: ${loro} guardano su quello di un altro.`
            : senza
              ? `Uno non ha il telefono: ${loro} guarda su quello di un altro.`
              : 'Tra poco si comincia.'
        }`,
      };
    }
    if (shotOn) s = shotOn.ids.includes(p.id) && !shotOn.pen ? { v: 'attesa', t: 'Shottino!', s: 'Tocca a te. Salute!' } : null;
    else if (R?.capi && id === p.id) s = compagnoTel(R, p);
    else if (R) {
      const b = R.b;
      s =
        b && b.who.includes(id)
          ? {
              v: b.type,
              k: b.k,
              t: b.t,
              s: b.sLoro?.[id] ?? b.s,
              nomi: b.nomi,
              li: b.li,
              o: opzioni(b, id),
              my: b.par?.[id] ?? b.v[id] ?? null,
              ...(b.tanti ? { m: b.tanti, lib: id in b.v ? 1 : undefined } : {}),
              es: b.es,
              max: b.max,
              ph: b.ph,
              u: b.u, // l’unità del numero da scrivere
              foto: b.foto && fotoDi(R.foto, 1),
              salta: G[R.g].salta?.(R, id),
              ...b.tel, // una schermata sua invece di quella del tipo di voto
              ...G[R.g].telVoto?.(R, id), // e quello che cambia da una persona all'altra
            }
          : G[R.g].tel?.(R, id);
      s ||= verdetto(R, p);
      const r = G[R.g].ruolo?.(R, id);
      if (r) s = { ...(s || { v: 'attesa', t: G[R.g].n, s: 'Guarda la TV.' }), ruolo: r };
    } else if (S.view === 'parole') s = paroleTel(p.id);
    else if (S.santa && (S.view === 'santa' || S.santa.ph === 'read')) s = santaTel(p.id);
    // il podio si sta scoprendo in TV: il telefono non dice prima chi ha vinto, neanche con i punti in alto
    if (Podio.sale()) {
      s = attendi('Chi c’è sul podio?', 'Guarda la TV.');
      if (R?.presi?.gara) me.pts -= R.presi.d[p.id] || 0;
      me.pos = undefined;
    } else if (S.view === 'fine' && me.pos)
      s = attendi(me.pos[0] === 1 ? 'Hai vinto la serata!' : `${me.pos[0]}° posto`, `Finisci con ${punti(p.pts)}.`);
    if (s?.nomi && s.o) s = { ...s, o: s.o.map(([v, l, a]) => [v, l, P(v)?.av ?? a]) };
    if (s && R?.capi && T(id)) s = { ...s, ...proposteTel(R, T(id)) };
    if (R?.capi && id !== p.id) me.per = name(id); // scritto accanto al nome: sta rispondendo per tutta la squadra
    if (!s && S.view === 'teams' && S.teams.length) s = { v: 'squadra', k: 'sq' };
    // «Tocca a te»: il turno è suo e di pochi altri, non un voto di tutti
    if (s && R?.b?.turno && R.b.who.includes(id))
      s = { ...s, tu: 1 }; // un voto a turno (Lupus)
    else if (
      s &&
      R &&
      !R.b &&
      !s.calmo && // non è il suo turno: ha solo un tasto che può servirgli
      !(['mano', 'bj', 'poker'].includes(s.v) && s.lib) &&
      (tastiDi(s).length || s.v === 'mira' || (s.v === 'tabellone' && !s.no)) && // queste due si toccano senza tasti
      ((R.ps?.length < 4 && R.ps.includes(id)) || TURNI.includes(s.v) || R.g === 'oca')
    )
      s = { ...s, tu: 1 };
    const tocca = R?.ps?.length && R.ps.length < 4 && R.s < 2;
    return {
      me,
      g: R ? [G[R.g].ic, tintaDi(R), R.g] : S.view === 'santa' ? ['gift', TINFO.santa.c, 'santa'] : undefined,
      ...(s || {
        v: 'attesa',
        t: tocca && R.ps.includes(id) ? 'Tocca a te!' : R ? G[R.g].n : `Ciao ${p.name}!`,
        s: tocca
          ? R.ps.includes(id)
            ? `${G[R.g].n}${/[?!]$/.test(G[R.g].n) ? '' : '.'} Guarda la TV.`
            : `Tocca a ${names(R.ps)}. Guarda la TV.`
          : R
            ? 'Guarda la TV.'
            : 'Sei dentro. Guarda la TV.',
        chi: tocca && !R.ps.includes(id) ? volti(R.ps) : undefined,
      }),
    };
  },
  // la schermata di adesso, com'è e scritta
  foto(tid) {
    const s = Tel.schermo(tid),
      pid = S.phones[tid].pid,
      altrui = pid && inPrestito(pid),
      mis = pid && !altrui && !siPassa(s) && misTel(pid);
    if (mis) s.mis = mis;
    if (Reazioni.puo(s)) s.re = 1; // le faccine salgono sulla TV, o su tutti i telefoni
    if (pid && Tel.aspettano().some(([, p]) => p.id === pid)) s.ch = 1; // un altro telefono chiede il suo posto
    if (SOLO && pid) Tavola.veste(s, pid);
    if (pid && inPausa()) s.pa = puoRiprendere(pid) && !altrui ? 2 : 1;
    // il tempo della TV, a chi ha qualcosa da fare: solo quando si vede anche lì (la miccia della Bomba no). Nomi e il foglio hanno il loro
    const orologio = pid && S.view === 'game' && !shotOn && S.R.end && (SOLO || s.v !== 'attesa') && !s.f && $('#clock');
    if (orologio && !orologio.matches('.conta') && !occhioFermo()) s.tm = [S.R.end, S.R.len];
    if (pid && !altrui && Comando.puo(pid) && !(S.view === 'game' && !shotOn && G[S.R.g].soloSuo?.(S.R)))
      s.cm = {
        ...prova(() => Comando.schermata(pid)), // se i pulsanti non si leggono, il gioco sul telefono va avanti lo stesso
        ad: Comando.admin() === pid ? 1 : 0,
        solo: S.guide.length < 2 ? 1 : 0,
        a: S.people
          .filter(p => p.tel && p.id !== pid && !p.off && !Tel.perso(p))
          .map(p => [p.id, p.name, S.guide.includes(p.id) ? 1 : 0]),
      };
    return [s, JSON.stringify(s)];
  },
  invia(tid, min = 0) {
    const l = Tel.live[tid],
      ph = S.phones[tid];
    if (!l || !ph || !Tel.r || (SOLO && Casa.muta)) return;
    const [s, js] = Tel.foto(tid);
    if (js === l.js && Date.now() - l.da < min) return;
    if (js !== l.js) {
      // se due si alternano in fretta (il tris) la TV suona solo ogni tanto
      if (s.tu && !l.tu && Date.now() - (l.suono || 0) > 15000) {
        campanella();
        l.suono = Date.now();
      }
      l.tu = s.tu;
      l.js = js;
      l.seq = Math.max(l.seq + 1, l.ack + 1, Date.now());
    }
    l.da = Date.now();
    l.conf = false;
    const q = l.seq,
      f = ph.q,
      copia = Riporta.per(tid, l);
    l.key
      .then(async k =>
        Tel.r.manda('t/' + tid, {
          id: tid,
          hp: S.net.pub,
          b: Rete.b64(await Rete.cifra(k, { q, s, f, ora: Date.now(), copia, e: S.epoca })),
        }),
      )
      .catch(() => {});
  },
  // un messaggio breve, fuori dalle schermate
  nota(tid, o) {
    Tel.live[tid]?.key
      .then(async k =>
        Tel.r.manda('t/' + tid, { id: tid, hp: S.net.pub, b: Rete.b64(await Rete.cifra(k, { ...o, e: S.epoca })) }),
      )
      .catch(() => {});
  },
  tutti() {
    for (const t in Tel.live) prova(() => S.phones[t] && Tel.foto(t)[1] !== Tel.live[t].js && Tel.invia(t));
  },
};
setInterval(() => {
  for (const t in Tel.live) {
    const l = Tel.live[t];
    if (l.ack < l.seq && Date.now() - l.last < 30000) Tel.invia(t, 1500);
  }
}, 1000);

/* azioni dei pulsanti */
Object.assign(ACT, {
  codiceN: async () => {
    if (sure !== 'cod') {
      sure = 'cod';
      return 1;
    }
    S.people.forEach(p => (p.tel = null));
    S.phones = {};
    S.net = null;
    await Tel.avvia();
    render();
  },
});
