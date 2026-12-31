// Telefono: le carte in mano. La stessa mano serve a tutti i giochi con le carte: la TV dice quali carte (s.h), quali si possono
// giocare adesso (s.o) e che cosa c'è sul tavolo (s.tav); qui si tocca una carta, si alza, e si gioca con il pulsante,
// con un secondo tocco o tirandola verso l'alto. Le carte sono sempre gli stessi elementi, così scivolano invece di saltare.
// quanto è largo lo schermo per la mano: innerWidth cresce se per un momento qualcosa sporge, e poi non tornerebbe più indietro
const largoM = () => Math.min(document.documentElement.clientWidth - 32, 560);
const Mano = {
  mazzo: '',
  carte: new Map(), // carta → elemento, con dentro dove sta adesso
  su: null, // la carta alzata
  molte: new Set(), // le carte scelte, dove se ne scelgono più di una (burraco)
  via: null, // la carta appena giocata: { c, k, da }
  box: null,
  coperte: false, // le carte girate, per chi ha qualcuno accanto: tenendo premuto si sbirciano
  copri(si) {
    Mano.coperte = si;
    Mano.su = null;
    vibra(12);
    disegna();
  },
  sbircia: si => Mano.box?.classList.toggle('sbircia', si),
  modo: null, // quale dei modi di prendere: { k, c, i } (scopa: s.modi { carta: [[carte che prende]] })
  segno: '', // il segnale da dire con la carta (s.sgn: [[lettera, nome]]; in s.o c'è «carta|lettera» se con quella carta si può)
  // le carte divise in righe, senza spezzare un colore se si può; se le righe non bastano per tutte, null
  righe(L, r, gruppo, max) {
    const n = L.length,
      costo = (a, b) => (b - a > max ? 1e6 : (b - a - n / r) ** 2) + (b < n && gruppo(L[b]) === gruppo(L[b - 1]) ? 3 : 0),
      // meglio[k][b]: il modo migliore di mettere le prime b carte in k righe
      meglio = [Array.from({ length: n + 1 }, (_, b) => (b ? { v: 1e9 } : { v: 0 }))];
    for (let k = 1; k <= r; k++)
      meglio.push(
        meglio[0].map((_, b) => {
          let m = { v: 1e9 };
          for (let a = k - 1; a < b; a++) {
            const v = meglio[k - 1][a].v + costo(a, b);
            if (v < m.v) m = { v, a };
          }
          return m;
        }),
      );
    if (meglio[r][n].v >= 1e6) return null;
    const R = [];
    for (let k = r, b = n; k; b = meglio[k--][b].a) R.unshift(L.slice(meglio[k][b].a, b));
    return R;
  },
  // quante righe e quanto grandi: di ogni carta si deve sempre vedere l'angolo, e il dito deve poterla prendere
  misura(L, W, H, mazzo, grande) {
    // la stessa mano si ridisegna spesso: il conto si fa una volta sola
    const chiave = [L, W, H, mazzo, grande].join();
    if (Mano.fatta?.chiave === chiave) return Mano.fatta.m;
    const n = L.length,
      viste = {},
      forma = Mazzo.FORMA[mazzo],
      [vx, vy] = Mazzo.VEDE[mazzo],
      gruppo = c => Mazzo.gruppo(c, mazzo);
    let m = null;
    for (let r = 1; r <= Math.min(7, Math.ceil(n / 2) || 1); r++)
      for (let w = 40; w <= 190; w += 2) {
        const h = w / forma,
          // il minimo da tenere scoperto: l'angolo con il numero
          R =
            h <= H &&
            (r === 1 || (H - h) / (r - 1) >= h * vy) &&
            (n
              ? (max => (viste[`${r},${max}`] ??= Mano.righe(L, r, gruppo, max) || 0))(1 + Math.floor((W - w) / (w * vx)))
              : [[]]);
        if (!R) continue;
        const col = Math.max(...R.map(x => x.length)),
          x = col > 1 ? Math.min((W - w) / (col - 1), w * 1.05) : w,
          y = r > 1 ? Math.min((H - h) / (r - 1), h * 1.05) : h,
          // quanto si può toccare di ogni carta, quanto è grande, e il meno righe possibile: poche carte stanno a ventaglio
          voto = Math.min(x, 46) * Math.min(y, 88) + Math.min(w, grande) * 16 - r * 500 - Math.max(0, 34 - x) * 60;
        if (!m || voto > m.voto) m = { voto, R, r, w, h, x, y };
      }
    m ||= { R: [L], r: 1, w: 40, h: 40 / forma, x: (W - 40) / Math.max(1, n - 1), y: 0 };
    Mano.fatta = { chiave, m };
    return m;
  },
  // le carte tue, disposte in un riquadro largo W e alto H
  ventaglio(s, W, H, grande = 120) {
    // un altro mazzo: gli stessi numeri sono altre carte
    if (Mano.mazzo !== s.m) {
      Mano.carte.forEach(e => e.remove());
      Mano.carte.clear();
      Mano.su = null;
      Mano.molte.clear();
      Mano.mazzo = s.m;
    }
    const box = (Mano.box ||= el('div', { class: 'ventaglio' })),
      L = s.h.filter(c => !(Mano.via && Mano.via.c === c && Mano.via.k === s.k && Date.now() - Mano.via.da < 5000)),
      // sopra resta il posto per la carta alzata
      su = 22,
      p = Mano.misura(L, W, H - su, s.m, grande),
      buone = s.o && s.o.map(o => o[0]),
      // una riga sola si apre a ventaglio, come in mano
      apre = p.r === 1 && L.length > 2 && p.x < p.w * 0.9;
    if (Mano.su != null && !L.includes(Mano.su)) Mano.su = null;
    box.classList.toggle('coperte', Mano.coperte);
    if (!Mano.coperte) Mano.sbircia(false);
    box.style.cssText = `width:${W}px;height:${su + p.h + (p.r - 1) * p.y + (apre ? 14 : 0)}px;--cw:${p.w}px`;
    for (const [c, e] of Mano.carte)
      if (!L.includes(c)) {
        Mano.carte.delete(c);
        e.remove();
      }
    let ritardo = 0;
    p.R.forEach((R, r) => {
      const alzata = R.indexOf(Mano.su),
        // accanto alla carta alzata le altre si stringono, così la si vede intera
        intera = alzata >= 0 && alzata < R.length - 1 && p.x < p.w,
        larga = p.w + (R.length - 1) * p.x,
        stretto = intera ? (larga - p.w * 2) / Math.max(1, R.length - 2) : p.x,
        passo = intera && stretto > p.w * 0.26 ? stretto : p.x;
      R.forEach((c, i) => {
        let e = Mano.carte.get(c);
        const nata = !e;
        if (nata) {
          e = Mano.nuova(c, s.m);
          Mano.carte.set(c, e);
        }
        const mezzo = i - (R.length - 1) / 2,
          gira = apre ? mezzo * Math.min(3, 15 / R.length) : 0,
          x = (W - larga) / 2 + i * passo + (passo !== p.x && i > alzata ? p.w - passo : 0),
          y =
            su +
            r * p.y +
            (apre ? mezzo * mezzo * (14 / ((R.length - 1) / 2) ** 2) : 0) -
            (i === alzata || Mano.molte.has(c) ? su : 0),
          prima = e.dove;
        e.dove = [x, y, gira];
        e.style.cssText = `transform:${Mano.posto(e.dove)};z-index:${r * 30 + i}`;
        e.className = `cartam ${i === alzata || Mano.molte.has(c) ? 'su' : ''} ${buone && !buone.includes(c) ? 'no' : ''} ${s.pr?.includes(c) ? 'fresca' : ''}`;
        e.setAttribute('aria-pressed', i === alzata || Mano.molte.has(c));
        e.setAttribute('aria-label', Mano.coperte ? 'Carta coperta' : Mazzo.nome(c, s.m));
        if (nata) {
          e.animate(
            [
              { transform: `translate(${W / 2 - p.w / 2}px,${-H * 0.7}px) rotate(-8deg) scale(.7)`, opacity: 0 },
              { transform: Mano.posto(e.dove), opacity: 1 },
            ],
            // tante carte insieme arrivano più in fretta
            { duration: 380, delay: Math.min(ritardo, 700), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
          );
          ritardo += 70;
        } else if (prima && prima.some((v, q) => v !== e.dove[q]))
          e.animate([{ transform: Mano.posto(prima) }, { transform: Mano.posto(e.dove) }], {
            duration: 240,
            easing: 'cubic-bezier(.2,.8,.2,1)',
          });
        if (e.parentNode !== box) box.append(e);
      });
    });
    return box;
  },
  posto: ([x, y, g]) => `translate(${x}px,${y}px) rotate(${g || 0}deg)`,
  nuova(c, m) {
    const e = el('button');
    e.innerHTML = `${Mazzo.faccia(c, m)}<span class="dorso">${Mazzo.dietro(m)}</span>`;
    let da = null;
    e.addEventListener('pointerdown', ev => {
      if (Mano.coperte) return Mano.sbircia(true);
      da = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, tira: false };
      e.setPointerCapture?.(ev.pointerId);
    });
    e.addEventListener('pointermove', ev => {
      if (ev.pointerId !== da?.id) return;
      const dx = ev.clientX - da.x,
        dy = ev.clientY - da.y;
      if (!da.tira && Math.hypot(dx, dy) < 8) return;
      da.tira = true;
      e.style.transform = `translate(${e.dove[0] + dx}px,${e.dove[1] + dy}px) scale(1.05)`;
      e.style.zIndex = 200;
      e.classList.toggle('pronta', dy < -70 && Mano.buona(c));
    });
    const lascia = ev => {
      if (ev.pointerId !== da?.id) return;
      const d = da,
        su = d.tira && ev.type === 'pointerup' && ev.clientY - d.y < -70;
      da = null;
      if (!d.tira) {
        if (ev.type === 'pointerup') Mano.tocca(c);
        return;
      }
      e.dove = [e.dove[0] + ev.clientX - d.x, e.dove[1] + ev.clientY - d.y, 0];
      if (su && Mano.buona(c)) Mano.gioca(c);
      else disegna();
    };
    for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, lascia);
    e.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      if (!Mano.coperte) Mano.tocca(c);
    });
    return e;
  },
  buona: c => !!schermo.o?.some(o => o[0] === c),
  conSegno: (c, x) => !!x && !!schermo.o?.some(o => o[0] === `${c}|${x}`),
  // con più modi di prendere serve la scelta: null finché manca
  scelto: c => {
    const L = schermo.modi?.[c];
    return !L || L.length < 2 ? 0 : Mano.modo?.c === c && Mano.modo.k === schermo.k ? Mano.modo.i : null;
  },
  tocca(c) {
    if (schermo.v === 'burraco') return ManoBur.tocca(c);
    if (schermo.v === 'bugia') return ManoBug.tocca(c);
    // dove le carte non si giocano (il poker) un tocco le copre
    if (schermo.v !== 'mano') return Mano.copri(true);
    if (Mano.su === c && Mano.buona(c)) return Mano.gioca(c);
    Mano.su = Mano.su === c ? null : c;
    vibra(8);
    disegna();
  },
  // parte subito, senza aspettare la TV; se la TV non risponde la carta torna in mano
  gioca(c) {
    const e = Mano.carte.get(c),
      s = schermo;
    if (!Mano.buona(c) || (Mano.via?.k === s.k && Date.now() - Mano.via.da < 5000)) return;
    const i = Mano.scelto(c);
    if (i == null) {
      Mano.su = c;
      vibra(8);
      return disegna();
    }
    Mano.via = { c, k: s.k, da: Date.now() };
    Mano.su = null;
    vibra(20);
    manda({
      t: 'act',
      k: s.k,
      a: s.na,
      v: Mano.conSegno(c, Mano.segno) ? `${c}|${Mano.segno}` : s.modi?.[c]?.length > 1 ? `${c}|${i}` : c,
    });
    Mano.segno = '';
    const r = e.getBoundingClientRect(),
      o = e.cloneNode(true);
    o.className = 'cartam vola';
    o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`;
    document.body.append(o);
    o.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translateY(${-r.top - r.height}px) scale(.8)`, opacity: 0.9 },
      ],
      { duration: 330, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' },
    ).finished.finally(() => o.remove());
    disegna();
    setTimeout(() => schermo.k === s.k && schermo.v === 'mano' && disegna(), 5100);
  },
};
// una carta da guardare, non da toccare
const cartina = (c, m, sotto, classe = '') => {
  const f = el('span', { class: 'faccina' });
  f.innerHTML = classe === 'coperta' ? Mazzo.dietro(m) : Mazzo.faccia(c, m);
  return el('div', { class: `cartina ${classe}` }, f, sotto ? el('small', {}, sotto) : null);
};
// quello che c'è sul tavolo, in piccolo: per non dover sempre alzare gli occhi
const tavoloPiccolo = (s, accese = s.acc) =>
  el(
    'div',
    { class: 'tavolino' },
    s.br != null || s.sm != null
      ? s.br != null
        ? cartina(s.br, s.m, s.bl || 'Briscola', `bri ${s.co != null ? 'u' + s.co : ''}`)
        : (() => {
            const e = el('div', { class: 'cartina bri' });
            e.innerHTML = `${Mazzo.semino(s.sm)}<small>Briscola</small>`;
            return e;
          })()
      : null,
    el(
      'div',
      // tante carte stanno su due righe, più piccole
      { class: s.tav.length > 5 ? 'giocate tante' : 'giocate', style: `--tw:${s.tav.length > 10 ? 32 : 36}px` },
      ...(s.tav.length
        ? s.tav.map(([c, n]) => cartina(c, s.m, n, accese ? (accese.includes(c) ? 'presa' : 'spenta') : ''))
        : [el('p', { class: 's' }, s.tx || 'Nessuna carta sul tavolo')]),
    ),
  );
