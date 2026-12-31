// Il turno è di chi ce l’ha: se una persona ha sul suo telefono i pulsanti di quello che sta facendo, li ha solo lei.
// Sulla TV e sul telefono di chi comanda spariscono, così nessuno può chiuderle il turno per scherzo o per sbaglio.
// Se il suo telefono si scollega, o si va avanti sulla TV, tornano da soli. Il computer può sempre fare tutto: con «Fai da qui»
// i pulsanti tornano per quel turno (R.qui); i giochi con pc: 1 li lasciano sempre. data-pc: solo sul computer, non a chi comanda.
// fa: R => 'tira i dadi' dice che cosa si aspetta da chi è di turno («Luca tira i dadi dal telefono»); inTanti quando sono in tre o più.
// Per i pulsanti con lo stesso nome non serve scrivere niente. Un gioco aggiunge suo: R => [[id, 'azioni', 'altre']]:
// le azioni che dal telefono si fanno in un altro modo, e quelle che restano solo sul computer (saltare il turno).
const tastiDi = s => [
  ...(s.b || []),
  ...(s.b2 || []),
  ...(s.na && s.o ? s.o.map(o => [s.na, o[0]]) : []),
  ...(s.passi || []).map(x => ['passoA', x[0]]),
];
// passare alla domanda dopo, o a chi parla dopo: lo può fare chi ha appena risposto, ma anche la TV, così non si resta mai fermi
const DI_TUTTI = ['sapA', 'impD', 'sinIo', 'letA'];
// ha il telefono in mano e funziona
const attivo = p => !!p?.tel && !p.off && !p.senza && !!S.phones[p.tel] && !Tel.perso(p);
// { mio: 'azione|valore' → di chi è, pc: azioni che restano sul computer }
const turno = () => {
  const mio = new Map(),
    pc = new Set(),
    R = S.view === 'game' && S.R,
    dai = (k, id) => mio.set(k, (mio.get(k) || new Set()).add(id));
  if (!R || R.s === 'prima' || shotOn) return { mio, pc };
  for (const p of S.people)
    if (attivo(p) && S.phones[p.tel].pid === p.id)
      for (const [a, v] of tastiDi(Tel.schermo(p.tel)))
        if (!DI_TUTTI.includes(a) && !(p.finto && !fintoFa(a))) dai(a + '|' + v, p.id);
  // chi ha il pulsante del buzzer sul telefono: sulla TV il suo nome non si tocca
  const nomi = Buzzer.aperto(R) && G[R.g].buz.tv?.(R);
  if (nomi)
    for (const p of S.people) {
      const x = attivo(p) && !Buzzer.divide(p.id) && Buzzer.chi(R, p.tel);
      if (x) dai(nomi + '|' + x[0], p.id);
    }
  for (const [id, sue, altre] of G[R.g].suo?.(R) || []) {
    const p = P(id) && vero(P(id));
    if (!attivo(p)) continue;
    sue.split(' ').forEach(a => a && !(p.finto && FINTO_TV.includes(a)) && dai(a + '|*', p.id));
    (altre || '').split(' ').forEach(a => a && pc.add(a));
  }
  return { mio, pc };
};
const turnoDi = (t, a, v = '') => t.mio.get(a + '|*') || t.mio.get(a + '|' + v);
// la pagina della TV senza i pulsanti di chi li ha sul telefono. Quello che si guarda (caselle, foto) resta, ma non si tocca
const TAVOLE =
  '.casella,.lista .sm,.quiz button,.provini button,.risp button,.mari button,.tris button,.ovv-tab button,.rafcat button,.lettast button,.tvl button';
const soloSuo = html => {
  const t = turno();
  Platea.turno = null;
  if (!t.mio.size) return html;
  const q = document.createElement('template'),
    chi = new Set(),
    R = S.R;
  q.innerHTML = html;
  Platea.turno = chi;
  const suoi = [...q.content.querySelectorAll('[data-a]')].filter(e => {
    const L = turnoDi(t, e.dataset.a, e.dataset.v);
    L?.forEach(i => chi.add(i));
    return L;
  });
  R.quiK = `${R.s}|${[...chi]}`;
  if (G[R.g].pc || R.qui === R.quiK) {
    suoi.forEach(e => (e.dataset.pc = 1));
    return q.innerHTML;
  }
  let primo;
  for (const e of suoi) {
    const riga = e.closest('.lista,.row,.ovv-tab,.scacchi,.mari,.quiz,.provini,.risp,.trisboard,.rafcat,.lettast,.tvlscena') || e;
    if (!primo) {
      primo = document.createElement('button');
      primo.className = 'mid mu daltel';
      primo.dataset.a = 'qui';
      primo.dataset.pc = 1;
      // sul tavoliere sta accanto a «Tocca a»: sotto, i pezzi in piedi della prima fila lo coprirebbero
      const testa = riga.matches('.tvlscena') && riga.previousElementSibling;
      if (testa) testa.append(primo);
      else riga.before(primo);
    }
    if (e.matches(TAVOLE)) {
      e.removeAttribute('data-a');
      e.classList.add('ferma');
      e.tabIndex = -1;
    } else {
      e.remove();
      if (riga !== e && !riga.children.length) riga.remove();
    }
  }
  if (!primo) return html;
  // in due va avanti il primo che tocca; in tre o più non serve l’elenco dei nomi
  const fa = G[R.g].fa?.(R) || (R.s === 0 ? 'dà il via' : 'va avanti'),
    chiFa =
      chi.size < 3
        ? `<b>${[...chi].map(N).join('</b> o <b>')}</b> ${fa} dal telefono`
        : `${G[R.g].inTanti?.(R) || 'Andate avanti'} dal telefono`;
  primo.innerHTML = `${ico('smartphone')}<span>${chiFa}</span><i>Fai da qui</i>`;
  return q.innerHTML;
};

/* azioni dei pulsanti */
ACT.qui = () => {
  S.R.qui = S.R.quiK;
};
