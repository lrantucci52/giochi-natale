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
  `<b style="letter-spacing:.08em;font-variant-numeric:tabular-nums">${S.net.codice.slice(0, 4)} ${S.net.codice.slice(4)}</b>`;
const telStato = () =>
  !Rete.pronta || !S.net
    ? 'I telefoni non sono disponibili qui: si gioca lo stesso, tutto sulla TV.'
    : Tel.su
      ? ''
      : 'Mi collego alla rete dei telefoni…';
const Tel = {
  su: 0,
  da: Date.now(), // da quando il collegamento è nello stato di adesso
  pazienza: 25000, // un telefono che non si fa sentire per questo tempo è scollegato (dà un segno ogni 8 secondi)
  live: {},
  r: null,
  prova: '',
  async avvia() {
    if (!Rete.pronta) return;
    Tel.r?.chiudi();
    Tel.live = {};
    Tel.su = 0;
    Tel.da = Date.now();
    S.net ||= { codice: Rete.caso(8), ...(await Rete.nuoveChiavi()) };
    save();
    Tel.r = await Rete.collega(S.net.codice, ['tv'], Tel.arriva, n => {
      const v = !!n !== !!Tel.su;
      Tel.su = n;
      if (!v) return;
      Tel.da = Date.now();
      if (n) Tel.saluta();
      aggiorna();
    });
  },
  vivo: (tid, pub) => (Tel.live[tid] ||= { seq: 0, da: 0, js: '', ack: 0, last: 0, key: Rete.coppia(S.net.priv, pub) }),
  // la TV si è appena collegata (o ricaricata): a chi gioca manda subito la sua schermata, senza aspettare che si faccia sentire
  saluta() {
    for (const [t, ph] of Object.entries(S.phones))
      if (P(ph.pid)) {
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
  perso: p => !!p.tel && Date.now() - Math.max(Tel.su ? Tel.live[p.tel]?.last || 0 : 0, Tel.da) > Tel.pazienza,
  async arriva(o) {
    if (typeof o.id !== 'string' || !/^[A-Z0-9]{12}$/.test(o.id) || typeof o.pub !== 'string') return;
    let ph = S.phones[o.id];
    if (!ph) {
      const L = Object.keys(S.phones);
      if (L.length > 80) L.filter(t => !S.phones[t].pid && !Tel.live[t]).forEach(t => delete S.phones[t]);
      if (Object.keys(S.phones).length > 80) return;
      ph = S.phones[o.id] = { pub: o.pub, pid: null, q: 0 };
    }
    if (ph.pub !== o.pub) return;
    const l = Tel.vivo(o.id, ph.pub);
    l.last = Date.now();
    const torna = P(ph.pid);
    if (torna?.senza) {
      torna.senza = false; // il telefono è tornato: si ricomincia a usarlo
      aggiorna();
    }
    l.ack = o.a || 0;
    if (o.b) {
      let m;
      try {
        m = await Rete.apri(await l.key, Rete.un64(o.b));
      } catch {
        return;
      }
      if (!m || typeof m !== 'object') return;
      // il disegno è un fiume di messaggi: non passa dal salvataggio e non ridisegna la pagina
      if (m.t === 'dis') return Quadro.arriva(o.id, m);
      if (m.t === 'rtc') return Quadro.offerta(o.id, m);
      if (m.q > ph.q && S.phones[o.id] === ph) {
        ph.q = m.q;
        Tel.fai(o.id, ph, m);
        save(); // subito: la conferma al telefono parte adesso
        aggiorna();
      }
      // conferma del comando: di solito viaggia con la schermata nuova, se no parte da sola
      l.conf = true;
      setTimeout(() => l.conf && Tel.invia(o.id), 150);
    }
    Tel.invia(o.id, l.ack < l.seq ? 600 : 6000);
  },
  fai(tid, ph, m) {
    const p = P(ph.pid);
    ph.err = '';
    if (m.t === 'nome') {
      const [n, e] = nomeOk(m.v, ph.pid);
      if (e) {
        const q = !p && S.people.find(x => !x.f && x.name.toLowerCase() === String(m.v).trim().toLowerCase());
        ph.err = q && (!q.tel || Tel.perso(q)) ? `${q.name} sta già giocando. Se sei tu, tocca il tuo nome qui sotto.` : e;
        return;
      }
      if (p) {
        if (p.name !== n) p.name = n;
      } else {
        const id = entra(n, false);
        P(id).tel = tid;
        P(id).beve = !!m.b;
        ph.pid = id;
        say(`${n} è dei vostri`);
      }
      return;
    }
    if (m.t === 'sono') {
      const q = P(m.v);
      // si riprende il proprio posto (punti, squadra, ruolo) anche da un altro telefono, se il primo è scollegato
      if (!p && q && (!q.tel || Tel.perso(q))) {
        const v = S.phones[q.tel];
        if (v) {
          v.pid = null;
          v.err = `${q.name} ora gioca da un altro telefono.`;
        }
        say(v ? `${q.name} è di nuovo in gioco, da un altro telefono` : `${q.name} ora gioca con il telefono`);
        q.tel = tid;
        q.senza = q.off = false;
        ph.pid = q.id;
      } else if (!p) ph.err = 'Questo nome è già collegato: scrivi il tuo.';
      return;
    }
    if (!p) return;
    const id = p.id,
      R = S.view === 'game' && S.R?.s !== 'prima' && S.R,
      gioca = R ? latoId(p) : id; // con «Solo i capitani» è la squadra, e false per chi non deve rispondere
    if (m.t === 'av') {
      if (Avatar.ok(m.v)) p.av = m.v;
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
    if (m.t === 'beve') {
      p.beve = !!m.v;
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
    if (m.t === 'visto' && R) {
      if (gioca) G[R.g].letto?.(R, gioca, m.k);
      return;
    }
    if (m.t === 'cmd') return Comando.fa(id, m);
    if (m.t === 'guida') {
      if (S.guida === id && P(m.v)?.tel) ACT.guida(m.v);
      return;
    }
    if (m.t === 'mis') {
      misVoto(id, m.k, m.v);
      return;
    }
    if (m.t === 'voto') {
      if (R && !gioca) return;
      if (R?.b?.k === m.k) votato(gioca, m.v);
      else if (R && G[R.g].voto) G[R.g].voto(R, gioca, m.k, m.v);
      if (S.view === 'santa' || S.santa?.ph === 'read') santaVoto(id, m.k, m.v);
      return;
    }
    if (m.t === 'act' && R) {
      const s = Tel.schermo(tid);
      // si accettano solo i comandi che quel telefono sta mostrando in questo momento
      const si = [...(s.b || []), ...(s.na ? s.o.map(o => [s.na, o[0]]) : []), ...(s.passi || []).map(x => ['passoA', x[0]])];
      if (s.k === m.k && si.some(b => b[0] === m.a && b[1] === m.v)) {
        ACT[m.a](m.v);
      }
    }
  },
  schermo(tid) {
    const ph = S.phones[tid],
      p = P(ph.pid);
    if (!p)
      return {
        v: 'nome',
        err: ph.err,
        // chi si può riprendere: 1 se aveva un telefono che ora è scollegato
        libere: S.people
          .filter(x => !x.f && (!x.tel || Tel.perso(x)))
          .map(x => [x.id, x.name, x.av, x.tel ? 1 : 0])
          .sort((a, b) => b[3] - a[3])
          .slice(0, 30),
      };
    const me = {
        n: p.name,
        id: p.id,
        pts: p.pts,
        pos:
          S.log.length && !S.prova && !p.off ? [presenti().filter(x => x.pts > p.pts).length + 1, presenti().length] : undefined,
        beve: p.beve,
        off: p.off,
        av: p.av,
        sq: p.team,
        squadre: S.teams.length
          ? S.teams.map(t => [t.id, t.name, t.col, risponde(t)?.id, team(t.id).map(x => [x.id, x.name])])
          : undefined,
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
          : 'Tocca il tuo nome in alto per rientrare. I tuoi punti restano.',
      };
    if (R?.s === 'prima')
      return { me, g: [G[R.g].ic, G[R.g].c], v: 'attesa', t: G[R.g].n, s: `${G[R.g].tv}\nTra poco si comincia.` };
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
              s: b.s,
              nomi: b.nomi,
              li: b.li,
              o: opzioni(b, id),
              my: b.v[id] ?? null,
              es: b.es,
              max: b.max,
              ph: b.ph,
              foto: b.foto && fotoDi(R.foto, 1),
              salta: G[R.g].salta?.(R, id),
            }
          : G[R.g].tel?.(R, id);
      const r = G[R.g].ruolo?.(R, id);
      if (r) s = { ...(s || { v: 'attesa', t: G[R.g].n, s: 'Guarda la TV.' }), ruolo: r };
    } else if (S.santa && (S.view === 'santa' || S.santa.ph === 'read')) s = santaTel(p.id);
    if (s?.nomi && s.o) s = { ...s, o: s.o.map(([v, l]) => [v, l, P(v)?.av]) };
    if (R?.capi && id !== p.id) me.per = name(id); // scritto accanto al nome: sta rispondendo per tutta la squadra
    if (!s && S.view === 'teams' && S.teams.length) s = { v: 'squadra', k: 'sq' };
    const tocca = R?.ps?.length && R.ps.length < 4 && R.s < 2;
    return {
      me,
      g: R ? [G[R.g].ic, G[R.g].c] : S.view === 'santa' ? ['gift', TINFO.santa.c] : undefined,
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
      }),
    };
  },
  // la schermata di adesso, com'è e scritta
  foto(tid) {
    const s = Tel.schermo(tid),
      pid = S.phones[tid].pid,
      mis = pid && misTel(pid);
    if (mis) s.mis = mis;
    if (pid && pid === S.guida && !P(pid).off)
      s.cm = {
        ...Comando.schermata(),
        a: S.people.filter(p => p.tel && p.id !== pid && !p.off && !Tel.perso(p)).map(p => [p.id, p.name]),
      };
    return [s, JSON.stringify(s)];
  },
  invia(tid, min = 0) {
    const l = Tel.live[tid],
      ph = S.phones[tid];
    if (!l || !ph || !Tel.r) return;
    const [s, js] = Tel.foto(tid);
    if (js === l.js && Date.now() - l.da < min) return;
    if (js !== l.js) {
      l.js = js;
      l.seq = Math.max(l.seq + 1, Date.now());
    }
    l.da = Date.now();
    l.conf = false;
    const q = l.seq,
      f = ph.q;
    l.key
      .then(async k => Tel.r.manda('t/' + tid, { id: tid, hp: S.net.pub, b: Rete.b64(await Rete.cifra(k, { q, s, f })) }))
      .catch(() => {});
  },
  // un messaggio breve, fuori dalle schermate
  nota(tid, o) {
    Tel.live[tid]?.key
      .then(async k => Tel.r.manda('t/' + tid, { id: tid, hp: S.net.pub, b: Rete.b64(await Rete.cifra(k, o)) }))
      .catch(() => {});
  },
  tutti() {
    for (const t in Tel.live) if (S.phones[t] && Tel.foto(t)[1] !== Tel.live[t].js) Tel.invia(t);
  },
};
/* CHI SI SCOLLEGA. Se il gioco aspetta proprio quella persona (deve votare, guardare un segreto, scegliere) il tempo si ferma
   e la TV lo dice. Riparte da solo quando il telefono torna, o quando si decide di andare avanti sulla TV. */