// scopa: più modi di prendere con la stessa carta. Stanno al posto della tavola, ognuno con le sue carte
const modiPresa = (s, c) =>
  el(
    'div',
    { class: `tavolino modi ${modiFitti(s.modi[c]) ? 'fitti' : ''}`, role: 'group', 'aria-label': 'Che cosa prendi' },
    ...s.modi[c].map((L, i) =>
      el(
        'button',
        {
          'aria-label': `Prendi ${L.map(x => Mazzo.il(x, s.m)).join(' e ')}`,
          'aria-pressed': Mano.scelto(c) === i,
          on: {
            click: () => {
              Mano.modo = { k: s.k, c, i };
              vibra(8);
              disegna();
            },
          },
        },
        ...L.map(x => cartina(x, s.m)),
      ),
    ),
  );
// quante righe servono per tutti i modi, in uno spazio largo W
const modiFitti = L => innerHeight < 700 && L.length > 3;
const righeModi = (L, W, carta, bordo) => {
  let r = 1,
    x = 0;
  for (const q of L) {
    const w = q.length * carta + bordo;
    if (x && x + w > W) {
      r++;
      x = 0;
    }
    x += w + bordo;
  }
  return r;
};
// i segnali al compagno: se ne sceglie uno, o nessuno, e parte insieme alla carta
const segnali = (s, su) =>
  el(
    'div',
    { class: 'segnali', role: 'group', 'aria-label': 'Segnale al compagno' },
    ...s.sgn.map(([x, t]) => {
      const si = Mano.conSegno(su, x);
      return el(
        'button',
        {
          class: 'btn sm2',
          disabled: si ? false : '',
          'aria-pressed': si && Mano.segno === x,
          on: {
            click: () => {
              Mano.segno = Mano.segno === x ? '' : x;
              vibra(8);
              disegna();
            },
          },
        },
        t,
      );
    }),
  );
