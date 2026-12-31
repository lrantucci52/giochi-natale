// Telefono: il tavoliere di forza 4, dama e scacchi. Si tocca un pezzo e poi dove va, oppure lo si trascina; in forza 4 si sceglie la
// colonna e il gettone cade quando si alza il dito. La mossa si vede subito, senza aspettare la TV. Il disegno: js/comune/tavoliere.js.
// s: c le caselle, u l'ultima mossa, o le mosse che si possono fare [id, '', caselle, mangiati, torre], io il mio lato, gi 1 dal lato del Nero,
// or gli orologi { t: secondi a testa, k: quello che va, e: quando finisce, ora della TV }, nm i nomi, pt le partite vinte.
Tavoliere.telefono = true;
const Mossa = {
  k: '', // la schermata a cui si riferisce quello che segue
  presa: [],
  prom: null, // le quattro mosse tra cui scegliere quando un pedone arriva in fondo
  mia: null, // la mossa fatta e non ancora confermata: { c, u }
  n: null, // l'ultima mossa vista, e da quando si muove
  da: 0,
  no: 0,
  s: null,
  e: null,
  apri(s) {
    const M = Mossa;
    M.s = s;
    if (s.k === M.k) return;
    const partita = x => x.split('.')[0];
    if (partita(s.k) !== partita(M.k)) M.n = null;
    // la mia mossa si sta già muovendo: la TV la conferma e continua da dov'era. Appena entrati non si rivede quella di prima
    if (s.n !== M.n && !(M.mia && M.mia.u.p.join() === s.u?.p.join())) {
      M.da = M.n == null ? 0 : Date.now();
      if (M.n != null && s.u?.via.length) vibra(30);
    }
    Object.assign(M, { k: s.k, presa: [], prom: null, mia: null, n: s.n });
    Tavoliere.prepara(s.tg);
  },
  mosse: () => (Mossa.mia ? [] : Mossa.s.o || []).map(([id, , p, via, torre]) => ({ id, p, via, torre })),
  manda(m, trascinato) {
    const M = Mossa,
      { s } = M;
    M.mia = { c: Tavoliere.dopo(s.tg, s.c, m, s.io), u: { n: 'mia', p: m.p, via: m.via.map(i => [i, s.c[i]]), torre: m.torre } };
    // trascinato con il dito, il pezzo è già arrivato
    M.da = trascinato ? 0 : Date.now();
    M.presa = [];
    M.prom = null;
    vibra(18);
    manda({ t: 'act', k: s.k, a: s.na, v: m.id });
    M.rifai();
  },
  scegli(i, trascinato) {
    const M = Mossa,
      x = Tavoliere.tocca(M.mosse(), M.presa, i);
    if (!x) {
      if (M.presa.length || !M.s.ai) {
        M.no++;
        vibra(80);
      }
      M.presa = [];
    } else if (x.presa) M.presa = x.presa;
    else if (x.fatta.length > 1) M.prom = x.fatta;
    else return M.manda(x.fatta[0], trascinato);
    M.rifai();
  },
  rifai() {
    const M = Mossa,
      { s } = M,
      g = s.tg,
      L = M.mosse(),
      u = M.mia ? M.mia.u : s.u,
      al = Tavoliere.arrivi(L, M.presa),
      si = !L.length ? [] : g === 'forza4' ? L.map(m => m.p[0]) : [...new Set([...L.map(m => m.p[0]), ...al])],
      c = M.mia ? M.mia.c : s.c,
      calma = document.documentElement.classList.contains('leggera') || matchMedia('(prefers-reduced-motion: reduce)').matches,
      passati = Date.now() - M.da;
    M.e.innerHTML = Tavoliere.html({
      g,
      c,
      gira: s.gi,
      u,
      sc: M.mia ? undefined : s.sc,
      li: M.mia ? undefined : s.li,
      matto: M.mia ? undefined : s.matto,
      ob: M.mia ? undefined : s.o && s.ob,
      chi: s.io,
      presa: M.presa,
      al: s.ai ? al : [],
      mossa: !calma && u && passati < Tavoliere.durata(g, u),
      classe: `${L.length ? 'mio' : ''} ${M.no ? `tvlno${M.no % 2}` : ''}`,
      tasti: M.prom
        ? []
        : si.map(i => [
            i,
            `type="button" data-c="${i}" aria-label="${Tavoliere.casella(g, i)}${c[i] === '.' || g === 'forza4' ? '' : `, ${Tavoliere.nome(g, c[i])}`}"`,
          ]),
    });
    M.no = 0;
    const e = M.e.firstChild;
    if (M.prom) {
      e.insertAdjacentHTML(
        'beforeend',
        Tavoliere.promozione(s.io, x => `type="button" data-p="${x}"`),
      );
    }
    if (!calma && u) Tavoliere.anima(e, g, u, s.gi, passati);
  },
  // un tocco o un trascinamento, dall'inizio alla fine
  eventi(e) {
    const M = Mossa;
    let d = null;
    const punto = ev => Tavoliere.sotto(M.s.tg, e.firstChild, ev.clientX, ev.clientY, M.s.gi),
      colonna = i => {
        d.c = i < 0 ? -1 : i % 7;
        e.querySelectorAll('.tvlb').forEach(b => b.classList.toggle('su', +b.dataset.c % 7 === d.c));
      };
    e.addEventListener('pointerdown', ev => {
      if (d || !M.mosse().length || M.prom) return;
      ev.preventDefault();
      let i = punto(ev);
      // la testa di un pezzo alto copre la casella dietro: se lì non c'è niente da muovere, vale il pezzo
      const giu = i < 0 ? -1 : i + (M.s.gi ? -8 : 8);
      if (M.s.tg === 'scacchi' && !M.presa.length && !M.mosse().some(m => m.p[0] === i) && M.mosse().some(m => m.p[0] === giu))
        i = giu;
      d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, i };
      try {
        e.setPointerCapture(ev.pointerId);
      } catch {}
      if (M.s.tg === 'forza4') return colonna(i);
      if (i < 0) return;
      // si sceglie appena si tocca, così il pezzo si alza sotto il dito; toccare di nuovo lo stesso lo rimette giù
      if (M.presa.length === 1 && M.presa[0] === i) d.era = 1;
      else if (M.presa.length || !M.mosse().some(m => m.p[0] === i)) d.dopo = 1;
      else M.scegli(i);
    });
    e.addEventListener('pointermove', ev => {
      if (ev.pointerId !== d?.id) return;
      if (M.s.tg === 'forza4') return colonna(punto(ev));
      const dx = ev.clientX - d.x,
        dy = ev.clientY - d.y;
      if (!d.p) {
        if (Math.hypot(dx, dy) < 8) return;
        // da un altro pezzo mio: si cambia pezzo
        if (d.dopo && M.mosse().some(m => m.p[0] === d.i) && !Tavoliere.arrivi(M.mosse(), M.presa).includes(d.i)) {
          M.presa = [];
          M.scegli(d.i);
        } else if (d.dopo) return;
        d.p = M.presa.length === 1 && M.presa[0] === d.i && e.querySelector(`.tvlp[data-i="${d.i}"]`);
        if (!d.p) return;
        d.p.classList.add('preso');
      }
      d.p.style.transform = `translate(${dx}px,${dy - 26}px) scale(1.35)`;
      const i = punto(ev);
      if (i === d.su) return;
      d.su = i;
      e.querySelectorAll('.tvlc.sopra').forEach(x => x.classList.remove('sopra'));
      // l'ombra segue il pezzo sulla tavola
      if (Tavoliere.arrivi(M.mosse(), M.presa).includes(i))
        e.firstChild.insertAdjacentHTML('afterbegin', `<i class="tvlc sopra" style="${Tavoliere.posto(M.s.tg, i, M.s.gi)}"></i>`);
    });
    const lascia = ev => {
      if (ev.pointerId !== d?.id) return;
      const x = d,
        i = punto(ev);
      if (M.s.tg === 'forza4') {
        colonna(-1);
        d = null;
        const m = ev.type === 'pointerup' && i >= 0 && M.mosse().find(y => y.p[0] % 7 === i % 7);
        if (m) M.manda(m);
        else if (ev.type === 'pointerup' && i >= 0) vibra(80);
        return;
      }
      d = null;
      if (ev.type !== 'pointerup') return M.rifai();
      if (x.p) {
        // lasciato dove non può andare, torna al suo posto e resta scelto
        if (i >= 0 && i !== x.i && M.mosse().some(m => m.p[0] === x.i && m.p.includes(i, 1))) M.scegli(i, 1);
        else M.rifai();
      } else if (x.era) M.scegli(x.i);
      else if (x.dopo && i === x.i) M.scegli(i);
    };
    for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, lascia);
    e.addEventListener('contextmenu', ev => ev.preventDefault());
    // la promozione, e chi usa la tastiera o un lettore di schermo
    e.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.p) return M.prom && M.manda(M.prom.find(m => m.id[4] === b.dataset.p));
      if (ev.detail) return;
      const i = +b.dataset.c;
      if (M.s.tg === 'forza4') M.manda(M.mosse().find(m => m.p[0] === i));
      else M.scegli(i);
      m.querySelector(`.tvlb[data-c="${i}"]`)?.focus();
    });
  },
  // gli orologi: vanno da soli tra un messaggio e l'altro
  ora(k) {
    const { t, k: va, e } = Mossa.s.or,
      x = Math.max(0, Math.ceil(va === k && e ? (e - Date.now() - scarto) / 1000 : t[k]));
    return [`${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`, x <= 30];
  },
  batti() {
    if (schermo?.v !== 'tavoliere' || !Mossa.s?.or || modifica) return;
    m.querySelectorAll('[data-ora]').forEach(x => {
      const [t, poco] = Mossa.ora(+x.dataset.ora);
      if (x.textContent !== t) x.textContent = t;
      x.classList.toggle('poco', poco);
    });
  },
};
setInterval(Mossa.batti, 250);
V.tavoliere = s => {
  const M = Mossa;
  // chi comanda ha in fondo la sua barra: agli altri quello spazio va al tavoliere
  const libero = !Vai.serve(s).length;
  M.apri(s);
  m.className = `tvltel ${libero ? 'libero' : ''} ${s.o ? 'tocca' : ''}`;
  M.e = el('div', { class: 'tvlcampo' });
  M.eventi(M.e);
  M.rifai();
  const sotto = s.gi || (s.tg === 'forza4' && s.io) ? 1 : 0,
    lato = k => {
      const e = el(
        'p',
        { class: `tvlriga ${s.or?.k === k || (!s.or && s.o && s.io === k) ? 'ora' : ''}` },
        el('span', {}, s.nm[k]),
        s.pt ? el('b', { class: 'cifre' }, String(s.pt[k])) : null,
        s.or ? el('b', { class: 'cifre', 'data-ora': k }, M.ora(k)[0]) : null,
      );
      e.insertAdjacentHTML('afterbegin', Tavoliere.icona(s.tg, { forza4: '01', dama: 'bn', scacchi: 'Kk' }[s.tg][k]));
      if (s.tg !== 'forza4') e.firstChild.className += ' tvllegno';
      return e;
    },
    // arrendersi si conferma: il primo tocco cambia la scritta
    b = pulsanti(s).map((e, i) => {
      const [a, v, l] = s.b[i];
      if (a !== 'tvlR') return e;
      let sicuro = 0;
      const x = el(
        'button',
        {
          class: 'btn',
          on: {
            click: () => {
              if (sicuro) {
                x.disabled = true;
                return manda({ t: 'act', k: s.k, a, v });
              }
              sicuro = 1;
              x.textContent = 'Tocca ancora';
              setTimeout(() => {
                sicuro = 0;
                x.textContent = l;
              }, 3000);
            },
          },
        },
        l,
      );
      return x;
    });
  const nota = s.pp ? `${s.pp} propone la patta.` : s.pa ? 'Patta proposta: aspetta la risposta.' : s.s;
  // il tavoliere è grande quanto si può senza dover scorrere
  const alto = innerHeight - (libero ? 240 : 354) - (nota ? 36 : 0) - (b.length ? 68 : 0);
  m.style.setProperty('--tvl', `${Math.floor(Math.max(200, Math.min(innerWidth - 20, 620, alto / Tavoliere.tipo(s.tg).a)))}px`);
  return [
    el('h1', { role: 'status' }, s.t),
    nota ? el('p', { class: 's' }, nota) : null,
    el('div', { class: 'tvltav' }, lato(1 - sotto), M.e, lato(sotto)),
    b.length ? el('div', { class: 'tvltasti' }, ...b) : null,
  ];
};
addEventListener('resize', () => schermo?.v === 'tavoliere' && !modifica && !dito && disegna());