const attesi = () => {
  if (!['game', 'santa'].includes(S.view) || shotOn) return [];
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
  return `<div class="assenti" role="status">${ico('smartphone')}<p>${Tel.su ? `Aspettiamo <b>${chi}</b>: ${uno ? 'il telefono è scollegato. Può rientrare' : 'i telefoni sono scollegati. Possono rientrare'} dal codice, anche con un altro telefono.` : 'Il computer non è collegato a internet: i telefoni sono fermi.'}</p>${btn('daTv', 'Vai avanti sulla TV', 'sm')}${Tel.su ? btn('pausaA', uno ? 'Metti in pausa' : 'Mettili in pausa', 'sm') : ''}</div>`;
};
let battito = Date.now(),
  mancano = '';
setInterval(() => {
  const ora = Date.now();
  if (ora - battito > 5000) {
    Tel.da = ora; // il computer si era addormentato: i telefoni hanno il tempo di farsi risentire
    Tel.sveglia();
  }
  battito = ora;
  // tutti i telefoni zitti insieme: forse è il collegamento del computer a essere morto senza dirlo
  const ultimo = Math.max(0, ...Object.values(Tel.live).map(l => l.last));
  if (ultimo && ora - Math.max(ultimo, Tel.provato) > 12000) Tel.sveglia();
  if (fermo) return;
  const L = attesi(),
    R = S.view === 'game' && S.R,
    m = L.map(p => p.id).join() + '|' + S.people.filter(Tel.perso).length;
  if (R && L.length && R.end) {
    stop();
    R.att = 1;
  } else if (R?.att && !L.length) {
    R.att = 0;
    if (!side && !shotOn && !R.man2) play();
    aggiorna();
  }
  if (m !== mancano) {
    mancano = m;
    aggiorna();
  }
}, 1000);
setInterval(() => {
  for (const t in Tel.live) {
    const l = Tel.live[t];
    if (l.ack < l.seq && Date.now() - l.last < 30000) Tel.invia(t, 1500);
  }
}, 1000);

/* azioni dei pulsanti */
Object.assign(ACT, {
  daTv: () => {
    for (const p of attesi()) vero(p).senza = true;
    if (S.R) G[S.R.g].senza?.(S.R);
  },
  pausaA: () => {
    for (const p of attesi()) ACT.off(vero(p).id);
    fixup();
    finito();
  },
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