// di solito c'è solo l'occhio in alto; a carte coperte il pulsante per scoprirle sta dove si gioca
const tastoCopri = (si = true) => {
  const b = el('button', {
    class: 'btn sm2 occhio',
    'aria-label': si ? 'Copri le carte' : 'Scopri le carte',
    on: { click: () => Mano.copri(si) },
  });
  b.innerHTML = ico(si ? 'eye-off' : 'eye');
  return b;
};
const tastoAiuto = s =>
  s.aiuto &&
  el(
    'button',
    {
      class: 'btn sm2',
      on: {
        click: () => {
          Aiuto.apri(s.aiuto, s.ar);
        },
      },
    },
    AIUTI[s.aiuto](s.ar || {}).b,
  );
Object.assign(V, {
  mano: s => {
    m.className = `mia ${s.m === 'u' ? 'tuno' : ''}`;
    Mazzo.prendi(s.m);
    const cop = Mano.coperte;
    // la carta appena pescata è già alzata
    if (!cop && s.alza != null && Mano.alzata !== s.k) {
      Mano.alzata = s.k;
      Mano.su = s.alza;
    }
    // un'altra partita: nessuna carta alzata
    const gara = s.k.split('.')[0];
    if (Mano.gara !== gara) Mano.su = null;
    Mano.gara = gara;
    const modi = !cop && s.modi?.[Mano.su]?.length > 1 ? s.modi[Mano.su] : null,
      W = largoM(),
      altri = s.b?.length || 0,
      // il pulsante per giocare sta accanto agli altri; i quattro colori sono due righe
      basso = altri > 3 ? 62 * Math.ceil(altri / 2) : altri > 1 || (altri && !s.o) ? 62 : 0,
      sopra =
        300 +
        // le piacentine sono un po’ più alte
        (s.m === 'p' ? 8 : 0) +
        (cop ? 34 : 0) +
        (s.s && innerHeight < 640 ? 10 : 0) +
        (s.ami ? 74 * s.ami.length : 0) +
        (s.sgn && !cop ? 54 : 0) +
        (s.modi
          ? 52 +
            (modi
              ? Math.max(
                  0,
                  modiFitti(modi) ? righeModi(modi, W - 24, 25, 6) * 52 - 102 : righeModi(modi, W - 24, 33, 9) * 70 - 104,
                )
              : 0)
          : 0) +
        basso,
      su = Mano.su,
      nome = su != null && s.h.includes(su) ? Mazzo.il(su, s.m) : '';
    return [
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, s.t),
        el('div', { class: 'testab' }, cop ? null : tastoCopri(), tastoAiuto(s)),
        // quello che direbbe che carte ho non si legge a carte coperte
        s.s && !(cop && s.sp) ? el('p', { class: 's' }, s.s) : null,
      ),
      modi ? modiPresa(s, su) : tavoloPiccolo(s, cop || su == null ? s.acc : s.modi?.[su]?.[0]),
      ...(s.ami || []).map(([n, L]) =>
        // tante carte: si coprono un po’, ma l’angolo si vede sempre
        el(
          'div',
          { class: 'amico', style: `--copre:${Math.min(8, (W - 88 - 38) / Math.max(1, L.length - 1) - 38)}px` },
          el('small', {}, `Le carte di ${n}`),
          el('div', {}, ...L.map(c => cartina(c, s.m, '', cop ? 'coperta' : ''))),
        ),
      ),
      Mano.ventaglio(s, W, Math.max(130, innerHeight - sopra - 76)),
      s.sgn && !cop ? segnali(s, su) : null,
      cop
        ? el('p', { class: 'f avvisom' }, 'Tieni premuto sulle carte per sbirciare')
        : s.modi
          ? el('p', { class: `f avvisom ${modi ? '' : 'duer'}` }, s.av[su] || 'Tocca una carta per vedere che cosa prende')
          : s.av?.[su]
            ? el('p', { class: 'f avvisom' }, s.av[su])
            : null,
      el(
        'div',
        { class: `tastim ${altri > 3 && !cop ? 'due' : ''}` },
        ...(cop ? [] : pulsanti(s)),
        cop
          ? el('button', { class: `btn giocam ${s.o ? 'pri' : ''}`, on: { click: () => Mano.copri(false) } }, 'Scopri le carte')
          : s.o?.length
            ? el(
                'button',
                {
                  class: 'btn pri giocam',
                  disabled: su != null && Mano.buona(su) && Mano.scelto(su) != null ? false : '',
                  on: { click: () => Mano.gioca(Mano.su) },
                },
                modi && Mano.scelto(su) == null
                  ? 'Scegli che cosa prendere'
                  : nome
                    ? `${s.fai || 'Gioca'} ${nome}`
                    : 'Tocca una carta',
              )
            : s.o || altri
              ? null
              : el('p', { class: 'f giocam' }, 'Intanto puoi già scegliere la carta'),
      ),
    ];
  },
  // chi guarda: il tavolo in piccolo e per chi fa il tifo
  tifo: s => {
    Mazzo.prendi(s.m);
    return [el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null, tavoloPiccolo(s), ...pulsanti(s), tastoAiuto(s)];
  },
});
// girato il telefono o cambiata la barra del browser, le carte si rimettono a posto
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => Mano.sbircia(false));
// (due volte: subito dopo la rotazione l'altezza può essere ancora quella di prima)
const rimisura = () => ['mano', 'poker', 'burraco', 'bugia'].includes(schermo?.v) && !dito && disegna();
addEventListener('resize', () => {
  rimisura();
  setTimeout(rimisura, 350);
});
