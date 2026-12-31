// Persone: nomi, chi è presente, chi beve, chi entra e chi esce a metà serata.
const T = id => S.teams.find(t => t.id === id),
  // con «Solo i capitani» (js/tv/capitani.js) in partita al posto delle persone ci sono le squadre
  P = id => S.people.find(p => p.id === id) || (S.R?.capi && T(id) ? latoDaT(T(id)) : undefined);
const here = () => (S.R?.capi ? pronte().map(latoDaT) : presenti()),
  others = id => here().filter(p => p.id !== id);
// chi salta un gioco solo (si sceglie nella pagina prima): è in pausa come gli altri, ma rientra da solo appena si cambia gioco
const rientrano = () =>
  S.people.forEach(p => {
    if (p.solo) p.off = p.solo = false;
  });
const name = id => (P(id) || T(id) || { name: S.gone[id] || '?' }).name,
  N = id => esc(name(id));
const team = t => presenti().filter(p => p.team === t);
const col = id => T(id)?.col || (P(id)?.av && Avatar.SFONDI[P(id).av[1]]) || COLORI[(+String(id).slice(1) || 0) % 10];
const lista = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1));
const names = ids => lista(ids.map(name)),
  NN = ids => esc(names(ids));
const punti = n => n + (Math.abs(n) === 1 ? ' punto' : ' punti');
const say = m => {
  if (SOLO) Viva.avviso(conD(m));
  $('#msg').textContent = conD(m);
  msgPosto();
  clearTimeout(msgT);
  msgT = setTimeout(() => {
    $('#msg').textContent = '';
    msgPosto();
  }, 3600);
};
// l’avviso sta tra il titolo e i pulsanti in alto, senza coprirli. Se lo spazio non basta lascia il posto la riga sotto il titolo, e poi va su due righe.
// Se accanto al titolo non c’è posto per davvero, scende sotto
const msgPosto = () => {
  const m = $('#msg'),
    top = $('#top'),
    h = top.querySelector('h1'),
    tasto = top.querySelector('button');
  m.style.left = m.style.top = m.style.maxWidth = '';
  top.classList.remove('zitta');
  if (!m.textContent || side || !h || !tasto || innerWidth < 1000) return;
  const destra = n => {
      const r = document.createRange();
      r.selectNodeContents(n);
      return r.getBoundingClientRect().right + 14;
    },
    fine = tasto.getBoundingClientRect().left - 14;
  let da = destra(h);
  if (da + m.offsetWidth > fine) {
    da = destra(h.firstChild);
    if (fine - da < Math.min(300, m.offsetWidth)) {
      m.style.top = `${top.offsetHeight}px`;
      return;
    }
    top.classList.add('zitta');
    m.style.maxWidth = `${fine - da}px`;
  }
  const mezzo = m.offsetWidth / 2;
  m.style.left = `${Math.min(fine - mezzo, Math.max(da + mezzo, innerWidth / 2))}px`;
};
// un'immagine che non ha ancora nessuno
const avLibero = () => Avatar.caso(S.people.map(p => p.av));
// serate salvate con le immagini di prima, o copie su file scritte a mano: a ognuno un'immagine valida
const sistemaAvatar = () => S.people.forEach(p => Avatar.ok(p.av) || (p.av = avLibero()));
/* persone che entrano, dal computer o dal telefono */
const nomeOk = (n, id) => {
  n = String(n).replace(/\s+/g, ' ').trim().slice(0, 16);
  return !n
    ? [null, 'Scrivi un nome.']
    : S.people.some(p => !p.f && p.id !== id && p.name.toLowerCase() === n.toLowerCase())
      ? [null, `«${n}» c’è già: aggiungi un’iniziale.`]
      : [n];
};
const entra = (n, beve) => {
  const posto = S.prova && provaPosto(n);
  if (posto) {
    delete posto.f;
    Object.assign(posto, { name: n, beve });
    provaVera();
    beep(700, 0.08);
    return posto.id;
  }
  const id = 'p' + S.n++,
    s = S.santa;
  S.people.push({
    id,
    name: n,
    beve,
    pts: 0,
    shots: 0,
    off: false,
    team: S.teams.length && presenti().some(p => T(p.team)) ? smallest() : null,
    tel: null,
    av: avLibero(),
  });
  if (s && s.k < s.o.length) {
    if (s.m === 'ordine') s.o.push(id);
    else {
      const r = s.ph === 'open' && s.m === 'pacco' && s.o.find((x, i) => i > s.k);
      if (r) {
        s.from[id] = s.from[r];
        s.from[r] = id;
        s.o.push(id);
      } else say(`${n} gioca, ma non è nel Secret Santa già sorteggiato`);
    }
  }
  beep(700, 0.08);
  return id;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  beve: v => (P(v).beve = !P(v).beve),
  off: v => {
    const p = P(v);
    p.solo = p.auto = 0;
    p.off = !p.off;
    if (!p.off && S.teams.length && !T(p.team)) p.team = smallest();
    S.libero.sel = S.libero.sel.filter(i => i !== v);
  },
  del: v => {
    if (sure !== v) {
      sure = v;
      return 1;
    }
    S.gone[v] = name(v);
    const t = S.phones[P(v).tel];
    if (t) t.pid = null;
    S.people = S.people.filter(p => p.id !== v);
    S.libero.sel = S.libero.sel.filter(i => i !== v);
    delete S.dita[v];
    delete S.mai[v];
    delete S.gara[v];
  },
  stacca: v => {
    if (sure !== 's' + v) {
      sure = 's' + v;
      return 1;
    }
    const t = S.phones[P(v).tel];
    if (t) t.pid = null;
    P(v).tel = null;
  },
});
