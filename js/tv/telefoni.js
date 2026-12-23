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
  live: {},
  r: null,
  prova: '',
  async avvia() {
    if (!Rete.pronta) return;
    Tel.r?.chiudi();
    Tel.live = {};
    Tel.su = 0;
    S.net ||= { codice: Rete.caso(8), ...(await Rete.nuoveChiavi()) };
    save();
    Tel.r = await Rete.collega(S.net.codice, ['tv'], Tel.arriva, n => {
      const v = !!n !== !!Tel.su;
      Tel.su = n;
      if (v) aggiorna();
    });
  },
  async arriva(o) {
    if (typeof o.id !== 'string' || !/^[A-Z0-9]{12}$/.test(o.id) || typeof o.pub !== 'string') return;
    let ph = S.phones[o.id];
    if (!ph) {
      if (Object.keys(S.phones).length > 80) return;
      ph = S.phones[o.id] = { pub: o.pub, pid: null, q: 0 };
    }
    if (ph.pub !== o.pub) return;
    const l = (Tel.live[o.id] ||= { seq: 0, da: 0, js: '' });
    l.key ||= Rete.coppia(S.net.priv, ph.pub);
    l.last = Date.now();
    l.ack = o.a || 0;
    if (o.b) {
      let m;
      try {
        m = await Rete.apri(await l.key, Rete.un64(o.b));
      } catch {
        return;
      }
      if (m.q > ph.q && S.phones[o.id] === ph) {
        ph.q = m.q;
        Tel.fai(o.id, ph, m);
        save(); // subito: la conferma al telefono parte adesso
        aggiorna();
      }
    }
    Tel.invia(o.id, l.ack < l.seq ? 600 : 6000);
  },
  fai(tid, ph, m) {
    const p = P(ph.pid);
    ph.err = '';
    if (m.t === 'nome') {
      const [n, e] = nomeOk(m.v, ph.pid);
      if (e) {
        ph.err = e;
        return;
      }
      if (p) {
        if (p.name !== n) p.name = n;
      } else {
        const id = entra(n, false);
        P(id).tel = tid;
        ph.pid = id;
        say(`${n} è dei vostri`);
      }
      return;
    }
    if (m.t === 'sono') {
      const q = P(m.v);
      if (!p && q && !q.tel) {
        q.tel = tid;
        ph.pid = q.id;
        q.off = false;
        say(`${q.name} ora gioca con il telefono`);
      }
      return;
    }
    if (!p) return;
    const id = p.id,
      R = S.view === 'game' && S.R;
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
      G[R.g].letto?.(R, id, m.k);
      return;
    }
    if (m.t === 'voto') {
      if (R?.b?.k === m.k) votato(id, m.v);
      else if (R && G[R.g].voto) G[R.g].voto(R, id, m.k, m.v);
      if (S.view === 'santa' || S.santa?.ph === 'read') santaVoto(id, m.k, m.v);
      return;
    }
    if (m.t === 'act' && R) {
      const s = Tel.schermo(tid);
      if (s.k === m.k && s.b?.some(b => b[0] === m.a && b[1] === m.v)) {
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
        libere: S.people
          .filter(x => !x.tel)
          .slice(0, 30)
          .map(x => [x.id, x.name, x.av]),
      };
    const me = {
        n: p.name,
        id: p.id,
        pts: p.pts,
        beve: p.beve,
        off: p.off,
        av: p.av,
        sq: p.team,
        squadre: S.teams.length ? S.teams.map(t => [t.id, t.name, t.col, t.cap, team(t.id).map(x => [x.id, x.name])]) : undefined,
      },
      R = S.view === 'game' && S.R,
      id = p.id;
    let s = null;
    if (ph.err) return { me, v: 'nome', err: ph.err };
    if (p.off) return { me, v: 'attesa', t: 'Sei in pausa', s: 'Tocca il tuo nome in alto per rientrare. I tuoi punti restano.' };
    if (shotOn) s = shotOn.ids.includes(id) && !shotOn.pen ? { v: 'attesa', t: 'Shottino!', s: 'Tocca a te. Salute!' } : null;
    else if (R) {
      const b = R.b;
      s =
        b && b.who.includes(id)
          ? { v: b.type, k: b.k, t: b.t, s: b.s, nomi: b.nomi, o: opzioni(b, id), my: b.v[id] ?? null, es: b.es }
          : G[R.g].tel?.(R, id);
      const r = G[R.g].ruolo?.(R, id);
      if (r) s = { ...(s || { v: 'attesa', t: G[R.g].n, s: 'Guarda la TV.' }), ruolo: r };
    } else if (S.santa && (S.view === 'santa' || S.santa.ph === 'read')) s = santaTel(id);
    if (s?.nomi && s.o) s = { ...s, o: s.o.map(([v, l]) => [v, l, P(v)?.av]) };
    if (!s && S.view === 'teams' && S.teams.length) s = { v: 'squadra', k: 'sq' };
    return {
      me,
      ...(s || { v: 'attesa', t: R ? G[R.g].n : `Ciao ${p.name}!`, s: R ? 'Guarda la TV.' : 'Sei dentro. Guarda la TV.' }),
    };
  },
  invia(tid, min = 0) {
    const l = Tel.live[tid],
      ph = S.phones[tid];
    if (!l || !ph || !Tel.r) return;
    const s = Tel.schermo(tid),
      js = JSON.stringify(s);
    if (js === l.js && Date.now() - l.da < min) return;
    if (js !== l.js) {
      l.js = js;
      l.seq = Math.max(l.seq + 1, Date.now());
    }
    l.da = Date.now();
    const q = l.seq;
    l.key
      .then(async k => Tel.r.manda('t/' + tid, { id: tid, hp: S.net.pub, b: Rete.b64(await Rete.cifra(k, { q, s })) }))
      .catch(() => {});
  },
  tutti() {
    for (const t in Tel.live) if (JSON.stringify(Tel.schermo(t)) !== Tel.live[t].js) Tel.invia(t);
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
